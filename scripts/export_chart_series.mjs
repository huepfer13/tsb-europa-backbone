#!/usr/bin/env node
// Deterministic chart-series export, schema 1.3.1 (canonical JSON only, no runtime timestamps).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ECON = require(path.join(ROOT, 'js/economics.js'));
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const sha256 = (p) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, p))).digest('hex');
const clone = (o) => JSON.parse(JSON.stringify(o));
const rnd = (v, d = 4) => typeof v === 'number' && Number.isFinite(v) ? Number(v.toFixed(d)) : v;
const canon = (obj) => {
  if (Array.isArray(obj)) return obj.map(canon);
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const k of Object.keys(obj).sort()) out[k] = canon(obj[k]);
    return out;
  }
  return obj;
};

const costModel = read('data/cost_model.json');
const unc = read('data/uncertainty_summary.json');
const routes = read('data/route_variants.json');
const highways = read('data/highways.json');
const powerUmdSha = sha256('js/power_simulation.js');
const prov = costModel.computed_results.chart_provenance || {};
const commitSha = process.env.MODEL_COMMIT_SHA || prov.commit_sha || '633b84f';
const base = costModel.calculator.discount_rate || 0.018;

function metricsOf(r, mode = 'gross', withNoExt = true) {
  const b = mode === 'honest' ? r.honest : r.gross;
  const out = {
    nki_mio_eur: rnd(b.nki, 4),
    bcr: rnd(b.bcr, 6),
    min_dscr: rnd(r.financial.honest.minDscr != null ? r.financial.honest.minDscr : 0, 6),
    tco_diff_discounted_mio_eur: rnd(r.tco.advantageDiscounted, 4),
    funding_gap_pct: rnd(r.financial.honest.fundingGapPct != null ? r.financial.honest.fundingGapPct : 100, 4)
  };
  if (withNoExt && typeof b.nki_without_external_costs === 'number') out.nki_no_ext_mio_eur = rnd(b.nki_without_external_costs, 4);
  return out;
}

// --- model_evolution (Ablation-Bridge) ---
const cmNoEnergy = clone(costModel);
cmNoEnergy.calculator.energy_balance_params.electricity_price_eur_per_kwh = 0;
const cmUncoupled = clone(cmNoEnergy);
cmUncoupled.calculator.capacity_coupling.edge_capacity_trucks_per_day = 1e6;
const rPre = ECON.computeProjectEconomics(cmUncoupled, {});
const rCap = ECON.computeProjectEconomics(cmNoEnergy, {});
const rConstr = ECON.computeProjectEconomics(cmNoEnergy, { construction: true });
const rEnergy = ECON.computeProjectEconomics(costModel, { construction: true });
const rCanon = ECON.computeProjectEconomics(costModel, {});
const modelEvolution = [
  {
    stage_id: 'pre_p0_baseline', version: 'v1.0-pre-P0', commit_ref: 'pre_p0',
    label_key: 'chart_evolution_stage_0', delta_description_key: 'chart_evolution_delta_0',
    is_canonical: false, metrics: metricsOf(rPre, 'gross')
  },
  {
    stage_id: 'capacity_coupling_5760', version: 'v1.3.0-P0-1', commit_ref: '0058046',
    label_key: 'chart_evolution_stage_1', delta_description_key: 'chart_evolution_delta_1',
    is_canonical: false, metrics: metricsOf(rCap, 'gross')
  },
  {
    stage_id: 'construction_s_curve', version: 'v1.3.0-P0-2', commit_ref: '03563c6',
    label_key: 'chart_evolution_stage_2', delta_description_key: 'chart_evolution_delta_2',
    is_canonical: false, metrics: metricsOf(rConstr, 'honest')
  },
  {
    stage_id: 'dem_lengths', version: 'v1.3.0-B-05', commit_ref: 'b05_dem',
    label_key: 'chart_evolution_stage_3', delta_description_key: 'chart_evolution_delta_3',
    is_canonical: false, metrics: metricsOf(rConstr, 'honest')
  },
  {
    stage_id: 'electricity_opex', version: 'v1.3.1-B-03', commit_ref: 'b03_energy_opex',
    label_key: 'chart_evolution_stage_4', delta_description_key: 'chart_evolution_delta_4',
    is_canonical: false, metrics: metricsOf(rEnergy, 'honest')
  },
  {
    stage_id: 'gross_capex_hvdc_neutral', version: 'v1.3.1-B-02', commit_ref: 'b02_gross_capex',
    label_key: 'chart_evolution_stage_5', delta_description_key: 'chart_evolution_delta_5',
    is_canonical: false, metrics: metricsOf(rEnergy, 'honest')
  },
  {
    stage_id: 'v1_3_1_canonical', version: 'v1.3.1', commit_ref: commitSha,
    label_key: 'chart_evolution_stage_6', delta_description_key: 'chart_evolution_delta_6',
    is_canonical: true, metrics: metricsOf(rCanon, 'gross')
  }
];

