// Deterministische State-Machine für das TSB-Planungsspiel (5 Runden, 4*4*4*3*3 = 576 Pfade).
// Reine JS-Logik ohne DOM/Node-Abhängigkeiten; Kennzahlen kommen ausschließlich aus js/economics.js.
const clone = (o) => JSON.parse(JSON.stringify(o));

export const ROUNDS = [
  {
    id: 'geometry',
    title_key: 'game_round1_title',
    options: [
      { id: 'A', label_key: 'game_r1_a_label', note_key: 'game_r1_a_note', set: { capexDelta: 12.5 }, flags: ['h2_free_tunnel'] },
      { id: 'B', label_key: 'game_r1_b_label', note_key: 'game_r1_b_note', set: { capexDelta: 2.5, shiftPct: 65 }, flags: ['dem_retrace_required'] },
      { id: 'C', label_key: 'game_r1_c_label', note_key: 'game_r1_c_note', set: { capexDelta: -4.5, shiftPct: 55 }, flags: ['baulos0_minimal'] },
      { id: 'D', label_key: 'game_r1_d_label', note_key: 'game_r1_d_note', set: {}, flags: ['open_research_question'] }
    ]
  },
  {
    id: 'energy',
    title_key: 'game_round2_title',
    options: [
      { id: 'A', label_key: 'game_r2_a_label', note_key: 'game_r2_a_note', set: { energyPrice: 0.14 }, flags: ['spot_price_risk'] },
      { id: 'B', label_key: 'game_r2_b_label', note_key: 'game_r2_b_note', set: { energyPrice: 0.08, capexDeltaAdd: 1.0, pv: true }, flags: ['ppa_eigen_ee'] },
      { id: 'C', label_key: 'game_r2_c_label', note_key: 'game_r2_c_note', set: { energyPrice: 0.06 }, flags: ['industrial_price_cap'] },
      { id: 'D', label_key: 'game_r2_d_label', note_key: 'game_r2_d_note', set: { energyPrice: 0.095, capexDeltaAdd: 1.5 }, flags: ['storage_smoothing'] }
    ]
  },
  {
    id: 'capacity',
    title_key: 'game_round3_title',
    options: [
      { id: 'A', label_key: 'game_r3_a_label', note_key: 'game_r3_a_note', set: { capacity: 5760, routePrice: 26 }, flags: ['single_line_cap_5760'] },
      { id: 'B', label_key: 'game_r3_b_label', note_key: 'game_r3_b_note', set: { capacity: 11520, capexDeltaAdd: 6.5 }, flags: ['double_track_expansion'] },
      { id: 'C', label_key: 'game_r3_c_label', note_key: 'game_r3_c_note', set: { routePrice: 35, shiftPct: 55 }, flags: ['dynamic_slot_pricing'] },
      { id: 'D', label_key: 'game_r3_d_label', note_key: 'game_r3_d_note', set: { routePrice: 30, shiftPct: 85 }, flags: ['night_heavy_focus'] }
    ]
  },
  {
    id: 'grid',
    title_key: 'game_round4_title',
    options: [
      { id: 'A', label_key: 'game_r4_a_label', note_key: 'game_r4_a_note', set: {}, flags: ['standalone'] },
      { id: 'B', label_key: 'game_r4_b_label', note_key: 'game_r4_b_note', set: { hvdc: true }, flags: ['hvdc_cofinancing'] },
      { id: 'C', label_key: 'game_r4_c_label', note_key: 'game_r4_c_note', set: { hvdc: true, pv: true }, flags: ['active_redispatch_coupling'] }
    ]
  },
  {
    id: 'governance',
    title_key: 'game_round5_title',
    options: [
      { id: 'A', label_key: 'game_r5_a_label', note_key: 'game_r5_a_note', set: { financingMode: 'debt_reducing_grant', grantSharePct: 100 }, flags: ['public_100'] },
      { id: 'B', label_key: 'game_r5_b_label', note_key: 'game_r5_b_note', set: { financingMode: 'debt_reducing_grant', grantSharePct: 50, pv: true, fiber: true }, flags: ['bund_eu_coop'] },
      { id: 'C', label_key: 'game_r5_c_label', note_key: 'game_r5_c_note', set: { financingMode: 'contract_base', grantSharePct: 10, hvdcLeaseRevenueMioEur: 30, takeOrPayUpliftPct: 15 }, flags: ['ppp_availability_payment'] }
    ]
  }
];

