import {
  ROUNDS, configureGame, createInitialState, step, undo, replayPath,
  adviseOptions, serializePath, parsePath, forkBranch
} from './game_engine.mjs';
import { createInitialCampaignState, startCampaignProject, stepQuarter, advanceQuarters, buybackPillars, getBuybackOptions, setCampaignTariff, setProjectBuildMode, setProjectFinancingMix, setCampaignDynamicWorld, resolveCampaignEvent } from './game_campaign.mjs';
import { evaluateFreeBuildPlan, buildEngineInputFromActions } from './evaluate_free_build.mjs';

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
let assistOn = false;
let replaying = false;
const SAVED_KEY = 'tsbGameRuns.v1';
let savedRuns = [];
let campaignData = null;
let campaignState = null;
let calibrationSurrogate = null;
let campaignEventsData = null;
let worldData = null;
let europeSelected = new Set();
let europeChapter = 'all';
let activeMode = 'campaign';
let freeEngineCommit = null;
let freeLastExport = null;
const freeState = {
  hubs: ['nbg_west', 'regensburg_hafen'],
  corridors: [{ fromHubId: 'nbg_west', toHubId: 'regensburg_hafen' }],
  anchors: { regensburg_hafen: ['port'] },
  darkFiber: { enabled: false, activeLengthKm: 0, contractedIruShare: 0 },
  wasteHeat: { enabled: false, stations: [] },
  h2Row: { enabled: false, reservedLengthKm: 0, commodity: 'h2', externalFidConfirmed: false, decoupledPermitting: true, kksAssessmentStatus: 'not_started' },
  seed: 42
};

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
   Campaign mode: network building + quarterly cash simulation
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
function formatMio(value, digits = 1) {
  return `${fmt(value, digits)} Mio. €`;
}
function fillTemplate(key, fallback, params) {
  let text = t(key, fallback);
  Object.keys(params || {}).forEach((k) => {
    text = text.split(`{${k}}`).join(String(params[k]));
  });
  return text;
}
function formatCampaignReason(reason) {
  if (!reason) return '';
  let text = t(reason.key, reason.key);
  Object.keys(reason.params || {}).forEach((k) => {
    text = text.split(`{${k}}`).join(String(reason.params[k]));
  });
  return text;
}
function campaignActionById() {
  const map = new Map();
  if (campaignData && Array.isArray(campaignData.actions)) {
    campaignData.actions.forEach((action) => map.set(action.id, action));
  }
  return map;
}
function renderCampaignCockpit() {
  if (!campaignState || !campaignData) return;
  const m = campaignState.metrics;
  const d = campaignData.display || {};
  const balance = Number(m.balance_mrd);
  const balanceTone = balance < d.balance_red_below_mrd ? 'bad'
    : (balance <= d.balance_green_above_mrd ? 'mid' : 'good');
  const balanceSubKey = balanceTone === 'bad' ? 'campaign_cockpit_balance_sub_bad'
    : (balanceTone === 'mid' ? 'campaign_cockpit_balance_sub_mid' : 'campaign_cockpit_balance_sub_good');
  setCampaignText('campaignBalanceValue', `${fmt(balance, 1)} Mrd. €`);
  setCampaignText('campaignBalanceSub', t(balanceSubKey, ''));
  setCampaignCardTone('campaignCardBalance', balanceTone);
  setCampaignBar('campaignBalanceBar', ((balance - (-10)) / 10) * 100);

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

  const trucks = Number(m.trucks_off_road);
  const targetMax = (campaignData.bounds && campaignData.bounds.trucks_off_road_target_max) || 12000;
  const truckTone = trucks >= 7000 ? 'good' : (trucks >= 3500 ? 'mid' : 'bad');
  setCampaignText('campaignTrucksValue', `${fmt(trucks, 0)} LKW/Tag`);
  setCampaignCardTone('campaignCardTrucks', truckTone);
  setCampaignBar('campaignTrucksBar', (trucks / targetMax) * 100);

  const support = Number(m.support_pct);
  const supportTone = support < d.support_low_below_pct ? 'bad'
    : (support < d.support_mid_below_pct ? 'mid' : 'good');
  const supportKey = supportTone === 'bad' ? 'campaign_cockpit_support_low'
    : (supportTone === 'mid' ? 'campaign_cockpit_support_mid' : 'campaign_cockpit_support_high');
  setCampaignText('campaignSupportValue', `${fmt(support, 0)} %`);
  setCampaignText('campaignSupportSub', t(supportKey, ''));
  setCampaignCardTone('campaignCardSupport', supportTone);
  setCampaignBar('campaignSupportBar', support);

  const co2 = Number(m.co2_net_mio_t_per_year || 0);
  const co2Goal = campaignData.co2_goal || {};
  const co2TargetYear = Number(co2Goal.target_year) || 2050;
  const co2Max = Number.isFinite(Number(co2Goal.neutral_max_mio_t_per_year)) ? Number(co2Goal.neutral_max_mio_t_per_year) : 0;
  const co2GoalData = campaignData.co2_goal || {};
  const initialCo2 = Number.isFinite(Number(co2GoalData.baseline_corridor_trucks_per_day))
    ? (Number(co2GoalData.baseline_corridor_trucks_per_day) * Number(co2GoalData.assumed_truck_km_per_day || 0) *
      Number(co2GoalData.co2_factor_t_per_truck_km || 0) * Number(co2GoalData.operating_days || 0)) / 1e6
    : Number(campaignData.initial && campaignData.initial.co2_net_mio_t_per_year);
  const co2Neutral = co2 <= co2Max;
  const co2Tone = co2Neutral ? 'good' : (co2 <= Math.max(0, initialCo2 * 0.35) ? 'mid' : 'bad');
  setCampaignText('campaignCo2Value', `${fmt(co2, 2)} Mio. t CO₂/Jahr`);
  if (co2Neutral) {
    setCampaignText('campaignCo2Sub', fillTemplate('campaign_cockpit_co2_sub_neutral', 'CO₂-neutral {year} erreicht (≤ 0)', { year: co2TargetYear }));
  } else {
    setCampaignText('campaignCo2Sub', fillTemplate(
      'campaign_cockpit_co2_sub_positive',
      'Noch {value} Mio. t/Jahr über dem Ziel {year}',
      { value: fmt(Math.max(0, co2 - co2Max), 2), year: co2TargetYear }
    ));
  }
  setCampaignCardTone('campaignCardCo2', co2Tone);
  const co2Progress = Number.isFinite(initialCo2) && initialCo2 > 0
    ? Math.max(0, Math.min(100, ((initialCo2 - co2) / initialCo2) * 100))
    : (co2Neutral ? 100 : 0);
  setCampaignBar('campaignCo2Bar', co2Progress);
}

function renderCampaignQuarterPanel() {
  if (!campaignState || !campaignData) return;
  const actionById = campaignActionById();
  setCampaignText('campaignQuarterLabel', campaignState.current_quarter_label);
  const activeSlotBuilds = campaignState.building_ids.filter((id) => {
    const action = actionById.get(id);
    return !action || action.uses_build_slot !== false;
  }).length;
  const freeSlots = Math.max(0, campaignState.max_build_slots - activeSlotBuilds);
  setCampaignText('campaignSlotsLabel', fillTemplate(
    'campaign_slots_template',
    '{active} / {max} Bau-Slots belegt · {free} frei',
    { active: activeSlotBuilds, max: campaignState.max_build_slots, free: freeSlots }
  ));
  const flows = campaignState.flows || {};
  const cumulative = campaignState.cumulative || {};
  setCampaignText('campaignAccountValue', formatMio(campaignState.project_account_mio, 1));
  setCampaignText('campaignAccountStatus', t(
    campaignState.liquidity_warning ? 'campaign_cash_account_negative' : 'campaign_cash_account_positive',
    ''
  ));
  setCampaignText('campaignInflowValue', formatMio(flows.total_inflow_mio || 0, 1));
  setCampaignText('campaignInflowBreakdown', fillTemplate(
    'campaign_cash_inflow_breakdown',
    'Eigene Einnahmen: {own} Mio. € · Förderung (Staat/EU): {funding} Mio. € · Bürger-SCE: {sce} Mio. € · Kredit: {credit} Mio. €',
    {
      own: fmt(flows.own_revenue_mio || 0, 1),
      funding: fmt(flows.funding_mio || 0, 1),
      sce: fmt(flows.sce_financing_mio || 0, 1),
      credit: fmt(flows.credit_financing_mio || 0, 1)
    }
  ));
  const stakeholderOutflow = (flows.stakeholder_landowners_mio || 0)
    + (flows.stakeholder_investors_mio || 0) + (flows.stakeholder_municipalities_mio || 0);
  setCampaignText('campaignOutflowValue', formatMio(flows.total_outflow_mio || 0, 1));
  setCampaignText('campaignOutflowBreakdown', fillTemplate(
    'campaign_cash_outflow_breakdown',
    'Baukosten: {construction} Mio. € · Betrieb: {opex} Mio. € · Lebenszyklus-Rücklage: {reserve} Mio. € · Pacht/Ausschüttung: {stakeholders} Mio. €',
    {
      construction: fmt(flows.construction_cost_mio || 0, 1),
      opex: fmt(flows.operating_opex_mio || 0, 1),
      reserve: fmt(flows.lifecycle_reserve_mio || 0, 2),
      stakeholders: fmt(stakeholderOutflow, 1)
    }
  ));
  const cumOwn = cumulative.own_revenue_mio || 0;
  const cumFunding = cumulative.funding_mio || 0;
  const cumSce = cumulative.sce_financing_mio || 0;
  const cumCredit = cumulative.credit_financing_mio || 0;
  setCampaignText('campaignCumulativeValue', formatMio(cumOwn + cumFunding + cumSce + cumCredit, 1));
  setCampaignText('campaignCumulativeBreakdown', fillTemplate(
    'campaign_cash_cumulative_breakdown',
    'Bisher aus Einnahmen finanziert: {own} Mio. € · Bisher aus Förderung: {funding} Mio. € · SCE/Kredit: {other} Mio. €',
    { own: fmt(cumOwn, 1), funding: fmt(cumFunding, 1), other: fmt(cumSce + cumCredit, 1) }
  ));

  const curTotal = campaignState.stakeholder_income_total_mio || 0;
  const cumTotal = campaignState.cumulative_stakeholder_income_total_mio || 0;
  setCampaignText('campaignStakeholderValue', `${formatMio(curTotal, 2)} / Quartal`);
  setCampaignText('campaignStakeholderTotal', fillTemplate(
    'campaign_stakeholder_total',
    'Dieses Quartal: {quarter} Mio. € · kumuliert: {cumulative} Mio. €',
    { quarter: fmt(curTotal, 2), cumulative: fmt(cumTotal, 2) }
  ));
  setCampaignText('campaignStakeholderLandowners', fillTemplate(
    'campaign_stakeholder_landowners',
    'Stützpfeiler-Pacht: {quarter} Mio. €/Q · kumuliert {cumulative} Mio. €',
    {
      quarter: fmt(campaignState.stakeholder_income_landowners_mio || 0, 2),
      cumulative: fmt(campaignState.cumulative_stakeholder_income_landowners_mio || 0, 2)
    }
  ));
  const sceActive = campaignState.completed_ids.includes('upgrade_525kv_sce');
  if (sceActive || (campaignState.stakeholder_income_investors_mio || 0) > 0) {
    setCampaignText('campaignStakeholderInvestors', fillTemplate(
      'campaign_stakeholder_investors',
      'Bürger-Einleger: {quarter} Mio. €/Q · kumuliert {cumulative} Mio. €',
      {
        quarter: fmt(campaignState.stakeholder_income_investors_mio || 0, 2),
        cumulative: fmt(campaignState.cumulative_stakeholder_income_investors_mio || 0, 2)
      }
    ));
  } else {
    setCampaignText('campaignStakeholderInvestors', t('campaign_stakeholder_investors_inactive', ''));
  }
  setCampaignText('campaignStakeholderMunicipalities', fillTemplate(
    'campaign_stakeholder_municipalities',
    'Kommunen (Gewerbesteuer je Stützpfeiler): {quarter} Mio. €/Q · kumuliert {cumulative} Mio. €',
    {
      quarter: fmt(campaignState.stakeholder_income_municipalities_mio || 0, 2),
      cumulative: fmt(campaignState.cumulative_stakeholder_income_municipalities_mio || 0, 2)
    }
  ));

  const warning = document.getElementById('campaignLiquidityWarning');
  if (warning) {
    warning.hidden = !campaignState.liquidity_warning;
    warning.textContent = campaignState.liquidity_warning ? t('campaign_event_liquidity_text', '') : '';
  }
  const pendingEvent = !!(campaignState.events && campaignState.events.pending);
  const nextBtn = document.getElementById('campaignNextQuarter');
  if (nextBtn) nextBtn.disabled = campaignState.timeline_complete || pendingEvent;
  const yearBtn = document.getElementById('campaignNextYear');
  if (yearBtn) yearBtn.disabled = campaignState.timeline_complete || pendingEvent;
}

