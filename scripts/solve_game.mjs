#!/usr/bin/env node
// Headless exhaustive & Pareto solver for the deterministic TSB planning game.
// Persists data/game_runs.json (full 576-path ledger) and data/game_pareto.json (schema 1.4.0).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { configureGame, evaluateAllPaths, evaluatePath, rankPaths, paretoFrontier, ROUNDS } from '../js/game_engine.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const ECON = require(path.join(ROOT, 'js/economics.js'));
const costModel = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/cost_model.json'), 'utf8'));
configureGame({ costModel, econ: ECON });
const sha256 = (p) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, p))).digest('hex');
const canon = (obj) => {
  if (Array.isArray(obj)) return obj.map(canon);
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const k of Object.keys(obj).sort()) out[k] = canon(obj[k]);
    return out;
  }
  return obj;
};
const clone = (o) => JSON.parse(JSON.stringify(o));
const LANGS = ['de', 'en', 'cs', 'pl', 'fr', 'it', 'nl'];
const STABLE_DIGITS = 9;

// JSON artifacts must not depend on last-digit differences in platform libm/float
// formatting (review C1: Node 22 vs Node 24 differed by ~1e-13). Round finite
// floats to a fixed decimal grid before serialising, and compare with tolerance.
function stableFloats(value) {
  if (Array.isArray(value)) return value.map(stableFloats);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value)) out[key] = stableFloats(value[key]);
    return out;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    const rounded = Number(value.toFixed(STABLE_DIGITS));
    return Object.is(rounded, -0) ? 0 : rounded;
  }
  return value;
}

function stableArtifactText(obj) {
  return JSON.stringify(canon(stableFloats(obj)), null, 2) + '\n';
}

export function artifactsEqualWithTolerance(a, b, tolerance = 1e-9) {
  if (typeof a === 'number' && typeof b === 'number') {
    if (!Number.isFinite(a) || !Number.isFinite(b)) return a === b;
    return Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(a), Math.abs(b));
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((item, idx) => artifactsEqualWithTolerance(item, b[idx], tolerance));
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    if (ka.length !== kb.length || ka.some((k) => !Object.prototype.hasOwnProperty.call(b, k))) return false;
    return ka.every((k) => artifactsEqualWithTolerance(a[k], b[k], tolerance));
  }
  return a === b;
}

function parseArgs(argv) {
  const out = { objective: 'pareto', top: 5, format: 'table', out: null, check: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--check') out.check = true;
    else if (a === '--objective') out.objective = argv[++i];
    else if (a === '--top') out.top = Number(argv[++i]);
    else if (a === '--format') out.format = argv[++i];
    else if (a === '--out') out.out = argv[++i];
    else if (a.startsWith('--objective=')) out.objective = a.split('=')[1];
    else if (a.startsWith('--top=')) out.top = Number(a.split('=')[1]);
    else if (a.startsWith('--format=')) out.format = a.split('=')[1];
    else if (a.startsWith('--out=')) out.out = a.split('=')[1];
    else throw new Error(`Unbekanntes Argument: ${a}`);
  }
  return out;
}

function kpiMetrics(m) {
  const out = {
    nki_mio_eur: m.nki_mio_eur,
    bcr: m.bcr,
    // Schuldenfreie Pfade (z. B. R5=A: 100 % Zuschuss) haben keinen Schuldendienst -> N/A (null), kein 0-Sentinel.
    min_dscr: typeof m.min_dscr === 'number' && Number.isFinite(m.min_dscr) ? m.min_dscr : null,
    tco_diff_discounted_mio_eur: m.tco_diff_discounted_mio_eur,
    funding_gap_pct: m.funding_gap_pct
  };
  if (typeof m.nki_without_external_costs_mio_eur === 'number') out.nki_no_ext_mio_eur = m.nki_without_external_costs_mio_eur;
  return out;
}

function schemaRiskFlags(p) {
  const f = [];
  if (p.flags.includes('open_research_question')) f.push('h2_open_research_question');
  if (p.flags.includes('standalone')) f.push('uncoupled_stub');
  if (p.flags.includes('industrial_price_cap')) f.push('political_price_cap_dependency');
  if (p.metrics.funding_gap_pct >= 90) f.push('high_public_funding_gap');
  return f.filter((v, i) => f.indexOf(v) === i);
}

