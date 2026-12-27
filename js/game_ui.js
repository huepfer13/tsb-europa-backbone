import {
  ROUNDS, configureGame, createInitialState, step, undo, replayPath,
  adviseOptions, serializePath, parsePath, forkBranch
} from './game_engine.mjs';
import { evaluateCampaign } from './game_campaign.mjs';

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
let campaignData = null;
let campaignState = null;
let calibrationSurrogate = null;
let activeMode = 'campaign';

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
  document.querySelectorAll('[data-i18n-label]').forEach((el) => {
    const key = el.getAttribute('data-i18n-label');
    if (ui[key]) el.setAttribute('aria-label', ui[key]);
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const key = el.getAttribute('data-i18n-title');
    if (ui[key]) el.setAttribute('title', ui[key]);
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

/* ------------------------------------------------------------------------
   Campaign mode: Baulos für Baulos (separate deterministic campaign engine)
   ------------------------------------------------------------------------ */
function setCampaignText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}
function setCampaignBar(id, pct) {
  const el = document.getElementById(id);
  if (el) el.style.width = `${Math.max(0, Math.min(100, pct))}%`;
}
function setCampaignCardTone(id, tone) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('tone-good', 'tone-mid', 'tone-bad', 'tone-neutral');
  el.classList.add(`tone-${tone}`);
}
function renderCampaignCockpit() {
  if (!campaignState || !campaignData) return;
  const m = campaignState.metrics;
  const d = campaignData.display || {};
  // 1) Overall balance in € bn + simple traffic light
  const balance = Number(m.balance_mrd);
  const balanceTone = balance < d.balance_red_below_mrd ? 'bad'
    : (balance <= d.balance_green_above_mrd ? 'mid' : 'good');
  const balanceSubKey = balanceTone === 'bad' ? 'campaign_cockpit_balance_sub_bad'
    : (balanceTone === 'mid' ? 'campaign_cockpit_balance_sub_mid' : 'campaign_cockpit_balance_sub_good');
  setCampaignText('campaignBalanceValue', `${fmt(balance, 1)} Mrd. €`);
  setCampaignText('campaignBalanceSub', t(balanceSubKey, ''));
  setCampaignCardTone('campaignCardBalance', balanceTone);
  setCampaignBar('campaignBalanceBar', ((balance - (-10)) / 10) * 100);

  // 2) Treasury / taxpayer share + plain-language cash status
  const share = Number(m.state_share_pct);
  let financeKey = 'campaign_cockpit_finance_status_credit';
  let financeTone = 'good';
  if (share === 100) {
    financeKey = 'campaign_cockpit_finance_status_state100';
    financeTone = 'mid';
  } else if (share >= 90) {
    financeKey = 'campaign_cockpit_finance_status_not_self';
    financeTone = 'mid';
  }
  setCampaignText('campaignFinanceValue', `${fmt(share, 0)} %`);
  setCampaignText('campaignFinanceSub', t(financeKey, ''));
  setCampaignCardTone('campaignCardFinance', financeTone);
  setCampaignBar('campaignFinanceBar', share);

  // 3) Trucks off the road (target band 0..12,000 trucks/day)
  const trucks = Number(m.trucks_off_road);
  const targetMax = (campaignData.bounds && campaignData.bounds.trucks_off_road_target_max) || 12000;
  const truckTone = trucks >= 7000 ? 'good' : (trucks >= 3500 ? 'mid' : 'bad');
  setCampaignText('campaignTrucksValue', `${fmt(trucks, 0)} LKW/Tag`);
  setCampaignCardTone('campaignCardTrucks', truckTone);
  setCampaignBar('campaignTrucksBar', (trucks / targetMax) * 100);

  // 4) Public & political support (0..100%)
  const support = Number(m.support_pct);
  const supportTone = support < d.support_low_below_pct ? 'bad'
    : (support < d.support_mid_below_pct ? 'mid' : 'good');
  const supportKey = supportTone === 'bad' ? 'campaign_cockpit_support_low'
    : (supportTone === 'mid' ? 'campaign_cockpit_support_mid' : 'campaign_cockpit_support_high');
  setCampaignText('campaignSupportValue', `${fmt(support, 0)} %`);
  setCampaignText('campaignSupportSub', t(supportKey, ''));
  setCampaignCardTone('campaignCardSupport', supportTone);
  setCampaignBar('campaignSupportBar', support);
}
function renderCampaignMap() {
  if (!campaignState || !campaignData) return;
  const svg = document.getElementById('campaignMap');
  if (!svg) return;
  const map = campaignState.map;
  const activeLayers = new Set(map.layers);
  const plannedLayers = new Set(map.planned_layers || []);
  const harborMissing = !!map.harbor_missing;
  const pendingBlockade = !!campaignState.pending_blockade;
  const blockadeActive = !!map.blockade || pendingBlockade;
  svg.dataset.layersActive = String(map.layers.length);
  svg.dataset.layersPlanned = String((map.planned_layers || []).length);
  svg.dataset.layersTotal = String(map.layers_total);
  svg.dataset.warnings = String(map.warnings.length + (pendingBlockade && !map.warnings.includes('blockade') ? 1 : 0));
  svg.dataset.blockade = String(blockadeActive);
  svg.dataset.progress = String(campaignState.current_round_index);
  svg.dataset.layers = map.layers.join(' ');
  svg.dataset.plannedLayers = (map.planned_layers || []).join(' ');
  svg.classList.toggle('has-blockade', blockadeActive);
  svg.querySelectorAll('.map-layer').forEach((el) => {
    const layer = el.getAttribute('data-layer');
    const built = activeLayers.has(layer);
    el.classList.toggle('built', built);
    el.classList.toggle('is-active', built);
    el.classList.toggle('planned', !built);
    el.classList.toggle('is-planned', plannedLayers.has(layer));
  });
  svg.querySelectorAll('.map-node').forEach((el) => {
    const nodeId = el.getAttribute('data-node-id');
    const nodeLayers = (el.getAttribute('data-node-layers') || '').split(/\s+/);
    const isMissingNode = harborMissing && nodeId === 'nuernberg_hafen';
    el.classList.toggle('is-active', !isMissingNode && nodeLayers.some((layer) => activeLayers.has(layer)));
    el.classList.toggle('is-missing', isMissingNode);
  });
  const warnings = new Set(map.warnings);
  if (pendingBlockade) warnings.add('blockade');
  if (harborMissing) warnings.add('harbor_missing');
  svg.querySelectorAll('.map-marker').forEach((el) => {
    el.classList.toggle('is-active', warnings.has(el.getAttribute('data-marker')));
  });
  setCampaignText('campaignMapProgress', `${t('campaign_map_progress_label', 'Netz-Ebenen')}: ${map.layers.length} / ${map.layers_total}`);
  const statusKey = campaignState.completed ? 'campaign_map_status_done'
    : (campaignState.current_round_index === 0 ? 'campaign_map_status_start' : 'campaign_map_status_progress');
  setCampaignText('campaignMapStatus', t(statusKey, ''));
}
function renderCampaignEvents() {
  const box = document.getElementById('campaignEvents');
  if (!box || !campaignState || !campaignData) return;
  const events = [];
  const history = campaignState.history || [];
  const last = history[history.length - 1];
  if (last && Array.isArray(last.events)) events.push(...last.events);
  if (campaignState.pending_blockade && !events.some((ev) => ev.id === 'blockade')) {
    const rule = campaignData.feedback_rules.blockade.event;
    events.push({ id: rule.id, title_key: rule.title_key, text_key: rule.text_key, round_index: campaignState.current_round_index });
  }
  box.innerHTML = '';
  if (!events.length) {
    box.hidden = true;
    return;
  }
  events.forEach((ev) => {
    const item = document.createElement('div');
    item.className = `campaign-event event-${ev.id}`;
    item.setAttribute('data-campaign-event', ev.id);
    const title = document.createElement('strong');
    title.textContent = t(ev.title_key, ev.title_key);
    const text = document.createElement('p');
    text.textContent = t(ev.text_key, ev.text_key);
    item.appendChild(title);
    item.appendChild(text);
    box.appendChild(item);
  });
  box.hidden = false;
}
function renderCampaignRound() {
  if (!campaignState || !campaignData) return;
  const roundEl = document.getElementById('campaignRound');
  const optsBox = document.getElementById('campaignOptions');
  if (!roundEl || !optsBox) return;
  roundEl.setAttribute('data-campaign-round-index', String(campaignState.current_round_index));
  if (campaignState.completed) {
    roundEl.hidden = true;
    optsBox.innerHTML = '';
    return;
  }
  roundEl.hidden = false;
  const idx = campaignState.current_round_index;
  const round = campaignData.rounds[idx];
  setCampaignText('campaignRoundCounter', `${t('campaign_round_counter_prefix', 'Runde')} ${idx + 1} / ${campaignData.rounds.length}`);
  setCampaignText('campaignRoundTitle', t(round.title_key, round.id));
  setCampaignText('campaignRoundSubtitle', t(round.subtitle_key, ''));
  setCampaignText('campaignRoundContext', t(round.context_key, ''));
  optsBox.innerHTML = '';
  round.options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'campaign-option';
    btn.setAttribute('data-campaign-option', opt.id);
    btn.setAttribute('data-selected', 'false');
    const badge = document.createElement('span');
    badge.className = 'campaign-option-badge';
    badge.textContent = opt.id;
    const body = document.createElement('span');
    body.className = 'campaign-option-body';
    const strong = document.createElement('strong');
    strong.textContent = t(opt.label_key, opt.id);
    const note = document.createElement('span');
    note.textContent = t(opt.note_key, '');
    body.appendChild(strong);
    body.appendChild(note);
    btn.appendChild(badge);
    btn.appendChild(body);
    btn.addEventListener('click', () => chooseCampaignOption(opt.id));
    optsBox.appendChild(btn);
  });
}
function renderCampaignReaction() {
  const box = document.getElementById('campaignReaction');
  if (!box || !campaignState) return;
  const history = campaignState.history || [];
  if (!history.length) {
    box.hidden = true;
    setCampaignText('campaignReactionText', '');
    return;
  }
  const last = history[history.length - 1];
  setCampaignText('campaignReactionText', t(last.reaction_key, ''));
  box.hidden = false;
  box.setAttribute('data-reaction-round', String(last.round_index));
  box.setAttribute('data-reaction-option', last.option_id);
  box.classList.remove('is-fresh');
  void box.offsetWidth;
  box.classList.add('is-fresh');
}
function renderCampaignHistory() {
  const list = document.getElementById('campaignHistoryList');
  if (!list || !campaignState || !campaignData) return;
  list.innerHTML = '';
  campaignData.rounds.forEach((round, idx) => {
    const item = document.createElement('li');
    item.className = 'campaign-history-item';
    const entry = campaignState.history[idx];
    if (entry) {
      item.classList.add('done');
      const opt = round.options.find((o) => o.id === entry.option_id);
      const label = t(opt ? opt.label_key : entry.option_id, entry.option_id);
      item.textContent = `${t('campaign_round_counter_prefix', 'Runde')} ${idx + 1} · ${entry.option_id}: ${label}`;
      item.setAttribute('data-campaign-history-round', String(idx));
    } else {
      if (idx === campaignState.current_round_index && !campaignState.completed) item.classList.add('current');
      item.textContent = `${t('campaign_round_counter_prefix', 'Runde')} ${idx + 1}: ${t('campaign_history_open', 'offen')}`;
    }
    list.appendChild(item);
  });
}
function renderCampaignFinal() {
  const finalEl = document.getElementById('campaignFinal');
  if (!finalEl) return;
  if (!campaignState || !campaignState.completed || !campaignState.outcome) {
    finalEl.hidden = true;
    finalEl.dataset.outcome = '';
    return;
  }
  const outcome = campaignState.outcome;
  const verdict = (campaignData.outcomes && campaignData.outcomes.verdicts && campaignData.outcomes.verdicts[outcome.id]) || {};
  const m = campaignState.metrics;
  finalEl.hidden = false;
  finalEl.dataset.outcome = outcome.id;
  finalEl.classList.remove('tone-green', 'tone-yellow', 'tone-orange', 'tone-red');
  finalEl.classList.add(`tone-${outcome.id}`);
  setCampaignText('campaignFinalVerdict', t(verdict.title_key || outcome.title_key, ''));
  setCampaignText('campaignFinalText', t(verdict.text_key || outcome.text_key, ''));
  setCampaignText('campaignFinalBalance', `${fmt(m.balance_mrd, 1)} Mrd. €`);
  setCampaignText('campaignFinalShare', `${fmt(m.state_share_pct, 0)} %`);
  setCampaignText('campaignFinalTrucks', `${fmt(m.trucks_off_road, 0)} LKW/Tag`);
  setCampaignText('campaignFinalSupport', `${fmt(m.support_pct, 0)} %`);
  const pathParts = campaignState.history.map((h, idx) => {
    const round = campaignData.rounds[idx];
    const opt = round.options.find((o) => o.id === h.option_id);
    return `${t('campaign_round_counter_prefix', 'Runde')} ${idx + 1}: ${t(opt ? opt.label_key : h.option_id, h.option_id)}`;
  });
  setCampaignText('campaignFinalPath', pathParts.join(' · '));
  const eventsBox = document.getElementById('campaignFinalEvents');
  if (eventsBox) {
    eventsBox.innerHTML = '';
    if (campaignState.events && campaignState.events.length) {
      const title = document.createElement('strong');
      title.textContent = t('campaign_final_events_title', '');
      const ul = document.createElement('ul');
      campaignState.events.forEach((ev) => {
        const li = document.createElement('li');
        li.textContent = `${t('campaign_round_counter_prefix', 'Runde')} ${ev.round_index + 1}: ${t(ev.title_key, ev.title_key)}`;
        ul.appendChild(li);
      });
      eventsBox.appendChild(title);
      eventsBox.appendChild(ul);
      eventsBox.hidden = false;
    } else {
      eventsBox.hidden = true;
    }
  }
}
function renderCampaignCalibration() {
  const cal = campaignState && campaignState.calibration;
  const active = !!(cal && cal.active);
  const traffic = cal && cal.traffic;
  const sumoActive = !!(traffic && traffic.active);
  const sumoBadge = document.getElementById('campaignSumoBadge');
  if (sumoBadge) {
    sumoBadge.hidden = !sumoActive;
    if (sumoActive) {
      sumoBadge.textContent = t('campaign_sumo_badge', 'Verkehrsfluss kalibriert mit SUMO Baulos 0');
      const bits = [
        traffic.sumo_version,
        traffic.selected_stage_pct != null ? `${traffic.selected_stage_pct} %` : null
      ].filter(Boolean);
      sumoBadge.title = bits.join(' · ');
      sumoBadge.dataset.calibrated = 'true';
    } else {
      sumoBadge.dataset.calibrated = 'false';
      sumoBadge.removeAttribute('title');
    }
  }
  const badge = document.getElementById('campaignCalibrationBadge');
  if (badge) {
    badge.hidden = !active;
    if (active) {
      badge.textContent = t('campaign_calibration_badge', 'Stromnetz-Daten kalibriert mit PyPSA-Eur 8760 h');
      const provenance = [cal.pypsa_eur_version, cal.weather_year ? String(cal.weather_year) : null].filter(Boolean).join(' · ');
      badge.title = provenance;
      badge.dataset.calibrated = 'true';
    } else {
      badge.dataset.calibrated = 'false';
      badge.removeAttribute('title');
    }
  }
  const note = document.getElementById('campaignCalibrationNote');
  if (note) {
    const show = active && !campaignState.completed && campaignState.current_round_index === cal.round_index;
    note.hidden = !show;
    if (show) {
      note.textContent = t(
        'campaign_calibration_round3_note',
        'Kalibrierter Stromnetz-Effekt dieser Runde: {bonus} Mrd. € aus der PyPSA-Eur-8760-h-Kalibrierung.'
      ).replace('{bonus}', signed(cal.balance_bonus_mrd, 2));
    }
  }
}
function renderCampaign() {
  if (!campaignData || !campaignState) return;
  renderCampaignCockpit();
  renderCampaignMap();
  renderCampaignEvents();
  renderCampaignRound();
  renderCampaignCalibration();
  renderCampaignReaction();
  renderCampaignHistory();
  renderCampaignFinal();
}
function chooseCampaignOption(optionId) {
  if (!campaignData || !campaignState || campaignState.completed) return;
  const nextChoices = campaignState.choices.concat(String(optionId).toUpperCase());
  try {
    campaignState = evaluateCampaign(nextChoices, campaignData, calibrationSurrogate);
  } catch (err) {
    const status = document.getElementById('gameStatus');
    if (status) status.textContent = `Fehler: ${err.message}`;
    return;
  }
  renderCampaign();
}
function restartCampaign() {
  if (!campaignData) return;
  campaignState = evaluateCampaign([], campaignData, calibrationSurrogate);
  renderCampaign();
}
function setMode(mode, updateLocation) {
  activeMode = mode === 'lab' ? 'lab' : 'campaign';
  document.documentElement.dataset.gameMode = activeMode;
  const campaignEl = document.getElementById('campaignMode');
  const labEl = document.getElementById('labMode');
  if (campaignEl) campaignEl.hidden = activeMode !== 'campaign';
  if (labEl) labEl.hidden = activeMode !== 'lab';
  const tabCampaign = document.getElementById('tabCampaign');
  const tabLab = document.getElementById('tabLab');
  if (tabCampaign) {
    tabCampaign.setAttribute('aria-selected', String(activeMode === 'campaign'));
    tabCampaign.tabIndex = activeMode === 'campaign' ? 0 : -1;
  }
  if (tabLab) {
    tabLab.setAttribute('aria-selected', String(activeMode === 'lab'));
    tabLab.tabIndex = activeMode === 'lab' ? 0 : -1;
  }
  if (updateLocation) {
    const p = new URLSearchParams(window.location.search);
    if (lang && lang !== 'de') p.set('lang', lang); else p.delete('lang');
    if (activeMode === 'lab') {
      p.set('mode', 'lab');
      if (state && state.actions.length) p.set('path', serializePath(state)); else p.delete('path');
      const qs = p.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
      render();
    } else {
      p.delete('path');
      p.delete('mode');
      const qs = p.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
    }
  }
}
function switchToLabWithCampaignPath() {
  if (!ctx) return;
  runA = null;
  runB = null;
  state = replayPath(['C', 'C', 'C', 'B', 'C'], ctx);
  setMode('lab', true);
  const labEl = document.getElementById('labMode');
  if (labEl && typeof labEl.scrollIntoView === 'function') {
    try { labEl.scrollIntoView({ block: 'start' }); } catch (err) { /* ignore */ }
  }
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
  const [uiDe, uiLang, cm, pareto, campaign, surrogate] = await Promise.all([
    fetch('i18n/de/ui.json', { cache: 'no-store' }).then((r) => r.json()),
    fetch(`i18n/${lang}/ui.json`, { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
    fetch('data/cost_model.json', { cache: 'no-store' }).then((r) => r.json()),
    fetch('data/game_pareto.json', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
    fetch('data/game_campaign.json', { cache: 'no-store' }).then((r) => r.json()),
    fetch('data/calibration_surrogate.json', { cache: 'no-store' }).then((r) => r.json()).catch(() => null)
  ]);
  ui = Object.assign({}, uiDe, uiLang || {});
  t = (key, fallback) => ui[key] || fallback || key;
  paretoData = pareto;
  campaignData = campaign;
  calibrationSurrogate = surrogate || null;
  campaignState = evaluateCampaign([], campaignData, calibrationSurrogate);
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
  document.querySelectorAll('.mode-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const mode = tab.getAttribute('data-mode') === 'lab' ? 'lab' : 'campaign';
      if (mode === activeMode) return;
      setMode(mode, true);
      if (mode === 'campaign') renderCampaign();
    });
  });
  const restartTop = document.getElementById('campaignRestartTop');
  if (restartTop) restartTop.addEventListener('click', restartCampaign);
  const restartFinal = document.getElementById('campaignRestartFinal');
  if (restartFinal) restartFinal.addEventListener('click', restartCampaign);
  const toLab = document.getElementById('campaignToLab');
  if (toLab) toLab.addEventListener('click', switchToLabWithCampaignPath);
  if (state.actions.length === ROUNDS.length) saveRun(true);
  render();
  renderCampaign();
  const startMode = (params.get('director') === '1' || params.get('mode') === 'lab' || params.has('path')) ? 'lab' : 'campaign';
  setMode(startMode, false);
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
