import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { computePowerSimulation } from '../js/power_core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

const powerGrid = readJson('data/power_grid.json');
const liveSnapshot = readJson('data/live_snapshot.json');
const costModel = readJson('data/cost_model.json');

const RAW_RATE = process.env.COUPLING_DISCOUNT_RATE;
const DISCOUNT_RATE = RAW_RATE !== undefined && RAW_RATE !== '' && Number.isFinite(Number(RAW_RATE))
  ? Number(RAW_RATE)
  : 0.018;
const AUDIT_OUT = process.env.COUPLING_AUDIT_OUT;

function miniDiamondGrid(injections) {
  return {
    schema_version: 'fixture-mini-diamond',
    zones: [{ id: 'N1' }, { id: 'N2' }, { id: 'N3' }, { id: 'N4' }],
    ac_edges: [
      { id: 'AC_12A', from: 'N1', to: 'N2', capacity_gw: 2.0, reactance_pu: 0.12 },
      { id: 'AC_12B', from: 'N1', to: 'N2', capacity_gw: 2.0, reactance_pu: 0.12 },
      { id: 'AC_23', from: 'N2', to: 'N3', capacity_gw: 2.0, reactance_pu: 0.10 },
      { id: 'AC_34', from: 'N3', to: 'N4', capacity_gw: 2.0, reactance_pu: 0.10 },
      { id: 'AC_41', from: 'N4', to: 'N1', capacity_gw: 2.0, reactance_pu: 0.10 }
    ],
    injections: injections || { N1: 0, N2: 2, N3: -2, N4: 0 }
  };
}

function runMini(overrides = {}) {
  const injections = overrides.injections || { N1: 0, N2: 2, N3: -2, N4: 0 };
  return computePowerSimulation({
    grid: overrides.grid || miniDiamondGrid(injections),
    costModel,
    trafficState: null,
    snapshot: liveSnapshot,
    preset: 'wind_north',
    contingencies: overrides.contingencies !== undefined ? overrides.contingencies : ['AC_12A'],
    options: Object.assign({ discountRate: DISCOUNT_RATE }, overrides.options || {}),
    regime: overrides.regime || 'joint',
    n1Mode: overrides.n1Mode || 'lodf'
  });
}

function kclResidualFromFlowMap(result) {
  const balance = {};
  (result.nodeIds || []).forEach((id) => { balance[id] = Number(result.nodeInjections[id] || 0); });
  (result.edgeList || []).forEach((e) => {
    if (e.failed || !e.included) return;
    const f = Number(result.flows[e.id] || 0);
    if (balance[e.from] === undefined) return;
    if (balance[e.from] !== undefined) balance[e.from] -= f;
    if (balance[e.to] !== undefined) balance[e.to] += f;
  });
  return Math.max(0, ...Object.values(balance).map((v) => Math.abs(v)));
}

function exportAuditIfRequested() {
  if (!AUDIT_OUT) return;
  const result = computePowerSimulation({
    grid: powerGrid,
    costModel,
    trafficState: null,
    snapshot: liveSnapshot,
    preset: 'wind_north',
    contingencies: [],
    options: { stage: 5, discountRate: DISCOUNT_RATE, computeN1: false },
    regime: 'joint',
    n1Mode: 'lodf'
  });
  const identityResidual = result.coupling_rent_meur - (result.dW_joint - (result.dW_TSB + result.dW_HVDC));
  const audit = {
    schema_version: '1.0',
    metric: 'coupling_rent',
    preset: result.preset,
    stage: result.stage,
    discount_rate: DISCOUNT_RATE,
    coupling_rent_meur: result.coupling_rent_meur,
    dW_baseline: result.dW_baseline,
    dW_TSB: result.dW_TSB,
    dW_HVDC: result.dW_HVDC,
    dW_joint: result.dW_joint,
    dW_syn: result.dW_syn,
    identity_residual_meur: identityResidual,
    identity_ok: Math.abs(identityResidual) < 1e-3,
    coupling_rent_cost_synergy_meur: result.coupling_rent_cost_synergy_meur,
    coupling_rent_physical_interaction_meur: result.coupling_rent_physical_interaction_meur,
    coupling_rent_transport_capex_residual_meur: result.coupling_rent_transport_capex_residual_meur,
    coupling_rent_decomposition_residual_meur: result.coupling_rent_decomposition_residual_meur,
    double_counting_guard_ok: result.double_counting_guard.ok,
    ledger_invariants: result.double_counting_guard.invariants,
    cost_ledger_coupling_rent: result.cost_ledger.coupling_rent,
    cost_ledger_runs: Object.fromEntries(
      ['baseline', 'tsb_only', 'hvdc_only', 'joint'].map((key) => {
        const r = result.cost_ledger.runs[key];
        return [key, {
          welfare_meur: r.welfare_meur,
          annual_net_mio_eur: r.annual_net_mio_eur,
          pv_mio_eur: r.pv_mio_eur,
          physical_bases: r.physical_bases,
          shared_corridor_basis: r.shared_corridor_basis,
          basis_flags: r.basis_flags
        }];
      })
    ),
    counterfactuals: {
      baseline: {
        welfare_meur: result.counterfactuals.baseline.welfare_meur,
        annual_net_mio_eur: result.counterfactuals.baseline.annual_net_mio_eur,
        curtailment_mw: result.counterfactuals.baseline.curtailment_mw,
        eens_mwh: result.counterfactuals.baseline.eens_mwh
      },
      tsb_only: {
        welfare_meur: result.counterfactuals.tsb_only.welfare_meur,
        annual_net_mio_eur: result.counterfactuals.tsb_only.annual_net_mio_eur,
        curtailment_mw: result.counterfactuals.tsb_only.curtailment_mw,
        eens_mwh: result.counterfactuals.tsb_only.eens_mwh
      },
      hvdc_only: {
        welfare_meur: result.counterfactuals.hvdc_only.welfare_meur,
        annual_net_mio_eur: result.counterfactuals.hvdc_only.annual_net_mio_eur,
        curtailment_mw: result.counterfactuals.hvdc_only.curtailment_mw,
        eens_mwh: result.counterfactuals.hvdc_only.eens_mwh
      },
      joint: {
        welfare_meur: result.counterfactuals.joint.welfare_meur,
        annual_net_mio_eur: result.counterfactuals.joint.annual_net_mio_eur,
        curtailment_mw: result.counterfactuals.joint.curtailment_mw,
        eens_mwh: result.counterfactuals.joint.eens_mwh
      }
    },
    sector: result.sector,
    kpis: {
      curtailmentMw: result.kpis.curtailmentMw,
      selfSupplyPct: result.kpis.selfSupplyPct,
      avgHvdcUtilizationPct: result.kpis.avgHvdcUtilizationPct
    },
    snapshot_status: result.status,
    show_live_badge: result.show_live_badge,
    reference_flow_type: result.reference_flow_type
  };
  const absolute = path.resolve(process.cwd(), AUDIT_OUT);
  fs.mkdirSync(path.dirname(absolute), { recursive: true });
  fs.writeFileSync(absolute, JSON.stringify(audit, null, 2) + '\n', 'utf8');
}