// --- modulation series ---
const modulationSeries = [];

// energy price 0.06..0.14
const energyPrices = [0.06, 0.08, 0.10, 0.12, 0.14];
const rPv = ECON.computeProjectEconomics(costModel, { pv: true });
const energyPoints = energyPrices.map((price) => {
  const cm = clone(costModel);
  cm.calculator.energy_balance_params.electricity_price_eur_per_kwh = price;
  const r = ECON.computeProjectEconomics(cm, {});
  return {
    x: price,
    values: {
      opex_mio_eur: rnd(r.gross.opex, 4),
      ebitda_mio_eur: rnd(r.financial.honest.ebitdaYear1, 4),
      min_dscr: rnd(r.financial.honest.minDscr, 6),
      nki_mio_eur: rnd(r.gross.nki, 4),
      energy_cost_mio_eur: rnd(r.energy_balance.energy_cost_mio_eur_per_year, 4),
      traction_gwh: rnd(r.energy_balance.traction_kwh_per_year / 1e6, 3),
      auxiliary_gwh: rnd(r.energy_balance.auxiliary_kwh_per_year / 1e6, 3),
      total_demand_gwh: rnd(r.energy_balance.total_demand_kwh_per_year / 1e6, 3),
      pv_yield_gwh_potential: rnd(rPv.energy_balance.pv_yield_kwh_per_year / 1e6, 3)
    }
  };
});
modulationSeries.push({
  series_id: 'energy_price_modulation', category: 'energy_price', title_key: 'chart_mod_energy_price_title',
  x_param: 'electricity_price_eur_per_kwh', x_unit: 'EUR/kWh',
  y_metrics: [
    { key: 'opex_mio_eur', unit: 'Mio. EUR/a', label_key: 'chart_metric_opex_mio_eur' },
    { key: 'ebitda_mio_eur', unit: 'Mio. EUR/a', label_key: 'chart_metric_ebitda_mio_eur' },
    { key: 'min_dscr', unit: 'ratio', label_key: 'chart_metric_min_dscr' },
    { key: 'nki_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_nki_mio_eur' },
    { key: 'energy_cost_mio_eur', unit: 'Mio. EUR/a', label_key: 'chart_metric_energy_cost_mio_eur' },
    { key: 'traction_gwh', unit: 'GWh/a', label_key: 'chart_metric_traction_gwh' },
    { key: 'auxiliary_gwh', unit: 'GWh/a', label_key: 'chart_metric_auxiliary_gwh' },
    { key: 'total_demand_gwh', unit: 'GWh/a', label_key: 'chart_metric_total_demand_gwh' },
    { key: 'pv_yield_gwh_potential', unit: 'GWh/a', label_key: 'chart_metric_pv_yield_gwh' }
  ],
  points: energyPoints
});

// discount rate 1.8 / 2.4 / 3.0 %
const discountRates = [0.018, 0.024, 0.030];
const discountPoints = discountRates.map((dr) => {
  const cm = clone(costModel);
  cm.calculator.discount_rate = dr;
  const r = ECON.computeProjectEconomics(cm, {});
  return {
    x: dr,
    values: {
      nki_mio_eur: rnd(r.gross.nki, 4),
      bcr: rnd(r.gross.bcr, 6),
      tco_diff_discounted_mio_eur: rnd(r.tco.advantageDiscounted, 4),
      min_dscr: rnd(r.financial.honest.minDscr, 6)
    }
  };
});
modulationSeries.push({
  series_id: 'discount_rate_modulation', category: 'discount_rate', title_key: 'chart_mod_discount_rate_title',
  x_param: 'discount_rate', x_unit: 'ratio',
  y_metrics: [
    { key: 'nki_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_nki_mio_eur' },
    { key: 'bcr', unit: 'ratio', label_key: 'chart_metric_bcr' },
    { key: 'tco_diff_discounted_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_tco_diff_discounted_mio_eur' },
    { key: 'min_dscr', unit: 'ratio', label_key: 'chart_metric_min_dscr' }
  ],
  points: discountPoints
});

