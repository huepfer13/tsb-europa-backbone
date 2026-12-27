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

test('game_solver: data/game_runs.json & data/game_pareto.json Schema 1.4.0, Invarianten, --check', async () => {
  const { execFileSync } = await import('node:child_process');
  const out = execFileSync(process.execPath, ['scripts/solve_game.mjs', '--objective', 'pareto', '--check'], { cwd: ROOT, encoding: 'utf8' });
  assert.match(out, /OK: data\/game_runs\.json \(576 Pfade\) & data\/game_pareto\.json deterministisch \(Schema 1\.4\.0/);
  const gr = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/game_runs.json'), 'utf8'));
  const gp = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/game_pareto.json'), 'utf8'));
  assert.equal(gr.provenance.evaluated_paths, 576);
  assert.equal(gr.runs.length, 576);
  assert.equal(new Set(gr.runs.map((r) => r.path)).size, 576);
  assert.match(gr.provenance.umd_sha256, /^[0-9a-f]{64}$/);
  assert.equal(gp.schema_version, '1.4.0');
  assert.deepEqual(Object.keys(gp).sort(), ['lever_dominance', 'pareto_frontier', 'provenance', 'rollout_bridge', 'schema_version', 'top_picks']);
  assert.equal(gp.provenance.evaluated_paths, 576);
  assert.equal(gp.provenance.pareto_count, gp.pareto_frontier.length);
  assert.equal(gp.provenance.baseline_version, 'v1.3.1');
  assert.match(gp.provenance.generated_at_utc, /^\d{4}-\d{2}-\d{2}T/);
  assert.match(gp.provenance.umd_sha256, /^[0-9a-f]{64}$/);
  assert.deepEqual(Object.keys(gp.top_picks).sort(), ['best_h2_free', 'lowest_funding_gap', 'top_dscr', 'top_nki']);
  assert.ok(!gp.top_picks.best_h2_free.risk_flags.includes('h2_open_research_question'));
  for (const key of ['top_nki', 'top_dscr', 'lowest_funding_gap']) {
    assert.ok(Array.isArray(gp.top_picks[key]) && gp.top_picks[key].length === 5);
  }
  const allowedFlags = new Set(['h2_open_research_question', 'uncoupled_stub', 'political_price_cap_dependency', 'high_public_funding_gap']);
  const checkEntry = (e, label) => {
    assert.equal(e.path.length, 5, label);
    assert.equal(e.replay_url, `game.html?path=${e.path.join(',')}`);
    assert.ok(Array.isArray(e.risk_flags) && e.risk_flags.every((f) => allowedFlags.has(f)));
    assert.equal(new Set(e.risk_flags).size, e.risk_flags.length);
    assert.ok(Number.isFinite(e.metrics.nki_mio_eur));
    assert.ok(Number.isFinite(e.metrics.bcr));
    assert.ok(e.metrics.min_dscr === null || Number.isFinite(e.metrics.min_dscr));
    assert.ok(Number.isFinite(e.metrics.tco_diff_discounted_mio_eur));
    assert.ok(e.metrics.funding_gap_pct >= 0 && e.metrics.funding_gap_pct <= 100);
  };
  for (const e of gp.pareto_frontier) { checkEntry(e, 'frontier'); assert.equal(e.is_pareto, true); }
  for (const key of ['top_nki', 'top_dscr', 'lowest_funding_gap']) for (const e of gp.top_picks[key]) checkEntry(e, key);
  checkEntry(gp.top_picks.best_h2_free, 'best_h2_free');
  // Tie-Breaker: NKI-Gleichstand darf nicht lexikografisch auf dominierte Pfade führen.
  assert.deepEqual(gp.top_picks.top_nki[0].path, ['C', 'C', 'C', 'B', 'C']);
  assert.equal(gp.top_picks.top_nki[0].is_pareto, true);
  assert.deepEqual(gp.top_picks.best_h2_free.path, ['C', 'C', 'C', 'B', 'C']);
  assert.deepEqual(gp.top_picks.best_h2_free.risk_flags.includes('h2_open_research_question'), false);
  // Schuldenfreie Pfade (R5=A) tragen min_dscr=null (N/A), keinen 0-Sentinel.
  const debtFree = gr.runs.filter((r) => r.path.endsWith(',A') || r.path.endsWith('A'));
  assert.ok(debtFree.length === 192, `erwartete 192 schuldenfreie Pfade, gefunden ${debtFree.length}`);
  for (const r of debtFree) assert.equal(r.min_dscr, null, `${r.path}: schuldenfreier Pfad muss min_dscr=null tragen`);
  const r5aRun = gr.runs.find((r) => r.path === 'C,C,C,A,A');
  assert.ok(r5aRun && r5aRun.min_dscr === null);
  assert.equal(gp.lever_dominance.length, 5);
  for (const round of gp.lever_dominance) {
    assert.ok(round.round_index >= 0 && round.round_index <= 4);
    assert.ok(round.options.length >= 3 && round.options.length <= 4);
    const sum = round.options.reduce((s, o) => s + o.top_decile_share_pct, 0);
    assert.ok(Math.abs(sum - 100) <= 0.1, `Dominanz-Summe Runde ${round.round_index + 1}: ${sum}`);
    for (const o of round.options) {
      assert.ok(Number.isFinite(o.mean_delta_nki_mio_eur));
      assert.ok(o.mean_delta_dscr === null || Number.isFinite(o.mean_delta_dscr));
      assert.equal(typeof o.is_no_regret, 'boolean');
    }
  }
  const r5 = gp.lever_dominance[4];
  assert.equal(r5.options.find((o) => o.option_id === 'A').mean_delta_dscr, null, 'R5=A schuldenfrei -> mean_delta_dscr null/N/A');
  assert.ok(Number.isFinite(r5.options.find((o) => o.option_id === 'B').mean_delta_dscr));
  assert.ok(Number.isFinite(r5.options.find((o) => o.option_id === 'C').mean_delta_dscr));
  const bridge = gp.rollout_bridge;
  assert.deepEqual(bridge.target_path, ['C', 'C', 'C', 'B', 'C']);
  assert.ok(gp.pareto_frontier.some((e) => e.path.join(',') === bridge.target_path.join(',')), 'Zielpfad muss auf der Pareto-Front liegen');
  assert.equal(bridge.steps.length, 5);
  const sumDelta = bridge.steps.reduce((s, st) => s + st.delta_nki_mio_eur, 0);
  assert.ok(Math.abs(bridge.baseline_metrics.nki_mio_eur + sumDelta - bridge.steps[4].cumulative_metrics.nki_mio_eur) <= 1e-3);
  assert.equal(bridge.steps[4].cumulative_metrics.nki_mio_eur, gp.top_picks.top_nki[0].metrics.nki_mio_eur);
  for (const st of bridge.steps) {
    assert.ok(
      Math.abs(st.delta_nki_mio_eur) > 1e-9 || Math.abs(st.delta_dscr) > 1e-9,
      `Schritt ${st.step_index} darf kein No-Op sein`
    );
  }
  // i18n coverage of all *_key values in all 7 languages
  const needed = new Set();
  for (const round of gp.lever_dominance) { needed.add(round.round_key); round.options.forEach((o) => needed.add(o.label_key)); }
  bridge.steps.forEach((s) => { needed.add(s.label_key); needed.add(s.rationale_key); });
  for (const lang of ['de', 'en', 'cs', 'pl', 'fr', 'it', 'nl']) {
    const ui = JSON.parse(fs.readFileSync(path.join(ROOT, `i18n/${lang}/ui.json`), 'utf8'));
    for (const key of needed) assert.ok(ui[key], `i18n/${lang}/ui.json: ${key} fehlt`);
  }
});
