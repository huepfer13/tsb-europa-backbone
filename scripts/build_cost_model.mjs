#!/usr/bin/env node
// Deterministic builder for the economic SSOT data/cost_model.json.
// Recomputes all numeric derived blocks from the calculator inputs using
// js/economics.js; narrative notes/flags stay in the input template.
// Usage: node scripts/build_cost_model.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const ECON = require(path.join(ROOT, 'js/economics.js'));
const COST_PATH = path.join(ROOT, 'data/cost_model.json');
const TOLERANCE = 1e-9;

const clone = (o) => JSON.parse(JSON.stringify(o));
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');
const round = (v, d) => {
  if (v === null || v === undefined) return v;
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`Nicht-endlicher Kennwert: ${v}`);
  const r = Number(Number(v).toFixed(d));
  return Object.is(r, -0) ? 0 : r;
};
const r1 = (v) => round(v, 1);
const r2 = (v) => round(v, 2);
const r3 = (v) => round(v, 3);

function copyKeys(target, source, keys, label) {
  for (const key of keys) {
    if (!(key in source)) throw new Error(`${label}: Wert ${key} fehlt in economics.js-Ergebnis`);
    target[key] = source[key];
  }
  return target;
}

function fillCapacity(dst, r) {
  const g = r.gross;
  dst.requested_lkw_per_day = r2(g.requestedLkwPerDay);
  dst.served_lkw_per_day = r2(g.servedLkwPerDay);
  dst.spilled_lkw_per_day = r2(g.spilledLkwPerDay);
  dst.effective_capacity_lkw_per_day = r2(g.effectiveCapacityLkwPerDay);
  dst.capacity_utilization_pct = r2(g.capacityUtilizationPct);
  dst.demand_to_capacity_pct = r2(g.demandToCapacityPct);
  dst.capacity_coupling_mode = r.capacity.couplingMode;
  return dst;
}

function p1Inputs(tplInputs, calc, includeRisk) {
  const out = clone(tplInputs);
  out.capex_mio_per_km = calc.sliders.capex_mio_per_km.default;
  out.shift_pct = calc.sliders.shift_pct.default;
  out.co2_price_eur_per_t = calc.sliders.co2_price_eur_per_t.default;
  out.route_price_ct_per_km = calc.sliders.route_price_ct_per_km.default;
  if (includeRisk && 'risk_buffer_pct' in out) out.risk_buffer_pct = 25.0;
  return out;
}

function fillP1(tpl, r, inputs) {
  const out = clone(tpl);
  out.inputs = clone(inputs);
  out.capex_mio_eur = r2(r.gross.capex);
  out.annual_opex_mio_eur = r2(r.gross.opex);
  out.trips_per_year = Math.round(r.gross.trips);
  out.revenue_mio_eur_per_year = r1(r.gross.revenue);
  out.operating_surplus_mio_eur_per_year = r2(r.gross.surplus);
  out.simple_payback_years = r.gross.payback;
  out.tco_tsb_60_mio_eur = r1(r.tco.tsbUndiscounted);
  out.tco_rail_reference_60_mio_eur = r1(r.tco.railUndiscounted);
  out.tco_advantage_vs_rail_60_mio_eur = r1(r.tco.advantageUndiscounted);
  out.co2_saved_t_per_year = Math.round(r.gross.co2T);
  out.co2_value_mio_eur_per_year = r1((r.gross.co2T * (inputs.co2_price_eur_per_t || 300)) / 1e6);
  out.annual_nki_benefit_mio_eur = r1(r.gross.annualBenefit);
  out.pv_factor_60y = r2(r.gross.pvFactor);
  out.nki_pv_60_mio_eur = r1(r.gross.nki);
  out.bcr = r3(r.gross.bcr);
  out.nki_without_external_costs = r1(r.gross.nki_without_external_costs);
  out.bcr_without_external_costs = r3(r.gross.bcr_without_external_costs);
  out.tco_tsb_discounted_mio_eur = r1(r.tco.tsbDiscounted);
  out.tco_rail_discounted_mio_eur = r1(r.tco.railDiscounted);
  out.tco_advantage_discounted_mio_eur = r1(r.tco.advantageDiscounted);
  out.tco_advantage_symmetric_opex_mio_eur = r1(r.tco.advantageSymmetricOpex);
  out.tco_advantage_symmetric_opex_discounted_mio_eur = r1(r.tco.advantageSymmetricOpexDiscounted);
  fillCapacity(out, r);
  return out;
}

