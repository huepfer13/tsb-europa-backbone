import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computePowerSimulation } from '../js/power_core.mjs';
import {
  computeCooperativeDistribution,
  validateCooperativeModel,
  resolveEarlyBonusMultiplier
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

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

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
  for (const id of ['sce_regulation', 'tfeu_state_aid', 'ten_t_cef', 'property_easement']) {
    assert.ok(referenceIds.includes(id), `Rechtsreferenz ${id}`);
  }
  assert.ok(model.legal_framework.safeguards.length >= 5);
  assert.ok(model.legal_framework.open_issues.length >= 3);
  const instrumentShare = model.financing_layer.instruments.reduce((sum, i) => sum + Number(i.target_share_pct || 0), 0);
  assert.equal(instrumentShare, 100);
  const actorTypes = Object.keys(model.point_system.actor_classes).sort();
  assert.deepEqual(actorTypes, ['financial_investor', 'freight_forwarder', 'landowner', 'public_anchor', 'tso_utility']);
  for (const row of model.asset_contribution_matrix) {
    assert.ok(actorTypes.includes(row.actor_type), `Akteur ${row.actor_type} in Matrix`);
    assert.ok(row.contribution && row.consideration && row.economic_effect);
  }
  const dispositions = Object.keys(model.ledger_bridge.line_disposition).sort();
  assert.deepEqual(dispositions, [
    'grid_eens_cost', 'grid_redispatch_cost', 'pv_energy_value', 'shared_corridor_cost_synergy',
    'transport_benefit', 'transport_opex', 'tsb_capex'
  ]);
});

test('Welle 4: Ledger-Bridge nutzt nur zulässige Netto-Erlöszeilen und keine Doppelzählung', () => {
  const res = computeCooperativeDistribution({ model, ledger: powerResult });
  assert.equal(res.guard.ok, true, res.guard.failures.join(', '));
  for (const value of Object.values(res.invariants)) assert.equal(value, true);
  assert.equal(res.ledger_bridge.source, 'cost_ledger');
  assert.equal(res.ledger_bridge.source_module, 'js/power_core.mjs');
  assert.equal(res.ledger_bridge.source_run, 'joint');
  assert.equal(res.ledger_bridge.no_parallel_cost_accounting, true);

  const annual = powerResult.cost_ledger.runs.joint.annual_mio_eur_per_year;
  const expectedGoods = annual.transport_benefit + annual.transport_opex;
  const expectedEnergy = annual.pv_energy_value;
  assert.ok(Math.abs(res.ledger_bridge.totals.goods_pot_net_mio_eur - expectedGoods) < 1e-6);
  assert.ok(Math.abs(res.ledger_bridge.totals.energy_pot_net_mio_eur - expectedEnergy) < 1e-6);
  assert.ok(Math.abs(res.ledger_bridge.totals.total_distributable_mio_eur - (expectedGoods + expectedEnergy)) < 1e-6);
  assert.ok(Math.abs(res.ledger_bridge.totals.capex_reference_mio_eur - Math.abs(powerResult.cost_ledger.runs.joint.pv_mio_eur.tsb_capex)) < 1e-6);
  assert.ok(Math.abs(totalParticipantPayout(res) - res.ledger_bridge.totals.total_distributable_mio_eur) < 1e-3);
  assert.ok(Math.abs(res.pool.conservation_residual_meur) < 1e-6);

  const disposition = res.ledger_bridge.line_disposition;
  for (const [line, item] of Object.entries(disposition)) {
    assert.ok(item.usage_count <= 1, `${line} darf nur einmal verwendet werden`);
    assert.equal(Array.isArray(item.used_in), true);
    if (['tsb_capex', 'grid_redispatch_cost', 'grid_eens_cost', 'shared_corridor_cost_synergy'].includes(line)) {
      assert.equal(item.distributed, false, `${line} darf nicht verteilt werden`);
      assert.equal(item.usage_count, 0, `${line} usage_count`);
    }
  }
  assert.equal(disposition.transport_benefit.used_in.includes('goods_pot'), true);
  assert.equal(disposition.transport_opex.used_in.includes('goods_pot'), true);
  assert.equal(disposition.pv_energy_value.used_in.includes('energy_pot'), true);
  assert.equal(disposition.pv_energy_value.used_in.includes('goods_pot'), false);
  assert.equal(disposition.tsb_capex.distributed, false);
});