function renderCampaignActiveBuilds() {
  const box = document.getElementById('campaignActiveBuilds');
  if (!box || !campaignState || !campaignData) return;
  const actionById = campaignActionById();
  box.innerHTML = '';
  if (!campaignState.building_ids.length) {
    const empty = document.createElement('p');
    empty.className = 'campaign-completed-note';
    empty.textContent = t('campaign_builds_none', '');
    box.appendChild(empty);
    return;
  }
  campaignData.actions.forEach((action) => {
    if (!campaignState.building_ids.includes(action.id)) return;
    const project = campaignState.projects[action.id];
    const item = document.createElement('div');
    item.className = 'campaign-build-item';
    item.setAttribute('data-campaign-build-action', action.id);
    const top = document.createElement('div');
    top.className = 'campaign-build-top';
    const label = document.createElement('strong');
    label.textContent = fillTemplate(
      'campaign_build_progress',
      '{label}: {done}/{total} Quartale',
      {
        label: t(action.label_key, action.id),
        done: project.progress_quarters,
        total: action.build_quarters
      }
    );
    const pct = Math.max(0, Math.min(100, (project.progress_quarters / action.build_quarters) * 100));
    const status = document.createElement('span');
    status.textContent = `${fmt(pct, 0)} %`;
    top.appendChild(label);
    top.appendChild(status);
    const bar = document.createElement('div');
    bar.className = 'campaign-build-bar';
    const fill = document.createElement('span');
    fill.style.width = `${pct}%`;
    bar.appendChild(fill);
    item.appendChild(top);
    item.appendChild(bar);
    const controls = document.createElement('div');
    controls.className = 'campaign-build-controls';
    const paceRow = document.createElement('div');
    paceRow.className = 'campaign-build-control-row';
    const paceLabel = document.createElement('span');
    paceLabel.textContent = t('campaign_pace_label', 'Bautempo');
    paceRow.appendChild(paceLabel);
    const paceCfg = (campaignData.operational && campaignData.operational.build_pace) || {};
    const currentMode = (campaignState.operational && campaignState.operational.build_modes && campaignState.operational.build_modes[action.id]) || 'normal';
    ['normal', 'express', 'pause'].forEach((mode) => {
      if (!paceCfg[mode]) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `campaign-pace-btn${currentMode === mode ? ' is-active' : ''}`;
      b.setAttribute('data-campaign-pace-action', action.id);
      b.setAttribute('data-campaign-pace-mode', mode);
      b.setAttribute('aria-pressed', String(currentMode === mode));
      b.textContent = t(paceCfg[mode].label_key || `campaign_pace_${mode}`, mode);
      b.addEventListener('click', () => chooseBuildMode(action.id, mode));
      paceRow.appendChild(b);
    });
    controls.appendChild(paceRow);
    const finRow = document.createElement('div');
    finRow.className = 'campaign-build-control-row';
    const finLabel = document.createElement('span');
    finLabel.textContent = t('campaign_financing_label', 'Finanzierung');
    finRow.appendChild(finLabel);
    const select = document.createElement('select');
    select.className = 'campaign-financing-select';
    select.setAttribute('data-campaign-financing-action', action.id);
    const storedMix = campaignState.operational && campaignState.operational.financing_mix ? campaignState.operational.financing_mix[action.id] : null;
    const currentPreset = storedMix && storedMix.preset ? storedMix.preset : 'standard';
    [['standard', 'campaign_financing_standard', 'Standard'], ['sce', 'campaign_financing_sce', 'Bürger-SCE'], ['credit', 'campaign_financing_credit', 'Kredit'], ['grant', 'campaign_financing_grant', 'Mehr Förderung']].forEach(([value, key, fallback]) => {
      const opt = document.createElement('option');
      opt.value = value;
      opt.textContent = t(key, fallback);
      if (value === currentPreset) opt.selected = true;
      select.appendChild(opt);
    });
    if (currentPreset === 'custom') {
      const opt = document.createElement('option');
      opt.value = 'custom';
      opt.textContent = t('campaign_financing_custom', 'Individuell');
      opt.selected = true;
      select.appendChild(opt);
    }
    select.addEventListener('change', () => chooseFinancingMix(action.id, select.value));
    finRow.appendChild(select);
    controls.appendChild(finRow);
    item.appendChild(controls);
    box.appendChild(item);
  });
}

function renderCampaignMap() {
  if (!campaignState || !campaignData) return;
  const svg = document.getElementById('campaignMap');
  if (!svg) return;
  const actionById = campaignActionById();
  const builtLayers = new Set();
  const buildingLayers = new Set();
  const availableLayers = new Set();
  const availableActions = new Set(campaignState.available_actions || []);
  for (const action of campaignData.actions) {
    if (!action.map || !action.map.layer) continue;
    const project = campaignState.projects[action.id];
    if (project && project.status === 'operating') builtLayers.add(action.map.layer);
    else if (project && project.status === 'building') buildingLayers.add(action.map.layer);
    else if (availableActions.has(action.id)) availableLayers.add(action.map.layer);
  }
  const lockedLayers = new Set(campaignData.map_layers.filter((layer) => !builtLayers.has(layer) && !buildingLayers.has(layer) && !availableLayers.has(layer)));
  svg.dataset.layersActive = String(builtLayers.size);
  svg.dataset.layersBuilding = String(buildingLayers.size);
  svg.dataset.layersPlanned = String(lockedLayers.size);
  svg.dataset.layersTotal = String(campaignData.map_layers.length);
  svg.dataset.progress = String(campaignState.quarter_index);
  svg.dataset.layers = Array.from(builtLayers).join(' ');
  svg.dataset.buildingLayers = Array.from(buildingLayers).join(' ');
  svg.dataset.availableLayers = Array.from(availableLayers).join(' ');
  svg.dataset.plannedLayers = Array.from(lockedLayers).join(' ');
  svg.querySelectorAll('.map-layer').forEach((el) => {
    const layer = el.getAttribute('data-layer');
    const operating = builtLayers.has(layer);
    const constructing = buildingLayers.has(layer);
    const available = !operating && !constructing && availableLayers.has(layer);
    const locked = !operating && !constructing && !available;
    el.classList.toggle('built', operating);
    el.classList.toggle('is-active', operating);
    el.classList.toggle('state-operating', operating);
    el.classList.toggle('building', constructing);
    el.classList.toggle('state-building', constructing);
    el.classList.toggle('is-available', available);
    el.classList.toggle('state-available', available);
    el.classList.toggle('planned', locked);
    el.classList.toggle('locked', locked);
    el.classList.toggle('state-locked', locked);
    const action = campaignData.actions.find((a) => a.map && a.map.layer === layer);
    if (constructing && action) {
      const project = campaignState.projects[action.id];
      el.dataset.progress = `${project.progress_quarters}/${action.build_quarters}`;
    } else {
      el.removeAttribute('data-progress');
    }
  });
  svg.querySelectorAll('.map-node').forEach((el) => {
    const nodeId = el.getAttribute('data-node-id');
    const nodeLayers = (el.getAttribute('data-node-layers') || '').split(/\s+/).filter(Boolean);
    const active = nodeId === 'sengenthal' || nodeLayers.some((layer) => builtLayers.has(layer) || buildingLayers.has(layer));
    el.classList.toggle('is-active', active);
    el.classList.remove('is-missing');
  });
  setCampaignText('campaignMapProgress', `${t('campaign_map_progress_label', 'Netz-Ebenen')}: ${builtLayers.size} / ${campaignData.map_layers.length}`);
  const statusKey = campaignState.timeline_complete ? 'campaign_map_status_done'
    : (campaignState.started_ids.length === 0 ? 'campaign_map_status_start' : 'campaign_map_status_progress');
  setCampaignText('campaignMapStatus', t(statusKey, ''));
}

function renderCampaignOperational() {
  if (!campaignState || !campaignData) return;
  const cfg = campaignData.operational || {};
  const tariffEl = document.getElementById('campaignTariff');
  const tariff = Number(campaignState.operational && campaignState.operational.tariff_ct_per_km);
  if (tariffEl) {
    if (cfg.min_tariff_ct_per_km !== undefined) tariffEl.min = String(cfg.min_tariff_ct_per_km);
    if (cfg.max_tariff_ct_per_km !== undefined) tariffEl.max = String(cfg.max_tariff_ct_per_km);
    if (document.activeElement !== tariffEl && Number.isFinite(tariff)) tariffEl.value = String(tariff);
  }
  setCampaignText('campaignTariffOut', `${fmt(Number.isFinite(tariff) ? tariff : 26, 1)} ct/km`);
  const dynamicEl = document.getElementById('campaignDynamicToggle');
  if (dynamicEl) dynamicEl.checked = !!(campaignState.events && campaignState.events.enabled);
  const seedEl = document.getElementById('campaignSeedInput');
  if (seedEl && document.activeElement !== seedEl) {
    seedEl.value = (campaignState.events && campaignState.events.seed) || '2027';
  }
}

function renderCampaignEvents() {
  const box = document.getElementById('campaignEvents');
  if (!box || !campaignState) return;
  const pending = campaignState.events && campaignState.events.pending;
  box.innerHTML = '';
  if (!pending) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  const card = document.createElement('div');
  card.className = 'campaign-event event-event_choice';
  card.setAttribute('data-campaign-event', pending.event_id);
  const strong = document.createElement('strong');
  strong.textContent = t(pending.title_key, pending.event_id);
  const text = document.createElement('p');
  text.textContent = t(pending.text_key, '');
  card.appendChild(strong);
  card.appendChild(text);
  const choices = document.createElement('div');
  choices.className = 'campaign-event-choices';
  (pending.choices || []).forEach((choice) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'campaign-option campaign-event-choice-btn';
    btn.setAttribute('data-campaign-event-choice', choice.id);
    const body = document.createElement('span');
    body.className = 'campaign-option-body';
    const label = document.createElement('strong');
    label.textContent = t(choice.label_key, choice.id);
    const desc = document.createElement('span');
    desc.textContent = t(choice.desc_key || '', '');
    body.appendChild(label);
    body.appendChild(desc);
    btn.appendChild(body);
    btn.addEventListener('click', () => chooseEventChoice(pending.event_id, choice.id));
    choices.appendChild(btn);
  });
  card.appendChild(choices);
  box.appendChild(card);
}

