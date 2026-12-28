import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { computePowerSimulation } from '../js/power_core.mjs';
import {
  computeCooperativeDistribution,
  validateCooperativeModel,
  resolveEarlyBonusMultiplier,
  resolveTranche,
  resolveTrancheMultiplier,
  resolveTrancheTransfer,
  resolveVotingRights,
  runCoreCapSensitivity
} from '../js/cooperative_model.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

const powerGrid = readJson('data/power_grid.json');
const liveSnapshot = readJson('data/live_snapshot.json');
const costModel = readJson('data/cost_model.json');
const model = readJson('data/cooperative_model.json');

const trafficWithPv = {
  kpis: { tsbKm: 150 },
  motorways: {},
  edges: {},
  terminals: {}
};

const powerResult = computePowerSimulation({
  grid: powerGrid,
  costModel,
  trafficState: trafficWithPv,
  snapshot: liveSnapshot,
  preset: 'wind_north',
  contingencies: [],
  options: { stage: 5, discountRate: 0.018, computeN1: false },
  regime: 'joint',
  n1Mode: 'lodf'
});

const require = createRequire(import.meta.url);
const ECON = require('../js/economics.js');

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

// Deterministischer Cashflow-Fixture (P1-Betriebsjahr, bankable DSCR 1,949, beide Töpfe positiv):
// Güter-Topf 180 + 6 − 60 = 126; Energie-Topf 19,95 + 10 = 29,95; Vorrangabzug 80 + 10 = 90;
// FCFE = 155,95 − 90 = 65,95 Mio. € (goods_first: 36,00 Güter + 29,95 Energie).
const cashflowFixture = {
  scenario: 'fixture_p1_operating',
  operating_year: 1,
  toll_revenue: 180.0,
  dark_fiber_revenue: 6.0,
  transport_opex: -60.0,
  pv_energy_value: 19.95,
  hvdc_lease_revenue: 10.0,
  senior_debt_service: 80.0,
  reserves_and_decomm: 10.0
};
const FIXTURE_FCFE = 65.95;
const FIXTURE_POOL = 23.0825;

const econGrossAllOn = ECON.computeProjectEconomics(costModel, { pv: true, hvdc: true, fiber: true, routePriceCtPerKm: 106, realistic: false });
const cashflowGrossAllOn = ECON.buildCashflowLedger(econGrossAllOn, { scenario: 'gross' });
const econHonestAllOn = ECON.computeProjectEconomics(costModel, { pv: true, hvdc: true, fiber: true, routePriceCtPerKm: 55, realistic: true, rampUp: true });
const cashflowHonestAllOn = ECON.buildCashflowLedger(econHonestAllOn, { scenario: 'honest' });

function ledgerWithLine(line, newValue) {
  const copy = clone(powerResult);
  if (line === 'tsb_capex') copy.cost_ledger.runs.joint.pv_mio_eur.tsb_capex = newValue;
  else copy.cost_ledger.runs.joint.annual_mio_eur_per_year[line] = newValue;
  return copy;
}

function totalParticipantPayout(result) {
  return Object.values(result.participants).reduce((sum, p) => sum + Number(p.total_payout_mio_eur || 0), 0);
}

test('Welle 4: Modellvertrag, Ledger-Dispositionen, Rechts- und Finanzierungsrahmen', () => {
  const check = validateCooperativeModel(model);
  assert.equal(check.ok, true, check.errors.join('; '));
  assert.equal(model.ledger_bridge.no_parallel_cost_accounting, true);
  assert.equal(model.two_stage_pool.direct_share, 0.65);
  assert.equal(model.two_stage_pool.network_equalization_pool_share, 0.35);
  assert.equal(model.open_access.mandatory, true);
  assert.equal(model.open_access.non_discriminatory, true);
  assert.equal(model.open_access.competitor_access_allowed, true);
  assert.equal(model.open_access.exclusive_pillar_rights_forbidden, true);
  assert.equal(model.legal_framework.disclaimer.includes('Keine Rechtsberatung'), true);
  const referenceIds = model.legal_framework.references.map((r) => r.id);
  for (const id of ['sce_regulation', 'tfeu_state_aid', 'ten_t_cef', 'property_easement', 'fstrg_anbauverbot', 'ambg_fachplanung']) {
    assert.ok(referenceIds.includes(id), `Rechtsreferenz ${id}`);
  }
  assert.ok(model.legal_framework.safeguards.length >= 5);
  assert.ok(model.legal_framework.open_issues.length >= 3);
  const instrumentShare = model.financing_layer.instruments.reduce((sum, i) => sum + Number(i.target_share_pct || 0), 0);
  assert.equal(instrumentShare, 100);
  const actorTypes = Object.keys(model.point_system.actor_classes).sort();
  assert.deepEqual(actorTypes, ['financial_investor', 'freight_forwarder', 'highway_partner', 'industrial_anchor', 'landowner', 'public_anchor', 'tso_utility']);
  for (const row of model.asset_contribution_matrix) {
    assert.ok(actorTypes.includes(row.actor_type), `Akteur ${row.actor_type} in Matrix`);
    assert.ok(row.contribution && row.consideration && row.economic_effect);
  }
  const dispositions = Object.keys(model.ledger_bridge.line_disposition).sort();
  assert.deepEqual(dispositions, [
    'dark_fiber_revenue', 'grid_eens_cost', 'grid_redispatch_cost', 'hvdc_lease_revenue',
    'pv_energy_value', 'reserves_and_decomm', 'senior_debt_service', 'shared_corridor_cost_synergy',
    'toll_revenue', 'transport_benefit', 'transport_opex', 'tsb_capex'
  ]);
  assert.equal(model.ledger_bridge.source, 'cashflow_ledger');
  assert.equal(model.ledger_bridge.cashflow_rules.debt_service_allocation, 'goods_first');
  assert.equal(validateCooperativeModel(model).ok, true);
});

test('Welle 4: Ledger-Bridge nutzt nur zulässige Netto-Erlöszeilen und keine Doppelzählung', () => {
  const res = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowFixture });
  assert.equal(res.guard.ok, true, res.guard.failures.join(', '));
  for (const value of Object.values(res.invariants)) assert.equal(value, true);
  assert.equal(res.ledger_bridge.source, 'cashflow_ledger');
  assert.equal(res.ledger_bridge.source_module, 'js/economics.js');
  assert.equal(res.ledger_bridge.source_run, 'joint');
  assert.equal(res.ledger_bridge.no_parallel_cost_accounting, true);

  const expectedGoods = cashflowFixture.toll_revenue + cashflowFixture.dark_fiber_revenue + cashflowFixture.transport_opex;
  const expectedEnergy = cashflowFixture.pv_energy_value + cashflowFixture.hvdc_lease_revenue;
  const expectedFcfe = expectedGoods + expectedEnergy - cashflowFixture.senior_debt_service - cashflowFixture.reserves_and_decomm;
  assert.ok(Math.abs(res.ledger_bridge.totals.goods_pot_net_mio_eur - expectedGoods) < 1e-6);
  assert.ok(Math.abs(res.ledger_bridge.totals.energy_pot_net_mio_eur - expectedEnergy) < 1e-6);
  assert.ok(Math.abs(res.ledger_bridge.totals.eligible_cash_total_mio_eur - (expectedGoods + expectedEnergy)) < 1e-6);
  assert.ok(Math.abs(res.ledger_bridge.totals.total_distributable_mio_eur - expectedFcfe) < 1e-6);
  assert.ok(Math.abs(res.ledger_bridge.totals.fcfe_distributable_mio_eur - FIXTURE_FCFE) < 1e-6);
  assert.ok(Math.abs(res.ledger_bridge.totals.senior_deductions_mio_eur - 90) < 1e-9);
  assert.ok(Math.abs(res.ledger_bridge.totals.capex_reference_mio_eur - Math.abs(powerResult.cost_ledger.runs.joint.pv_mio_eur.tsb_capex)) < 1e-6);
  assert.ok(Math.abs(totalParticipantPayout(res) - res.ledger_bridge.totals.total_distributable_mio_eur) < 1e-3);
  assert.ok(Math.abs(res.pool.conservation_residual_meur) < 1e-6);

  // Wasserfall: goods_first deckt den Vorrangabzug zuerst aus dem Güter-Topf.
  const wf = res.cashflow_waterfall;
  assert.ok(Math.abs(wf.dscr - 1.949375) < 1e-6);
  assert.equal(wf.dscr_status, 'bankable');
  assert.equal(wf.distribution_locked, false);
  assert.equal(wf.bankable, true);
  assert.ok(Math.abs(wf.goods_pot_distributable_mio_eur - 36) < 1e-6);
  assert.ok(Math.abs(wf.energy_pot_distributable_mio_eur - 29.95) < 1e-6);
  assert.ok(Math.abs(wf.fcfe_distributable_mio_eur - FIXTURE_FCFE) < 1e-6);

  const disposition = res.ledger_bridge.line_disposition;
  for (const [line, item] of Object.entries(disposition)) {
    assert.ok(item.usage_count <= 1, `${line} darf nur einmal verwendet werden`);
    assert.equal(Array.isArray(item.used_in), true);
    if (['tsb_capex', 'transport_benefit', 'grid_redispatch_cost', 'grid_eens_cost', 'shared_corridor_cost_synergy',
      'senior_debt_service', 'reserves_and_decomm'].includes(line)) {
      assert.equal(item.distributed, false, `${line} darf nicht direkt verteilt werden`);
      assert.equal(item.usage_count, 0, `${line} usage_count`);
    }
  }
  assert.equal(disposition.toll_revenue.used_in.includes('goods_pot_cash'), true);
  assert.equal(disposition.dark_fiber_revenue.used_in.includes('goods_pot_cash'), true);
  assert.equal(disposition.transport_opex.used_in.includes('goods_pot_cash'), true);
  assert.equal(disposition.transport_benefit.used_in.length, 0);
  assert.equal(disposition.transport_benefit.disposition, 'excluded_welfare_shadow');
  assert.equal(disposition.senior_debt_service.disposition, 'senior_waterfall_deduction');
  assert.equal(disposition.reserves_and_decomm.disposition, 'senior_waterfall_deduction');
  assert.equal(disposition.pv_energy_value.used_in.includes('energy_pot_cash'), true);
  assert.equal(disposition.hvdc_lease_revenue.used_in.includes('energy_pot_cash'), true);
  assert.equal(disposition.pv_energy_value.used_in.includes('goods_pot_cash'), false);
  assert.equal(disposition.tsb_capex.distributed, false);
});

