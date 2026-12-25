import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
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
  approx(r.gross.nki, 360.6, 0.2, 'Brutto-NKI');
  approx(r.gross.bcr, 1.054, 0.002, 'Brutto-BCR');
  assert.notEqual(r.gross.nki, r.gross.bcr);
  approx(r.gross.bcr, r.gross.pvBenefits / r.gross.pvCosts, 1e-9, 'BCR-Identität');
  approx(r.gross.nki, r.gross.pvBenefits - r.gross.pvCosts, 1e-9, 'NKI-Identität');
  approx(r.gross.payback, r.gross.netCapex / (r.gross.revenue - r.gross.opex), 1e-9, 'Payback-Identität');
  approx(r.gross.capex, 3675, 0.01);
  assert.equal(r.gross.nki > 0, true);
  assert.ok(r.gross.bcr > 1);
});

test('M2: Ehrlicher Modus – Rebound 10 %, Stufe-9-Abzüge und 3,5 J. Bauzeit (Kipppunkte)', () => {
  const rebound = ECON.computeProjectEconomics(costModel, { reboundPct: 10 });
  approx(rebound.honest.deductionPct, 10, 1e-9);
  approx(rebound.honest.nki, -338.1, 0.2, 'Rebound 10 % NKI');
  approx(rebound.honest.bcr, 0.949, 0.002, 'Rebound 10 % BCR');
  assert.ok(rebound.honest.nki < 0 && rebound.honest.bcr < 1);

  const stage9 = ECON.computeProjectEconomics(costModel, { deductionPct: 13.36 });
  approx(stage9.honest.deductionPct, 13.36, 1e-9);
  approx(stage9.honest.nki, -572.9, 0.2, 'Stufe-9-Abzüge NKI (−573 Mio. €)');
  approx(stage9.honest.bcr, 0.913, 0.002);
  const stage9Default = ECON.computeProjectEconomics(costModel, { realistic: true });
  approx(stage9Default.honest.nki, stage9.honest.nki, 1e-9, 'realistic nutzt Stufe-9-Referenzabzug');

  const construction = ECON.computeProjectEconomics(costModel, { construction: true });
  approx(construction.honest.constructionYears, 3.5, 1e-9);
  approx(construction.honest.nki, -62.3, 0.2, 'Bauzeit 3,5 J. NKI');
  approx(construction.honest.bcr, 0.991, 0.002);
  approx(construction.honest.pvBenefits, construction.gross.pvBenefits / Math.pow(1.018, 3.5), 0.05, 'Bauzeit diskontiert Nutzenstrom');
  approx(construction.honest.pvCosts, construction.gross.pvCosts, 1e-9, 'CAPEX/OPEX konservativ in t=0');
  approx(construction.honest.payback, construction.gross.netCapex / (construction.honest.revenue - construction.honest.opex), 1e-9, 'Payback ehrlich');

  const honest = ECON.computeProjectEconomics(costModel, { realistic: true, construction: true });
  assert.ok(honest.honest.nki < construction.honest.nki && honest.honest.nki < stage9.honest.nki);
  approx(honest.honest.nki, -939.3, 0.5, 'Kombinierter ehrlicher Modus');
  assert.ok(honest.honest.bcr < 1);

  const ramp = ECON.computeProjectEconomics(costModel, { realistic: true, construction: true, rampUp: true });
  assert.ok(ramp.honest.nki < honest.honest.nki, 'Ramp-up verschärft den NKI');
  assert.equal(ramp.honest.rampUpYears, 3);
});

test('M4: Diskontierter TCO-Vergleich (1,8 %) und symmetrische OPEX-Sensitivität', () => {
  const r = ECON.computeProjectEconomics(costModel, {});
  approx(r.tco.tsbUndiscounted, 8526, 0.05);
  approx(r.tco.railUndiscounted, 25160, 0.05);
  approx(r.tco.advantageUndiscounted, 16634, 0.5);
  approx(r.tco.tsbDiscounted, 6626.6, 0.2, 'TSB TCO diskontiert');
  approx(r.tco.railDiscounted, 17971.2, 0.2, 'Bahn TCO diskontiert');
  approx(r.tco.advantageDiscounted, 11344.6, 0.3, 'TCO-Vorteil diskontiert +11,3 Mrd. €');
  approx(r.tco.advantageDiscounted / 1000, 11.3, 0.1);
  // Symmetrische OPEX-Sensitivität: TSB und Bahn beide mit 2,2 % p.a. (60-Jahres-Vergleich)
  approx(r.tco.symmetricOpexPct, 2.2, 1e-9);
  approx(r.tco.advantageSymmetricOpex, 7250, 0.2, 'Symmetrische OPEX-Sensitivität 7,25 Mrd. €');
  approx(r.tco.advantageSymmetricOpex / 1000, 7.25, 0.01);
  approx(r.tco.railSymmetricOpex, 6800 + 60 * 6800 * 0.022, 0.01);
  approx(r.tco.advantageSymmetricOpexDiscounted, 5634.9, 0.2);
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
  approx(risk.annual_opex_mio_eur, expectedBase * 0.022, 0.01);
  approx(risk.operating_surplus_mio_eur_per_year, 148.1 - risk.annual_opex_mio_eur, 0.1);
  approx(risk.simple_payback_years, 97.7, 0.1);
  approx(risk.tco_tsb_60_mio_eur, 10657.5, 0.1);
  approx(risk.nki_pv_60_mio_eur, -1296.0, 0.2);
  assert.ok(Math.abs(risk.capex_mio_eur - 4518.75) > 1);
  const corridorsP1 = costModel.corridors.find((c) => c.id === 'P1');
  approx(corridorsP1.capex_risk_buffer_mio_eur, 4593.75, 0.001);
  const allOnRisk = costModel.computed_results.multi_utility.all_on_with_risk_buffer;
  approx(allOnRisk.capex_gross_mio_eur, 4593.75, 0.001);
  approx(allOnRisk.capex_net_mio_eur, 4293.75, 0.001);
  approx(allOnRisk.annual_opex_mio_eur, 94.46, 0.01);
  approx(allOnRisk.tco_tsb_60_mio_eur, 8404.5, 0.1);
  approx(allOnRisk.nki_pv_60_mio_eur, -755.1, 0.2);
  const allOn = ECON.computeProjectEconomics(costModel, { pv: true, hvdc: true, fiber: true });
  approx(allOn.gross.netCapex, 3375, 0.01);
  approx(allOn.gross.nki, 901.6, 0.2);
  approx(allOn.gross.bcr, 1.148, 0.002);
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
