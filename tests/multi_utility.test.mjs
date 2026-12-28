// Unit tests MU-01..MU-14 for optional multi-utility extension of evaluateFreeBuildPlan
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { evaluateFreeBuildPlan } from '../js/evaluate_free_build.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const JARGON_RE = /\b(CAPEX|DSCR|FNPV|NKI|BCR|IRU|Haircut|KKS|ATEX|Seveso|FID|SPV|Spill)\b|A1\s*[–-]\s*A3/i;

function baseInput(extra = {}) {
  return {
    seed: 42,
    hubs: ['core_west', 'hub_north'],
    corridors: [{ fromHubId: 'core_west', toHubId: 'hub_north', lengthKm: 120 }],
    anchors: { core_west: ['concrete_plant', 'rail_freight'], hub_north: ['port'] },
    ...extra
  };
}

function withMu(mu, extra = {}) {
  return baseInput({ multiUtility: mu, ...extra });
}

function assertNoPhantomBase(out) {
  assert.equal(out.axes.bankability.multiUtility.cfadsBaseDeltaMioPerYear, 0);
  assert.equal(out.axes.bankability.multiUtility.byOption.converterWasteHeat.haircutAppliedBase, 0);
  assert.equal(out.axes.bankability.multiUtility.byOption.h2Co2Row.eligibleInBaseMioY, 0);
  assert.equal(out.multiUtilityInvariants.baseDscrExcludesWasteHeatAndRow, true);
}

test('MU-01 Abwärtskompatibilität: ohne multiUtility keine Warn-Flags und identische Achsen', () => {
  const a = evaluateFreeBuildPlan(baseInput());
  const b = evaluateFreeBuildPlan(baseInput());
  assert.deepEqual(a, b);
  assert.deepEqual(a.axes.executionReadiness.multiUtility.blockingFlags, []);
  assert.equal(a.axes.bankability.multiUtility.cfadsBaseDeltaMioPerYear, 0);
  assert.equal(a.axes.bankability.multiUtility.cfadsOptDeltaMioPerYear, 0);
  assert.equal(a.axes.bankability.dscrBase, a.axes.bankability.dscrOpt);
  assert.equal(a.axes.bankability.multiUtility.debtSizingBasis, 'base_only');
  for (const key of ['darkFiber', 'converterWasteHeat', 'h2Co2Row']) {
    assert.equal(a.axes.bankability.multiUtility.byOption[key].statusTag, 'disabled');
    assert.equal(a.axes.bankability.multiUtility.byOption[key].eligibleInBaseMioY, 0);
    assert.equal(a.axes.bankability.multiUtility.byOption[key].eligibleInOptMioY, 0);
  }
  assert.equal(a.axes.systemImpact.multiUtilityMemo.includedInCoreFreightAndPower, false);
  assert.equal(a.multiUtilityInvariants.coreEnpvUnchanged, true);
  const disabled = evaluateFreeBuildPlan(withMu({ darkFiber: { enabled: false }, converterWasteHeat: { enabled: false, stations: [] }, h2Co2Row: { enabled: false } }));
  assert.deepEqual(a.axes, disabled.axes);
});

test('MU-02 Determinismus: identischer Input erzeugt tief gleiche Ausgabe inkl. Flag-Reihenfolge', () => {
  const input = withMu({
    darkFiber: { enabled: true, activeLengthKm: 500, contractedIruShare: 0.4, baseHaircut: 0.5, optHaircut: 0.85 },
    converterWasteHeat: { enabled: true, stations: [{ hubId: 'core_west', converterGw: 2, localNetworkDistanceKm: 35, offtakeContracted: true }] },
    h2Co2Row: { enabled: true, reservedLengthKm: 500, commodity: 'co2', externalFidConfirmed: true, decoupledPermitting: false, kksAssessmentStatus: 'in_review' }
  });
  const first = evaluateFreeBuildPlan(input);
  const second = evaluateFreeBuildPlan(input);
  assert.deepEqual(first, second);
  assert.deepEqual(first.axes.executionReadiness.multiUtility.blockingFlags, [
    'waste_heat_distance_over_30km',
    'h2_row_kks_pending_before_fid',
    'h2_row_coupled_to_core_permitting',
    'dark_fiber_length_capped',
    'h2_row_length_capped'
  ]);
});