let DEFAULT_CTX = null;
export function configureGame(ctx) {
  if (!ctx || !ctx.costModel || !ctx.econ || typeof ctx.econ.computeProjectEconomics !== 'function') {
    throw new Error('game_engine: costModel und econ (computeProjectEconomics) erforderlich');
  }
  DEFAULT_CTX = { costModel: ctx.costModel, econ: ctx.econ };
  return DEFAULT_CTX;
}
export function getContext(ctx) {
  const c = ctx || DEFAULT_CTX;
  if (!c) throw new Error('game_engine: zuerst configureGame(ctx) aufrufen oder ctx übergeben');
  return c;
}

function applyAction(params, roundIndex, action) {
  if (!action || !action.set) return;
  const s = action.set;
  if (s.capexDelta !== undefined) params.capexDelta = s.capexDelta;
  if (s.capexDeltaAdd !== undefined) params.capexDeltaAdd += s.capexDeltaAdd;
  if (s.shiftPct !== undefined) params.shiftPct = s.shiftPct;
  if (s.energyPrice !== undefined) params.energyPrice = s.energyPrice;
  if (s.capacity !== undefined) params.capacity = s.capacity;
  if (s.routePrice !== undefined) params.routePrice = s.routePrice;
  if (s.pv !== undefined) params.pv = s.pv;
  if (s.fiber !== undefined) params.fiber = s.fiber;
  if (s.hvdc !== undefined) params.hvdc = s.hvdc;
  if (s.financingMode !== undefined) params.financingMode = s.financingMode;
  if (s.grantSharePct !== undefined) params.grantSharePct = s.grantSharePct;
  if (s.hvdcLeaseRevenueMioEur !== undefined) params.hvdcLeaseRevenueMioEur = s.hvdcLeaseRevenueMioEur;
  if (s.takeOrPayUpliftPct !== undefined) params.takeOrPayUpliftPct = s.takeOrPayUpliftPct;
}

function resolveParams(actions) {
  const params = {
    capexDelta: 0,
    capexDeltaAdd: 0,
    shiftPct: 70,
    energyPrice: 0.14,
    capacity: 5760,
    routePrice: 26,
    pv: false,
    fiber: false,
    hvdc: false,
    financingMode: 'contract_base',
    grantSharePct: 10,
    hvdcLeaseRevenueMioEur: 0,
    takeOrPayUpliftPct: 0
  };
  const flags = [];
  const rounds = [];
  actions.forEach((actionId, idx) => {
    const round = ROUNDS[idx];
    if (!round) throw new Error(`game_engine: zu viele Aktionen (${actions.length})`);
    const action = round.options.find((o) => o.id === actionId);
    if (!action) throw new Error(`game_engine: ungültige Option ${actionId} in Runde ${idx + 1}`);
    applyAction(params, idx, action);
    rounds.push({ roundIndex: idx, roundId: round.id, actionId, label_key: action.label_key, note_key: action.note_key });
    for (const f of action.flags || []) if (!flags.includes(f)) flags.push(f);
  });
  params.capexMioPerKm = 22.5 + params.capexDelta + params.capexDeltaAdd;
  return { params, flags, rounds };
}