// traffic coupling states + synergy sensitivity band
const served = rCanon.gross.servedLkwPerDay;
const requested = rCanon.gross.requestedLkwPerDay;
const spill = rCanon.gross.spilledLkwPerDay;
const benefitBase = rCanon.gross.annualBenefit;
modulationSeries.push({
  series_id: 'traffic_coupling_states', category: 'traffic_coupling', title_key: 'chart_mod_traffic_states_title',
  x_param: 'traffic_coupling_state', x_unit: 'state',
  y_metrics: [
    { key: 'requested_lkw_per_day', unit: 'LKW/day', label_key: 'chart_metric_requested_lkw' },
    { key: 'served_lkw_per_day', unit: 'LKW/day', label_key: 'chart_metric_served_lkw' },
    { key: 'spilled_lkw_per_day', unit: 'LKW/day', label_key: 'chart_metric_spilled_lkw' },
    { key: 'capacity_lkw_per_day', unit: 'LKW/day', label_key: 'chart_metric_capacity_lkw' },
    { key: 'capacity_utilization_pct', unit: '%', label_key: 'chart_metric_capacity_utilization' },
    { key: 'transport_benefit_mio_eur', unit: 'Mio. EUR/a', label_key: 'chart_metric_transport_benefit' }
  ],
  points: [
    { x: 'uncoupled_stub', flag: 'uncoupled_stub', values: { requested_lkw_per_day: 0, served_lkw_per_day: 0, spilled_lkw_per_day: 0, capacity_lkw_per_day: 5760, capacity_utilization_pct: 0, transport_benefit_mio_eur: 0 } },
    { x: 'coupled_served_5760', flag: 'coupled_traffic_state', values: { requested_lkw_per_day: rnd(requested, 3), served_lkw_per_day: rnd(served, 3), spilled_lkw_per_day: rnd(spill, 3), capacity_lkw_per_day: 5760, capacity_utilization_pct: rnd(served / 5760 * 100, 3), transport_benefit_mio_eur: rnd(benefitBase, 4) } }
  ]
});
const synergyVals = [0.005, 0.01, 0.02];
const pv60 = (1 - Math.pow(1 + base, -60)) / base;
modulationSeries.push({
  series_id: 'traffic_synergy_sensitivity', category: 'traffic_coupling', title_key: 'chart_mod_traffic_synergy_title',
  x_param: 'shared_corridor_synergy_mio_eur_per_km_year', x_unit: 'Mio. EUR/km/a',
  y_metrics: [
    { key: 'annual_150km_mio_eur', unit: 'Mio. EUR/a', label_key: 'chart_metric_annual_synergy_150km' },
    { key: 'pv_60y_1_8pct_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_pv_synergy_60y' },
    { key: 'headline_coupling_rent_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_headline_coupling_rent' }
  ],
  points: synergyVals.map((x) => ({
    x,
    flag: 'sensitivity_only_no_headline',
    values: {
      annual_150km_mio_eur: rnd(x * 150, 4),
      pv_60y_1_8pct_mio_eur: rnd(x * 150 * pv60, 4),
      headline_coupling_rent_mio_eur: 0
    }
  }))
});