test('Welle 4: Mutation ausgeschlossener Ledger-Zeilen verändert keine Ausschüttung', () => {
  const base = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowFixture });
  const basePayouts = Object.fromEntries(Object.entries(base.participants).map(([id, p]) => [id, p.total_payout_mio_eur]));
  const excludedMutations = [
    ['grid_redispatch_cost', -9999.5],
    ['grid_eens_cost', -1234.0],
    ['shared_corridor_cost_synergy', 777.0],
    ['tsb_capex', -99999.0],
    ['transport_benefit', -4242.0]
  ];
  for (const [line, value] of excludedMutations) {
    const mutated = computeCooperativeDistribution({ model, ledger: ledgerWithLine(line, value), cashflowLedger: cashflowFixture });
    assert.equal(mutated.guard.ok, true);
    for (const id of Object.keys(basePayouts)) {
      assert.ok(Math.abs(mutated.participants[id].total_payout_mio_eur - basePayouts[id]) < 1e-6,
        `${line}=${value}: Payout ${id} darf sich nicht ändern`);
    }
  }
  const capexMutated = computeCooperativeDistribution({ model, ledger: ledgerWithLine('tsb_capex', -99999.0), cashflowLedger: cashflowFixture });
  assert.ok(Math.abs(capexMutated.financing_layer.capex_reference_mio_eur - 99999.0) < 1e-6);
  assert.ok(Math.abs(capexMutated.ledger_bridge.totals.total_distributable_mio_eur - base.ledger_bridge.totals.total_distributable_mio_eur) < 1e-6);
});

test('Welle W2: welfare_shadow_mutation_invariance – transport_benefit ändert keine Ausschüttung', () => {
  const base = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowFixture });
  const basePayouts = Object.fromEntries(Object.entries(base.participants).map(([id, p]) => [id, p.total_payout_mio_eur]));
  for (const value of [-8888.0, 0.0, 12345.0]) {
    const mutated = computeCooperativeDistribution({
      model,
      ledger: ledgerWithLine('transport_benefit', value),
      cashflowLedger: cashflowFixture
    });
    assert.equal(mutated.guard.ok, true, mutated.guard.failures.join(', '));
    assert.equal(mutated.invariants.no_welfare_shadow_payout, true);
    assert.ok(Math.abs(totalParticipantPayout(mutated) - totalParticipantPayout(base)) < 1e-9);
    for (const id of Object.keys(basePayouts)) {
      assert.equal(mutated.participants[id].total_payout_mio_eur, basePayouts[id], `transport_benefit=${value} → ${id}`);
    }
  }
  // Auch eine Mutation von cost_ledger.pv_energy_value/transport_opex ist reine Referenz und ändert keine Ausschüttung.
  const refPvMutated = computeCooperativeDistribution({
    model,
    ledger: ledgerWithLine('pv_energy_value', 999.0),
    cashflowLedger: cashflowFixture
  });
  const refOpexMutated = computeCooperativeDistribution({
    model,
    ledger: ledgerWithLine('transport_opex', -999.0),
    cashflowLedger: cashflowFixture
  });
  for (const mutated of [refPvMutated, refOpexMutated]) {
    assert.equal(mutated.guard.ok, true);
    assert.ok(Math.abs(totalParticipantPayout(mutated) - totalParticipantPayout(base)) < 1e-9);
  }
});

test('Welle 4: PV und OPEX wirken genau einmal (keine Doppelzählung in Töpfen)', () => {
  const base = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowFixture });
  const basePv = cashflowFixture.pv_energy_value;
  const baseOpex = cashflowFixture.transport_opex;

  const pvDelta = 25.0;
  const pvMutated = computeCooperativeDistribution({
    model,
    ledger: powerResult,
    cashflowLedger: Object.assign({}, cashflowFixture, { pv_energy_value: basePv + pvDelta })
  });
  assert.equal(pvMutated.guard.ok, true, pvMutated.guard.failures.join(', '));
  assert.ok(Math.abs((pvMutated.ledger_bridge.totals.energy_pot_net_mio_eur - base.ledger_bridge.totals.energy_pot_net_mio_eur) - pvDelta) < 1e-6);
  assert.ok(Math.abs(pvMutated.ledger_bridge.totals.goods_pot_net_mio_eur - base.ledger_bridge.totals.goods_pot_net_mio_eur) < 1e-6);
  assert.ok(Math.abs((totalParticipantPayout(pvMutated) - totalParticipantPayout(base)) - pvDelta) < 1e-3);
  for (const [id, p] of Object.entries(base.participants)) {
    // Güter-Direktausschüttung bleibt unverändert; nur Energie-/Pool-Anteile ändern sich.
    assert.ok(Math.abs(pvMutated.participants[id].direct_goods_payout_mio_eur - p.direct_goods_payout_mio_eur) < 1e-6);
  }

  const opexDelta = 30.0;
  const opexMutated = computeCooperativeDistribution({
    model,
    ledger: powerResult,
    cashflowLedger: Object.assign({}, cashflowFixture, { transport_opex: baseOpex + opexDelta })
  });
  assert.equal(opexMutated.guard.ok, true, opexMutated.guard.failures.join(', '));
  assert.ok(Math.abs((opexMutated.ledger_bridge.totals.goods_pot_net_mio_eur - base.ledger_bridge.totals.goods_pot_net_mio_eur) - opexDelta) < 1e-6);
  assert.ok(Math.abs(opexMutated.ledger_bridge.totals.energy_pot_net_mio_eur - base.ledger_bridge.totals.energy_pot_net_mio_eur) < 1e-6);
  assert.ok(Math.abs((totalParticipantPayout(opexMutated) - totalParticipantPayout(base)) - opexDelta) < 1e-3,
    'OPEX-Änderung darf nur einmal, nicht doppelt, wirken');
});

test('Welle 4: Ledger-Fault-Injection und ungültige Eingaben werden erkannt', () => {
  const doubleCount = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowFixture, faultInjection: 'ledger_double_count' });
  assert.equal(doubleCount.guard.ok, false);
  assert.ok(doubleCount.guard.failures.includes('eligible_lines_single_use'));
  assert.ok(doubleCount.guard.failures.includes('pot_conservation'));
  assert.equal(doubleCount.ledger_bridge.line_disposition.pv_energy_value.usage_count, 2);

  const poolLeak = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowFixture, faultInjection: 'pool_leak' });
  assert.equal(poolLeak.guard.ok, false);
  assert.ok(poolLeak.guard.failures.includes('pool_conservation'));
  assert.ok(Math.abs(Math.abs(poolLeak.pool.conservation_residual_meur) - 1) < 1e-6);

  const openFault = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowFixture, faultInjection: 'open_access_exclusive' });
  assert.equal(openFault.guard.ok, false);
  assert.ok(openFault.guard.failures.includes('open_access_rule'));
  assert.equal(openFault.open_access.compliant, false);

  // Kein Legacy-Welfare-Payout-Modus: fehlender cashflowLedger bricht deterministisch ab.
  assert.throws(
    () => computeCooperativeDistribution({ model, ledger: powerResult }),
    /cashflowLedger/
  );
  const missingCashLine = Object.assign({}, cashflowFixture);
  delete missingCashLine.pv_energy_value;
  assert.throws(
    () => computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: missingCashLine }),
    /pv_energy_value/
  );
  const missingWelfareLine = clone(powerResult);
  delete missingWelfareLine.cost_ledger.runs.joint.annual_mio_eur_per_year.grid_eens_cost;
  assert.throws(
    () => computeCooperativeDistribution({ model, ledger: missingWelfareLine, cashflowLedger: cashflowFixture }),
    /grid_eens_cost/
  );

  const badSegments = clone(model.worked_example.segments);
  badSegments[0].goods_ledger_share = 0.5;
  assert.throws(() => computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowFixture, segments: badSegments }), /goods_ledger_share/);
});

test('Welle W2: fault_welfare_in_goods_pot wird erkannt', () => {
  const base = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowFixture });
  const welfareFault = computeCooperativeDistribution({
    model,
    ledger: powerResult,
    cashflowLedger: cashflowFixture,
    faultInjection: 'welfare_in_goods_pot'
  });
  assert.equal(welfareFault.guard.ok, false);
  assert.equal(welfareFault.invariants.no_welfare_shadow_payout, false);
  assert.equal(welfareFault.invariants.excluded_lines_not_distributed, false);
  assert.equal(welfareFault.invariants.pot_conservation, false);
  assert.ok(welfareFault.guard.failures.includes('no_welfare_shadow_payout'));
  assert.equal(welfareFault.ledger_bridge.line_disposition.transport_benefit.usage_count, 1);
  assert.equal(welfareFault.ledger_bridge.line_disposition.transport_benefit.used_in.includes('goods_pot_cash'), true);
  assert.ok(totalParticipantPayout(welfareFault) > totalParticipantPayout(base));
});