function computeMetrics(params, ctxInput) {
  const ctx = getContext(ctxInput);
  const cm = clone(ctx.costModel);
  if (cm.calculator.energy_balance_params) {
    cm.calculator.energy_balance_params.electricity_price_eur_per_kwh = params.energyPrice;
  }
  if (cm.calculator.capacity_coupling) {
    cm.calculator.capacity_coupling.edge_capacity_trucks_per_day = params.capacity;
  }
  const opts = {
    capexMioPerKm: params.capexMioPerKm,
    shiftPct: params.shiftPct,
    routePriceCtPerKm: params.routePrice,
    pv: !!params.pv,
    hvdc: !!params.hvdc,
    fiber: !!params.fiber,
    realistic: false,
    construction: false
  };
  if (params.financingMode) opts.financingMode = params.financingMode;
  if (params.grantSharePct !== undefined) opts.grantSharePct = params.grantSharePct;
  if (params.hvdcLeaseRevenueMioEur !== undefined) opts.hvdcLeaseRevenueMioEur = params.hvdcLeaseRevenueMioEur;
  if (params.takeOrPayUpliftPct !== undefined) opts.takeOrPayUpliftPct = params.takeOrPayUpliftPct;
  const r = ctx.econ.computeProjectEconomics(cm, opts);
  const fin = r.financial && r.financial.honest ? r.financial.honest : {};
  const numOrNull = (v) => (typeof v === 'number' && Number.isFinite(v)) ? v : null;
  return {
    nki_mio_eur: r.gross.nki,
    nki_without_external_costs_mio_eur: r.gross.nki_without_external_costs,
    bcr: r.gross.bcr,
    min_dscr: numOrNull(fin.minDscr),
    fnpv_mio_eur: fin.fnpvC,
    funding_gap_pct: fin.fundingGapPct,
    tco_diff_discounted_mio_eur: r.tco.advantageDiscounted,
    capex_gross_mio_eur: r.gross.capex,
    opex_mio_eur_per_year: r.gross.opex,
    served_lkw_per_day: r.gross.servedLkwPerDay,
    spilled_lkw_per_day: r.gross.spilledLkwPerDay,
    energy_cost_mio_eur_per_year: r.energy_balance.energy_cost_mio_eur_per_year
  };
}

export function evaluatePath(actionIds, ctx) {
  if (!Array.isArray(actionIds)) throw new Error('evaluatePath: Array von Aktions-IDs erforderlich');
  if (actionIds.length > ROUNDS.length) throw new Error('evaluatePath: maximal 5 Aktionen');
  const { params } = resolveParams(actionIds.map((x) => String(x).toUpperCase()));
  return computeMetrics(params, ctx);
}

function deltaMetrics(before, after) {
  const keys = ['nki_mio_eur', 'nki_without_external_costs_mio_eur', 'bcr', 'min_dscr', 'fnpv_mio_eur', 'funding_gap_pct', 'tco_diff_discounted_mio_eur', 'capex_gross_mio_eur', 'opex_mio_eur_per_year', 'served_lkw_per_day', 'spilled_lkw_per_day', 'energy_cost_mio_eur_per_year'];
  const out = {};
  for (const k of keys) {
    const a = after[k], b = before[k];
    out[k] = (typeof a === 'number' && typeof b === 'number') ? a - b : null;
  }
  return out;
}

function buildState(actions, ctx, branch) {
  const normalized = actions.map((x) => String(x).toUpperCase());
  const steps = [];
  let prev = evaluatePath([], ctx);
  const states = [];
  for (let i = 0; i < normalized.length; i += 1) {
    const prefix = normalized.slice(0, i + 1);
    const { params, flags, rounds } = resolveParams(prefix);
    const metrics = computeMetrics(params, ctx);
    const delta = deltaMetrics(prev, metrics);
    const entry = {
      roundIndex: i,
      roundId: ROUNDS[i].id,
      roundTitleKey: ROUNDS[i].title_key,
      actionId: normalized[i],
      label_key: rounds[i].label_key,
      note_key: rounds[i].note_key,
      metrics: clone(metrics),
      delta: clone(delta),
      params: clone(params),
      flags: clone(flags)
    };
    steps.push(entry);
    states.push(entry);
    prev = metrics;
  }
  const finalRes = resolved(normalized);
  return {
    actions: normalized,
    roundIndex: normalized.length,
    metrics: clone(prev),
    delta: steps.length ? clone(steps[steps.length - 1].delta) : null,
    params: clone(finalRes.params),
    flags: clone(finalRes.flags),
    history: clone(steps),
    branch: branch || 'current'
  };
}
function resolved(actions) {
  return resolveParams(actions);
}