exportAuditIfRequested();

test('Mini-Raute: KCL < 1e-6 GW, PTDF-Linearität und Superposition', () => {
  const base = runMini();
  assert.ok(base.kcl_max_residual_gw < 1e-6, `KCL max residual ${base.kcl_max_residual_gw}`);
  assert.ok(kclResidualFromFlowMap(base) < 1e-6);
  assert.ok(Math.abs(base.flows.AC_12A) > 1e-3, 'parallele Kante AC_12A muss Fluss tragen');

  const doubled = runMini({ injections: { N1: 0, N2: 4, N3: -4, N4: 0 } });
  const alt = runMini({ injections: { N1: 0, N2: -1, N3: 1, N4: 0 } });
  const sumGrid = miniDiamondGrid({ N1: 0, N2: 1, N3: -1, N4: 0 });
  const sum = runMini({ grid: sumGrid });

  for (const id of Object.keys(base.flows)) {
    assert.ok(Number.isFinite(base.flows[id]), `${id} endlich`);
    assert.ok(Math.abs(doubled.flows[id] - 2 * base.flows[id]) < 1e-9, `PTDF-Linearität ${id}`);
    assert.ok(Math.abs(sum.flows[id] - (base.flows[id] + alt.flows[id])) < 1e-9, `Superposition ${id}`);
  }
});

test('Mini-Raute: LODF vs. rebuild_b_red bei paralleler Kante < 1e-4 GW', () => {
  const lodf = runMini({ n1Mode: 'lodf', contingencies: ['AC_12A'] });
  const rebuilt = runMini({ n1Mode: 'rebuild_b_red', contingencies: ['AC_12A'] });
  const a = lodf.n1.results.AC_12A;
  const b = rebuilt.n1.results.AC_12A;
  assert.equal(lodf.n1.mode, 'lodf');
  assert.equal(rebuilt.n1.mode, 'rebuild_b_red');
  assert.equal(a.method, 'lodf');
  assert.equal(b.method, 'rebuild_b_red');
  let maxDiff = 0;
  for (const id of Object.keys(a.flows)) {
    assert.ok(Number.isFinite(a.flows[id]));
    assert.ok(Number.isFinite(b.flows[id]));
    maxDiff = Math.max(maxDiff, Math.abs(a.flows[id] - b.flows[id]));
  }
  assert.ok(maxDiff < 1e-4, `LODF vs rebuild max diff ${maxDiff}`);
  assert.equal(a.islanded, false);
  assert.ok(Number.isFinite(a.eens_mwh));
  assert.ok(Number.isFinite(b.eens_mwh));
  assert.equal(a.flows.AC_12A, 0);
  assert.ok(Math.abs(b.flows.AC_12A) < 1e-12);
});

test('Full Grid: Presets, N-1 (SuedLink + Konverterausfall), endliche Flüsse und EENS', () => {
  for (const preset of ['wind_north', 'solar_south', 'dunkelflaute', 'fallback']) {
    const res = computePowerSimulation({
      grid: powerGrid,
      costModel,
      trafficState: null,
      snapshot: liveSnapshot,
      preset,
      contingencies: [],
      options: { stage: 5, discountRate: DISCOUNT_RATE, computeN1: false },
      regime: 'joint',
      n1Mode: 'rebuild_b_red'
    });
    assert.ok(res.nodeIds.length === 23);
    assert.ok(res.kcl_max_residual_gw < 1e-6, `${preset} KCL ${res.kcl_max_residual_gw}`);
    assert.ok(Number.isFinite(res.curtailment_mw));
    assert.ok(Number.isFinite(res.eens_mwh));
    for (const value of Object.values(res.flows)) assert.ok(Number.isFinite(value), `${preset} Fluss endlich`);
  }

  for (const mode of ['lodf', 'rebuild_b_red']) {
    const res = computePowerSimulation({
      grid: powerGrid,
      costModel,
      trafficState: null,
      snapshot: liveSnapshot,
      preset: 'wind_north',
      contingencies: ['hvdc_suedlink', 'converter:cv_sl_n'],
      options: { stage: 5, discountRate: DISCOUNT_RATE, computeN1: true },
      regime: 'joint',
      n1Mode: mode
    });
    const n1 = res.n1.results;
    assert.ok(n1.hvdc_suedlink, `${mode}: SuedLink-Ergebnis`);
    assert.ok(n1.cv_sl_n, `${mode}: Konverterergebnis`);
    for (const key of ['hvdc_suedlink', 'cv_sl_n']) {
      const r = n1[key];
      assert.ok(r.finite !== false);
      assert.ok(Number.isFinite(r.eens_mwh));
      assert.ok(Number.isFinite(r.max_loading_pct));
      assert.ok(Number.isFinite(r.redispatch_mw));
      for (const value of Object.values(r.flows)) assert.ok(Number.isFinite(value));
    }
  }
});