test('Welle 4: Mutation ausgeschlossener Ledger-Zeilen verändert keine Ausschüttung', () => {
  const base = computeCooperativeDistribution({ model, ledger: powerResult });
  const basePayouts = Object.fromEntries(Object.entries(base.participants).map(([id, p]) => [id, p.total_payout_mio_eur]));
  const excludedMutations = [
    ['grid_redispatch_cost', -9999.5],
    ['grid_eens_cost', -1234.0],
    ['shared_corridor_cost_synergy', 777.0],
    ['tsb_capex', -99999.0]
  ];
  for (const [line, value] of excludedMutations) {
    const mutated = computeCooperativeDistribution({ model, ledger: ledgerWithLine(line, value) });
    assert.equal(mutated.guard.ok, true);
    for (const id of Object.keys(basePayouts)) {
      assert.ok(Math.abs(mutated.participants[id].total_payout_mio_eur - basePayouts[id]) < 1e-6,
        `${line}=${value}: Payout ${id} darf sich nicht ändern`);
    }
  }
  const capexMutated = computeCooperativeDistribution({ model, ledger: ledgerWithLine('tsb_capex', -99999.0) });
  assert.ok(Math.abs(capexMutated.financing_layer.capex_reference_mio_eur - 99999.0) < 1e-6);
  assert.ok(Math.abs(capexMutated.ledger_bridge.totals.total_distributable_mio_eur - base.ledger_bridge.totals.total_distributable_mio_eur) < 1e-6);
});

test('Welle 4: PV und OPEX wirken genau einmal (keine Doppelzählung in Töpfen)', () => {
  const base = computeCooperativeDistribution({ model, ledger: powerResult });
  const basePv = powerResult.cost_ledger.runs.joint.annual_mio_eur_per_year.pv_energy_value;
  const baseOpex = powerResult.cost_ledger.runs.joint.annual_mio_eur_per_year.transport_opex;

  const pvDelta = 25.0;
  const pvMutated = computeCooperativeDistribution({ model, ledger: ledgerWithLine('pv_energy_value', basePv + pvDelta) });
  assert.equal(pvMutated.guard.ok, true);
  assert.ok(Math.abs((pvMutated.ledger_bridge.totals.energy_pot_net_mio_eur - base.ledger_bridge.totals.energy_pot_net_mio_eur) - pvDelta) < 1e-6);
  assert.ok(Math.abs(pvMutated.ledger_bridge.totals.goods_pot_net_mio_eur - base.ledger_bridge.totals.goods_pot_net_mio_eur) < 1e-6);
  assert.ok(Math.abs((totalParticipantPayout(pvMutated) - totalParticipantPayout(base)) - pvDelta) < 1e-3);
  for (const [id, p] of Object.entries(base.participants)) {
    // Güter-Direktausschüttung bleibt unverändert; nur Energie-/Pool-Anteile ändern sich.
    assert.ok(Math.abs(pvMutated.participants[id].direct_goods_payout_mio_eur - p.direct_goods_payout_mio_eur) < 1e-6);
  }

  const opexDelta = 30.0;
  const opexMutated = computeCooperativeDistribution({ model, ledger: ledgerWithLine('transport_opex', baseOpex + opexDelta) });
  assert.equal(opexMutated.guard.ok, true);
  assert.ok(Math.abs((opexMutated.ledger_bridge.totals.goods_pot_net_mio_eur - base.ledger_bridge.totals.goods_pot_net_mio_eur) - opexDelta) < 1e-6);
  assert.ok(Math.abs(opexMutated.ledger_bridge.totals.energy_pot_net_mio_eur - base.ledger_bridge.totals.energy_pot_net_mio_eur) < 1e-6);
  assert.ok(Math.abs((totalParticipantPayout(opexMutated) - totalParticipantPayout(base)) - opexDelta) < 1e-3,
    'OPEX-Änderung darf nur einmal, nicht doppelt, wirken');
});

