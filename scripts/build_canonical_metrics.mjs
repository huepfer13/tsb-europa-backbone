#!/usr/bin/env node
// Deterministic Single Source of Truth (SSOT) manifest for all citable model metrics.
// Reads existing artifacts (cost_model, uncertainty_summary, game_pareto) plus repo metadata;
// never hardcodes model values. Usage: node scripts/build_canonical_metrics.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const round = (v, d) => {
  if (v === null || v === undefined) return v;
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`Nicht-endlicher Kennwert: ${v}`);
  const r = Number(v.toFixed(d));
  return Object.is(r, -0) ? 0 : r;
};

export function buildCanonicalMetrics() {
  const costModel = readJson('data/cost_model.json');
  const uncertainty = readJson('data/uncertainty_summary.json');
  const gamePareto = readJson('data/game_pareto.json');
  const languagesManifest = readJson('i18n/languages.json');
  const workflow = fs.readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8');

  const cr = costModel.computed_results;
  const pref = cr.p1_reference_default;
  const finBase = cr.financial_reference.base_honest.financial;
  const finAllOn = cr.financial_reference.all_on_honest.financial;
  const b0 = costModel.baulos0_business_case;
  const b0econ = b0.computed.economic_honest;
  const b0fin = b0.computed.financial_honest;

  const uncBase = uncertainty.scenarios.base.metrics;
  const uncHonestAllOn = uncertainty.scenarios.honest_all_on.metrics;

  const baselineNkiExact = cr.financial_reference.base_honest.economic.nkiMioEur;
  // Exakte diskontierte TCO-Differenz aus den cost_model-Parametern (nicht aus dem gerundeten 1041,4-Feld).
  const tcoDiscountRate = cr.discounted_tco_reference.discount_rate;
  const tcoHorizon = cr.discounted_tco_reference.horizon_years;
  const tcoPvFactor = (1 - Math.pow(1 + tcoDiscountRate, -tcoHorizon)) / tcoDiscountRate;
  const grossCapex = pref.capex_mio_eur;
  const fleetCfg = costModel.calculator.fleet_and_recapex;
  const fleetCapex = fleetCfg.fleet_capex_mio_eur;
  const ctrlShare = fleetCfg.control_power_electronics_share_infra_capex;
  const statorShare = fleetCfg.stator_components_share_infra_capex;
  const fleetLife = fleetCfg.fleet_lifespan_years;
  const ctrlLife = fleetCfg.control_power_electronics_lifespan_years;
  const statorLife = fleetCfg.stator_components_lifespan_years;
  const recapexDiscounted = (fleetCapex + ctrlShare * grossCapex) / Math.pow(1 + tcoDiscountRate, fleetLife)
    + (fleetCapex + ctrlShare * grossCapex) / Math.pow(1 + tcoDiscountRate, 2 * fleetLife)
    + (statorShare * grossCapex) / Math.pow(1 + tcoDiscountRate, statorLife);
  const tcoTsbDiscounted = grossCapex + fleetCapex + finBase.annualOpex * tcoPvFactor + recapexDiscounted;
  const railCfg = costModel.calculator.rail_reference;
  const railCapex = railCfg.capex_base_mio_eur;
  const railOpexAnnual = railCapex * railCfg.opex_pct_capex / 100;
  const tcoRailDiscounted = railCapex + railOpexAnnual * tcoPvFactor;
  const tcoDiffExact = tcoRailDiscounted - tcoTsbDiscounted;

  // Metadata derived from repo configuration/workflow (no numeric literals for counts).
  const testRefs = [...workflow.matchAll(/node\s+--test\s+(tests\/[A-Za-z0-9_.-]+\.test\.mjs)/g)].map((m) => m[1]);
  if (!testRefs.length) throw new Error('Keine node --test Referenzen in .github/workflows/pages.yml gefunden');
  const perFileCache = new Map();
  const countDeclaredTests = (rel) => {
    if (!perFileCache.has(rel)) {
      const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      perFileCache.set(rel, (txt.match(/^test\(/gm) || []).length);
    }
    return perFileCache.get(rel);
  };
  const testsTotal = testRefs.reduce((sum, rel) => sum + countDeclaredTests(rel), 0);
  const chartsTotal = fs.readdirSync(path.join(ROOT, 'assets/charts')).filter((f) => f.endsWith('.svg')).length;
  const languages = languagesManifest.languages.map((l) => l.code);

  const commitSha = gamePareto.provenance.git_commit;
  if (cr.chart_provenance.commit_sha !== commitSha) {
    throw new Error(`Provenance-Konflikt: cost_model.chart_provenance.commit_sha=${cr.chart_provenance.commit_sha} != game_pareto.provenance.git_commit=${commitSha}`);
  }
  const version = `v${gamePareto.schema_version}`;

  const lever = gamePareto.lever_dominance;
  const topNki = gamePareto.top_picks.best_h2_free;
  const financing = gamePareto.top_picks.lowest_funding_gap[0];
  const lastRound = lever[lever.length - 1];
  const debtFreeOption = lastRound.options.find((o) => o.mean_delta_dscr === null);
  if (!debtFreeOption) throw new Error('Keine schuldenfreie Option mit mean_delta_dscr=null in letzter Runde');
  const optB = lastRound.options.find((o) => o.option_id === 'B');
  const optC = lastRound.options.find((o) => o.option_id === 'C');
  if (!optB || !optC) throw new Error('Optionen B/C der letzten Runde fehlen');

  // No-regret threshold is the solver contract; read it from the solver source instead of duplicating it.
  const solveSrc = fs.readFileSync(path.join(ROOT, 'scripts/solve_game.mjs'), 'utf8');
  const noRegretMatch = solveSrc.match(/share\s*>=\s*([0-9.]+)/);
  if (!noRegretMatch) throw new Error('No-Regret-Schwelle im Solver nicht gefunden');
  const noRegretThresholdPct = round(Number(noRegretMatch[1]) * 100, 1);
  const noRegretCount = lever.reduce((sum, r) => sum + r.options.filter((o) => o.is_no_regret).length, 0);

  const r1c = lever[0].options.find((o) => o.option_id === 'C');
  const r2c = lever[1].options.find((o) => o.option_id === 'C');
  if (!r1c || !r2c) throw new Error('R1=C oder R2=C fehlt');
  const combinedGainExact = topNki.metrics.nki_mio_eur - baselineNkiExact;
  const contingencyRoundTopShares = lever
    .filter((r) => r.round_index >= lever.length - 3)
    .map((r) => Math.max(...r.options.map((o) => o.top_decile_share_pct)));
  const contingencyRange = [round(Math.min(...contingencyRoundTopShares), 1), round(Math.max(...contingencyRoundTopShares), 1)];

  const pathsPerLastOption = gamePareto.provenance.evaluated_paths / lastRound.options.length;
  if (!Number.isInteger(pathsPerLastOption)) throw new Error('Pfadanzahl je Runde-5-Option nicht ganzzahlig');

  // Reverse-CBA derived from canonical cost_model fields.
  const horizonYears = costModel.calculator.horizon_years;
  const discountRate = costModel.calculator.discount_rate;
  const pvFactor = (1 - Math.pow(1 + discountRate, -horizonYears)) / discountRate;
  const trips = pref.trips_per_year;
  const lengthKm = costModel.calculator.length_km;
  const co2Factor = costModel.calculator.co2_saved_t_per_truck_km;
  const extFactor = costModel.calculator.external_cost_saved_eur_per_truck_km;
  const co2Price = costModel.calculator.sliders.co2_price_eur_per_t.default;
  const co2Annual = trips * lengthKm * co2Factor * co2Price / 1e6;
  const otherExternalAnnual = trips * lengthKm * extFactor / 1e6;
  const totalAnnualBenefit = co2Annual + otherExternalAnnual;

  // Baulos 0 honest PV factor follows the same construction S-curve discounting as economics.js.
  const b0Horizon = b0.horizon_years;
  const b0Rate = b0.discount_rate;
  const b0BuildYears = b0.financial.construction_curve.length;
  let b0PvFactor = 0;
  for (let year = 1; year <= b0Horizon; year += 1) {
    b0PvFactor += 1 / Math.pow(1 + b0Rate, b0BuildYears + year - 1);
  }

  const gapAnnual = (nki, factor) => (-nki) / factor;
  const p1GapAnnual = gapAnnual(baselineNkiExact, pvFactor);
  const cccBcGapAnnual = gapAnnual(topNki.metrics.nki_mio_eur, pvFactor);
  const cccCcGapAnnual = gapAnnual(financing.metrics.nki_mio_eur, pvFactor);
  const b0GapAnnual = gapAnnual(b0econ.nkiMioEur, b0PvFactor);

  const manifest = {
    schema_version: '1.0.0',
    provenance: {
      version,
      commit_sha: commitSha,
      umd_sha256: gamePareto.provenance.umd_sha256,
      evaluated_paths: gamePareto.provenance.evaluated_paths,
      tests_total: testsTotal,
      charts_total: chartsTotal,
      languages
    },
    baseline: {
      p1: {
        nki_mio_eur: round(baselineNkiExact, 3),
        bcr: round(cr.financial_reference.base_honest.economic.bcr, 3),
        mc_p50_mio_eur: round(uncBase.nki_pv_60_mio_eur.p50, 1),
        honest_all_on_mio_eur: round(uncHonestAllOn.nki_pv_60_mio_eur.p50, 1),
        tco_diff_disc_mio_eur: round(tcoDiffExact, 3),
        min_dscr_base: round(finBase.minDscr, 3),
        min_dscr_all_on: round(finAllOn.minDscr, 3),
        funding_gap_pct: Number(finBase.fundingGapPct)
      },
      baulos0: {
        nki_mio_eur: round(b0econ.nkiMioEur, 1),
        bcr: round(b0econ.bcr, 3),
        min_dscr: round(b0fin.minDscr, 3),
        funding_gap_pct: Number(b0fin.fundingGapPct)
      }
    },
    strategy_pareto: {
      pareto_count: gamePareto.provenance.pareto_count,
      no_regret_threshold_pct: noRegretThresholdPct,
      no_regret_count: noRegretCount,
      core_levers_ge_70pct: {
        r1_c_top_decile_pct: round(r1c.top_decile_share_pct, 2),
        r2_c_top_decile_pct: round(r2c.top_decile_share_pct, 2),
        combined_nki_gain_mio_eur: round(combinedGainExact, 2)
      },
      contingency_rounds_3_to_5_range_pct: contingencyRange,
      nki_opt_and_best_h2_free: {
        path: topNki.path.join(','),
        is_pareto: topNki.is_pareto,
        nki_mio_eur: round(topNki.metrics.nki_mio_eur, 3),
        bcr: round(topNki.metrics.bcr, 3),
        min_dscr: round(topNki.metrics.min_dscr, 3),
        funding_gap_pct: round(topNki.metrics.funding_gap_pct, 2),
        replay_url: topNki.replay_url
      },
      financing_opt: {
        path: financing.path.join(','),
        is_pareto: financing.is_pareto,
        nki_mio_eur: round(financing.metrics.nki_mio_eur, 3),
        bcr: round(financing.metrics.bcr, 3),
        min_dscr: round(financing.metrics.min_dscr, 3),
        funding_gap_pct: round(financing.metrics.funding_gap_pct, 2),
        replay_url: financing.replay_url
      },
      debt_free_dscr_semantics: {
        option: `R${lastRound.round_index + 1}=${debtFreeOption.option_id}`,
        paths_count: pathsPerLastOption,
        min_dscr_value: null,
        r5_b_mean_delta_dscr_defined: round(optB.mean_delta_dscr, 3),
        r5_c_mean_delta_dscr_defined: round(optC.mean_delta_dscr, 3)
      }
    },
    reverse_cba: {
      horizon_years: horizonYears,
      discount_rate_pct: round(discountRate * 100, 1),
      pv_factor: round(pvFactor, 4),
      already_included_external_mio_a: {
        co2_shadow_price: round(co2Annual, 1),
        other_external_costs: round(otherExternalAnnual, 1),
        total: round(totalAnnualBenefit, 1)
      },
      annual_benefit_gap_to_bcr_1_mio_a: {
        p1_baseline: round(p1GapAnnual, 1),
        baulos0: round(b0GapAnnual, 1),
        pareto_ccc_bc: round(cccBcGapAnnual, 1),
        pareto_ccc_cc: round(cccCcGapAnnual, 1)
      },
      pareto_ccc_bc_required_annual_benefit_mio_a: round(totalAnnualBenefit + cccBcGapAnnual, 1),
      unmodeled_non_claims: [
        'passenger_transport_time_savings',
        'avoided_redispatch_and_grid_relief',
        'supply_security_resilience',
        'h2_open_research_question',
        'rollout_detour_delay_stranded_asset_costs'
      ]
    }
  };
  return manifest;
}

function main() {
  const check = process.argv.includes('--check');
  const manifest = buildCanonicalMetrics();
  const text = JSON.stringify(manifest, null, 2) + '\n';
  const file = path.join(ROOT, 'data/canonical_metrics.json');
  if (check) {
    if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) {
      console.error('FEHLER: data/canonical_metrics.json weicht von kanonischer SSOT-Ausgabe ab');
      process.exit(1);
    }
    const sha = crypto.createHash('sha256').update(text).digest('hex');
    console.log(`OK: data/canonical_metrics.json deterministisch (Schema ${manifest.schema_version}, ${manifest.provenance.evaluated_paths} Pfade, ${manifest.provenance.tests_total} Tests, ${manifest.provenance.charts_total} Charts, sha256 ${sha.slice(0, 12)})`);
    return;
  }
  fs.writeFileSync(file, text, 'utf8');
  console.log(`OK: data/canonical_metrics.json geschrieben (Schema ${manifest.schema_version})`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (err) { console.error('FEHLER:', err.message); process.exit(1); }
}