test('cbet/cbpf-Fallback-Vertrag bei HTTP 503: kein Live-Badge, reference_flow_type cbpf', () => {
  const snapshot503 = {
    generated_at: '2026-12-25T16:53:47Z',
    source: 'Energy-Charts Test',
    status: 'fallback',
    fallback_reason: 'public_power[de] und cbet: HTTP Error 503: Service Unavailable',
    errors: ['public_power[de]: HTTPError: HTTP Error 503: Service Unavailable', 'cbet: HTTPError: HTTP Error 503: Service Unavailable'],
    cbet: { status: 'fallback', errors: ['cbet: HTTPError: HTTP Error 503: Service Unavailable'] },
    units: { generation: 'MW', exchange_cbet: 'GW', physical_flow_cbpf: 'GW' },
    sign_convention: 'import_positive_export_negative',
    countries: liveSnapshot.power_snapshot.countries
  };
  const res = computePowerSimulation({
    grid: powerGrid,
    costModel,
    trafficState: null,
    snapshot: snapshot503,
    preset: 'live',
    contingencies: [],
    options: { stage: 5, discountRate: DISCOUNT_RATE, computeN1: false },
    regime: 'joint',
    n1Mode: 'lodf'
  });
  assert.equal(res.status, 'fallback');
  assert.equal(res.show_live_badge, false);
  assert.equal(res.reference_flow_type, 'cbpf');
  assert.equal(res.snapshot.status, 'fallback');
  assert.equal(res.snapshot.show_live_badge, false);
  assert.equal(res.snapshot.reference_flow_type, 'cbpf');
  assert.equal(res.cbet_cbpf.status, 'fallback');
  assert.equal(res.cbet_cbpf.show_live_badge, false);
  assert.equal(res.cbet_cbpf.reference_flow_type, 'cbpf');
  assert.match(res.fallback_reason, /503|fallback/i);
  // lauffähige Simulation trotz 503
  assert.ok(res.edgeList.length > 0);
  assert.ok(res.kcl_max_residual_gw < 1e-6);
  for (const value of Object.values(res.flows)) assert.ok(Number.isFinite(value));
});

test('cbet/cbpf-Schema: ok-Vertrag und Einheiten-Tausch → fallback', () => {
  const okSnapshot = {
    generated_at: '2026-12-25T17:00:00Z',
    source: 'Energy-Charts Test',
    status: 'ok',
    units: { generation: 'MW', exchange_cbet: 'GW', physical_flow_cbpf: 'GW' },
    sign_convention: 'import_positive_export_negative',
    countries: {
      de: { wind_mw: 18500, solar_mw: 9000, cbet_net_gw: -3.2, cbpf_net_gw: -3.4, status: 'ok' },
      cz: { wind_mw: 600, solar_mw: 1800, cbet_net_gw: 1.1, cbpf_net_gw: 1.2, status: 'ok' },
      pl: { wind_mw: 2200, solar_mw: 3500, cbet_net_gw: -0.8, cbpf_net_gw: -0.7, status: 'ok' },
      fr: { wind_mw: 6500, solar_mw: 5000, cbet_net_gw: -2.0, cbpf_net_gw: -2.0, status: 'ok' },
      nl: { wind_mw: 4500, solar_mw: 2800, cbet_net_gw: -1.2, cbpf_net_gw: -1.2, status: 'ok' },
      at: { wind_mw: 1200, solar_mw: 1500, cbet_net_gw: 0.4, cbpf_net_gw: 0.4, status: 'ok' },
      ch: { wind_mw: 200, solar_mw: 1200, cbet_net_gw: 1.5, cbpf_net_gw: 1.5, status: 'ok' }
    }
  };
  const ok = computePowerSimulation({
    grid: powerGrid, costModel, trafficState: null, snapshot: okSnapshot, preset: 'live',
    contingencies: [], options: { stage: 5, discountRate: DISCOUNT_RATE, computeN1: false }, regime: 'joint', n1Mode: 'lodf'
  });
  assert.equal(ok.status, 'ok');
  assert.equal(ok.show_live_badge, true);
  assert.equal(ok.reference_flow_type, 'cbpf');
  assert.equal(ok.snapshot.de.wind_gw, 18.5);
  assert.equal(ok.snapshot.de.cbpf_net_gw, -3.4);

  const swapped = JSON.parse(JSON.stringify(okSnapshot));
  swapped.units.generation = 'GW'; // vertauschte Einheit -> Fallback
  const fb = computePowerSimulation({
    grid: powerGrid, costModel, trafficState: null, snapshot: swapped, preset: 'live',
    contingencies: [], options: { stage: 5, discountRate: DISCOUNT_RATE, computeN1: false }, regime: 'joint', n1Mode: 'lodf'
  });
  assert.equal(fb.status, 'fallback');
  assert.equal(fb.show_live_badge, false);
  assert.equal(fb.reference_flow_type, 'cbpf');
  assert.match(fb.fallback_reason, /unit_swap/);
});

test('Konverter-Sättigung: Drosselung, Curtailment > 0, Energiebilanz/KCL exakt', () => {
  const satGrid = {
    zones: [{ id: 'A' }, { id: 'B' }, { id: 'C' }],
    converters: [
      { id: 'cvA', kind: 'tsb_multi_terminal', stage: 1, zone: 'A', converter_gw: 0.1, battery_mwh: 0 },
      { id: 'cvB', kind: 'tsb_multi_terminal', stage: 1, zone: 'B', converter_gw: 0.1, battery_mwh: 0 }
    ],
    ac_edges: [
      { id: 'AC_AB', from: 'A', to: 'B', capacity_gw: 10, reactance_pu: 0.1 },
      { id: 'AC_BC', from: 'B', to: 'C', capacity_gw: 10, reactance_pu: 0.1 },
      { id: 'AC_CA', from: 'C', to: 'A', capacity_gw: 10, reactance_pu: 0.1 }
    ],
    hvdc_edges: [{ id: 'H_AB', from: 'cvA', to: 'cvB', capacity_gw: 5, reactance_pu: 0.1 }],
    tsb_hvdc_edges: [],
    injections: { A: 2, B: -1, C: -1 }
  };
  const res = computePowerSimulation({
    grid: satGrid, costModel, trafficState: null, snapshot: liveSnapshot, preset: 'wind_north',
    contingencies: [], options: { stage: 1, discountRate: DISCOUNT_RATE, computeN1: false }, regime: 'joint', n1Mode: 'lodf'
  });
  assert.ok(res.curtailment_mw > 0, `Curtailment ${res.curtailment_mw}`);
  assert.ok(res.kpis.curtailmentMw > 0);
  assert.ok(res.kcl_max_residual_gw < 1e-6, `KCL ${res.kcl_max_residual_gw}`);
  assert.ok(Math.abs(res.energy_balance.total_injection_gw) < 1e-9);
  assert.ok(Number.isFinite(res.flows.H_AB));
  assert.ok(Math.abs(res.flows.H_AB) <= 0.1 + 1e-9, 'HVDC-Transfer auf Konvertergrenze gedrosselt');
  assert.ok(res.converters.cvA.overloaded);
});