// Monte Carlo quantile curves + probabilities
const qKeyMap = { 5: 'p05', 10: 'p10', 25: 'p25', 50: 'p50', 75: 'p75', 90: 'p90', 95: 'p95' };
const mBase = unc.scenarios.base.metrics;
const mHA = unc.scenarios.honest_all_on.metrics;
modulationSeries.push({
  series_id: 'mc_quantiles', category: 'monte_carlo', title_key: 'chart_mod_mc_quantiles_title',
  x_param: 'quantile_pct', x_unit: '%',
  y_metrics: [
    { key: 'base_nki_with_external_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_nki_mio_eur' },
    { key: 'base_nki_without_external_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_nki_no_ext_mio_eur' },
    { key: 'honest_all_on_nki_with_external_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_nki_mio_eur' },
    { key: 'honest_all_on_nki_without_external_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_nki_no_ext_mio_eur' },
    { key: 'base_bcr', unit: 'ratio', label_key: 'chart_metric_bcr' },
    { key: 'honest_all_on_bcr', unit: 'ratio', label_key: 'chart_metric_bcr' }
  ],
  points: Object.keys(qKeyMap).map((x) => {
    const q = qKeyMap[x];
    return {
      x: Number(x),
      ...(Number(x) === 50 ? { flag: 'median' } : {}),
      values: {
        base_nki_with_external_mio_eur: mBase.nki_pv_60_mio_eur[q],
        base_nki_without_external_mio_eur: mBase.nki_without_external_costs[q],
        honest_all_on_nki_with_external_mio_eur: mHA.nki_pv_60_mio_eur[q],
        honest_all_on_nki_without_external_mio_eur: mHA.nki_without_external_costs[q],
        base_bcr: mBase.bcr_60[q],
        honest_all_on_bcr: mHA.bcr_60[q]
      }
    };
  })
});
modulationSeries.push({
  series_id: 'mc_probabilities', category: 'monte_carlo', title_key: 'chart_mod_mc_probabilities_title',
  x_param: 'scenario', x_unit: 'id',
  y_metrics: [
    { key: 'prob_nki_positive', unit: 'share', label_key: 'chart_metric_prob_nki_positive' },
    { key: 'share_distribution_locked', unit: 'share', label_key: 'chart_metric_share_locked' },
    { key: 'prob_dscr_ge_1_2', unit: 'share', label_key: 'chart_metric_prob_dscr' },
    { key: 'fnpv_p50_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_fnpv_p50' }
  ],
  points: [
    { x: 'base', flag: 'locked_100pct', values: { prob_nki_positive: mBase.prob_nki_positive, share_distribution_locked: mBase.share_distribution_locked, prob_dscr_ge_1_2: mBase.prob_dscr_ge_1_2, fnpv_p50_mio_eur: mBase.fnpv_4_mio_eur.p50 } },
    { x: 'honest_all_on', flag: 'locked_100pct', values: { prob_nki_positive: mHA.prob_nki_positive, share_distribution_locked: mHA.share_distribution_locked, prob_dscr_ge_1_2: mHA.prob_dscr_ge_1_2, fnpv_p50_mio_eur: mHA.fnpv_4_mio_eur.p50 } }
  ]
});

// DEM profile summary + elevation/gradient series
const variantProfiles = ['P1-B', 'P2-B', 'P3-B'];
const demSummaryPoints = variantProfiles.map((id) => {
  const v = routes.variants.find((x) => x.id === id);
  const nominalCapex = v.nominal_length_km * 22.5 * (v.terrain_factor || 1.25) + (v.nodes || 0) * 150;
  const demCapex = v.capex_base_mio_eur;
  return {
    x: id,
    flag: v.max_gradient_pct > 10 ? 'h2_exceeded' : 'within_h2_limit',
    values: {
      nominal_length_km: v.nominal_length_km,
      dem_profile_length_km: v.dem_profile_length_km,
      max_gradient_pct: v.max_gradient_pct,
      h2_limit_pct: 10,
      nominal_capex_mio_eur: rnd(nominalCapex, 2),
      dem_capex_mio_eur: demCapex,
      capex_delta_mio_eur: rnd(demCapex - nominalCapex, 2),
      min_radius_m: v.min_radius_m
    }
  };
});
modulationSeries.push({
  series_id: 'dem_profile_summary', category: 'dem_profile', title_key: 'chart_mod_dem_summary_title',
  x_param: 'variant_id', x_unit: 'id',
  y_metrics: [
    { key: 'nominal_length_km', unit: 'km', label_key: 'chart_metric_nominal_length_km' },
    { key: 'dem_profile_length_km', unit: 'km', label_key: 'chart_metric_dem_length_km' },
    { key: 'max_gradient_pct', unit: '%', label_key: 'chart_metric_max_gradient_pct' },
    { key: 'h2_limit_pct', unit: '%', label_key: 'chart_metric_h2_limit_pct' },
    { key: 'nocminal_capex_placeholder', unit: 'x', label_key: 'chart_metric_h2_limit_pct' }
  ].filter((m) => m.key !== 'nocminal_capex_placeholder').concat([
    { key: 'nominal_capex_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_nominal_capex' },
    { key: 'dem_capex_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_dem_capex' },
    { key: 'capex_delta_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_capex_delta' },
    { key: 'min_radius_m', unit: 'm', label_key: 'chart_metric_min_radius' }
  ]),
  points: demSummaryPoints
});
function havKm(a, b) {
  const R = 6371.0088;
  const toRad = (d) => d * Math.PI / 180;
  const dLat = toRad(b.lat - a.lat), dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat), lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
