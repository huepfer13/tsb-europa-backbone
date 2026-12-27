import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import {
  ROUNDS, configureGame, createInitialState, step, undo, forkBranch,
  evaluatePath, evaluateAllPaths, adviseOptions, serializePath, parsePath,
  replayPath, solveGame, paretoFrontier
} from '../js/game_engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const ECON = require('../js/economics.js');
const costModel = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/cost_model.json'), 'utf8'));
configureGame({ costModel, econ: ECON });

const ALL_KEYS = ['nki_mio_eur', 'nki_without_external_costs_mio_eur', 'bcr', 'min_dscr', 'fnpv_mio_eur',
  'funding_gap_pct', 'tco_diff_discounted_mio_eur', 'capex_gross_mio_eur', 'opex_mio_eur_per_year',
  'served_lkw_per_day', 'spilled_lkw_per_day', 'energy_cost_mio_eur_per_year'];

function assertFiniteMetrics(m, label) {
  for (const k of ALL_KEYS) {
    assert.ok(k in m, `${label}: ${k} fehlt`);
    const v = m[k];
    assert.ok(v === null || (typeof v === 'number' && Number.isFinite(v)), `${label}.${k} ungültig: ${v}`);
  }
}

test('game_engine: 5 Runden mit 4/4/4/3/3 Optionen = 576 Pfade', () => {
  assert.equal(ROUNDS.length, 5);
  assert.deepEqual(ROUNDS.map((r) => r.options.length), [4, 4, 4, 3, 3]);
  assert.equal(ROUNDS.reduce((a, r) => a * r.options.length, 1), 576);
  const all = evaluateAllPaths();
  assert.equal(all.length, 576);
  for (const p of all) {
    assertFiniteMetrics(p.metrics, p.path);
    assert.ok(p.metrics.funding_gap_pct >= 0 && p.metrics.funding_gap_pct <= 100);
  }
});

test('game_engine: Deterministischer Pfad = bit-identisches Ergebnis', () => {
  const pathIds = ['A', 'B', 'A', 'B', 'A'];
  const a = evaluatePath(pathIds);
  const b = evaluatePath(pathIds);
  assert.deepEqual(a, b);
  assert.equal(JSON.stringify(a), JSON.stringify(b));
  const s1 = replayPath('A,B,A,B,A');
  const s2 = replayPath(pathIds);
  assert.equal(JSON.stringify(s1), JSON.stringify(s2));
  assert.deepEqual(s1.actions, pathIds);
  assert.equal(serializePath(s1), 'A,B,A,B,A');
  assert.deepEqual(parsePath('?path=A,B,A,B,A'), pathIds);
  assert.deepEqual(parsePath(serializePath(s1)), pathIds);
  // Basis entspricht kanonischer P1-Referenz
  const base = evaluatePath([]);
  assert.ok(Math.abs(base.nki_mio_eur - costModel.computed_results.p1_reference_default.nki_pv_60_mio_eur) < 0.1);
  assert.ok(Math.abs(base.bcr - costModel.computed_results.p1_reference_default.bcr) < 0.002);
});

test('game_engine: Undo/Fork unveränderlich und Branch-Vergleich', () => {
  const full = replayPath('A,B,C,B,A');
  const snapshot = JSON.stringify(full);
  const back = undo(full, 1);
  assert.equal(back.roundIndex, 1);
  assert.deepEqual(back.actions, ['A']);
  assert.equal(JSON.stringify(full), snapshot, 'undo darf Original-State nicht mutieren');
  const alt = step(back, 'C');
  assert.deepEqual(alt.actions, ['A', 'C']);
  assert.equal(JSON.stringify(full), snapshot, 'neue Wahl darf alten Branch nicht ändern');
  assert.notEqual(alt.metrics.nki_mio_eur, full.metrics.nki_mio_eur);
  const forked = forkBranch(full, 'B');
  assert.equal(forked.branch, 'B');
  assert.deepEqual(forked.forkOf.actions, full.actions);
  assert.equal(JSON.stringify(full), snapshot);
  // History-Stack unveränderlich (deep clone)
  const firstHist = JSON.stringify(full.history);
  alt.history[0].metrics.nki_mio_eur = 123456789;
  assert.equal(JSON.stringify(full.history), firstHist);
});

test('game_engine: HVDC-Kofinanzierung ist NKI- und TCO-neutral', () => {
  const all = evaluateAllPaths();
  const byPath = new Map(all.map((p) => [p.path, p]));
  let checked = 0;
  for (const p of all) {
    if (p.actions[3] !== 'A') continue;
    const altActions = p.actions.slice();
    altActions[3] = 'B';
    const q = byPath.get(altActions.join(','));
    assert.ok(q, `Partnerpfad fehlt zu ${p.path}`);
    assert.ok(Math.abs(p.metrics.nki_mio_eur - q.metrics.nki_mio_eur) < 1e-9, `${p.path}: HVDC ändert NKI`);
    assert.ok(Math.abs(p.metrics.tco_diff_discounted_mio_eur - q.metrics.tco_diff_discounted_mio_eur) < 1e-9, `${p.path}: HVDC ändert TCO`);
    assert.ok(Math.abs(p.metrics.bcr - q.metrics.bcr) < 1e-12);
    checked += 1;
  }
  assert.ok(checked >= 100);
});

test('game_engine: KI-Assistenz 1-Schritt-Lookahead mit Tags und Delta', () => {
  const initial = createInitialState();
  const adv = adviseOptions(initial);
  assert.equal(adv.length, 4);
  for (const row of adv) {
    assert.ok(row.optionId && Array.isArray(row.tags) && row.metrics && row.delta);
    assertFiniteMetrics(row.metrics, `advise.${row.optionId}`);
    assert.ok(row.tags.includes('best_nki') || row.delta.nki_mio_eur <= 0);
  }
  assert.ok(adv.some((r) => r.tags.includes('h2_risk_flag')), 'H2-Forschungspfad braucht Risiko-Flag');
  assert.ok(adv.some((r) => r.tags.includes('best_nki')));
  const s2 = replayPath('C,C');
  const adv2 = adviseOptions(s2);
  assert.equal(adv2.length, 4);
  assert.ok(adv2.some((r) => r.tags.includes('lowers_capex') || r.tags.includes('improves_dscr') || r.tags.includes('best_nki')));
  assert.deepEqual(adviseOptions(s2), adv2, 'Assistenz deterministisch');
});

test('game_engine: Solver exportiert objektive Ranglisten und Pareto-Frontier', () => {
  const res = solveGame(undefined, { objective: 'pareto', top: 5 });
  assert.equal(res.evaluated_paths, 576);
  assert.ok(res.top.length >= 1 && res.top.length <= 5);
  assert.ok(res.pareto_frontier.length >= 1);
  for (const key of ['nki', 'bcr', 'dscr', 'funding_gap']) {
    assert.ok(Array.isArray(res.objective_rankings[key]));
    assert.equal(res.objective_rankings[key].length, 5);
  }
  assert.deepEqual(res.pareto_frontier, paretoFrontier(evaluateAllPaths()));
  for (const p of res.top) {
    assert.ok(/^[A-D](,[A-D]){4}$/.test(p.path));
    assertFiniteMetrics(p.metrics, p.path);
  }
});