export function createInitialState(data) {
  const ctx = data && data.costModel && data.econ ? data : null;
  if (ctx) configureGame(ctx);
  return buildState([], ctx, 'current');
}

export function step(state, actionId, ctx) {
  if (!state || !Array.isArray(state.actions)) throw new Error('step: ungültiger State');
  if (state.roundIndex >= ROUNDS.length) throw new Error('step: alle 5 Runden abgeschlossen');
  const round = ROUNDS[state.roundIndex];
  const id = String(actionId).toUpperCase();
  if (!round.options.some((o) => o.id === id)) throw new Error(`step: Option ${id} ungültig in Runde ${round.id}`);
  return buildState([...state.actions, id], ctx, state.branch || 'current');
}

export function undo(state, toRoundIndex, ctx) {
  if (!state || !Array.isArray(state.actions)) throw new Error('undo: ungültiger State');
  const idx = Math.max(0, Math.min(state.actions.length, Number(toRoundIndex)));
  if (!Number.isInteger(idx)) throw new Error('undo: toRoundIndex muss Integer sein');
  return buildState(state.actions.slice(0, idx), ctx, state.branch || 'current');
}

export function forkBranch(state, name, ctx) {
  if (!state || !Array.isArray(state.actions)) throw new Error('forkBranch: ungültiger State');
  const branchName = String(name || 'B');
  const copy = clone(state);
  copy.branch = branchName;
  copy.forkOf = {
    branch: state.branch || 'current',
    actions: clone(state.actions),
    metrics: clone(state.metrics),
    roundIndex: state.roundIndex
  };
  return copy;
}

export function serializePath(stateOrActions) {
  const actions = Array.isArray(stateOrActions) ? stateOrActions : (stateOrActions && stateOrActions.actions);
  if (!Array.isArray(actions)) throw new Error('serializePath: State oder Aktionsarray erforderlich');
  return actions.map((x) => String(x).toUpperCase()).join(',');
}

export function parsePath(input) {
  if (typeof input !== 'string') throw new Error('parsePath: String erforderlich');
  const raw = input.trim().replace(/^.*path=/, '');
  if (!raw) return [];
  const parts = raw.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
  if (parts.length > ROUNDS.length) throw new Error('parsePath: mehr als 5 Runden');
  parts.forEach((id, idx) => {
    const round = ROUNDS[idx];
    if (!round.options.some((o) => o.id === id)) throw new Error(`parsePath: ungültige Option ${id} in Runde ${idx + 1}`);
  });
  return parts;
}

export function replayPath(input, ctx) {
  const actions = Array.isArray(input) ? input.map((x) => String(x).toUpperCase()) : parsePath(String(input));
  let state = createInitialState(ctx && ctx.costModel && ctx.econ ? ctx : undefined);
  for (const id of actions) state = step(state, id, ctx);
  return state;
}

function metricDscr(m) { return typeof m.min_dscr === 'number' ? m.min_dscr : -1e9; }
// DSCR-N/A (schuldenfreie Pfade): für Rangfolgen hinter definierten DSCR-Werten einsortieren.
function rankDscr(m) { return typeof m.min_dscr === 'number' ? m.min_dscr : -Infinity; }
function riskFlagCount(p, opts) {
  if (opts && typeof opts.riskFlagsFn === 'function') return opts.riskFlagsFn(p).length;
  if (Array.isArray(p.risk_flags)) return p.risk_flags.length;
  if (Array.isArray(p.flags)) return p.flags.length;
  return 0;
}
export function compareByNkiRobust(a, b, opts = {}) {
  const nkiA = a.metrics.nki_mio_eur, nkiB = b.metrics.nki_mio_eur;
  if (Math.abs(nkiB - nkiA) > 1e-6) return nkiB - nkiA; // 1. NKI absteigend
  const front = opts.frontierSet || null;
  const pa = typeof a.is_pareto === 'boolean' ? a.is_pareto : !!(front && front.has(a.path));
  const pb = typeof b.is_pareto === 'boolean' ? b.is_pareto : !!(front && front.has(b.path));
  if (pa !== pb) return pa ? -1 : 1; // 2. Pareto-Optimalität bevorzugen
  const dscrA = rankDscr(a.metrics), dscrB = rankDscr(b.metrics);
  if (dscrA !== dscrB) {
    if (dscrA === -Infinity) return 1;
    if (dscrB === -Infinity) return -1;
    if (Math.abs(dscrB - dscrA) > 1e-6) return dscrB > dscrA ? 1 : -1;
  }
  const gapA = a.metrics.funding_gap_pct, gapB = b.metrics.funding_gap_pct;
  if (Math.abs(gapA - gapB) > 1e-6) return gapA - gapB; // 4. geringerer Förderbedarf
  const ca = riskFlagCount(a, opts), cb = riskFlagCount(b, opts);
  if (ca !== cb) return ca - cb; // 5. weniger Risiko-Flags
  return a.path < b.path ? -1 : (a.path > b.path ? 1 : 0); // 6. stabiler Fallback
}