for (const id of variantProfiles) {
  const prof = read(`data/dem_profiles/${id}.json`);
  const pts = prof.points;
  let chain = 0;
  const points = pts.map((pt, i) => {
    let grad = 0;
    if (i > 0) {
      const d = havKm(pts[i - 1], pt);
      chain += d;
      grad = d > 1e-9 ? Math.abs(pt.elev_m - pts[i - 1].elev_m) / (d * 1000) * 100 : 0;
    }
    const p = {
      x: rnd(chain, 3),
      values: { elevation_m: pt.elev_m, gradient_pct: rnd(grad, 3), h2_gradient_limit_pct: 10 }
    };
    if (grad > 10) p.flag = 'h2_exceeded';
    return p;
  });
  modulationSeries.push({
    series_id: `dem_profile_${id.toLowerCase().replace('-', '_')}`, category: 'dem_profile',
    title_key: `chart_mod_dem_profile_${id.replace('-', '_')}_title`,
    x_param: 'chainage_km', x_unit: 'km',
    y_metrics: [
      { key: 'elevation_m', unit: 'm', label_key: 'chart_metric_elevation_m' },
      { key: 'gradient_pct', unit: '%', label_key: 'chart_metric_gradient_pct' },
      { key: 'h2_gradient_limit_pct', unit: '%', label_key: 'chart_metric_h2_limit_pct' }
    ],
    points
  });
}

// highway damping ledger
const hwPoints = highways.map((h) => {
  const mode = h.coverage_mode || 'model_extrapolation';
  const band = Array.isArray(h.damping_sensitivity_band_pct) && h.damping_sensitivity_band_pct.length === 2
    ? h.damping_sensitivity_band_pct : (mode === 'heuristic_api_mapping' ? [-10, 10] : [-15, 15]);
  const loPct = band[0], hiPct = band[1];
  const factor = typeof h.measured_damping_factor === 'number' ? h.measured_damping_factor : 1.0;
  const ciLow = Math.max(0.70, factor * (1 + loPct / 100));
  const ciHigh = Math.min(1.0, factor * (1 + hiPct / 100));
  return {
    x: h.id,
    flag: mode === 'heuristic_api_mapping' ? 'heuristic_api' : 'model_extrapolation',
    values: {
      damping_factor: rnd(factor, 4),
      band_low_pct: loPct,
      band_high_pct: hiPct,
      ci_low_factor: rnd(ciLow, 4),
      ci_high_factor: rnd(ciHigh, 4)
    },
    ci_low: { damping_factor: rnd(ciLow, 4) },
    ci_high: { damping_factor: rnd(ciHigh, 4) }
  };
});
modulationSeries.push({
  series_id: 'highway_damping_ledger', category: 'highway_damping', title_key: 'chart_mod_highway_damping_title',
  x_param: 'corridor_id', x_unit: 'id',
  y_metrics: [
    { key: 'damping_factor', unit: 'ratio', label_key: 'chart_metric_damping_factor' },
    { key: 'band_low_pct', unit: '%', label_key: 'chart_metric_band_low_pct' },
    { key: 'band_high_pct', unit: '%', label_key: 'chart_metric_band_high_pct' }
  ],
  points: hwPoints
});