test('Vier Kontrafaktuale & Kopplungsrenten-Identität < 1e-3 Mio. €', () => {
  const res = computePowerSimulation({
    grid: powerGrid,
    costModel,
    trafficState: null,
    snapshot: liveSnapshot,
    preset: 'wind_north',
    contingencies: [],
    options: { stage: 5, discountRate: DISCOUNT_RATE, computeN1: false },
    regime: 'joint',
    n1Mode: 'lodf'
  });
  assert.equal(res.discount_rate, DISCOUNT_RATE);
  for (const key of ['baseline', 'tsb_only', 'hvdc_only', 'joint']) {
    assert.ok(res.counterfactuals[key], `Kontrafaktual ${key}`);
    assert.ok(Number.isFinite(res.counterfactuals[key].welfare_meur));
    assert.ok(Number.isFinite(res.counterfactuals[key].welfareMioEur === undefined ? res.counterfactuals[key].welfare_meur : res.counterfactuals[key].welfareMioEur));
  }
  const identity = res.coupling_rent_meur - (res.dW_joint - (res.dW_TSB + res.dW_HVDC));
  assert.ok(Math.abs(identity) < 1e-3, `Identität ${identity}`);
  assert.ok(Math.abs(res.dW_joint - (res.counterfactuals.joint.welfare_meur - res.counterfactuals.baseline.welfare_meur)) < 1e-6);
  assert.ok(Math.abs(res.dW_TSB - (res.counterfactuals.tsb_only.welfare_meur - res.counterfactuals.baseline.welfare_meur)) < 1e-6);
  assert.ok(Math.abs(res.dW_HVDC - (res.counterfactuals.hvdc_only.welfare_meur - res.counterfactuals.baseline.welfare_meur)) < 1e-6);

  // Monotonie im Sensitivitätsband 1,8 % → 3,0 % (Diskontierung verringert positive Kopplungsrente)
  const r18 = computePowerSimulation({
    grid: powerGrid, costModel, trafficState: null, snapshot: liveSnapshot, preset: 'wind_north', contingencies: [],
    options: { stage: 5, discountRate: 0.018, computeN1: false }, regime: 'joint', n1Mode: 'lodf'
  });
  const r30 = computePowerSimulation({
    grid: powerGrid, costModel, trafficState: null, snapshot: liveSnapshot, preset: 'wind_north', contingencies: [],
    options: { stage: 5, discountRate: 0.030, computeN1: false }, regime: 'joint', n1Mode: 'lodf'
  });
  assert.ok(Math.abs(r30.coupling_rent_meur) <= Math.abs(r18.coupling_rent_meur) + 1e-9);
  assert.ok(Math.abs(r30.coupling_rent_meur - r18.coupling_rent_meur) > 1e-6);
});

test('UMD-Kompatibilitätsschicht läuft ohne DOM (require/js/power_simulation.js)', async () => {
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  const legacy = require(path.join(ROOT, 'js', 'power_simulation.js'));
  assert.equal(typeof legacy.run, 'function');
  assert.equal(typeof legacy.solveDcPower, 'function');
  assert.equal(typeof legacy.computePowerSimulation, 'function');
  const result = legacy.run(
    powerGrid,
    { year: 2039, motorways: {}, edges: {}, terminals: {}, kpis: { tsbKm: 150 } },
    5,
    'wind_north',
    liveSnapshot,
    { powerEdges: ['hvdc_suedlink'], powerConverters: ['cv_sl_n'] }
  );
  assert.ok(result);
  assert.equal(result.preset, 'wind_north');
  assert.ok(result.edgeList.length > 0);
  assert.ok(result.converterList.length > 0);
  assert.ok(result.kcl_max_residual_gw < 1e-6);
  assert.ok(result.edges.hvdc_suedlink.failed);
  assert.ok(result.converters.cv_sl_n.failed);
});

// ---------------------------------------------------------------------------
// Welle 1 (F1/F3): Parität Core <-> UMD, Fallback-Override, Null-Injektion
// ---------------------------------------------------------------------------
test('F1: Core/UMD-Parität (computePowerSimulation vs. legacy.computePowerSimulation) auf Mini-Raute & Vollnetz', async () => {
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  const legacy = require(path.join(ROOT, 'js', 'power_simulation.js'));
  assert.equal(typeof legacy.computePowerSimulation, 'function');

  const cases = [
    {
      name: 'mini-diamond-lodf',
      input: {
        grid: miniDiamondGrid(), costModel, trafficState: null, snapshot: liveSnapshot,
        preset: 'wind_north', contingencies: ['AC_12A'], options: { discountRate: DISCOUNT_RATE },
        regime: 'joint', n1Mode: 'lodf'
      }
    },
    {
      name: 'mini-diamond-rebuild',
      input: {
        grid: miniDiamondGrid(), costModel, trafficState: null, snapshot: liveSnapshot,
        preset: 'solar_south', contingencies: ['AC_12A'], options: { discountRate: DISCOUNT_RATE },
        regime: 'joint', n1Mode: 'rebuild_b_red'
      }
    },
    ...['live', 'wind_north', 'solar_south', 'dunkelflaute', 'fallback'].map((preset) => ({
      name: `full-grid-${preset}`,
      input: {
        grid: powerGrid, costModel, trafficState: null, snapshot: liveSnapshot,
        preset, contingencies: [], options: { stage: 5, discountRate: DISCOUNT_RATE, computeN1: false },
        regime: 'joint', n1Mode: 'lodf'
      }
    }))
  ];

  for (const { name, input } of cases) {
    const core = computePowerSimulation(input);
    const umd = legacy.computePowerSimulation(input);
    for (const key of ['status', 'show_live_badge', 'reference_flow_type', 'preset', 'regime', 'n1_mode']) {
      assert.equal(umd[key], core[key], `${name}: ${key}`);
    }
    for (const key of ['dW_TSB', 'dW_HVDC', 'dW_joint', 'coupling_rent_meur', 'coupling_rent_mio_eur', 'curtailment_mw', 'eens_mwh', 'kcl_residual_gw']) {
      if (core[key] === undefined && umd[key] === undefined) continue;
      assert.ok(Number.isFinite(Number(core[key])) && Number.isFinite(Number(umd[key])), `${name}: ${key} endlich`);
      assert.ok(Math.abs(Number(core[key]) - Number(umd[key])) <= 1e-9, `${name}: Drift ${key}`);
    }
    for (const key of ['curtailmentMw', 'selfSupplyPct', 'avgHvdcUtilizationPct']) {
      assert.ok(Math.abs(Number(core.kpis[key]) - Number(umd.kpis[key])) <= 1e-9, `${name}: kpis.${key}`);
    }
    assert.deepEqual(Object.keys(umd.flows).sort(), Object.keys(core.flows).sort(), `${name}: Kantenmenge`);
    for (const edgeId of Object.keys(core.flows)) {
      assert.ok(Math.abs(Number(core.flows[edgeId]) - Number(umd.flows[edgeId])) <= 1e-9, `${name}: Fluss ${edgeId}`);
    }
    const n1Core = core.n1?.results || {};
    const n1Umd = umd.n1?.results || {};
    assert.deepEqual(Object.keys(n1Umd).sort(), Object.keys(n1Core).sort(), `${name}: N-1-Ergebnismenge`);
    for (const cid of Object.keys(n1Core)) {
      assert.ok(Math.abs(Number(n1Core[cid].eens_mwh) - Number(n1Umd[cid].eens_mwh)) <= 1e-9, `${name}: N-1 EENS ${cid}`);
    }
  }
});