export function adviseOptions(state, ctx) {
  if (!state || state.roundIndex >= ROUNDS.length) return [];
  const round = ROUNDS[state.roundIndex];
  const current = state.metrics;
  const rows = round.options.map((opt) => {
    const next = step(state, opt.id, ctx);
    const delta = deltaMetrics(current, next.metrics);
    return { optionId: opt.id, label_key: opt.label_key, note_key: opt.note_key, metrics: next.metrics, delta, flags: next.flags, tags: [] };
  });
  const bestNki = Math.max(...rows.map((r) => r.metrics.nki_mio_eur));
  const bestBcr = Math.max(...rows.map((r) => r.metrics.bcr));
  for (const row of rows) {
    if (row.metrics.nki_mio_eur === bestNki) row.tags.push('best_nki');
    if (row.metrics.bcr === bestBcr) row.tags.push('best_bcr');
    if (row.delta.min_dscr !== null && row.delta.min_dscr > 0) row.tags.push('improves_dscr');
    if (row.delta.nki_mio_eur !== null && Math.abs(row.delta.nki_mio_eur) < 1e-6) row.tags.push('nki_neutral');
    if (row.delta.tco_diff_discounted_mio_eur !== null && Math.abs(row.delta.tco_diff_discounted_mio_eur) < 1e-6) row.tags.push('tco_neutral');
    if (row.metrics.capex_gross_mio_eur < current.capex_gross_mio_eur - 1e-9) row.tags.push('lowers_capex');
    if (row.delta.funding_gap_pct !== null && row.delta.funding_gap_pct < -1e-9) row.tags.push('lowers_funding_gap');
    if (row.flags.includes('open_research_question')) row.tags.push('h2_risk_flag');
    if (row.flags.includes('dem_retrace_required')) row.tags.push('dem_retrace_flag');
    if (row.metrics.min_dscr === null) row.tags.push('no_debt');
  }
  return rows;
}

export function evaluateAllPaths(ctx) {
  const out = [];
  const allPaths = [];
  const rec = (idx, arr) => {
    if (idx === ROUNDS.length) { allPaths.push(arr.slice()); return; }
    for (const opt of ROUNDS[idx].options) { arr.push(opt.id); rec(idx + 1, arr); arr.pop(); }
  };
  rec(0, []);
  for (const actions of allPaths) {
    const { params, flags } = resolveParams(actions);
    const metrics = computeMetrics(params, ctx);
    out.push({ path: actions.join(','), actions, metrics, flags });
  }
  return out;
}

