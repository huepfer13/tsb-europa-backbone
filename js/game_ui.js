import {
  ROUNDS, configureGame, createInitialState, step, undo, replayPath,
  adviseOptions, serializePath, parsePath, forkBranch
} from './game_engine.mjs';

const clone = (o) => JSON.parse(JSON.stringify(o));
const params = new URLSearchParams(window.location.search);
const lang = ['de', 'en', 'cs', 'pl', 'fr', 'it', 'nl'].includes(params.get('lang')) ? params.get('lang') : 'de';
let ui = {};
let t = (key, fallback) => ui[key] || fallback || key;
let ctx = null;
let paretoData = null;
let state = null;
let runA = null;
let runB = null;
let assistOn = true;
let replaying = false;
const SAVED_KEY = 'tsbGameRuns.v1';
let savedRuns = [];

function fmt(v, digits = 1) {
  if (v === null || v === undefined || !Number.isFinite(Number(v))) return '–';
  try {
    return new Intl.NumberFormat(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(Number(v));
  } catch (e) {
    return Number(v).toFixed(digits).replace('.', ',');
  }
}
function signed(v, digits = 1) {
  if (v === null || v === undefined || !Number.isFinite(Number(v))) return '–';
  const s = fmt(Math.abs(Number(v)), digits);
  return (Number(v) < 0 ? '−' : Number(v) > 0 ? '+' : '') + s;
}
function applyStaticI18n() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (ui[key]) el.textContent = ui[key];
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    if (ui[key]) el.innerHTML = ui[key];
  });
}
function setKpi(name, text) {
  document.querySelectorAll(`[data-game-kpi="${name}"]`).forEach((el) => { el.textContent = text; });
}
function metricsText(m) {
  return `NKI ${fmt(m.nki_mio_eur, 1)} Mio. € · BCR ${fmt(m.bcr, 3)} · Min-DSCR ${m.min_dscr == null ? 'n/a' : fmt(m.min_dscr, 3)} · TCO-Diff ${fmt(m.tco_diff_discounted_mio_eur, 1)} Mio. € · Förderbedarf ${fmt(m.funding_gap_pct, 1)} %`;
}
function tagLabel(tag) {
  const map = {
    best_nki: 'game_tag_best_nki', best_bcr: 'game_tag_best_bcr', improves_dscr: 'game_tag_improves_dscr',
    nki_neutral: 'game_tag_nki_neutral', tco_neutral: 'game_tag_tco_neutral', lowers_capex: 'game_tag_lowers_capex',
    lowers_funding_gap: 'game_tag_lowers_funding', h2_risk_flag: 'game_tag_h2_risk', dem_retrace_flag: 'game_tag_dem_retrace',
    no_debt: 'game_tag_no_debt'
  };
  return t(map[tag] || tag, tag);
}
function updateUrl() {
  const p = new URLSearchParams(window.location.search);
  if (lang && lang !== 'de') p.set('lang', lang); else p.delete('lang');
  if (state.actions.length) p.set('path', serializePath(state)); else p.delete('path');
  const qs = p.toString();
  const next = window.location.pathname + (qs ? '?' + qs : '') + window.location.hash;
  window.history.replaceState(null, '', next);
}
function renderDeltas() {
  const box = document.getElementById('gameDeltas');
  if (!box) return;
  if (!state.delta) { box.innerHTML = ''; return; }
  const d = state.delta;
  const m = state.metrics;
  function beforeAfter(key, digits, unit = '') {
    const after = m[key];
    const delta = d[key];
    if (typeof after !== 'number') return 'n/a';
    const before = typeof delta === 'number' ? after - delta : after;
    return `${fmt(before, digits)}${unit} → ${fmt(after, digits)}${unit} (Δ ${signed(delta, digits)})`;
  }
  box.innerHTML = [
    `<div><strong>NKI:</strong> ${beforeAfter('nki_mio_eur', 1, ' Mio. €')}</div>`,
    `<div><strong>BCR:</strong> ${beforeAfter('bcr', 3)}</div>`,
    `<div><strong>Min-DSCR:</strong> ${beforeAfter('min_dscr', 3)}</div>`,
    `<div><strong>TCO-Diff:</strong> ${beforeAfter('tco_diff_discounted_mio_eur', 1, ' Mio. €')}</div>`,
    `<div><strong>Förderbedarf:</strong> ${beforeAfter('funding_gap_pct', 1, ' %')}</div>`
  ].join('');
}
function renderOptions() {
  const box = document.getElementById('gameOptions');
  const title = document.getElementById('gameRoundTitle');
  const counter = document.getElementById('gameRoundCounter');
  const roundEl = document.getElementById('gameRound');
  if (roundEl) roundEl.setAttribute('data-game-round-index', String(state.roundIndex));
  if (box) box.innerHTML = '';
  if (counter) counter.textContent = `${Math.min(state.roundIndex + 1, ROUNDS.length)} / ${ROUNDS.length}`;
  if (state.roundIndex >= ROUNDS.length) {
    if (title) title.textContent = t('game_completed', 'Alle 5 Runden abgeschlossen');
    if (box) {
      const p = document.createElement('p');
      p.className = 'game-completed';
      p.textContent = t('game_completed_hint', 'Wähle oben einen KI-Best-Run, springe in der Zeitreise zurück oder setze das Spiel zurück.');
      box.appendChild(p);
    }
    return;
  }
  const round = ROUNDS[state.roundIndex];
  if (title) title.textContent = t(round.title_key, round.id);
  const advice = assistOn ? adviseOptions(state, ctx) : [];
  const adviceById = {};
  for (const a of advice) adviceById[a.optionId] = a;
  for (const opt of round.options) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'game-option';
    btn.setAttribute('data-game-option', opt.id);
    btn.setAttribute('data-selected', 'false');
    const adv = adviceById[opt.id];
    const label = t(opt.label_key, opt.id);
    const note = t(opt.note_key, '');
    let html = `<strong>${opt.id} · ${label}</strong><br><small>${note}</small>`;
    if (adv) {
      const tags = adv.tags.map((tag) => `<span class="game-tag ${tag === 'h2_risk_flag' ? 'h2' : (tag.startsWith('best') || tag.startsWith('improves') ? 'good' : '')}">${tagLabel(tag)}</span>`).join('');
      html += `<div>${tags}</div><small>Δ NKI ${signed(adv.delta.nki_mio_eur, 1)} Mio. € · Δ DSCR ${adv.delta.min_dscr == null ? 'n/a' : signed(adv.delta.min_dscr, 3)} · Δ Förderbedarf ${adv.delta.funding_gap_pct == null ? 'n/a' : signed(adv.delta.funding_gap_pct, 1)} %</small>`;
    }
    btn.innerHTML = html;
    btn.addEventListener('click', () => { void selectOption(opt.id); });
    box.appendChild(btn);
  }
}
function renderHistory() {
  const box = document.getElementById('gameHistory');
  if (!box) return;
  box.innerHTML = '';
  // Buttons represent prefixes 0..n-1 (Undo-Ziele), n = number of applied actions.
  for (let i = 0; i < state.actions.length; i += 1) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-game-history-step', String(i));
    btn.textContent = `${t('game_history_prefix', 'Runde')} ${i + 1}: ${state.actions[i]}`;
    btn.addEventListener('click', () => { jumpTo(i); });
    box.appendChild(btn);
  }
}
function renderCompare() {
  const panel = document.getElementById('gameCompare');
  const aEl = document.getElementById('gameBranchA');
  const bEl = document.getElementById('gameBranchB');
  const dEl = document.getElementById('gameCompareDeltaNki');
  if (!panel || !aEl || !bEl || !dEl) return;
  if (!runA || !runB) {
    panel.classList.remove('visible');
    return;
  }
  aEl.textContent = `${t('game_branch_a', 'Run A')} · ${serializePath(runA.actions)} · ${metricsText(runA.metrics)}`;
  bEl.textContent = `${t('game_branch_b', 'Run B')} · ${serializePath(runB.actions)} · ${metricsText(runB.metrics)}`;
  const delta = Number(runB.metrics.nki_mio_eur) - Number(runA.metrics.nki_mio_eur);
  dEl.textContent = `${t('game_compare_delta_nki', 'Δ NKI (Run B − Run A)')}: ${signed(delta, 1)} Mio. €`;
  panel.classList.add('visible');
}
function renderMetrics() {
  const m = state.metrics;
  setKpi('nki', `${fmt(m.nki_mio_eur, 1)} Mio. €`);
  setKpi('bcr', fmt(m.bcr, 3));
  setKpi('min_dscr', m.min_dscr == null ? t('game_no_debt_short', 'n/a (schuldenfrei)') : fmt(m.min_dscr, 3));
  setKpi('tco_diff', `${fmt(m.tco_diff_discounted_mio_eur, 1)} Mio. €`);
  setKpi('funding_gap', `${fmt(m.funding_gap_pct, 1)} %`);
  setKpi('fnpv', `${fmt(m.fnpv_mio_eur, 1)} Mio. €`);
  setKpi('capex', `${fmt(m.capex_gross_mio_eur, 0)} Mio. €`);
  setKpi('served', `${fmt(m.served_lkw_per_day, 0)} / ${fmt(m.spilled_lkw_per_day, 0)}`);
}
function render() {
  renderMetrics();
  renderDeltas();
  renderOptions();
  renderHistory();
  renderCompare();
  const status = document.getElementById('gameStatus');
  if (status && !status.dataset.base) status.dataset.base = status.textContent;
}
function jumpTo(prefixLength) {
  if (replaying) return;
  runA = clone({ actions: state.actions, metrics: state.metrics, roundIndex: state.roundIndex, params: state.params, flags: state.flags });
  runB = null;
  state = undo(state, prefixLength, ctx);
  updateUrl();
  render();
}
async function selectOption(optionId) {
  if (replaying) return;
  if (state.roundIndex >= ROUNDS.length) return;
  state = step(state, optionId, ctx);
  if (runA) {
    runB = clone({ actions: state.actions, metrics: state.metrics, roundIndex: state.roundIndex, params: state.params, flags: state.flags });
  }
  updateUrl();
  render();
  if (!replaying) saveRun(true);
}
async function playBest(objective) {
  if (replaying || !paretoData) return;
  const keyMap = { nki: 'top_nki', bcr: 'top_nki', dscr: 'top_dscr', funding_gap: 'lowest_funding_gap' };
  const tp = (paretoData && paretoData.top_picks) || {};
  const rows = tp[keyMap[objective]] || [];
  const target = rows[0];
  if (!target) return;
  replaying = true;
  runA = null;
  runB = null;
  const actions = target.path.split(',');
  state = createInitialState(ctx);
  render();
  for (const actionId of actions) {
    await new Promise((r) => setTimeout(r, 120));
    state = step(state, actionId, ctx);
    updateUrl();
    render();
  }
  const status = document.getElementById('gameParetoStatus');
  if (status) status.textContent = `${objective}: ${target.path} · ${metricsText(target.metrics)}`;
  replaying = false;
}