test('F1.3-override: Fallback-Vertrag kappt cbet-Referenz auf cbpf (Core & UMD identisch)', async () => {
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  const legacy = require(path.join(ROOT, 'js', 'power_simulation.js'));
  const snapshotOverride = {
    status: 'fallback', http_status: 503, reference_flow_type: 'cbet',
    fallback_reason: 'HTTP 503 Service Unavailable'
  };
  const input = {
    grid: miniDiamondGrid(), costModel, trafficState: null, snapshot: snapshotOverride,
    preset: 'live', contingencies: [], options: { discountRate: DISCOUNT_RATE },
    regime: 'baseline', n1Mode: 'lodf'
  };
  for (const res of [computePowerSimulation(input), legacy.computePowerSimulation(input)]) {
    assert.equal(res.status, 'fallback');
    assert.equal(res.show_live_badge, false);
    assert.equal(res.reference_flow_type, 'cbpf');
    assert.ok(Number.isFinite(Number(res.coupling_rent_meur)));
    for (const value of Object.values(res.flows)) assert.ok(Number.isFinite(Number(value)));
  }
});

test('F3.4: Null-Injektion liefert Null-Flüsse, Null-Curtailment und Null-Kopplungsrente', () => {
  const zeroGrid = miniDiamondGrid({ N1: 0, N2: 0, N3: 0, N4: 0 });
  const res = computePowerSimulation({
    grid: zeroGrid, costModel, trafficState: null, snapshot: liveSnapshot,
    preset: 'wind_north', contingencies: [], options: { discountRate: DISCOUNT_RATE },
    regime: 'joint', n1Mode: 'lodf'
  });
  for (const [id, flow] of Object.entries(res.flows)) {
    assert.ok(Math.abs(Number(flow)) <= 1e-9, `Null-Injektion: Fluss ${id} = ${flow}`);
  }
  assert.ok(Math.abs(Number(res.curtailment_mw)) <= 1e-9, `curtailment ${res.curtailment_mw}`);
  assert.ok(Math.abs(Number(res.coupling_rent_meur)) <= 1e-9, `coupling_rent ${res.coupling_rent_meur}`);
  // dW-Einzelterme dürfen Capex-/PV-/Sektor-Effekte enthalten; die Kopplungsrente muss bei Null-Injektion dennoch 0 sein.
  const identityResidual = Number(res.coupling_rent_meur) - (Number(res.dW_joint) - (Number(res.dW_TSB) + Number(res.dW_HVDC)));
  assert.ok(Math.abs(identityResidual) <= 1e-3, `Identitätsresiduum ${identityResidual}`);
  assert.ok(Number.isFinite(Number(res.eens_mwh)));
  assert.equal(res.kcl_max_residual_gw < 1e-6, true);
});

// ---------------------------------------------------------------------------
// Welle 2: Eindeutiges Kosten-Ledger, Anti-Double-Counting, Fault-Injection
// ---------------------------------------------------------------------------
test('Welle 2: Kosten-Ledger-Identitäten, getrennte Basen und Kopplungsrenten-Zerlegung', () => {
  const res = computePowerSimulation({
    grid: powerGrid, costModel, trafficState: null, snapshot: liveSnapshot,
    preset: 'wind_north', contingencies: [],
    options: { stage: 5, discountRate: DISCOUNT_RATE, computeN1: false },
    regime: 'joint', n1Mode: 'lodf'
  });
  assert.ok(res.cost_ledger, 'cost_ledger fehlt');
  assert.equal(res.cost_ledger, res.ledger);
  assert.deepEqual(Object.keys(res.cost_ledger.runs).sort(), ['baseline', 'hvdc_only', 'joint', 'tsb_only']);
  assert.equal(res.double_counting_guard.ok, true);
  assert.deepEqual(res.double_counting_guard.violations, []);
  for (const value of Object.values(res.double_counting_guard.invariants)) assert.equal(value, true);

  const pvLines = ['transport_benefit', 'transport_opex', 'tsb_capex', 'grid_redispatch_cost', 'grid_eens_cost', 'shared_corridor_cost_synergy'];
  const annualLines = ['transport_benefit', 'transport_opex', 'grid_redispatch_cost', 'grid_eens_cost', 'shared_corridor_cost_synergy'];
  for (const key of ['baseline', 'tsb_only', 'hvdc_only', 'joint']) {
    const run = res.cost_ledger.runs[key];
    const pvSum = pvLines.reduce((sum, line) => sum + Number(run.pv_mio_eur[line] || 0), 0);
    const annualSum = annualLines.reduce((sum, line) => sum + Number(run.annual_mio_eur_per_year[line] || 0), 0);
    assert.ok(Math.abs(run.welfare_meur - pvSum) < 1e-3, `${key}: Wohlfahrts-Ledger-Identität ohne private PV-Zeile`);
    assert.ok(Math.abs(run.annual_net_mio_eur - annualSum) < 1e-3, `${key}: Jahres-Ledger-Identität ohne private PV-Zeile`);
    assert.ok(Math.abs(run.pv_mio_eur.sum_residual_meur) < 1e-3, `${key}: Summenresiduum`);
    assert.equal(run.pv_mio_eur.private_revenue_line_class, 'private_revenue_or_transfer');
    assert.equal(run.pv_mio_eur.welfare_excludes_private_revenue, true);
    assert.equal(run.pv_basis.included_in_welfare_core, false);
    assert.equal(run.basis_flags.traffic_benefit_includes_pv, false);
    assert.equal(run.basis_flags.redispatch_includes_island, false);
    assert.equal(run.basis_flags.shared_corridor_scope, 'joint_only');
    assert.ok(Math.abs(run.physical_bases.redispatch_basis_residual_mw) < 1e-3, `${key}: Curtailment-Basis`);
    if (key !== 'joint') {
      assert.ok(Math.abs(run.shared_corridor_basis.annual_saving_mio_eur_per_year) < 1e-9, `${key}: Kostensynergie darf nur im joint-Lauf stehen`);
    }
  }

  const coupling = res.cost_ledger.coupling_rent;
  assert.ok(Math.abs(coupling.identity_residual_meur) < 1e-3);
  assert.ok(Math.abs(coupling.decomposition_residual_meur) < 1e-3);
  assert.ok(Math.abs(res.coupling_rent_meur - (res.dW_joint - (res.dW_TSB + res.dW_HVDC))) < 1e-3);
  assert.ok(Math.abs(
    res.coupling_rent_meur -
    (coupling.cost_synergy_meur + coupling.physical_network_interaction_meur + coupling.transport_and_capex_residual_meur)
  ) < 1e-3);
  assert.ok(Math.abs(res.coupling_rent_cost_synergy_meur - coupling.cost_synergy_meur) < 1e-9);
  assert.ok(Math.abs(res.coupling_rent_physical_interaction_meur - coupling.physical_network_interaction_meur) < 1e-9);
  assert.ok(Math.abs(coupling.cost_synergy_meur - res.cost_ledger.runs.joint.pv_mio_eur.shared_corridor_cost_synergy) < 1e-3);
  assert.ok(Math.abs(res.coupling_rent_transport_capex_residual_meur) < 1e-3);
});

