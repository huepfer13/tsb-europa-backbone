#!/usr/bin/env node
// Deterministic chart-series export (P0): canonical JSON only, no timestamp.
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
const costModel = read('data/cost_model.json');
const unc = read('data/uncertainty_summary.json');
const uncSha = sha256('data/uncertainty_summary.json');
const powerUmdSha = sha256('js/power_simulation.js');
const prov = costModel.computed_results.chart_provenance || {};
const commitSha = process.env.MODEL_COMMIT_SHA || prov.commit_sha || 'c50c498';
const schemaVersion = '1.0';
if (prov.uncertainty_summary_sha256 && prov.uncertainty_summary_sha256 !== uncSha) throw new Error(`uncertainty_summary_sha256 mismatch: ref=${prov.uncertainty_summary_sha256} actual=${uncSha}`);
const rBase = ECON.computeProjectEconomics(costModel, {});
const rPv = ECON.computeProjectEconomics(costModel, { pv: true });
const rAll = ECON.computeProjectEconomics(costModel, { pv: true, hvdc: true, fiber: true });
const r3 = (v) => typeof v === 'number' && Number.isFinite(v) ? Number(v.toFixed(3)) : v;
const r4 = (v) => typeof v === 'number' && Number.isFinite(v) ? Number(v.toFixed(4)) : v;
const r2 = (v) => typeof v === 'number' && Number.isFinite(v) ? Number(v.toFixed(2)) : v;
const canon = (obj) => {
  if (Array.isArray(obj)) return obj.map(canon);
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const k of Object.keys(obj).sort()) out[k] = canon(obj[k]);
    return out;
  }
  return obj;
};
const m = unc.scenarios.honest_all_on.metrics;
const q = (metric) => ({ p05: metric.p05, p25: metric.p25, p50: metric.p50, p75: metric.p75, p95: metric.p95 });
const series = {
  schema_version: schemaVersion,
  generated_by: 'scripts/export_chart_series.mjs',
  seed: unc.seed,
  seed_lock: true,
  rounding: { mio_eur: 2, bcr: 4, ratios: 4 },
  provenance: {
    schema_version: schemaVersion,
    git_commit_sha: commitSha,
    uncertainty_summary_sha256: uncSha,
    power_umd_sha256: powerUmdSha,
    uncertainty_seed: unc.seed,
    uncertainty_n_samples: unc.n_samples,
    cost_model_schema_version: costModel.schema_version
  },
  capacity_spill_waterfall: {
    source: 'P0-1 / calculator.capacity_coupling',
    requested_lkw_per_day: r2(rBase.gross.requestedLkwPerDay),
    served_lkw_per_day: r2(rBase.gross.servedLkwPerDay),
    spilled_lkw_per_day: r2(rBase.gross.spilledLkwPerDay),
    effective_capacity_lkw_per_day: r2(rBase.gross.effectiveCapacityLkwPerDay),
    capacity_utilization_pct: r4(rBase.gross.capacityUtilizationPct),
    spill_share_pct: r4(rBase.gross.spillSharePct),
    edge_capacity_trucks_per_day: costModel.calculator.capacity_coupling.edge_capacity_trucks_per_day,
    availability_factor: costModel.calculator.capacity_coupling.availability_factor
  },
  nki_bcr_bridge: {
    unit: 'Mio. EUR',
    snapshots: [
      { id: 'pre_p0_1_snapshot', label: 'vor P0-1 (ungedeckelt, historisch)', commit: 'pre-0058046', gross_nki: 360.6, gross_bcr: 1.054, honest_nki: -644.4, honest_bcr: 0.899, all_on_nki: 901.6, all_on_bcr: 1.148, nki_without_external_costs: null, archived: true },
      { id: 'p0_1_0058046', label: 'P0-1 Kapazitaetsdeckel', commit: '0058046', gross_nki: -2917.24, gross_bcr: 0.5598, honest_nki: -2866.62, honest_bcr: 0.5509, all_on_nki: -2376.30, all_on_bcr: 0.6095, nki_without_external_costs: null, archived: true },
      { id: 'p0_2_03563c6', label: 'P0-2 Brutto-OPEX & Ledger', commit: '03563c6', gross_nki: -2917.24, gross_bcr: 0.5598, honest_nki: -2866.62, honest_bcr: 0.5509, all_on_nki: -3004.92, all_on_bcr: 0.5525, gross_capex_all_on_mio_eur: 3890.0, opex_all_on_mio_eur: 85.58, energy_cost_mio_eur_per_year: 160.67, nki_without_external_costs: null, archived: true },
      { id: 'current_p0_3', label: 'P0-3 NKI-Split & TCO', commit: commitSha, gross_nki: r2(rBase.gross.nki), gross_bcr: r4(rBase.gross.bcr), honest_nki: r2(rBase.gross.nki), honest_bcr: r4(rBase.gross.bcr), all_on_nki: r2(rAll.gross.nki), all_on_bcr: r4(rAll.gross.bcr), all_on_gross_capex_mio_eur: r2(rAll.gross.capex), all_on_opex_mio_eur: r2(rAll.gross.opex), energy_cost_mio_eur_per_year: r2(rBase.energy_balance.energy_cost_mio_eur_per_year), nki_without_external_costs: r2(rBase.gross.nki_without_external_costs), bcr_without_external_costs: r4(rBase.gross.bcr_without_external_costs), archived: false }
    ]
  },
  energy_opex_ledger: {
    unit_demand: 'kWh/year', unit_cost: 'Mio. EUR/year',
    base: {
      traction_kwh_per_year: rBase.energy_balance.traction_kwh_per_year,
      auxiliary_kwh_per_year: rBase.energy_balance.auxiliary_kwh_per_year,
      total_demand_kwh_per_year: rBase.energy_balance.total_demand_kwh_per_year,
      opex_mio_eur_per_year: r2(rBase.energy_balance.opex_mio_eur_per_year),
      energy_cost_mio_eur_per_year: r2(rBase.energy_balance.energy_cost_mio_eur_per_year),
      energy_cost_exceeds_opex: rBase.energy_balance.energy_cost_exceeds_opex,
      self_consumption_mode: rBase.energy_balance.self_consumption_mode
    },
    pv_case: { pv_yield_kwh_per_year: rPv.energy_balance.pv_yield_kwh_per_year, annual_coverage_ratio: r4(rPv.energy_balance.annual_coverage_ratio), unverified_annual_ratio: r4(rPv.energy_balance.unverified_annual_ratio), self_consumption_mode: rPv.energy_balance.self_consumption_mode },
    all_on: { gross_capex_mio_eur: r2(rAll.gross.capex), opex_mio_eur_per_year: r2(rAll.gross.opex), multi_utility_capex_eur: rAll.multi_utility_capex.total_active_eur, electricity_cost_mio_eur_per_year: r2(rAll.energy_balance.energy_cost_mio_eur_per_year) },
    pv_energy_value: { line_class: 'private_revenue_or_transfer', included_in_welfare_core: false, pv_capex_eur: rPv.multi_utility_capex.total_active_eur, annual_pv_revenue_mio_eur: r2(rPv.pvRev) },
    opex_base: 'gross_capex',
    hvdc_cofinancing_is_welfare_resource_saving: false
  },
  mc_honest_bands: {
    scenario: 'honest_all_on',
    quantiles: 'P05/P25/P50/P75/P95 aus data/uncertainty_summary.json',
    nki_pv_60_mio_eur: q(m.nki_pv_60_mio_eur),
    nki_without_external_costs: q(m.nki_without_external_costs),
    bcr_60: q(m.bcr_60),
    bcr_without_external_costs: q(m.bcr_without_external_costs),
    share_distribution_locked: m.share_distribution_locked,
    prob_dscr_ge_1_2: m.prob_dscr_ge_1_2
  }
};
const text = JSON.stringify(canon(series), null, 2) + '\n';
const outPath = path.join(ROOT, 'data/chart_series.json');
if (process.argv.includes('--check')) {
  const cur = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8') : null;
  if (cur !== text) { console.error('FEHLER: data/chart_series.json weicht von kanonischer Generierung ab'); process.exit(1); }
  console.log('OK: data/chart_series.json deterministisch (--check)');
} else {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, text);
  console.log(`OK: data/chart_series.json (sha256 ${crypto.createHash('sha256').update(text).digest('hex')})`);
}
