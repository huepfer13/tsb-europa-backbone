// Deterministic quarterly network-building campaign engine for "Baulos für Baulos".
// Pure, DOM-free module. It simulates a 40-quarter horizon (Q1 2027 - Q4 2036)
// with parallel construction slots, project account cash flow (own revenues vs.
// public/EU funding), prerequisites and deterministic synergies.
// The 5-round 576-path strategy lab remains untouched in js/game_engine.mjs.

export const CAMPAIGN_ENGINE_VERSION = '2.1.0';

const clone = (o) => JSON.parse(JSON.stringify(o));
const isFiniteNumber = (v) => typeof v === 'number' && Number.isFinite(v);

function roundTo(value, digits = 2) {
  const f = 10 ** digits;
  const r = Math.round((value + Number.EPSILON) * f) / f;
  return Object.is(r, -0) ? 0 : r;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function requireString(obj, key, label) {
  if (!obj || typeof obj[key] !== 'string' || !obj[key].trim()) {
    throw new Error(`game_campaign: ${label}.${key} fehlt`);
  }
}

export function validateCampaignData(data) {
  if (!data || typeof data !== 'object') throw new Error('game_campaign: Datenobjekt erforderlich');
  if (typeof data.schema_version !== 'string' || !data.schema_version.trim()) {
    throw new Error('game_campaign: schema_version fehlt');
  }
  for (const key of ['balance_mrd', 'state_share_pct', 'trucks_off_road', 'support_pct']) {
    if (!isFiniteNumber(data.initial && data.initial[key])) {
      throw new Error(`game_campaign: initial.${key} ungueltig`);
    }
  }
  if (!data.bounds || !data.bounds.state_share_pct || !data.bounds.support_pct) {
    throw new Error('game_campaign: bounds fehlen');
  }
  const q = data.quarterly || {};
  for (const key of ['start_year', 'max_quarters', 'initial_build_slots', 'initial_project_account_mio']) {
    if (!isFiniteNumber(q[key])) throw new Error(`game_campaign: quarterly.${key} fehlt/ungueltig`);
  }
  if (!Array.isArray(data.map_layers)) throw new Error('game_campaign: map_layers fehlt');
  const layerIds = new Set(data.map_layers);
  if (!Array.isArray(data.actions) || data.actions.length < 2) throw new Error('game_campaign: actions fehlen');
  const seen = new Set();
  data.actions.forEach((action, idx) => {
    requireString(action, 'id', `actions[${idx}]`);
    if (seen.has(action.id)) throw new Error(`game_campaign: doppelte Action-ID ${action.id}`);
    seen.add(action.id);
    for (const key of ['label_key', 'note_key', 'reason_key', 'prereq_key']) {
      requireString(action, key, `actions[${idx}].${action.id}`);
    }
    for (const key of [
      'build_quarters', 'cost_per_quarter_mio', 'revenue_per_quarter_mio',
      'opex_per_quarter_mio', 'funding_share_pct', 'extra_build_slots',
      'pillars_count', 'pillar_lease_per_quarter_mio',
      'investor_payout_per_quarter_mio', 'buyback_cost_per_25pct_mio',
      'municipal_tax_per_pillar_quarter_eur'
    ]) {
      if (!isFiniteNumber(action[key])) throw new Error(`game_campaign: ${action.id}.${key} ungueltig`);
    }
    for (const key of ['pillar_lease_per_quarter_mio', 'investor_payout_per_quarter_mio', 'buyback_cost_per_25pct_mio', 'municipal_tax_per_pillar_quarter_eur']) {
      if (action[key] < 0) throw new Error(`game_campaign: ${action.id}.${key} darf nicht negativ sein`);
    }
    if (!Number.isInteger(action.build_quarters) || action.build_quarters < 1) {
      throw new Error(`game_campaign: ${action.id}.build_quarters muss Integer >= 1 sein`);
    }
    if (action.funding_share_pct < 0 || action.funding_share_pct > 100) {
      throw new Error(`game_campaign: ${action.id}.funding_share_pct ausserhalb 0..100`);
    }
    const eff = action.effects || {};
    for (const key of ['balance_mrd', 'state_share_pct', 'trucks_off_road', 'support_pct']) {
      if (!isFiniteNumber(eff[key])) throw new Error(`game_campaign: ${action.id} effects.${key} ungueltig`);
    }
    if (action.map && action.map.layer !== undefined && !layerIds.has(action.map.layer)) {
      throw new Error(`game_campaign: unbekannte Karten-Ebene ${action.map.layer}`);
    }
  });
  if (!data.outcomes || !data.outcomes.thresholds || !data.outcomes.verdicts) {
    throw new Error('game_campaign: outcomes fehlen');
  }
  for (const id of ['green', 'yellow', 'orange', 'red']) {
    const verdict = data.outcomes.verdicts[id];
    if (!verdict) throw new Error(`game_campaign: outcomes.verdicts.${id} fehlt`);
    requireString(verdict, 'title_key', `outcomes.verdicts.${id}`);
    requireString(verdict, 'text_key', `outcomes.verdicts.${id}`);
  }
  return true;
}

function formatQuarterLabel(quarterIndex, startYear) {
  if (quarterIndex < 0) quarterIndex = 0;
  const year = startYear + Math.floor(quarterIndex / 4);
  const q = (quarterIndex % 4) + 1;
  return `Q${q} ${year}`;
}

function countBuiltBaulos(ids, actionById) {
  let count = 0;
  for (const id of ids) {
    const action = actionById.get(id);
    if (action && action.kind !== 'pause') count += 1;
  }
  return count;
}

function conditionPasses(cond, ctx) {
  if (!cond || typeof cond !== 'object' || Object.keys(cond).length === 0) return true;
  const { completedSet, metrics, quarterIndex, builtBaulosCount } = ctx;
  const allCompleted = cond.all_completed || cond.all_selected;
  const anyCompleted = cond.any_completed || cond.any_selected;
  const notCompleted = cond.not_completed !== undefined ? cond.not_completed : cond.not_selected;
  if (Array.isArray(allCompleted) && !allCompleted.every((id) => completedSet.has(id))) return false;
  if (Array.isArray(anyCompleted) && !anyCompleted.some((id) => completedSet.has(id))) return false;
  if (notCompleted !== undefined) {
    const absent = Array.isArray(notCompleted) ? notCompleted : [notCompleted];
    if (absent.some((id) => completedSet.has(id))) return false;
  }
  if (cond.min_built_baulose !== undefined && builtBaulosCount < cond.min_built_baulose) return false;
  if (cond.min_quarter_index !== undefined && quarterIndex < cond.min_quarter_index) return false;
  if (cond.max_quarter_index !== undefined && quarterIndex > cond.max_quarter_index) return false;
  if (cond.min_step_index !== undefined && quarterIndex < cond.min_step_index) return false;
  if (cond.step_index_lt !== undefined && !(quarterIndex < cond.step_index_lt)) return false;
  if (cond.state_share_lte !== undefined && !(metrics.state_share_pct <= cond.state_share_lte)) return false;
  if (cond.support_gte !== undefined && !(metrics.support_pct >= cond.support_gte)) return false;
  if (cond.support_lt !== undefined && !(metrics.support_pct < cond.support_lt)) return false;
  if (Array.isArray(cond.all) && !cond.all.every((sub) => conditionPasses(sub, ctx))) return false;
  if (Array.isArray(cond.any) && !cond.any.some((sub) => conditionPasses(sub, ctx))) return false;
  if (cond.not && conditionPasses(cond.not, ctx)) return false;
  return true;
}

function makeConditionContext(state, actionById, optionalCompletedSet) {
  const completed = optionalCompletedSet || new Set(state.completed_ids);
  return {
    completedSet: completed,
    metrics: state.metrics,
    quarterIndex: state.quarter_index,
    builtBaulosCount: countBuiltBaulos(Array.from(completed), actionById)
  };
}

function initialMetrics(data) {
  return {
    balance_mrd: roundTo(data.initial.balance_mrd, 2),
    state_share_pct: roundTo(data.initial.state_share_pct, 1),
    trucks_off_road: Math.round(data.initial.trucks_off_road),
    support_pct: roundTo(data.initial.support_pct, 1)
  };
}

function addEffects(deltas, effects) {
  if (!effects) return;
  for (const key of ['balance_mrd', 'state_share_pct', 'trucks_off_road', 'support_pct']) {
    if (isFiniteNumber(effects[key])) deltas[key] += effects[key];
  }
}

function evaluateActionEffects(action, ctx, data) {
  const deltas = { balance_mrd: 0, state_share_pct: 0, trucks_off_road: 0, support_pct: 0 };
  const reasons = [];
  if (action.reason_key) reasons.push({ key: action.reason_key, params: {} });
  addEffects(deltas, action.effects);
  if (action.scaling && action.scaling.per_built_baulose) {
    const n = ctx.builtBaulosCount;
    if (n > 0) {
      for (const key of ['balance_mrd', 'state_share_pct', 'trucks_off_road', 'support_pct']) {
        const per = action.scaling.per_built_baulose[key];
        if (isFiniteNumber(per)) deltas[key] += per * n;
      }
      if (action.scaling.reason_key) reasons.push({ key: action.scaling.reason_key, params: { n } });
    }
  }
  for (const synergy of action.synergies || []) {
    if (!conditionPasses(synergy.when || {}, ctx)) continue;
    if (synergy.reason_key) reasons.push({ key: synergy.reason_key, params: {} });
    if (isFiniteNumber(synergy.trucks_multiplier)) {
      deltas.trucks_off_road = Math.round(deltas.trucks_off_road * synergy.trucks_multiplier);
    }
    addEffects(deltas, synergy.effects);
  }
  for (const conditional of action.conditional_effects || []) {
    if (!conditionPasses(conditional.when || {}, ctx)) continue;
    addEffects(deltas, conditional.effects);
    if (conditional.reason_key) reasons.push({ key: conditional.reason_key, params: {} });
  }
  void data;
  return { deltas, reasons };
}

function computeMaxBuildSlots(state, actionById) {
  let slots = state._campaign.quarterly.initial_build_slots;
  for (const id of state.completed_ids) {
    const action = actionById.get(id);
    if (action && isFiniteNumber(action.extra_build_slots)) slots += action.extra_build_slots;
  }
  return slots;
}

function computeStartableActions(state, data) {
  if (state.timeline_complete) return [];
  if (state.project_account_mio < 0) return [];
  if (state.started_ids.length >= (data.max_projects || data.actions.length)) return [];
  const actionById = new Map(data.actions.map((a) => [a.id, a]));
  const activeSlotBuilds = state.building_ids.filter((id) => {
    const a = actionById.get(id);
    return !a || a.uses_build_slot !== false;
  }).length;
  const ctx = makeConditionContext(state, actionById);
  const out = [];
  for (const action of data.actions) {
    const project = state.projects[action.id];
    if (!project || project.status !== 'not_started') continue;
    if (action.uses_build_slot !== false && activeSlotBuilds >= state.max_build_slots) continue;
    if (!conditionPasses(action.prerequisites || {}, ctx)) continue;
    out.push(action.id);
  }
  return out;
}

export function createInitialCampaignState(campaignData, surrogateData = null) {
  validateCampaignData(campaignData);
  const data = campaignData;
  const q = data.quarterly;
  const projects = {};
  for (const action of data.actions) {
    projects[action.id] = {
      status: 'not_started',
      progress_quarters: 0,
      started_quarter_index: null,
      completed_quarter_index: null,
      buyback_pct: 0
    };
  }
  const state = {
    schema_version: data.schema_version,
    campaign_id: data.campaign_id,
    quarter_index: 0,
    current_quarter_label: formatQuarterLabel(0, q.start_year),
    start_year: q.start_year,
    max_quarters: q.max_quarters,
    timeline_complete: false,
    max_build_slots: q.initial_build_slots,
    project_account_mio: roundTo(q.initial_project_account_mio, 2),
    metrics: initialMetrics(data),
    projects,
    completed_ids: [],
    building_ids: [],
    started_ids: [],
    available_actions: [],
    flows: {
      own_revenue_mio: 0,
      funding_mio: 0,
      construction_cost_mio: 0,
      operating_opex_mio: 0,
      stakeholder_landowners_mio: 0,
      stakeholder_investors_mio: 0,
      stakeholder_municipalities_mio: 0,
      total_inflow_mio: 0,
      total_outflow_mio: 0,
      net_change_mio: 0
    },
    cumulative: {
      own_revenue_mio: 0,
      funding_mio: 0,
      construction_cost_mio: 0,
      operating_opex_mio: 0,
      stakeholder_landowners_mio: 0,
      stakeholder_investors_mio: 0,
      stakeholder_municipalities_mio: 0,
      buyback_mio: 0
    },
    stakeholder_income_landowners_mio: 0,
    stakeholder_income_investors_mio: 0,
    stakeholder_income_municipalities_mio: 0,
    stakeholder_income_total_mio: 0,
    cumulative_stakeholder_income_landowners_mio: 0,
    cumulative_stakeholder_income_investors_mio: 0,
    cumulative_stakeholder_income_municipalities_mio: 0,
    cumulative_stakeholder_income_total_mio: 0,
    total_buyback_mio: 0,
    liquidity_warning: q.initial_project_account_mio < 0,
    history: [],
    last_completions: [],
    last_events: [],
    outcome: null
  };
  state.available_actions = computeStartableActions(state, data);
  attachCalibration(state, data, surrogateData);
  // Keep the data model reachable for one-argument calls such as stepQuarter(state).
  Object.defineProperty(state, '_campaign', { value: data, enumerable: false, writable: true });
  return state;
}

function cloneState(state) {
  const copy = clone(state);
  Object.defineProperty(copy, '_campaign', { value: state._campaign, enumerable: false, writable: true });
  return copy;
}

function resolveData(state, campaignData) {
  const data = campaignData || state._campaign;
  if (!data) throw new Error('game_campaign: campaignData erforderlich');
  return data;
}

function normalizeTrafficCurves(traffic) {
  const rawCurves = Array.isArray(traffic.shift_curves) ? traffic.shift_curves : [];
  return rawCurves
    .filter((curve) => curve && typeof curve === 'object')
    .map((curve) => ({
      tsb_shift_pct: Number(curve.tsb_shift_pct),
      trucks_shifted_day: Number(curve.trucks_shifted_day),
      avg_speed_gain_kmh: Number(curve.avg_speed_gain_kmh),
      delay_hours_saved_a: Number(curve.delay_hours_saved_a),
      spill_trucks_day: Number(curve.spill_trucks_day)
    }))
    .filter((curve) => Number.isFinite(curve.tsb_shift_pct));
}

function resolvePowerCalibration(surrogateData, data) {
  if (!surrogateData || typeof surrogateData !== 'object') return null;
  if (surrogateData.status !== 'calibrated') return null;
  const power = surrogateData.power_8760h || {};
  const savings = power.tsb_hvdc_redispatch_savings_mio_a || {};
  const base = savings.base;
  if (!isFiniteNumber(base)) return null;
  const hook = data.calibration_hook || {};
  const actionId = typeof hook.action_id === 'string' && hook.action_id.trim()
    ? hook.action_id
    : 'upgrade_525kv_sce';
  const years = isFiniteNumber(hook.horizon_years) ? hook.horizon_years : 60;
  const rate = isFiniteNumber(hook.discount_rate) ? hook.discount_rate : 0.018;
  const divisor = isFiniteNumber(hook.unit_divisor) ? hook.unit_divisor : 1000;
  const pvFactor = rate === 0 ? years : (1 - Math.pow(1 + rate, -years)) / rate;
  const balanceBonusMrd = roundTo((base * pvFactor) / divisor, 2);
  const prov = surrogateData.provenance || {};
  return {
    active: true,
    surrogate_status: surrogateData.status,
    pypsa_eur_version: typeof prov.pypsa_eur_version === 'string' ? prov.pypsa_eur_version : null,
    solver: typeof prov.solver === 'string' ? prov.solver : null,
    weather_year: isFiniteNumber(prov.weather_year) ? prov.weather_year : null,
    action_id: actionId,
    redispatch_savings_base_mio_a: roundTo(base, 2),
    redispatch_savings_min_mio_a: isFiniteNumber(savings.min) ? roundTo(savings.min, 2) : null,
    redispatch_savings_max_mio_a: isFiniteNumber(savings.max) ? roundTo(savings.max, 2) : null,
    pv_factor: roundTo(pvFactor, 4),
    balance_bonus_mrd: balanceBonusMrd,
    applied: false,
    applied_quarter_index: null,
    applied_quarter_label: null
  };
}

function resolveTrafficCalibration(surrogateData) {
  if (!surrogateData || typeof surrogateData !== 'object') return null;
  const traffic = surrogateData.traffic_baulos0_sumo;
  if (!traffic || typeof traffic !== 'object' || traffic.status !== 'calibrated') return null;
  const curves = normalizeTrafficCurves(traffic);
  if (!curves.length) return null;
  const prov = traffic.provenance || {};
  return {
    active: true,
    surrogate_status: traffic.status,
    sumo_version: typeof prov.sumo_version === 'string' ? prov.sumo_version : null,
    osm_extract_sha256: typeof prov.osm_extract_sha256 === 'string' ? prov.osm_extract_sha256 : null,
    run_timestamp_utc: typeof prov.run_timestamp_utc === 'string' ? prov.run_timestamp_utc : null,
    selection_key: 'none',
    selected_pair: 'none',
    selected_stage_pct: null,
    selected_curve: null,
    shift_curves: curves
  };
}

function applyTrafficSelection(state, data) {
  const traffic = state.calibration && state.calibration.traffic;
  if (!traffic) return;
  const hook = data.calibration_hook || {};
  const stages = hook.traffic_stages_pct || {};
  const started = new Set(state.started_ids || []);
  const has0a = started.has('baulos_0a_feucht_nbg');
  const has0b = started.has('baulos_0b_regensburg');
  let selectionKey = 'none';
  let stagePct = stages.none;
  if (has0a && has0b) {
    selectionKey = 'both_baulos0';
    stagePct = stages.both_baulos0;
  } else if (has0a) {
    selectionKey = 'single_0a';
    stagePct = stages.single_0a;
  } else if (has0b) {
    selectionKey = 'single_0b';
    stagePct = stages.single_0b;
  }
  const curves = traffic.shift_curves || [];
  if (!isFiniteNumber(stagePct)) stagePct = curves.length ? curves[0].tsb_shift_pct : null;
  traffic.selection_key = selectionKey;
  traffic.selected_pair = selectionKey;
  traffic.selected_stage_pct = stagePct;
  traffic.selected_curve = curves.find((curve) => curve.tsb_shift_pct === stagePct) || null;
}

function attachCalibration(state, data, surrogateData = null) {
  if (!state.calibration && surrogateData && typeof surrogateData === 'object') {
    const power = resolvePowerCalibration(surrogateData, data);
    const traffic = resolveTrafficCalibration(surrogateData);
    if (power || traffic) {
      const calibration = {};
      if (power) Object.assign(calibration, power);
      if (traffic) calibration.traffic = traffic;
      state.calibration = calibration;
    }
  }
  if (state.calibration) applyTrafficSelection(state, data);
}

export function startCampaignProject(state, actionId, campaignData = null, surrogateData = null) {
  const data = resolveData(state, campaignData);
  if (state.timeline_complete) throw new Error('game_campaign: Zeitachse bereits abgeschlossen');
  const actionById = new Map(data.actions.map((a) => [a.id, a]));
  if (!actionById.has(actionId)) throw new Error(`game_campaign: unbekannte Aktion ${actionId}`);
  const project = state.projects[actionId];
  if (!project || project.status !== 'not_started') {
    throw new Error(`game_campaign: Aktion ${actionId} wurde bereits gestartet oder ist in Betrieb`);
  }
  const available = computeStartableActions(state, data);
  if (!available.includes(actionId)) {
    throw new Error(`game_campaign: Aktion ${actionId} ist aktuell nicht startbar`);
  }
  const next = cloneState(state);
  const action = actionById.get(actionId);
  next.projects[actionId] = {
    status: 'building',
    progress_quarters: 0,
    started_quarter_index: state.quarter_index,
    completed_quarter_index: null
  };
  next.building_ids.push(actionId);
  next.started_ids.push(actionId);
  attachCalibration(next, data, surrogateData);
  next.available_actions = computeStartableActions(next, data);
  next.last_events = [{ type: 'started', action_id: actionId, reason_key: action.reason_key }];
  next.last_completions = [];
  return next;
}

export function stepQuarter(state, campaignData = null, surrogateData = null) {
  const data = resolveData(state, campaignData);
  if (state.timeline_complete) return cloneState(state);
  const actionById = new Map(data.actions.map((a) => [a.id, a]));
  const next = cloneState(state);
  attachCalibration(next, data, surrogateData);
  const quarterIndex = state.quarter_index;
  const bounds = data.bounds;
  let constructionCost = 0;
  let fundingIncome = 0;
  const completions = [];

  // 1) advance active construction sites and pay construction cost / credit funding.
  for (const actionId of state.building_ids) {
    const action = actionById.get(actionId);
    const progress = (next.projects[actionId].progress_quarters || 0) + 1;
    const costThisQuarter = action.cost_per_quarter_mio;
    constructionCost += costThisQuarter;
    fundingIncome += costThisQuarter * (action.funding_share_pct / 100);
    next.projects[actionId].progress_quarters = progress;
    if (progress >= action.build_quarters) {
      completions.push(actionId);
    }
  }
  completions.sort((a, b) => data.actions.findIndex((x) => x.id === a) - data.actions.findIndex((x) => x.id === b));

  // 2) complete projects in deterministic action order, apply network effects + unlock slots.
  const completedSet = new Set(state.completed_ids);
  const completionDetails = [];
  let calibrationApplied = false;
  for (const actionId of completions) {
    const action = actionById.get(actionId);
    const ctx = {
      completedSet,
      metrics: next.metrics,
      quarterIndex,
      builtBaulosCount: countBuiltBaulos(Array.from(completedSet), actionById)
    };
    const { deltas, reasons } = evaluateActionEffects(action, ctx, data);
    if (
      next.calibration &&
      next.calibration.active === true &&
      !next.calibration.applied &&
      next.calibration.action_id === actionId
    ) {
      deltas.balance_mrd += next.calibration.balance_bonus_mrd;
      next.calibration.applied = true;
      next.calibration.applied_quarter_index = quarterIndex;
      next.calibration.applied_quarter_label = formatQuarterLabel(quarterIndex, next.start_year);
      calibrationApplied = true;
    }
    const before = clone(next.metrics);
    next.metrics = {
      balance_mrd: roundTo(before.balance_mrd + deltas.balance_mrd, 2),
      state_share_pct: roundTo(clamp(before.state_share_pct + deltas.state_share_pct, bounds.state_share_pct.min, bounds.state_share_pct.max), 1),
      trucks_off_road: Math.max(bounds.trucks_off_road_min, Math.round(before.trucks_off_road + deltas.trucks_off_road)),
      support_pct: roundTo(clamp(before.support_pct + deltas.support_pct, bounds.support_pct.min, bounds.support_pct.max), 1)
    };
    completedSet.add(actionId);
    next.projects[actionId].status = 'operating';
    next.projects[actionId].completed_quarter_index = quarterIndex;
    next.building_ids = next.building_ids.filter((id) => id !== actionId);
    next.completed_ids.push(actionId);
    completionDetails.push({
      action_id: actionId,
      label_key: action.label_key,
      reasons,
      deltas: {
        balance_mrd: roundTo(next.metrics.balance_mrd - before.balance_mrd, 2),
        state_share_pct: roundTo(next.metrics.state_share_pct - before.state_share_pct, 1),
        trucks_off_road: next.metrics.trucks_off_road - before.trucks_off_road,
        support_pct: roundTo(next.metrics.support_pct - before.support_pct, 1)
      },
      metrics: clone(next.metrics)
    });
  }

  // 3) operating revenues, opex and stakeholder payouts (projects finishing this quarter are already operating).
  let ownRevenue = 0;
  let operatingOpex = 0;
  let stakeholderLandowners = 0;
  let stakeholderInvestors = 0;
  let stakeholderMunicipalities = 0;
  const sceActive = next.completed_ids.includes('upgrade_525kv_sce');
  const municipalMultiplier = sceActive ? (data.quarterly.municipal_tax_upgrade_multiplier || 1.0) : 1.0;
  for (const actionId of next.completed_ids) {
    const action = actionById.get(actionId);
    ownRevenue += action.revenue_per_quarter_mio;
    operatingOpex += action.opex_per_quarter_mio;
    const remainingPct = 1 - (next.projects[actionId].buyback_pct || 0);
    stakeholderLandowners += action.pillar_lease_per_quarter_mio * remainingPct;
    if (sceActive) stakeholderInvestors += action.investor_payout_per_quarter_mio;
    if (
      action.revenue_per_quarter_mio > action.opex_per_quarter_mio &&
      action.pillars_count > 0 &&
      action.municipal_tax_per_pillar_quarter_eur > 0
    ) {
      stakeholderMunicipalities += (action.pillars_count * action.municipal_tax_per_pillar_quarter_eur * municipalMultiplier) / 1000000;
    }
  }
  stakeholderLandowners = roundTo(stakeholderLandowners, 4);
  stakeholderInvestors = roundTo(stakeholderInvestors, 4);
  stakeholderMunicipalities = roundTo(stakeholderMunicipalities, 4);

  // Municipal business tax stabilises local acceptance (+1 percentage point per quarter up to cap).
  const supportCap = data.quarterly.municipal_support_cap_pct;
  const supportBonusRate = data.quarterly.municipal_support_bonus_per_quarter_pct;
  let municipalSupportBonus = 0;
  if (stakeholderMunicipalities > 0 && supportCap !== undefined && supportBonusRate !== undefined && next.metrics.support_pct < supportCap) {
    municipalSupportBonus = roundTo(Math.min(supportBonusRate, supportCap - next.metrics.support_pct), 1);
    next.metrics.support_pct = roundTo(clamp(next.metrics.support_pct + municipalSupportBonus, data.bounds.support_pct.min, data.bounds.support_pct.max), 1);
  }

  // 4) cash account and cumulative totals.
  const totalInflow = ownRevenue + fundingIncome;
  const totalOutflow = constructionCost + operatingOpex + stakeholderLandowners + stakeholderInvestors + stakeholderMunicipalities;
  const netChange = totalInflow - totalOutflow;
  next.project_account_mio = roundTo(state.project_account_mio + netChange, 4);
  next.cumulative = {
    own_revenue_mio: roundTo(state.cumulative.own_revenue_mio + ownRevenue, 2),
    funding_mio: roundTo(state.cumulative.funding_mio + fundingIncome, 2),
    construction_cost_mio: roundTo(state.cumulative.construction_cost_mio + constructionCost, 2),
    operating_opex_mio: roundTo(state.cumulative.operating_opex_mio + operatingOpex, 2),
    stakeholder_landowners_mio: roundTo(state.cumulative.stakeholder_landowners_mio + stakeholderLandowners, 4),
    stakeholder_investors_mio: roundTo(state.cumulative.stakeholder_investors_mio + stakeholderInvestors, 4),
    stakeholder_municipalities_mio: roundTo((state.cumulative.stakeholder_municipalities_mio || 0) + stakeholderMunicipalities, 4),
    buyback_mio: roundTo(state.cumulative.buyback_mio || 0, 2)
  };
  next.stakeholder_income_landowners_mio = stakeholderLandowners;
  next.stakeholder_income_investors_mio = stakeholderInvestors;
  next.stakeholder_income_municipalities_mio = stakeholderMunicipalities;
  next.stakeholder_income_total_mio = roundTo(stakeholderLandowners + stakeholderInvestors + stakeholderMunicipalities, 4);
  next.cumulative_stakeholder_income_landowners_mio = next.cumulative.stakeholder_landowners_mio;
  next.cumulative_stakeholder_income_investors_mio = next.cumulative.stakeholder_investors_mio;
  next.cumulative_stakeholder_income_municipalities_mio = next.cumulative.stakeholder_municipalities_mio;
  next.cumulative_stakeholder_income_total_mio = roundTo(next.cumulative.stakeholder_landowners_mio + next.cumulative.stakeholder_investors_mio + next.cumulative.stakeholder_municipalities_mio, 4);
  next.total_buyback_mio = next.cumulative.buyback_mio;
  next.flows = {
    own_revenue_mio: roundTo(ownRevenue, 2),
    funding_mio: roundTo(fundingIncome, 2),
    construction_cost_mio: roundTo(constructionCost, 2),
    operating_opex_mio: roundTo(operatingOpex, 2),
    stakeholder_landowners_mio: stakeholderLandowners,
    stakeholder_investors_mio: stakeholderInvestors,
    stakeholder_municipalities_mio: stakeholderMunicipalities,
    total_inflow_mio: roundTo(totalInflow, 4),
    total_outflow_mio: roundTo(totalOutflow, 4),
    net_change_mio: roundTo(netChange, 4)
  };
  const wasWarning = !!state.liquidity_warning;
  next.liquidity_warning = next.project_account_mio < 0;
  const events = [];
  for (const detail of completionDetails) {
    events.push({
      type: 'completed',
      action_id: detail.action_id,
      label_key: detail.label_key,
      reasons: detail.reasons
    });
  }
  if (next.liquidity_warning && !wasWarning) {
    events.push({ type: 'liquidity_warning', reason_key: 'campaign_event_liquidity_text' });
  } else if (!next.liquidity_warning && wasWarning) {
    events.push({ type: 'liquidity_recovered', reason_key: 'campaign_event_liquidity_recovered_text' });
  }

  // 5) advance timeline.
  next.quarter_index = quarterIndex + 1;
  next.timeline_complete = next.quarter_index >= next.max_quarters;
  next.max_build_slots = computeMaxBuildSlots(next, actionById);
  next.current_quarter_label = next.timeline_complete
    ? `${formatQuarterLabel(next.max_quarters - 1, next.start_year)} · Ende`
    : formatQuarterLabel(next.quarter_index, next.start_year);
  next.last_completions = completionDetails;
  next.last_events = events;
  next.available_actions = computeStartableActions(next, data);

  const snapshot = {
    quarter_index: quarterIndex,
    label: formatQuarterLabel(quarterIndex, next.start_year),
    flows: clone(next.flows),
    account_mio: next.project_account_mio,
    stakeholder_income_landowners_mio: stakeholderLandowners,
    stakeholder_income_investors_mio: stakeholderInvestors,
    stakeholder_income_municipalities_mio: stakeholderMunicipalities,
    municipal_support_bonus_pct: municipalSupportBonus,
    completed_this_quarter: completions.slice(),
    completion_details: clone(completionDetails),
    events: clone(events),
    metrics: clone(next.metrics),
    max_build_slots: next.max_build_slots
  };
  if (calibrationApplied) {
    snapshot.calibration = {
      action_id: next.calibration.action_id,
      redispatch_savings_base_mio_a: next.calibration.redispatch_savings_base_mio_a,
      balance_bonus_mrd: next.calibration.balance_bonus_mrd,
      applied_quarter_label: next.calibration.applied_quarter_label
    };
  }
  next.history = next.history.concat([snapshot]);

  if (next.timeline_complete) {
    const verdict = evaluateOutcome(next.metrics, data);
    next.outcome = Object.assign(verdict, { metrics: clone(next.metrics) });
  } else {
    next.outcome = null;
  }
  return next;
}

export function advanceQuarters(state, count, campaignData = null, options = {}) {
  const data = resolveData(state, campaignData);
  const stopOnCompletion = options.stopOnCompletion !== false;
  let current = cloneState(state);
  const maxSteps = Math.max(0, Number(count) || 0);
  for (let i = 0; i < maxSteps; i += 1) {
    if (current.timeline_complete) break;
    current = stepQuarter(current, data);
    const last = current.history[current.history.length - 1];
    if (stopOnCompletion && last && ((last.completed_this_quarter || []).length > 0 || (last.events || []).length > 0)) {
      break;
    }
  }
  return current;
}

export function buybackPillars(state, baulosId, campaignData = null, surrogateData = null) {
  const data = resolveData(state, campaignData);
  const actionById = new Map(data.actions.map((a) => [a.id, a]));
  const action = actionById.get(baulosId);
  if (!action) throw new Error(`game_campaign: unbekannte Aktion ${baulosId}`);
  const project = state.projects[baulosId];
  if (!project || project.status !== 'operating') {
    throw new Error(`game_campaign: Rueckkauf nur fuer fertige Baulose in Betrieb moeglich (${baulosId})`);
  }
  if (!(action.pillars_count > 0) || !(action.buyback_cost_per_25pct_mio > 0)) {
    throw new Error(`game_campaign: ${baulosId} hat keine rueckkauffaehigen Stuetzpfeiler`);
  }
  const currentPct = roundTo(project.buyback_pct || 0, 2);
  if (currentPct >= 1) throw new Error(`game_campaign: ${baulosId} ist bereits vollstaendig zurueckgekauft`);
  const cost = roundTo(action.buyback_cost_per_25pct_mio, 2);
  if (state.project_account_mio < cost) {
    throw new Error(`game_campaign: Projektkonto deckt den Rueckkaufpreis nicht (${state.project_account_mio} < ${cost})`);
  }
  const next = cloneState(state);
  attachCalibration(next, data, surrogateData);
  next.project_account_mio = roundTo(state.project_account_mio - cost, 2);
  next.projects[baulosId].buyback_pct = roundTo(Math.min(1, currentPct + 0.25), 2);
  const newPct = next.projects[baulosId].buyback_pct;
  next.cumulative.buyback_mio = roundTo((state.cumulative.buyback_mio || 0) + cost, 2);
  next.total_buyback_mio = next.cumulative.buyback_mio;
  let reasonKey = 'campaign_reason_buyback_fair';
  if (state.metrics.support_pct < 50) {
    next.metrics.support_pct = roundTo(clamp(state.metrics.support_pct - 3, data.bounds.support_pct.min, data.bounds.support_pct.max), 1);
    reasonKey = 'campaign_reason_buyback_low_support';
  }
  next.available_actions = computeStartableActions(next, data);
  next.last_events = [{
    type: 'buyback',
    action_id: baulosId,
    label_key: action.label_key,
    buyback_pct: newPct,
    cost_mio: cost,
    quarterly_saving_mio: roundTo(action.pillar_lease_per_quarter_mio * 0.25, 2),
    reason_key: reasonKey
  }];
  next.last_completions = [];
  return next;
}

export function getBuybackOptions(state, campaignData = null) {
  const data = resolveData(state, campaignData);
  const out = [];
  for (const action of data.actions) {
    const project = state.projects[action.id];
    if (!project || project.status !== 'operating') continue;
    if (!(action.pillars_count > 0) || !(action.buyback_cost_per_25pct_mio > 0)) continue;
    const pct = roundTo(project.buyback_pct || 0, 2);
    if (pct >= 1) continue;
    out.push({
      action_id: action.id,
      label_key: action.label_key,
      buyback_pct: pct,
      cost_mio: roundTo(action.buyback_cost_per_25pct_mio, 2),
      quarterly_saving_mio: roundTo(action.pillar_lease_per_quarter_mio * 0.25, 4),
      affordable: state.project_account_mio >= action.buyback_cost_per_25pct_mio
    });
  }
  return out;
}

function evaluateOutcome(metrics, data) {
  const t = data.outcomes.thresholds;
  let verdictId = 'red';
  if (
    metrics.support_pct >= t.green_min_support_pct &&
    metrics.trucks_off_road >= t.green_min_trucks_off_road &&
    metrics.balance_mrd >= t.green_min_balance_mrd
  ) {
    verdictId = 'green';
  } else if (
    metrics.support_pct >= t.yellow_min_support_pct &&
    metrics.trucks_off_road < t.yellow_max_trucks_off_road
  ) {
    verdictId = 'yellow';
  } else if (metrics.support_pct < t.orange_max_support_pct_exclusive) {
    verdictId = 'orange';
  } else {
    verdictId = 'red';
  }
  const verdict = data.outcomes.verdicts[verdictId];
  return {
    id: verdictId,
    tone: verdictId,
    title_key: verdict.title_key,
    text_key: verdict.text_key
  };
}

// Backwards-compatible sequence evaluation: starts actions in the given order as
// soon as they become startable (advancing quarters when necessary), then runs
// until all selected projects are operating or the timeline ends.
export function evaluateNetworkCampaign(selectedIds, campaignData, surrogateData = null) {
  validateCampaignData(campaignData);
  const data = campaignData;
  const actionById = new Map(data.actions.map((a) => [a.id, a]));
  const list = Array.isArray(selectedIds) ? selectedIds.map((x) => String(x)) : [];
  if (list.length > (data.max_projects || data.actions.length)) {
    throw new Error('game_campaign: zu viele Projekte gewaehlt');
  }
  let state = createInitialCampaignState(data, surrogateData);
  const selected = [];
  for (const actionId of list) {
    if (!actionById.has(actionId)) throw new Error(`game_campaign: unbekannte Aktion ${actionId}`);
    if (selected.includes(actionId)) throw new Error(`game_campaign: Aktion ${actionId} doppelt gewaehlt`);
    let guard = 0;
    while (state.projects[actionId].status === 'not_started') {
      if (state.timeline_complete) throw new Error(`game_campaign: Aktion ${actionId} nicht mehr startbar (Zeitachse)`);
      if (state.available_actions.includes(actionId)) {
        state = startCampaignProject(state, actionId, data, surrogateData);
        selected.push(actionId);
        break;
      }
      state = stepQuarter(state, data, surrogateData);
      guard += 1;
      if (guard > data.quarterly.max_quarters + 2) {
        throw new Error(`game_campaign: Aktion ${actionId} konnte nicht gestartet werden`);
      }
    }
  }
  let guard = 0;
  while (!state.timeline_complete && selected.some((id) => state.projects[id] && state.projects[id].status === 'building')) {
    state = stepQuarter(state, data, surrogateData);
    guard += 1;
    if (guard > data.quarterly.max_quarters + 2) break;
  }
  const builtLayers = data.map_layers.filter((layer) => state.completed_ids.some((id) => actionById.get(id).map && actionById.get(id).map.layer === layer));
  const plannedLayers = data.map_layers.filter((layer) => !builtLayers.includes(layer));
  const completed = selected.length > 0 && selected.every((id) => state.projects[id].status === 'operating');
  const result = {
    schema_version: data.schema_version,
    campaign_id: data.campaign_id,
    selected: selected.slice(),
    choices: selected.slice(),
    completed,
    current_round_index: selected.length,
    quarter_index: state.quarter_index,
    metrics: clone(state.metrics),
    project_account_mio: state.project_account_mio,
    cumulative: clone(state.cumulative),
    available_actions: state.available_actions.slice(),
    map: { layers: builtLayers, planned_layers: plannedLayers, layers_total: data.map_layers.length },
    outcome: state.timeline_complete ? clone(state.outcome) : (completed ? Object.assign(evaluateOutcome(state.metrics, data), { metrics: clone(state.metrics) }) : null)
  };
  if (state.calibration) result.calibration = clone(state.calibration);
  return result;
}

// Convenience aliases for callers that use the short names from the specification.
export const startProject = startCampaignProject;
export const startBaulos = startCampaignProject;