test('Welle 2: Fault-Injection erkennt Doppelzählung (Shared-Corridor, PV im Verkehrsnutzen, Insel-Redispatch)', () => {
  const baseInput = {
    grid: powerGrid, costModel, trafficState: null, snapshot: liveSnapshot,
    preset: 'wind_north', contingencies: [],
    options: { stage: 5, discountRate: DISCOUNT_RATE, computeN1: false },
    regime: 'joint', n1Mode: 'lodf'
  };
  const normal = computePowerSimulation(baseInput);
  assert.equal(normal.double_counting_guard.ok, true);

  // Fault 1: Kostensynergie fälschlich in allen Netzläufen
  const sharedFault = computePowerSimulation({
    ...baseInput,
    options: { ...baseInput.options, ledgerFaultInjection: 'shared_corridor_all_runs' }
  });
  assert.equal(sharedFault.double_counting_guard.ok, false);
  assert.ok(sharedFault.double_counting_guard.violations.includes('shared_corridor_only_joint'));
  assert.ok(sharedFault.cost_ledger.runs.hvdc_only.shared_corridor_basis.annual_saving_mio_eur_per_year > 0);

  // Fault 2: PV-Energiewert zusätzlich im Verkehrsnutzen
  const trafficWithPv = { kpis: { tsbKm: 150 }, motorways: {}, edges: {}, terminals: {} };
  const pvInput = { ...baseInput, trafficState: trafficWithPv };
  const pvNormal = computePowerSimulation(pvInput);
  assert.equal(pvNormal.double_counting_guard.ok, true);
  const pvFault = computePowerSimulation({
    ...pvInput,
    options: { ...pvInput.options, ledgerFaultInjection: 'pv_in_traffic' }
  });
  assert.equal(pvFault.double_counting_guard.ok, false);
  assert.ok(pvFault.double_counting_guard.violations.includes('pv_value_not_in_traffic'));
  assert.equal(pvFault.cost_ledger.runs.joint.basis_flags.traffic_benefit_includes_pv, true);
  const pvLine = pvNormal.cost_ledger.runs.joint.annual_mio_eur_per_year.pv_energy_value;
  assert.ok(pvLine > 0);
  assert.ok(
    pvFault.cost_ledger.runs.joint.annual_mio_eur_per_year.transport_benefit -
    pvNormal.cost_ledger.runs.joint.annual_mio_eur_per_year.transport_benefit >
    pvLine * 0.99
  );

  // Fault 3: Inselbilanz zusätzlich als Redispatch bepreist (Überlappung mit EENS)
  const islandGrid = {
    zones: [{ id: 'A' }, { id: 'B' }, { id: 'C' }],
    ac_edges: [{ id: 'AC_AB', from: 'A', to: 'B', capacity_gw: 2, reactance_pu: 0.1 }],
    injections: { A: 1, B: 0, C: -1 }
  };
  const islandInput = {
    grid: islandGrid, costModel, trafficState: null, snapshot: liveSnapshot,
    preset: 'wind_north', contingencies: [],
    options: { stage: 0, discountRate: DISCOUNT_RATE, computeN1: false },
    regime: 'joint', n1Mode: 'lodf'
  };
  const islandNormal = computePowerSimulation(islandInput);
  assert.ok(islandNormal.kpis.islandImbalanceMw > 0);
  assert.ok(islandNormal.eens_mwh > 0);
  assert.equal(islandNormal.double_counting_guard.ok, true);
  const islandFault = computePowerSimulation({
    ...islandInput,
    options: { ...islandInput.options, ledgerFaultInjection: 'island_double_count' }
  });
  assert.equal(islandFault.double_counting_guard.ok, false);
  assert.ok(islandFault.double_counting_guard.violations.includes('redispatch_eens_disjoint'));
  assert.ok(islandFault.double_counting_guard.violations.includes('curtailment_basis_exact'));
  assert.ok(islandFault.cost_ledger.runs.joint.physical_bases.redispatch_basis_residual_mw > 0);
});