test('MU-03 Basis-Isolation Abwärme: verlagerte Wärme bleibt vollständig aus CFADS_base', () => {
  const out = evaluateFreeBuildPlan(withMu({
    converterWasteHeat: {
      enabled: true,
      stations: [{ hubId: 'core_west', converterGw: 2, localNetworkDistanceKm: 8, offtakeContracted: true, annualNetLeaseMio: 1.2, optHaircut: 0.6 }]
    }
  }));
  assert.equal(out.axes.bankability.multiUtility.cfadsBaseDeltaMioPerYear, 0);
  assert.equal(out.axes.bankability.multiUtility.byOption.converterWasteHeat.haircutAppliedBase, 0);
  assert.equal(out.axes.bankability.multiUtility.byOption.converterWasteHeat.eligibleInBaseMioY, 0);
  assert.equal(out.axes.bankability.multiUtility.byOption.converterWasteHeat.eligibleInOptMioY, 0.72);
  assert.equal(out.multiUtilityInvariants.baseDscrExcludesWasteHeatAndRow, true);
  assert.equal(out.axes.systemImpact.multiUtilityMemo.wasteHeatRecoveredMwhPerYear > 0, true);
});

test('MU-04 Distanzdeckel: Abwärme über 30 km liefert 0 und setzt Flag', () => {
  const out = evaluateFreeBuildPlan(withMu({
    converterWasteHeat: {
      enabled: true,
      stations: [{ hubId: 'core_west', converterGw: 2, localNetworkDistanceKm: 35, offtakeContracted: true, annualNetLeaseMio: 1.2 }]
    }
  }));
  assert.equal(out.axes.bankability.multiUtility.byOption.converterWasteHeat.eligibleInBaseMioY, 0);
  assert.equal(out.axes.bankability.multiUtility.byOption.converterWasteHeat.eligibleInOptMioY, 0);
  assert.equal(out.axes.bankability.multiUtility.byOption.converterWasteHeat.statusTag, 'excluded_by_distance');
  assert.ok(out.axes.executionReadiness.multiUtility.blockingFlags.includes('waste_heat_distance_over_30km'));
});

test('MU-05 Basis-Isolation H2/CO2-ROW: FID-Pacht verändert CFADS_base nicht', () => {
  const without = evaluateFreeBuildPlan(baseInput());
  const out = evaluateFreeBuildPlan(withMu({
    h2Co2Row: {
      enabled: true, reservedLengthKm: 50, commodity: 'h2', externalFidConfirmed: true,
      annualRowLeasePerKmMio: 0.04, coordinationCostOnceMio: 0, decoupledPermitting: true,
      kksAssessmentStatus: 'verified', optHaircut: 0.5
    }
  }));
  assert.equal(out.axes.bankability.multiUtility.cfadsBaseDeltaMioPerYear, 0);
  assert.equal(out.axes.bankability.multiUtility.byOption.h2Co2Row.eligibleInBaseMioY, 0);
  assert.equal(out.axes.bankability.multiUtility.byOption.h2Co2Row.eligibleInOptMioY, 1);
  assert.equal(out.axes.bankability.dscrBase, without.axes.bankability.dscrBase);
  assert.ok(out.axes.bankability.dscrOpt >= out.axes.bankability.dscrBase);
  assert.equal(out.multiUtilityInvariants.baseDscrExcludesWasteHeatAndRow, true);
});

test('MU-06 FID-Sperre H2/CO2-ROW: ohne externes FID auch in CFADS_opt 0', () => {
  const out = evaluateFreeBuildPlan(withMu({
    h2Co2Row: {
      enabled: true, reservedLengthKm: 50, commodity: 'h2', externalFidConfirmed: false,
      annualRowLeasePerKmMio: 0.04, coordinationCostOnceMio: 0, decoupledPermitting: true,
      kksAssessmentStatus: 'verified', optHaircut: 0.5
    }
  }));
  assert.equal(out.axes.bankability.multiUtility.byOption.h2Co2Row.eligibleInOptMioY, 0);
  assert.equal(out.axes.bankability.multiUtility.byOption.h2Co2Row.statusTag, 'option_pending_fid');
  assert.equal(out.axes.bankability.multiUtility.byOption.h2Co2Row.haircutAppliedOpt, 0);
});