function fillMultiUtility(tpl, r, opts) {
  const out = clone(tpl);
  out.options = { pv: opts.pv === true, hvdc: opts.hvdc === true, dark_fiber: opts.fiber === true };
  out.capex_gross_mio_eur = r2(r.gross.capex);
  out.hvdc_cofinancing_mio_eur = r2(r.gross.cofinancing);
  out.capex_net_mio_eur = r2(r.gross.netCapex);
  out.net_capex_mio_per_km = r2(r.gross.netCapexPerKm);
  out.annual_opex_mio_eur = r2(r.gross.opex);
  out.pv_revenue_mio_eur_per_year = r2(r.pvRev);
  out.dark_fiber_revenue_mio_eur_per_year = r2(r.fiberRev);
  out.base_toll_revenue_mio_eur_per_year = r1(r.gross.tollRevenue);
  out.total_revenue_mio_eur_per_year = r1(r.gross.revenue);
  out.operating_surplus_mio_eur_per_year = r2(r.gross.surplus);
  out.simple_payback_years = r.gross.payback;
  out.tco_tsb_60_mio_eur = r1(r.tco.tsbUndiscounted);
  out.tco_rail_reference_60_mio_eur = r1(r.tco.railUndiscounted);
  out.tco_advantage_vs_rail_60_mio_eur = r1(r.tco.advantageUndiscounted);
  out.pv_factor_60y = r2(r.gross.pvFactor);
  out.nki_pv_60_mio_eur = r1(r.gross.nki);
  out.bcr = r3(r.gross.bcr);
  out.tco_tsb_discounted_mio_eur = r1(r.tco.tsbDiscounted);
  out.tco_rail_discounted_mio_eur = r1(r.tco.railDiscounted);
  out.tco_advantage_discounted_mio_eur = r1(r.tco.advantageDiscounted);
  fillCapacity(out, r);
  return out;
}

function fillFinancialCase(tplCase, r, scenario, economicMode) {
  const out = clone(tplCase);
  const econDst = out.economic || {};
  const econSrc = economicMode === 'honest' ? r.honest : r.gross;
  if ('nkiMioEur' in econDst) econDst.nkiMioEur = econSrc.nki;
  if ('bcr' in econDst) econDst.bcr = econSrc.bcr;
  if ('pvBenefits' in econDst) econDst.pvBenefits = econSrc.pvBenefits;
  if ('pvCosts' in econDst) econDst.pvCosts = econSrc.pvCosts;
  if ('deductionPct' in econDst) econDst.deductionPct = r.honest.deductionPct;
  out.economic = econDst;
  const finDst = out.financial;
  const finSrc = scenario === 'honest' ? r.financial.honest : r.financial.gross;
  copyKeys(finDst, finSrc, Object.keys(finDst), `financial_reference.${scenario}`);
  finDst.financingSurplusMio = finSrc.financingSurplusMio;
  finDst.financing_surplus_mio_eur = finSrc.financing_surplus_mio_eur;
  return out;
}

