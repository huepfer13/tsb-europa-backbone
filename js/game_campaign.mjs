// Deterministic campaign engine for the "Baulos für Baulos" mode.
// Pure, DOM-free module: evaluateCampaign(choices, campaignData) recomputes the
// full state from the choice path, so identical choices always yield bit-identical results.
// It is intentionally separate from js/game_engine.mjs (576-path strategy lab).

export const CAMPAIGN_ENGINE_VERSION = '1.0.0';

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
  if (!Array.isArray(data.rounds) || data.rounds.length !== 6) {
    throw new Error('game_campaign: genau 6 Runden erwartet');
  }
  const layerIds = new Set(Array.isArray(data.map_layers) ? data.map_layers : []);
  data.rounds.forEach((round, idx) => {
    if (round.round_index !== idx) throw new Error(`game_campaign: round_index ${idx} inkonsistent`);
    for (const key of ['id', 'title_key', 'subtitle_key', 'context_key']) requireString(round, key, `rounds[${idx}]`);
    if (!Array.isArray(round.options) || round.options.length !== 3) {
      throw new Error(`game_campaign: Runde ${idx + 1} braucht 3 Optionen`);
    }
    const ids = round.options.map((o) => o.id).join('');
    if (ids !== 'ABC') throw new Error(`game_campaign: Runde ${idx + 1} Optionen muessen A,B,C sein`);
    for (const opt of round.options) {
      for (const key of ['label_key', 'note_key', 'reaction_key']) requireString(opt, key, `rounds[${idx}].${opt.id}`);
      const eff = opt.effects || {};
      for (const key of ['balance_mrd', 'state_share_pct', 'trucks_off_road', 'support_pct']) {
        if (!isFiniteNumber(eff[key])) throw new Error(`game_campaign: Runde ${idx + 1} ${opt.id} effects.${key} ungueltig`);
      }
      const map = opt.map || {};
      if (!Array.isArray(map.add_layers) || !Array.isArray(map.warnings)) {
        throw new Error(`game_campaign: Runde ${idx + 1} ${opt.id} map.add_layers/warnings fehlt`);
      }
      if (map.plan_layers !== undefined && !Array.isArray(map.plan_layers)) {
        throw new Error(`game_campaign: Runde ${idx + 1} ${opt.id} map.plan_layers muss Array sein`);
      }
      for (const layer of map.add_layers) {
        if (!layerIds.has(layer)) throw new Error(`game_campaign: unbekannte Karten-Ebene ${layer}`);
      }
      for (const layer of map.plan_layers || []) {
        if (!layerIds.has(layer)) throw new Error(`game_campaign: unbekannte geplante Karten-Ebene ${layer}`);
      }
    }
  });
  const rules = data.feedback_rules || {};
  for (const key of ['blockade', 'budget_veto', 'trust_dividend']) {
    if (!rules[key] || typeof rules[key] !== 'object') throw new Error(`game_campaign: feedback_rules.${key} fehlt`);
    requireString(rules[key].event, 'id', `feedback_rules.${key}.event`);
    requireString(rules[key].event, 'title_key', `feedback_rules.${key}.event`);
    requireString(rules[key].event, 'text_key', `feedback_rules.${key}.event`);
  }
  const thresholds = data.outcomes && data.outcomes.thresholds;
  if (!thresholds || typeof thresholds !== 'object') throw new Error('game_campaign: outcomes.thresholds fehlt');
  for (const [id, verdict] of Object.entries((data.outcomes && data.outcomes.verdicts) || {})) {
    requireString(verdict, 'title_key', `outcomes.verdicts.${id}`);
    requireString(verdict, 'text_key', `outcomes.verdicts.${id}`);
  }
  for (const id of ['green', 'yellow', 'orange', 'red']) {
    if (!data.outcomes.verdicts || !data.outcomes.verdicts[id]) {
      throw new Error(`game_campaign: outcomes.verdicts.${id} fehlt`);
    }
  }
  return true;
}