// --- game strategy series from data/game_runs.json + data/game_pareto.json ---
const gameRuns = read('data/game_runs.json');
const gamePareto = read('data/game_pareto.json');
const paretoPathSet = new Set((gamePareto.pareto_frontier || []).map((e) => e.path.join(',')));
const h2BestPath = ((gamePareto.top_picks || {}).best_h2_free || {}).path;
const h2BestKey = Array.isArray(h2BestPath) ? h2BestPath.join(',') : '';
const baselineMetrics = (gamePareto.rollout_bridge || {}).baseline_metrics || {};
const scatterPoints = gameRuns.runs.map((r) => ({
  x: Array.isArray(r.path) ? r.path.join(',') : String(r.path),
  values: {
    nki_mio_eur: rnd(r.nki_mio_eur, 4),
    bcr: rnd(r.bcr, 6),
    min_dscr_value: rnd(typeof r.min_dscr === 'number' ? r.min_dscr : 0, 6),
    min_dscr_defined: typeof r.min_dscr === 'number' ? 1 : 0,
    funding_gap_pct: rnd(r.funding_gap_pct, 4),
    tco_diff_discounted_mio_eur: rnd(r.tco_diff_discounted_mio_eur, 4),
    is_pareto: paretoPathSet.has(r.path) ? 1 : 0,
    is_h2_free: r.risk_flags.includes('open_research_question') ? 0 : 1,
    is_h2_free_best: r.path === h2BestKey ? 1 : 0,
    is_baseline: 0
  }
}));
scatterPoints.push({
  x: 'v1.3.1_baseline', flag: 'baseline',
  values: {
    nki_mio_eur: rnd(baselineMetrics.nki_mio_eur, 4),
    bcr: rnd(baselineMetrics.bcr, 6),
    min_dscr_value: rnd(typeof baselineMetrics.min_dscr === 'number' ? baselineMetrics.min_dscr : 0, 6),
    min_dscr_defined: 1,
    funding_gap_pct: rnd(baselineMetrics.funding_gap_pct, 4),
    tco_diff_discounted_mio_eur: rnd(baselineMetrics.tco_diff_discounted_mio_eur, 4),
    is_pareto: 0, is_h2_free: 1, is_h2_free_best: 0, is_baseline: 1
  }
});
modulationSeries.push({
  series_id: 'game_pareto_scatter', category: 'game_pareto', title_key: 'chart_mod_game_pareto_scatter_title',
  x_param: 'path', x_unit: 'id',
  y_metrics: [
    { key: 'nki_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_nki_mio_eur' },
    { key: 'bcr', unit: 'ratio', label_key: 'chart_metric_bcr' },
    { key: 'min_dscr_value', unit: 'ratio', label_key: 'chart_metric_min_dscr_value' },
    { key: 'min_dscr_defined', unit: 'flag', label_key: 'chart_metric_min_dscr_defined' },
    { key: 'funding_gap_pct', unit: '%', label_key: 'chart_metric_funding_gap_pct' },
    { key: 'tco_diff_discounted_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_tco_diff_discounted_mio_eur' },
    { key: 'is_pareto', unit: 'flag', label_key: 'chart_metric_is_pareto' },
    { key: 'is_h2_free', unit: 'flag', label_key: 'chart_metric_is_h2_free' },
    { key: 'is_h2_free_best', unit: 'flag', label_key: 'chart_metric_is_h2_free_best' },
    { key: 'is_baseline', unit: 'flag', label_key: 'chart_metric_is_baseline' }
  ],
  points: scatterPoints
});
const leverPoints = [];
for (const round of gamePareto.lever_dominance || []) {
  for (const opt of round.options || []) {
    const leverValues = {
      round_index: round.round_index,
      top_decile_share_pct: opt.top_decile_share_pct,
      mean_delta_nki_mio_eur: opt.mean_delta_nki_mio_eur,
      mean_delta_dscr_defined: typeof opt.mean_delta_dscr === 'number' ? 1 : 0,
      is_no_regret: opt.is_no_regret ? 1 : 0
    };
    if (typeof opt.mean_delta_dscr === 'number') leverValues.mean_delta_dscr = opt.mean_delta_dscr;
    leverPoints.push({
      x: `R${round.round_index + 1}_${opt.option_id}`,
      flag: opt.is_no_regret ? 'no_regret' : 'option',
      values: leverValues
    });
  }
}
modulationSeries.push({
  series_id: 'game_lever_dominance', category: 'game_pareto', title_key: 'chart_mod_game_lever_dominance_title',
  x_param: 'round_option', x_unit: 'id',
  y_metrics: [
    { key: 'top_decile_share_pct', unit: '%', label_key: 'chart_metric_top_decile_share_pct' },
    { key: 'mean_delta_nki_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_mean_delta_nki_mio_eur' },
    { key: 'mean_delta_dscr', unit: 'ratio', label_key: 'chart_metric_mean_delta_dscr' },
    { key: 'mean_delta_dscr_defined', unit: 'flag', label_key: 'chart_metric_mean_delta_dscr_defined' },
    { key: 'is_no_regret', unit: 'flag', label_key: 'chart_metric_is_no_regret' }
  ],
  points: leverPoints
});
const bridge = gamePareto.rollout_bridge || { baseline_metrics: {}, steps: [] };
const rolloutPoints = [{
  x: 'baseline', flag: 'baseline',
  values: {
    nki_mio_eur: rnd(bridge.baseline_metrics.nki_mio_eur, 4),
    bcr: rnd(bridge.baseline_metrics.bcr, 6),
    min_dscr_value: rnd(typeof bridge.baseline_metrics.min_dscr === 'number' ? bridge.baseline_metrics.min_dscr : 0, 6),
    tco_diff_discounted_mio_eur: rnd(bridge.baseline_metrics.tco_diff_discounted_mio_eur, 4),
    funding_gap_pct: rnd(bridge.baseline_metrics.funding_gap_pct, 4),
    delta_nki_mio_eur: 0,
    delta_dscr: 0
  }
}];
for (const st of bridge.steps || []) {
  const cmx = st.cumulative_metrics;
  rolloutPoints.push({
    x: `step_${st.step_index}_${st.chosen_option_id}`,
    flag: st.step_index === 5 ? 'target' : 'step',
    values: {
      nki_mio_eur: rnd(cmx.nki_mio_eur, 4),
      bcr: rnd(cmx.bcr, 6),
      min_dscr_value: rnd(typeof cmx.min_dscr === 'number' ? cmx.min_dscr : 0, 6),
      tco_diff_discounted_mio_eur: rnd(cmx.tco_diff_discounted_mio_eur, 4),
      funding_gap_pct: rnd(cmx.funding_gap_pct, 4),
      delta_nki_mio_eur: rnd(st.delta_nki_mio_eur, 4),
      delta_dscr: rnd(st.delta_dscr, 6)
    }
  });
}
modulationSeries.push({
  series_id: 'game_rollout_bridge', category: 'game_pareto', title_key: 'chart_mod_game_rollout_bridge_title',
  x_param: 'rollout_step', x_unit: 'id',
  y_metrics: [
    { key: 'nki_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_nki_mio_eur' },
    { key: 'bcr', unit: 'ratio', label_key: 'chart_metric_bcr' },
    { key: 'min_dscr_value', unit: 'ratio', label_key: 'chart_metric_min_dscr_value' },
    { key: 'tco_diff_discounted_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_tco_diff_discounted_mio_eur' },
    { key: 'funding_gap_pct', unit: '%', label_key: 'chart_metric_funding_gap_pct' },
    { key: 'delta_nki_mio_eur', unit: 'Mio. EUR', label_key: 'chart_metric_delta_nki_mio_eur' },
    { key: 'delta_dscr', unit: 'ratio', label_key: 'chart_metric_delta_dscr' }
  ],
  points: rolloutPoints
});