test('Welle W2: fault_payout_under_dscr_breach und Cash-Trap bei DSCR < 1,0', () => {
  // Ökonomischer Ehrlichkeits-Cashflow (All-on, DSCR -1,832 nach Stromkosten) ist gesperrt: alle Ausschüttungen exakt 0.
  const locked = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowHonestAllOn });
  assert.equal(locked.guard.ok, true, locked.guard.failures.join(', '));
  assert.equal(locked.cashflow_waterfall.dscr_status, 'breach');
  assert.equal(locked.cashflow_waterfall.distribution_locked, true);
  assert.equal(locked.cashflow_waterfall.bankable, false);
  assert.equal(locked.cashflow_waterfall.covenant_breach, true);
  assert.ok(locked.cashflow_waterfall.dscr < 1.0);
  assert.ok(locked.cashflow_waterfall.debt_service_shortfall_mio_eur > 0);
  assert.equal(locked.cashflow_waterfall.fcfe_distributable_mio_eur, 0);
  assert.equal(totalParticipantPayout(locked), 0);
  for (const p of Object.values(locked.participants)) {
    assert.equal(p.direct_energy_payout_mio_eur, 0);
    assert.equal(p.direct_goods_payout_mio_eur, 0);
    assert.equal(p.network_pool_payout_mio_eur, 0);
    assert.equal(p.total_payout_mio_eur, 0);
  }
  assert.equal(locked.pool.total_mio_eur, 0);
  assert.equal(locked.invariants.senior_debt_precedence, true);

  const breachFault = computeCooperativeDistribution({
    model,
    ledger: powerResult,
    cashflowLedger: cashflowHonestAllOn,
    faultInjection: 'payout_under_dscr_breach'
  });
  assert.equal(breachFault.guard.ok, false);
  assert.equal(breachFault.invariants.senior_debt_precedence, false);
  assert.equal(breachFault.invariants.fcfe_conservation, false);
  assert.ok(breachFault.guard.failures.includes('senior_debt_precedence'));
  assert.ok(totalParticipantPayout(breachFault) > 0, 'Fault muss verbotene Ausschüttung trotz DSCR-Breach erzeugen');
});

test('Welle W2: fcfe_100pct_conservation – Pool, Tranchen und pro_rata-Wasserfall', () => {
  const res = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowFixture });
  assert.equal(res.invariants.fcfe_conservation, true);
  assert.equal(res.invariants.senior_debt_precedence, true);
  assert.equal(res.invariants.no_welfare_shadow_payout, true);
  assert.ok(Math.abs(res.pool.expected_total_distributable_mio_eur - FIXTURE_FCFE) < 1e-6);
  assert.ok(Math.abs(totalParticipantPayout(res) - FIXTURE_FCFE) < 1e-3);
  assert.ok(Math.abs(res.pool.distributed_mio_eur - FIXTURE_POOL) < 1e-6);
  assert.ok(Math.abs(res.ledger_bridge.totals.total_distributable_mio_eur - FIXTURE_FCFE) < 1e-6);

  // Pro-rata-Allokation des Vorrangabzugs: beide Töpfe positiv, Summe bleibt exakt FCFE.
  const proRataModel = clone(model);
  proRataModel.ledger_bridge.cashflow_rules.debt_service_allocation = 'pro_rata';
  assert.equal(validateCooperativeModel(proRataModel).ok, true);
  const proRata = computeCooperativeDistribution({ model: proRataModel, ledger: powerResult, cashflowLedger: cashflowFixture });
  assert.equal(proRata.guard.ok, true, proRata.guard.failures.join(', '));
  const wf = proRata.cashflow_waterfall;
  assert.equal(wf.debt_service_allocation, 'pro_rata');
  assert.ok(Math.abs(wf.goods_pot_distributable_mio_eur - FIXTURE_FCFE * (126 / 155.95)) < 1e-5);
  assert.ok(Math.abs(wf.energy_pot_distributable_mio_eur - FIXTURE_FCFE * (29.95 / 155.95)) < 1e-5);
  assert.ok(Math.abs(wf.goods_pot_distributable_mio_eur + wf.energy_pot_distributable_mio_eur - FIXTURE_FCFE) < 1e-6);
  assert.ok(Math.abs(totalParticipantPayout(proRata) - FIXTURE_FCFE) < 1e-3);

  // Ist ein Topf negativ, trägt der positive Topf 100 % des Vorrangabzugs (bis zur Lock-Grenze).
  const negGoodsCashflow = Object.assign({}, cashflowFixture, { toll_revenue: 20.0, dark_fiber_revenue: 0.0, transport_opex: -60.0 });
  // Güter = -40, Energie = 29,95 → gesamt -10,05 <= Vorrangabzug → gesperrt/0.
  const negRes = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: negGoodsCashflow });
  assert.equal(negRes.guard.ok, true, negRes.guard.failures.join(', '));
  assert.equal(negRes.cashflow_waterfall.fcfe_distributable_mio_eur, 0);
  assert.equal(totalParticipantPayout(negRes), 0);
  // Güter = -5, Energie = 120 → fcfe = 115 − 90 = 25, komplett aus Energie-Topf.
  const negGoodsPosEnergy = Object.assign({}, cashflowFixture, {
    toll_revenue: 50.0, dark_fiber_revenue: 0.0, transport_opex: -55.0,
    pv_energy_value: 100.0, hvdc_lease_revenue: 20.0
  });
  const negPos = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: negGoodsPosEnergy });
  assert.equal(negPos.guard.ok, true, negPos.guard.failures.join(', '));
  assert.equal(negPos.cashflow_waterfall.goods_pot_distributable_mio_eur, 0);
  assert.ok(Math.abs(negPos.cashflow_waterfall.energy_pot_distributable_mio_eur - 25) < 1e-6);
  assert.ok(Math.abs(negPos.cashflow_waterfall.fcfe_distributable_mio_eur - 25) < 1e-6);
  assert.ok(Math.abs(totalParticipantPayout(negPos) - 25) < 1e-3);
});

test('Welle W2: economics cashflow bridge (gross watch_below_covenant vs. honest breach)', () => {
  assert.ok(Math.abs(cashflowGrossAllOn.toll_revenue - 320.544) < 1e-6);
  assert.ok(Math.abs(cashflowGrossAllOn.transport_opex + 246.24512) < 1e-6, 'OPEX enthält Stromkosten 160,66512');
  assert.ok(Math.abs(cashflowGrossAllOn.pv_energy_value - 19.95) < 1e-6);
  assert.ok(Math.abs(cashflowGrossAllOn.dark_fiber_revenue - 6.0) < 1e-6);
  assert.ok(Math.abs(cashflowGrossAllOn.senior_debt_service - 89.983634) < 1e-5);
  assert.ok(Math.abs(cashflowGrossAllOn.reserves_and_decomm - 5.835) < 1e-6);
  assert.equal(cashflowGrossAllOn.dscr_status, 'watch_below_covenant');
  assert.equal(cashflowGrossAllOn.distribution_locked, false);

  const grossRes = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowGrossAllOn });
  assert.equal(grossRes.guard.ok, true, grossRes.guard.failures.join(', '));
  assert.equal(grossRes.cashflow_waterfall.dscr_status, 'watch_below_covenant');
  assert.equal(grossRes.cashflow_waterfall.distribution_locked, false);
  assert.equal(grossRes.cashflow_waterfall.bankable, false);
  assert.equal(grossRes.cashflow_waterfall.covenant_breach, true);
  assert.ok(Math.abs(grossRes.cashflow_waterfall.fcfe_distributable_mio_eur - 4.430246) < 1e-5);
  assert.ok(Math.abs(totalParticipantPayout(grossRes) - 4.430246) < 1e-3);
  // goods_first: Güter-Cash 80,29888 < Vorrangabzug 95,818634 → Energie-Topf trägt Rest (4,430246).
  assert.ok(Math.abs(grossRes.cashflow_waterfall.goods_pot_distributable_mio_eur) < 1e-9);
  assert.ok(Math.abs(grossRes.cashflow_waterfall.energy_pot_distributable_mio_eur - 4.430246) < 1e-5);

  assert.equal(cashflowHonestAllOn.dscr_status, 'breach');
  assert.equal(cashflowHonestAllOn.distribution_locked, true);
  assert.ok(Math.abs(cashflowHonestAllOn.dscr - (-1.832057)) < 1e-5);
  const honestRes = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowHonestAllOn });
  assert.equal(honestRes.guard.ok, true, honestRes.guard.failures.join(', '));
  assert.equal(honestRes.cashflow_waterfall.fcfe_distributable_mio_eur, 0);
  assert.equal(totalParticipantPayout(honestRes), 0);
});

test('Welle 4: Zwei-Stufen-Pool wirkt solidarisch gegen Cherry-Picking', () => {
  const res = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowFixture });
  assert.equal(res.pool_split.direct_share, 0.65);
  assert.equal(res.pool_split.network_equalization_pool_share, 0.35);
  const p1 = res.segments.P1;
  const alps = res.segments.ALPS;
  assert.ok(p1.pool_contribution_mio_eur > 0);
  assert.ok(alps.pool_contribution_mio_eur > 0);
  assert.ok(Math.abs(res.pool.total_mio_eur - (p1.pool_contribution_mio_eur + alps.pool_contribution_mio_eur)) < 1e-6);
  assert.ok(Math.abs(res.pool.distributed_mio_eur - res.pool.total_mio_eur) < 1e-6);
  assert.ok(p1.solidarity_transfer_mio_eur < 0, 'Top-Korridor muss netto in den Pool einzahlen');
  assert.ok(alps.solidarity_transfer_mio_eur > 0, 'Alpenquerung muss netto aus dem Pool profitieren');
  assert.ok(Math.abs(p1.solidarity_transfer_mio_eur + alps.solidarity_transfer_mio_eur) < 1e-6);
  assert.ok(p1.direct_payout_mio_eur > alps.direct_payout_mio_eur, 'Direktanteil muss Leistungsanreiz erhalten');
  assert.ok(Math.abs((p1.total_payout_mio_eur + alps.total_payout_mio_eur) -
    res.ledger_bridge.totals.total_distributable_mio_eur) < 1e-3);
  assert.ok(Math.abs(p1.network_pool_allocation_mio_eur + alps.network_pool_allocation_mio_eur - res.pool.distributed_mio_eur) < 1e-6);
  assert.ok(Math.abs(p1.total_payout_mio_eur - 44.140104) < 1e-3);
  assert.ok(Math.abs(alps.total_payout_mio_eur - 21.809896) < 1e-3);

  // Rosinenpickerei ohne Alpen-Beitrag lässt das Segment nicht still unverteilt.
  const cherryPicked = clone(model.worked_example.contributions).filter((c) => c.segment_id === 'P1');
  assert.throws(
    () => computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowFixture, contributions: cherryPicked }),
    /keine Punkte/
  );
});