function runEntry(p, frontierSet) {
  return {
    path: p.path,
    replay_url: `game.html?path=${p.path}`,
    nki_mio_eur: p.metrics.nki_mio_eur,
    bcr: p.metrics.bcr,
    min_dscr: typeof p.metrics.min_dscr === 'number' && Number.isFinite(p.metrics.min_dscr) ? p.metrics.min_dscr : null,
    tco_diff_discounted_mio_eur: p.metrics.tco_diff_discounted_mio_eur,
    funding_gap_pct: p.metrics.funding_gap_pct,
    risk_flags: p.flags,
    is_pareto: frontierSet.has(p.path)
  };
}

function schemaEntry(p, frontierSet) {
  return {
    path: p.path.split(','),
    replay_url: `game.html?path=${p.path}`,
    is_pareto: frontierSet.has(p.path),
    risk_flags: schemaRiskFlags(p),
    metrics: kpiMetrics(p.metrics)
  };
}

function mean(arr) {
  return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
}

function buildLeverDominance(paths, frontierSet) {
  // Top-10-%-Auswahl mit demselben deterministischen Tie-Breaker wie top_nki/best_h2_free.
  const sorted = rankPaths(paths, 'nki', paths.length, { frontierSet, riskFlagsFn: schemaRiskFlags });
  const topCount = Math.max(1, Math.ceil(sorted.length * 0.10)); // Top-10 % = 58 von 576
  const topPaths = sorted.slice(0, topCount);
  const rounds = [];
  for (let r = 0; r < ROUNDS.length; r += 1) {
    const roundPaths = paths;
    const roundMeanNki = mean(roundPaths.map((p) => p.metrics.nki_mio_eur));
    // DSCR-Mittel nur über Pfade mit definiertem Schuldendienst (N/A = null ausschließen).
    const definedRoundDscr = roundPaths.map((p) => p.metrics.min_dscr).filter((v) => typeof v === 'number' && Number.isFinite(v));
    const roundMeanDscr = mean(definedRoundDscr);
    const options = ROUNDS[r].options.map((opt) => {
      const allOpt = roundPaths.filter((p) => p.actions[r] === opt.id);
      const topOpt = topPaths.filter((p) => p.actions[r] === opt.id);
      const share = topOpt.length / topCount;
      const nkiMean = mean(allOpt.map((p) => p.metrics.nki_mio_eur));
      const dscrVals = allOpt.map((p) => p.metrics.min_dscr).filter((v) => typeof v === 'number' && Number.isFinite(v));
      const dscrMean = mean(dscrVals);
      const meanDeltaDscr = dscrMean !== null && roundMeanDscr !== null ? Number((dscrMean - roundMeanDscr).toFixed(6)) : null;
      return {
        option_id: opt.id,
        label_key: opt.label_key,
        top_decile_share_pct: Number((share * 100).toFixed(6)),
        mean_delta_nki_mio_eur: Number((nkiMean - roundMeanNki).toFixed(4)),
        mean_delta_dscr: meanDeltaDscr,
        is_no_regret: share >= 0.95
      };
    });
    rounds.push({ round_index: r, round_key: ROUNDS[r].title_key, options });
  }
  return { top10PathCount: topCount, rounds };
}

function buildRolloutBridge(frontier) {
  // Zielpfad = NKI-optimaler Punkt der Pareto-Front (nicht modaler Top-10-%-Pfad).
  const targetPath = rankPaths(frontier, 'nki', 1)[0].path;
  const targetActions = targetPath.split(',');
  const baselineRaw = evaluatePath([]);
  const baselineNumeric = kpiMetrics(baselineRaw);
  const steps = [];
  let prevNki = baselineNumeric.nki_mio_eur;
  let prevDscr = baselineNumeric.min_dscr;
  for (let i = 0; i < targetActions.length; i += 1) {
    const prefix = targetActions.slice(0, i + 1);
    const raw = evaluatePath(prefix);
    const cum = kpiMetrics(raw);
    const actionDef = ROUNDS[i].options.find((o) => o.id === targetActions[i]);
    const deltaDscr = (typeof cum.min_dscr === 'number' && typeof prevDscr === 'number') ? cum.min_dscr - prevDscr : null;
    steps.push({
      step_index: i + 1,
      round_index: i,
      chosen_option_id: targetActions[i],
      label_key: actionDef.label_key,
      rationale_key: `game_rollout_rationale_${i + 1}`,
      delta_nki_mio_eur: cum.nki_mio_eur - prevNki,
      delta_dscr: deltaDscr,
      cumulative_metrics: cum
    });
    prevNki = cum.nki_mio_eur;
    prevDscr = cum.min_dscr;
  }
  return {
    baseline_metrics: baselineNumeric,
    target_path: targetActions,
    steps
  };
}

