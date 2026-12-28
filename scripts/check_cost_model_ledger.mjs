#!/usr/bin/env node
// Rechnet die Ledger-Felder aus data/cost_model.json gegen js/economics.js nach.
// Deterministisch, keine Abhängigkeiten ausser Node >= 22.
//   node scripts/check_cost_model_ledger.mjs [--verbose]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const ECON = require(path.join(ROOT, 'js/economics.js'));
const model = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/cost_model.json'), 'utf8'));
const verbose = process.argv.includes('--verbose');
const TOL = 1e-6;

const compute = (input) => ECON.computeProjectEconomics(model, input);
const gross = compute({});
const rebound = compute({ reboundPct: 10 });
const stage9 = compute({ deductionPct: 13.36 });
const construction = compute({ construction: true });
const combined = compute({ realistic: true, construction: true });
const rampUp = compute({ realistic: true, construction: true, rampUp: true });

const errors = [];
const checked = [];
// Die Ledger-Werte in data/cost_model.json sind gerundet (1-3 Dezimalstellen).
// Toleranz = halbe Einheit der letzten gespeicherten Stelle + 1e-9-Relativanteil.
function decimalsOf(value) {
  const s = String(value);
  if (s.includes('e') || s.includes('E')) return 12;
  const i = s.indexOf('.');
  return i < 0 ? 0 : s.length - i - 1;
}
function eq(label, actual, expected) {
  if (typeof expected !== 'number' || typeof actual !== 'number' || !Number.isFinite(actual)) {
    errors.push(`${label}: actual=${actual} expected=${expected}`);
    return;
  }
  const delta = Math.abs(actual - expected);
  const tol = 0.5 * Math.pow(10, -decimalsOf(expected)) + TOL * Math.max(1, Math.abs(actual));
  if (delta > tol) errors.push(`${label}: actual=${actual} expected=${expected} delta=${delta} tol=${tol}`);
  else checked.push(label);
  if (verbose) console.log(`${label}: actual=${actual} expected=${expected} delta=${delta} tol=${tol} ${delta <= tol ? 'ok' : 'FAIL'}`);
}

const cr = model.computed_results || {};
const hr = cr.honest_reference || {};
eq('honest_reference.gross_nki_mio_eur', gross.gross.nki, hr.gross_nki_mio_eur);
eq('honest_reference.gross_bcr', gross.gross.bcr, hr.gross_bcr);
eq('honest_reference.rebound_10_nki_mio_eur', rebound.honest.nki, hr.rebound_10_nki_mio_eur);
eq('honest_reference.rebound_10_bcr', rebound.honest.bcr, hr.rebound_10_bcr);
eq('honest_reference.stage9_deduction_13_36_nki_mio_eur', stage9.honest.nki, hr.stage9_deduction_13_36_nki_mio_eur);
eq('honest_reference.stage9_deduction_13_36_bcr', stage9.honest.bcr, hr.stage9_deduction_13_36_bcr);
eq('honest_reference.construction_3_5y_nki_mio_eur', construction.honest.nki, hr.construction_3_5y_nki_mio_eur);
eq('honest_reference.construction_3_5y_bcr', construction.honest.bcr, hr.construction_3_5y_bcr);
eq('honest_reference.combined_honest_nki_mio_eur', combined.honest.nki, hr.combined_honest_nki_mio_eur);
eq('honest_reference.combined_honest_bcr', combined.honest.bcr, hr.combined_honest_bcr);
eq('honest_reference.combined_honest_with_rampup_nki_mio_eur', rampUp.honest.nki, hr.combined_honest_with_rampup_nki_mio_eur);
eq('honest_reference.combined_honest_with_rampup_bcr', rampUp.honest.bcr, hr.combined_honest_with_rampup_bcr);
eq('honest_reference.gross_nki_without_external_costs', gross.gross.nki_without_external_costs, hr.gross_nki_without_external_costs);
eq('honest_reference.gross_bcr_without_external_costs', gross.gross.bcr_without_external_costs, hr.gross_bcr_without_external_costs);
eq('honest_reference.combined_honest_nki_without_external_costs', combined.honest.nki_without_external_costs, hr.combined_honest_nki_without_external_costs);
eq('honest_reference.combined_honest_bcr_without_external_costs', combined.honest.bcr_without_external_costs, hr.combined_honest_bcr_without_external_costs);

const p1 = cr.p1_reference_default || {};
eq('p1_reference_default.capex_mio_eur', gross.capex, p1.capex_mio_eur);
eq('p1_reference_default.annual_opex_mio_eur', gross.opex, p1.annual_opex_mio_eur);
eq('p1_reference_default.trips_per_year', gross.gross.trips, p1.trips_per_year);
eq('p1_reference_default.revenue_mio_eur_per_year', gross.gross.revenue, p1.revenue_mio_eur_per_year);
eq('p1_reference_default.operating_surplus_mio_eur_per_year', gross.gross.surplus, p1.operating_surplus_mio_eur_per_year);
eq('p1_reference_default.tco_tsb_60_mio_eur', gross.tcoTsb, p1.tco_tsb_60_mio_eur);
eq('p1_reference_default.tco_rail_reference_60_mio_eur', gross.tcoRail, p1.tco_rail_reference_60_mio_eur);
eq('p1_reference_default.tco_advantage_vs_rail_60_mio_eur', gross.tcoAdv, p1.tco_advantage_vs_rail_60_mio_eur);
eq('p1_reference_default.co2_saved_t_per_year', gross.co2T, p1.co2_saved_t_per_year);
eq('p1_reference_default.annual_nki_benefit_mio_eur', gross.annualBenefit, p1.annual_nki_benefit_mio_eur);
eq('p1_reference_default.pv_factor_60y', gross.gross.pvFactor, p1.pv_factor_60y);
eq('p1_reference_default.nki_pv_60_mio_eur', gross.gross.nki, p1.nki_pv_60_mio_eur);
eq('p1_reference_default.bcr', gross.gross.bcr, p1.bcr);
eq('p1_reference_default.nki_without_external_costs', gross.gross.nki_without_external_costs, p1.nki_without_external_costs);
eq('p1_reference_default.bcr_without_external_costs', gross.gross.bcr_without_external_costs, p1.bcr_without_external_costs);
eq('p1_reference_default.requested_lkw_per_day', gross.gross.requestedLkwPerDay, p1.requested_lkw_per_day);
eq('p1_reference_default.served_lkw_per_day', gross.gross.servedLkwPerDay, p1.served_lkw_per_day);
eq('p1_reference_default.spilled_lkw_per_day', gross.gross.spilledLkwPerDay, p1.spilled_lkw_per_day);
eq('p1_reference_default.effective_capacity_lkw_per_day', gross.gross.effectiveCapacityLkwPerDay, p1.effective_capacity_lkw_per_day);

if (errors.length) {
  console.error(`FEHLER: ${errors.length} Ledger-Feld(er) weichen von js/economics.js ab (Toleranz ${TOL}):`);
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}
console.log(`OK: data/cost_model.json Ledger reproduzierbar (${checked.length} Felder, Rundungs-Toleranz, economics ${ECON.VERSION})`);