test('Welle 5 / Baulos 0: Topologie, Offline-Loop, Werk-Gleisanschluss und Kostentrennung', () => {
  const network = readJson('data/tsb_network.json');
  const routes = readJson('data/route_variants.json');
  const cost = readJson('data/cost_model.json');
  const terminals = readJson('data/terminals.json');
  assert.equal(network.stages.length, 10, 'bestehende 10 Ausbaustufen bleiben unverändert');
  assert.equal(network.pilots.length, 11, 'bestehende 11 Pilottrassen bleiben unverändert');
  assert.equal(terminals.length, 41, 'bestehende 41 Terminals bleiben unverändert');

  const b0 = network.baulos0;
  assert.ok(b0, 'tsb_network.baulos0 fehlt');
  assert.equal(b0.id, 'BAULOS0');
  assert.equal(b0.phase, '0a_0b');
  assert.equal(b0.operational_start_phase, '0a');
  assert.equal(b0.axis_length_km, 38.0);
  assert.equal(b0.loop_length_km, 6.5);
  assert.equal(b0.total_length_km_phase_0a, 44.5);
  assert.equal(b0.total_length_km_both_directions, 112.5);
  assert.equal(b0.two_direction_expansion.central_build_hub, 'SENG_WERK');
  assert.equal(b0.two_direction_expansion.pre_heading_from_central_hub, true);
  assert.equal(b0.two_direction_expansion.northwest_0a.target, 'NUE_HAFEN_GVZ');
  assert.equal(b0.two_direction_expansion.southeast_0b.target, 'REGENSBURG_HAFEN');
  assert.equal(b0.two_direction_expansion.southeast_0b.approx_length_km, 68.0);
  assert.equal(b0.two_direction_expansion.southeast_0b.corridor, 'A3');
  assert.equal(b0.two_direction_expansion.southeast_0b.status, 'planned_fixed_target');
  assert.equal(b0.main_axis.transit_bypass, true);
  assert.equal(b0.main_axis.werk_gleisanschluss.existing_since, 1992);
  assert.equal(b0.main_axis.werk_gleisanschluss.mode, 'rail');
  assert.ok(b0.main_axis.werk_gleisanschluss.raw_materials_inbound.includes('525-kV-Kabeltrommeln'));
  assert.equal(b0.main_axis.vor_kopf_bau.existing_test_track_m, 860);
  assert.equal(b0.main_axis.vor_kopf_bau.test_track_since, 2012);
  assert.equal(b0.main_axis.vor_kopf_bau.mode, 'pre_heading_from_plant');
  assert.equal(b0.offline_loop.principle, 'loop_and_bypass');
  assert.equal(b0.offline_loop.closed_one_way, true);
  assert.equal(b0.offline_loop.switch_out.decouples_local_from_transit, true);
  assert.equal(b0.offline_loop.switch_in.slot_merging, true);
  assert.equal(b0.offline_loop.switch_in.digital_slot_reservation, true);
  assert.ok(b0.offline_loop.switch_in.acceleration_ramp_m > 0);
  assert.equal(b0.offline_loop.buffer.repeat_loop_round, true);
  assert.equal(b0.offline_loop.buffer.buffer_siding, true);
  assert.equal(b0.offline_loop.buffer.main_corridor_never_blocked, true);
  assert.equal(b0.offline_loop.operations.automatic_load_unload, true);
  assert.equal(b0.offline_loop.operations.transit_speed_unaffected, true);
  assert.equal(b0.anchors.find((a) => a.id === 'NUE_HAFEN_GVZ').terminal_id, 'NUE');
  assert.equal(b0.anchors.find((a) => a.id === 'NUE_HAFEN_GVZ').role, 'trimodal_anchor_extended_gate_rotterdam');
  assert.equal(b0.anchors.find((a) => a.id === 'SENG_WERK').role, 'central_build_hub_production_and_start');
  assert.equal(b0.anchors.find((a) => a.id === 'REGENSBURG_HAFEN').role, 'south_east_anchor_bayernhafen_regensburg');
  assert.equal(b0.anchors.find((a) => a.id === 'REGENSBURG_HAFEN').terminal_id, null);
  assert.equal(b0.bavarian_double_hub.members.includes('NUE_HAFEN_GVZ'), true);
  assert.equal(b0.bavarian_double_hub.members.includes('REGENSBURG_HAFEN'), true);
  assert.equal(b0.expansion_0b.to, 'REGENSBURG_HAFEN');
  assert.equal(b0.expansion_0b.status, 'planned_fixed_target');
  assert.equal(b0.expansion_0b.corridor, 'A3');
  assert.equal(b0.expansion_0b.approx_length_km, 68.0);
  assert.deepEqual(b0.expansion_0b.length_range_km, [65, 70]);
  assert.equal(b0.expansion_0b.pre_heading_from_sengenthal, true);
  assert.match(b0.expansion_0b.resilience_case, /Donau-Oberstrom/);
  assert.match(b0.expansion_0b.resilience_case, /Main-Donau-Kanal/);
  assert.equal(b0.cost_separation.pilot_only, true);
  assert.equal(b0.cost_separation.regular_network_capex_untouched, true);
  assert.deepEqual(b0.cost_separation.applies_to_phases, ['0a', '0b']);

  assert.equal(b0.bulk_supply_from_ports.enabled, true);
  assert.equal(b0.bulk_supply_from_ports.bidirectional, true);
  assert.equal(b0.bulk_supply_from_ports.supply_direction, 'ports_to_SENG_WERK');
  assert.deepEqual(
    b0.bulk_supply_from_ports.ports.map((p) => p.anchor_id).sort(),
    ['NUE_HAFEN_GVZ', 'REGENSBURG_HAFEN']
  );
  const bulkMaterials = b0.bulk_supply_from_ports.ports.flatMap((p) => p.materials);
  assert.ok(bulkMaterials.includes('Schüttgut'));
  assert.ok(bulkMaterials.includes('Zuschlagstoffe'));
  assert.ok(bulkMaterials.includes('525-kV-Kabeltrommeln'));
  assert.equal(b0.precast_delivery_from_plant.enabled, true);
  assert.equal(b0.precast_delivery_from_plant.from, 'SENG_WERK');
  assert.equal(b0.precast_delivery_from_plant.uses_existing_test_track, true);
  assert.ok(b0.precast_delivery_from_plant.elements.includes('Fahrwegträger'));
  assert.ok(b0.precast_delivery_from_plant.elements.includes('Stützen'));
  const pragueSite = b0.precast_delivery_from_plant.construction_sites.find((s) => s.target === 'P2_PRG');
  assert.ok(pragueSite && pragueSite.primary_example === true);
  assert.match(pragueSite.name_de, /Strecke nach Prag/);
  assert.match(pragueSite.name_de, /Pilsen/);
  assert.match(pragueSite.name_de, /Praha/);

  assert.equal(b0.corridor_classification.type, 'preloaded_bundling_corridor');
  assert.match(b0.corridor_classification.label_de, /Bündelungskorridor/);
  assert.match(b0.corridor_classification.label_de, /reduziertem Klagerisiko/);
  assert.match(b0.corridor_classification.label_de, /kein genehmigungsfreier Korridor/);
  assert.match(b0.corridor_classification.limitation, /Kein genehmigungsfreier Korridor/);
  assert.deepEqual(
    b0.permitting_hurdles.map((h) => h.id),
    ['anbauverbotszone_fstrg', 'fachplanungsrecht_ambg', 'schutzgebiete_reichswald_taeler', 'knotenpunkte_autobahnkreuze_loop_haefen']
  );
  const hurdleText = JSON.stringify(b0.permitting_hurdles);
  assert.match(hurdleText, /§ 9 Bundesfernstraßengesetz/);
  assert.match(hurdleText, /40 m/);
  assert.match(hurdleText, /100 m/);
  assert.match(hurdleText, /Allgemeines Magnetschwebebahngesetz/);
  assert.match(hurdleText, /AMbG/);
  assert.match(hurdleText, /Nürnberger Reichswald/);
  assert.match(hurdleText, /Bannwald/);
  assert.match(hurdleText, /AK Nürnberg-Süd/);
  assert.match(hurdleText, /AK Altdorf/);
  assert.match(hurdleText, /Feucht-Gewerbepark-Loop/);
  assert.match(hurdleText, /bayernhäfen/);
  assert.equal(b0.infrastructure_partners[0].actor_type, 'highway_partner');
  assert.match(b0.infrastructure_partners[0].actor_group_de, /Autobahn GmbH des Bundes/);
  assert.match(b0.infrastructure_partners[0].contribution, /Randstreifen\/Bündelungsflächen/);
  assert.equal(b0.infrastructure_partners[0].consideration.includes('Backbone-Anteile'), true);
  const loop = b0.offline_loop.coords;
  assert.deepEqual(loop[0], loop[loop.length - 1], 'Offline-Loop muss geschlossen sein');

  assert.ok(routes.baulos0_route, 'route_variants.baulos0_route fehlt');
  assert.equal(routes.baulos0_route.length_km, 44.5);
  assert.equal(routes.baulos0_route.length_km_0b, 68.0);
  assert.equal(routes.baulos0_route.total_length_km_both_directions, 112.5);
  assert.equal(routes.baulos0_route.loop_length_km, 6.5);
  assert.equal(routes.baulos0_route.extension_0b.status, 'planned_fixed_target');
  assert.equal(routes.baulos0_route.extension_0b.corridor, 'A3');
  assert.equal(routes.baulos0_route.extension_0b.approx_length_km, 68.0);
  assert.deepEqual(routes.baulos0_route.extension_0b.length_range_km, [65, 70]);
  assert.match(routes.baulos0_route.planning_status, /Vor-Kopf-Bau/);
  assert.match(routes.baulos0_route.planning_status, /Regensburg/);
  assert.match(routes.baulos0_route.planning_status, /Schüttgut/);
  assert.match(routes.baulos0_route.planning_status, /Strecke nach Prag/);
  assert.deepEqual(
    routes.baulos0_route.bulk_supply_from_ports.ports.map((p) => p.anchor_id).sort(),
    ['NUE_HAFEN_GVZ', 'REGENSBURG_HAFEN']
  );
  assert.equal(routes.baulos0_route.precast_delivery_from_plant.construction_sites[0].target, 'P2_PRG');
  assert.equal(routes.baulos0_route.corridor_classification.type, 'preloaded_bundling_corridor');
  assert.equal(routes.baulos0_route.permitting_hurdles.length, 4);
  assert.equal(routes.baulos0_route.infrastructure_partners[0].actor_type, 'highway_partner');
  assert.deepEqual(routes.baulos0_route.loop_coords[0], routes.baulos0_route.loop_coords[routes.baulos0_route.loop_coords.length - 1]);

  const nue = terminals.find((t) => t.id === 'NUE');
  assert.equal(nue.baulos0.extended_gate_rotterdam, true);
  assert.equal(nue.baulos0.loop_connection, 'B0-LOOP-FEUCHT');
  assert.equal(nue.baulos0.container_pendulum_target, true);

  assert.ok(cost.baulos0_logistics, 'cost_model.baulos0_logistics fehlt');
  assert.equal(cost.baulos0_logistics.pilot_only, true);
  assert.equal(cost.baulos0_logistics.regular_network_capex_untouched, true);
  assert.equal(cost.baulos0_logistics.phase, '0a_0b');
  assert.equal(cost.baulos0_logistics.two_direction_expansion, true);
  assert.equal(cost.baulos0_logistics.central_build_hub, 'SENG_WERK');
  assert.equal(cost.baulos0_logistics.southeast_axis_length_km_0b, 68.0);
  assert.deepEqual(cost.baulos0_logistics.southeast_length_range_km, [65, 70]);
  assert.equal(cost.baulos0_logistics.werk_gleisanschluss.existing_since, 1992);
  assert.equal(cost.baulos0_logistics.vor_kopf_bau.existing_test_track_m, 860);
  assert.deepEqual(cost.baulos0_logistics.bulk_supply_from_ports.ports.slice().sort(), ['NUE_HAFEN_GVZ', 'REGENSBURG_HAFEN']);
  assert.ok(cost.baulos0_logistics.bulk_supply_from_ports.materials.includes('Schüttgut'));
  assert.equal(cost.baulos0_logistics.precast_delivery_from_plant.from, 'SENG_WERK');
  assert.equal(cost.baulos0_logistics.precast_delivery_from_plant.primary_target, 'P2_PRG');
  assert.match(cost.baulos0_logistics.precast_delivery_from_plant.target_description, /Strecke nach Prag/);
  assert.equal(cost.baulos0_logistics.bulk_supply_from_ports.pilot_only, true);
  assert.equal(cost.baulos0_logistics.precast_delivery_from_plant.pilot_only, true);
  assert.equal(cost.calculator.sliders.capex_mio_per_km.default, 22.5,
    'Regel-Kilometerkosten dürfen durch Baulos 0 nicht verändert werden');
  assert.equal(cost.baulos0_logistics.separation_rule.includes('ausschließlich'), true);
  assert.equal(Object.hasOwn(cost.reference_parameters, 'baulos0_logistics'), false);
});