export function buildGameArtifacts(topN = 5) {
  const paths = evaluateAllPaths();
  const frontier = paretoFrontier(paths);
  const frontierSet = new Set(frontier.map((p) => p.path));
  const gitCommit = process.env.MODEL_COMMIT_SHA || (costModel.computed_results.chart_provenance || {}).commit_sha || '5afb785';
  const umdSha = sha256('js/power_simulation.js');
  const runsProv = {
    evaluated_paths: paths.length,
    git_commit: gitCommit,
    umd_sha256: umdSha,
    generated_by: 'scripts/solve_game.mjs',
    deterministic: true
  };
  const gpProv = {
    generated_at_utc: process.env.SOURCE_DATE_UTC || '2026-12-27T00:00:00Z',
    git_commit: gitCommit,
    umd_sha256: umdSha,
    evaluated_paths: paths.length,
    pareto_count: frontier.length,
    baseline_version: 'v1.3.1'
  };
  const runs = { schema_version: '1.4.0', provenance: runsProv, runs: paths.map((p) => runEntry(p, frontierSet)) };
  const lever = buildLeverDominance(paths, frontierSet);
  const rolloutBridge = buildRolloutBridge(frontier);
  const h2Free = paths.filter((p) => !p.flags.includes('open_research_question'));
  const rankOpts = { frontierSet, riskFlagsFn: schemaRiskFlags };
  const top = (obj, arr = paths) => rankPaths(arr, obj, topN, rankOpts);
  const pareto = {
    schema_version: '1.4.0',
    provenance: gpProv,
    pareto_frontier: frontier.map((p) => schemaEntry(p, frontierSet)),
    top_picks: {
      top_nki: top('nki').map((p) => schemaEntry(p, frontierSet)),
      top_dscr: top('dscr').map((p) => schemaEntry(p, frontierSet)),
      lowest_funding_gap: top('funding_gap').map((p) => schemaEntry(p, frontierSet)),
      best_h2_free: schemaEntry(top('nki', h2Free)[0], frontierSet)
    },
    lever_dominance: lever.rounds,
    rollout_bridge: rolloutBridge
  };
  return { runs, pareto, paths, frontier };
}