function buildCostModel(template) {
  const tpl = clone(template);
  const econCm = clone(template);
  delete econCm.computed_results;
  delete econCm.bankability_sensitivity;
  if (econCm.baulos0_business_case) delete econCm.baulos0_business_case.computed;
  const calc = econCm.calculator;
  const riskParam = template.reference_parameters && template.reference_parameters.risk_buffer_pct;
  const riskPct = Number(riskParam && typeof riskParam === 'object' ? riskParam.value : (riskParam !== undefined ? riskParam : 25));
  const riskCm = clone(econCm);
  riskCm.calculator.sliders.capex_mio_per_km.default = calc.sliders.capex_mio_per_km.default * (1 + riskPct / 100);
  riskCm.calculator.node_cost_mio_eur = calc.node_cost_mio_eur * (1 + riskPct / 100);

  const next = clone(template);
  const cr = next.computed_results;

  // 1) P1 reference sections
  const rBase = ECON.computeProjectEconomics(econCm, {});
  const rRisk = ECON.computeProjectEconomics(riskCm, {});
  cr.p1_reference_default = fillP1(tpl.computed_results.p1_reference_default, rBase, p1Inputs(tpl.computed_results.p1_reference_default.inputs, calc, false));
  cr.p1_reference_with_risk_buffer = fillP1(tpl.computed_results.p1_reference_with_risk_buffer, rRisk, p1Inputs(tpl.computed_results.p1_reference_with_risk_buffer.inputs, calc, true));

  // 2) sensitivities
  const sens = clone(tpl.computed_results.sensitivity);
  const payback = (opts) => ECON.computeProjectEconomics(econCm, opts).gross.payback;
  sens.capex_18 = payback({ capexMioPerKm: 18 });
  sens.capex_35 = payback({ capexMioPerKm: 35 });
  sens.co2_150_nki = r1(ECON.computeProjectEconomics(econCm, { co2PriceEurPerT: 150 }).gross.nki);
  sens.co2_400_nki = r1(ECON.computeProjectEconomics(econCm, { co2PriceEurPerT: 400 }).gross.nki);
  sens.price_15_payback = payback({ routePriceCtPerKm: 15 });
  sens.price_50_payback = payback({ routePriceCtPerKm: 50 });
  sens.shift_20_nki = r1(ECON.computeProjectEconomics(econCm, { shiftPct: 20 }).gross.nki);
  sens.shift_85_nki = r1(ECON.computeProjectEconomics(econCm, { shiftPct: 85 }).gross.nki);
  cr.sensitivity = sens;

  // 3) multi-utility variants
  const mu = clone(tpl.computed_results.multi_utility);
  mu.pv_only = fillMultiUtility(mu.pv_only, ECON.computeProjectEconomics(econCm, { pv: true }), { pv: true });
  mu.hvdc_only = fillMultiUtility(mu.hvdc_only, ECON.computeProjectEconomics(econCm, { hvdc: true }), { hvdc: true });
  mu.fiber_only = fillMultiUtility(mu.fiber_only, ECON.computeProjectEconomics(econCm, { fiber: true }), { fiber: true });
  mu.all_on = fillMultiUtility(mu.all_on, ECON.computeProjectEconomics(econCm, { pv: true, hvdc: true, fiber: true }), { pv: true, hvdc: true, fiber: true });
  mu.all_on_with_risk_buffer = fillMultiUtility(mu.all_on_with_risk_buffer, ECON.computeProjectEconomics(riskCm, { pv: true, hvdc: true, fiber: true }), { pv: true, hvdc: true, fiber: true });
  cr.multi_utility = mu;

  // 4) honest reference
  const rRebound = ECON.computeProjectEconomics(econCm, { reboundPct: 10 });
  const rStage9 = ECON.computeProjectEconomics(econCm, { deductionPct: 13.36 });
  const rConstruction = ECON.computeProjectEconomics(econCm, { construction: true });
  const rCombined = ECON.computeProjectEconomics(econCm, { realistic: true, construction: true });
  const rRamp = ECON.computeProjectEconomics(econCm, { realistic: true, construction: true, rampUp: true });
  const honest = clone(tpl.computed_results.honest_reference);
  honest.gross_nki_mio_eur = r1(rBase.gross.nki);
  honest.gross_bcr = r3(rBase.gross.bcr);
  honest.rebound_10_nki_mio_eur = r1(rRebound.honest.nki);
  honest.rebound_10_bcr = r3(rRebound.honest.bcr);
  honest.rebound_10_delta_nki_vs_gross_mio_eur = r1(rRebound.honest.nki - rBase.gross.nki);
  honest.stage9_deduction_13_36_nki_mio_eur = r1(rStage9.honest.nki);
  honest.stage9_deduction_13_36_bcr = r3(rStage9.honest.bcr);
  honest.stage9_deduction_13_36_delta_nki_vs_gross_mio_eur = r1(rStage9.honest.nki - rBase.gross.nki);
  honest.construction_3_5y_nki_mio_eur = r1(rConstruction.honest.nki);
  honest.construction_3_5y_bcr = r3(rConstruction.honest.bcr);
  honest.construction_3_5y_nominal_years = rConstruction.honest.constructionYears;
  honest.construction_s_curve_periods = rConstruction.honest.buildingPeriods;
  honest.combined_honest_nki_mio_eur = r1(rCombined.honest.nki);
  honest.combined_honest_bcr = r3(rCombined.honest.bcr);
  honest.combined_honest_with_rampup_nki_mio_eur = r1(rRamp.honest.nki);
  honest.combined_honest_with_rampup_bcr = r3(rRamp.honest.bcr);
  honest.building_periods = rConstruction.honest.buildingPeriods;
  fillCapacity(honest.capacity_coupling, rBase);
  delete honest.capacity_coupling.capacity_coupling_mode; // preserved in fillCapacity; keep schema consistent
  // fillCapacity wrote capacity_coupling_mode too; preserve it
  honest.capacity_coupling.capacity_coupling_mode = rBase.capacity.couplingMode;
  honest.gross_nki_without_external_costs = r1(rBase.gross.nki_without_external_costs);
  honest.gross_bcr_without_external_costs = r3(rBase.gross.bcr_without_external_costs);
  honest.combined_honest_nki_without_external_costs = r1(rCombined.honest.nki_without_external_costs);
  honest.combined_honest_bcr_without_external_costs = r3(rCombined.honest.bcr_without_external_costs);
  cr.honest_reference = honest;

  // 5) discounted TCO reference
  const tco = clone(tpl.computed_results.discounted_tco_reference);
  tco.discount_rate = calc.discount_rate;
  tco.horizon_years = calc.horizon_years;
  tco.pv_factor = r2(rBase.tco.pvFactor);
  tco.tsb_undiscounted_mio_eur = r1(rBase.tco.tsbUndiscounted);
  tco.rail_undiscounted_mio_eur = r1(rBase.tco.railUndiscounted);
  tco.tsb_discounted_mio_eur = r1(rBase.tco.tsbDiscounted);
  tco.rail_discounted_mio_eur = r1(rBase.tco.railDiscounted);
  tco.advantage_discounted_mio_eur = r1(rBase.tco.advantageDiscounted);
  tco.symmetric_opex_pct = rBase.tco.symmetricOpexPct;
  tco.rail_opex_pct_reference = calc.rail_reference.opex_pct_capex;
  tco.symmetric_opex_advantage_undiscounted_mio_eur = r1(rBase.tco.advantageSymmetricOpex);
  tco.symmetric_opex_advantage_discounted_mio_eur = r1(rBase.tco.advantageSymmetricOpexDiscounted);
  cr.discounted_tco_reference = tco;

  // 6) financial reference
  const rAllOnGross = ECON.computeProjectEconomics(econCm, { pv: true, hvdc: true, fiber: true });
  const rBaseHonest = ECON.computeProjectEconomics(econCm, { realistic: true });
  const rAllOnHonest = ECON.computeProjectEconomics(econCm, { pv: true, hvdc: true, fiber: true, realistic: true });
  const fr = clone(tpl.computed_results.financial_reference);
  fr.assumptions = clone(rBase.financial.assumptions);
  fr.base_gross = fillFinancialCase(fr.base_gross, rBase, 'gross', 'gross');
  fr.base_honest = fillFinancialCase(fr.base_honest, rBaseHonest, 'honest', 'honest');
  fr.all_on_gross = fillFinancialCase(fr.all_on_gross, rAllOnGross, 'gross', 'gross');
  fr.all_on_honest = fillFinancialCase(fr.all_on_honest, rAllOnHonest, 'honest', 'honest');
  fr.cashflow_ledger_honest = ECON.buildCashflowLedger(rBaseHonest, { scenario: 'honest', operatingYear: 1 });
  fr.cashflow_ledger_gross_all_on = ECON.buildCashflowLedger(rAllOnGross, { scenario: 'gross', operatingYear: 1 });
  const w5 = clone(fr.w5_reference);
  const w5Grant = ECON.computeProjectEconomics(econCm, { pv: true, hvdc: true, fiber: true, realistic: true, grantSharePct: 50, financingMode: 'debt_reducing_grant' }).financial.honest;
  const w5Lease = ECON.computeProjectEconomics(econCm, { pv: true, hvdc: true, fiber: true, realistic: true, hvdcLeaseRevenueMioEur: 40 }).financial.honest;
  const w5Topup = ECON.computeProjectEconomics(econCm, { pv: true, hvdc: true, fiber: true, realistic: true, takeOrPayUpliftPct: 20 }).financial.honest;
  copyKeys(w5.w5_grant_reduces_debt, w5Grant, Object.keys(w5.w5_grant_reduces_debt), 'w5_grant');
  copyKeys(w5.w5_hvdc_lease_path, w5Lease, Object.keys(w5.w5_hvdc_lease_path), 'w5_lease');
  copyKeys(w5.w5_take_or_pay_floor, w5Topup, Object.keys(w5.w5_take_or_pay_floor), 'w5_topup');
  fr.w5_reference = w5;
  cr.financial_reference = fr;

  // 7) provenance (hashes derived, commit/version inline metadata preserved)
  const cp = clone(cr.chart_provenance || {});
  cp.uncertainty_summary_sha256 = sha256('data/uncertainty_summary.json');
  cp.power_umd_sha256 = sha256('js/power_simulation.js');
  cp.commit_sha = process.env.MODEL_COMMIT_SHA || cp.commit_sha || '1e7087c';
  cr.chart_provenance = cp;

  // 8) Baulos 0 business case computed block
  const b0 = ECON.computeBaulos0BusinessCase(econCm);
  const b0RiskPct = Number(b0.business_case && b0.business_case.declared_risk_buffer_pct) || 25;
  const b0Risk = ECON.computeBaulos0BusinessCase(econCm, { riskBufferPct: b0RiskPct });
  const b0Low = ECON.computeBaulos0BusinessCase(econCm, { capexMioPerKm: 20.5 });
  const b0High = ECON.computeBaulos0BusinessCase(econCm, { capexMioPerKm: 22.0 });
  const bc = clone(tpl.baulos0_business_case.computed);
  const eg = bc.economic_gross;
  eg.nkiMioEur = b0.gross.nki;
  eg.bcr = b0.gross.bcr;
  eg.capexMioEur = b0.gross.capex;
  eg.netCapexMioEur = b0.gross.netCapex;
  eg.opexMioEur = b0.gross.opex;
  eg.revenueMioEur = b0.gross.revenue;
  eg.tripsPerYear = b0.gross.trips;
  eg.annualBenefitMioEur = b0.gross.annualBenefit;
  const eh = bc.economic_honest;
  eh.nkiMioEur = b0.honest.nki;
  eh.bcr = b0.honest.bcr;
  eh.capexMioEur = b0.honest.netCapex;
  eh.opexMioEur = b0.honest.opex;
  eh.revenueMioEur = b0.honest.revenue;
  eh.trips = b0.honest.trips;
  eh.deductionPct = b0.honest.deductionPct;
  eh.constructionYears = b0.honest.constructionYears;
  copyKeys(bc.financial_gross, b0.financial.gross, Object.keys(bc.financial_gross), 'b0.financial_gross');
  copyKeys(bc.financial_honest, b0.financial.honest, Object.keys(bc.financial_honest), 'b0.financial_honest');
  bc.cashflow_ledger_honest = ECON.buildCashflowLedger(b0, { scenario: 'honest', operatingYear: 1 });
  const range = bc.pilot_logistics_range;
  range.low_capex_mio_per_km = 20.5;
  range.high_capex_mio_per_km = 22.0;
  copyKeys(range.low, b0Low.financial.honest, Object.keys(range.low), 'b0.range.low');
  copyKeys(range.high, b0High.financial.honest, Object.keys(range.high), 'b0.range.high');
  range.economic_honest_nki_low = b0Low.honest.nki;
  range.economic_honest_nki_high = b0High.honest.nki;
  bc.traffic_basis = clone(b0.business_case.traffic_basis);
  bc.risk_buffer_sensitivity = {
    pct: b0RiskPct,
    included_in_base: false,
    economic_gross: {
      nkiMioEur: b0Risk.gross.nki,
      bcr: b0Risk.gross.bcr,
      capexMioEur: b0Risk.gross.capex
    },
    economic_honest: {
      nkiMioEur: b0Risk.honest.nki,
      bcr: b0Risk.honest.bcr,
      capexMioEur: b0Risk.honest.netCapex
    },
    financial_honest: {
      totalCapex: b0Risk.financial.honest.totalCapex,
      minDscr: b0Risk.financial.honest.minDscr,
      dscrStatus: b0Risk.financial.honest.dscrStatus,
      fnpvC: b0Risk.financial.honest.fnpvC,
      fundingGapMioEur: b0Risk.financial.honest.fundingGapMioEur,
      fundingGapPct: b0Risk.financial.honest.fundingGapPct,
      grantAmount: b0Risk.financial.honest.grantAmount,
      debtAmount: b0Risk.financial.honest.debtAmount,
      equityAndAnchorAmount: b0Risk.financial.honest.equityAndAnchorAmount,
      financingSurplusMio: b0Risk.financial.honest.financingSurplusMio
    },
    note: '[Modellannahme] 25 % Risikopuffer auf Basis-Infrastruktur-CAPEX inkl. Knoten; getrennte Sensitivität, nicht in der Basis.'
  };
  next.baulos0_business_case.computed = bc;

  // 9) bankability sensitivity matrix
  next.bankability_sensitivity = ECON.computeBankabilitySensitivity(econCm);

  return next;
}