test('MU-07 KKS-Warnung bei externem FID und offenem Nachweis', () => {
  const out = evaluateFreeBuildPlan(withMu({
    h2Co2Row: {
      enabled: true, reservedLengthKm: 50, commodity: 'h2', externalFidConfirmed: true,
      decoupledPermitting: true, kksAssessmentStatus: 'in_review'
    }
  }));
  assert.ok(out.axes.executionReadiness.multiUtility.blockingFlags.includes('h2_row_kks_pending_before_fid'));
  const verified = evaluateFreeBuildPlan(withMu({
    h2Co2Row: {
      enabled: true, reservedLengthKm: 50, commodity: 'h2', externalFidConfirmed: true,
      decoupledPermitting: true, kksAssessmentStatus: 'verified'
    }
  }));
  assert.equal(verified.axes.executionReadiness.multiUtility.blockingFlags.includes('h2_row_kks_pending_before_fid'), false);
});

test('MU-08 Genehmigungs-Kopplung: decoupledPermitting=false setzt Risiko und Flag', () => {
  const out = evaluateFreeBuildPlan(withMu({
    h2Co2Row: { enabled: true, reservedLengthKm: 50, commodity: 'h2', decoupledPermitting: false, kksAssessmentStatus: 'verified' }
  }));
  assert.equal(out.axes.executionReadiness.multiUtility.decoupledFromCoreBuild, false);
  assert.equal(out.axes.executionReadiness.multiUtility.permittingRiskLevel, 'elevated');
  assert.ok(out.axes.executionReadiness.multiUtility.blockingFlags.includes('h2_row_coupled_to_core_permitting'));
  const ps = out.axes.executionReadiness.multiUtility.planningAndInterfaceSensitivity;
  assert.equal(ps.includedInDscr, false);
  assert.equal(ps.includedInEnpv, false);
  assert.deepEqual(ps.scenarios.map((s) => s.delayMonths), [0, 6, 12]);
  assert.ok(ps.scenarios[1].capexCarryCostMioEur > 0);
  assert.equal(ps.scenarios[2].capexCarryCostMioEur, 2 * ps.scenarios[1].capexCarryCostMioEur);
  assert.ok(ps.scenarios.every((s) => s.dscrBaseUnchanged === true && s.dscrOptUnchanged === true));
  assert.equal(out.axes.bankability.multiUtility.dscrBase, out.axes.bankability.dscrBase);
});

test('MU-09 Längen-Kappung: aktive Faser- und ROW-Längen werden auf gebaute Strecke gekappt', () => {
  const out = evaluateFreeBuildPlan(baseInput({
    corridors: [{ fromHubId: 'core_west', toHubId: 'hub_north', lengthKm: 120 }],
    multiUtility: {
      darkFiber: { enabled: true, activeLengthKm: 500, contractedIruShare: 1, baseHaircut: 0.5, optHaircut: 0.85, netLeasePerKmYearMio: 0.04 },
      h2Co2Row: { enabled: true, reservedLengthKm: 500, commodity: 'h2', externalFidConfirmed: true, annualRowLeasePerKmMio: 0.04, optHaircut: 0.5, kksAssessmentStatus: 'verified' }
    }
  }));
  assert.ok(out.axes.executionReadiness.multiUtility.blockingFlags.includes('dark_fiber_length_capped'));
  assert.ok(out.axes.executionReadiness.multiUtility.blockingFlags.includes('h2_row_length_capped'));
  // 120 km * 0.04 * 1 * 0.5 = 2.4 (nicht 500 km => 10)
  assert.equal(out.axes.bankability.multiUtility.byOption.darkFiber.eligibleInBaseMioY, 2.4);
  assert.equal(out.axes.bankability.multiUtility.byOption.darkFiber.eligibleInOptMioY, 4.08);
  assert.equal(out.axes.bankability.multiUtility.byOption.h2Co2Row.eligibleInOptMioY, 2.4);
});