test('Welle 4: Ledger-Fault-Injection und ungültige Eingaben werden erkannt', () => {
  const doubleCount = computeCooperativeDistribution({ model, ledger: powerResult, faultInjection: 'ledger_double_count' });
  assert.equal(doubleCount.guard.ok, false);
  assert.ok(doubleCount.guard.failures.includes('eligible_lines_single_use'));
  assert.ok(doubleCount.guard.failures.includes('pot_conservation'));
  assert.equal(doubleCount.ledger_bridge.line_disposition.pv_energy_value.usage_count, 2);

  const poolLeak = computeCooperativeDistribution({ model, ledger: powerResult, faultInjection: 'pool_leak' });
  assert.equal(poolLeak.guard.ok, false);
  assert.ok(poolLeak.guard.failures.includes('pool_conservation'));
  assert.ok(Math.abs(poolLeak.pool.conservation_residual_meur + 1) < 1e-6);

  const openFault = computeCooperativeDistribution({ model, ledger: powerResult, faultInjection: 'open_access_exclusive' });
  assert.equal(openFault.guard.ok, false);
  assert.ok(openFault.guard.failures.includes('open_access_rule'));
  assert.equal(openFault.open_access.compliant, false);

  const missingLine = clone(powerResult);
  delete missingLine.cost_ledger.runs.joint.annual_mio_eur_per_year.pv_energy_value;
  assert.throws(() => computeCooperativeDistribution({ model, ledger: missingLine }), /pv_energy_value/);

  const badSegments = clone(model.worked_example.segments);
  badSegments[0].goods_ledger_share = 0.5;
  assert.throws(() => computeCooperativeDistribution({ model, ledger: powerResult, segments: badSegments }), /goods_ledger_share/);
});

test('Welle 4: Zwei-Stufen-Pool wirkt solidarisch gegen Cherry-Picking', () => {
  const res = computeCooperativeDistribution({ model, ledger: powerResult });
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

  // Rosinenpickerei ohne Alpen-Beitrag lässt das Segment nicht still unverteilt.
  const cherryPicked = clone(model.worked_example.contributions).filter((c) => c.segment_id === 'P1');
  assert.throws(
    () => computeCooperativeDistribution({ model, ledger: powerResult, contributions: cherryPicked }),
    /keine Punkte/
  );
});

test('Welle 4: Punktesystem, Faktoren, Vorrang und Schnellausbau-Bonus', () => {
  assert.equal(resolveEarlyBonusMultiplier(model.point_system.early_signing_bonus.schedule, 0), 1.25);
  assert.equal(resolveEarlyBonusMultiplier(model.point_system.early_signing_bonus.schedule, 6), 1.25);
  assert.equal(resolveEarlyBonusMultiplier(model.point_system.early_signing_bonus.schedule, 6.1), 1.1);
  assert.equal(resolveEarlyBonusMultiplier(model.point_system.early_signing_bonus.schedule, 12), 1.1);
  assert.equal(resolveEarlyBonusMultiplier(model.point_system.early_signing_bonus.schedule, 24), 1.0);

  const res = computeCooperativeDistribution({ model, ledger: powerResult });
  const land = res.participants.c_land_p1;
  assert.ok(Math.abs(land.early_bonus_multiplier - 1.25) < 1e-9);
  assert.ok(Math.abs(land.energy_points - 100 * 2.5 * 1.25) < 1e-6);
  assert.ok(Math.abs(land.goods_points - 100 * 1.0 * 1.25) < 1e-6);
  const ff = res.participants.c_ff_p1;
  assert.ok(ff.goods_points > ff.energy_points, 'Spedition muss Güter-Schwerpunkt haben');
  assert.ok(ff.rebate_eligible === true && ff.rebate_channel === 'goods_pot_points');
  const publicAnchor = res.participants.c_public_alps;
  assert.ok(Math.abs(publicAnchor.early_bonus_multiplier - 1.1) < 1e-9);
  const bank = res.participants.c_bank_alps;
  assert.ok(Math.abs(bank.early_bonus_multiplier - 1.0) < 1e-9);
  assert.ok(land.energy_points / land.units > bank.energy_points / bank.units,
    'Landbesitzer-Energiepunkte müssen überproportional sein');
  assert.ok(land.goods_points / land.units >= bank.goods_points / bank.units,
    'Landbesitzer muss voll am Güter-Topf beteiligt sein');
  assert.equal(res.actors_summary.landowner.priority_energy, true);
  assert.ok(res.actors_summary.landowner.energy_priority_tier < res.actors_summary.financial_investor.energy_priority_tier);
  const actorsPayout = Object.values(res.actors_summary).reduce((sum, a) => sum + a.total_payout_mio_eur, 0);
  assert.ok(Math.abs(actorsPayout - totalParticipantPayout(res)) < 1e-3);
});

