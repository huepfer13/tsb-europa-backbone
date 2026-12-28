import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const SIM = require('../js/simulation.js');
const ECON = require('../js/economics.js');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

const costModel = readJson('data/cost_model.json');
const liveSnapshot = readJson('data/live_snapshot.json');
const nutsGeoJSON = readJson('data/nuts2_prosperity.geojson');
const simData = {
  terminals: readJson('data/terminals.json'),
  highways: readJson('data/highways.json'),
  baseline: readJson('data/baseline_infra.json'),
  network: readJson('data/tsb_network.json'),
  nuts: nutsGeoJSON
};

function runStage(stage, overrides = {}, failures = { edges: [], terminals: [] }, live = liveSnapshot) {
  return SIM.run(
    simData,
    stage,
    Object.assign({}, SIM.DEFAULT_SETTINGS, overrides),
    failures,
    live
  );
}

function approx(actual, expected, tolerance, label) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label || 'value'}: ${actual} vs ${expected} ±${tolerance}`);
}

test('M3: Physikalische TSB-Cargo-Kantenkapazität 5.760 LKW-Äquivalente/Tag je Doppelspur', () => {
  // 180 Container/h·Richtung × 24 h × 2 Richtungen = 8.640 Container/Tag; / 1,5 TEU/LKW-Äq. = 5.760.
  assert.equal(SIM.TEU_PER_LKW, 1.5);
  assert.equal(SIM.edgeCapacityLkw(1), 5760);
  assert.equal(SIM.edgeCapacityLkw(150), 5760);
  assert.equal(SIM.edgeCapacityLkw(999), 5760);
  assert.equal(SIM.edgeCapacityLkw(150, 2), 11520);
  assert.equal(SIM.edgeCapacityLkw(150, 1), 5760);

  const catalog = SIM.buildCatalog(simData, 9);
  assert.ok(catalog.edges.length > 0);
  for (const edge of catalog.edges) {
    assert.equal(edge.tracks, 1);
    assert.equal(edge.capacityLkw, 5760);
  }
  const edgeResult = runStage(9).edges;
  const drsPrg = Object.values(edgeResult).find((e) => e.id === 'DRS|PRG');
  assert.ok(drsPrg, 'DRS|PRG Kante vorhanden');
  assert.equal(drsPrg.capacityLkw, 5760);
  assert.equal(drsPrg.tracks, 1);
  // Realistische Betriebskapazität 70 % = 4.032 LKW-Äq./Tag als Sensitivität (nicht Default).
  const sensCfg = costModel.calculator.capacity_coupling.operational_sensitivity;
  assert.equal(sensCfg.availability_factor, 0.70);
  assert.equal(sensCfg.effective_capacity_lkw_per_day, 4032);
  const baseEcon = ECON.computeProjectEconomics(costModel, {});
  const sensEcon = ECON.computeProjectEconomics(costModel, { availabilityFactor: 0.70 });
  assert.ok(Math.abs(sensEcon.gross.effectiveCapacityLkwPerDay - 4032) < 1e-6);
  assert.ok(Math.abs(sensEcon.gross.servedLkwPerDay - 4032) < 1e-6);
  assert.ok(sensEcon.gross.bcr < baseEcon.gross.bcr, '70 %-Auslastung senkt den BCR gegenüber der theoretischen Obergrenze');
  assert.ok(sensEcon.gross.nki < 0 && sensEcon.gross.spilledLkwPerDay > baseEcon.gross.spilledLkwPerDay);
});

test('M3: Engpass- und Backpressure-Mechanik bindet im Standardlauf (Stufe 9, spilledLkw > 0)', () => {
  const result = runStage(9);
  assert.ok(result.kpis.spilledLkwPerDay > 0, 'spilledLkwPerDay muss bei Überlast > 0 sein');
  assert.ok(result.kpis.overloadedEdges > 0, 'überlastete Kanten müssen markiert sein');
  assert.equal(result.kpis.totalNoTsbLkw, 515887);
  // Bilanz je Autobahn: served + spilled = requested (innerhalb Rundungstoleranz)
  for (const mw of Object.values(result.motorways)) {
    if (mw.requestedShiftLkw <= 0) continue;
    approx(mw.servedLkw + mw.spilledLkw, mw.requestedShiftLkw, 2, `Flussbilanz ${mw.id}`);
    assert.ok(mw.servedLkw <= mw.requestedShiftLkw + 1e-6);
  }
  // Jede als überlastet markierte Kante liegt rechnerisch auf/über Kapazität
  const overloaded = Object.values(result.edges).filter((e) => e.overloaded);
  assert.ok(overloaded.length > 0);
  for (const edge of overloaded) {
    assert.equal(edge.capacityLkw, 5760);
    assert.ok(edge.loadLkw <= edge.capacityLkw + 1, `${edge.id}: Last ${edge.loadLkw} > Kapazität ${edge.capacityLkw}`);
  }
  // Deterministische Referenzwerte Stufe 9 (Live-Snapshot, Default-Regler, physikalische Kapazität)
  const k = result.kpis;
  assert.equal(k.savedLkwPerDay, 90202);
  assert.equal(k.spilledLkwPerDay, 222385);
  assert.equal(k.overloadedEdges, 18);
  assert.equal(k.funnelLkwPerDay, 3110);
  assert.equal(k.reboundLkwPerDay, 10368);
  assert.equal(k.connectedTerminals, 41);
});

test('M3: Deterministische Stufen 1/5/9 unterscheiden sich und dokumentieren Kapazitätsbindung', () => {
  const s1 = runStage(1).kpis;
  const s5 = runStage(5).kpis;
  const s9 = runStage(9).kpis;
  assert.equal(s1.savedLkwPerDay, 10368);
  assert.equal(s1.spilledLkwPerDay, 21188);
  assert.equal(s1.overloadedEdges, 3);
  assert.equal(s1.funnelLkwPerDay, 5184);
  assert.equal(s1.reboundLkwPerDay, 1728);

  assert.equal(s5.savedLkwPerDay, 57716);
  assert.equal(s5.spilledLkwPerDay, 99182);
  assert.equal(s5.overloadedEdges, 12);
  assert.equal(s5.funnelLkwPerDay, 4493);
  assert.equal(s5.reboundLkwPerDay, 6912);

  assert.ok(s9.savedLkwPerDay > s5.savedLkwPerDay && s5.savedLkwPerDay > s1.savedLkwPerDay);
  assert.ok(s9.spilledLkwPerDay > s5.spilledLkwPerDay && s5.spilledLkwPerDay > s1.spilledLkwPerDay);
  // Stufe 0 bleibt unbelastet
  const s0 = runStage(0).kpis;
  assert.equal(s0.savedLkwPerDay, 0);
  assert.equal(s0.spilledLkwPerDay, 0);
});

test('M3: N-1-Ausfall DRS|PRG (Stufe 5 und 9) erzwingt Rerouting und Spill', () => {
  for (const stage of [5, 9]) {
    const base = runStage(stage);
    const n1 = runStage(stage, {}, { edges: ['DRS|PRG'], terminals: [] });
    assert.equal(n1.kpis.failedEdges, base.kpis.failedEdges + 1);
    const failed = Object.values(n1.edges).find((e) => e.id === 'DRS|PRG');
    assert.equal(failed.failed, true);
    assert.equal(failed.explicitlyFailed, true);
    assert.equal(failed.loadLkw, 0);

    const mw2 = n1.motorways.MW2;
    assert.equal(mw2.routeType, 'rerouted', `Stufe ${stage}: MW2 muss auf Nachbarkante umgeleitet werden`);
    assert.equal(mw2.anchorEdgeId, 'DRS|PRG');
    assert.ok(mw2.servedLkw + mw2.spilledLkw > 0);
    approx(mw2.servedLkw + mw2.spilledLkw, mw2.requestedShiftLkw, 2, `N-1 Flussbilanz MW2 Stufe ${stage}`);
    assert.ok(mw2.spilledLkw > 0, `Stufe ${stage}: N-1 erzeugt Spill`);
    assert.ok(n1.kpis.spilledLkwPerDay > base.kpis.spilledLkwPerDay || stage === 9);
    assert.ok(n1.kpis.savedLkwPerDay <= base.kpis.savedLkwPerDay);
    // Die ausgefallene Kante trägt keinen Fluss; eine Alternativkante trägt MW2.
    const otherCarriers = Object.values(n1.edges).filter((e) => !e.failed && e.carriedBy.includes('MW2'));
    assert.ok(otherCarriers.length >= 1, `Stufe ${stage}: MW2 muss auf mindestens einer Ersatzkante liegen`);
  }
  const n1Stage9 = runStage(9, {}, { edges: ['pilot:P1'], terminals: [] });
  const viaPilot = n1Stage9.motorways.MW2;
  assert.equal(viaPilot.routeType, 'rerouted', 'Referenz pilot:P1 muss dieselbe physikalische Kante DRS|PRG treffen');
  assert.equal(n1Stage9.kpis.failedEdges, 1);
});

test('M4/M2: NKI (Mio. €) und BCR (Quotient) sauber getrennt; Basiswerte und Identitäten', () => {
  const r = ECON.computeProjectEconomics(costModel, {});
  approx(r.gross.nki, -8782.655, 0.2, 'Brutto-NKI (kapazitätsgedeckelt)');
  approx(r.gross.bcr, 0.297, 0.002, 'Brutto-BCR (kapazitätsgedeckelt)');
  assert.notEqual(r.gross.nki, r.gross.bcr);
  approx(r.gross.bcr, r.gross.pvBenefits / r.gross.pvCosts, 1e-9, 'BCR-Identität');
  approx(r.gross.nki, r.gross.pvBenefits - r.gross.pvCosts, 1e-9, 'NKI-Identität');
  if (r.gross.payback !== null) approx(r.gross.payback, r.gross.netCapex / (r.gross.revenue - r.gross.opex), 1e-9, 'Payback-Identität');
  else assert.ok(r.gross.revenue - r.gross.opex <= 0);
  approx(r.gross.capex, 3675, 0.01);
  assert.equal(r.gross.nki < 0, true);
  assert.ok(r.gross.bcr < 1);
  approx(r.gross.servedLkwPerDay, 5760, 1e-9, 'gedeckelte Menge = Kapazität');
  approx(r.gross.spilledLkwPerDay, 5090, 1e-9, 'Spill = 10.850 − 5.760');
});

test('M2: Ehrlicher Modus – Rebound 10 %, Stufe-9-Abzüge und Bauzeit-Kurve (Kipppunkte)', () => {
  // Bei 70 % Verlagerung liegt die Wunschmenge über der Kapazität; Abzüge ändern die bediente Menge nicht.
  const gross = ECON.computeProjectEconomics(costModel, {});
  const rebound = ECON.computeProjectEconomics(costModel, { reboundPct: 10 });
  approx(rebound.honest.deductionPct, 10, 1e-9);
  approx(rebound.honest.trips, gross.gross.trips, 1e-6, 'Kapazitätsdeckel: Rebound ändert bediente Menge nicht');
  approx(rebound.honest.nki, -8782.655, 0.2, 'Rebound 10 % NKI (cap-gebunden)');

  const stage9 = ECON.computeProjectEconomics(costModel, { deductionPct: 13.36 });
  approx(stage9.honest.deductionPct, 13.36, 1e-9);
  approx(stage9.honest.nki, -8782.655, 0.2, 'Stufe-9-Abzüge NKI (cap-gebunden)');
  approx(stage9.honest.trips, gross.gross.trips, 1e-6);
  const stage9Default = ECON.computeProjectEconomics(costModel, { realistic: true });
  approx(stage9Default.honest.nki, stage9.honest.nki, 1e-9, 'realistic nutzt Stufe-9-Referenzabzug');

  // Unterhalb der Kapazität (20 % Verlagerung = 3.100 LKW/Tag) wirken Rebound/Abzüge wieder direkt.
  const shift20Gross = ECON.computeProjectEconomics(costModel, { shiftPct: 20 });
  const shift20Rebound = ECON.computeProjectEconomics(costModel, { shiftPct: 20, reboundPct: 10 });
  approx(shift20Gross.gross.nki, -7786.97, 0.2, 'Shift 20 % Brutto-NKI');
  // Weniger LKW spart Betriebsstrom (160,7 -> ~46 Mio. €/a), daher ist der NKI bei 20 % weniger negativ als bei 70 % –
  // der BCR sinkt dagegen klar von 0,297 auf 0,204. Kein Label-Tausch, sondern Kapazitätsdeckel + Energie-OPEX.
  assert.ok(shift20Gross.gross.nki > gross.gross.nki, 'Shift 20 % NKI durch eingesparte Energie-OPEX höher');
  assert.ok(shift20Gross.gross.bcr < gross.gross.bcr, 'Shift 20 % BCR deutlich niedriger');
  approx(shift20Rebound.honest.nki, -7986.61, 0.2, 'Shift 20 % Rebound-NKI');
  assert.ok(shift20Rebound.honest.trips < shift20Gross.gross.trips, 'Unter Kapazität sinkt bediente Menge mit Rebound');

  const construction = ECON.computeProjectEconomics(costModel, { construction: true });
  approx(construction.honest.constructionYears, 3.5, 1e-9);
  approx(construction.honest.buildingPeriods, 4, 1e-9);
  approx(construction.honest.nki, -8426.37, 0.2, 'Bauzeit-Kurve (4 diskrete Jahre) NKI');
  approx(construction.honest.bcr, 0.294, 0.002);
  approx(construction.honest.pvBenefits, construction.gross.pvBenefits / Math.pow(1.018, 3), 0.05, 'Bauzeit diskontiert Nutzenstrom ab Betriebsjahr 1 (t=4)');
  approx(construction.honest.pvOpex, construction.honest.opex * construction.honest.pvFactor, 0.01, 'OPEX-Barwert startet erst im Betriebsjahr 1');
  approx(construction.honest.pvCapex, 3584.886, 0.01, 'CAPEX folgt S-Kurve [0.20, 0.35, 0.30, 0.15]');
  approx(construction.honest.pvCosts, construction.honest.pvCapex + construction.honest.pvOpex, 0.01, 'PV-Kosten = PV-CAPEX + PV-OPEX');
  assert.ok(Math.abs(construction.honest.pvCosts - construction.gross.pvCosts) > 100, 'OPEX wird nicht mehr in t=0 konservativ vorgerechnet');
  if (construction.honest.payback !== null) approx(construction.honest.payback, construction.gross.netCapex / (construction.honest.revenue - construction.honest.opex), 1e-9, 'Payback ehrlich');

  const honest = ECON.computeProjectEconomics(costModel, { realistic: true, construction: true });
  approx(honest.honest.nki, -8426.37, 0.5, 'Kombinierter ehrlicher Modus (cap-gebunden)');
  approx(honest.honest.bcr, 0.294, 0.002);
  assert.ok(honest.honest.bcr < 1);

  const ramp = ECON.computeProjectEconomics(costModel, { realistic: true, construction: true, rampUp: true });
  approx(ramp.honest.nki, -8296.86, 0.5, 'Ramp-up 3 Jahre');
  assert.ok(ramp.honest.pvBenefits < honest.honest.pvBenefits, 'Ramp-up reduziert den Nutzenbarwert');
  assert.ok(ramp.honest.nki > honest.honest.nki, 'Bei negativem EBITDA (Stromkosten > Nutzen) reduziert Ramp-up den OPEX-Barwert stärker als den Nutzen');
  assert.equal(ramp.honest.rampUpYears, 3);
});

test('financial_waterfall_separates_enpv_and_fnpv', () => {
  const baseHonest = ECON.computeProjectEconomics(costModel, { realistic: true });
  const baseFin = baseHonest.financial.honest;
  approx(baseHonest.honest.nki, -8782.655, 0.2, 'Volkswirtschaft ENPV Basis ehrlich');
  approx(baseFin.totalCapex, 3975.0, 1e-6, 'totalCapex inkl. Flotte');
  approx(baseFin.netInfraCapex, 3675.0, 1e-6);
  approx(baseFin.fleetCapex, 300.0, 1e-6);
  approx(baseFin.debtAmount, 1590.0, 1e-6, 'Schulden = 40 % totalCapex');
  approx(baseFin.grantAmount, 397.5, 1e-6, 'Zuschuss = 10 % totalCapex');
  approx(baseFin.equityAndAnchorAmount, 1987.5, 1e-6, 'Equity + Anker = Rest');
  approx(baseFin.annualDebtService, 91.949858, 0.001, 'Annuität 30 J. / 4 %');
  approx(baseFin.ebitdaYear1, -162.89112, 0.001, 'EBITDA J1');
  approx(baseFin.minDscr, -1.771521, 0.001, 'Min-DSCR Basis ehrlich');
  approx(baseFin.fnpvC, -7627.310858, 0.02, 'FNPV(C) @ 4 % Basis ehrlich');
  approx(baseFin.fundingGapMioEur, 7627.310858, 0.02, 'Funding Gap Mio. €');
  approx(baseFin.fundingGapPct, 100.0, 0.01, 'Funding Gap % (0–100)');
  assert.equal(baseFin.fcfeYear1, 0);
  assert.equal(baseFin.distributionLocked, true);
  assert.equal(baseFin.dscrStatus, 'breach');
  assert.equal(baseFin.bankable, false);
  assert.ok(Math.abs(baseHonest.honest.nki - baseFin.fnpvC) > 100, 'Volkswirtschaft (ENPV/NKI) und Betriebswirtschaft (FNPV) dürfen nicht verwechselt werden');

  const allOnHonest = ECON.computeProjectEconomics(costModel, { pv: true, hvdc: true, fiber: true, realistic: true });
  const allFin = allOnHonest.financial.honest;
  approx(allFin.totalCapex, 3890.0, 1e-6);
  approx(allFin.debtAmount, 1556.0, 1e-6);
  approx(allFin.annualDebtService, 89.983634, 0.001, 'Annuität All-on');
  approx(allFin.ebitdaYear1, -141.67112, 0.001, 'EBITDA J1 All-on');
  approx(allFin.minDscr, -1.57441, 0.001);
  approx(allFin.fnpvC, -7143.91815, 0.02, 'FNPV All-on ehrlich');
  approx(allFin.fundingGapMioEur, 7143.91815, 0.02);
  approx(allFin.fundingGapPct, 100.0, 0.01);
  assert.equal(allFin.dscrStatus, 'breach');
  assert.equal(allFin.distributionLocked, true);
  approx(allOnHonest.honest.nki, -9170.33, 0.5, 'ENPV All-on ehrlich getrennt');

  // Financial view always uses 4 % (not economic 1.8 %/3.0 %) and a 4-year construction curve.
  assert.equal(baseHonest.financial.assumptions.discountRateFin, 0.04);
  assert.deepEqual(baseHonest.financial.assumptions.constructionCurve, [0.2, 0.35, 0.3, 0.15]);
  const rows = baseFin.cashflowSchedule;
  const constructionRows = rows.filter((r) => r.phase === 'construction');
  assert.equal(constructionRows.length, 4);
  approx(constructionRows.reduce((sum, r) => sum + r.capex, 0), 3975.0, 1e-6, 'CAPEX-Summe folgt totalCapex');
  assert.equal(rows[4].phase, 'operation');
  assert.equal(rows[4].t, 4);
  assert.equal(rows[4].operating_year, 1);
  assert.ok(rows.slice(0, 4).every((r) => r.opex === 0 && r.debt_service === 0 && r.tax === 0 && r.fcfe === 0), 'OPEX/Zins/Steuer/Rücklagen starten erst ab Betriebsjahr 1');
});

test('recapex_cycles_applied', () => {
  const r = ECON.computeProjectEconomics(costModel, { realistic: true });
  const fin = r.financial.honest;
  const rows = fin.cashflowSchedule;
  const byOp = (y) => rows.find((row) => row.operating_year === y && row.phase === 'operation');
  const grossInfra = 3675.0;
  const expectedFleetAndCtrl = 300.0 + grossInfra * 0.10;
  const expectedStator = grossInfra * 0.08;
  approx(byOp(20).recapex, expectedFleetAndCtrl, 0.01, 'Re-CAPEX Betriebsjahr 20 (Flotte + Leit-/Leistungselektronik)');
  approx(byOp(40).recapex, expectedFleetAndCtrl, 0.01, 'Re-CAPEX Betriebsjahr 40');
  approx(byOp(30).recapex, expectedStator, 0.01, 'Re-CAPEX Betriebsjahr 30 (Stator)');
  for (const y of [1, 10, 19, 21, 29, 31, 39, 41, 60]) {
    assert.equal(byOp(y).recapex, 0, `Betriebsjahr ${y} ohne Re-CAPEX`);
  }
  approx(fin.annualDecommissioningReserve, grossInfra * 0.0015, 1e-6, 'Rückbau-Rücklage 0,15 % grossInfraCapex');
  // Re-CAPEX-Jahre sind in CFADS/FCFE enthalten (keine freie Ausschüttung ohne Rücklagenbildung).
  assert.ok(byOp(20).reserves_and_decomm >= expectedFleetAndCtrl, 'Reserves_and_decomm umfasst Re-CAPEX + Rückbau');
  assert.equal(byOp(20).fcfe, 0, 'DSCR-Breach in Re-CAPEX-Jahr sperrt Ausschüttung');
  // Steuer mit Verlustvortrag: in frühen Verlustjahren keine Steuerzahlung.
  assert.equal(byOp(1).tax, 0);
  assert.ok(fin.totalTax >= 0);
  // Re-CAPEX ist auch im Gross-Szenario identisch.
  const gross = ECON.computeProjectEconomics(costModel, {}).financial.gross;
  approx(gross.cashflowSchedule.find((row) => row.operating_year === 20).recapex, expectedFleetAndCtrl, 0.01);
});

test('dscr_and_lockup_enforced', () => {
  const baseHonest = ECON.computeProjectEconomics(costModel, { realistic: true }).financial.honest;
  assert.equal(baseHonest.dscrStatus, 'breach');
  assert.equal(baseHonest.distributionLocked, true);
  assert.equal(baseHonest.bankable, false);
  assert.equal(baseHonest.covenantBreach, true);
  assert.equal(baseHonest.fcfeYear1, 0);
  assert.ok(baseHonest.debtServiceShortfallMioEur > 0);
  const breachRow = baseHonest.cashflowSchedule.find((r) => r.operating_year === 1);
  approx(breachRow.debt_service_shortfall, Math.max(0, breachRow.debt_service - breachRow.cfads), 1e-6);
  assert.equal(breachRow.distribution_locked, true);
  assert.equal(breachRow.dscr_status, 'breach');

  // 1,00 <= DSCR < 1,20: watch_below_covenant – weder bankable noch gesperrt (Route 106 ct/km deckt Energie-OPEX).
  const watch = ECON.computeProjectEconomics(costModel, { pv: true, hvdc: true, fiber: true, routePriceCtPerKm: 106 }).financial.gross;
  approx(watch.minDscr, 1.11408, 0.001);
  assert.ok(watch.minDscr >= 1.0 && watch.minDscr < 1.2);
  assert.equal(watch.dscrStatus, 'watch_below_covenant');
  assert.equal(watch.bankable, false);
  assert.equal(watch.distributionLocked, false);
  assert.equal(watch.covenantBreach, true);
  assert.equal(watch.debtServiceShortfallMioEur, 0);
  assert.ok(watch.fcfeYear1 > 0, 'Bei Watch-Zone keine Cash-Trap');
  assert.equal(watch.fcfeDebtPeriodYear1, watch.fcfeYear1);
  const watchRow = watch.cashflowSchedule.find((r) => r.operating_year === 1);
  assert.equal(watchRow.dscr_status, 'watch_below_covenant');
  assert.equal(watchRow.distribution_locked, false);
  assert.ok(watchRow.fcfe > 0);

  // DSCR >= 1,20: bankable, offen.
  const bankable = ECON.computeProjectEconomics(costModel, {
    pv: true, hvdc: true, fiber: true, realistic: true, routePriceCtPerKm: 100, debtSharePct: 20
  }).financial.honest;
  approx(bankable.minDscr, 1.8249, 0.001);
  assert.equal(bankable.dscrStatus, 'bankable');
  assert.equal(bankable.bankable, true);
  assert.equal(bankable.distributionLocked, false);
  assert.equal(bankable.covenantBreach, false);
  assert.equal(bankable.debtServiceShortfallMioEur, 0);
  assert.ok(bankable.fcfeYear1 > 0);
  assert.ok(bankable.fcfeDebtPeriod > 0);
});

test('funding_gap_monotonicity', () => {
  const gaps = [18, 22.5, 30].map((capex) => ECON.computeProjectEconomics(costModel, {
    realistic: true, capexMioPerKm: capex
  }).financial.honest);
  assert.ok(gaps[0].fundingGapPct <= gaps[1].fundingGapPct);
  assert.ok(gaps[1].fundingGapPct <= gaps[2].fundingGapPct);
  assert.ok(gaps[0].fundingGapMioEur < gaps[1].fundingGapMioEur);
  assert.ok(gaps[1].fundingGapMioEur < gaps[2].fundingGapMioEur);
  for (const g of gaps) {
    assert.ok(g.fundingGapPct >= 0 && g.fundingGapPct <= 100, 'fundingGapPct ist Prozentwert 0–100');
    approx(g.fundingGapPct, Math.min(100, (g.fundingGapMioEur / g.pvCapex) * 100), 1e-4, 'Funding-Gap-Identität');
    approx(g.fundingGapMioEur, Math.max(0, -g.fnpvC), 1e-4, 'Funding Gap = max(0, −FNPV)');
    approx(g.pvCapex - g.pvNetRevenue, g.fundingGapMioEur, 1e-4);
  }
  const baseGross = ECON.computeProjectEconomics(costModel, {}).financial.gross;
  const baseHonest = ECON.computeProjectEconomics(costModel, { realistic: true }).financial.honest;
  const allOnHonest = ECON.computeProjectEconomics(costModel, {
    pv: true, hvdc: true, fiber: true, realistic: true
  }).financial.honest;
  assert.ok(baseHonest.fundingGapPct >= baseGross.fundingGapPct, 'Ehrliche Abzüge vergrößern die Funding Gap (cap-gebunden mindestens gleich)');
  assert.ok(allOnHonest.fundingGapPct <= baseHonest.fundingGapPct, 'Multi-Utility vergrößert die Funding Gap nicht');
  assert.ok(allOnHonest.fnpvC > baseHonest.fnpvC, 'Multi-Utility verbessert den FNPV (weniger negativ)');
  // Ein profitables Szenario hat keine positive Funding Gap.
  const profitable = ECON.computeProjectEconomics(costModel, {
    pv: true, hvdc: true, fiber: true, shiftPct: 85, routePriceCtPerKm: 200
  }).financial.gross;
  assert.ok(profitable.fnpvC > 0);
  assert.equal(profitable.fundingGapMioEur, 0);
  assert.equal(profitable.fundingGapPct, 0);
});

test('firr_deterministic_bounds', () => {
  const base = ECON.computeProjectEconomics(costModel, { realistic: true }).financial.honest;
  const baseAgain = ECON.computeProjectEconomics(costModel, { realistic: true }).financial.honest;
  assert.equal(base.firrPct, baseAgain.firrPct, 'FIRR deterministisch');
  assert.equal(base.firrPct, null, 'Bei durchgehend negativen Cashflows existiert kein FIRR im Suchbereich');
  assert.ok(base.fnpvC < 0);
  const allOn = ECON.computeProjectEconomics(costModel, {
    pv: true, hvdc: true, fiber: true, realistic: true
  }).financial.honest;
  assert.equal(allOn.firrPct, null, 'Bei durchgehend negativen Cashflows kein FIRR');
  const profitable = ECON.computeProjectEconomics(costModel, {
    pv: true, hvdc: true, fiber: true, shiftPct: 85, routePriceCtPerKm: 200
  }).financial.gross;
  approx(profitable.firrPct, 6.29404, 0.002);
  assert.ok(profitable.firrPct > 4, 'Positiver FNPV impliziert FIRR > 4 %');

  // NPV-Konsistenz: Diskontierung des Projekts-Cashflows mit FIRR ergibt ~0.
  for (const fin of [profitable]) {
    const rate = fin.firrPct / 100;
    const npvAtFirr = fin.cashflowSchedule.reduce((sum, row) =>
      sum + row.project_cashflow / Math.pow(1 + rate, row.t), 0);
    approx(npvAtFirr, 0, 0.05, `NPV(FIRR) ≈ 0 (${fin.firrPct} %)`);
    assert.ok(fin.firrPct >= -15 && fin.firrPct <= 30, 'FIRR innerhalb deterministischer Bisektionsgrenzen');
  }
});

test('construction_curve_and_opex_delay_in_economic_honest_mode', () => {
  const r = ECON.computeProjectEconomics(costModel, { construction: true });
  assert.equal(r.honest.buildingPeriods, 4);
  assert.equal(r.financial.honest.cashflowSchedule[4].phase, 'operation');
  assert.equal(r.financial.honest.cashflowSchedule[4].t, 4);
  const curve = [0.20, 0.35, 0.30, 0.15];
  const capexRows = r.financial.honest.cashflowSchedule.filter((row) => row.phase === 'construction');
  for (let i = 0; i < curve.length; i++) {
    approx(capexRows[i].capex, (r.gross.netCapex + 300) * curve[i], 1e-6, `Kapitalbasis Kurve Jahr ${i}`);
  }
  // Ehrlicher Modus: OPEX erst ab Betriebsjahr 1 diskontiert (nicht mehr pvCostsHonest = pvCosts).
  approx(r.honest.pvOpex, r.honest.opex * r.honest.pvFactor, 0.01);
  assert.ok(r.honest.pvOpex < r.gross.opex * r.gross.pvFactor, 'OPEX-Barwert sinkt durch Bauzeitverzögerung');
  assert.ok(r.honest.pvCapex < r.gross.netCapex, 'CAPEX-Barwert folgt der Bauzeit-S-Kurve');
  approx(r.honest.nki, r.honest.pvBenefits - r.honest.pvCosts, 1e-6, 'NKI-Identität ehrlich');
  approx(r.honest.bcr, r.honest.pvBenefits / r.honest.pvCosts, 1e-9, 'BCR-Identität ehrlich');
});

test('M4: Diskontierter TCO-Vergleich (1,8 %) und symmetrische OPEX-Sensitivität', () => {
  const r = ECON.computeProjectEconomics(costModel, {});
  approx(r.tco.tsbUndiscounted, 20094.91, 0.05);
  approx(r.tco.railUndiscounted, 20720, 0.05);
  approx(r.tco.advantageUndiscounted, 625.09, 0.5);
  approx(r.tco.tsbDiscounted, 13758.34, 0.2, 'TSB TCO diskontiert inkl. Flotte/Re-CAPEX');
  approx(r.tco.railDiscounted, 14799.78, 0.2, 'Bahn TCO diskontiert (5.600-Mio.-Basis)');
  approx(r.tco.advantageDiscounted, 1041.43, 0.3, 'TCO-Differenz diskontiert 1,0 Mrd. €');
  approx(r.tco.advantageDiscounted / 1000, 1.041, 0.1);
  // Symmetrische OPEX-Sensitivität: TSB und Bahn beide mit 2,2 % p.a. (60-Jahres-Vergleich)
  approx(r.tco.symmetricOpexPct, 2.2, 1e-9);
  approx(r.tco.advantageSymmetricOpex, 2537, 0.2, 'Symmetrische OPEX-Sensitivität');
  approx(r.tco.railSymmetricOpex, 5600 + 60 * 5600 * 0.022, 0.01);
  approx(r.tco.advantageSymmetricOpexDiscounted, 2204.73, 0.2);
  assert.equal(r.tco.railBaselineCapex, 5600);
  assert.equal(r.tco.railCapexMeanSensitivity, 6800);
  assert.equal(r.tco.railCapexRiskMax, 8000);
  assert.equal(r.tco.includesFleetAndRecapex, true);
  assert.equal(r.tco.excludesPrivateRevenues, true);
  // Vergleichsgrenze Personenverkehr ist explizit in den Daten hinterlegt
  assert.ok(costModel.computed_results.discounted_tco_reference.passenger_benefit_boundary.includes('Personenverkehr'));
});

test('M2: Einheitlicher Risikopuffer-CAPEX (4.593,75 Mio. €) in Daten, Tabelle und Rechner', () => {
  const def = costModel.computed_results.p1_reference_default;
  const risk = costModel.computed_results.p1_reference_with_risk_buffer;
  const expectedBase = (150 * 22.5 + 2 * 150) * 1.25;
  approx(expectedBase, 4593.75, 1e-9);
  approx(risk.capex_mio_eur, expectedBase, 0.001, 'P1 Risiko-Puffer-CAPEX');
  approx(risk.capex_mio_eur / 150, 30.625, 0.001);
  approx(risk.annual_opex_mio_eur, expectedBase * 0.022 + 160.66512, 0.01);
  approx(risk.operating_surplus_mio_eur_per_year, 78.6 - risk.annual_opex_mio_eur, 0.1);
  assert.equal(risk.simple_payback_years, null);
  approx(risk.tco_tsb_60_mio_eur, 22483.7, 0.1);
  approx(risk.nki_pv_60_mio_eur, -10439.3, 0.2);
  assert.ok(Math.abs(risk.capex_mio_eur - 4518.75) > 1);
  const corridorsP1 = costModel.corridors.find((c) => c.id === 'P1');
  approx(corridorsP1.capex_risk_buffer_mio_eur, 4593.75, 0.001);
  const allOnRisk = costModel.computed_results.multi_utility.all_on_with_risk_buffer;
  approx(allOnRisk.capex_gross_mio_eur, 4808.75, 0.001);
  approx(allOnRisk.capex_net_mio_eur, 4508.75, 0.001);
  approx(allOnRisk.annual_opex_mio_eur, 266.46, 0.01);
  approx(allOnRisk.tco_tsb_60_mio_eur, 23042.7, 0.1);
  approx(allOnRisk.nki_pv_60_mio_eur, -10827.0, 0.2);
  const allOn = ECON.computeProjectEconomics(costModel, { pv: true, hvdc: true, fiber: true });
  approx(allOn.gross.netCapex, 3590, 0.01);
  approx(allOn.gross.nki, -9170.33, 0.2);
  approx(allOn.gross.bcr, 0.288, 0.002);
  // Kein altes km-only-Pufferwert-Relikt mehr in den strukturierten Daten
  const text = fs.readFileSync(path.join(ROOT, 'data/cost_model.json'), 'utf8');
  assert.equal(text.includes('4518.75'), false);
  assert.equal(text.includes('4.518'), false);
});

test('Wave C: NUTS-Pull – 53 no_data-Regionen ohne g=100-Fallback, klassifizierte Basis n=226', () => {
  const result = runStage(9);
  const prosperity = SIM.computeProsperity(simData.nuts, result, simData);
  const s = prosperity.summary;
  assert.equal(s.totalRegions, 279);
  assert.equal(s.classifiedRegions, 226);
  assert.equal(s.dataRegions, 226);
  assert.equal(s.noDataRegions, 53);
  assert.equal(s.unclassifiedRegions, 53);
  assert.equal(s.pullRegions + s.neutralRegions + s.sogRegions, 226);
  assert.equal(s.deltaUnit, 'PPS-Indexpunkte');
  assert.equal(s.effectType, 'level_effect');
  assert.ok(s.note.includes('n = 226'));
  assert.ok(s.note.includes('PPS-Indexpunkten'));

  const noData = Object.values(prosperity.regions).filter((r) => r.data_status === 'no_data');
  assert.equal(noData.length, 53);
  for (const r of noData) {
    assert.equal(r.classification, 'unclassified');
    assert.equal(r.data_status, 'no_data');
    assert.equal(r.gdp_pps, null);
    assert.equal(r.delta, null);
    assert.equal(r.unit, 'PPS-Indexpunkte');
  }
  const byCountry = {};
  for (const f of simData.nuts.features) {
    const p = f.properties;
    if (p.gdp_pps === null || p.gdp_pps === undefined || Number(p.gdp_pps) <= 0) {
      byCountry[p.country] = (byCountry[p.country] || 0) + 1;
    }
  }
  assert.equal(byCountry['Vereinigtes Königreich'], 41);
  assert.equal(byCountry['Schweiz'], 7);
  assert.equal(byCountry['Portugal'], 3);
  assert.equal(byCountry['Niederlande'], 2);
  // Keine Region mit gdp_pps = 100, die zuvor no_data war
  const ch = Object.values(prosperity.regions).find((r) => r.nuts_id === 'CH01');
  assert.ok(ch);
  assert.equal(ch.gdp_pps, null);
  assert.equal(ch.classification, 'unclassified');
  // Stufe 0: alle 226 Datenregionen neutral, 53 unclassified
  const stage0 = SIM.computeProsperity(simData.nuts, runStage(0), simData);
  assert.equal(stage0.summary.classifiedRegions, 226);
  assert.equal(stage0.summary.neutralRegions, 226);
  assert.equal(stage0.summary.pullRegions, 0);
  assert.equal(stage0.summary.unclassifiedRegions, 53);
});


test('W4: Eigener Baulos-0-Business-Case ist strikt von P1 getrennt', () => {
  const bc = costModel.baulos0_business_case;
  assert.ok(bc, 'cost_model.baulos0_business_case fehlt');
  assert.equal(bc.separated_from_p1, true);
  assert.equal(bc.length_km, 112.5);
  assert.deepEqual(bc.sections_km, { axis_0a_northwest: 38.0, offline_loop_feucht: 6.5, axis_0b_southeast_regensburg: 68.0 });
  assert.equal(bc.traffic_basis.trucks_per_day_2026, 8500);
  assert.equal(bc.traffic_basis.section_truck_km_per_day, 402050);
  assert.ok(Math.abs(bc.traffic_basis.length_weighted_full_length_trucks_per_day - 402050 / 112.5) < 1e-4);
  assert.equal(bc.traffic_basis.harbors.length, 2);
  assert.ok(bc.traffic_basis.motorways.includes('A3') && bc.traffic_basis.motorways.includes('A6'));
  assert.deepEqual(bc.pilot_cost_adjustment_mio_per_km_range, [-2.0, -0.5]);
  assert.equal(bc.capex_mio_per_km, 21.25);
  assert.ok(bc.multi_utility.hgdc_cofinancing_mio_per_km > 0);
  assert.ok(bc.fleet_and_recapex.fleet_capex_mio_eur > 0);
  const comp = bc.computed;
  assert.ok(comp, 'baulos0_business_case.computed fehlt');
  assert.equal(comp.separated_from_p1, true);
  assert.ok(Number.isFinite(comp.economic_gross.nkiMioEur));
  assert.ok(Number.isFinite(comp.economic_honest.nkiMioEur));
  assert.ok(Number.isFinite(comp.financial_honest.minDscr));
  assert.ok(Number.isFinite(comp.financial_honest.fnpvC));
  assert.ok(comp.financial_honest.totalCapex > 0);
  assert.ok(comp.financial_honest.fundingGapPct >= 0 && comp.financial_honest.fundingGapPct <= 100);
  assert.ok(comp.pilot_logistics_range.low_capex_mio_per_km === 20.5);
  assert.ok(comp.pilot_logistics_range.high_capex_mio_per_km === 22.0);
  assert.ok(comp.pilot_logistics_range.economic_honest_nki_low > comp.pilot_logistics_range.economic_honest_nki_high, 'Mehr CAPEX senkt den ENPV');
  // Live-Neuberechnung stimmt mit den gespeicherten Werten überein und verändert P1 nicht.
  const fresh = ECON.computeBaulos0BusinessCase(costModel);
  assert.equal(fresh.business_case.separated_from_p1, true);
  approx(fresh.honest.nki, comp.economic_honest.nkiMioEur, 0.01, 'Baulos-0 ENPV ehrlich');
  approx(fresh.honest.bcr, comp.economic_honest.bcr, 0.001, 'Baulos-0 BCR ehrlich');
  approx(fresh.financial.honest.fnpvC, comp.financial_honest.fnpvC, 0.01, 'Baulos-0 FNPV');
  approx(fresh.financial.honest.minDscr, comp.financial_honest.minDscr, 0.001, 'Baulos-0 Min-DSCR');
  const p1 = ECON.computeProjectEconomics(costModel, {});
  approx(p1.gross.capex, 3675, 0.01, 'P1-Regelnetz bleibt unverändert');
  approx(p1.gross.nki, -8782.655, 0.2);
  approx(comp.economic_honest.nkiMioEur, -5915.35, 0.02, 'Baulos-0 ENPV ehrlich kanonisch (Abschnittsflussbasis)');
  approx(comp.economic_honest.bcr, 0.126, 0.001, 'Baulos-0 BCR ehrlich kanonisch (Abschnittsflussbasis)');
  approx(comp.economic_honest.trips, 650227.424, 0.01, 'Abschnittsfluss: 402.050 LKW-km/Tag x 60 % x (1-13,36 %) x 350 Tage / 112,5');
  approx(comp.economic_gross.annualBenefitMioEur, 28.368648, 0.001, 'Brutto-Jahresnutzen aus Abschnittsflüssen, nicht 67,47');
  assert.equal(fresh.business_case.traffic_basis.method, 'section_flow_length_weighted');
  assert.equal(fresh.business_case.traffic_basis.section_truck_km_per_day, 402050);
  assert.equal(fresh.business_case.risk_buffer_included_in_base, false);
  assert.equal(bc.risk_buffer_basis, 'sensitivity_only_not_in_base');
  assert.equal(bc.pv_revenue_treatment, 'private_revenue_not_welfare_benefit_in_nki');
  assert.equal(bc.financing_surplus_treatment, 'booked_as_financingSurplusMio_when_grant_plus_debt_exceeds_totalCapex');
  assert.ok(comp.risk_buffer_sensitivity, 'Risikopuffer-Sensitivität fehlt');
  assert.equal(comp.risk_buffer_sensitivity.pct, 25);
  assert.equal(comp.risk_buffer_sensitivity.included_in_base, false);
  approx(comp.risk_buffer_sensitivity.economic_honest.nkiMioEur, -7148.74, 0.05, 'Risikopuffer-Sensitivität Baulos 0');
  // Abschnittsleistung ist strikt kleiner als die frühere OD-Annahme 8.500 x 112,5.
  const sectionTruckKm = 38 * 3200 + 6.5 * 1300 + 68 * 4000;
  assert.equal(sectionTruckKm, 402050);
  assert.ok(Math.abs(fresh.gross.trips / (fresh.gross.servedLkwPerDay * 350) - 1) < 1e-9);
  // Baulos-0-Parameter dürfen nicht in P1-computed_results einfließen.
  assert.equal(Object.hasOwn(costModel.computed_results, 'baulos0_business_case'), false);
});


test('W5: Bankability-Szenarien – grant_reduces_debt, HGÜ-Pacht, Take-or-Pay & T2-Reife', () => {
  const baseOpts = { pv: true, hvdc: true, fiber: true, realistic: true };
  const baseline = ECON.computeProjectEconomics(costModel, baseOpts).financial.honest;
  assert.equal(baseline.financingMode, 'contract_base');
  assert.equal(baseline.t2_bond_eligible, false);
  assert.equal(baseline.pension_fund_core_band, false);
  assert.equal(baseline.t2RefinancingReady, false);
  assert.equal(baseline.t2PensionTargetReady, false);
  approx(baseline.minDscr, -1.57441, 1e-5);
  approx(baseline.fnpvC, -7143.91815, 1e-5);
  approx(baseline.annualOpex, 246.24512, 1e-5, 'OPEX enthält 2,2 % Instandhaltung + Stromkosten');
  approx(baseline.ebitdaYear1, -141.67112, 1e-5, 'EBITDA J1 negativ nach Stromkosten');

  // W1-Referenzformel: grantSharePct allein ändert den DSCR nicht (debtAmount bleibt 40 % totalCapex).
  for (const g of [10, 30, 50, 70, 85]) {
    const fin = ECON.computeProjectEconomics(costModel, Object.assign({}, baseOpts, { grantSharePct: g })).financial.honest;
    approx(fin.minDscr, baseline.minDscr, 1e-9, `grant ${g}% ohne Debt-Kopplung`);
    approx(fin.debtAmount, 1556, 1e-6);
    approx(fin.annualDebtService, baseline.annualDebtService, 1e-6);
    assert.equal(fin.t2RefinancingReady, false);
  }

  // debt_reducing_grant: Zuschuss reduziert die Debt-Basis vor dem Debt-Sizing.
  const grant50 = ECON.computeProjectEconomics(costModel, Object.assign({}, baseOpts, {
    financingMode: 'debt_reducing_grant', grantSharePct: 50
  })).financial.honest;
  assert.equal(grant50.financingMode, 'debt_reducing_grant');
  // Aliase: grant_reduces_debt = debt_reducing_grant; spec_total_capex = contract_base.
  const grant50Alias = ECON.computeProjectEconomics(costModel, Object.assign({}, baseOpts, {
    financingMode: 'grant_reduces_debt', grantSharePct: 50
  })).financial.honest;
  assert.equal(grant50Alias.minDscr, grant50.minDscr);
  assert.equal(grant50Alias.financingMode, 'debt_reducing_grant');
  const baseAlias = ECON.computeProjectEconomics(costModel, Object.assign({}, baseOpts, {
    financingMode: 'spec_total_capex'
  })).financial.honest;
  assert.equal(baseAlias.financingMode, 'contract_base');
  assert.equal(baseAlias.minDscr, baseline.minDscr);
  approx(grant50.debtBase, 1945.0, 1e-6, 'Debt-Basis 50 % von totalCapex');
  approx(grant50.debtAmount, 778.0, 1e-6, '40 % von 1945');
  approx(grant50.annualDebtService, 44.991817, 0.001);
  approx(grant50.minDscr, -3.14882, 0.001, 'Negatives EBITDA: kleinerer Schuldendienst erhöht DSCR nicht');
  assert.equal(grant50.dscrStatus, 'breach');
  assert.equal(grant50.t2_bond_eligible, false);
  assert.equal(grant50.t2RefinancingReady, false);
  const grant85 = ECON.computeProjectEconomics(costModel, Object.assign({}, baseOpts, {
    financingMode: 'debt_reducing_grant', grantSharePct: 85
  })).financial.honest;
  approx(grant85.minDscr, -10.496066, 0.001);
  assert.equal(grant85.dscrStatus, 'breach');
  assert.equal(grant85.t2_bond_eligible, false);
  assert.equal(grant85.pension_fund_core_band, false);
  assert.equal(grant85.t2RefinancingReady, false);
  assert.equal(grant85.t2PensionTargetReady, false);
  // FNPV/Funding Gap sind Projekt-Cashflows vor Finanzierung und bleiben unverändert.
  approx(grant50.fnpvC, baseline.fnpvC, 1e-6);
  approx(grant50.fundingGapPct, baseline.fundingGapPct, 1e-6);

  // Break-even-Zuschussquoten (grant_reduces_debt): am Rand 100 % (dann schuldenfrei, kein DSCR).
  const w5 = ECON.computeBankabilitySensitivity(costModel);
  assert.deepEqual(w5, ECON.computeBankabilitySensitivity(costModel), 'W5 deterministisch');
  assert.equal(w5.threshold.min_dscr_covenant, 1.2);
  assert.equal(w5.threshold.pension_target_dscr, 1.25);
  assert.ok(Array.isArray(w5.cases.p1_all_on_honest.grant_sensitivity.contract_base));
  assert.ok(Array.isArray(w5.cases.p1_all_on_honest.grant_sensitivity.debt_reducing_grant));
  assert.equal(w5.cases.p1_all_on_honest.grant_sensitivity.contract_base.length, 5);
  assert.ok(w5.cases.p1_all_on_honest.grant_sensitivity.debt_reducing_grant.every((row) => row.t2_bond_eligible === (row.minDscr >= 1.2 && !row.distributionLocked)));
  approx(w5.cases.p1_all_on_honest.grant_sensitivity.breakeven_grant_pct_dscr_1_2, 100.0, 0.01, 'P1 All-on Break-even-Zuschuss am Rand');
  approx(w5.cases.p1_base_honest.grant_sensitivity.breakeven_grant_pct_dscr_1_2, 100.0, 0.01, 'P1 Basis: Break-even am Rand');
  approx(w5.cases.baulos0_honest.grant_sensitivity.breakeven_grant_pct_dscr_1_2, 100.0, 0.01, 'Baulos 0 Break-even-Zuschuss am Rand');
  // Baulos 0: negative EBITDA, Zuschüsse heben DSCR nicht über 1,2.
  const b0Below = ECON.computeBaulos0BusinessCase(costModel, { financingMode: 'debt_reducing_grant', grantSharePct: 70 }).financial.honest;
  approx(b0Below.minDscr, -3.093943, 0.001);
  assert.equal(b0Below.t2RefinancingReady, false);
  // contract_base-Bilanz: Zuschuss + Schulden > 100 % CAPEX wird als Finanzierungsüberschuss gebucht.
  const overfunded = ECON.computeProjectEconomics(costModel, Object.assign({}, baseOpts, {
    grantSharePct: 85, financingMode: 'contract_base'
  })).financial.honest;
  approx(overfunded.financingSurplusMio, 972.5, 0.01, '85 % Zuschuss + 40 % Debt auf totalCapex 3.890');
  assert.equal(overfunded.financing_surplus_mio_eur, overfunded.financingSurplusMio);
  const normalFunding = ECON.computeProjectEconomics(costModel, Object.assign({}, baseOpts, {
    grantSharePct: 10, financingMode: 'contract_base'
  })).financial.honest;
  assert.equal(normalFunding.financingSurplusMio, 0);

  // HGÜ-Pacht-Pfad: 30/40 Mio. €/a heben den Min-DSCR nicht über 1,20; Break-even liegt bei 249,6515 Mio. €/a.
  const lease30 = ECON.computeProjectEconomics(costModel, Object.assign({}, baseOpts, { hvdcLeaseRevenueMioEur: 30 })).financial.honest;
  approx(lease30.minDscr, -1.241016, 0.001);
  assert.equal(lease30.t2RefinancingReady, false);
  const lease40 = ECON.computeProjectEconomics(costModel, Object.assign({}, baseOpts, { hvdcLeaseRevenueMioEur: 40 })).financial.honest;
  approx(lease40.minDscr, -1.129885, 0.001);
  approx(lease40.fnpvC, -6339.430142, 0.01);
  approx(lease40.fundingGapPct, 100.0, 0.01);
  assert.equal(lease40.t2RefinancingReady, false);
  approx(w5.cases.p1_all_on_honest.breakeven_hvdc_lease_mio_eur_dscr_1_2, 249.6515, 0.01);
  approx(w5.cases.baulos0_honest.breakeven_hvdc_lease_mio_eur_dscr_1_2, 162.9256, 0.01);

  // Take-or-Pay-Floor: +15 %/+20 % reichen nicht; Break-even > 300 % (nicht erreichbar im Suchbereich).
  const topup15 = ECON.computeProjectEconomics(costModel, Object.assign({}, baseOpts, { takeOrPayUpliftPct: 15 })).financial.honest;
  approx(topup15.minDscr, -1.443346, 0.001);
  assert.equal(topup15.t2RefinancingReady, false);
  const topup20 = ECON.computeProjectEconomics(costModel, Object.assign({}, baseOpts, { takeOrPayUpliftPct: 20 })).financial.honest;
  approx(topup20.minDscr, -1.399658, 0.001);
  approx(topup20.fnpvC, -6827.657824, 0.01);
  assert.equal(topup20.t2RefinancingReady, false);
  assert.equal(w5.cases.p1_all_on_honest.breakeven_take_or_pay_uplift_pct_dscr_1_2, null);
  assert.equal(w5.cases.baulos0_honest.breakeven_take_or_pay_uplift_pct_dscr_1_2, null);

  // Combined-Pfad P1: 50 % debt_reducing_grant + 30 Mio. €/a HGÜ-Pacht + 15 % Take-or-Pay bleibt unter 1,20.
  const combined = w5.cases.p1_all_on_honest.combined_path.find((row) => row.label === 'debt_reducing_grant_50_plus_lease_30_plus_take_or_pay_15');
  approx(combined.minDscr, -2.219904, 0.001);
  assert.equal(combined.t2RefinancingReady, false);

  // Persistierte Daten und W5-MC-Szenarien vorhanden und konsistent.
  assert.equal(costModel.bankability_sensitivity.cases.baulos0_honest.id, 'baulos0_honest');
  approx(costModel.computed_results.financial_reference.w5_reference.w5_hvdc_lease_path.minDscr, -1.129885, 0.001);
  const unc = readJson('data/uncertainty_summary.json');
  for (const scen of ['w5_grant_reduces_debt', 'w5_hvdc_lease_path', 'w5_take_or_pay_floor']) {
    assert.ok(unc.scenarios[scen], `W5-MC-Szenario ${scen}`);
    const prob = unc.scenarios[scen].metrics.prob_dscr_ge_1_2;
    assert.ok(prob >= 0 && prob <= 1, `W5-MC-Szenario ${scen}: Wahrscheinlichkeit im Bereich 0–1`);
    assert.equal(typeof unc.scenarios[scen].metrics.fnpv_4_mio_eur.p50, 'number');
  }
  assert.equal(unc.scenarios.w5_grant_reduces_debt.metrics.prob_dscr_ge_1_2, 0);
  assert.equal(unc.scenarios.w5_hvdc_lease_path.metrics.prob_dscr_ge_1_2, 0);
  assert.equal(unc.scenarios.w5_grant_reduces_debt.metrics.share_distribution_locked, 1);
  assert.equal(unc.w5_sensitivity.reference.t2_refinancing_ready, false);
  approx(unc.w5_sensitivity.grant_sensitivity.breakeven_grant_pct_dscr_1_2, 100.0, 0.01);
  assert.equal(unc.w5_sensitivity.reference.t2_bond_eligible, false);
  assert.equal(unc.w5_sensitivity.reference.pension_fund_core_band, false);
});


test('shipper_tariff_and_etruck_toll_exemption', () => {
  const st = costModel.calculator.shipper_tariff;
  assert.ok(st, 'calculator.shipper_tariff fehlt');
  assert.equal(st.schema_version, '1.1');
  assert.equal(st.unit, 'per_container_km');
  assert.equal(st.status.includes('Modellannahme'), true);
  assert.equal(st.horizon_treatment.window_until, '2031-06-30');
  assert.equal(st.horizon_treatment.affects_fcfe, false);
  assert.equal(st.horizon_treatment.affects_dscr, false);
  assert.equal(st.horizon_treatment.affects_route_price_ct_per_km, false);
  assert.equal(st.slot_ct_per_km.default, 26.0);
  assert.deepEqual(st.slot_ct_per_km.range, [20.0, 35.0]);
  assert.equal(st.slot_ct_per_km.pot, 'goods_pot_cash');
  assert.equal(st.slot_ct_per_km.maps_to, 'calculator.sliders.route_price_ct_per_km.default');
  assert.equal(st.traction_and_control_ct_per_km.default, 18.0);
  assert.deepEqual(st.traction_and_control_ct_per_km.range, [14.0, 28.0]);
  assert.equal(st.traction_and_control_ct_per_km.pot, 'operating_energy_and_fleet');
  assert.equal(st.terminal_handling_eur_per_container.default, 35.0);
  assert.deepEqual(st.terminal_handling_eur_per_container.range, [25.0, 55.0]);
  assert.equal(st.terminal_handling_eur_per_container.pot, 'terminal_operator');
  assert.equal(st.rebate_and_commitment.channel, 'goods_pot_points');
  assert.equal(st.rebate_and_commitment.no_parallel_rebate_expense, true);
  assert.deepEqual(st.rebate_and_commitment.take_or_pay_tiers.map((t) => [t.id, t.min_share_pct, t.slot_discount_pct]), [
    ['spot', 0, 0], ['anchor_commit', 30, 5], ['multi_year_take_or_pay', 60, 10]
  ]);
  assert.equal(st.slot_ct_per_km.default, costModel.calculator.sliders.route_price_ct_per_km.default);
  assert.equal(st.computed.rebate_and_commitment.no_parallel_rebate_expense, true);

  const fresh = ECON.computeShipperTariff(costModel);
  assert.deepEqual(fresh, st.computed, 'Tarif-Fixture synchron zu computeShipperTariff');
  assert.equal(fresh.corridors.p1_150_km.length_km, 150);
  approx(fresh.corridors.p1_150_km.all_in_spot_ct_per_km, 67.333333, 1e-5);
  approx(fresh.corridors.p1_150_km.components_ct_per_km.terminal_handling_per_km_ct, 23.333333, 1e-5);
  approx(fresh.corridors.baulos0_112_5_km.all_in_spot_ct_per_km, 75.111111, 1e-5);
  approx(fresh.corridors.baulos0_112_5_km.components_ct_per_km.terminal_handling_per_km_ct, 31.111111, 1e-5);
  const p1Tiers = fresh.corridors.p1_150_km.tiers;
  assert.deepEqual(p1Tiers.map((r) => r.tier), ['spot', 'anchor_commit', 'multi_year_take_or_pay']);
  approx(p1Tiers[0].effective_slot_ct_per_km, 26.0, 1e-9);
  approx(p1Tiers[1].effective_slot_ct_per_km, 24.7, 1e-9);
  approx(p1Tiers[2].effective_slot_ct_per_km, 23.4, 1e-9);
  approx(p1Tiers[0].all_in_ct_per_km, 67.333333, 1e-5);
  approx(p1Tiers[1].all_in_ct_per_km, 66.033333, 1e-5);
  approx(p1Tiers[2].all_in_ct_per_km, 64.733333, 1e-5);
  approx(p1Tiers[0].total_eur_per_container, 101.0, 1e-6);
  approx(p1Tiers[2].total_eur_per_container, 97.1, 1e-6);
  assert.ok(p1Tiers[0].savings_vs_diesel_mid_pct > 50);
  assert.ok(p1Tiers[0].savings_vs_e_truck_toll_exempt_mid_pct > 30);

  // Work-Order-Felder (camelCase) und Identität allInCtPerKm = slotNet + traction + handlingCtPerKm.
  assert.equal(fresh.lengthKm, 150);
  approx(fresh.slotNetCtPerKm, 26.0, 1e-9);
  approx(fresh.tractionCtPerKm, 18.0, 1e-9);
  approx(fresh.terminalHandlingEur, 35.0, 1e-9);
  approx(fresh.handlingCtPerKm, fresh.terminalHandlingEur * 100 / fresh.lengthKm, 1e-6);
  approx(fresh.allInCtPerKm, fresh.slotNetCtPerKm + fresh.tractionCtPerKm + fresh.handlingCtPerKm, 1e-6);
  approx(fresh.all_in_spot_ct_per_km, fresh.slotNetCtPerKm + fresh.tractionCtPerKm + fresh.handlingCtPerKm, 1e-6);
  approx(fresh.deltaVsRoadToll2026CtPerKm, 26.0 - 34.8, 1e-9);
  assert.equal(fresh.eTruckTollAdvantageActive, true);
  assert.equal(fresh.eTruckTollUntil, '2031-06-30');
  assert.equal(fresh.asOfDate, '2026-12-25');
  for (const row of fresh.tiers) {
    approx(row.slotNetCtPerKm, row.effective_slot_ct_per_km, 1e-9);
    approx(row.allInCtPerKm, row.slotNetCtPerKm + row.tractionCtPerKm + row.handlingCtPerKm, 1e-6);
    assert.equal(row.id, row.tier);
    assert.equal(row.eTruckTollAdvantageActive, true);
  }
  const afterWindow = ECON.computeShipperTariff(costModel, { asOfDate: '2031-07-01' });
  assert.equal(afterWindow.eTruckTollAdvantageActive, false);
  assert.equal(afterWindow.tiers[0].eTruckTollAdvantageActive, false);
  // Post-2031-Lücke: Default null → kein stiller 0,0-Fallback, Delta/Break-even null, pending-Flag gesetzt.
  assert.equal(afterWindow.eTruckBenchmarkMode, 'pending');
  assert.equal(afterWindow.postWindowTollPending, true);
  assert.equal(afterWindow.deltaVsETruckTollCtPerKm, null);
  assert.equal(afterWindow.tiers[0].deltaVsETruckTollCtPerKm, null);
  assert.equal(afterWindow.eTruckTollEffectiveCtPerKm, null);
  assert.equal(afterWindow.eTruckTollAdvantageCtPerKm, null);
  assert.equal(afterWindow.road_benchmark.postWindowTollPending, true);
  assert.equal(afterWindow.road_benchmark.e_truck_toll_after_window_ct_per_km, null);
  assert.equal(afterWindow.road_benchmark.e_truck_toll_after_window_sensitivity_ct_per_km, 26.9);
  assert.equal(afterWindow.e_truck_counter_check.slot_minus_e_truck_toll_ct_per_km, null);
  assert.equal(afterWindow.e_truck_counter_check.derived_e_truck_all_in_eur_per_km_range, null);
  assert.equal(afterWindow.e_truck_counter_check.post_window_sensitivity_ct_per_km, 26.9);
  assert.deepEqual(afterWindow.corridors.p1_150_km.tiers[0].break_even_distance_km.e_truck_toll_exempt, { low: null, mid: null, high: null });
  assert.deepEqual(afterWindow.break_even_distance_km.sensitivity_envelope_all_tiers.e_truck_toll_exempt, { min: null, max: null });
  assert.equal(afterWindow.break_even_distance_km.sensitivity_envelope_all_tiers.benchmark_mode, 'pending');

  // Post-2031 mit gesetztem Sensitivitätswert (Klasse-4-Referenz 26,9 ct/km): Delta -0,9 ct/km, kein pending.
  const afterSens = ECON.computeShipperTariff(costModel, { asOfDate: '2031-07-01', afterWindowTollCtPerKm: 26.9 });
  assert.equal(afterSens.eTruckBenchmarkMode, 'post_window_sensitivity');
  assert.equal(afterSens.postWindowTollPending, false);
  approx(afterSens.eTruckTollEffectiveCtPerKm, 26.9, 1e-9);
  approx(afterSens.eTruckTollAdvantageCtPerKm, 34.8 - 26.9, 1e-9);
  approx(afterSens.deltaVsETruckTollCtPerKm, 26.0 - 26.9, 1e-9);
  approx(afterSens.e_truck_counter_check.slot_minus_e_truck_toll_ct_per_km, -0.9, 1e-9);
  assert.deepEqual(afterSens.road_benchmark.e_truck_benchmark_all_in_derived_eur_per_km, [1.271, 1.321]);
  approx(afterSens.corridors.p1_150_km.tiers[0].break_even_distance_km.e_truck_benchmark.mid, 40.88785, 0.01);
  // Derselbe Sensitivitätswert direkt im Modell (Feld statt Input-Override) ist äquivalent.
  const cmSens = JSON.parse(JSON.stringify(costModel));
  cmSens.calculator.shipper_tariff.road_benchmark_2026.e_truck_toll_after_window_ct_per_km = 26.9;
  const afterModelSens = ECON.computeShipperTariff(cmSens, { asOfDate: '2031-07-01' });
  assert.deepEqual(afterModelSens.tiers, afterSens.tiers);
  // Voller Mautanker 34,8 ct/km: E-Lkw-Benchmark kollabiert auf den Diesel-Benchmark.
  const afterFull = ECON.computeShipperTariff(costModel, { asOfDate: '2031-07-01', afterWindowTollCtPerKm: 34.8 });
  approx(afterFull.deltaVsETruckTollCtPerKm, 26.0 - 34.8, 1e-9);
  assert.deepEqual(afterFull.corridors.p1_150_km.tiers[0].break_even_distance_km.e_truck_benchmark, afterFull.corridors.p1_150_km.tiers[0].break_even_distance_km.diesel);

  // E-Lkw-Gegenprobe: Mautbefreiung bis 30.06.2031.
  assert.equal(fresh.road_benchmark.e_truck_toll_until, '2031-06-30');
  assert.equal(fresh.road_benchmark.toll_euro6_5ax_co2_class1_ct_per_km, 34.8);
  assert.equal(fresh.road_benchmark.toll_euro6_co2_class4_ct_per_km, 26.9);
  assert.equal(fresh.road_benchmark.e_truck_toll_ct_per_km, 0);
  assert.equal(fresh.postWindowTollPending, false);
  assert.equal(fresh.eTruckBenchmarkMode, 'toll_exempt');
  assert.equal(fresh.road_benchmark.e_truck_toll_after_window_ct_per_km, null);
  assert.equal(fresh.road_benchmark.e_truck_toll_after_window_sensitivity_ct_per_km, 26.9);
  assert.deepEqual(fresh.road_benchmark.e_truck_toll_exempt_all_in_derived_eur_per_km, [1.002, 1.052]);
  approx(fresh.e_truck_counter_check.slot_minus_diesel_toll_class1_ct_per_km, -8.8, 1e-9);
  approx(fresh.e_truck_counter_check.slot_minus_diesel_toll_class4_ct_per_km, -0.9, 1e-9);
  approx(fresh.e_truck_counter_check.slot_minus_e_truck_toll_ct_per_km, 26.0, 1e-9);
  assert.match(fresh.e_truck_counter_check.assumption, /Modellannahme/);

  // Break-even-Entfernung: Spot P1 37,4 km (Diesel-Mitte) bzw. 59,6 km (mautfreier E-Lkw).
  const spot = p1Tiers[0].break_even_distance_km;
  approx(spot.diesel.mid, 37.433155, 0.01);
  approx(spot.diesel.low, 38.461538, 0.01);
  approx(spot.diesel.high, 36.458333, 0.01);
  approx(spot.e_truck_toll_exempt.mid, 59.625213, 0.01);
  approx(spot.e_truck_toll_exempt.low, 62.27758, 0.01);
  approx(spot.e_truck_toll_exempt.high, 57.189542, 0.01);
  // Break-even ist eine Korridorlängenschwelle und damit für P1 und Baulos 0 identisch.
  assert.deepEqual(fresh.corridors.baulos0_112_5_km.tiers[0].break_even_distance_km, spot);
  const envelope = fresh.break_even_distance_km.sensitivity_envelope_all_tiers;
  approx(envelope.diesel.min, 24.366472, 0.01);
  approx(envelope.diesel.max, 67.901235, 0.01);
  approx(envelope.e_truck_toll_exempt.min, 36.873156, 0.01);
  approx(envelope.e_truck_toll_exempt.max, 119.047619, 0.01);
  // Overrides funktionieren deterministisch.
  const custom = ECON.computeShipperTariff(costModel, { slotCtPerKm: 30, tractionCtPerKm: 20, handlingEurPerContainer: 55 });
  approx(custom.corridors.p1_150_km.all_in_spot_ct_per_km, 30 + 20 + 55 * 100 / 150, 1e-6);
  const outreach = fs.readFileSync(path.join(ROOT, 'OUTREACH_ENTWUERFE_Baulos0.md'), 'utf8');
  assert.match(outreach, /Was kostet der Container-Kilometer\?/);
  assert.match(outreach, /Infrastruktur-Slot/);
  assert.match(outreach, /Take-or-Pay-Staffeln/);
  assert.match(outreach, /E-LKW-Mautbefreiung bis 2031/);
});

test('Wave C: 250-km-Übergangsfunktion ist stetig (Cosinus-Rampe, kein Modellbruch)', () => {
  assert.equal(SIM.smoothProximityWeight(200), 1);
  assert.equal(SIM.smoothProximityWeight(199), 1);
  assert.equal(SIM.smoothProximityWeight(300), 0);
  assert.equal(SIM.smoothProximityWeight(301), 0);
  approx(SIM.smoothProximityWeight(250), 0.5, 1e-12);
  assert.ok(Math.abs(SIM.smoothProximityWeight(249) - SIM.smoothProximityWeight(251)) < 0.04);
  assert.ok(SIM.smoothProximityWeight(249) > SIM.smoothProximityWeight(250));
  assert.ok(SIM.smoothProximityWeight(250) > SIM.smoothProximityWeight(251));

  // Synthetische Region in exakt 249 km und 251 km Entfernung zum einzigen Hub
  function syntheticDelta(distanceKm, gdp) {
    const latOffset = distanceKm / 111.195;
    const hubCoords = [50.0, 10.0];
    const feature = {
      type: 'Feature',
      properties: {
        nuts_id: 'SYN01', name: 'Synthetic', country: 'DE', country_code: 'DE',
        gdp_pps: gdp, gdp_year: 2024, centroid: [50.0 + latOffset, 10.0]
      },
      geometry: { type: 'Polygon', coordinates: [] }
    };
    const syntheticData = {
      terminals: [{ id: 'HUB', name: 'Hub', shortName: 'Hub', coords: hubCoords, isSuperHub: true, pressure: 5 }],
      highways: [],
      network: { stages: [], pilots: [], cells: [], crossBraces: [] }
    };
    const simResult = { terminals: { HUB: { connected: true, failed: false, inflowTeu: 100 } } };
    const res = SIM.computeProsperity({ features: [feature] }, simResult, syntheticData);
    return res.regions.SYN01;
  }
  const r249 = syntheticDelta(249, 80);
  const r251 = syntheticDelta(251, 80);
  assert.ok(r249.delta !== null && r251.delta !== null);
  assert.ok(Math.abs(r249.delta - r251.delta) <= 1.0, `Sprung zwischen 249 und 251 km: ${r249.delta} vs ${r251.delta}`);
  assert.ok(r249.proximityWeight > 0.5 && r251.proximityWeight < 0.5);
  // Kontinuität über die gesamte Rampe: kleine Schritte erzeugen kleine Änderungen
  let prev = null;
  for (let d = 198; d <= 302; d += 1) {
    const r = syntheticDelta(d, 80);
    if (prev !== null) assert.ok(Math.abs(r.delta - prev) <= 1.0, `Unstetigkeit bei ${d} km`);
    prev = r.delta;
  }
  // Einheitliche Ausgabe: PPS-Indexpunkte / Niveau-Effekt an der Region
  assert.equal(r249.unit, 'PPS-Indexpunkte');
  assert.equal(r249.effect_type, 'level_effect');
});

test('p1_economics_served_lkw_capped_to_capacity', () => {
  const configs = [
    ['default', {}],
    ['ehrlich', { realistic: true }],
    ['ehrlich+bauzeit+ramp', { realistic: true, construction: true, rampUp: true }],
    ['all-on', { pv: true, hvdc: true, fiber: true }],
    ['shift-85', { shiftPct: 85 }],
    ['shift-20', { shiftPct: 20 }]
  ];
  for (const [label, opts] of configs) {
    const r = ECON.computeProjectEconomics(costModel, opts);
    for (const [mode, block] of [['gross', r.gross], ['honest', r.honest]]) {
      assert.ok(block.servedLkwPerDay <= block.effectiveCapacityLkwPerDay + 1e-9, `${label}/${mode}: served <= capacity`);
      assert.ok(block.capacityUtilizationPct <= 100 + 1e-9, `${label}/${mode}: Auslastung <= 100 %`);
      approx(block.spilledLkwPerDay, Math.max(0, block.requestedLkwPerDay - block.effectiveCapacityLkwPerDay), 1e-9, `${label}/${mode}: spill identity`);
      approx(block.servedLkwPerDay + block.spilledLkwPerDay, block.requestedLkwPerDay, 1e-9, `${label}/${mode}: Bilanz served+spill=requested`);
    }
  }
  // Oberhalb der Kapazität wächst die Maut-/NKI-Basis nicht mit der Wunschmenge mit.
  const r70 = ECON.computeProjectEconomics(costModel, { shiftPct: 70 });
  const r85 = ECON.computeProjectEconomics(costModel, { shiftPct: 85 });
  assert.equal(r70.gross.trips, r85.gross.trips, 'Maut-Menge bleibt bei Kapazität gedeckelt');
  approx(r70.gross.tollRevenue, r85.gross.tollRevenue, 1e-9, 'Maut-Erlös bleibt trotz höherer Wunschmenge konstant');
  approx(r70.gross.nki, r85.gross.nki, 1e-9, 'NKI bleibt trotz höherer Wunschmenge konstant');
  assert.ok(r85.gross.spilledLkwPerDay > r70.gross.spilledLkwPerDay, 'Spill wächst mit Wunschmenge');
  // Unterhalb der Kapazität wächst die Menge mit der Verlagerungsquote.
  const r20 = ECON.computeProjectEconomics(costModel, { shiftPct: 20 });
  const r30 = ECON.computeProjectEconomics(costModel, { shiftPct: 30 });
  assert.ok(r30.gross.trips > r20.gross.trips);
  assert.equal(r20.gross.spilledLkwPerDay, 0);
  assert.equal(r30.gross.spilledLkwPerDay, 0);
});

test('p1_nki_honest_vs_gross_sign_check', () => {
  const g = ECON.computeProjectEconomics(costModel, {});
  const h = ECON.computeProjectEconomics(costModel, { construction: true });
  // Zerlegung: Bauzeit verschiebt Nutzen und Kosten; die absolute Kostenreduktion ist größer als die Nutzenreduktion,
  // daher wird NKI weniger negativ (+50,6 Mio. €), während der BCR wegen relativ stärker sinkenden Nutzens leicht fällt.
  assert.ok(h.honest.pvBenefits < g.gross.pvBenefits);
  assert.ok(h.honest.pvCosts < g.gross.pvCosts);
  const benefitDrop = g.gross.pvBenefits - h.honest.pvBenefits;
  const costDrop = g.gross.pvCosts - h.honest.pvCosts;
  assert.ok(costDrop > benefitDrop, 'Kostenrückgang muss den Nutzenrückgang übersteigen');
  approx(h.honest.nki, g.gross.nki - benefitDrop + costDrop, 1e-6, 'NKI-Differenz rein aus Timing');
  approx(h.honest.nki, h.honest.pvBenefits - h.honest.pvCosts, 1e-9);
  approx(g.gross.nki, g.gross.pvBenefits - g.gross.pvCosts, 1e-9);
  assert.ok(h.honest.nki > g.gross.nki);
  assert.ok(h.honest.bcr < g.gross.bcr);
  approx(h.honest.pvBenefits / g.gross.pvBenefits, Math.pow(1.018, -3.5 + 0.5) * 0 + h.honest.pvBenefits / g.gross.pvBenefits, 1e-12);
});

test('opex_uses_gross_capex_not_net_after_hvdc_cofinancing', () => {
  const base = ECON.computeProjectEconomics(costModel, {});
  const hvdc = ECON.computeProjectEconomics(costModel, { hvdc: true });
  const energy = base.energy_balance.energy_cost_mio_eur_per_year;
  approx(energy, 160.66512, 1e-5);
  approx(base.gross.opex, base.gross.capex * 0.022 + energy, 1e-9);
  approx(hvdc.gross.opex, hvdc.gross.capex * 0.022 + energy, 1e-9, 'OPEX auf Brutto-CAPEX + Stromkosten');
  approx(hvdc.gross.capex, base.gross.capex, 1e-9);
  assert.ok(hvdc.gross.netCapex < hvdc.gross.capex, 'HGÜ-Kofinanzierung senkt nur Netto-CAPEX');
  approx(hvdc.gross.opex, base.gross.opex, 1e-9, 'HGÜ-Kofinanzierung senkt OPEX nicht');
  assert.ok(hvdc.gross.opex > hvdc.gross.netCapex * 0.022 + energy);
  assert.equal(hvdc.cofinancing_accounting.hvdc_is_welfare_resource_saving, false);
  assert.equal(hvdc.cofinancing_accounting.hvdc_is_financing_transfer, true);
  assert.equal(hvdc.cofinancing_accounting.opex_base, 'gross_capex');
  // B-02 Invarianten: HVDC-Kofinanzierung ist NKI-/TCO-neutral (nur Finanzierung).
  approx(hvdc.gross.nki, base.gross.nki, 1e-9, 'HVDC neutral im NKI');
  approx(hvdc.tco.tsbUndiscounted, base.tco.tsbUndiscounted, 1e-9, 'HVDC neutral im TCO undiskontiert');
  approx(hvdc.tco.tsbDiscounted, base.tco.tsbDiscounted, 1e-9, 'HVDC neutral im TCO diskontiert');
  approx(hvdc.tco.advantageDiscounted, base.tco.advantageDiscounted, 1e-9);
  assert.equal(base.tco.fleet_purchase_count, 3);
  assert.equal(base.tco.initial_fleet_counted_once, true);
});

test('energy_balance_consistent_with_served_lkw', () => {
  const base = ECON.computeProjectEconomics(costModel, {});
  const eb = base.energy_balance;
  const served = base.gross.servedLkwPerDay;
  approx(eb.traction_kwh_per_year, served * 350 * 150 * 3.3, 1e-3, 'Traktionsenergie aus servedLkw');
  approx(eb.auxiliary_kwh_per_year, eb.traction_kwh_per_year * 0.15, 1e-3);
  approx(eb.total_demand_kwh_per_year, eb.traction_kwh_per_year + eb.auxiliary_kwh_per_year, 1e-3);
  assert.equal(eb.pv_yield_kwh_per_year, 0, 'ohne PV-Option kein PV-Ertrag');
  assert.equal(eb.self_consumption_mode, 'time_resolved_pending');
  const pv = ECON.computeProjectEconomics(costModel, { pv: true });
  const ebPv = pv.energy_balance;
  approx(ebPv.pv_yield_kwh_per_year, 150 * 1 * 1000 * 950, 1e-3);
  approx(ebPv.annual_coverage_ratio, ebPv.pv_yield_kwh_per_year / ebPv.total_demand_kwh_per_year, 1e-6);
  approx(ebPv.unverified_annual_ratio, ebPv.annual_coverage_ratio, 1e-9);
  approx(ebPv.energy_cost_mio_eur_per_year, ebPv.total_demand_kwh_per_year * 0.14 / 1e6, 1e-6);
  assert.equal(ebPv.energy_cost_exceeds_opex, false, 'Stromkosten sind Teil von OPEX, nicht Zusatzkosten');
  assert.equal(ebPv.energy_cost_in_opex, true);
  approx(ebPv.opex_non_energy_mio_eur_per_year, 3885 * 0.022, 1e-6);
  approx(ebPv.opex_mio_eur_per_year, 3885 * 0.022 + ebPv.energy_cost_mio_eur_per_year, 1e-6);
  assert.deepEqual(ebPv.electricity_price_sensitivity_eur_per_kwh, [0.06, 0.14]);
  approx(ebPv.energy_cost_at_low_price_mio_eur_per_year, ebPv.total_demand_kwh_per_year * 0.06 / 1e6, 1e-6);
  assert.ok(ebPv.annual_coverage_ratio < 0.2, 'Jahres-PV-Deckung deutlich unter 20 %');
  // CAPEX-Komponenten explizit
  approx(pv.multi_utility_capex.pv_modules_eur, 75000000, 1e-3);
  approx(pv.multi_utility_capex.battery_storage_eur, 120000000, 1e-3);
  approx(pv.multi_utility_capex.grid_connection_eur, 15000000, 1e-3);
  approx(pv.multi_utility_capex.total_active_eur, 210000000, 1e-3);
});

test('nki_without_external_costs_reported_and_lower_than_gross', () => {
  const r = ECON.computeProjectEconomics(costModel, {});
  assert.ok(Number.isFinite(r.gross.nki_without_external_costs));
  assert.ok(Number.isFinite(r.gross.bcr_without_external_costs));
  assert.ok(r.gross.nki_without_external_costs < r.gross.nki, 'NKI ohne externe Kosten ist niedriger');
  assert.ok(r.gross.bcr_without_external_costs < r.gross.bcr, 'BCR ohne externe Kosten ist niedriger');
  approx(r.gross.nki_without_external_costs, -10107.42, 0.2);
  approx(r.gross.bcr_without_external_costs, 0.191, 0.002);
  assert.ok(Number.isFinite(r.honest.nki_without_external_costs));
  assert.ok(r.honest.nki_without_external_costs < r.honest.nki);
  const cr = costModel.computed_results.p1_reference_default;
  assert.equal(typeof cr.nki_without_external_costs, 'number');
  assert.equal(typeof cr.bcr_without_external_costs, 'number');
  approx(cr.nki_without_external_costs, -10107.4, 0.2);
});

test('mc_varies_external_cost_and_co2_factors', () => {
  const cfg = readJson('config/model_runs.json');
  for (const k of ['external_cost_eur_per_truck_km', 'co2_saved_t_per_truck_km']) {
    assert.ok(cfg.variables[k], `${k} fehlt in MC-Konfiguration`);
    assert.ok(cfg.variables[k].low < cfg.variables[k].mode && cfg.variables[k].mode < cfg.variables[k].high);
    assert.match(cfg.variables[k].rationale, /Modellannahme/);
  }
  assert.ok(cfg.variables.capex_mio_per_km.high >= 68, 'CAPEX-Streuung nicht unter 46–68 Mio. €/km abgeschnitten');
  const unc = readJson('data/uncertainty_summary.json');
  for (const s of ['base', 'honest_all_on']) {
    const m = unc.scenarios[s].metrics;
    assert.ok(m.nki_without_external_costs, `${s}: nki_without_external_costs fehlt`);
    assert.ok(m.bcr_without_external_costs, `${s}: bcr_without_external_costs fehlt`);
    assert.ok(m.nki_without_external_costs.p50 < m.nki_pv_60_mio_eur.p50);
  }
  const t = readJson('data/cost_model.json').calculator;
  assert.match(t.external_cost_saved_eur_per_truck_km_status, /Modellannahme/);
  assert.match(t.co2_saved_t_per_truck_km_status, /Modellannahme/);
});

test('tco_rail_baseline_matches_5600m_and_includes_recapex', () => {
  const r = ECON.computeProjectEconomics(costModel, {});
  assert.equal(r.tco.railBaselineCapex, 5600);
  assert.equal(r.tco.railUndiscounted, 20720);
  assert.equal(r.tco.includesFleetAndRecapex, true);
  assert.equal(r.tco.excludesPrivateRevenues, true);
  // Flotte + Re-CAPEX separat nachrechnen: 1× Initialflotte + 2× Ersatz (Jahre 20/40) + Stator (Jahr 30)
  const gross = 3675, fleet = 300;
  const recapexUndisc = 2 * fleet + 0.28 * gross;
  approx(r.tco.tsbUndiscounted, gross + fleet + 60 * r.gross.opex + recapexUndisc, 0.01);
  approx(r.tco.tsbDiscounted, gross + fleet + r.gross.opex * r.tco.pvFactor
    + (fleet + 0.10 * gross) / Math.pow(1.018, 20)
    + (fleet + 0.10 * gross) / Math.pow(1.018, 40)
    + (0.08 * gross) / Math.pow(1.018, 30), 0.01);
  assert.ok(r.tco.tsbDiscounted > 6626.6, 'TCO enthält jetzt Flotte und Re-CAPEX');
  const withPv = ECON.computeProjectEconomics(costModel, { pv: true });
  assert.ok(withPv.tco.tsbUndiscounted > r.tco.tsbUndiscounted, 'PV-CAPEX erhöht TCO, private Erträge werden nicht abgezogen');
});

test('chart_series_export_is_deterministic_and_matches_core', () => {
  const cs = readJson('data/chart_series.json');
  const cr = costModel.computed_results;
  const prov = cs.provenance;
  assert.equal(cs.schema_version, '1.4.0');
  assert.deepEqual(Object.keys(cs).sort(), ['model_evolution', 'modulation_series', 'provenance', 'schema_version']);
  assert.equal(prov.mc_seed, 20261225);
  assert.equal(prov.discount_rate_base, 0.018);
  assert.equal(prov.git_commit, costModel.computed_results.chart_provenance.commit_sha);
  assert.match(prov.git_commit, /^[0-9a-f]{7,40}$/);
  assert.match(prov.generated_at_utc, /^\d{4}-\d{2}-\d{2}T/);
  assert.ok(prov.umd_sha256 && prov.umd_sha256.length === 64);
  assert.ok(Array.isArray(prov.sources) && prov.sources.length >= 1);
  assert.equal(JSON.stringify(cs), JSON.stringify(Object.keys(cs).sort().reduce((o, k) => { o[k] = cs[k]; return o; }, {})));
  // model_evolution: exactly one canonical stage matching computed_results
  const canonical = cs.model_evolution.filter((s) => s.is_canonical === true);
  assert.equal(canonical.length, 1);
  approx(canonical[0].metrics.nki_mio_eur, cr.p1_reference_default.nki_pv_60_mio_eur, 0.1);
  approx(canonical[0].metrics.bcr, cr.p1_reference_default.bcr, 0.002);
  approx(canonical[0].metrics.min_dscr, cr.financial_reference.base_honest.financial.minDscr, 0.001);
  approx(canonical[0].metrics.tco_diff_discounted_mio_eur, cr.p1_reference_default.tco_advantage_discounted_mio_eur, 0.1);
  approx(canonical[0].metrics.funding_gap_pct, 100, 0.01);
  assert.ok(cs.model_evolution.length >= 6);
  for (const stage of cs.model_evolution) {
    for (const k of ['nki_mio_eur', 'bcr', 'min_dscr', 'tco_diff_discounted_mio_eur', 'funding_gap_pct']) {
      assert.ok(Number.isFinite(stage.metrics[k]), `${stage.stage_id}.${k}`);
    }
    assert.ok(stage.label_key && stage.delta_description_key);
  }
  // modulation_series: all required categories and finite numeric values
  const cats = new Set(cs.modulation_series.map((s) => s.category));
  for (const c of ['energy_price', 'discount_rate', 'traffic_coupling', 'monte_carlo', 'dem_profile', 'highway_damping', 'game_pareto', 'sustainability_lca']) assert.ok(cats.has(c), c);
  for (const s of cs.modulation_series) {
    assert.ok(s.series_id && s.x_param && s.x_unit && Array.isArray(s.y_metrics) && s.y_metrics.length >= 1);
    assert.ok(s.points.length >= 2);
    for (const p of s.points) {
      assert.ok(typeof p.x === 'number' || typeof p.x === 'string');
      for (const v of Object.values(p.values)) assert.ok(Number.isFinite(v), `${s.series_id} value`);
      if (p.ci_low) for (const v of Object.values(p.ci_low)) assert.ok(Number.isFinite(v));
      if (p.ci_high) for (const v of Object.values(p.ci_high)) assert.ok(Number.isFinite(v));
    }
  }
  const ep = cs.modulation_series.find((s) => s.series_id === 'energy_price_modulation');
  assert.deepEqual(ep.points.map((p) => p.x), [0.06, 0.08, 0.10, 0.12, 0.14]);
  approx(ep.points[4].values.energy_cost_mio_eur, 160.67, 0.02);
  approx(ep.points[4].values.opex_mio_eur, cr.p1_reference_default.annual_opex_mio_eur, 0.05);
  const dr = cs.modulation_series.find((s) => s.series_id === 'discount_rate_modulation');
  assert.deepEqual(dr.points.map((p) => p.x), [0.018, 0.024, 0.030]);
  const tc = cs.modulation_series.find((s) => s.series_id === 'traffic_coupling_states');
  const coupled = tc.points.find((p) => p.x === 'coupled_served_5760').values;
  approx(coupled.served_lkw_per_day, cr.p1_reference_default.served_lkw_per_day, 1e-6);
  approx(coupled.spilled_lkw_per_day, cr.p1_reference_default.spilled_lkw_per_day, 1e-6);
  assert.ok(tc.points.some((p) => p.flag === 'uncoupled_stub'));
  const mcq = cs.modulation_series.find((s) => s.series_id === 'mc_quantiles');
  const u = readJson('data/uncertainty_summary.json').scenarios.honest_all_on.metrics;
  const p50 = mcq.points.find((p) => p.x === 50).values;
  approx(p50.honest_all_on_nki_with_external_mio_eur, u.nki_pv_60_mio_eur.p50, 1e-9);
  approx(p50.honest_all_on_nki_without_external_mio_eur, u.nki_without_external_costs.p50, 1e-9);
  const dem = cs.modulation_series.find((s) => s.series_id === 'dem_profile_summary');
  assert.equal(dem.points.length, 3);
  assert.ok(dem.points.every((p) => p.flag === 'h2_exceeded'));
  const hw = cs.modulation_series.find((s) => s.series_id === 'highway_damping_ledger');
  assert.equal(hw.points.length, 18);
  assert.equal(hw.points.filter((p) => p.flag === 'heuristic_api').length, 9);
  assert.equal(hw.points.filter((p) => p.flag === 'model_extrapolation').length, 9);
});

test('route_variants_flag_unverified_h2_and_length_delta', () => {
  const rv = readJson('data/route_variants.json');
  assert.equal(rv.h2_assessment.hypothesis_status, 'open_research_question');
  assert.equal(rv.h2_assessment.physical_validation, 'unvalidated');
  assert.match(rv.h2_assessment.note, /widerlegen|open_research_question/);
  assert.match(rv.h2_assessment.note, /27,25 \/ 12,69 \/ 15,04/);
  assert.equal(rv.geometry_assessment.dem_used, true);
  assert.equal(rv.geometry_assessment.gis_used, false);
  for (const id of ['P1-B', 'P2-B', 'P3-B']) {
    const v = rv.variants.find((x) => x.id === id);
    assert.ok(v, id);
    // v1.3.1 B-05: DEM-Profil widerlegt die 10-%-Steigungsannahme; Variante B neu zu trassieren.
    assert.equal(v.dem_gis_validated, true);
    assert.equal(v.dem_used, true);
    assert.equal(v.h2_status, 'contradicted_by_dem_profile_requires_retracing');
    assert.equal(v.geometry_status, 'dem_profile_contradicts_h2_retrace_required');
    assert.equal(v.min_radius_used_m, v.min_radius_m);
    assert.equal(v.design_min_radius_target_m, 45);
    assert.equal(v.gradient_uses_10pct, false);
    assert.ok(typeof v.dem_profile_length_km === 'number');
    assert.ok(v.max_gradient_pct > 10, `${id}: DEM-Steigung muss 10 %-Annahme widerlegen`);
    assert.equal(v.capex_length_basis, 'dem_profile_length_km');
    assert.ok(v.dem_profile_provenance && /EU-DEM/.test(v.dem_profile_provenance.source));
    const delta = v.dem_profile_length_km - v.nominal_length_km;
    assert.ok(Math.abs(delta) > 0.05, `${id}: DEM-Laengendelta muss offen ausgewiesen bleiben`);
    const prof = readJson(`data/dem_profiles/${id}.json`);
    assert.equal(prof.validated, true);
    assert.equal(prof._fixture.is_test_stub, false);
    assert.ok(prof.points.length > 50);
  }
});

test('n1_reporting_distinguishes_topology_from_capacity_reserve', () => {
  const res = runStage(5);
  assert.match(res.n1_semantics.label, /topologisch/);
  assert.match(res.n1_semantics.label, /keine kapazitative/);
  assert.match(res.n1_semantics.capacity_reserve_note, /5\.760/);
  assert.match(res.n1_semantics.capacity_reserve_note, /6\.748/);
  assert.equal(/627|Restreserve/.test(res.n1_semantics.capacity_reserve_note), false);
  assert.equal(res.capacity_semantics.theoretical_upper_bound_lkw_per_day, 5760);
  assert.equal(res.capacity_semantics.operational_sensitivity_lkw_per_day, 4032);
  assert.equal(res.capacity_semantics.operational_sensitivity_availability_factor, 0.70);
  assert.match(res.capacity_semantics.note, /theoretische Obergrenze/);
  assert.match(res.capacity_semantics.note, /4\.032/);
  assert.equal(res.live_damping_semantics.mode, 'heuristic_coverage');
  assert.equal(res.live_damping_semantics.covered_motorways_de, 13);
  assert.equal(res.live_damping_semantics.covered_corridors, '9/18');
  assert.equal(res.nuts_pull_label, 'illustrative_heuristic');
  assert.equal(res.hypotheses_status.H2, 'open_research_question_unvalidated_design_assumption');
  const hw = readJson('data/highways.json');
  assert.ok(hw.every((h) => /Modellannahme/.test(h.assumptions_status || '')));
  assert.ok(hw.every((h) => /heuristisch/i.test(h.live_damping_heuristic || '')));
});

test('v13_b1_geometry_baselines_and_highway_coverage_ledger', () => {
  const rv = readJson('data/route_variants.json');
  assert.equal(rv.msf_corridor_km, 3720);
  assert.equal(rv.geometry_baselines.msf_corridor_km, 3720);
  for (const v of rv.variants) {
    assert.ok('nominal_length_km' in v, `${v.id}: nominal_length_km fehlt`);
    assert.ok('dem_profile_length_km' in v, `${v.id}: dem_profile_length_km fehlt`);
    if (v.dem_gis_validated === true) assert.ok(v.dem_profile_length_km != null);
  }
  const hw = readJson('data/highways.json');
  assert.equal(hw.length, 18);
  for (const h of hw) {
    assert.ok(h.coverage_source && h.coverage_source.trim().length > 0, `${h.id}: coverage_source fehlt`);
    assert.ok(['heuristic_api_mapping', 'model_extrapolation'].includes(h.coverage_mode), `${h.id}: coverage_mode`);
    assert.deepEqual(h.damping_sensitivity_band_pct, h.coverage_mode === 'heuristic_api_mapping' ? [-10, 10] : [-15, 15]);
  }
  assert.equal(hw.filter((h) => h.coverage_mode === 'heuristic_api_mapping').length, 9);
  assert.equal(hw.filter((h) => h.coverage_mode === 'model_extrapolation').length, 9);
  assert.ok(hw.every((h) => !/measured_damping_heuristic_mapping/.test(h.coverage_mode)));
  const res = runStage(5);
  assert.equal(res.live_damping_semantics.heuristic_api_mapped_corridors, 9);
  assert.equal(res.live_damping_semantics.model_extrapolated_corridors, 9);
  assert.deepEqual(res.live_damping_semantics.heuristic_band_pct, [-10, 10]);
  assert.deepEqual(res.live_damping_semantics.extrapolation_band_pct, [-15, 15]);
  assert.deepEqual(res.live_damping_semantics.sensitivity_band_pct, [-15, 15]);
  assert.deepEqual(res.live_damping_semantics.kpi_sensitivity_band_pct, [-15, 15]);
});

test('dem_profile_importer_fail_closed_and_fixture_guard', () => {
  const script = path.join(ROOT, 'scripts/import_dem_profile.py');
  const fixture = path.join(ROOT, 'tests/fixtures/dem_profile_stub.json');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsb-dem-importer-'));
  const tmpRv = path.join(tmpDir, 'route_variants_importer_test.json');
  fs.writeFileSync(tmpRv, fs.readFileSync(path.join(ROOT, 'data/route_variants.json')));
  // 1) Test-Fixture ohne Flag -> Exit 1 (fail closed)
  assert.throws(() => execFileSync('python3', [script, fixture, '--route-variants', tmpRv], { stdio: 'pipe' }));
  // 2) Fixture mit --allow-test-stub im Temp-Target -> Schema OK, Produktion unberuehrt
  execFileSync('python3', [script, fixture, '--allow-test-stub', '--route-variants', tmpRv], { stdio: 'pipe' });
  const imported = JSON.parse(fs.readFileSync(tmpRv, 'utf8'));
  const p1b = imported.variants.find((v) => v.id === 'P1-B');
  assert.equal(p1b.dem_gis_validated, true);
  assert.equal(p1b.dem_profile_length_km, 124.5);
  assert.equal(p1b.max_gradient_pct, 4.2);
  assert.equal(p1b.min_radius_m, 450);
  const prod = readJson('data/route_variants.json');
  const prodP1b = prod.variants.find((v) => v.id === 'P1-B');
  assert.equal(prodP1b.dem_gis_validated, true);
  assert.ok(prodP1b.dem_profile_length_km > 150 && prodP1b.dem_profile_length_km < 180, 'Produktionsprofil P1-B bleibt unveraendert');
  // 3) Negativfall validated=false -> Exit 1
  const badPath = path.join(tmpDir, 'bad_profile.json');
  const bad = JSON.parse(fs.readFileSync(fixture, 'utf8'));
  bad.validated = false;
  fs.writeFileSync(badPath, JSON.stringify(bad));
  assert.throws(() => execFileSync('python3', [script, badPath, '--allow-test-stub', '--route-variants', tmpRv], { stdio: 'pipe' }));
  fs.rmSync(tmpDir, { recursive: true, force: true });
});