test('Welle 5 / Baulos 0: deterministisches SCE-Referenzsegment ohne Double-Counting', () => {
  const b0 = model.baulos0_reference;
  assert.ok(b0, 'cooperative_model.baulos0_reference fehlt');
  assert.equal(b0.topology_ref, 'data/tsb_network.json#baulos0');
  assert.equal(b0.cost_model_ref, 'data/cost_model.json#baulos0_logistics');
  assert.deepEqual(b0.logistics_roles.inbound_bulk_ports.slice().sort(), ['NUE_HAFEN_GVZ', 'REGENSBURG_HAFEN']);
  assert.equal(b0.logistics_roles.outbound_precast_from, 'SENG_WERK');
  assert.equal(b0.logistics_roles.outbound_primary_construction_site, 'P2_PRG');
  assert.match(b0.logistics_roles.outbound_example_corridor, /Prag/);
  assert.match(b0.note, /Schüttgut/);
  assert.match(b0.note, /Strecke nach Prag/);
  const goodsShare = b0.segments.reduce((s, x) => s + x.goods_ledger_share, 0);
  const energyShare = b0.segments.reduce((s, x) => s + x.energy_ledger_share, 0);
  assert.ok(Math.abs(goodsShare - 1) < 1e-9);
  assert.ok(Math.abs(energyShare - 1) < 1e-9);
  assert.deepEqual(b0.segments.map((s) => s.id).sort(), ['B0B_REGENSBURG', 'B0_AXIS', 'B0_FEUCHT_LOOP']);
  assert.ok(b0.segments.find((s) => s.id === 'B0B_REGENSBURG').name_de.includes('Regensburg'));
  assert.ok(b0.pillars.some((p) => p.id === 'SENG-WERK-S001' && p.segment_id === 'B0_AXIS'));
  assert.ok(b0.pillars.some((p) => p.id === 'FEUCHT-LOOP-S001' && p.segment_id === 'B0_FEUCHT_LOOP'));
  assert.ok(b0.pillars.some((p) => p.id === 'REGENSBURG-HAFEN-S001' && p.segment_id === 'B0B_REGENSBURG'));
  const actorTypes = new Set(b0.contributions.map((c) => c.actor_type));
  for (const actor of ['landowner', 'industrial_anchor', 'highway_partner', 'freight_forwarder', 'tso_utility', 'public_anchor', 'financial_investor']) {
    assert.equal(actorTypes.has(actor), true, `Baulos-0-Akteur ${actor}`);
  }
  assert.match(b0.corridor_classification.label_de, /kein genehmigungsfreier Korridor/);
  assert.equal(b0.logistics_roles.outbound_primary_construction_site, 'P2_PRG');

  const res = computeCooperativeDistribution({
    model,
    ledger: powerResult,
    cashflowLedger: cashflowFixture,
    segments: b0.segments,
    pillars: b0.pillars,
    contributions: b0.contributions
  });
  assert.equal(res.guard.ok, true, res.guard.failures.join(', '));
  for (const value of Object.values(res.invariants)) assert.equal(value, true);
  assert.ok(Math.abs(res.ledger_bridge.totals.total_distributable_mio_eur - FIXTURE_FCFE) < 1e-6);
  assert.ok(Math.abs(totalParticipantPayout(res) - res.ledger_bridge.totals.total_distributable_mio_eur) < 1e-3);
  const segmentPayoutSum = res.segments.B0_AXIS.total_payout_mio_eur + res.segments.B0_FEUCHT_LOOP.total_payout_mio_eur + res.segments.B0B_REGENSBURG.total_payout_mio_eur;
  assert.ok(Math.abs(segmentPayoutSum - res.ledger_bridge.totals.total_distributable_mio_eur) < 1e-3);
  assert.ok(Math.abs(res.segments.B0_AXIS.total_payout_mio_eur - 32.80615) < 1e-3);
  assert.ok(Math.abs(res.segments.B0_FEUCHT_LOOP.total_payout_mio_eur - 12.648206) < 1e-3);
  assert.ok(Math.abs(res.segments.B0B_REGENSBURG.total_payout_mio_eur - 20.495644) < 1e-3);
  assert.ok(res.segments.B0B_REGENSBURG.total_payout_mio_eur > 0);
  assert.ok(res.segments.B0B_REGENSBURG.goods_gross_mio_eur > 0 && res.segments.B0B_REGENSBURG.energy_gross_mio_eur > 0);
  assert.ok(Math.abs(res.pool.conservation_residual_meur) < 1e-6);
  assert.ok(res.pool.total_mio_eur > 0 && res.pool.distributed_mio_eur > 0);
  const mb = res.participants.c_b0_mb_anchor;
  assert.ok(mb && mb.actor_type === 'industrial_anchor');
  assert.equal(mb.early_bonus_multiplier, 1.25);
  assert.equal(mb.tranche, 'T0');
  assert.equal(mb.tranche_multiplier, 1.5);
  assert.equal(mb.pillar_id, 'SENG-WERK-S001');
  assert.ok(mb.total_payout_mio_eur > 0);
  assert.equal(res.participants.c_b0_public_axis.tranche, 'T1');
  assert.equal(res.participants.c_b0_public_axis.tranche_multiplier, 1.25);
  assert.equal(res.participants.c_b0_bank_axis.tranche, 'T2');
  assert.equal(res.participants.c_b0_bank_axis.tranche_multiplier, 1.0);
  assert.ok(res.actors_summary.industrial_anchor);
  assert.ok(res.actors_summary.highway_partner);
  assert.ok(res.participants.c_b0_highway_axis.total_payout_mio_eur >= 0);
  assert.ok(res.participants.c_b0b_highway_a3.total_payout_mio_eur >= 0);
  assert.ok(res.pillar_principle.pillar_map['A6-SUD-S001'].assigned_actor_types.includes('highway_partner'));
  assert.ok(res.pillar_principle.pillar_map['A3-SENG-S001'].assigned_actor_types.includes('highway_partner'));
  assert.ok(res.pillar_principle.pillar_map['SENG-WERK-S001'].assigned_actor_types.includes('industrial_anchor'));
  assert.equal(res.pillar_principle.pillar_map['SENG-WERK-S001'].maintenance_liability, 'SCE');
  assert.ok(res.pillar_principle.pillar_map['FEUCHT-LOOP-S001'].containers_per_day > 0);
  assert.ok(res.pillar_principle.pillar_map['REGENSBURG-HAFEN-S001'].assigned_actor_types.includes('freight_forwarder'));
  assert.equal(res.participants.c_b0_ff_loop.rebate_channel, 'goods_pot_points');
  assert.equal(res.participants.c_b0_ff_harbor.rebate_eligible, true);
  assert.equal(res.participants.c_b0b_ff_regensburg.rebate_eligible, true);

  // Auch das Baulos-0-Referenzsegment darf ausgeschlossene Welle-2-Zeilen nicht verteilen.
  const basePayouts = Object.fromEntries(Object.entries(res.participants).map(([id, p]) => [id, p.total_payout_mio_eur]));
  for (const [line, value] of [
    ['grid_redispatch_cost', -4321.0],
    ['grid_eens_cost', -999.0],
    ['shared_corridor_cost_synergy', 500.0],
    ['tsb_capex', -12345.0]
  ]) {
    const mutated = computeCooperativeDistribution({
      model,
      ledger: ledgerWithLine(line, value),
      cashflowLedger: cashflowFixture,
      segments: b0.segments,
      pillars: b0.pillars,
      contributions: b0.contributions
    });
    assert.equal(mutated.guard.ok, true);
    for (const id of Object.keys(basePayouts)) {
      assert.ok(Math.abs(mutated.participants[id].total_payout_mio_eur - basePayouts[id]) < 1e-6,
        `Baulos 0: ${line} darf Payout ${id} nicht verändern`);
    }
  }
});