test('Welle 4: Eigene Säule, Haftungsgrenze und Open Access', () => {
  const res = computeCooperativeDistribution({ model, ledger: powerResult });
  assert.equal(res.guard.invariants.pillar_principle, true);
  assert.equal(res.guard.invariants.open_access_rule, true);
  assert.equal(res.open_access.compliant, true);
  const pillars = res.pillar_principle.pillar_map;
  assert.deepEqual(Object.keys(pillars).sort(), ['ALPS-S001', 'ALPS-S002', 'P1-S001', 'P1-S002']);
  for (const pillar of Object.values(pillars)) {
    assert.equal(pillar.maintenance_liability, 'SCE');
    assert.equal(pillar.landowner_maintenance_liability, false);
    assert.ok(pillar.containers_per_day >= 0 && pillar.mwh_per_day >= 0);
    assert.ok(pillar.own_pillar_dashboard_metric_available === true);
  }
  assert.ok(pillars['P1-S001'].assigned_contributions.includes('c_land_p1'));
  assert.ok(pillars['P1-S001'].assigned_actor_types.includes('landowner'));
  assert.equal(res.participants.c_land_p1.maintenance_liability, 'SCE');
  assert.equal(res.open_access.rebate_channel, 'goods_pot_points');
  assert.equal(res.open_access.no_parallel_rebate_expense, true);
  assert.equal(res.open_access.checks.competitor_access_allowed, true);

  const duplicatePillars = clone(model.worked_example.pillars);
  duplicatePillars.push(clone(duplicatePillars[0]));
  assert.throws(() => computeCooperativeDistribution({ model, ledger: powerResult, pillars: duplicatePillars }), /doppelte Säulen-ID/);

  const contributionsNoPillar = clone(model.worked_example.contributions);
  delete contributionsNoPillar[0].pillar_id;
  assert.throws(() => computeCooperativeDistribution({ model, ledger: powerResult, contributions: contributionsNoPillar }), /Säulen-ID/);

  const contributionsMaintenance = clone(model.worked_example.contributions);
  contributionsMaintenance[0].maintenance_liability = true;
  assert.throws(() => computeCooperativeDistribution({ model, ledger: powerResult, contributions: contributionsMaintenance }), /Instandhaltungshaftung/);

  const contributionsExclusive = clone(model.worked_example.contributions);
  contributionsExclusive[1].exclusive_access = true;
  assert.throws(() => computeCooperativeDistribution({ model, ledger: powerResult, contributions: contributionsExclusive }), /Open Access/);
});

test('Welle 4: Finanzierungsschicht trennt CAPEX von Verteilung und dokumentiert Rechtsvorbehalt', () => {
  const res = computeCooperativeDistribution({ model, ledger: powerResult });
  assert.ok(Math.abs(res.financing_layer.capex_reference_mio_eur - 3675) < 1e-6);
  assert.equal(res.financing_layer.capex_disposition, 'financing_reference_only_not_distributed');
  assert.ok(res.financing_layer.instruments.some((i) => i.claim === 'ordinary_equity'));
  assert.ok(res.financing_layer.instruments.some((i) => i.claim === 'preferred_non_voting'));
  assert.equal(res.financing_layer.public_anchor_terms.subordinated, true);
  assert.equal(res.financing_layer.public_anchor_terms.capped, true);
  assert.equal(res.financing_layer.public_anchor_terms.no_control_over_slot_allocation, true);
  assert.equal(res.financing_layer.bank_terms.preferred_non_voting, true);
  assert.equal(res.financing_layer.bank_terms.no_scarcity_premium, true);
  assert.ok(res.financing_layer.cashflow_bridge.length >= 3);
  assert.ok(res.legal_framework.safeguards.length >= 5);
  assert.ok(res.legal_framework.open_issues.length >= 3);
  assert.match(res.legal_framework.disclaimer, /Keine Rechtsberatung/);
  assert.equal(res.ledger_bridge.line_disposition.tsb_capex.distributed, false);
  assert.ok(Math.abs(totalParticipantPayout(res) -
    (res.ledger_bridge.totals.goods_pot_net_mio_eur + res.ledger_bridge.totals.energy_pot_net_mio_eur)) < 1e-3);
});

test('Welle 4: Determinismus und CI-Gate für cooperative_model.test.mjs', () => {
  const a = computeCooperativeDistribution({ model, ledger: powerResult });
  const b = computeCooperativeDistribution({ model, ledger: powerResult });
  assert.deepEqual(a, b);
  const workflow = fs.readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8');
  assert.match(workflow, /node --check tests\/cooperative_model\.test\.mjs/);
  assert.match(workflow, /node --test tests\/cooperative_model\.test\.mjs/);
  const idxRun = workflow.indexOf('node --test tests/cooperative_model.test.mjs');
  const idxI18n = workflow.indexOf('scripts/validate_i18n.py');
  assert.ok(idxRun !== -1 && idxI18n !== -1 && idxRun < idxI18n, 'Cooperative-Test muss vor validate_i18n laufen');
});