function renderCampaignRound() {
  if (!campaignState || !campaignData) return;
  const roundEl = document.getElementById('campaignRound');
  const optsBox = document.getElementById('campaignOptions');
  if (!roundEl || !optsBox) return;
  roundEl.setAttribute('data-campaign-round-index', String(campaignState.quarter_index));
  if (campaignState.timeline_complete) {
    roundEl.hidden = true;
    optsBox.innerHTML = '';
    return;
  }
  roundEl.hidden = false;
  setCampaignText('campaignRoundCounter', `${campaignState.current_quarter_label} · ${fillTemplate(
    'campaign_projects_progress_template',
    '{started} von {max} Projekten gestartet',
    { started: campaignState.started_ids.length, max: campaignData.max_projects || campaignData.actions.length }
  )}`);
  setCampaignText('campaignRoundTitle', t('campaign_network_round_title', ''));
  setCampaignText('campaignRoundSubtitle', campaignState.current_quarter_label);
  setCampaignText('campaignRoundContext', t('campaign_network_round_context', ''));
  optsBox.innerHTML = '';
  const availableActions = new Set(campaignState.available_actions || []);
  campaignData.actions.forEach((action, index) => {
    const project = campaignState.projects[action.id] || { status: 'not_started', progress_quarters: 0 };
    let status = 'locked';
    if (project.status === 'operating') status = 'operating';
    else if (project.status === 'building') status = 'building';
    else if (availableActions.has(action.id)) status = 'available';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `campaign-option state-${status}`;
    btn.setAttribute('data-campaign-action', action.id);
    btn.setAttribute('data-campaign-option', action.id);
    btn.setAttribute('data-campaign-state', status);
    btn.disabled = status !== 'available';
    const badge = document.createElement('span');
    badge.className = 'campaign-option-badge';
    badge.textContent = String(index + 1);
    const body = document.createElement('span');
    body.className = 'campaign-option-body';
    const strong = document.createElement('strong');
    strong.textContent = t(action.label_key, action.id);
    const note = document.createElement('span');
    note.textContent = t(action.note_key, '');
    const meta = document.createElement('span');
    meta.className = 'campaign-option-meta';
    meta.textContent = fillTemplate(
      'campaign_action_meta_template',
      '{quarters} Quartale Bauzeit · {cost} Mio. € Baukosten/Q · {funding} % Förderung · {revenue} Mio. € Einnahmen/Q ab Betrieb',
      {
        quarters: action.build_quarters,
        cost: fmt(action.cost_per_quarter_mio, 0),
        funding: fmt(action.funding_share_pct, 0),
        revenue: fmt(action.revenue_per_quarter_mio, 1)
      }
    );
    const statusEl = document.createElement('span');
    statusEl.className = 'campaign-option-status';
    if (status === 'operating') statusEl.textContent = t('campaign_network_operating_label', '');
    else if (status === 'building') statusEl.textContent = `${t('campaign_network_building_label', '')} · ${project.progress_quarters}/${action.build_quarters}`;
    else if (status === 'available') statusEl.textContent = t('campaign_network_available_cta', '');
    else statusEl.textContent = `${t('campaign_network_locked_label', '')} · ${t(action.prereq_key, '')}`;
    body.appendChild(strong);
    body.appendChild(note);
    body.appendChild(meta);
    body.appendChild(statusEl);
    btn.appendChild(badge);
    btn.appendChild(body);
    if (status === 'available') {
      btn.addEventListener('click', () => chooseCampaignAction(action.id));
    }
    optsBox.appendChild(btn);
  });
}

function renderCampaignReaction() {
  const box = document.getElementById('campaignReaction');
  if (!box || !campaignState) return;
  const events = campaignState.last_events || [];
  const parts = [];
  events.forEach((ev) => {
    if (ev.type === 'completed' && Array.isArray(ev.reasons)) {
      ev.reasons.forEach((reason) => parts.push(formatCampaignReason(reason)));
    } else if (ev.type === 'buyback' && ev.reason_key) {
      parts.push(t(ev.reason_key, ''));
    } else if (ev.type === 'liquidity_warning' && ev.reason_key) {
      parts.push(t(ev.reason_key, ''));
    } else if (ev.type === 'liquidity_recovered' && ev.reason_key) {
      parts.push(t(ev.reason_key, ''));
    } else if (ev.type === 'event_choice') {
      const label = t(ev.label_key, '');
      const desc = ev.desc_key ? t(ev.desc_key, '') : '';
      parts.push(desc ? `${label}: ${desc}` : label);
    }
  });
  if (!parts.length) {
    box.hidden = true;
    setCampaignText('campaignReactionText', '');
    return;
  }
  setCampaignText('campaignReactionText', parts.join(' '));
  box.hidden = false;
  const last = events[events.length - 1];
  box.setAttribute('data-reaction-event', last ? last.type : '');
  if (last && last.action_id) box.setAttribute('data-reaction-action', last.action_id);
  box.classList.remove('is-fresh');
  void box.offsetWidth;
  box.classList.add('is-fresh');
}

function renderCampaignHistory() {
  const list = document.getElementById('campaignHistoryList');
  if (!list || !campaignState || !campaignData) return;
  const actionById = campaignActionById();
  list.innerHTML = '';
  if (!campaignState.started_ids.length) {
    const item = document.createElement('li');
    item.className = 'campaign-history-item current';
    item.textContent = t('campaign_history_open', 'offen');
    list.appendChild(item);
    return;
  }
  campaignState.started_ids.forEach((actionId, idx) => {
    const action = actionById.get(actionId);
    const item = document.createElement('li');
    item.className = 'campaign-history-item done';
    item.setAttribute('data-campaign-history-action', actionId);
    const project = campaignState.projects[actionId];
    const suffix = project.status === 'operating'
      ? t('campaign_network_operating_label', '')
      : t('campaign_network_building_label', '');
    item.textContent = `${t('campaign_round_counter_prefix', 'Runde')} ${idx + 1} · ${t(action ? action.label_key : actionId, actionId)} (${suffix})`;
    list.appendChild(item);
  });
}

function renderCampaignBuybackPanel() {
  const panel = document.getElementById('campaignBuybackPanel');
  const list = document.getElementById('campaignBuybackList');
  if (!panel || !list || !campaignState || !campaignData) return;
  const options = getBuybackOptions(campaignState, campaignData);
  list.innerHTML = '';
  if (!options.length) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;
  options.forEach((option) => {
    const action = campaignData.actions.find((a) => a.id === option.action_id);
    const item = document.createElement('div');
    item.className = 'campaign-buyback-item';
    const info = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = t(option.label_key, option.action_id);
    const progress = document.createElement('small');
    progress.textContent = ` · ${fillTemplate('campaign_buyback_progress', 'Zurückgekauft: {pct} %', { pct: fmt(option.buyback_pct * 100, 0) })}`;
    title.appendChild(progress);
    info.appendChild(title);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'game-btn';
    btn.setAttribute('data-campaign-buyback', option.action_id);
    btn.disabled = !option.affordable;
    btn.textContent = fillTemplate(
      'campaign_buyback_button',
      '25 % Stützpfeiler zurückkaufen (−{cost} Mio. €) · dauerhaft −{saving} Mio. €/Quartal',
      { cost: fmt(option.cost_mio, 1), saving: fmt(option.quarterly_saving_mio, 2) }
    );
    if (!option.affordable) {
      btn.title = fillTemplate('campaign_buyback_insufficient', 'Konto reicht nicht (benötigt {cost} Mio. €)', { cost: fmt(option.cost_mio, 1) });
    } else {
      btn.addEventListener('click', () => chooseBuyback(option.action_id));
    }
    if (action && action.reason_key) info.setAttribute('data-action-reason', action.reason_key);
    item.appendChild(info);
    item.appendChild(btn);
    list.appendChild(item);
  });
}