function equalWithTolerance(a, b, tolerance = TOLERANCE, pathStr = '$') {
  if (typeof a === 'number' && typeof b === 'number') {
    if (!Number.isFinite(a) || !Number.isFinite(b)) return a === b;
    return Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(a), Math.abs(b));
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((v, i) => equalWithTolerance(v, b[i], tolerance, `${pathStr}[${i}]`));
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a).sort();
    const kb = Object.keys(b).sort();
    if (ka.length !== kb.length || ka.some((k, i) => k !== kb[i])) return false;
    return ka.every((k) => equalWithTolerance(a[k], b[k], tolerance, `${pathStr}.${k}`));
  }
  return a === b;
}

function firstDiff(a, b, pathStr = '$') {
  if (typeof a === 'number' && typeof b === 'number') {
    if (Math.abs(a - b) > TOLERANCE * Math.max(1, Math.abs(a), Math.abs(b))) return `${pathStr}: ${a} != ${b}`;
    return null;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return `${pathStr}: length ${a.length} != ${b.length}`;
    for (let i = 0; i < a.length; i += 1) {
      const d = firstDiff(a[i], b[i], `${pathStr}[${i}]`);
      if (d) return d;
    }
    return null;
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const keys = Array.from(new Set(Object.keys(a).concat(Object.keys(b)))).sort();
    for (const k of keys) {
      if (!(k in a)) return `${pathStr}.${k}: fehlt links`;
      if (!(k in b)) return `${pathStr}.${k}: fehlt rechts`;
      const d = firstDiff(a[k], b[k], `${pathStr}.${k}`);
      if (d) return d;
    }
    return null;
  }
  return a === b ? null : `${pathStr}: ${JSON.stringify(a)} != ${JSON.stringify(b)}`;
}