// --- v1.5.0 sustainability LCA series (docs/09) ---
const sustainability = read('data/sustainability_lca.json');
const lcaScenarioOrder = ['tsb_standard_concrete', 'tsb_low_carbon', 'highway_expansion_6_to_8', 'rail_nbs_reference'];
const lcaPoints = lcaScenarioOrder.map((id) => {
  const sc = sustainability.scenarios[id];
  const c = sustainability.computed.scenarios[id];
  return {
    x: id,
    values: {
      build_tco2e_per_km: rnd(c.build_tco2e_per_km.base, 2),
      maintenance_tco2e_per_km: rnd(c.maintenance_tco2e_per_km.base, 2),
      eol_tco2e_per_km: rnd(c.eol_tco2e_per_km.base, 2),
      lifecycle_min_tco2e_per_km: rnd(c.lifecycle_tco2e_per_km.min, 2),
      lifecycle_max_tco2e_per_km: rnd(c.lifecycle_tco2e_per_km.max, 2),
      lifecycle_tco2e_per_km: rnd(c.lifecycle_tco2e_per_km.base, 2),
      co2_payback_applicable: c.co2_payback_years ? 1 : 0,
      ...(c.co2_payback_years ? { co2_payback_years: rnd(c.co2_payback_years.base, 2) } : {}),
      concrete_t_per_km: rnd(c.concrete_t_per_km.base, 0),
      asphalt_t_per_km: rnd(c.asphalt_t_per_km.base, 0),
      steel_t_per_km: rnd(c.steel_t_per_km.base, 0)
    }
  };
});
modulationSeries.push({
  series_id: 'lca_60y_material_co2',
  category: 'sustainability_lca',
  title_key: 'chart_mod_lca_material_co2_title',
  x_param: 'scenario',
  x_unit: 'id',
  y_metrics: [
    { key: 'build_tco2e_per_km', unit: 't CO2e/km', label_key: 'chart_metric_build_tco2e_per_km' },
    { key: 'maintenance_tco2e_per_km', unit: 't CO2e/km', label_key: 'chart_metric_maintenance_tco2e_per_km' },
    { key: 'eol_tco2e_per_km', unit: 't CO2e/km', label_key: 'chart_metric_eol_tco2e_per_km' },
    { key: 'lifecycle_min_tco2e_per_km', unit: 't CO2e/km', label_key: 'chart_metric_lifecycle_tco2e_per_km' },
    { key: 'lifecycle_max_tco2e_per_km', unit: 't CO2e/km', label_key: 'chart_metric_lifecycle_tco2e_per_km' },
    { key: 'lifecycle_tco2e_per_km', unit: 't CO2e/km', label_key: 'chart_metric_lifecycle_tco2e_per_km' },
    { key: 'co2_payback_years', unit: 'years', label_key: 'chart_metric_co2_payback_years' },
    { key: 'co2_payback_applicable', unit: 'flag', label_key: 'chart_metric_co2_payback_applicable' },
    { key: 'concrete_t_per_km', unit: 't/km', label_key: 'chart_metric_concrete_t_per_km' },
    { key: 'asphalt_t_per_km', unit: 't/km', label_key: 'chart_metric_asphalt_t_per_km' },
    { key: 'steel_t_per_km', unit: 't/km', label_key: 'chart_metric_steel_t_per_km' }
  ],
  points: lcaPoints
});
const sealingOrder = ['tsb_elevated', 'highway_expansion_6_to_8', 'rail_nbs_reference'];
const sealingPoints = sealingOrder.map((id) => {
  const c = sustainability.computed.soil_sealing[id];
  return {
    x: id,
    values: {
      full_sealed_m2_per_km: rnd(c.full_sealed_m2_per_km.base, 0),
      partial_sealed_m2_per_km: rnd(c.partial_sealed_m2_per_km.base, 0),
      overbuilt_unsealed_m2_per_km: rnd(c.overbuilt_unsealed_m2_per_km.base, 0),
      total_corridor_m2_per_km: rnd(c.total_corridor_m2_per_km.base, 0)
    }
  };
});
modulationSeries.push({
  series_id: 'soil_sealing_comparison',
  category: 'sustainability_lca',
  title_key: 'chart_mod_soil_sealing_title',
  x_param: 'scenario',
  x_unit: 'id',
  y_metrics: [
    { key: 'full_sealed_m2_per_km', unit: 'm2/km', label_key: 'chart_metric_full_sealed_m2_per_km' },
    { key: 'partial_sealed_m2_per_km', unit: 'm2/km', label_key: 'chart_metric_partial_sealed_m2_per_km' },
    { key: 'overbuilt_unsealed_m2_per_km', unit: 'm2/km', label_key: 'chart_metric_overbuilt_unsealed_m2_per_km' },
    { key: 'total_corridor_m2_per_km', unit: 'm2/km', label_key: 'chart_metric_total_corridor_m2_per_km' }
  ],
  points: sealingPoints
});