const OBJECTIVE_SCORE = {
  nki: (m) => m.nki_mio_eur,
  bcr: (m) => m.bcr,
  dscr: (m) => metricDscr(m),
  funding_gap: (m) => -m.funding_gap_pct
};
function betterObjective(objective, a, b) {
  const fn = OBJECTIVE_SCORE[objective] || OBJECTIVE_SCORE.nki;
  const sa = fn(a.metrics), sb = fn(b.metrics);
  if (sa !== sb) return objective === 'funding_gap' ? (sa > sb ? -1 : 1) : (sb > sa ? -1 : 1);
  return a.path < b.path ? -1 : (a.path > b.path ? 1 : 0);
}
// Uniform sign: higher is better for nki/bcr/dscr; funding_gap handled by inverted score.
// Bei Gleichstand (Toleranz 1e-6) deterministischer Tie-Breaker:
// NKI/Primärziel -> Pareto-Optimalität -> Min-DSCR (N/A zuletzt) -> Förderbedarf -> Risiko-Flags -> Pfad.
export function rankPaths(paths, objective, top = 5, opts = {}) {
  const key = objective === 'funding_gap' ? 'funding_gap' : objective;
  const fn = OBJECTIVE_SCORE[key] || OBJECTIVE_SCORE.nki;
  const frontierSet = opts.frontierSet || new Set(paretoFrontier(paths).map((p) => p.path));
  const sorted = paths.slice().sort((a, b) => {
    const sa = fn(a.metrics), sb = fn(b.metrics);
    if (!(Number.isFinite(sa) && Number.isFinite(sb))) {
      if (sa !== sb) return sb > sa ? 1 : -1;
    } else if (Math.abs(sb - sa) > 1e-6) {
      return sb > sa ? 1 : -1;
    }
    const pa = typeof a.is_pareto === 'boolean' ? a.is_pareto : frontierSet.has(a.path);
    const pb = typeof b.is_pareto === 'boolean' ? b.is_pareto : frontierSet.has(b.path);
    if (pa !== pb) return pa ? -1 : 1;
    const da = rankDscr(a.metrics), db = rankDscr(b.metrics);
    if (da !== db) {
      if (da === -Infinity) return 1;
      if (db === -Infinity) return -1;
      if (Math.abs(db - da) > 1e-6) return db > da ? 1 : -1;
    }
    const gapA = a.metrics.funding_gap_pct, gapB = b.metrics.funding_gap_pct;
    if (Math.abs(gapA - gapB) > 1e-6) return gapA - gapB;
    const ca = riskFlagCount(a, opts), cb = riskFlagCount(b, opts);
    if (ca !== cb) return ca - cb;
    return a.path < b.path ? -1 : (a.path > b.path ? 1 : 0);
  });
  return sorted.slice(0, Math.max(1, top));
}

function dominates(a, b) {
  const dims = [
    ['nki_mio_eur', 1], ['bcr', 1], ['min_dscr', 1], ['funding_gap_pct', -1], ['tco_diff_discounted_mio_eur', 1]
  ];
  let strictly = false;
  for (const [k, sign] of dims) {
    const av = k === 'min_dscr' ? metricDscr(a.metrics) : a.metrics[k];
    const bv = k === 'min_dscr' ? metricDscr(b.metrics) : b.metrics[k];
    if (sign * av < sign * bv - 1e-12) return false;
    if (sign * av > sign * bv + 1e-12) strictly = true;
  }
  return strictly;
}
export function paretoFrontier(paths) {
  const front = [];
  for (const p of paths) {
    if (!paths.some((q) => q !== p && dominates(q, p))) front.push(p);
  }
  return front.sort((a, b) => b.metrics.nki_mio_eur - a.metrics.nki_mio_eur || (a.path < b.path ? -1 : 1));
}

export function solveGame(ctx, { objective = 'pareto', top = 5 } = {}) {
  const paths = evaluateAllPaths(ctx);
  const frontier = paretoFrontier(paths);
  const frontierSet = new Set(frontier.map((p) => p.path));
  const objectives = {};
  for (const o of ['nki', 'bcr', 'dscr', 'funding_gap']) objectives[o] = rankPaths(paths, o, top, { frontierSet });
  const selected = objective === 'pareto' ? frontier.slice(0, top) : rankPaths(paths, objective, top, { frontierSet });
  return {
    evaluated_paths: paths.length,
    objective,
    top: selected,
    objective_rankings: objectives,
    pareto_frontier: frontier,
    all_paths: paths
  };
}