test('MU-10 Dark-Fiber-IRU-Regel: ohne IRU kein Basisbeitrag, mit IRU nur Anteil mit Abschlag', () => {
  const noIru = evaluateFreeBuildPlan(withMu({
    darkFiber: { enabled: true, activeLengthKm: 100, contractedIruShare: 0, baseHaircut: 0.6, optHaircut: 0.85 }
  }));
  assert.equal(noIru.axes.bankability.multiUtility.cfadsBaseDeltaMioPerYear, 0);
  assert.equal(noIru.axes.bankability.multiUtility.byOption.darkFiber.eligibleInBaseMioY, 0);
  const withIru = evaluateFreeBuildPlan(withMu({
    darkFiber: { enabled: true, activeLengthKm: 100, contractedIruShare: 0.4, baseHaircut: 0.5, optHaircut: 0.85, netLeasePerKmYearMio: 0.04 }
  }, { corridors: [{ fromHubId: 'core_west', toHubId: 'hub_north', lengthKm: 100 }] }));
  assert.equal(withIru.axes.bankability.multiUtility.byOption.darkFiber.eligibleInBaseMioY, 0.8);
  assert.equal(withIru.axes.bankability.multiUtility.cfadsBaseDeltaMioPerYear, 0.8);
  assert.equal(withIru.axes.bankability.multiUtility.byOption.darkFiber.statusTag, 'contracted');
});

test('MU-11 Anti-Double-Counting: alle Optionen gleichzeitig aktiv, Kern-ENPV und Memos unverändert', () => {
  const base = evaluateFreeBuildPlan(baseInput());
  const out = evaluateFreeBuildPlan(withMu({
    darkFiber: { enabled: true, activeLengthKm: 100, contractedIruShare: 0.4, baseHaircut: 0.5, optHaircut: 0.85 },
    converterWasteHeat: { enabled: true, stations: [{ hubId: 'core_west', converterGw: 2, localNetworkDistanceKm: 8, offtakeContracted: true, annualNetLeaseMio: 1.2 }] },
    h2Co2Row: { enabled: true, reservedLengthKm: 100, commodity: 'h2', externalFidConfirmed: true, annualRowLeasePerKmMio: 0.04, optHaircut: 0.5, kksAssessmentStatus: 'verified' }
  }));
  assert.equal(out.multiUtilityInvariants.coreEnpvUnchanged, true);
  assert.equal(out.multiUtilityInvariants.noDoubleCountedHubPull, true);
  assert.equal(out.multiUtilityInvariants.baseDscrExcludesWasteHeatAndRow, true);
  assert.equal(out.multiUtilityInvariants.modelAssumptionsTagged, true);
  assert.equal(out.axes.systemImpact.multiUtilityMemo.includedInCoreFreightAndPower, false);
  assert.equal(out.axes.systemImpact.multiUtilityMemo.h2Co2BalanceIncluded, false);
  assert.equal(out.axes.regionalPull.multiUtilityMemo.additionalHubPullIncluded, false);
  assert.equal(out.axes.bankability.coreEnpvMioEur, base.axes.bankability.coreEnpvMioEur);
  assert.equal(out.axes.systemImpact.trucksShiftedPerDay, base.axes.systemImpact.trucksShiftedPerDay);
  assert.equal(out.axes.systemImpact.hvdcTransitGw, base.axes.systemImpact.hvdcTransitGw);
});

test('MU-12 SPV-Isolation: fremde Betreiber-/Störfallkosten werden fail-closed als violation markiert', () => {
  const out = evaluateFreeBuildPlan(withMu({
    converterWasteHeat: {
      enabled: true,
      stations: [{ hubId: 'core_west', converterGw: 2, localNetworkDistanceKm: 8, offtakeContracted: true, operatorCostMio: 5, sevesoIncidentReserve: 3 }]
    }
  }));
  assert.equal(out.axes.bankability.multiUtility.spvIsolationStatus, 'violation');
  assert.equal(out.multiUtilityInvariants.spvIsolationStatus, 'violation');
});