test('Welle 6: Baulos-0-Kartenlayer – additiver Vertrag, i18n-Parität und Embed-Kommunikation', () => {
  const html = fs.readFileSync(path.join(ROOT, 'map.html'), 'utf8');
  const app = fs.readFileSync(path.join(ROOT, 'js', 'app.js'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'css', 'style.css'), 'utf8');
  const i18n = fs.readFileSync(path.join(ROOT, 'js', 'i18n.js'), 'utf8');

  assert.match(html, /id="toggle-baulos0"/);
  assert.match(html, /id="baulos0Box"/);
  assert.match(html, /id="baulos0PhaseInfo"/);
  assert.match(html, /data-baulos0-phase="all"/);
  assert.match(html, /data-baulos0-phase="0a"/);
  assert.match(html, /data-baulos0-phase="0b"/);
  assert.match(html, /data-i18n="map_layer_baulos0_name"/);
  assert.match(html, /data-i18n="map_legend_baulos0_title"/);
  assert.match(html, /data-i18n-label="map_legend_baulos0_aria"/);
  assert.match(app, /function renderBaulos0\(/);
  assert.match(app, /cooperativeModel: 'data\/cooperative_model\.json'/);
  assert.match(app, /b0\.main_axis/);
  assert.match(app, /b0\.offline_loop/);
  assert.match(app, /b0\.expansion_0b/);
  assert.match(app, /dataset\.baulos0Phase/);
  assert.match(app, /baulos0Phase/);
  assert.match(app, /layer: 'baulos0_line'/);
  assert.match(app, /layer: 'baulos0_anchor'/);
  assert.equal(/49\.2167|11\.4667|49\.386|11\.115/.test(app), false, 'Baulos-0-Koordinaten dürfen nicht in js/app.js hartcodiert sein');
  assert.match(css, /\.baulos0-box/);
  assert.match(css, /\.baulos0-marker/);
  assert.match(css, /\.baulos0-phase-btn/);
  assert.match(i18n, /postMessage\(\{ type: 'tsb-lang', lang: state\.lang \}/);
  assert.match(i18n, /addEventListener\('message'/);

  const htmlKeys = Array.from(html.matchAll(/data-i18n(?:-title|-label)?="((?:map_(?:layer_|legend_)?baulos0)[^"]+)"/g)).map((m) => m[1]);
  assert.ok(htmlKeys.length >= 15);
  const dynamicKeys = [
    'map_baulos0_state_0a', 'map_baulos0_state_0b', 'map_baulos0_phase_info_0a', 'map_baulos0_phase_info_0b', 'map_baulos0_phase_info_all',
    'baulos0_anchor_seng_werk_name', 'baulos0_anchor_nue_hafen_gvz_name', 'baulos0_anchor_feucht_loop_name', 'baulos0_anchor_regensburg_hafen_name',
    'baulos0_axis_0a_text', 'baulos0_axis_0b_text', 'baulos0_loop_text', 'baulos0_anchor_seng_werk_text', 'baulos0_anchor_nue_text',
    'baulos0_anchor_feucht_text', 'baulos0_anchor_regensburg_text', 'baulos0_meta_sce_share', 'baulos0_meta_rail_siding', 'baulos0_p2_prague',
    'embed_layer_baulos0', 'focus_baulos0', 'baulos0_phase_toast'
  ];
  const literalAppKeys = Array.from(app.matchAll(/tr\('((?:map_)?baulos0[a-z0-9_]+)'/g))
    .map((m) => m[1])
    .filter((key) => !key.endsWith('_'));
  const requiredKeys = Array.from(new Set(htmlKeys.concat(dynamicKeys, literalAppKeys)));
  for (const lang of ['de', 'en', 'cs', 'pl', 'fr', 'it', 'nl']) {
    const ui = readJson(`i18n/${lang}/ui.json`);
    for (const key of requiredKeys) {
      assert.equal(typeof ui[key], 'string', `${lang}/ui.json: Key ${key} fehlt`);
      assert.ok(ui[key].trim().length > 0, `${lang}/ui.json: Key ${key} leer`);
    }
  }
  // Bestehende Datenverträge bleiben unverändert.
  const network = readJson('data/tsb_network.json');
  assert.equal(network.stages.length, 10);
  assert.equal(network.pilots.length, 11);
  assert.equal(readJson('data/terminals.json').length, 41);
});

test('Welle 7: Risikogerechte Tranchen-Staffel und Anti-Finanzhai-Schutzregeln', () => {
  const trancheMap = Object.fromEntries(model.tranches.map((t) => [t.id, t]));
  assert.equal(trancheMap.T0.multiplier, 1.5);
  assert.equal(trancheMap.T1.multiplier, 1.25);
  assert.equal(trancheMap.T2.multiplier, 1.0);
  assert.equal(trancheMap.T0.min_holding_years, 10);
  assert.equal(trancheMap.T1.min_holding_years, 7);
  assert.equal(resolveTranche(model.tranches, 'T0').multiplier, 1.5);
  assert.equal(resolveTrancheMultiplier(model.tranches, 'T1'), 1.25);
  assert.equal(resolveTrancheMultiplier(model.tranches, 'T2'), 1.0);
  assert.equal(model.anti_takeover_rules.transfer_reset.bonus_personal, true);
  assert.equal(model.anti_takeover_rules.transfer_reset.no_bonus_carry_over, true);
  assert.equal(model.anti_takeover_rules.voting_cap.one_member_one_vote, true);
  assert.equal(model.anti_takeover_rules.voting_cap.art_59_sce_vo, true);
  assert.equal(model.anti_takeover_rules.cashflow_precedence.pot, 'energy');
  assert.deepEqual(model.anti_takeover_rules.cashflow_precedence.priority_tranches, ['T0', 'T1']);
  assert.equal(model.anti_takeover_rules.cashflow_precedence.capped_tranche, 'T2');
  for (const fixture of [model.worked_example, model.baulos0_reference]) {
    for (const contribution of fixture.contributions) {
      assert.ok(trancheMap[contribution.tranche], `Beitrag ${contribution.id} braucht gültige Tranche`);
    }
  }

  // Positiv: T0 > T1 > T2 bei identischer Basis-Einlage und identischem Akteursfaktor.
  const singleSegment = [{
    id: 'TEST',
    name_de: 'Testsegment',
    name_en: 'Test segment',
    goods_ledger_share: 1,
    energy_ledger_share: 1
  }];
  const testPillars = ['T0', 'T1', 'T2'].map((t, i) => ({
    id: `TEST-S00${i + 1}`,
    segment_id: 'TEST',
    containers_per_day: 100,
    mwh_per_day: 100
  }));
  const testContribs = ['T0', 'T1', 'T2'].map((t, i) => ({
    id: `c_${t}`,
    actor_type: 'landowner',
    segment_id: 'TEST',
    pillar_id: `TEST-S00${i + 1}`,
    units: 100,
    signing_months: 0,
    tranche: t,
    contribution: 'Grunddienstbarkeit Test'
  }));
  const res = computeCooperativeDistribution({
    model,
    ledger: powerResult,
    cashflowLedger: cashflowFixture,
    segments: singleSegment,
    pillars: testPillars,
    contributions: testContribs
  });
  assert.equal(res.guard.ok, true, res.guard.failures.join(', '));
  assert.ok(res.participants.c_T0.total_points > res.participants.c_T1.total_points);
  assert.ok(res.participants.c_T1.total_points > res.participants.c_T2.total_points);
  assert.ok(Math.abs(res.participants.c_T0.tranche_multiplier / res.participants.c_T1.tranche_multiplier - 1.5 / 1.25) < 1e-9);
  assert.ok(Math.abs(res.participants.c_T1.tranche_multiplier / res.participants.c_T2.tranche_multiplier - 1.25) < 1e-9);
  // 100-%-Pool-Konservierung trotz Tranchen-Multiplikatoren (kein künstlich erzeugtes Geld).
  assert.ok(Math.abs(res.ledger_bridge.totals.total_distributable_mio_eur - FIXTURE_FCFE) < 1e-6);
  assert.ok(Math.abs(totalParticipantPayout(res) - FIXTURE_FCFE) < 1e-3);
  assert.ok(Math.abs(res.pool.conservation_residual_meur) < 1e-6);
  assert.ok(Math.abs(res.pool.distributed_total_payouts_mio_eur - res.pool.expected_total_distributable_mio_eur) < 1e-6);
  assert.equal(res.invariants.tranche_multiplier_valid, true);

  // Transfer-Reset (Anti-Aufkauf): T0/T1 fallen bei Weiterverkauf auf m = 1.00 zurück.
  const resetT0 = resolveTrancheTransfer({
    tranches: model.tranches,
    trancheId: 'T0',
    holdingYears: 12,
    toThirdParty: true
  });
  assert.equal(resetT0.tranche_id, 'T2');
  assert.equal(resetT0.multiplier, 1.0);
  assert.equal(resetT0.reset_applied, true);
  assert.equal(resetT0.bonus_forfeited, true);
  const resetT1 = resolveTrancheTransfer({
    tranches: model.tranches,
    trancheId: 'T1',
    holdingYears: 2,
    toThirdParty: true
  });
  assert.equal(resetT1.tranche_id, 'T2');
  assert.equal(resetT1.multiplier, 1.0);
  assert.equal(resetT1.bonus_forfeited, true);
  const keepT0 = resolveTrancheTransfer({
    tranches: model.tranches,
    trancheId: 'T0',
    holdingYears: 12,
    toThirdParty: false
  });
  assert.equal(keepT0.multiplier, 1.5);
  assert.equal(keepT0.reset_applied, false);

  // SCE-Stimmrechtsdeckel: 30 % T2-Kapital erhalten keinen Durchgriff.
  const votes30 = resolveVotingRights(model.anti_takeover_rules.voting_cap, {
    capitalSharePct: 30,
    requestedVotes: 999
  });
  assert.equal(votes30.effective_votes, 1);
  assert.ok(votes30.effective_votes <= votes30.max_votes_per_member);
  assert.ok(votes30.effective_votes <= 5);
  assert.equal(votes30.control_over_statutes_slots_maut_open_access, false);
  assert.equal(votes30.cap_enforced, true);
  assert.equal(res.anti_takeover_rules.voting_cap_probe_30pct.control_over_statutes_slots_maut_open_access, false);

  // Cashflow-Vorrang & Core-Cap: T2-Energieanteil wird auf 10 % begrenzt und an T0 umverteilt.
  const capContribs = [
    {
      id: 'c_cap_t0',
      actor_type: 'landowner',
      segment_id: 'TEST',
      pillar_id: 'TEST-S001',
      units: 10,
      signing_months: 0,
      tranche: 'T0',
      contribution: 'Grunddienstbarkeit Test'
    },
    {
      id: 'c_cap_t2',
      actor_type: 'financial_investor',
      segment_id: 'TEST',
      units: 1000,
      signing_months: 0,
      tranche: 'T2',
      contribution: 'Spätes Finanzkapital Test'
    }
  ];
  const capRes = computeCooperativeDistribution({
    model,
    ledger: powerResult,
    cashflowLedger: cashflowFixture,
    segments: singleSegment,
    pillars: [testPillars[0]],
    contributions: capContribs
  });
  assert.equal(capRes.guard.ok, true, capRes.guard.failures.join(', '));
  assert.equal(capRes.segments.TEST.cashflow_core_cap_applied, true);
  assert.ok(capRes.segments.TEST.cashflow_excess_redistributed_mio_eur > 0);
  const t2EnergyShare = capRes.participants.c_cap_t2.direct_energy_payout_mio_eur /
    capRes.segments.TEST.direct_energy_pot_mio_eur;
  assert.ok(t2EnergyShare <= 0.10 + 1e-5, `T2-Energieanteil ${t2EnergyShare} > Core-Cap`);
  assert.ok(Math.abs(totalParticipantPayout(capRes) - FIXTURE_FCFE) < 1e-3);
  assert.ok(Math.abs(capRes.pool.conservation_residual_meur) < 1e-6);

  // Fault-Injection: ungültiger/negativer Tranchen-Multiplikator (m < 1.0).
  const invalidMult = computeCooperativeDistribution({
    model,
    ledger: powerResult,
    cashflowLedger: cashflowFixture,
    faultInjection: 'invalid_tranche_multiplier'
  });
  assert.equal(invalidMult.guard.ok, false);
  assert.ok(invalidMult.guard.failures.includes('tranche_multiplier_valid'));
  const negativeMult = computeCooperativeDistribution({
    model,
    ledger: powerResult,
    cashflowLedger: cashflowFixture,
    faultInjection: 'negative_tranche_multiplier'
  });
  assert.equal(negativeMult.guard.ok, false);
  assert.ok(negativeMult.guard.failures.includes('tranche_multiplier_valid'));

  // Fault-Injection: Transfer-Reset verletzt (Bonus wird bei Sekundärmarktkauf mitübertragen).
  const transferFault = computeCooperativeDistribution({
    model,
    ledger: powerResult,
    cashflowLedger: cashflowFixture,
    faultInjection: 'transfer_reset_violation'
  });
  assert.equal(transferFault.guard.ok, false);
  assert.ok(transferFault.guard.failures.includes('transfer_reset_enforced'));

  // Fault-Injection: SCE-Stimmrechtsdeckel verletzt / T2-Übernahmeversuch.
  const votingFault = computeCooperativeDistribution({
    model,
    ledger: powerResult,
    cashflowLedger: cashflowFixture,
    faultInjection: 'voting_cap_violation'
  });
  assert.equal(votingFault.guard.ok, false);
  assert.ok(votingFault.guard.failures.includes('voting_cap_enforced'));

  // Fault-Injection: Core-Cap umgangen.
  const capFault = computeCooperativeDistribution({
    model,
    ledger: powerResult,
    cashflowLedger: cashflowFixture,
    faultInjection: 'core_cap_violation'
  });
  assert.equal(capFault.guard.ok, false);
  assert.ok(capFault.guard.failures.includes('cashflow_precedence_enforced'));

  // Modellmutationen: negative/ungültige Multiplikatoren und kaputte Schutzregeln werden validiert.
  for (const badMultiplier of [-0.5, 0.9, 0]) {
    const badModel = clone(model);
    badModel.tranches.find((t) => t.id === 'T0').multiplier = badMultiplier;
    const check = validateCooperativeModel(badModel);
    assert.equal(check.ok, false, `Multiplikator ${badMultiplier} muss abgelehnt werden`);
    assert.ok(check.errors.some((e) => e.includes('T0')));
    assert.throws(() => computeCooperativeDistribution({ model: badModel, ledger: powerResult, cashflowLedger: cashflowFixture }), /ungültiges Modell/);
  }
  const badTransferConfig = clone(model);
  badTransferConfig.anti_takeover_rules.transfer_reset.bonus_personal = false;
  assert.equal(validateCooperativeModel(badTransferConfig).ok, false);
  const badVotingConfig = clone(model);
  badVotingConfig.anti_takeover_rules.voting_cap.t2_capital_share_no_control = false;
  assert.equal(validateCooperativeModel(badVotingConfig).ok, false);
  const badCashflowConfig = clone(model);
  badCashflowConfig.anti_takeover_rules.cashflow_precedence.core_cap.max_share_of_segment_energy_direct = 0;
  assert.equal(validateCooperativeModel(badCashflowConfig).ok, false);
});

test('Welle 8: Deterministische Core-Cap-Sensitivität 5 % / 10 % / 15 %', () => {
  const sensitivity = runCoreCapSensitivity(model, [0.05, 0.10, 0.15], { ledger: powerResult, cashflowLedger: cashflowFixture });
  assert.equal(sensitivity.baseline_cap, 0.1);
  assert.equal(sensitivity.baseline_cap_pct, 10);
  assert.deepEqual(sensitivity.caps, [0.05, 0.1, 0.15]);
  assert.deepEqual(Object.keys(sensitivity.fixtures).sort(), ['baulos0_reference', 'worked_example']);

  for (const fixtureId of ['baulos0_reference', 'worked_example']) {
    const fixture = sensitivity.fixtures[fixtureId];
    assert.equal(fixture.results.length, 3);
    const byCap = Object.fromEntries(fixture.results.map((r) => [r.cap_pct, r]));
    assert.equal(byCap[5].is_baseline, false);
    assert.equal(byCap[10].is_baseline, true);
    assert.equal(byCap[15].is_baseline, false);
    for (const pct of [5, 10, 15]) {
      const row = byCap[pct];
      assert.equal(row.guard_ok, true, `${fixtureId} ${pct}%: ${row.guard_failures.join(', ')}`);
      assert.equal(row.total_payout_mio_eur, FIXTURE_FCFE);
      assert.equal(row.pool_mio_eur, FIXTURE_POOL);
      assert.ok(Math.abs(row.conservation_residual_meur) < 1e-6);
      const segSum = Object.values(row.segments).reduce((sum, seg) => sum + seg.total_payout_mio_eur, 0);
      assert.ok(Math.abs(segSum - FIXTURE_FCFE) < 1e-3, `${fixtureId} ${pct}%: Segment-Summe`);
      assert.ok(row.t2_energy_payout_mio_eur >= 0);
      assert.ok(row.excess_redistributed_mio_eur >= 0);
    }
    // Monotonie: strengerer Cap -> geringere/gleiche T2-Energie, höhere/gleiche T0/T1-Umverteilung.
    assert.ok(byCap[5].t2_energy_payout_mio_eur <= byCap[10].t2_energy_payout_mio_eur + 1e-9);
    assert.ok(byCap[10].t2_energy_payout_mio_eur <= byCap[15].t2_energy_payout_mio_eur + 1e-9);
    assert.ok(byCap[5].excess_redistributed_mio_eur >= byCap[10].excess_redistributed_mio_eur - 1e-9);
    assert.ok(byCap[10].excess_redistributed_mio_eur >= byCap[15].excess_redistributed_mio_eur - 1e-9);
    assert.ok(byCap[5].priority_energy_payout_mio_eur >= byCap[10].priority_energy_payout_mio_eur - 1e-9);
    assert.ok(byCap[10].priority_energy_payout_mio_eur >= byCap[15].priority_energy_payout_mio_eur - 1e-9);
  }

  // Referenzfixture P1/ALPS: 5 % bindet den T2-Anteil, 10 % / 15 % nicht.
  const worked = sensitivity.fixtures.worked_example.results;
  const worked5 = worked.find((r) => r.cap_pct === 5);
  const worked10 = worked.find((r) => r.cap_pct === 10);
  const worked15 = worked.find((r) => r.cap_pct === 15);
  assert.equal(worked5.cap_binding, true);
  assert.equal(worked10.cap_binding, false);
  assert.equal(worked15.cap_binding, false);
  assert.ok(worked5.t2_energy_payout_mio_eur < worked10.t2_energy_payout_mio_eur);
  assert.ok(worked5.excess_redistributed_mio_eur > 0);
  assert.ok(Math.abs(worked5.excess_redistributed_mio_eur -
    (worked10.excess_redistributed_mio_eur + (worked10.t2_energy_payout_mio_eur - worked5.t2_energy_payout_mio_eur))) < 1e-6);
  assert.equal(worked5.segments.ALPS.cashflow_core_cap_applied, true);
  assert.equal(worked10.segments.ALPS.cashflow_core_cap_applied, false);
  assert.equal(worked5.segments.ALPS.total_payout_mio_eur, worked10.segments.ALPS.total_payout_mio_eur);

  // Baulos-0-Referenz bleibt bei 5 % / 10 % / 15 % konserviert; Cap ist dort nicht bindend.
  const b0 = sensitivity.fixtures.baulos0_reference.results;
  for (const row of b0) {
    assert.equal(row.cap_binding, false);
    assert.equal(row.excess_redistributed_mio_eur, 0);
    assert.equal(row.segments.B0_AXIS.total_payout_mio_eur, 32.80615);
    assert.equal(row.segments.B0_FEUCHT_LOOP.total_payout_mio_eur, 12.648206);
    assert.equal(row.segments.B0B_REGENSBURG.total_payout_mio_eur, 20.495644);
  }

  // Default-Argumente und Alternativ-Signatur (options.ledger).
  const defaultSens = runCoreCapSensitivity(model, undefined, { ledger: powerResult, cashflowLedger: cashflowFixture });
  assert.deepEqual(defaultSens.caps, [0.05, 0.1, 0.15]);
  assert.equal(defaultSens.fixtures.baulos0_reference.results[1].is_baseline, true);

  // Fault-Injection: ungültiger Cap (<= 0, > 1, nicht endlich, leer) -> deterministischer Abbruch.
  for (const badCaps of [[0], [-0.05], [1.01], [0.1, 0], [NaN], ['abc'], []]) {
    assert.throws(
      () => runCoreCapSensitivity(model, badCaps, { ledger: powerResult, cashflowLedger: cashflowFixture }),
      /Core-Cap/
    );
  }
  const badModel = clone(model);
  badModel.anti_takeover_rules.cashflow_precedence.core_cap.max_share_of_segment_energy_direct = 0;
  assert.throws(
    () => runCoreCapSensitivity(badModel, [0.05, 0.1, 0.15], { ledger: powerResult, cashflowLedger: cashflowFixture }),
    /ungültiges Modell/
  );

  // SCE-Dashboard-Vertrag: additiv im Karten-Sidebar, Core-Cap-Umschalter, 7-Sprachen-Keys.
  const mapHtml = fs.readFileSync(path.join(ROOT, 'map.html'), 'utf8');
  const appJs = fs.readFileSync(path.join(ROOT, 'js', 'app.js'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'css', 'style.css'), 'utf8');
  assert.match(mapHtml, /id="sceDashboard"/);
  assert.match(mapHtml, /id="sceTrancheGrid"/);
  assert.match(mapHtml, /id="sceAntiTransfer"/);
  assert.match(mapHtml, /id="sceAntiVoting"/);
  assert.match(mapHtml, /id="sceAntiCore"/);
  assert.match(mapHtml, /id="sceCapDetail"/);
  assert.match(mapHtml, /data-sce-cap="5"/);
  assert.match(mapHtml, /data-sce-cap="10"/);
  assert.match(mapHtml, /data-sce-cap="15"/);
  assert.match(appJs, /runCoreCapSensitivity\(/);
  assert.match(appJs, /cashflowLedger/);
  assert.match(appJs, /sceCanonicalCashflow\(/);
  assert.match(appJs, /buildCashflowLedger\(/);
  assert.match(mapHtml, /id="sceDscrValue"/);
  assert.match(mapHtml, /id="sceLockValue"/);
  assert.match(mapHtml, /js\/economics\.js/);
  assert.match(appJs, /function renderSceDashboard\(/);
  assert.match(appJs, /function paintSceDashboard\(/);
  assert.match(appJs, /\.sce-cap-btn/);
  assert.match(appJs, /js\/cooperative_model\.mjs/);
  assert.match(css, /\.sce-box/);
  assert.match(css, /\.sce-tranche-grid/);
  assert.match(css, /\.sce-cap-btn\.active/);
  const htmlSceKeys = Array.from(mapHtml.matchAll(/data-i18n(?:-title|-label)?="(map_sce_[^"]+)"/g)).map((m) => m[1]);
  assert.ok(htmlSceKeys.length >= 10);
  const dynamicSceKeys = [
    'map_sce_guard_ok', 'map_sce_guard_fail', 'map_sce_guard_fail_short',
    'map_sce_tranche_t0_name', 'map_sce_tranche_t1_name', 'map_sce_tranche_t2_name',
    'map_sce_tranche_holding', 'map_sce_tranche_base', 'map_sce_tranche_effect',
    'map_sce_anti_transfer_desc', 'map_sce_anti_voting_desc', 'map_sce_voting_one_member',
    'map_sce_voting_capped', 'map_sce_anti_core_desc', 'map_sce_cap_binding_yes',
    'map_sce_cap_binding_no', 'map_sce_cap_t2_label', 'map_sce_cap_excess_label',
    'map_sce_cap_total_label', 'map_sce_cap_guard_label', 'map_sce_cap_selected',
    'map_sce_fixture_baulos0', 'map_sce_fixture_worked', 'map_sce_unavailable',
    'map_sce_cap_toast', 'map_sce_status_bankable', 'map_sce_status_watch_below_covenant',
    'map_sce_status_breach', 'map_sce_status_no_debt', 'map_sce_lock_locked', 'map_sce_lock_open'
  ];
  const requiredSceKeys = Array.from(new Set(htmlSceKeys.concat(dynamicSceKeys)));
  for (const lang of ['de', 'en', 'cs', 'pl', 'fr', 'it', 'nl']) {
    const ui = readJson(`i18n/${lang}/ui.json`);
    for (const key of requiredSceKeys) {
      assert.equal(typeof ui[key], 'string', `${lang}/ui.json: SCE-Key ${key} fehlt`);
      assert.ok(ui[key].trim().length > 0, `${lang}/ui.json: SCE-Key ${key} leer`);
    }
  }
});

test('Welle 4: Determinismus und CI-Gate für cooperative_model.test.mjs', () => {
  const a = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowFixture });
  const b = computeCooperativeDistribution({ model, ledger: powerResult, cashflowLedger: cashflowFixture });
  assert.deepEqual(a, b);
  const workflow = fs.readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8');
  assert.match(workflow, /node --check tests\/cooperative_model\.test\.mjs/);
  assert.match(workflow, /node --test tests\/cooperative_model\.test\.mjs/);
  const idxRun = workflow.indexOf('node --test tests/cooperative_model.test.mjs');
  const idxI18n = workflow.indexOf('scripts/validate_i18n.py');
  assert.ok(idxRun !== -1 && idxI18n !== -1 && idxRun < idxI18n, 'Cooperative-Test muss vor validate_i18n laufen');
});

test('w7_governance_note_present', () => {
  const note = model.governance_note;
  assert.ok(note, 'governance_note fehlt');
  assert.equal(note.counsel_required, true);
  assert.match(note.status, /Modellannahme/);
  const w7 = note.w7_distribution_and_conflict_rules;
  assert.ok(w7, 'w7_distribution_and_conflict_rules fehlt');
  assert.equal(w7.counsel_required, true);
  assert.match(w7.status, /Modellannahme/);

  const t0 = w7.t0_conflict_of_interest;
  assert.equal(t0.loi_non_binding, true);
  assert.equal(t0.t0_multiplier, 1.5);
  assert.equal(t0.t0_min_hold_years, 10);
  assert.match(t0.rule, /Planfeststellung/);
  assert.match(t0.status, /Modellannahme/);

  const asym = w7.actor_weight_asymmetry;
  const actors = model.point_system.actor_classes;
  assert.equal(asym.energy_factor_landowners, actors.landowner.energy_factor);
  assert.equal(asym.freight_factor_shippers, actors.freight_forwarder.energy_factor);
  assert.equal(asym.public_anchor_factor, actors.public_anchor.energy_factor);
  assert.equal(asym.energy_factor_landowners, 2.5);
  assert.equal(asym.freight_factor_shippers, 0.5);
  assert.equal(asym.public_anchor_factor, 1.0);
  assert.match(asym.pv_share_vs_toll_revenue_note, /19,95/);
  assert.match(asym.pv_share_vs_toll_revenue_note, /148,1/);
  assert.match(asym.distribution_symbolism_note, /DSCR < 1[.,]0/);

  const burden = w7.public_burden_and_clawback;
  assert.deepEqual(burden.funding_gap_pv_capex_pct_range, [100.0, 100.0]);
  assert.equal(burden.funding_gap_pv_capex_pct_detail.p1_all_on_honest, 100.0);
  assert.equal(burden.funding_gap_pv_capex_pct_detail.p1_base_honest, 100.0);
  assert.equal(burden.funding_gap_pv_capex_pct_detail.baulos0_honest, 100.0);
  assert.match(burden.status_note, /100 % des PV-CAPEX/);
  assert.match(burden.guardrail, /minDscr < 1,20/);
  assert.match(w7.two_stage_pool_scope, /65\/35/);
});