function stableFloats(value) {
  if (Array.isArray(value)) return value.map(stableFloats);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value)) out[key] = stableFloats(value[key]);
    return out;
  }
  if (typeof value === 'number' && Number.isFinite(value)) return Number(value.toFixed(12));
  return value;
}

function main() {
  const check = process.argv.includes('--check');
  const template = JSON.parse(fs.readFileSync(COST_PATH, 'utf8'));
  const next = buildCostModel(template);
  const text = JSON.stringify(next, null, 2) + '\n';
  if (check) {
    const current = JSON.parse(fs.readFileSync(COST_PATH, 'utf8'));
    if (!equalWithTolerance(current, next)) {
      console.error('FEHLER: data/cost_model.json weicht von der deterministischen economics.js-Ausgabe ab');
      const diff = firstDiff(current, next);
      if (diff) console.error('Erste Abweichung:', diff);
      process.exit(1);
    }
    console.log(`OK: data/cost_model.json deterministisch aus js/economics.js (CAPEX ${next.computed_results.p1_reference_default.capex_mio_eur} Mio. €, NKI ${next.computed_results.p1_reference_default.nki_pv_60_mio_eur} Mio. €, BCR ${next.computed_results.p1_reference_default.bcr}); Float-Toleranz ${TOLERANCE}`);
    return;
  }
  fs.writeFileSync(COST_PATH, text, 'utf8');
  console.log(`GESCHRIEBEN: data/cost_model.json (CAPEX ${next.computed_results.p1_reference_default.capex_mio_eur} Mio. €, NKI ${next.computed_results.p1_reference_default.nki_pv_60_mio_eur} Mio. €, BCR ${next.computed_results.p1_reference_default.bcr})`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (err) { console.error('FEHLER:', err.message); process.exit(1); }
}