function loadSaved() {
  try {
    const raw = window.localStorage.getItem(SAVED_KEY);
    savedRuns = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(savedRuns)) savedRuns = [];
  } catch (e) { savedRuns = []; }
}
function persistSaved() {
  try { window.localStorage.setItem(SAVED_KEY, JSON.stringify(savedRuns)); } catch (e) { /* storage unavailable */ }
}
function currentRunRecord() {
  return {
    path: serializePath(state),
    actions: clone(state.actions),
    metrics: clone(state.metrics),
    flags: clone(state.flags),
    replay_url: `game.html?path=${serializePath(state)}`,
    saved_at: new Date().toISOString()
  };
}
function saveRun(silent) {
  if (!state || !state.actions.length) return;
  loadSaved();
  const rec = currentRunRecord();
  const idx = savedRuns.findIndex((r) => r.path === rec.path);
  if (idx >= 0) savedRuns[idx] = rec; else savedRuns.push(rec);
  if (savedRuns.length > 50) savedRuns = savedRuns.slice(-50);
  persistSaved();
  renderSaved();
  if (!silent) {
    const st = document.getElementById('gameSavedStatus');
    if (st) st.textContent = t('game_saved_done', 'Run gespeichert.');
  }
}
function renderSaved() {
  const box = document.getElementById('gameSavedRuns');
  const st = document.getElementById('gameSavedStatus');
  if (!box) return;
  box.innerHTML = '';
  if (!savedRuns.length) {
    if (st) st.textContent = t('game_no_saved_runs', 'Noch keine gespeicherten Runs.');
    return;
  }
  const list = document.createElement('div');
  list.className = 'game-history';
  savedRuns.slice().reverse().forEach((r) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'game-btn';
    btn.textContent = `${r.path} · NKI ${fmt(r.metrics.nki_mio_eur, 1)} Mio. €`;
    btn.addEventListener('click', () => {
      if (replaying) return;
      void replayTo(r.actions);
    });
    list.appendChild(btn);
  });
  box.appendChild(list);
  if (st) st.textContent = `${savedRuns.length} Run(s) lokal gespeichert.`;
}
async function replayTo(actions) {
  replaying = true;
  runA = null; runB = null;
  state = createInitialState(ctx);
  const list = Array.isArray(actions) ? actions : String(actions || '').split(',').filter(Boolean);
  for (const actionId of list) {
    state = step(state, actionId, ctx);
    updateUrl();
    render();
  }
  replaying = false;
}
function directorKpiText(name) {
  const el = document.querySelector(`[data-game-kpi="${name}"]`);
  return el ? el.textContent : null;
}
function directorSnapshot() {
  const m = state.metrics;
  return {
    view: 'game',
    path: serializePath(state),
    actions: clone(state.actions),
    roundIndex: state.roundIndex,
    round: state.roundIndex,
    nextRound: state.roundIndex < ROUNDS.length ? state.roundIndex + 1 : null,
    metrics: clone(m),
    display: {
      nki: directorKpiText('nki'), bcr: directorKpiText('bcr'), min_dscr: directorKpiText('min_dscr'),
      tco_diff: directorKpiText('tco_diff'), funding_gap: directorKpiText('funding_gap'),
      fnpv: directorKpiText('fnpv'), capex: directorKpiText('capex'), served: directorKpiText('served')
    },
    flags: clone(state.flags),
    replay_url: `game.html?path=${serializePath(state)}`
  };
}
function directorReset(initialState) {
  runA = null; runB = null;
  const rawPath = initialState && Array.isArray(initialState.path) ? initialState.path.join(',') : (initialState && initialState.path ? String(initialState.path) : '');
  let acts = [];
  if (rawPath && rawPath.trim()) {
    try { acts = parsePath(rawPath); } catch (err) { acts = []; }
  }
  state = acts.length ? replayPath(acts, ctx) : createInitialState(ctx);
  updateUrl();
  render();
  return Promise.resolve();
}
function directorApplyAction(action) {
  if (!action || typeof action !== 'object') throw new Error('director: action-Objekt erforderlich');
  const type = action.type;
  if (type === 'show_baseline') {
    runA = null; runB = null;
    state = createInitialState(ctx);
    updateUrl(); render();
    return Promise.resolve();
  }
  if (type === 'select_option') {
    const round = Number(action.round);
    const option = String(action.option || '').toUpperCase();
    if (!Number.isInteger(round) || round < 1 || round > ROUNDS.length) throw new Error(`director: ungültige Runde ${action.round}`);
    if (!ROUNDS[round - 1].options.some((o) => o.id === option)) throw new Error(`director: ungültige Option ${option} in Runde ${round}`);
    let base = state;
    if (base.actions.length > round - 1) base = undo(base, round - 1, ctx);
    if (base.actions.length < round - 1) throw new Error(`director: Runde ${round} benötigt ${round - 1} vorherige Aktionen`);
    runA = null; runB = null;
    state = step(base, option, ctx);
    updateUrl(); render();
    return Promise.resolve();
  }
  if (type === 'jump_path') {
    let acts;
    if (Array.isArray(action.path)) acts = action.path.map((x) => String(x).toUpperCase());
    else acts = parsePath(String(action.path || ''));
    runA = null; runB = null;
    state = replayPath(acts, ctx);
    updateUrl(); render();
    return Promise.resolve();
  }
  if (type === 'pause' || type === 'toggle_panel' || type === 'focus_map') return Promise.resolve();
  throw new Error(`director: unbekannter Aktionstyp ${type}`);
}