test('MU-13 Community-Verifier: Positiv-Fixture passiert, unzulässige Haircuts werden abgelehnt', () => {
  const tmpIndex = path.join(os.tmpdir(), `community-index-${process.pid}-${Date.now()}.json`);
  const valid = spawnSync(process.execPath, [
    'scripts/verify_community_run.mjs',
    '--input', 'tests/fixtures/sample_run_valid.json',
    '--index', tmpIndex
  ], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(valid.status, 0, valid.stderr + valid.stdout);
  assert.match(valid.stdout, /"status": "verified"/);
  const invalid = spawnSync(process.execPath, [
    'scripts/verify_community_run.mjs',
    '--input', 'tests/fixtures/sample_run_invalid_haircut.json',
    '--index', tmpIndex
  ], { cwd: ROOT, encoding: 'utf8' });
  assert.notEqual(invalid.status, 0, 'Manipulierte Haircut-/Pachtfelder müssen abgelehnt werden');
  assert.match(invalid.stderr, /Schema-Validierung fehlgeschlagen|unzulässiges Feld/);
});

test('MU-15 Community-Verifier: Commit-Bindung, vollständige claimed_summary und Duplikat-Schutz', () => {
  const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(head.status, 0, 'Git-HEAD muss für Commit-Bindung verfügbar sein');
  const commit = head.stdout.trim();
  const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/sample_run_valid.json'), 'utf8'));
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const run = (payload, extraArgs = []) => {
    const tmpFile = path.join(os.tmpdir(), `community-run-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
    const tmpIndex = path.join(os.tmpdir(), `community-index-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
    fs.writeFileSync(tmpFile, JSON.stringify(payload), 'utf8');
    try {
      return spawnSync(process.execPath, [
        'scripts/verify_community_run.mjs',
        '--input', tmpFile,
        '--index', tmpIndex,
        ...extraArgs
      ], { cwd: ROOT, encoding: 'utf8' });
    } finally {
      fs.rmSync(tmpFile, { force: true });
      fs.rmSync(tmpIndex, { force: true });
    }
  };

  const validWithCommit = clone(base);
  validWithCommit.engine_commit = commit;
  const accepted = run(validWithCommit, ['--verify-commit']);
  assert.equal(accepted.status, 0, accepted.stderr + accepted.stdout);
  assert.match(accepted.stdout, /"status": "verified"/);

  const wrongCommit = clone(base);
  wrongCommit.engine_commit = 'deadbee';
  const rejectedCommit = run(wrongCommit, ['--verify-commit']);
  assert.notEqual(rejectedCommit.status, 0);
  assert.match(rejectedCommit.stderr, /engine_commit/);

  const wrongRegional = clone(base);
  wrongRegional.claimed_summary.regional_pull.connected_hub_count = 250;
  const rejectedRegional = run(wrongRegional);
  assert.notEqual(rejectedRegional.status, 0);
  assert.match(rejectedRegional.stderr, /regional_pull\.connected_hub_count/);

  const wrongRisk = clone(base);
  wrongRisk.claimed_summary.execution_readiness.permitting_risk_level = 'elevated';
  const rejectedRisk = run(wrongRisk);
  assert.notEqual(rejectedRisk.status, 0);
  assert.match(rejectedRisk.stderr, /permitting_risk_level/);

  const duplicateCorridor = clone(base);
  duplicateCorridor.actions.push({ type: 'build_corridor', fromHubId: 'nbg_west', toHubId: 'regensburg_hafen' });
  const rejectedDuplicate = run(duplicateCorridor);
  assert.notEqual(rejectedDuplicate.status, 0);
  assert.match(rejectedDuplicate.stderr, /doppelte build_corridor-Action/);

  const selfLoop = clone(base);
  selfLoop.actions.push({ type: 'build_corridor', fromHubId: 'nbg_west', toHubId: 'nbg_west' });
  const rejectedSelfLoop = run(selfLoop);
  assert.notEqual(rejectedSelfLoop.status, 0);
  assert.match(rejectedSelfLoop.stderr, /dürfen nicht identisch sein/);

  const wrongRegionalType = clone(base);
  wrongRegionalType.claimed_summary.regional_pull.drain_hub_count = -1;
  const rejectedRegionalType = run(wrongRegionalType);
  assert.notEqual(rejectedRegionalType.status, 0);
  assert.match(rejectedRegionalType.stderr, /Ganzzahl im Bereich/);
});

test('MU-14 Alltagssprache: cockpitSummary enthält keine Fachkürzel', () => {
  const out = evaluateFreeBuildPlan(withMu({
    darkFiber: { enabled: true, activeLengthKm: 100, contractedIruShare: 0.4, baseHaircut: 0.5 },
    converterWasteHeat: { enabled: true, stations: [{ hubId: 'core_west', converterGw: 2, localNetworkDistanceKm: 8, offtakeContracted: true, annualNetLeaseMio: 1.2 }] },
    h2Co2Row: { enabled: true, reservedLengthKm: 100, commodity: 'h2', externalFidConfirmed: true, annualRowLeasePerKmMio: 0.04, kksAssessmentStatus: 'verified' }
  }));
  assert.equal(out.cockpitSummary.length, 3);
  for (const entry of out.cockpitSummary) {
    assert.equal(typeof entry.headline, 'string');
    const text = [entry.headline, entry.effectNote, entry.riskNote].join(' ');
    assert.equal(JARGON_RE.test(text), false, `Jargon im Cockpit-Text: ${text}`);
  }
});

test('3-Anker-Logistik und Brückenmechanik wirken strikt komponentenweise', () => {
  const plan = {
    hubs: ['a', 'b', 'c'],
    corridors: [
      { fromHubId: 'a', toHubId: 'b', lengthKm: 50 },
      { fromHubId: 'b', toHubId: 'c', lengthKm: 50 }
    ],
    anchors: { a: ['port'], b: ['rail_freight'] },
    multiUtility: {
      converterWasteHeat: {
        enabled: true,
        stations: [{ hubId: 'a', converterGw: 2, localNetworkDistanceKm: 10, offtakeContracted: true, annualNetLeaseMio: 1.2 }]
      }
    }
  };
  const single = evaluateFreeBuildPlan({ hubs: ['a', 'b'], corridors: [{ fromHubId: 'a', toHubId: 'b', lengthKm: 50 }], anchors: { a: ['port'] } });
  const out = evaluateFreeBuildPlan(plan);
  // single component => no bridge cost
  assert.equal(single.axes.bankability.componentCount, 1);
  assert.equal(single.axes.bankability.bridgeCostMioQ, 0);
  // two separate components => bridge cost 4.5 Mio €/Quarter
  const twoComps = evaluateFreeBuildPlan({
    hubs: ['a', 'b', 'c', 'd'],
    corridors: [{ fromHubId: 'a', toHubId: 'b', lengthKm: 50 }, { fromHubId: 'c', toHubId: 'd', lengthKm: 50 }],
    anchors: { a: ['port'] }
  });
  assert.equal(twoComps.axes.bankability.componentCount, 2);
  assert.equal(twoComps.axes.bankability.bridgeCostMioQ, 4.5);
  // second component without port/core is damped by 0.85; first with port is not
  const components = twoComps.axes.executionReadiness.logistics.components;
  assert.equal(components.find((c) => c.hubs.includes('a')).islandDamped, false);
  assert.equal(components.find((c) => c.hubs.includes('c')).islandDamped, true);
  assert.equal(components.find((c) => c.hubs.includes('c')).islandDampingFactor, 0.85);
  // anchors are per component: plan has plant in core? ensure multiUtility option is separate
  assert.equal(out.axes.executionReadiness.logistics.components[0].anchors.includes('port'), true);
  // four axes remain separated (no combined win score field)
  assert.deepEqual(Object.keys(out.axes).sort(), ['bankability', 'executionReadiness', 'regionalPull', 'systemImpact']);
});
