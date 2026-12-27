import {
  ROUNDS, configureGame, createInitialState, step, undo, replayPath,
  adviseOptions, serializePath, parsePath, forkBranch
} from './game_engine.mjs';
import { createInitialCampaignState, startCampaignProject, stepQuarter, advanceQuarters, buybackPillars, getBuybackOptions } from './game_campaign.mjs';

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
    'Eigene Einnahmen: {own} Mio. € · Förderung (Staat/EU): {funding} Mio. €',
    { own: fmt(flows.own_revenue_mio || 0, 1), funding: fmt(flows.funding_mio || 0, 1) }
  ));
  const stakeholderOutflow = (flows.stakeholder_landowners_mio || 0)
    + (flows.stakeholder_investors_mio || 0) + (flows.stakeholder_municipalities_mio || 0);
  setCampaignText('campaignOutflowValue', formatMio(flows.total_outflow_mio || 0, 1));
  setCampaignText('campaignOutflowBreakdown', fillTemplate(
    'campaign_cash_outflow_breakdown',
    'Baukosten: {construction} Mio. € · Betrieb: {opex} Mio. € · Pacht/Ausschüttung: {stakeholders} Mio. €',
    {
      construction: fmt(flows.construction_cost_mio || 0, 1),
      opex: fmt(flows.operating_opex_mio || 0, 1),
      stakeholders: fmt(stakeholderOutflow, 1)
    }
  ));
  const cumOwn = cumulative.own_revenue_mio || 0;
  const cumFunding = cumulative.funding_mio || 0;
  setCampaignText('campaignCumulativeValue', formatMio(cumOwn + cumFunding, 1));
  setCampaignText('campaignCumulativeBreakdown', fillTemplate(
    'campaign_cash_cumulative_breakdown',
    'Bisher aus Einnahmen finanziert: {own} Mio. € · Bisher aus Förderung: {funding} Mio. €',
    { own: fmt(cumOwn, 1), funding: fmt(cumFunding, 1) }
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
  if (sceActive) {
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
  const nextBtn = document.getElementById('campaignNextQuarter');
  if (nextBtn) nextBtn.disabled = campaignState.timeline_complete;
  const yearBtn = document.getElementById('campaignNextYear');
  if (yearBtn) yearBtn.disabled = campaignState.timeline_complete;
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
  const box = document.getElementById('campaignEvents');
  if (box) { box.hidden = true; box.innerHTML = ''; }
  setCampaignText('campaignMapProgress', `${t('campaign_map_progress_label', 'Netz-Ebenen')}: ${builtLayers.size} / ${campaignData.map_layers.length}`);
  const statusKey = campaignState.timeline_complete ? 'campaign_map_status_done'
    : (campaignState.started_ids.length === 0 ? 'campaign_map_status_start' : 'campaign_map_status_progress');
  setCampaignText('campaignMapStatus', t(statusKey, ''));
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
      badge.textContent = t('campaign_calibration_badge', 'Stromnetz-Daten kalibriert mit PyPSA-Eur 8760 h');
      const parts = [cal.pypsa_eur_version, cal.weather_year ? String(cal.weather_year) : null].filter(Boolean);
      badge.title = parts.join(' · ');
      badge.dataset.calibrated = 'true';
    } else {
      badge.dataset.calibrated = 'false';
      badge.removeAttribute('title');
    }
  }
  const note = document.getElementById('campaignCalibrationNote');
  if (note) {
    const show = powerActive && !!cal.applied;
    note.hidden = !show;
    if (show) {
      note.textContent = t(
        'campaign_calibration_round3_note',
        'Kalibrierter Stromnetz-Effekt nach Inbetriebnahme des 525-kV-Upgrades: {bonus} Mrd. € aus der PyPSA-Eur-8760-h-Kalibrierung.'
      ).replace('{bonus}', signed(cal.balance_bonus_mrd, 2));
      if (cal.applied_quarter_label) note.dataset.appliedQuarter = cal.applied_quarter_label;
    } else {
      note.removeAttribute('data-applied-quarter');
    }
  }
}

function renderCampaign() {
  if (!campaignData || !campaignState) return;
  renderCampaignCockpit();
  renderCampaignQuarterPanel();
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

function restartCampaign() {
  if (!campaignData) return;
  campaignState = createInitialCampaignState(campaignData, calibrationSurrogate);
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
  campaignState = createInitialCampaignState(campaignData, calibrationSurrogate);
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
  const restartQuarter = document.getElementById('campaignRestartQuarter');
  if (restartQuarter) restartQuarter.addEventListener('click', restartCampaign);
  const nextQuarter = document.getElementById('campaignNextQuarter');
  if (nextQuarter) nextQuarter.addEventListener('click', () => advanceCampaignQuarters(1));
  const nextYear = document.getElementById('campaignNextYear');
  if (nextYear) nextYear.addEventListener('click', () => advanceCampaignQuarters(4));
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