test('Welle 2: PV-Energiewert = MWp × Volllaststunden, getrennt vom Verkehrsnutzen', () => {
  const trafficWithPv = { kpis: { tsbKm: 150 }, motorways: {}, edges: {}, terminals: {} };
  const res = computePowerSimulation({
    grid: powerGrid, costModel, trafficState: trafficWithPv, snapshot: liveSnapshot,
    preset: 'wind_north', contingencies: [],
    options: { stage: 5, discountRate: DISCOUNT_RATE, computeN1: false },
    regime: 'joint', n1Mode: 'lodf'
  });
  assert.equal(res.double_counting_guard.ok, true);
  const joint = res.cost_ledger.runs.joint;
  assert.ok(Math.abs(joint.pv_basis.capacity_mwp - 150) < 1e-9);
  assert.ok(Math.abs(joint.pv_basis.full_load_hours - 950) < 1e-9);
  assert.ok(Math.abs(joint.pv_basis.annual_generation_mwh - 142500) < 1e-6);
  assert.ok(Math.abs(joint.pv_basis.annual_value_mio_eur_per_year - 19.95) < 1e-9);
  assert.ok(Math.abs(joint.annual_mio_eur_per_year.pv_energy_value - 19.95) < 1e-6);
  assert.ok(Math.abs(joint.pv_mio_eur.pv_energy_value - 19.95 * joint.pv_factor) < 1e-3);
  assert.ok(Math.abs(joint.annual_mio_eur_per_year.transport_benefit - 191.394) < 1e-6);
  assert.equal(joint.basis_flags.traffic_benefit_includes_pv, false);
  assert.ok(Math.abs(res.cost_ledger.runs.hvdc_only.annual_mio_eur_per_year.pv_energy_value) < 1e-9);
  assert.ok(Math.abs(res.cost_ledger.runs.baseline.annual_mio_eur_per_year.pv_energy_value) < 1e-9);
  // Mit realem Sektor-/PV-Effekt muss die Zerlegung physische Netzinteraktion tatsächlich isolieren.
  assert.ok(Math.abs(res.coupling_rent_physical_interaction_meur) > 1e-6, 'physische Netzinteraktion muss ausgewiesen werden');
  assert.ok(Math.abs(res.coupling_rent_cost_synergy_meur) > 1e-6, 'Kostensynergie muss ausgewiesen werden');
  assert.ok(Math.abs(
    res.coupling_rent_meur -
    (res.coupling_rent_cost_synergy_meur + res.coupling_rent_physical_interaction_meur + res.coupling_rent_transport_capex_residual_meur)
  ) < 1e-3);
});