const chartSeries = {
  schema_version: '1.4.0',
  provenance: {
    generated_at_utc: process.env.SOURCE_DATE_UTC || '2026-12-27T00:00:00Z',
    git_commit: commitSha,
    umd_sha256: powerUmdSha,
    mc_seed: unc.seed,
    discount_rate_base: base,
    sources: [
      'data/cost_model.json',
      'data/uncertainty_summary.json',
      'data/route_variants.json',
      'data/dem_profiles/P1-B.json',
      'data/dem_profiles/P2-B.json',
      'data/dem_profiles/P3-B.json',
      'data/highways.json',
      'js/economics.js',
      'js/power_core.mjs',
      'js/power_simulation.js',
      'data/game_runs.json',
      'data/game_pareto.json',
      'data/sustainability_lca.json'
    ]
  },
  model_evolution: modelEvolution,
  modulation_series: modulationSeries
};

const text = JSON.stringify(canon(chartSeries), null, 2) + '\n';
const outPath = path.join(ROOT, 'data/chart_series.json');
if (process.argv.includes('--check')) {
  const cur = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8') : null;
  if (cur !== text) { console.error('FEHLER: data/chart_series.json weicht von kanonischer Generierung ab'); process.exit(1); }
  console.log('OK: data/chart_series.json (schema 1.4.0) deterministisch (--check)');
} else {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, text);
  console.log(`OK: data/chart_series.json (schema 1.4.0, sha256 ${crypto.createHash('sha256').update(text).digest('hex')})`);
}