function evaluateOutcome(metrics, data, harborMissing = false) {
  const t = data.outcomes.thresholds;
  let verdictId = 'red';
  if (
    !harborMissing &&
    metrics.support_pct >= t.green_min_support_pct &&
    metrics.trucks_off_road >= t.green_min_trucks_off_road &&
    metrics.balance_mrd >= t.green_min_balance_mrd
  ) {
    verdictId = 'green';
  } else if (harborMissing && metrics.support_pct >= t.yellow_min_support_pct) {
    verdictId = 'yellow';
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

function resolveCalibration(surrogateData, data) {
  if (!surrogateData || typeof surrogateData !== 'object') return null;
  if (surrogateData.status !== 'calibrated') return null;
  const power = surrogateData.power_8760h || {};
  const savings = power.tsb_hvdc_redispatch_savings_mio_a || {};
  const base = savings.base;
  if (typeof base !== 'number' || !Number.isFinite(base)) return null;
  const hook = data.calibration_hook || {};
  const roundIndex = Number.isInteger(hook.round_index) ? hook.round_index : 2;
  const years = typeof hook.horizon_years === 'number' && Number.isFinite(hook.horizon_years) ? hook.horizon_years : 60;
  const rate = typeof hook.discount_rate === 'number' && Number.isFinite(hook.discount_rate) ? hook.discount_rate : 0.018;
  const divisor = typeof hook.unit_divisor === 'number' && Number.isFinite(hook.unit_divisor) ? hook.unit_divisor : 1000;
  const pvFactor = rate === 0 ? years : (1 - Math.pow(1 + rate, -years)) / rate;
  const balanceBonusMrd = roundTo((base * pvFactor) / divisor, 2);
  return {
    base: roundTo(base, 2),
    min: typeof savings.min === 'number' && Number.isFinite(savings.min) ? roundTo(savings.min, 2) : null,
    max: typeof savings.max === 'number' && Number.isFinite(savings.max) ? roundTo(savings.max, 2) : null,
    roundIndex,
    pvFactor: roundTo(pvFactor, 4),
    balanceBonusMrd,
    provenance: Object.assign({}, surrogateData.provenance || {})
  };
}

function resolveTrafficCalibration(surrogateData, data, choices) {
  if (!surrogateData || typeof surrogateData !== 'object') return null;
  const traffic = surrogateData.traffic_baulos0_sumo;
  if (!traffic || typeof traffic !== 'object' || traffic.status !== 'calibrated') return null;
  const rawCurves = Array.isArray(traffic.shift_curves) ? traffic.shift_curves : [];
  const curves = rawCurves
    .filter((curve) => curve && typeof curve === 'object')
    .map((curve) => ({
      tsb_shift_pct: Number(curve.tsb_shift_pct),
      trucks_shifted_day: Number(curve.trucks_shifted_day),
      avg_speed_gain_kmh: Number(curve.avg_speed_gain_kmh),
      delay_hours_saved_a: Number(curve.delay_hours_saved_a),
      spill_trucks_day: Number(curve.spill_trucks_day)
    }))
    .filter((curve) => Number.isFinite(curve.tsb_shift_pct));
  if (!curves.length) return null;
  const hook = data.calibration_hook || {};
  const mapping = hook.traffic_stage_by_rounds_0_1 || {};
  let selectedPair = null;
  let selectedStagePct = null;
  let selectedCurve = null;
  if (Array.isArray(choices) && choices.length >= 2) {
    selectedPair = `${choices[0]}${choices[1]}`;
    const mapped = Number(mapping[selectedPair]);
    if (Number.isFinite(mapped)) {
      selectedStagePct = mapped;
      const found = curves.find((curve) => curve.tsb_shift_pct === selectedStagePct);
      if (found) selectedCurve = Object.assign({}, found);
    }
  }
  const prov = traffic.provenance || {};
  return {
    active: true,
    surrogate_status: traffic.status,
    sumo_version: typeof prov.sumo_version === 'string' ? prov.sumo_version : null,
    osm_extract_sha256: typeof prov.osm_extract_sha256 === 'string' ? prov.osm_extract_sha256 : null,
    run_timestamp_utc: typeof prov.run_timestamp_utc === 'string' ? prov.run_timestamp_utc : null,
    round_indices: [0, 1],
    selected_pair: selectedPair,
    selected_stage_pct: selectedStagePct,
    selected_curve: selectedCurve,
    shift_curves: curves.map((curve) => Object.assign({}, curve))
  };
}

export function evaluateCampaign(choices, campaignData, surrogateData = null) {
  validateCampaignData(campaignData);
  const data = campaignData;
  const calibration = resolveCalibration(surrogateData, data);
  const list = Array.isArray(choices) ? choices.map((x) => String(x).toUpperCase()) : [];
  if (list.length > data.rounds.length) {
    throw new Error('game_campaign: zu viele Entscheidungen');
  }
  const trafficCalibration = resolveTrafficCalibration(surrogateData, data, list);
  const normalized = [];
  let metrics = {
    balance_mrd: roundTo(data.initial.balance_mrd, 2),
    state_share_pct: roundTo(data.initial.state_share_pct, 1),
    trucks_off_road: Math.round(data.initial.trucks_off_road),
    support_pct: roundTo(data.initial.support_pct, 1)
  };
  const history = [];
  const allEvents = [];
  const layerSet = new Set();
  const planSet = new Set();
  const warningList = [];
  const variants = {};
  let blockadeSeen = false;
  let pendingBlockade = false;
  let trustDividendPending = false;
  let harborMissing = false;

  const rules = data.feedback_rules;
  const bounds = data.bounds;

  for (let idx = 0; idx < list.length; idx += 1) {
    const round = data.rounds[idx];
    const optionId = list[idx];
    const option = round.options.find((o) => o.id === optionId);
    if (!option) throw new Error(`game_campaign: ungueltige Option ${optionId} in Runde ${idx + 1}`);
    normalized.push(optionId);

    const before = clone(metrics);
    let balanceDelta = option.effects.balance_mrd;
    let trucksDelta = option.effects.trucks_off_road;
    let supportDelta = option.effects.support_pct;
    const stateShareTarget = option.effects.state_share_pct;
    const roundEvents = [];

    const harborRule = rules.harbor_dependency || null;
    if (harborRule && idx === harborRule.trigger_round_index && optionId === harborRule.trigger_option_id) {
      harborMissing = true;
    }
    if (harborRule && idx === harborRule.applies_round_index && harborMissing) {
      if (!(harborRule.skip_option_ids || []).includes(optionId)) {
        trucksDelta += harborRule.trucks_delta_per_day;
        if (typeof harborRule.support_delta_pct === 'number') supportDelta += harborRule.support_delta_pct;
      }
      roundEvents.push({
        id: harborRule.event.id,
        title_key: harborRule.event.title_key,
        text_key: harborRule.event.text_key,
        round_index: idx
      });
    }

    // Backlash rule 1: low support (<35%) at end of rounds 1-4 triggers a blockade in the next round.
    if (pendingBlockade) {
      balanceDelta += rules.blockade.balance_penalty_mrd;
      trucksDelta *= rules.blockade.trucks_factor;
      blockadeSeen = true;
      roundEvents.push({
        id: rules.blockade.event.id,
        title_key: rules.blockade.event.title_key,
        text_key: rules.blockade.event.text_key,
        round_index: idx
      });
      pendingBlockade = false;
    }

    // Synergy bonus: support >=70% at end of round 2 lowers approval friction in round 4 by +0.4 Mrd €.
    const prevStateShare = before.state_share_pct;
    const calibrationApplied = !!(calibration && idx === calibration.roundIndex);
    if (calibrationApplied) {
      balanceDelta += calibration.balanceBonusMrd;
    }
    if (idx === rules.trust_dividend.applied_round_index && trustDividendPending) {
      balanceDelta += rules.trust_dividend.balance_bonus_mrd;
      roundEvents.push({
        id: rules.trust_dividend.event.id,
        title_key: rules.trust_dividend.event.title_key,
        text_key: rules.trust_dividend.event.text_key,
        round_index: idx
      });
      trustDividendPending = false;
    }

    // Backlash rule 2: state_share >=98% after round 3 adds -8% support in round 4.
    if (idx === rules.budget_veto.round_index && prevStateShare >= rules.budget_veto.state_share_threshold_pct) {
      supportDelta += rules.budget_veto.support_delta_pct;
      roundEvents.push({
        id: rules.budget_veto.event.id,
        title_key: rules.budget_veto.event.title_key,
        text_key: rules.budget_veto.event.text_key,
        round_index: idx
      });
    }

    const nextStateShare = clamp(stateShareTarget, bounds.state_share_pct.min, bounds.state_share_pct.max);
    metrics = {
      balance_mrd: roundTo(before.balance_mrd + balanceDelta, 2),
      state_share_pct: roundTo(nextStateShare, 1),
      trucks_off_road: Math.max(
        bounds.trucks_off_road_min,
        Math.round(before.trucks_off_road + trucksDelta)
      ),
      support_pct: roundTo(
        clamp(before.support_pct + supportDelta, bounds.support_pct.min, bounds.support_pct.max),
        1
      )
    };

    const optMap = option.map || {};
    for (const layer of optMap.add_layers || []) layerSet.add(layer);
    for (const layer of optMap.plan_layers || []) planSet.add(layer);
    if (optMap.variant) variants[round.id] = optMap.variant;
    for (const warning of optMap.warnings || []) {
      if (!warningList.includes(warning)) warningList.push(warning);
    }
    for (const ev of roundEvents) {
      if (ev.id === 'blockade') {
        blockadeSeen = true;
        if (!warningList.includes('blockade')) warningList.push('blockade');
      } else if (ev.id === 'budget_veto' && !warningList.includes('budget_veto')) {
        warningList.push('budget_veto');
      }
    }

    // End-of-round triggers for the following round.
    if (rules.blockade.active_after_round_indices.includes(idx) && metrics.support_pct < rules.blockade.support_threshold_below_pct) {
      pendingBlockade = true;
    }
    if (idx === rules.trust_dividend.earned_after_round_index && metrics.support_pct >= rules.trust_dividend.support_threshold_pct) {
      trustDividendPending = true;
    }

    allEvents.push(...roundEvents);
    const historyEntry = {
      round_index: idx,
      round_id: round.id,
      option_id: optionId,
      label_key: option.label_key,
      note_key: option.note_key,
      reaction_key: option.reaction_key,
      events: roundEvents,
      metrics: clone(metrics),
      deltas: {
        balance_mrd: roundTo(metrics.balance_mrd - before.balance_mrd, 2),
        state_share_pct: roundTo(metrics.state_share_pct - before.state_share_pct, 1),
        trucks_off_road: metrics.trucks_off_road - before.trucks_off_road,
        support_pct: roundTo(metrics.support_pct - before.support_pct, 1)
      },
      modifiers: {
        blockade_applied: roundEvents.some((ev) => ev.id === 'blockade'),
        trust_dividend_applied: roundEvents.some((ev) => ev.id === 'trust_dividend'),
        budget_veto_applied: roundEvents.some((ev) => ev.id === 'budget_veto')
      },
      map: {
        added_layers: (optMap.add_layers || []).slice(),
        planned_layers: (optMap.plan_layers || []).slice(),
        variant: optMap.variant || null,
        warnings: (optMap.warnings || []).slice()
      }
    };
    if (calibrationApplied) {
      historyEntry.calibration = {
        round_index: idx,
        redispatch_savings_base_mio_a: calibration.base,
        balance_bonus_mrd: calibration.balanceBonusMrd
      };
    }
    history.push(historyEntry);
  }

  const completed = normalized.length === data.rounds.length;
  const orderedLayers = data.map_layers.filter((layer) => layerSet.has(layer));
  const orderedPlannedLayers = data.map_layers.filter((layer) => planSet.has(layer) && !layerSet.has(layer));
  const outcome = completed
    ? Object.assign(evaluateOutcome(metrics, data, harborMissing), { metrics: clone(metrics) })
    : null;

  const result = {
    schema_version: data.schema_version,
    campaign_id: data.campaign_id,
    choices: normalized,
    completed,
    current_round_index: normalized.length,
    metrics: clone(metrics),
    pending_blockade: pendingBlockade,
    pending_trust_dividend: trustDividendPending,
    events: clone(allEvents),
    map: {
      layers: orderedLayers,
      planned_layers: orderedPlannedLayers,
      layers_total: data.map_layers.length,
      variants: clone(variants),
      warnings: warningList.slice(),
      blockade: blockadeSeen,
      harbor_missing: harborMissing
    },
    history: clone(history),
    outcome
  };
  if (calibration) {
    result.calibration = {
      active: true,
      surrogate_status: surrogateData.status,
      pypsa_eur_version: calibration.provenance.pypsa_eur_version ?? null,
      solver: calibration.provenance.solver ?? null,
      weather_year: calibration.provenance.weather_year ?? null,
      round_index: calibration.roundIndex,
      redispatch_savings_base_mio_a: calibration.base,
      redispatch_savings_min_mio_a: calibration.min,
      redispatch_savings_max_mio_a: calibration.max,
      pv_factor: calibration.pvFactor,
      balance_bonus_mrd: calibration.balanceBonusMrd
    };
  }
  if (trafficCalibration) {
    if (!result.calibration) result.calibration = {};
    result.calibration.traffic = trafficCalibration;
  }
  return result;
}