// ---------------------------------------------------------------------------
// Welle 3: Single Source of Truth – deterministischer Core->UMD-Generator
// ---------------------------------------------------------------------------
test('Welle 3: UMD-Adapter ist deterministisch aus power_core.mjs generiert (kein Drift)', async () => {
  const generator = await import(pathToFileURL(path.join(ROOT, 'scripts', 'build_power_umd.mjs')).href);
  const check = generator.checkUmdDrift();
  assert.equal(check.ok, true, check.message);
  assert.equal(check.expectedHash, check.actualHash);

  const coreSource = fs.readFileSync(path.join(ROOT, 'js', 'power_core.mjs'), 'utf8');
  const builtA = generator.buildUmdSource(coreSource);
  const builtB = generator.buildUmdSource(coreSource);
  assert.equal(builtA, builtB, 'Generatorausgabe muss deterministisch sein');
  assert.ok(builtA.includes('AUTOGENERIERT aus js/power_core.mjs'));
  assert.ok(builtA.includes(`SHA-256(js/power_core.mjs): ${check.coreHash}`));
  assert.ok(!/^\s*export\s/m.test(builtA), 'UMD-Adapter enthält keine ESM-Exporte');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsb-umd-drift-'));
  try {
    const tampered = path.join(tmpDir, 'power_simulation.js');
    const original = fs.readFileSync(path.join(ROOT, 'js', 'power_simulation.js'), 'utf8');
    fs.writeFileSync(tampered, original + '\n// absichtlicher Drift\n', 'utf8');
    const drift = generator.checkUmdDrift({ umdPath: tampered });
    assert.equal(drift.ok, false, 'Manipulierter Adapter muss als Drift erkannt werden');
    assert.match(drift.message, /DRIFT/);
    assert.notEqual(drift.actualHash, drift.expectedHash);
    assert.equal(generator.checkUmdDrift({ umdPath: path.join(tmpDir, 'fehlt.js') }).ok, false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
  assert.equal(generator.checkUmdDrift().ok, true, 'Echter Adapter bleibt unverändert');
});

test('pv_energy_value_excluded_from_welfare_core', () => {
  const trafficWithPv = { kpis: { tsbKm: 150 }, motorways: {}, edges: {}, terminals: {} };
  const res = computePowerSimulation({
    grid: powerGrid, costModel, trafficState: trafficWithPv, snapshot: liveSnapshot,
    preset: 'wind_north', contingencies: [],
    options: { stage: 5, discountRate: DISCOUNT_RATE, computeN1: false },
    regime: 'joint', n1Mode: 'lodf'
  });
  const joint = res.cost_ledger.runs.joint;
  const pvPv = joint.pv_mio_eur.pv_energy_value;
  assert.ok(pvPv > 0, 'PV-Energiewert muss als private Zeile ausgewiesen bleiben');
  assert.equal(joint.pv_mio_eur.private_revenue_line_class, 'private_revenue_or_transfer');
  assert.equal(joint.pv_mio_eur.welfare_excludes_private_revenue, true);
  const welfareOnly = ['transport_benefit', 'transport_opex', 'tsb_capex', 'grid_redispatch_cost', 'grid_eens_cost', 'shared_corridor_cost_synergy']
    .reduce((sum, k) => sum + Number(joint.pv_mio_eur[k] || 0), 0);
  assert.ok(Math.abs(joint.welfare_meur - welfareOnly) < 1e-3, 'Wohlfahrt W enthält pv_energy_value nicht');
  assert.ok(Math.abs(joint.welfare_meur - (welfareOnly + pvPv)) > 1, 'W darf nicht die private PV-Zeile enthalten');
  assert.equal(joint.pv_basis.line_class, 'private_revenue_or_transfer');
  assert.equal(res.double_counting_guard.invariants.private_revenue_not_in_welfare, true);
  assert.equal(joint.pv_basis.included_in_welfare_core, false);
});

test('coupling_rent_rejects_overlapping_stub_as_physical_proof', () => {
  const baseInput = {
    grid: powerGrid, costModel, trafficState: null, snapshot: liveSnapshot,
    preset: 'wind_north', contingencies: [],
    options: { stage: 5, discountRate: DISCOUNT_RATE, computeN1: false },
    regime: 'joint', n1Mode: 'lodf'
  };
  const stub = computePowerSimulation(baseInput);
  assert.equal(stub.welfare_traffic_mode, 'uncoupled_stub');
  assert.equal(stub.cost_ledger.welfare_traffic_mode, 'uncoupled_stub');
  assert.equal(stub.physical_coupling_proof_available, false);
  assert.equal(stub.headline_coupling_rent_eur, null);
  assert.equal(stub.cost_ledger.headline_coupling_rent_eur, null);
  const basis = stub.cost_ledger.runs.joint.shared_corridor_basis;
  assert.equal(basis.length_mode, 'minimum_spanning_forest_physical_km');
  assert.ok(basis.active_km < basis.raw_edge_sum_km, 'MST-Laenge muss unter der ueberlappenden Kantensumme liegen');
  assert.ok(basis.overlap_removed_km > 0);
  assert.equal(basis.headline_physical_proof_allowed, false);
  assert.ok(powerGrid.shared_corridor_synergy.default_mio_eur_per_km_year <= 0.02);
  assert.equal(powerGrid.shared_corridor_synergy.headline_coupling_rent_eur, null);
  assert.ok(Array.isArray(powerGrid.shared_corridor_synergy.range_mio_eur_per_km_year));

  // Leerer/inkompletter Traffic-State bleibt uncoupled_stub (B-06/M2) und liefert keinen physischen Kopplungsnachweis.
  const emptyTraffic = { kpis: { tsbKm: 150 }, motorways: {}, edges: {}, terminals: {} };
  const emptyRes = computePowerSimulation({ ...baseInput, trafficState: emptyTraffic });
  assert.equal(emptyRes.welfare_traffic_mode, 'uncoupled_stub');
  assert.equal(emptyRes.physical_coupling_proof_available, false);
  assert.equal(emptyRes.traffic_coupling.stub_reason, 'incomplete_or_empty_traffic_state');

  const validTraffic = {
    kpis: { tsbKm: 150 },
    motorways: { MW1: { servedLkw: 5760 } },
    edges: { E1: { loadLkw: 5760, km: 150 } },
    terminals: {},
    trafficCoupling: { requested_lkw_per_day: 10850, served_lkw_per_day: 5760 }
  };
  const live = computePowerSimulation({ ...baseInput, trafficState: validTraffic });
  assert.equal(live.welfare_traffic_mode, 'traffic_state');
  assert.equal(live.physical_coupling_proof_available, true);
  assert.ok(live.cost_ledger.runs.joint.shared_corridor_basis.active_km < live.cost_ledger.runs.joint.shared_corridor_basis.raw_edge_sum_km);
  // Verkehrsnutzen ist an bediente Menge (5.760), nicht an ungedeckelte Wunschmenge (10.850), gebunden.
  assert.ok(Math.abs(live.cost_ledger.runs.joint.annual_mio_eur_per_year.transport_benefit - 101.6064) < 1e-4);
});

test('traffic_coupling_adapter_coupled_and_stub_fallback', () => {
  const baseInput = {
    grid: powerGrid, costModel, trafficState: null, snapshot: liveSnapshot,
    preset: 'wind_north', contingencies: [],
    options: { stage: 5, discountRate: DISCOUNT_RATE, computeN1: false },
    regime: 'joint', n1Mode: 'lodf'
  };
  const stub = computePowerSimulation(baseInput);
  assert.equal(stub.traffic_coupling.mode, 'uncoupled_stub');
  assert.equal(stub.traffic_coupling.requested_lkw_per_day, null);
  assert.equal(stub.traffic_coupling.coupled_traffic_proof_available, false);
  assert.equal(stub.traffic_coupling.reserve_lkw_per_day, undefined, 'keine erfundene Restreserve 627');
  assert.equal(stub.traffic_coupling.corridor_lkw_per_day, undefined, 'kein inkonsistenter Korridorwert 12.508');
  assert.equal(stub.traffic_coupling.capacity_lkw_per_day, 5760);
  // Inkompletter State (nur trafficCoupling, keine motorways/edges) bleibt Stub.
  const incomplete = { kpis: { tsbKm: 150 }, trafficCoupling: { requested_lkw_per_day: 10850 } };
  const incompleteRes = computePowerSimulation({ ...baseInput, trafficState: incomplete });
  assert.equal(incompleteRes.traffic_coupling.mode, 'uncoupled_stub');
  assert.equal(incompleteRes.traffic_coupling.stub_reason, 'incomplete_or_empty_traffic_state');
  assert.equal(incompleteRes.physical_coupling_proof_available, false);
  // Gekoppelter State: served wird auf Kapazität gedeckelt; spill = requested - served.
  const traffic = {
    kpis: { tsbKm: 150 },
    motorways: { MW1: { servedLkw: 5760 } },
    edges: { E1: { loadLkw: 5760, km: 150 } },
    terminals: {},
    trafficCoupling: { requested_lkw_per_day: 10850, served_lkw_per_day: 5760 }
  };
  const coupled = computePowerSimulation({ ...baseInput, trafficState: traffic });
  assert.equal(coupled.traffic_coupling.mode, 'coupled_traffic_state');
  assert.equal(coupled.traffic_coupling.requested_lkw_per_day, 10850);
  assert.equal(coupled.traffic_coupling.served_lkw_per_day, 5760);
  assert.equal(coupled.traffic_coupling.spilled_lkw_per_day, 5090);
  assert.equal(coupled.traffic_coupling.coupled_traffic_proof_available, true);
  assert.equal(coupled.traffic_coupling.traffic_benefit_basis, 'served_lkw_per_day');
  assert.equal(coupled.physical_coupling_proof_available, true);
  // Überschreitung von served > Kapazität wird auf 5.760 gedeckelt, Benefit bleibt served-gebunden.
  const overServed = {
    kpis: { tsbKm: 150 },
    motorways: { MW1: { servedLkw: 5760 } },
    edges: { E1: { loadLkw: 5760, km: 150 } },
    terminals: {},
    trafficCoupling: { requested_lkw_per_day: 10850, served_lkw_per_day: 99999 }
  };
  const overRes = computePowerSimulation({ ...baseInput, trafficState: overServed });
  assert.equal(overRes.traffic_coupling.served_lkw_per_day, 5760);
  assert.equal(overRes.traffic_coupling.spilled_lkw_per_day, 5090);
});