export function validateGameArtifacts(runs, pareto) {
  const errs = [];
  if (pareto.schema_version !== '1.4.0') errs.push('game_pareto schema_version != 1.4.0');
  if (!runs || !Array.isArray(runs.runs) || runs.runs.length !== 576) errs.push('game_runs muss 576 Pfade enthalten');
  if (pareto.provenance.evaluated_paths !== 576) errs.push('provenance.evaluated_paths != 576');
  if (pareto.provenance.pareto_count !== pareto.pareto_frontier.length) errs.push('provenance.pareto_count != pareto_frontier.length');
  if (pareto.top_picks.best_h2_free.risk_flags.includes('h2_open_research_question')) {
    errs.push('H2-Schutz verletzt: best_h2_free enthält h2_open_research_question');
  }
  const topNki = pareto.top_picks.top_nki;
  if (!topNki || !topNki.length) errs.push('top_picks.top_nki leer');
  else {
    if (topNki[0].path.join(',') !== 'C,C,C,B,C') errs.push(`top_nki[0] muss tie-break-robust C,C,C,B,C sein, ist ${topNki[0].path.join(',')}`);
    if (topNki[0].is_pareto !== true) errs.push('top_nki[0] muss Pareto-optimal sein');
  }
  if (pareto.top_picks.best_h2_free.path.join(',') !== 'C,C,C,B,C') {
    errs.push(`best_h2_free muss tie-break-robust C,C,C,B,C sein, ist ${pareto.top_picks.best_h2_free.path.join(',')}`);
  }
  for (const e of pareto.pareto_frontier) {
    if (e.metrics.min_dscr !== null && !Number.isFinite(e.metrics.min_dscr)) errs.push(`pareto_frontier ${e.path.join(',')}: min_dscr ungueltig`);
  }
  const bridge = pareto.rollout_bridge;
  const sumDelta = bridge.steps.reduce((s, st) => s + st.delta_nki_mio_eur, 0);
  const expectedNki = bridge.baseline_metrics.nki_mio_eur + sumDelta;
  const lastNki = bridge.steps[bridge.steps.length - 1].cumulative_metrics.nki_mio_eur;
  if (Math.abs(expectedNki - lastNki) > 1e-3) {
    errs.push(`Brücken-Konsistenz verletzt: baseline+Σdelta=${expectedNki} vs. letzte Stufe=${lastNki}`);
  }
  if (bridge.target_path.length !== 5 || bridge.steps.length !== 5) errs.push('rollout_bridge muss 5 Schritte haben');
  const targetKey = bridge.target_path.join(',');
  if (!pareto.pareto_frontier.some((e) => e.path.join(',') === targetKey)) errs.push('rollout_bridge.target_path muss auf der Pareto-Front liegen');
  if (topNki && topNki.length && targetKey !== topNki[0].path.join(',')) errs.push('rollout_bridge.target_path muss dem NKI-optimalen Pareto-Punkt (top_nki[0]) entsprechen');
  for (const st of bridge.steps) {
    if (Math.abs(st.delta_nki_mio_eur) < 1e-9 && (st.delta_dscr === null || Math.abs(st.delta_dscr) < 1e-9)) {
      errs.push(`rollout_bridge Schritt ${st.step_index} ist ein No-Op (ΔNKI=0 und ΔDSCR=0)`);
    }
  }
  if (pareto.lever_dominance.length !== 5) errs.push('lever_dominance muss 5 Runden haben');
  for (const round of pareto.lever_dominance) {
    const sum = round.options.reduce((s, o) => s + o.top_decile_share_pct, 0);
    if (Math.abs(sum - 100) > 0.1) errs.push(`Dominanz-Summe Runde ${round.round_index + 1} = ${sum} != 100 ±0,1`);
    for (const o of round.options) {
      if (o.mean_delta_nki_mio_eur === undefined || !Number.isFinite(o.mean_delta_nki_mio_eur)) errs.push('mean_delta_nki nicht endlich');
      if (o.mean_delta_dscr !== null && (o.mean_delta_dscr === undefined || !Number.isFinite(o.mean_delta_dscr))) errs.push('mean_delta_dscr weder endlich noch null (N/A)');
    }
  }
  // R5=A ist schuldenfrei -> mean_delta_dscr muss null (N/A) sein, nicht 0-Sentinel.
  const r5a = pareto.lever_dominance[4] && pareto.lever_dominance[4].options.find((o) => o.option_id === 'A');
  if (r5a && r5a.mean_delta_dscr !== null) errs.push('R5=A (schuldenfrei) muss mean_delta_dscr=null (N/A) tragen');
  const r5b = pareto.lever_dominance[4] && pareto.lever_dominance[4].options.find((o) => o.option_id === 'B');
  if (r5b && typeof r5b.mean_delta_dscr !== 'number') errs.push('R5=B muss definierten mean_delta_dscr tragen');
  // i18n coverage of all *_key values in all 7 languages
  const needed = new Set();
  for (const round of pareto.lever_dominance) {
    needed.add(round.round_key);
    for (const o of round.options) needed.add(o.label_key);
  }
  for (const step of bridge.steps) { needed.add(step.label_key); needed.add(step.rationale_key); }
  for (const lang of LANGS) {
    const p = path.join(ROOT, `i18n/${lang}/ui.json`);
    let ui;
    try { ui = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { errs.push(`i18n/${lang}/ui.json unlesbar`); continue; }
    for (const key of needed) {
      if (!ui[key]) errs.push(`i18n/${lang}/ui.json: Schlüssel ${key} fehlt`);
    }
  }
  return errs;
}

function fmt(v, d = 2) {
  if (v === null || v === undefined) return 'n/a';
  return Number(v).toFixed(d).replace('.', ',');
}

function tableOutput(entries) {
  const lines = ['path        NKI(Mio€)   BCR     Min-DSCR  TCO-Diff(Mio€)  Förderbedarf%  Pareto  Flags'];
  for (const e of entries) {
    const m = e.metrics;
    lines.push([
      e.path.join(',').padEnd(11),
      fmt(m.nki_mio_eur, 1).padStart(10),
      fmt(m.bcr, 3).padStart(7),
      fmt(m.min_dscr, 3).padStart(9),
      fmt(m.tco_diff_discounted_mio_eur, 1).padStart(15),
      fmt(m.funding_gap_pct, 1).padStart(14),
      String(e.is_pareto).padStart(7),
      e.risk_flags.join('|')
    ].join('  '));
  }
  return lines.join('\n');
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const objectives = ['nki', 'bcr', 'dscr', 'funding_gap', 'pareto'];
  if (!objectives.includes(args.objective)) throw new Error(`Unbekanntes Objective: ${args.objective}`);
  if (!Number.isInteger(args.top) || args.top < 1) throw new Error('--top muss positive Ganzzahl sein');
  const { runs, pareto, paths, frontier } = buildGameArtifacts(args.top);
  const invariantErrors = validateGameArtifacts(runs, pareto);
  if (invariantErrors.length) {
    console.error('FEHLER: semantische Invarianten verletzt:');
    for (const e of invariantErrors.slice(0, 30)) console.error(' -', e);
    process.exit(1);
  }
  const runsText = stableArtifactText(runs);
  const paretoText = stableArtifactText(pareto);
  const runsFile = path.join(ROOT, 'data/game_runs.json');
  const paretoFile = path.join(ROOT, 'data/game_pareto.json');
  if (args.check) {
    const curRuns = fs.existsSync(runsFile) ? fs.readFileSync(runsFile, 'utf8') : null;
    const curPareto = fs.existsSync(paretoFile) ? fs.readFileSync(paretoFile, 'utf8') : null;
    const same = (cur, expected, file) => {
      if (cur === expected) return true;
      if (cur === null) return false;
      try {
        return artifactsEqualWithTolerance(JSON.parse(cur), JSON.parse(expected), 1e-9);
      } catch (err) {
        console.error(`FEHLER: ${file} ist kein gültiges JSON: ${err.message}`);
        return false;
      }
    };
    if (!same(curRuns, runsText, 'data/game_runs.json')) { console.error('FEHLER: data/game_runs.json weicht von kanonischer Solver-Ausgabe ab (Toleranz 1e-9)'); process.exit(1); }
    if (!same(curPareto, paretoText, 'data/game_pareto.json')) { console.error('FEHLER: data/game_pareto.json weicht von kanonischer Solver-Ausgabe ab (Toleranz 1e-9)'); process.exit(1); }
    console.log(`OK: data/game_runs.json (${runs.runs.length} Pfade) & data/game_pareto.json deterministisch (Schema 1.4.0, ${pareto.provenance.pareto_count} Pareto-Punkte, Zielpfad ${pareto.rollout_bridge.target_path.join(',')}, UMD ${pareto.provenance.umd_sha256.slice(0, 12)}, Float-Toleranz 1e-9)`);
    return;
  }
  if (args.out) {
    fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
    fs.writeFileSync(args.out, paretoText);
  } else {
    fs.writeFileSync(runsFile, runsText);
    fs.writeFileSync(paretoFile, paretoText);
  }
  let selected;
  if (args.objective === 'pareto') {
    const fset = new Set(frontier.map((p) => p.path));
    selected = frontier.slice(0, args.top).map((p) => schemaEntry(p, fset));
  } else {
    const map = { nki: 'top_nki', bcr: 'bcr', dscr: 'top_dscr', funding_gap: 'lowest_funding_gap' };
    const key = map[args.objective];
    selected = key === 'bcr'
      ? rankPaths(paths, 'bcr', args.top).map((p) => schemaEntry(p, new Set(frontier.map((x) => x.path))))
      : pareto.top_picks[key].slice(0, args.top);
  }
  if (args.format === 'json') {
    process.stdout.write(JSON.stringify({
      objective: args.objective,
      evaluated_paths: runs.provenance.evaluated_paths,
      umd_sha256: runs.provenance.umd_sha256,
      results: selected
    }, null, 2) + '\n');
  } else {
    console.log(`Evaluierte Pfade: ${runs.provenance.evaluated_paths} | Objective: ${args.objective} | Pareto-Frontier: ${pareto.provenance.pareto_count}`);
    console.log(tableOutput(selected));
    console.log('Replay: ' + selected.map((e) => e.replay_url).join(' · '));
  }
  if (!args.out) console.log(`OK: data/game_runs.json (${runs.runs.length} Pfade) & data/game_pareto.json (Schema 1.4.0) geschrieben`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (err) { console.error('FEHLER:', err.message); process.exit(1); }
}