async function init() {
  const [uiDe, uiLang, cm, pareto] = await Promise.all([
    fetch('i18n/de/ui.json', { cache: 'no-store' }).then((r) => r.json()),
    fetch(`i18n/${lang}/ui.json`, { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
    fetch('data/cost_model.json', { cache: 'no-store' }).then((r) => r.json()),
    fetch('data/game_pareto.json', { cache: 'no-store' }).then((r) => r.json()).catch(() => null)
  ]);
  ui = Object.assign({}, uiDe, uiLang || {});
  t = (key, fallback) => ui[key] || fallback || key;
  paretoData = pareto;
  document.documentElement.lang = lang;
  const sel = document.getElementById('gameLang');
  if (sel) {
    sel.value = lang;
    sel.addEventListener('change', () => {
      const p = new URLSearchParams(window.location.search);
      p.set('lang', sel.value);
      window.location.search = p.toString();
    });
  }
  applyStaticI18n();
  configureGame({ costModel: cm, econ: window.TSBEconomics });
  ctx = { costModel: cm, econ: window.TSBEconomics };
  state = createInitialState(ctx);
  const pathParam = new URLSearchParams(window.location.search).get('path');
  if (pathParam) {
    try {
      const acts = parsePath(pathParam);
      if (acts.length) state = replayPath(acts, ctx);
    } catch (err) {
      state = createInitialState(ctx);
    }
  }
  const assist = document.getElementById('gameAssistToggle');
  if (assist) {
    assist.checked = assistOn;
    assist.addEventListener('change', () => { assistOn = !!assist.checked; renderOptions(); });
  }
  document.querySelectorAll('[data-game-best]').forEach((btn) => {
    btn.addEventListener('click', () => { void playBest(btn.getAttribute('data-game-best')); });
  });
  const reset = document.getElementById('gameReset');
  if (reset) reset.addEventListener('click', () => {
    if (replaying) return;
    runA = null; runB = null;
    state = createInitialState(ctx);
    updateUrl();
    render();
  });
  loadSaved();
  renderSaved();
  const saveBtn = document.getElementById('gameSaveRun');
  if (saveBtn) saveBtn.addEventListener('click', () => saveRun(false));
  const exportBtn = document.getElementById('gameExportJson');
  if (exportBtn) exportBtn.addEventListener('click', () => {
    loadSaved();
    const area = document.getElementById('gameExportArea');
    if (area) area.value = JSON.stringify({ schema_version: '1.0', exported_at: new Date().toISOString(), runs: savedRuns }, null, 2);
  });
  const copyBtn = document.getElementById('gameCopyReplay');
  if (copyBtn) copyBtn.addEventListener('click', () => {
    const url = new URL(window.location.href);
    const p = new URLSearchParams();
    if (lang && lang !== 'de') p.set('lang', lang);
    p.set('path', serializePath(state));
    url.search = p.toString();
    const text = url.toString();
    const area = document.getElementById('gameExportArea');
    if (area) area.value = text;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        const st = document.getElementById('gameSavedStatus');
        if (st) st.textContent = t('game_copy_done', 'Replay-Link kopiert.');
      }).catch(() => {});
    }
  });
  const clearBtn = document.getElementById('gameClearRuns');
  if (clearBtn) clearBtn.addEventListener('click', () => {
    savedRuns = []; persistSaved(); renderSaved();
  });
  if (state.actions.length === ROUNDS.length) saveRun(true);
  render();
  if (params.get('director') === '1') {
    const { installDirector } = await import('./game_director.mjs');
    installDirector({
      reset: directorReset,
      applyAction: directorApplyAction,
      getSnapshot: directorSnapshot,
      label: (key, fallback) => t(key, fallback)
    });
  }
}
init().catch((err) => {
  const status = document.getElementById('gameStatus');
  if (status) status.textContent = `Fehler: ${err.message}`;
});