function renderCampaignFinal() {
  const finalEl = document.getElementById('campaignFinal');
  if (!finalEl) return;
  if (!campaignState || !campaignState.timeline_complete || !campaignState.outcome) {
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
  const co2Neutral = outcome.co2_neutral !== undefined
    ? !!outcome.co2_neutral
    : (Number(m.co2_net_mio_t_per_year || 0) <= 0);
  setCampaignText('campaignFinalCo2', `${fmt(m.co2_net_mio_t_per_year, 2)} Mio. t/Jahr · ${t(co2Neutral ? 'campaign_final_co2_neutral_yes' : 'campaign_final_co2_neutral_no', co2Neutral ? 'CO₂-neutral' : 'nicht CO₂-neutral')}`);
  const actionById = campaignActionById();
  const pathParts = campaignState.started_ids.map((id) => {
    const action = actionById.get(id);
    return t(action ? action.label_key : id, id);
  });
  setCampaignText('campaignFinalPath', pathParts.join(' → '));
  const eventsBox = document.getElementById('campaignFinalEvents');
  if (eventsBox) eventsBox.hidden = true;
}

function renderCampaignCalibration() {
  if (!campaignState) return;
  const cal = campaignState.calibration || null;
  const powerActive = !!(cal && cal.active === true);
  const traffic = cal && cal.traffic;
  const sumoActive = !!(traffic && traffic.active === true);
  const sumoBadge = document.getElementById('campaignSumoBadge');
  if (sumoBadge) {
    sumoBadge.hidden = !sumoActive;
    if (sumoActive) {
      sumoBadge.textContent = t('campaign_sumo_badge', 'Verkehrsfluss kalibriert mit SUMO Baulos 0');
      const parts = [
        traffic.sumo_version,
        traffic.selected_stage_pct != null ? `${traffic.selected_stage_pct} %` : null
      ].filter(Boolean);
      sumoBadge.title = parts.join(' · ');
      sumoBadge.dataset.calibrated = 'true';
    } else {
      sumoBadge.dataset.calibrated = 'false';
      sumoBadge.removeAttribute('title');
    }
  }
  const badge = document.getElementById('campaignCalibrationBadge');
  if (badge) {
    badge.hidden = !powerActive;
    if (powerActive) {
      const is23 = cal.model_class === 'pypsa_23zone_overlay';
      badge.textContent = is23
        ? t('campaign_calibration_badge_pypsa_23zone', 'Stromnetz-Overlay: PyPSA 23 Zonen (8760 h, nicht bilanziert)')
        : t('campaign_calibration_badge', 'Stromnetz-Daten mit PyPSA-Eur 8760 h modelliert (nicht bilanziert)');
      const parts = [is23 ? cal.pypsa_version : cal.pypsa_eur_version, cal.weather_year ? String(cal.weather_year) : null, cal.scope || null].filter(Boolean);
      badge.title = parts.join(' · ');
      badge.dataset.calibrated = 'true';
    } else {
      badge.dataset.calibrated = 'false';
      badge.removeAttribute('title');
    }
  }
  const note = document.getElementById('campaignCalibrationNote');
  if (note) {
    const relief = cal && (cal.non_claim_annual_effect_mio_a != null ? cal.non_claim_annual_effect_mio_a : cal.redispatch_savings_base_mio_a);
    const show = powerActive && relief != null && Number.isFinite(Number(relief));
    note.hidden = !show;
    if (show) {
      const is23 = cal.model_class === 'pypsa_23zone_overlay';
      note.textContent = (is23
        ? t(
          'campaign_calibration_round3_note_pypsa_23zone',
          'PyPSA-23-Zonen-Overlay (8760 h): {relief} Mio. €/a gesellschaftliche Stromnetz-Entlastung – als unmodellierter Nicht-Anspruch nicht in der Kampagnenbilanz enthalten.'
        )
        : t(
          'campaign_calibration_round3_note',
          'Stromnetz-Effekt: {relief} Mio. €/a – als gesellschaftlicher Nicht-Anspruch nicht in der Kampagnenbilanz enthalten.'
        )).replace('{relief}', fmt(relief, 1));
      note.dataset.campaignBalanceEffect = cal.campaign_balance_effect || 'unmodeled_non_claim';
      if (cal.scope) note.dataset.overlayScope = String(cal.scope);
      else delete note.dataset.overlayScope;
    } else {
      delete note.dataset.campaignBalanceEffect;
      delete note.dataset.overlayScope;
    }
  }
}

function campaignCostTotal(flows) {
  const f = flows || {};
  return Number(f.total_outflow_mio) || 0;
}

function buildCampaignForecast(quarters) {
  if (!campaignData || !campaignState || campaignState.timeline_complete) return [];
  if (campaignState.events && campaignState.events.pending) return [];
  let sim = JSON.parse(JSON.stringify(campaignState));
  Object.defineProperty(sim, '_campaign', { value: campaignData, enumerable: false, writable: true });
  if (sim.events) { sim.events.enabled = false; sim.events.pending = null; }
  const maxSteps = Math.min(quarters, Math.max(0, campaignState.max_quarters - campaignState.quarter_index));
  const points = [];
  for (let i = 0; i < maxSteps; i += 1) {
    const next = stepQuarter(sim, campaignData);
    const last = next.history && next.history.length ? next.history[next.history.length - 1] : null;
    points.push({
      label: (last && last.label) || next.current_quarter_label,
      quarter_index: last && Number.isInteger(last.quarter_index) ? last.quarter_index : next.quarter_index - 1,
      cost: campaignCostTotal(next.flows)
    });
    sim = next;
    if (next.timeline_complete) break;
  }
  return points;
}

function renderCampaignCostChart() {
  const svg = document.getElementById('campaignCostChart');
  const wrap = svg ? svg.parentElement : null;
  const emptyEl = document.getElementById('campaignCostEmpty');
  const summaryEl = document.getElementById('campaignCostSummary');
  if (!svg || !wrap || !campaignState || !campaignData) return;
  const actual = [];
  const seenQuarters = new Set();
  (campaignState.history || []).forEach((snap) => {
    if (!snap || snap.event_type === 'buyback') return;
    if (!Number.isInteger(snap.quarter_index) || seenQuarters.has(snap.quarter_index)) return;
    seenQuarters.add(snap.quarter_index);
    actual.push({
      label: snap.label || `Q${(snap.quarter_index % 4) + 1} ${campaignState.start_year + Math.floor(snap.quarter_index / 4)}`,
      quarter_index: snap.quarter_index,
      cost: campaignCostTotal(snap.flows)
    });
  });
  actual.sort((a, b) => a.quarter_index - b.quarter_index);
  const forecast = buildCampaignForecast(8);
  const hasActivity = actual.some((p) => p.cost > 0) || forecast.some((p) => p.cost > 0);
  if (!hasActivity) {
    wrap.hidden = true;
    if (emptyEl) emptyEl.hidden = false;
    if (summaryEl) summaryEl.textContent = '';
    return;
  }
  wrap.hidden = false;
  if (emptyEl) emptyEl.hidden = true;

  const NS = 'http://www.w3.org/2000/svg';
  const W = 720;
  const H = 250;
  const padL = 58;
  const padR = 18;
  const padT = 20;
  const padB = 38;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const allCosts = actual.map((p) => p.cost).concat(forecast.map((p) => p.cost));
  const maxCost = Math.max(0, ...allCosts);
  const maxY = maxCost > 0 ? maxCost * 1.15 : 1;
  const totalPoints = actual.length + forecast.length;
  const xAt = (idx) => padL + (totalPoints > 1 ? (idx / (totalPoints - 1)) * plotW : plotW / 2);
  const yAt = (cost) => padT + plotH - (Math.max(0, cost) / maxY) * plotH;

  while (svg.firstChild) svg.removeChild(svg.firstChild);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const make = (tag, attrs, text) => {
    const el = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach((k) => el.setAttribute(k, String(attrs[k])));
    if (text !== undefined) el.textContent = titleOrText(text);
    return el;
  };
  function titleOrText(value) { return value; }
  const titleEl = make('title', { id: 'campaignCostChartTitle' }, t('campaign_cost_chart_title', 'Kostenverlauf & Prognose'));
  const descEl = make('desc', { id: 'campaignCostChartDesc' }, t('campaign_cost_chart_desc', 'Liniendiagramm der tatsächlichen Kosten je Quartal und der Prognose für die nächsten Quartale.'));
  svg.appendChild(titleEl);
  svg.appendChild(descEl);

  // Grid + y-axis labels
  [0, 0.5, 1].forEach((frac) => {
    const y = padT + plotH - frac * plotH;
    svg.appendChild(make('line', { x1: padL, y1: y, x2: W - padR, y2: y, stroke: '#d6e5e1', 'stroke-width': 1 }));
    svg.appendChild(make('text', { x: padL - 8, y: y + 3, 'text-anchor': 'end', 'font-size': 10, fill: '#5a716d' }, fmt(maxY * frac, 1)));
  });
  svg.appendChild(make('text', { x: padL, y: 12, 'font-size': 10, 'font-weight': 700, fill: '#526b66' }, t('campaign_cost_chart_axis_y', 'Mio. € / Quartal')));

  const pts = actual.map((p, i) => ({ ...p, x: xAt(i), y: yAt(p.cost), kind: 'actual' }))
    .concat(forecast.map((p, j) => ({ ...p, x: xAt(actual.length + j), y: yAt(p.cost), kind: 'forecast' })));

  // Forecast line starts at the last actual point (continuity), otherwise at first forecast point.
  const forecastPts = [];
  if (actual.length > 0 && forecast.length > 0) {
    forecastPts.push(pts[actual.length - 1]);
  }
  for (let i = actual.length; i < pts.length; i += 1) forecastPts.push(pts[i]);
  if (forecastPts.length > 1) {
    const d = forecastPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    svg.appendChild(make('path', { d, fill: 'none', stroke: '#d97706', 'stroke-width': 3, 'stroke-dasharray': '7 5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  }
  if (pts.length > 1) {
    const actualPts = pts.filter((p) => p.kind === 'actual');
    if (actualPts.length > 1) {
      const d = actualPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
      svg.appendChild(make('path', { d, fill: 'none', stroke: '#0f766e', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    }
  }
  // Points
  pts.forEach((p) => {
    const c = make('circle', {
      cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: p.kind === 'actual' ? 3.6 : 3.2,
      fill: p.kind === 'actual' ? '#0f766e' : '#fffdf5',
      stroke: p.kind === 'actual' ? '#0f766e' : '#d97706', 'stroke-width': 2
    });
    const tip = `${p.label}: ${fmt(p.cost, 1)} Mio. € (${p.kind === 'actual' ? t('campaign_cost_chart_actual', 'Tatsächlich') : t('campaign_cost_chart_forecast', 'Prognose')})`;
    const tipEl = make('title', {}, tip);
    c.appendChild(tipEl);
    svg.appendChild(c);
  });
  // Vertical separation between actual and forecast
  if (actual.length > 0 && forecast.length > 0) {
    const sepX = (pts[actual.length - 1].x + pts[actual.length].x) / 2;
    svg.appendChild(make('line', { x1: sepX, y1: padT, x2: sepX, y2: padT + plotH, stroke: '#e2c9a0', 'stroke-width': 1, 'stroke-dasharray': '3 4' }));
  }
  // X labels (thinned to avoid overlap)
  const xStep = Math.max(1, Math.ceil(pts.length / 6));
  pts.forEach((p, idx) => {
    if (idx % xStep !== 0 && idx !== pts.length - 1) return;
    svg.appendChild(make('text', { x: p.x, y: H - 14, 'text-anchor': 'middle', 'font-size': 9.5, fill: '#5a716d' }, p.label));
  });

  const actualSum = actual.reduce((sum, p) => sum + p.cost, 0);
  const forecastSum = forecast.reduce((sum, p) => sum + p.cost, 0);
  if (summaryEl) {
    if (forecast.length > 0) {
      const base = fillTemplate(
        'campaign_cost_chart_summary',
        'Bisher {actual} Mio. € · Prognose nächste {quarters} Quartale: {forecast} Mio. €',
        { actual: fmt(actualSum, 1), quarters: forecast.length, forecast: fmt(forecastSum, 1) }
      );
      const next = fillTemplate('campaign_cost_chart_next', 'Nächstes Quartal: {cost} Mio. €', { cost: fmt(forecast[0].cost, 1) });
      summaryEl.textContent = `${base} · ${next}`;
    } else {
      summaryEl.textContent = fillTemplate(
        'campaign_cost_chart_summary_actual',
        'Bisher {actual} Mio. €',
        { actual: fmt(actualSum, 1) }
      );
    }
  }
}


function europeVerdictLabel(verdict) {
  const keyMap = {
    prioritize: 'europe_badge_prioritize',
    conditional: 'europe_badge_conditional',
    not_prioritized: 'europe_badge_not_prioritized'
  };
  return t(keyMap[verdict] || verdict, verdict);
}

function europeModeLabel(mode) {
  return mode === 'sea_link' ? t('europe_mode_sea', 'See-/Fährzubringer') : t('europe_mode_land', 'TSB-Korridor');
}

function europeHubTierLabel(tier) {
  if (tier === 'core') return t('europe_legend_core', 'Kern-Hub (41)');
  if (tier === 'forwarder') return t('europe_legend_forwarder', 'Speditionshub (20)');
  if (tier === 'top100') return t('europe_legend_top100', 'Top-100-Speditionsstandort');
  if (tier === 'support') return t('europe_legend_support', 'Regionaler Stützpunkt');
  if (tier === 'mega') return t('europe_legend_mega', 'Mega-/Bahn-/Hafenknoten');
  return t('europe_legend_expansion', 'Erweiterungshub (39)');
}

function renderEuropeChapterOptions() {
  const select = document.getElementById('europeChapter');
  if (!select || !worldData) return;
  select.innerHTML = '';
  const allOpt = document.createElement('option');
  allOpt.value = 'all';
  allOpt.textContent = t('europe_chapter_all', 'Alle Kapitel');
  select.appendChild(allOpt);
  const chapters = (worldData.chapters || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  chapters.forEach((chapter) => {
    const opt = document.createElement('option');
    opt.value = chapter.id;
    opt.textContent = t(chapter.title_key, chapter.id);
    select.appendChild(opt);
  });
  if (!chapters.some((c) => c.id === europeChapter)) europeChapter = 'all';
  select.value = europeChapter;
}

function renderEuropeMap(solverById, network) {
  const svg = document.getElementById('europeMap');
  if (!svg || !worldData) return;
  const NS = 'http://www.w3.org/2000/svg';
  const W = 900;
  const H = 520;
  const latMin = 34.5;
  const latMax = 64.5;
  const lonMin = -11;
  const lonMax = 33;
  const padX = 24;
  const padY = 20;
  function project(coords) {
    const lat = Number(coords[0]);
    const lon = Number(coords[1]);
    const x = padX + ((lon - lonMin) / (lonMax - lonMin)) * (W - 2 * padX);
    const y = padY + ((latMax - lat) / (latMax - latMin)) * (H - 2 * padY);
    return [x, y];
  }
  const selected = europeSelected;
  const selectedEndpointIds = new Set();
  (worldData.routes || []).forEach((route) => {
    if (!selected.has(route.id)) return;
    selectedEndpointIds.add(route.from);
    selectedEndpointIds.add(route.to);
  });
  const chapterHubIds = new Set();
  if (europeChapter !== 'all') {
    const ch = (worldData.chapters || []).find((c) => c.id === europeChapter);
    (ch && ch.hub_ids || []).forEach((id) => chapterHubIds.add(id));
  }
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const make = (tag, attrs, text) => {
    const el = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach((k) => el.setAttribute(k, String(attrs[k])));
    if (text !== undefined) el.textContent = text;
    return el;
  };
  svg.appendChild(make('title', { id: 'europeMapTitleSvg' }, t('europe_map_title', 'Europas 195 Hubs, Mega-Cluster & Industrieanker')));
  svg.appendChild(make('desc', { id: 'europeMapDesc' }, t('europe_map_desc', '')));
  svg.appendChild(make('rect', { x: 0, y: 0, width: W, height: H, rx: 14, fill: '#edf5f3' }));
  for (let gx = -10; gx <= 30; gx += 10) {
    const [x] = project([50, gx]);
    svg.appendChild(make('line', { x1: x, y1: padY, x2: x, y2: H - padY, stroke: '#dbe9e6', 'stroke-width': 1, 'stroke-dasharray': '3 7' }));
  }
  for (let gy = 35; gy <= 65; gy += 5) {
    const [, y] = project([gy, 10]);
    if (y < padY || y > H - padY) continue;
    svg.appendChild(make('line', { x1: padX, y1: y, x2: W - padX, y2: y, stroke: '#dbe9e6', 'stroke-width': 1, 'stroke-dasharray': '3 7' }));
  }
  const forcedCorridors = (worldData.truck_forced_corridors && worldData.truck_forced_corridors.corridors) || [];
  forcedCorridors.forEach((corridor) => {
    const coords = corridor.coords || [];
    if (coords.length < 2) return;
    const d = coords.map((pt, idx) => {
      const [x, y] = project(pt);
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');
    const path = make('path', { d, class: 'europe-forced-path', 'data-europe-forced-corridor': corridor.id });
    path.appendChild(make('title', {}, `${corridor.name} · ${corridor.relation} · ${fmt(corridor.truck_flow_day, 0)} LKW/Tag · Druck ${corridor.pressure_index}/100`));
    svg.appendChild(path);
  });
  const routes = worldData.routes || [];
  const drawRoute = (route, isSelected) => {
    const sr = solverById.get(route.id);
    if (!sr) return;
    const verdict = sr.verdict || 'not_prioritized';
    const coords = route.coords || [];
    if (coords.length < 2) return;
    const d = coords.map((pt, idx) => {
      const [x, y] = project(pt);
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');
    const dimmed = europeChapter !== 'all' && route.chapter !== europeChapter;
    const classes = [
      'europe-route-path',
      `verdict-${verdict}`,
      route.mode === 'sea_link' ? 'sea' : '',
      isSelected ? 'is-selected' : '',
      dimmed && !isSelected ? 'is-dimmed' : ''
    ].filter(Boolean).join(' ');
    const attrs = { d, class: classes, 'data-europe-route': route.id, tabindex: '0', role: 'button', 'aria-label': route.name };
    const path = make('path', attrs);
    const tip = make('title', {}, `${route.name} · ${europeVerdictLabel(verdict)} · ${fmt(sr.length_km, 0)} km · ${fmt(sr.served_trucks_day, 0)} LKW/Tag`);
    path.appendChild(tip);
    svg.appendChild(path);
  };
  routes.forEach((route) => { if (!selected.has(route.id)) drawRoute(route, false); });
  routes.forEach((route) => { if (selected.has(route.id)) drawRoute(route, true); });

  const hubs = worldData.hubs || [];
  const labelIds = new Set(selectedEndpointIds);
  chapterHubIds.forEach((id) => labelIds.add(id));
  if (europeChapter === 'all' && labelIds.size === 0) {
    hubs.filter((h) => h.isSuperHub).forEach((h) => labelIds.add(h.id));
  }
  hubs.forEach((h) => {
    const [x, y] = project(h.coords);
    const nh = network.hubs[h.id] || {};
    const tier = h.tier || 'core';
    const r = Math.max(3.2, 2.5 + (Number(h.pressure) || 1) * 0.55);
    const classes = [
      'europe-hub',
      tier,
      Number(h.generator_trucks_day || 0) > 0 ? 'generator-pressure' : '',
      nh.connected ? 'is-connected' : '',
      nh.backpressure ? 'is-backpressure' : '',
      selectedEndpointIds.has(h.id) ? 'is-selected-endpoint' : ''
    ].filter(Boolean).join(' ');
    const circle = make('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), class: classes, 'data-europe-hub': h.id });
    const tierText = europeHubTierLabel(tier);
    const extras = [];
    if (h.forwarder) extras.push(h.forwarder);
    if (h.top100_rank) extras.push(`Top-100 #${h.top100_rank}`);
    if (Array.isArray(h.top100_ranks) && h.top100_ranks.length) extras.push(`Top-100 #${h.top100_ranks.join('/')}`);
    if (h.support_id && h.rationale) extras.push(h.rationale);
    if (h.mega_id && h.rationale) extras.push(h.rationale);
    if (Array.isArray(h.mega_cluster_ids) && h.mega_cluster_ids.length) extras.push(h.mega_cluster_ids.join('/'));
    if (Number(h.generator_trucks_day || 0) > 0) extras.push(`${fmt(h.generator_trucks_day, 0)} LKW/Tag Region`);
    circle.appendChild(make('title', {}, `${h.name} (${h.country}) · ${tierText}${extras.length ? ' · ' + extras.join(' · ') : ''}`));
    svg.appendChild(circle);
    if (labelIds.has(h.id) || ((tier === 'forwarder' || tier === 'top100' || tier === 'support') && selectedEndpointIds.has(h.id))) {
      const label = make('text', { x: x.toFixed(1), y: (y - r - 4).toFixed(1), class: 'europe-hub-label' }, h.shortName || h.id);
      svg.appendChild(label);
    }
  });
}

function renderEuropeLayerLists(network) {
  const forcedBox = document.getElementById('europeForcedList');
  const forced = network.truck_forced_corridors || [];
  if (forcedBox) {
    forcedBox.innerHTML = '';
    forced.forEach((c) => {
      const item = document.createElement('div');
      item.className = 'europe-layer-item europe-forced-item';
      item.setAttribute('data-europe-forced-corridor', c.id);
      item.style.borderLeftColor = c.color || '#dc2626';
      const strong = document.createElement('strong');
      strong.textContent = `${c.name} · ${fmt(c.truck_flow_day, 0)} LKW/Tag`;
      const meta = document.createElement('small');
      meta.textContent = `${c.relation} · Druck ${c.pressure_index}/100 · Lkw-Anteil ${fmt(c.truck_forced_share_pct, 0)} % · Entlastung ${fmt(c.relieved_trucks_day, 0)} / ${fmt(c.relief_potential_trucks_day, 0)} LKW/Tag`;
      const reason = document.createElement('small');
      reason.textContent = `${c.rail_waterway_problem || ''} ${c.main_problem || ''}`.trim();
      item.appendChild(strong);
      item.appendChild(meta);
      item.appendChild(reason);
      if (c.selected_route_ids && c.selected_route_ids.length) {
        const sel = document.createElement('small');
        sel.textContent = `${t('europe_route_selected', 'Ausgewählt')}: ${c.selected_route_ids.join(' · ')}`;
        item.appendChild(sel);
      }
      forcedBox.appendChild(item);
    });
    const potential = forced.reduce((sum, c) => sum + (c.relief_potential_trucks_day || 0), 0);
    const relieved = forced.reduce((sum, c) => sum + (c.relieved_trucks_day || 0), 0);
    setCampaignText('europeForcedSummary', fillTemplate(
      'europe_forced_summary',
      '{relieved} von {potential} LKW/Tag Entlastungspotenzial erschlossen · {share} % des Druckpotenzials.',
      {
        relieved: fmt(relieved, 0),
        potential: fmt(potential, 0),
        share: fmt(potential > 0 ? (relieved / potential) * 100 : 0, 1)
      }
    ));
  }
  const campusBox = document.getElementById('europeCampusList');
  if (campusBox && worldData.forwarder_campuses) {
    campusBox.innerHTML = '';
    (worldData.forwarder_campuses.campuses || []).forEach((campus) => {
      const item = document.createElement('div');
      item.className = 'europe-layer-item';
      item.setAttribute('data-europe-campus', campus.id);
      const strong = document.createElement('strong');
      strong.textContent = `${campus.name} · ${campus.city} (${campus.country})`;
      const small = document.createElement('small');
      small.textContent = `${(campus.forwarders || []).join(' · ')} · ${campus.role || ''}`;
      item.appendChild(strong);
      item.appendChild(small);
      campusBox.appendChild(item);
    });
  }
  const supportBox = document.getElementById('europeSupportList');
  if (supportBox && worldData.support_points) {
    supportBox.innerHTML = '';
    (worldData.support_points.support_points || []).forEach((sp) => {
      const item = document.createElement('div');
      item.className = 'europe-layer-item';
      item.setAttribute('data-europe-support', sp.id);
      const strong = document.createElement('strong');
      strong.textContent = `${sp.name} · ${sp.country}`;
      const small = document.createElement('small');
      small.textContent = sp.rationale || '';
      item.appendChild(strong);
      item.appendChild(small);
      supportBox.appendChild(item);
    });
  }
  const generatorBox = document.getElementById('europeGeneratorList');
  const generators = (worldData.large_generators && worldData.large_generators.generators) || [];
  const regional = network.regional_feeders || {};
  setCampaignText('europeGeneratorsSummary', fillTemplate(
    'europe_generators_summary',
    '{connected} von {total} Großlager-/Industrieankern am Netz · {trucks} LKW/Tag regional angebunden.',
    {
      connected: regional.generators_connected || 0,
      total: regional.generators_total || generators.length,
      trucks: fmt(regional.trucks_connected_day || 0, 0)
    }
  ));
  if (generatorBox) {
    generatorBox.innerHTML = '';
    const byCategory = {};
    for (const cat of ((worldData.large_generators && worldData.large_generators.categories) || [])) {
      byCategory[cat.id] = cat.title || cat.id;
    }
    const sorted = generators.slice().sort((a, b) => (b.trucks_per_day || 0) - (a.trucks_per_day || 0));
    sorted.forEach((g) => {
      const item = document.createElement('div');
      item.className = 'europe-layer-item';
      item.setAttribute('data-europe-generator', g.category || 'other');
      const strong = document.createElement('strong');
      strong.textContent = `${g.name} · ${fmt(g.trucks_per_day || 0, 0)} LKW/Tag`;
      const small = document.createElement('small');
      const hubNames = (g.regional_feeders || []).map((f) => `${f.hub_name} (${fmt(f.trucks_per_day, 0)})`).join(' · ');
      small.textContent = `${byCategory[g.category] || g.category || ''} · ${g.city} (${g.country}) · ${hubNames}`;
      item.appendChild(strong);
      item.appendChild(small);
      generatorBox.appendChild(item);
    });
  }
  const megaBox = document.getElementById('europeMegaList');
  if (megaBox && worldData.mega_clusters) {
    megaBox.innerHTML = '';
    const hubById = new Map((worldData.hubs || []).map((h) => [h.id, h]));
    (worldData.mega_clusters.clusters || []).forEach((cluster) => {
      const item = document.createElement('div');
      item.className = 'europe-layer-item';
      item.setAttribute('data-europe-mega-cluster', cluster.id);
      const strong = document.createElement('strong');
      const dot = document.createElement('span');
      dot.style.cssText = `display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;background:${cluster.color || '#64748b'}`;
      strong.appendChild(dot);
      strong.appendChild(document.createTextNode(`${cluster.name} · ${cluster.hub_ids.length} Hubs`));
      const small = document.createElement('small');
      small.textContent = `${cluster.role || ''} ${(cluster.forwarders || []).join(' · ')}`;
      item.appendChild(strong);
      item.appendChild(small);
      megaBox.appendChild(item);
    });
    (worldData.mega_clusters.strategic_networks || []).forEach((sn) => {
      const item = document.createElement('div');
      item.className = 'europe-layer-item';
      item.setAttribute('data-europe-strategic-network', sn.id);
      const strong = document.createElement('strong');
      strong.textContent = `${sn.operator} · ${sn.hub_ids.length} Knoten`;
      const small = document.createElement('small');
      small.textContent = `${sn.hub_ids.map((id) => (hubById.get(id) || {}).shortName || id).join(' · ')} · ${sn.note || ''}`;
      item.appendChild(strong);
      item.appendChild(small);
      megaBox.appendChild(item);
    });
  }
}

function toggleEuropeRoute(routeId) {
  if (!worldData || !routeId) return;
  if (europeSelected.has(routeId)) europeSelected.delete(routeId);
  else europeSelected.add(routeId);
  renderEurope();
}

function renderEurope() {
  if (!worldData) return;
  const SIM = window.TSBSimulation;
  if (!SIM || typeof SIM.solveEuropeRoutes !== 'function' || typeof SIM.evaluateEuropeNetwork !== 'function') return;
  const solver = SIM.solveEuropeRoutes(worldData);
  const network = SIM.evaluateEuropeNetwork(worldData, Array.from(europeSelected));
  const solverById = new Map(solver.ranked_routes.map((r) => [r.id, r]));
  const k = network.kpis || {};
  setCampaignText('europeKpiHubs', fmt(worldData.hubs.length, 0));
  setCampaignText('europeKpiConnected', `${fmt(network.connected_hubs, 0)} / ${fmt(worldData.hubs.length, 0)}`);
  setCampaignText('europeKpiRoutes', `${fmt(k.selected_routes || 0, 0)} / ${fmt(worldData.routes.length, 0)}`);
  setCampaignText('europeKpiServed', `${fmt(k.network_served_trucks_day || 0, 0)} LKW/Tag`);
  setCampaignText('europeKpiCost', formatMio(k.total_capex_mio_eur || 0, 0));
  setCampaignText('europeKpiBenefit', `${fmt(k.total_annual_public_benefit_mio_eur || 0, 1)} Mio. €/a`);
  setCampaignText('europeKpiCoverage', `${fmt((k.bcr || 0) * 100, 1)} %`);
  setCampaignText('europeKpiBackpressure', fmt(k.backpressure_hubs_count || 0, 0));
  setCampaignText('europeKpiGenerators', `${fmt(k.connected_generators || 0, 0)} / ${fmt(k.generators_total || 0, 0)}`);
  setCampaignText('europeSolverStatus', fillTemplate(
    'europe_solver_status',
    'Solver: {p} wirtschaftlich tragfähig, {c} Prüffälle (Auslastung/Netz), {n} nicht priorisiert ({total} Routen).',
    {
      p: solver.counts_by_verdict.prioritize || 0,
      c: solver.counts_by_verdict.conditional || 0,
      n: solver.counts_by_verdict.not_prioritized || 0,
      total: solver.routes_total || worldData.routes.length
    }
  ));
  const solverWarningEl = document.getElementById('europeSolverWarning');
  if (solverWarningEl) {
    const hasWarning = !!solver.suggestion_warning;
    solverWarningEl.hidden = !hasWarning;
    solverWarningEl.textContent = hasWarning ? t('europe_solver_warning', '') : '';
  }
  setCampaignText('europeNetworkSummary', fillTemplate(
    'europe_network_summary',
    '{connected} von {total} Hubs angeschlossen · {served} LKW/Tag · {cost} Mio. € Baukosten · Kostendeckung {bcr} %.',
    {
      connected: network.connected_hubs,
      total: worldData.hubs.length,
      served: fmt(k.network_served_trucks_day || 0, 0),
      cost: fmt(k.total_capex_mio_eur || 0, 0),
      bcr: fmt((k.bcr || 0) * 100, 1)
    }
  ));
  setCampaignText('europeN1Status', fillTemplate(
    'europe_n1_status',
    'N-1: {redundant} neue Hubs mit Zweitroute · {single} mit nur einer Route · {critical} kritische Korridore.',
    {
      redundant: k.n1_redundant_new_hubs || 0,
      single: k.n1_single_point_new_hubs || 0,
      critical: k.critical_routes_count || 0
    }
  ));
  renderEuropeMap(solverById, network);
  renderEuropeLayerLists(network);

  const list = document.getElementById('europeRouteList');
  if (list) {
    list.innerHTML = '';
    const chapterRoutes = solver.ranked_routes.filter((r) => europeChapter === 'all' || r.chapter === europeChapter);
    if (!chapterRoutes.length) {
      const empty = document.createElement('p');
      empty.className = 'europe-empty';
      empty.textContent = t('europe_no_routes', 'Keine Route in diesem Kapitel.');
      list.appendChild(empty);
    } else {
      chapterRoutes.forEach((r) => {
        const isSelected = europeSelected.has(r.id);
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `europe-route-card verdict-${r.verdict}${isSelected ? ' is-selected' : ''}`;
        card.setAttribute('data-europe-route', r.id);
        card.setAttribute('data-europe-verdict', r.verdict);
        card.setAttribute('data-europe-selected', String(isSelected));
        card.setAttribute('aria-pressed', String(isSelected));
        const top = document.createElement('span');
        top.className = 'europe-route-top';
        const name = document.createElement('strong');
        name.className = 'europe-route-name';
        name.textContent = `${r.name} (${r.from_name || r.from} → ${r.to_name || r.to})`;
        const badges = document.createElement('span');
        badges.className = 'europe-route-badges';
        const badgeVerdict = document.createElement('span');
        badgeVerdict.className = `europe-badge ${r.verdict}`;
        badgeVerdict.textContent = europeVerdictLabel(r.verdict);
        const badgeMode = document.createElement('span');
        badgeMode.className = `europe-badge${r.mode === 'sea_link' ? ' sea' : ''}`;
        badgeMode.textContent = europeModeLabel(r.mode);
        badges.appendChild(badgeVerdict);
        badges.appendChild(badgeMode);
        top.appendChild(name);
        top.appendChild(badges);
        const meta = document.createElement('span');
        meta.className = 'europe-route-meta';
        meta.textContent = fillTemplate(
          'europe_route_meta',
          '{km} km · {cost} Mio. € · {served} LKW/Tag · {score} Punkte',
          {
            km: fmt(r.length_km, 0),
            cost: fmt(r.capex_mio_eur, 0),
            served: fmt(r.served_trucks_day, 0),
            score: fmt(r.priority_score, 2)
          }
        );
        const econMeta = document.createElement('span');
        econMeta.className = 'europe-route-meta';
        econMeta.textContent = fillTemplate(
          'europe_route_econ_meta',
          'Kostendeckung {coverage} % · Saldo {saldo} Mio. €',
          { coverage: fmt((Number(r.bcr) || 0) * 100, 0), saldo: signed(Number(r.nki_mio_eur) || 0, 0) }
        );
        const state = document.createElement('span');
        state.className = 'europe-route-state';
        state.textContent = isSelected ? t('europe_route_selected', 'Ausgewählt') : t('europe_route_select', 'Route auswählen');
        card.appendChild(top);
        card.appendChild(meta);
        card.appendChild(econMeta);
        card.appendChild(state);
        card.addEventListener('click', () => toggleEuropeRoute(r.id));
        list.appendChild(card);
      });
    }
  }
}

function renderCampaign() {
  if (!campaignData || !campaignState) return;
  renderCampaignCockpit();
  renderCampaignOperational();
  renderCampaignQuarterPanel();
  renderCampaignEvents();
  renderCampaignCostChart();
  renderCampaignActiveBuilds();
  renderCampaignMap();
  renderCampaignRound();
  renderCampaignCalibration();
  renderCampaignReaction();
  renderCampaignBuybackPanel();
  renderCampaignHistory();
  renderCampaignFinal();
}

function chooseCampaignAction(actionId) {
  if (!campaignData || !campaignState || campaignState.timeline_complete) return;
  try {
    campaignState = startCampaignProject(campaignState, actionId, campaignData, calibrationSurrogate);
  } catch (err) {
    const status = document.getElementById('gameStatus');
    if (status) status.textContent = `Fehler: ${err.message}`;
    return;
  }
  renderCampaign();
}

function advanceCampaignQuarters(count) {
  if (!campaignData || !campaignState || campaignState.timeline_complete) return;
  try {
    campaignState = advanceQuarters(campaignState, count, campaignData, { stopOnCompletion: true });
  } catch (err) {
    const status = document.getElementById('gameStatus');
    if (status) status.textContent = `Fehler: ${err.message}`;
    return;
  }
  renderCampaign();
}

function chooseBuyback(actionId) {
  if (!campaignData || !campaignState) return;
  try {
    campaignState = buybackPillars(campaignState, actionId, campaignData, calibrationSurrogate);
  } catch (err) {
    const status = document.getElementById('gameStatus');
    if (status) status.textContent = `Fehler: ${err.message}`;
    return;
  }
  renderCampaign();
}

function chooseBuildMode(actionId, mode) {
  if (!campaignData || !campaignState) return;
  try {
    campaignState = setProjectBuildMode(campaignState, actionId, mode, campaignData, calibrationSurrogate);
  } catch (err) {
    const status = document.getElementById('gameStatus');
    if (status) status.textContent = `Fehler: ${err.message}`;
    return;
  }
  renderCampaign();
}

function chooseFinancingMix(actionId, preset) {
  if (!campaignData || !campaignState || preset === 'custom') return;
  try {
    campaignState = setProjectFinancingMix(campaignState, actionId, preset, campaignData, calibrationSurrogate);
  } catch (err) {
    const status = document.getElementById('gameStatus');
    if (status) status.textContent = `Fehler: ${err.message}`;
    return;
  }
  renderCampaign();
}

function chooseEventChoice(eventId, choiceId) {
  if (!campaignData || !campaignState) return;
  try {
    campaignState = resolveCampaignEvent(campaignState, eventId, choiceId, campaignData, calibrationSurrogate);
  } catch (err) {
    const status = document.getElementById('gameStatus');
    if (status) status.textContent = `Fehler: ${err.message}`;
    return;
  }
  renderCampaign();
}

function restartCampaign() {
  if (!campaignData) return;
  const dynEl = document.getElementById('campaignDynamicToggle');
  const seedEl = document.getElementById('campaignSeedInput');
  const dynamicWorld = !!(dynEl && dynEl.checked);
  const seed = seedEl && seedEl.value.trim() ? seedEl.value.trim() : '2027';
  campaignState = createInitialCampaignState(campaignData, calibrationSurrogate, {
    dynamicWorld,
    seed,
    eventsData: campaignEventsData
  });
  renderCampaign();
}

function freeActions() {
  const actions = [];
  for (const hubId of freeState.hubs) actions.push({ type: 'build_hub', hubId });
  for (const c of freeState.corridors) actions.push({ type: 'build_corridor', fromHubId: c.fromHubId, toHubId: c.toHubId });
  for (const hubId of Object.keys(freeState.anchors).sort()) {
    for (const anchor of freeState.anchors[hubId].slice().sort()) actions.push({ type: 'set_logistics_anchor', hubId, anchor });
  }
  if (freeState.darkFiber.enabled) {
    actions.push({
      type: 'toggle_dark_fiber',
      enabled: true,
      activeLengthKm: Number(freeState.darkFiber.activeLengthKm),
      contractedIruShare: Number(freeState.darkFiber.contractedIruShare)
    });
  }
  if (freeState.wasteHeat.enabled) {
    for (const st of freeState.wasteHeat.stations) {
      actions.push({
        type: 'set_waste_heat_station',
        hubId: st.hubId,
        enabled: true,
        localNetworkDistanceKm: Number(st.localNetworkDistanceKm),
        offtakeContracted: !!st.offtakeContracted
      });
    }
  }
  if (freeState.h2Row.enabled) {
    actions.push({
      type: 'reserve_h2_row',
      enabled: true,
      reservedLengthKm: Number(freeState.h2Row.reservedLengthKm),
      commodity: freeState.h2Row.commodity,
      externalFidConfirmed: !!freeState.h2Row.externalFidConfirmed,
      decoupledPermitting: !!freeState.h2Row.decoupledPermitting,
      kksAssessmentStatus: freeState.h2Row.kksAssessmentStatus
    });
  }
  return actions;
}

function freeSyncFormToState() {
  const seedEl = document.getElementById('freeSeed');
  freeState.seed = seedEl ? Number(seedEl.value) : 42;
  const df = document.getElementById('freeDarkFiber');
  freeState.darkFiber.enabled = !!(df && df.checked);
  freeState.darkFiber.activeLengthKm = Number((document.getElementById('freeDarkFiberKm') || {}).value || 0);
  freeState.darkFiber.contractedIruShare = Number((document.getElementById('freeDarkFiberShare') || {}).value || 0);
  const wh = document.getElementById('freeWasteHeat');
  freeState.wasteHeat.enabled = !!(wh && wh.checked);
  const row = document.getElementById('freeH2Row');
  freeState.h2Row.enabled = !!(row && row.checked);
  freeState.h2Row.reservedLengthKm = Number((document.getElementById('freeH2RowKm') || {}).value || 0);
  freeState.h2Row.commodity = (document.getElementById('freeH2Commodity') || {}).value || 'h2';
  freeState.h2Row.externalFidConfirmed = !!(document.getElementById('freeH2Fid') || {}).checked;
  freeState.h2Row.decoupledPermitting = !!(document.getElementById('freeH2Decoupled') || {}).checked;
  freeState.h2Row.kksAssessmentStatus = (document.getElementById('freeH2Kks') || {}).value || 'not_started';
}

function freeSetStatus(text) {
  const el = document.getElementById('freeStatus');
  if (el) el.textContent = text;
}

function freeFillSelect(id, options, value) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = '';
  options.forEach(([val, label]) => {
    const opt = document.createElement('option');
    opt.value = val;
    opt.textContent = label;
    el.appendChild(opt);
  });
  if (value !== undefined && options.some(([v]) => v === value)) el.value = value;
}

function freeRender() {
  const hubOptions = freeState.hubs.map((h) => [h, h]);
  freeFillSelect('freeFromHub', hubOptions, (document.getElementById('freeFromHub') || {}).value);
  freeFillSelect('freeToHub', hubOptions, (document.getElementById('freeToHub') || {}).value);
  freeFillSelect('freeAnchorHub', hubOptions, (document.getElementById('freeAnchorHub') || {}).value);
  freeFillSelect('freeWasteHub', hubOptions, (document.getElementById('freeWasteHub') || {}).value);
  const actionList = document.getElementById('freeActionList');
  if (actionList) {
    const actions = freeActions();
    actionList.textContent = actions.length ? JSON.stringify(actions, null, 2) : 'Noch keine Aktionen.';
  }
  const clear = document.getElementById('freeClearBtn');
  if (clear) clear.disabled = false;
}

const FREE_FLAG_TEXT = {
  waste_heat_distance_over_30km: 'Abwärmestandort liegt über 30 km entfernt',
  h2_row_kks_pending_before_fid: 'Prüfnachweis für die unterirdische Leitungstrasse noch offen',
  h2_row_coupled_to_core_permitting: 'Genehmigung der Leitungstrasse ist an den Kernbau gekoppelt',
  dark_fiber_length_capped: 'Glasfaserlänge auf die gebaute Strecke begrenzt',
  h2_row_length_capped: 'Leitungstrasse auf die gebaute Strecke begrenzt'
};

function freeResultCard(title, lines) {
  const card = document.createElement('article');
  card.className = 'free-result';
  const h = document.createElement('h4');
  h.textContent = title;
  card.appendChild(h);
  for (const line of lines) {
    const p = document.createElement('p');
    p.textContent = line;
    card.appendChild(p);
  }
  return card;
}

function freeClaimedSummary(actual) {
  const b = actual.axes.bankability;
  const summary = {
    bankability: {
      dscr_base: b.dscrBase,
      dscr_opt: b.dscrOpt,
      base_dscr_unchanged: true,
      debt_sizing_basis: 'base_only'
    },
    system_impact: {
      trucks_shifted_per_day: actual.axes.systemImpact.trucksShiftedPerDay,
      hvdc_transit_gw: actual.axes.systemImpact.hvdcTransitGw,
      included_in_core_freight_and_power: false
    },
    regional_pull: {
      connected_hub_count: actual.axes.regionalPull.connectedHubCount,
      catchup_hub_count: actual.axes.regionalPull.catchupHubCount,
      drain_hub_count: actual.axes.regionalPull.drainHubCount,
      additional_hub_pull_included: false
    },
    execution_readiness: {
      permitting_risk_level: actual.axes.executionReadiness.multiUtility.permittingRiskLevel,
      decoupled_from_core_build: actual.axes.executionReadiness.multiUtility.decoupledFromCoreBuild,
      blocking_flags: actual.axes.executionReadiness.multiUtility.blockingFlags.slice()
    }
  };
  const optDelta = b.multiUtility.cfadsOptDeltaMioPerYear;
  if (Number.isFinite(optDelta) && optDelta >= 0 && optDelta <= 1000) {
    summary.bankability.multi_utility_opt_delta_mio_y = optDelta;
  }
  return summary;
}

function freeRenderExport() {
  const area = document.getElementById('freeExportJson');
  const copy = document.getElementById('freeCopyBtn');
  if (!area) return;
  if (!freeLastExport) {
    area.value = '';
    if (copy) copy.disabled = true;
    return;
  }
  if (!freeEngineCommit) {
    area.value = '';
    if (copy) copy.disabled = true;
    freeSetStatus('Auswertung lokal fertig. Für den Export wird der aktuelle Engine-Commit benötigt; bitte GitHub-API-Verbindung prüfen oder die Seite mit ?commit=<40-Zeichen-SHA> öffnen.');
    return;
  }
  const payload = {
    schema_version: '2.2.0',
    engine_commit: freeEngineCommit,
    seed: freeLastExport.seed,
    actions: freeLastExport.actions,
    claimed_summary: freeLastExport.claimed_summary
  };
  area.value = JSON.stringify(payload, null, 2);
  if (copy) copy.disabled = false;
  if (!freeLastExport.evaluated) {
    freeLastExport.evaluated = true;
    freeSetStatus('Auswertung lokal fertig. Export enthält nur Bau-Aktionen und die nachgerechnete Zusammenfassung.');
  }
}

function freeEvaluate() {
  try {
    freeSyncFormToState();
    const seedEl = document.getElementById('freeSeed');
    if (seedEl && String(seedEl.value).trim() === '') {
      throw new Error('Seed muss eine ganze Zahl zwischen 0 und 4294967295 sein.');
    }
    if (!Number.isInteger(freeState.seed) || freeState.seed < 0 || freeState.seed > 4294967295) {
      throw new Error('Seed muss eine ganze Zahl zwischen 0 und 4294967295 sein.');
    }
    const checkSchemaRange = (value, min, max, label) => {
      if (!Number.isFinite(value) || value < min || value > max) {
        throw new Error(`${label}: Wert muss zwischen ${min} und ${max} liegen.`);
      }
    };
    if (freeState.darkFiber.enabled) {
      checkSchemaRange(freeState.darkFiber.activeLengthKm, 0, 20000, 'Glasfaserlänge (km)');
      checkSchemaRange(freeState.darkFiber.contractedIruShare, 0, 1, 'Gebuchter Glasfaseranteil');
    }
    if (freeState.h2Row.enabled) {
      checkSchemaRange(freeState.h2Row.reservedLengthKm, 0, 20000, 'Länge der Leitungstrasse (km)');
    }
    if (freeState.wasteHeat.enabled) {
      for (const st of freeState.wasteHeat.stations) {
        checkSchemaRange(st.localNetworkDistanceKm, 0, 100, 'Entfernung der Abwärme-Station (km)');
      }
    }
    const actions = freeActions();
    if (actions.length < 1) throw new Error('Bitte mindestens einen Knoten hinzufügen.');
    if (actions.length > 120) throw new Error('Maximal 120 Aktionen sind erlaubt.');
    const powerStatus = calibrationSurrogate && calibrationSurrogate.power_grid_pypsa && calibrationSurrogate.power_grid_pypsa.status
      ? calibrationSurrogate.power_grid_pypsa.status : 'pending_offline_run';
    const input = buildEngineInputFromActions(actions, freeState.seed, powerStatus);
    const actual = evaluateFreeBuildPlan(input);
    const b = actual.axes.bankability;
    const si = actual.axes.systemImpact;
    const rp = actual.axes.regionalPull;
    const er = actual.axes.executionReadiness;
    const riskLabel = er.multiUtility.permittingRiskLevel === 'elevated' ? 'erhöht' : (er.multiUtility.permittingRiskLevel === 'moderate' ? 'mittel' : 'gering');
    const flags = er.multiUtility.blockingFlags.map((f) => FREE_FLAG_TEXT[f] || f);
    const box = document.getElementById('freeResults');
    if (box) {
      box.textContent = '';
      box.appendChild(freeResultCard('Finanzielle Tragfähigkeit', [
        `Rückflussdeckung Basis: ${fmt(b.dscrBase, 2)}`,
        `Rückflussdeckung mit Zusatzoptionen: ${fmt(b.dscrOpt, 2)}`,
        `Baukosten: ${fmt(b.capexMioEur, 1)} Mio. €`,
        `Brückenkosten je Quartal: ${fmt(b.bridgeCostMioQ, 1)} Mio. €`,
        `Teilnetze: ${fmt(b.componentCount, 0)}`
      ]));
      box.appendChild(freeResultCard('Systemwirkung', [
        `Verlagerte LKW pro Tag: ${fmt(si.trucksShiftedPerDay, 0)}`,
        `Strom-Transitleistung: ${fmt(si.hvdcTransitGw, 1)} GW`,
        `CO₂-Minderung: ${fmt(si.co2SavedTPerYear, 0)} t pro Jahr`
      ]));
      box.appendChild(freeResultCard('Regionale Anbindung', [
        `Angeschlossene Knoten: ${fmt(rp.connectedHubCount, 0)}`,
        `Aufholende Knoten: ${fmt(rp.catchupHubCount, 0)}`,
        `Knoten ohne Anker: ${fmt(rp.drainHubCount, 0)}`
      ]));
      box.appendChild(freeResultCard('Umsetzungsreife', [
        `Rückhalt: ${fmt(er.supportPctNet, 1)} %`,
        `Genehmigungsrisiko: ${riskLabel}`,
        `Längste Bauzeit: ${fmt(er.buildYearsMax, 1)} Jahre`,
        flags.length ? `Offene Punkte: ${flags.join('; ')}` : 'Offene Punkte: keine'
      ]));
    }
    freeLastExport = {
      seed: freeState.seed,
      actions,
      claimed_summary: freeClaimedSummary(actual),
      evaluated: false
    };
    const area = document.getElementById('freeExportJson');
    if (area) area.value = '';
    freeRenderExport();
    freeRender();
    return actual;
  } catch (err) {
    freeLastExport = null;
    const box = document.getElementById('freeResults');
    if (box) box.textContent = '';
    const area = document.getElementById('freeExportJson');
    if (area) area.value = '';
    const copy = document.getElementById('freeCopyBtn');
    if (copy) copy.disabled = true;
    freeSetStatus(`Fehler: ${err.message}`);
    return null;
  }
}

async function resolveFreeEngineCommit() {
  const queryCommit = params.get('commit');
  if (/^[0-9a-f]{40}$/.test(String(queryCommit || ''))) return queryCommit;
  if (/^[0-9a-f]{40}$/.test(String(window.TSB_ENGINE_COMMIT || ''))) return window.TSB_ENGINE_COMMIT;
  try {
    const res = await fetch('https://api.github.com/repos/huepfer13/tsb-europa-backbone/commits/feat/v2.2-free-campaign', {
      cache: 'no-store',
      headers: { Accept: 'application/vnd.github+json' }
    });
    if (res && res.ok) {
      const data = await res.json();
      if (/^[0-9a-f]{40}$/.test(String(data && data.sha || ''))) return data.sha;
    }
  } catch (err) { /* offline: export bleibt deaktiviert, Auswertung funktioniert lokal */ }
  return null;
}

function bindFreeExplorer() {
  const validId = (v) => /^[a-z0-9][a-z0-9_-]{1,47}$/.test(v);
  const addHub = document.getElementById('freeAddHub');
  if (addHub) addHub.addEventListener('click', () => {
    const input = document.getElementById('freeHubId');
    const id = input ? input.value.trim() : '';
    if (!validId(id)) { freeSetStatus('Knoten-Kennung: 2–48 Zeichen, Kleinbuchstaben, Ziffern, _ oder -.'); return; }
    if (freeState.hubs.includes(id)) { freeSetStatus('Dieser Knoten existiert bereits.'); return; }
    freeState.hubs.push(id);
    if (input) input.value = '';
    freeRender();
    freeSetStatus(`Knoten ${id} hinzugefügt.`);
  });
  const addCorridor = document.getElementById('freeAddCorridor');
  if (addCorridor) addCorridor.addEventListener('click', () => {
    const a = (document.getElementById('freeFromHub') || {}).value;
    const b = (document.getElementById('freeToHub') || {}).value;
    if (!a || !b) { freeSetStatus('Bitte Start- und Zielknoten wählen.'); return; }
    if (a === b) { freeSetStatus('Start- und Zielknoten müssen verschieden sein.'); return; }
    const key = [a, b].sort().join('|');
    if (freeState.corridors.some((c) => [c.fromHubId, c.toHubId].sort().join('|') === key)) {
      freeSetStatus('Dieser Korridor ist bereits vorhanden.'); return;
    }
    freeState.corridors.push({ fromHubId: a, toHubId: b });
    freeRender();
    freeSetStatus('Korridor hinzugefügt (Standardlänge 50 km).');
  });
  const addAnchor = document.getElementById('freeAddAnchor');
  if (addAnchor) addAnchor.addEventListener('click', () => {
    const hub = (document.getElementById('freeAnchorHub') || {}).value;
    const anchor = (document.getElementById('freeAnchorType') || {}).value;
    if (!hub || !anchor) { freeSetStatus('Bitte Anker-Knoten und Anker-Art wählen.'); return; }
    if (!freeState.anchors[hub]) freeState.anchors[hub] = [];
    if (freeState.anchors[hub].includes(anchor)) { freeSetStatus('Dieser Anker ist bereits gesetzt.'); return; }
    freeState.anchors[hub].push(anchor);
    freeRender();
    freeSetStatus('Logistik-Anker gesetzt.');
  });
  const addWaste = document.getElementById('freeAddWasteHeat');
  if (addWaste) addWaste.addEventListener('click', () => {
    const hub = (document.getElementById('freeWasteHub') || {}).value;
    const dist = Number((document.getElementById('freeWasteDistance') || {}).value);
    const offtake = !!(document.getElementById('freeWasteOfftake') || {}).checked;
    if (!hub) { freeSetStatus('Bitte eine Station wählen.'); return; }
    if (!Number.isFinite(dist) || dist < 0 || dist > 100) { freeSetStatus('Entfernung muss zwischen 0 und 100 km liegen.'); return; }
    freeState.wasteHeat.stations = freeState.wasteHeat.stations.filter((s) => s.hubId !== hub);
    freeState.wasteHeat.stations.push({ hubId: hub, localNetworkDistanceKm: dist, offtakeContracted: offtake });
    const wh = document.getElementById('freeWasteHeat');
    if (wh) wh.checked = true;
    freeState.wasteHeat.enabled = true;
    freeRender();
    freeSetStatus('Abwärme-Station übernommen.');
  });
  const evalBtn = document.getElementById('freeEvaluateBtn');
  if (evalBtn) evalBtn.addEventListener('click', freeEvaluate);
  const clearBtn = document.getElementById('freeClearBtn');
  if (clearBtn) clearBtn.addEventListener('click', () => {
    freeState.hubs = [];
    freeState.corridors = [];
    freeState.anchors = {};
    freeState.darkFiber = { enabled: false, activeLengthKm: 0, contractedIruShare:0 };
    freeState.wasteHeat = { enabled: false, stations: [] };
    freeState.h2Row = { enabled: false, reservedLengthKm: 0, commodity: 'h2', externalFidConfirmed: false, decoupledPermitting: true, kksAssessmentStatus: 'not_started' };
    freeLastExport = null;
    const box = document.getElementById('freeResults');
    if (box) box.textContent = '';
    const area = document.getElementById('freeExportJson');
    if (area) area.value = '';
    const copy = document.getElementById('freeCopyBtn');
    if (copy) copy.disabled = true;
    freeRender();
    freeSetStatus('Plan zurückgesetzt.');
  });
  const copyBtn = document.getElementById('freeCopyBtn');
  if (copyBtn) copyBtn.addEventListener('click', () => {
    const area = document.getElementById('freeExportJson');
    if (!area || !area.value) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(area.value).then(() => freeSetStatus('Export-JSON kopiert.')).catch(() => freeSetStatus('Kopieren nicht möglich; bitte Text markieren und kopieren.'));
    } else {
      area.select();
      freeSetStatus('Kopieren nicht verfügbar; bitte Text markieren und kopieren.');
    }
  });
  freeRender();
  resolveFreeEngineCommit().then((sha) => {
    freeEngineCommit = sha;
    if (freeLastExport) freeRenderExport();
  });
}

function setMode(mode, updateLocation) {
  activeMode = (mode === 'lab' || mode === 'europe' || mode === 'free') ? mode : 'campaign';
  document.documentElement.dataset.gameMode = activeMode;
  const panels = { campaign: 'campaignMode', lab: 'labMode', europe: 'europeMode', free: 'freeMode' };
  const tabs = { campaign: 'tabCampaign', lab: 'tabLab', europe: 'tabEurope', free: 'tabFree' };
  Object.keys(panels).forEach((key) => {
    const el = document.getElementById(panels[key]);
    if (el) el.hidden = activeMode !== key;
  });
  Object.keys(tabs).forEach((key) => {
    const tab = document.getElementById(tabs[key]);
    if (!tab) return;
    tab.setAttribute('aria-selected', String(activeMode === key));
    tab.tabIndex = activeMode === key ? 0 : -1;
  });
  if (updateLocation) {
    const p = new URLSearchParams(window.location.search);
    if (lang && lang !== 'de') p.set('lang', lang); else p.delete('lang');
    if (activeMode === 'lab') {
      p.set('mode', 'lab');
      if (state && state.actions.length) p.set('path', serializePath(state)); else p.delete('path');
      const qs = p.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
      render();
    } else if (activeMode === 'europe') {
      p.set('mode', 'europe');
      p.delete('path');
      const qs = p.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
      renderEurope();
    } else if (activeMode === 'free') {
      p.set('mode', 'free');
      p.delete('path');
      const qs = p.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
      freeRender();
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
  const [uiDe, uiLang, cm, pareto, campaign, surrogate, world, campaignEvents] = await Promise.all([
    fetch('i18n/de/ui.json', { cache: 'no-store' }).then((r) => r.json()),
    fetch(`i18n/${lang}/ui.json`, { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
    fetch('data/cost_model.json', { cache: 'no-store' }).then((r) => r.json()),
    fetch('data/game_pareto.json', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
    fetch('data/game_campaign.json', { cache: 'no-store' }).then((r) => r.json()),
    fetch('data/calibration_surrogate.json', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
    fetch('data/game_world.json', { cache: 'no-store' }).then((r) => r.ok ? r.json() : null).catch(() => null),
    fetch('data/campaign_events.json', { cache: 'no-store' }).then((r) => r.ok ? r.json() : null).catch(() => null)
  ]);
  ui = Object.assign({}, uiDe, uiLang || {});
  t = (key, fallback) => ui[key] || fallback || key;
  paretoData = pareto;
  campaignData = campaign;
  calibrationSurrogate = surrogate || null;
  worldData = world || null;
  campaignEventsData = campaignEvents || null;
  const initialDynamic = params.get('dynamic') === '1' || params.has('seed');
  const initialSeed = params.get('seed') || '2027';
  campaignState = createInitialCampaignState(campaignData, calibrationSurrogate, {
    dynamicWorld: initialDynamic,
    seed: initialSeed,
    eventsData: campaignEventsData
  });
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
      const rawMode = tab.getAttribute('data-mode');
      const mode = (rawMode === 'lab' || rawMode === 'europe' || rawMode === 'free') ? rawMode : 'campaign';
      if (mode === activeMode) return;
      setMode(mode, true);
      if (mode === 'campaign') renderCampaign();
      if (mode === 'europe') renderEurope();
      if (mode === 'free') freeRender();
    });
  });
  bindFreeExplorer();
  renderEuropeChapterOptions();
  const europeChapterSelect = document.getElementById('europeChapter');
  if (europeChapterSelect) {
    europeChapterSelect.addEventListener('change', () => {
      europeChapter = europeChapterSelect.value || 'all';
      renderEurope();
    });
  }
  const europeApply = document.getElementById('europeSolverApply');
  if (europeApply) {
    europeApply.addEventListener('click', () => {
      if (!worldData || !window.TSBSimulation) return;
      const solver = window.TSBSimulation.solveEuropeRoutes(worldData);
      europeSelected = new Set(solver.suggested_route_ids || []);
      europeChapter = 'all';
      const chapterSelect = document.getElementById('europeChapter');
      if (chapterSelect) chapterSelect.value = 'all';
      renderEurope();
    });
  }
  const europeReset = document.getElementById('europeReset');
  if (europeReset) {
    europeReset.addEventListener('click', () => {
      europeSelected = new Set();
      renderEurope();
    });
  }
  const europeMapEl = document.getElementById('europeMap');
  if (europeMapEl) {
    europeMapEl.addEventListener('click', (ev) => {
      const target = ev.target && ev.target.closest ? ev.target.closest('[data-europe-route]') : null;
      if (!target) return;
      toggleEuropeRoute(target.getAttribute('data-europe-route'));
    });
    europeMapEl.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      const target = ev.target && ev.target.closest ? ev.target.closest('[data-europe-route]') : null;
      if (!target) return;
      ev.preventDefault();
      toggleEuropeRoute(target.getAttribute('data-europe-route'));
    });
  }
  const restartTop = document.getElementById('campaignRestartTop');
  if (restartTop) restartTop.addEventListener('click', restartCampaign);
  const restartFinal = document.getElementById('campaignRestartFinal');
  if (restartFinal) restartFinal.addEventListener('click', restartCampaign);
  const toLab = document.getElementById('campaignToLab');
  if (toLab) toLab.addEventListener('click', switchToLabWithCampaignPath);
  const restartQuarter = document.getElementById('campaignRestartQuarter');
  if (restartQuarter) restartQuarter.addEventListener('click', restartCampaign);
  const nextQuarter = document.getElementById('campaignNextQuarter');
  if (nextQuarter) nextQuarter.addEventListener('click', () => advanceCampaignQuarters(1));
  const nextYear = document.getElementById('campaignNextYear');
  if (nextYear) nextYear.addEventListener('click', () => advanceCampaignQuarters(4));
  const tariffInput = document.getElementById('campaignTariff');
  if (tariffInput) tariffInput.addEventListener('input', () => {
    if (!campaignState) return;
    try {
      campaignState = setCampaignTariff(campaignState, Number(tariffInput.value), campaignData, calibrationSurrogate);
      renderCampaign();
    } catch (err) {
      const status = document.getElementById('gameStatus');
      if (status) status.textContent = `Fehler: ${err.message}`;
    }
  });
  const dynToggle = document.getElementById('campaignDynamicToggle');
  const seedInput = document.getElementById('campaignSeedInput');
  function applyDynamicWorld() {
    if (!campaignState) return;
    try {
      campaignState = setCampaignDynamicWorld(campaignState, {
        enabled: !!(dynToggle && dynToggle.checked),
        seed: seedInput && seedInput.value.trim() ? seedInput.value.trim() : '2027'
      }, campaignData, calibrationSurrogate, campaignEventsData);
      renderCampaign();
    } catch (err) {
      const status = document.getElementById('gameStatus');
      if (status) status.textContent = `Fehler: ${err.message}`;
    }
  }
  if (dynToggle) dynToggle.addEventListener('change', applyDynamicWorld);
  if (seedInput) seedInput.addEventListener('change', applyDynamicWorld);
  const campaignMapEl = document.getElementById('campaignMap');
  if (campaignMapEl) {
    campaignMapEl.addEventListener('click', (ev) => {
      const target = ev.target && ev.target.closest ? ev.target.closest('.map-layer[data-action]') : null;
      if (!target) return;
      if (!target.classList.contains('is-available')) return;
      chooseCampaignAction(target.getAttribute('data-action'));
    });
  }
  if (state.actions.length === ROUNDS.length) saveRun(true);
  render();
  renderCampaign();
  renderEurope();
  const modeParam = params.get('mode');
  const startMode = (params.get('director') === '1' || modeParam === 'lab' || params.has('path')) ? 'lab' : (modeParam === 'europe' ? 'europe' : (modeParam === 'free' ? 'free' : 'campaign'));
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
