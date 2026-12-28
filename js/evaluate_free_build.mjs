// Deterministic, DOM-free evaluation of free campaign build plans (feat/v2.2).
// Four strictly separated axes (no combined win score), per-connected-component
// 3-anchor logistics, bridge/island mechanics and optional multi-utility block.
// Defaults are central [Modellannahme] values; no UI constants live here.

export const FREE_BUILD_ENGINE_VERSION = '2.2.0';

const roundTo = (value, digits = 4) => {
  const f = 10 ** digits;
  const r = Math.round((Number(value) + Number.EPSILON) * f) / f;
  return Object.is(r, -0) ? 0 : r;
};

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export const FREE_BUILD_DEFAULTS = Object.freeze({
  tag: '[Modellannahme]',
  version: '2026.12-v2.2',
  startYear: 2027,
  horizonQuarters: 96,
  horizonYears: 24,
  maxProjects: null,
  bridgeCostMioPerQuarter: 4.5,
  islandDampingFactor: 0.85,
  defaultCorridorLengthKm: 50,
  // [Modellannahme] Simplified screening ENPV proxy for the free-build explorer:
  // core CFADS x 15 years minus CAPEX. Deliberately not a full 60/24-year DCF.
  coreEnpvFactor: 15,
  unitCosts: Object.freeze({
    hubCapexMio: 150,
    corridorCapexMioPerKm: 22.5,
    hubOpexMioPerYear: 2.5,
    corridorOpexMioPerYearPerKm: 0.5,
    hubRevenueMioPerYear: 18,
    corridorRevenueMioPerYearPerKm: 0.9,
    hubBuildYears: 1.5,
    corridorBuildYearsPer100Km: 3.0,
    hubBuildCo2T: 2000,
    corridorBuildCo2TPerKm: 600,
    annualDebtServiceRate: 0.03,
    defaultCorridorLengthKm: 50
  }),
  planningStress: Object.freeze({
    capexCarryRatePerYear: 0.03,
    delayMonths: Object.freeze([6, 12])
  }),
  multiUtility: Object.freeze({
    darkFiber: Object.freeze({
      enabled: false,
      activeLengthKm: 0,
      incrementalCapexPerKmMio: 0.8,
      netLeasePerKmYearMio: 0.04,
      contractedIruShare: 0,
      baseHaircut: 0,
      optHaircut: 0.85
    }),
    converterWasteHeat: Object.freeze({
      enabled: false,
      maxDistanceKm: 30,
      defaultOptHaircut: 0.60,
      defaultLeaseMioPerGwYear: 0.6,
      defaultConverterGw: 2.0,
      wasteHeatMwPerGw: 10,
      stations: Object.freeze([])
    }),
    h2Co2Row: Object.freeze({
      enabled: false,
      reservedLengthKm: 0,
      commodity: 'h2',
      externalFidConfirmed: false,
      annualRowLeasePerKmMio: 0.04,
      coordinationCostOnceMio: 0,
      decoupledPermitting: true,
      kksAssessmentStatus: 'not_started',
      optHaircut: 0.50
    })
  })
});

const ALLOWED_MU_KEYS = new Set(['darkFiber', 'converterWasteHeat', 'h2Co2Row']);
const ALLOWED_DF_KEYS = new Set(['enabled', 'activeLengthKm', 'incrementalCapexPerKmMio', 'netLeasePerKmYearMio', 'contractedIruShare', 'baseHaircut', 'optHaircut']);
const ALLOWED_WH_KEYS = new Set(['enabled', 'stations']);
const ALLOWED_STATION_KEYS = new Set(['hubId', 'converterGw', 'localNetworkDistanceKm', 'offtakeContracted', 'annualNetLeaseMio', 'optHaircut', 'enabled']);
const ALLOWED_ROW_KEYS = new Set(['enabled', 'reservedLengthKm', 'commodity', 'externalFidConfirmed', 'annualRowLeasePerKmMio', 'coordinationCostOnceMio', 'decoupledPermitting', 'kksAssessmentStatus', 'optHaircut']);
const SUSPICIOUS_KEY_RE = /(operator|storfall|seveso|incident|foreign|haftung|spillover|third.?party)/i;

function normalizeHubs(rawHubs, corridors) {
  const set = new Set();
  const hubObjs = new Map();
  const add = (item) => {
    if (typeof item === 'string' && item.trim()) {
      set.add(item.trim());
      hubObjs.set(item.trim(), { id: item.trim() });
    } else if (item && typeof item === 'object') {
      const id = item.id || item.hubId || item.hub_id;
      if (typeof id === 'string' && id.trim()) {
        set.add(id.trim());
        hubObjs.set(id.trim(), { ...item, id: id.trim() });
      }
    }
  };
  if (Array.isArray(rawHubs)) rawHubs.forEach(add);
  for (const c of corridors) {
    add(c.fromHubId || c.from || c.a);
    add(c.toHubId || c.to || c.b);
  }
  const ids = [...set].sort();
  return { ids, hubObjs };
}

function normalizeCorridors(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const c of raw) {
    if (!c || typeof c !== 'object') continue;
    const a = c.fromHubId || c.from || c.a;
    const b = c.toHubId || c.to || c.b;
    if (typeof a !== 'string' || typeof b !== 'string' || !a.trim() || !b.trim() || a === b) continue;
    const rawLen = c.lengthKm !== undefined ? Number(c.lengthKm) : NaN;
    out.push({
      fromHubId: a.trim(),
      toHubId: b.trim(),
      lengthKm: Number.isFinite(rawLen) && rawLen >= 0 ? rawLen : null
    });
  }
  return out;
}

function normalizeAnchors(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [hubId, val] of Object.entries(raw)) {
    if (!hubId || !hubId.trim()) continue;
    const list = Array.isArray(val) ? val : (val ? [val] : []);
    const clean = [];
    for (const a of list) {
      if (a === 'port' || a === 'rail_freight' || a === 'concrete_plant') {
        if (!clean.includes(a)) clean.push(a);
      }
    }
    if (clean.length) out[hubId.trim()] = clean.sort();
  }
  return out;
}

function connectedComponents(hubIds, corridors) {
  const adj = new Map(hubIds.map((h) => [h, new Set()]));
  for (const c of corridors) {
    if (!adj.has(c.fromHubId)) adj.set(c.fromHubId, new Set());
    if (!adj.has(c.toHubId)) adj.set(c.toHubId, new Set());
    adj.get(c.fromHubId).add(c.toHubId);
    adj.get(c.toHubId).add(c.fromHubId);
  }
  const seen = new Set();
  const comps = [];
  for (const hub of [...adj.keys()].sort()) {
    if (seen.has(hub)) continue;
    const stack = [hub];
    const nodes = [];
    seen.add(hub);
    while (stack.length) {
      const cur = stack.pop();
      nodes.push(cur);
      for (const nb of [...(adj.get(cur) || [])].sort()) {
        if (!seen.has(nb)) {
          seen.add(nb);
          stack.push(nb);
        }
      }
    }
    const nodeSet = new Set(nodes);
    const compCorridors = corridors.filter((c) => nodeSet.has(c.fromHubId) && nodeSet.has(c.toHubId));
    comps.push({ hubs: nodes.sort(), corridors: compCorridors });
  }
  return comps;
}

const ANCHOR_FACTORS = [
  { key: 'none', port: false, rail: false, plant: false, capex: 1.00, buildTime: 1.00, buildCo2: 1.00, supportDeltaPct: 0 },
  { key: 'port', port: true, rail: false, plant: false, capex: 0.96, buildTime: 0.98, buildCo2: 0.88, supportDeltaPct: 2 },
  { key: 'rail', port: false, rail: true, plant: false, capex: 0.95, buildTime: 0.96, buildCo2: 0.86, supportDeltaPct: 3 },
  { key: 'port_rail', port: true, rail: true, plant: false, capex: 0.93, buildTime: 0.95, buildCo2: 0.83, supportDeltaPct: 4 },
  { key: 'plant', port: false, rail: false, plant: true, capex: 0.95, buildTime: 0.90, buildCo2: 0.92, supportDeltaPct: 4 },
  { key: 'plant_rail_or_port', port: null, rail: null, plant: true, capex: 0.90, buildTime: 0.85, buildCo2: 0.78, supportDeltaPct: 6 },
  { key: 'plant_rail_port', port: true, rail: true, plant: true, capex: 0.88, buildTime: 0.84, buildCo2: 0.75, supportDeltaPct: 7 }
];

function anchorFactor(anchors) {
  const port = anchors.includes('port');
  const rail = anchors.includes('rail_freight');
  const plant = anchors.includes('concrete_plant');
  if (!port && !rail && !plant) return ANCHOR_FACTORS[0];
  if (port && rail && plant) return ANCHOR_FACTORS[6];
  if (plant && (port || rail)) return ANCHOR_FACTORS[5];
  if (plant) return ANCHOR_FACTORS[4];
  if (port && rail) return ANCHOR_FACTORS[3];
  if (rail) return ANCHOR_FACTORS[2];
  return ANCHOR_FACTORS[1];
}

function isCoreHub(id, obj) {
  if (obj && (obj.core === true || obj.isCore === true)) return true;
  return /(core|sengenthal|feucht|nuernberg|nuremberg|nbg)/i.test(String(id || ''));
}

function sanitizeMultiUtilityInput(rawMu) {
  const defaults = FREE_BUILD_DEFAULTS.multiUtility;
  let violation = false;
  let hasBlock = rawMu !== undefined && rawMu !== null;
  const input = hasBlock && typeof rawMu === 'object' && !Array.isArray(rawMu) ? rawMu : {};
  if (hasBlock && (typeof rawMu !== 'object' || Array.isArray(rawMu))) violation = true;
  // Detect unknown / foreign-risk keys recursively (SPV isolation fail-closed).
  const scanKeys = (obj, allowed, label) => {
    if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) return;
    for (const key of Object.keys(obj)) {
      if (SUSPICIOUS_KEY_RE.test(key)) violation = true;
      if (allowed && !allowed.has(key)) {
        if (/cost|incident|risk|liab|operator|storfall|seveso|haftung/i.test(key)) violation = true;
        violation = true;
      }
    }
  };
  scanKeys(input, ALLOWED_MU_KEYS, 'multiUtility');
  if (input.darkFiber !== undefined) scanKeys(input.darkFiber, ALLOWED_DF_KEYS, 'darkFiber');
  if (input.converterWasteHeat !== undefined) {
    scanKeys(input.converterWasteHeat, ALLOWED_WH_KEYS, 'converterWasteHeat');
    const stations = input.converterWasteHeat?.stations;
    if (Array.isArray(stations)) stations.forEach((s) => scanKeys(s, ALLOWED_STATION_KEYS, 'station'));
  }
  if (input.h2Co2Row !== undefined) scanKeys(input.h2Co2Row, ALLOWED_ROW_KEYS, 'h2Co2Row');

  const dfRaw = (input.darkFiber && typeof input.darkFiber === 'object') ? input.darkFiber : {};
  const whRaw = (input.converterWasteHeat && typeof input.converterWasteHeat === 'object') ? input.converterWasteHeat : {};
  const rowRaw = (input.h2Co2Row && typeof input.h2Co2Row === 'object') ? input.h2Co2Row : {};
  const valOr = (v, d) => (v === null || v === undefined || (typeof v === 'number' && !Number.isFinite(v))) ? d : v;
  const numOr = (v, d, lo = -Infinity, hi = Infinity) => {
    const n = valOr(v, d);
    return typeof n === 'number' && Number.isFinite(n) ? clamp(n, lo, hi) : d;
  };
  const boolOr = (v, d) => (typeof v === 'boolean' ? v : d);

  const df = {
    enabled: boolOr(dfRaw.enabled, defaults.darkFiber.enabled),
    activeLengthKm: numOr(dfRaw.activeLengthKm, defaults.darkFiber.activeLengthKm, 0, 1e9),
    incrementalCapexPerKmMio: numOr(dfRaw.incrementalCapexPerKmMio, defaults.darkFiber.incrementalCapexPerKmMio, 0, 1e6),
    netLeasePerKmYearMio: numOr(dfRaw.netLeasePerKmYearMio, defaults.darkFiber.netLeasePerKmYearMio, 0, 1e6),
    contractedIruShare: numOr(dfRaw.contractedIruShare, defaults.darkFiber.contractedIruShare, 0, 1),
    baseHaircut: numOr(dfRaw.baseHaircut, defaults.darkFiber.baseHaircut, 0, 0.7),
    optHaircut: numOr(dfRaw.optHaircut, defaults.darkFiber.optHaircut, 0, 1)
  };
  const stationsRaw = Array.isArray(whRaw.stations) ? whRaw.stations : [];
  const stations = stationsRaw.filter((s) => s && typeof s === 'object').map((s, idx) => ({
    hubId: typeof s.hubId === 'string' && s.hubId.trim() ? s.hubId.trim() : `station_${idx}`,
    enabled: boolOr(s.enabled, true),
    converterGw: numOr(s.converterGw, defaults.converterWasteHeat.defaultConverterGw, 0, 1e4),
    localNetworkDistanceKm: s.localNetworkDistanceKm === null || s.localNetworkDistanceKm === undefined ? null : numOr(s.localNetworkDistanceKm, 0, 0, 1e6),
    offtakeContracted: boolOr(s.offtakeContracted, false),
    annualNetLeaseMio: numOr(s.annualNetLeaseMio, null, 0, 1e6),
    optHaircut: numOr(s.optHaircut, defaults.converterWasteHeat.defaultOptHaircut, 0, 1)
  }));
  const wh = {
    enabled: boolOr(whRaw.enabled, defaults.converterWasteHeat.enabled),
    stations: stations.map((s) => ({
      ...s,
      annualNetLeaseMio: s.annualNetLeaseMio === null ? roundTo(s.converterGw * defaults.converterWasteHeat.defaultLeaseMioPerGwYear, 4) : s.annualNetLeaseMio
    }))
  };
  const commodity = ['h2', 'co2', 'mixed_row'].includes(rowRaw.commodity) ? rowRaw.commodity : defaults.h2Co2Row.commodity;
  const kks = ['not_started', 'in_review', 'verified'].includes(rowRaw.kksAssessmentStatus)
    ? rowRaw.kksAssessmentStatus : defaults.h2Co2Row.kksAssessmentStatus;
  const row = {
    enabled: boolOr(rowRaw.enabled, defaults.h2Co2Row.enabled),
    reservedLengthKm: numOr(rowRaw.reservedLengthKm, defaults.h2Co2Row.reservedLengthKm, 0, 1e9),
    commodity,
    externalFidConfirmed: boolOr(rowRaw.externalFidConfirmed, defaults.h2Co2Row.externalFidConfirmed),
    annualRowLeasePerKmMio: numOr(rowRaw.annualRowLeasePerKmMio, defaults.h2Co2Row.annualRowLeasePerKmMio, 0, 1e6),
    coordinationCostOnceMio: numOr(rowRaw.coordinationCostOnceMio, defaults.h2Co2Row.coordinationCostOnceMio, 0, 1e6),
    decoupledPermitting: boolOr(rowRaw.decoupledPermitting, defaults.h2Co2Row.decoupledPermitting),
    kksAssessmentStatus: kks,
    optHaircut: numOr(rowRaw.optHaircut, defaults.h2Co2Row.optHaircut, 0, 1)
  };
  return { block: { darkFiber: df, converterWasteHeat: wh, h2Co2Row: row }, hasBlock, violation };
}

function deriveCorridorLengthKm(input, corridors) {
  if (isNum(Number(input.operatingLengthKm)) && Number(input.operatingLengthKm) > 0) return Number(input.operatingLengthKm);
  if (isNum(Number(input.corridorLengthKm)) && Number(input.corridorLengthKm) > 0) return Number(input.corridorLengthKm);
  if (corridors.length && corridors.every((c) => c.lengthKm !== null)) {
    return corridors.reduce((s, c) => s + c.lengthKm, 0);
  }
  if (corridors.some((c) => c.lengthKm !== null)) {
    return corridors.reduce((s, c) => s + (c.lengthKm === null ? FREE_BUILD_DEFAULTS.defaultCorridorLengthKm : c.lengthKm), 0);
  }
  return corridors.length * FREE_BUILD_DEFAULTS.defaultCorridorLengthKm;
}

// Shared browser/Node conversion of schema-2.2 actions to engine input.
// The verifier and the browser explorer must use this exact function so that
// a locally exported claimed_summary is always reproduced server-side.
export function buildEngineInputFromActions(actions, seed, powerGridStatus = 'pending_offline_run') {
  const hubs = new Set();
  const corridors = [];
  const anchors = {};
  const multiUtility = {
    darkFiber: { enabled: false, activeLengthKm: 0, contractedIruShare: 0 },
    converterWasteHeat: { enabled: false, stations: [] },
    h2Co2Row: { enabled: false, reservedLengthKm: 0, commodity: 'h2', externalFidConfirmed: false, decoupledPermitting: true, kksAssessmentStatus: 'not_started' }
  };
  for (const a of actions || []) {
    if (!a || typeof a !== 'object') continue;
    switch (a.type) {
      case 'build_hub': hubs.add(a.hubId); break;
      case 'build_corridor': corridors.push({ fromHubId: a.fromHubId, toHubId: a.toHubId }); break;
      case 'set_logistics_anchor':
        if (!anchors[a.hubId]) anchors[a.hubId] = [];
        if (!anchors[a.hubId].includes(a.anchor)) anchors[a.hubId].push(a.anchor);
        break;
      case 'toggle_dark_fiber':
        multiUtility.darkFiber = { enabled: a.enabled, activeLengthKm: a.activeLengthKm ?? 0, contractedIruShare: a.contractedIruShare };
        break;
      case 'set_waste_heat_station':
        multiUtility.converterWasteHeat.enabled = multiUtility.converterWasteHeat.enabled || a.enabled;
        multiUtility.converterWasteHeat.stations.push({
          hubId: a.hubId,
          enabled: a.enabled,
          localNetworkDistanceKm: a.localNetworkDistanceKm,
          offtakeContracted: a.offtakeContracted
        });
        break;
      case 'reserve_h2_row':
        multiUtility.h2Co2Row = {
          enabled: a.enabled,
          reservedLengthKm: a.reservedLengthKm,
          commodity: a.commodity,
          externalFidConfirmed: a.externalFidConfirmed ?? false,
          decoupledPermitting: a.decoupledPermitting,
          kksAssessmentStatus: a.kksAssessmentStatus ?? 'not_started'
        };
        break;
      default: break;
    }
  }
  return {
    seed,
    hubs: [...hubs].sort(),
    corridors,
    anchors,
    multiUtility,
    powerGridStatus: typeof powerGridStatus === 'string' && powerGridStatus.trim() ? powerGridStatus.trim() : 'pending_offline_run'
  };
}

export function evaluateFreeBuildPlan(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('evaluateFreeBuildPlan: Eingabeobjekt erforderlich');
  }
  const corridors = normalizeCorridors(input.corridors || input.corridorEdges || []);
  const { ids: hubIds, hubObjs } = normalizeHubs(input.hubs || input.hubIds || [], corridors);
  const anchorsMap = normalizeAnchors(input.anchors || input.logisticsAnchors || {});
  const mu = sanitizeMultiUtilityInput(input.multiUtility);
  const defaults = FREE_BUILD_DEFAULTS;
  const uc = defaults.unitCosts;
  const powerStatus = typeof input.powerGridStatus === 'string' && input.powerGridStatus.trim()
    ? input.powerGridStatus.trim()
    : 'pending_offline_run';
  const operatingLengthKm = deriveCorridorLengthKm(input, corridors);
  const corridorLengthKm = operatingLengthKm;

  // 3-anchor logistics per connected component (strictly no cross-island synergy).
  const comps = connectedComponents(hubIds, corridors);
  let totalCapexMio = 0;
  let totalBuildYearsMax = 0;
  let totalBuildCo2T = 0;
  let baseFreightRevenueMio = 0;
  let baseOpexMio = 0;
  let baseSupportPct = 50;
  let dampedComponents = 0;
  const compDetails = [];
  const componentCount = comps.length;
  for (const comp of comps) {
    const compAnchors = [];
    for (const h of comp.hubs) for (const a of (anchorsMap[h] || [])) if (!compAnchors.includes(a)) compAnchors.push(a);
    const factor = anchorFactor(compAnchors);
    const compLengthKm = comp.corridors.reduce((s, c) => s + (c.lengthKm === null ? defaults.defaultCorridorLengthKm : c.lengthKm), 0);
    const compHubIds = comp.hubs;
    const hasPort = compAnchors.includes('port');
    const hasCore = compHubIds.some((id) => isCoreHub(id, hubObjs.get(id)));
    const islandDamped = !(hasPort || hasCore);
    if (islandDamped) dampedComponents += 1;
    const islandFactor = islandDamped ? defaults.islandDampingFactor : 1;
    const rawCapex = compHubIds.length * uc.hubCapexMio + compLengthKm * uc.corridorCapexMioPerKm;
    const capex = rawCapex * factor.capex;
    const buildYears = Math.max(0, compHubIds.length * uc.hubBuildYears, (compLengthKm / 100) * uc.corridorBuildYearsPer100Km) * factor.buildTime;
    const buildCo2 = (compHubIds.length * uc.hubBuildCo2T + compLengthKm * uc.corridorBuildCo2TPerKm) * factor.buildCo2;
    const rawRevenue = compHubIds.length * uc.hubRevenueMioPerYear + compLengthKm * uc.corridorRevenueMioPerYearPerKm;
    const revenue = rawRevenue * islandFactor;
    const opex = compHubIds.length * uc.hubOpexMioPerYear + compLengthKm * uc.corridorOpexMioPerYearPerKm;
    totalCapexMio += capex;
    totalBuildYearsMax = Math.max(totalBuildYearsMax, buildYears);
    totalBuildCo2T += buildCo2;
    baseFreightRevenueMio += revenue;
    baseOpexMio += opex;
    baseSupportPct = clamp(baseSupportPct + factor.supportDeltaPct, 0, 100);
    compDetails.push({
      hubs: comp.hubIds || comp.hubs,
      hubCount: compHubIds.length,
      corridorCount: comp.corridors.length,
      lengthKm: roundTo(compLengthKm, 3),
      anchors: compAnchors.sort(),
      anchorCombination: factor.key,
      factors: { capex: factor.capex, buildTime: factor.buildTime, buildCo2: factor.buildCo2, supportDeltaPct: factor.supportDeltaPct },
      islandDamped,
      islandDampingFactor: islandFactor,
      capexMio: roundTo(capex, 4),
      buildYears: roundTo(buildYears, 3),
      buildCo2T: roundTo(buildCo2, 3),
      freightRevenueMio: roundTo(revenue, 4)
    });
  }
  const bridgeCostMioQ = componentCount > 0 ? roundTo((componentCount - 1) * defaults.bridgeCostMioPerQuarter, 4) : 0;
  const bridgeCostMioPerYear = roundTo(bridgeCostMioQ * 4, 4);
  const coreCfadsMioPerYear = baseFreightRevenueMio - baseOpexMio - bridgeCostMioPerYear;
  const debtServiceMioPerYear = Math.max(1, totalCapexMio * uc.annualDebtServiceRate);
  const coreEnpvMioEur = roundTo(coreCfadsMioPerYear * defaults.coreEnpvFactor - totalCapexMio, 4);

  // Multi-utility options.
  const df = mu.block.darkFiber;
  const wh = mu.block.converterWasteHeat;
  const row = mu.block.h2Co2Row;
  const flags = [];
  const pushFlag = (f) => { if (!flags.includes(f)) flags.push(f); };

  // Dark Fiber
  const darkFiberLengthCapped = Math.min(df.activeLengthKm, operatingLengthKm);
  const darkFiberLengthCappedFlag = df.enabled && df.activeLengthKm > operatingLengthKm + 1e-9;
  if (darkFiberLengthCappedFlag) pushFlag('dark_fiber_length_capped');
  const dfBaseEligible = df.enabled && darkFiberLengthCapped > 0 && df.contractedIruShare > 0
    ? darkFiberLengthCapped * df.netLeasePerKmYearMio * df.contractedIruShare * df.baseHaircut : 0;
  const dfOptEligible = df.enabled && darkFiberLengthCapped > 0
    ? darkFiberLengthCapped * df.netLeasePerKmYearMio * df.optHaircut : 0;
  const dfStatus = !df.enabled || darkFiberLengthCapped <= 0
    ? 'disabled'
    : (df.contractedIruShare > 0 ? 'contracted' : 'option_pending_partner');

  // Converter waste heat (local, max 30 km, never in CFADS_base)
  let whBaseEligible = 0;
  let whOptEligible = 0;
  let whAnyEnabled = false;
  let whAnyOverDistance = false;
  let whAnyEligible = false;
  let whAnyPendingPartner = false;
  let whRecoveredMwh = 0;
  for (const st of wh.stations) {
    if (!st.enabled) continue;
    whAnyEnabled = true;
    const dist = st.localNetworkDistanceKm;
    const validDist = isNum(dist) && dist >= 0;
    if (!validDist || dist > defaults.multiUtility.converterWasteHeat.maxDistanceKm) {
      whAnyOverDistance = true;
      if (dist > defaults.multiUtility.converterWasteHeat.maxDistanceKm) pushFlag('waste_heat_distance_over_30km');
      continue;
    }
    if (!st.offtakeContracted) {
      whAnyPendingPartner = true;
      continue;
    }
    whAnyEligible = true;
    whOptEligible += st.annualNetLeaseMio * st.optHaircut;
    whRecoveredMwh += st.converterGw * defaults.multiUtility.converterWasteHeat.wasteHeatMwPerGw * 8760;
  }
  const whEnabled = wh.enabled;
  if (!whEnabled) {
    whAnyEnabled = false;
    whAnyOverDistance = false;
    whAnyEligible = false;
    whAnyPendingPartner = false;
    whOptEligible = 0;
    whRecoveredMwh = 0;
  }
  // If master switch disabled, ignore station-level flags.
  if (!whEnabled) {
    const idx = flags.indexOf('waste_heat_distance_over_30km');
    if (idx >= 0) flags.splice(idx, 1);
  }
  const whStatus = !whEnabled || !whAnyEnabled
    ? 'disabled'
    : (whAnyEligible ? 'contracted'
      : (whAnyOverDistance && !whAnyPendingPartner ? 'excluded_by_distance' : 'option_pending_partner'));
  const whHaircutAppliedBase = 0;
  const whHaircutAppliedOpt = whEnabled
    ? (wh.stations.length ? wh.stations[0].optHaircut : defaults.multiUtility.converterWasteHeat.defaultOptHaircut) : 0;

  // H2/CO2 underground right-of-way (never in CFADS_base; only after external FID)
  const rowLengthCapped = Math.min(row.reservedLengthKm, corridorLengthKm);
  const rowLengthCappedFlag = row.enabled && row.reservedLengthKm > corridorLengthKm + 1e-9;
  if (rowLengthCappedFlag) pushFlag('h2_row_length_capped');
  const rowGrossLease = rowLengthCapped * row.annualRowLeasePerKmMio;
  const rowCoordinationAnnual = row.coordinationCostOnceMio / defaults.horizonYears;
  const rowOptEligible = row.enabled && row.externalFidConfirmed && rowLengthCapped > 0
    ? Math.max(0, rowGrossLease * row.optHaircut - rowCoordinationAnnual) : 0;
  const rowBaseEligible = 0;
  const rowStatus = !row.enabled || rowLengthCapped <= 0
    ? 'disabled'
    : (row.externalFidConfirmed ? 'contracted' : 'option_pending_fid');
  if (row.enabled && !row.decoupledPermitting) pushFlag('h2_row_coupled_to_core_permitting');
  if (row.enabled && row.kksAssessmentStatus !== 'verified') pushFlag('h2_row_kks_pending_before_fid');

  // Ordered deterministic flags (canonical order)
  const flagOrder = [
    'waste_heat_distance_over_30km',
    'h2_row_kks_pending_before_fid',
    'h2_row_coupled_to_core_permitting',
    'dark_fiber_length_capped',
    'h2_row_length_capped'
  ];
  const blockingFlags = flagOrder.filter((f) => flags.includes(f));

  const cfadsBaseDeltaMioPerYear = roundTo(dfBaseEligible, 6);
  const cfadsOptDeltaMioPerYear = roundTo(dfOptEligible + whOptEligible + rowOptEligible, 6);
  const cfadsBaseMioPerYear = coreCfadsMioPerYear + cfadsBaseDeltaMioPerYear;
  const cfadsOptMioPerYear = coreCfadsMioPerYear + cfadsOptDeltaMioPerYear;
  const dscrBase = roundTo(clamp(cfadsBaseMioPerYear / debtServiceMioPerYear, 0, 100), 4);
  const dscrOpt = roundTo(clamp(cfadsOptMioPerYear / debtServiceMioPerYear, 0, 100), 4);
  const baseDscrExcludesWasteHeatAndRow = whBaseEligible === 0 && rowBaseEligible === 0;
  const spvIsolationStatus = mu.violation ? 'violation' : 'isolated';

  // System impact / regional pull / execution readiness (four separated axes; no combined score).
  const corridorCount = corridors.length;
  const dampedShare = corridorCount > 0 ? clamp(1 - dampedComponents / Math.max(1, componentCount), 0, 1) : 0;
  const trucksShiftedPerDay = roundTo(clamp((corridorCount * 1500 + hubIds.length * 300) * (0.5 + 0.5 * dampedShare), 0, 500000), 2);
  const hvdcTransitGw = roundTo(corridorCount * 2.0, 3);
  const co2SavedTPerYear = roundTo(trucksShiftedPerDay * 0.9 * 365 * 0.00072, 3);
  // Regional pull classification per connected component (disjoint, sums to hub count):
  // - connected: component has a core hub or a port anchor;
  // - catchup: component has a rail-freight or concrete-plant anchor, but no core/port;
  // - drain: unanchored component (island-damped) that neither connects nor anchors.
  let connectedHubCount = 0;
  let catchupHubCount = 0;
  let drainHubCount = 0;
  for (const comp of comps) {
    const compAnchors = [];
    for (const h of comp.hubs) for (const a of (anchorsMap[h] || [])) if (!compAnchors.includes(a)) compAnchors.push(a);
    const hasBackboneAnchor = compAnchors.includes('port') || comp.hubs.some((h) => isCoreHub(h, hubObjs.get(h)));
    const hasRegionalAnchor = compAnchors.includes('rail_freight') || compAnchors.includes('concrete_plant');
    if (hasBackboneAnchor) connectedHubCount += comp.hubs.length;
    else if (hasRegionalAnchor) catchupHubCount += comp.hubs.length;
    else drainHubCount += comp.hubs.length;
  }

  let acceptanceDarkFiber = 0;
  if (df.enabled && darkFiberLengthCapped > 0) acceptanceDarkFiber = 1.0;
  let acceptanceWasteHeat = 0;
  if (whEnabled) {
    const activeStations = wh.stations.filter((s) => s.enabled && isNum(s.localNetworkDistanceKm) && s.localNetworkDistanceKm <= defaults.multiUtility.converterWasteHeat.maxDistanceKm);
    acceptanceWasteHeat = Math.min(6, activeStations.length * 2.0);
  }
  let acceptanceRow = 0;
  if (row.enabled && rowLengthCapped > 0) {
    if (!row.decoupledPermitting) acceptanceRow = -1.5;
    else if (row.commodity === 'co2') acceptanceRow = -1.5;
    else if (row.commodity === 'mixed_row') acceptanceRow = -0.75;
    else acceptanceRow = -0.25;
  }
  const acceptanceNet = roundTo(acceptanceDarkFiber + acceptanceWasteHeat + acceptanceRow, 2);

  let riskRank = 0; // 0 low, 1 moderate, 2 elevated
  if (whEnabled && wh.stations.some((s) => s.enabled)) riskRank = Math.max(riskRank, 1);
  if (df.enabled && df.activeLengthKm > 0) riskRank = Math.max(riskRank, 0);
  if (row.enabled) riskRank = Math.max(riskRank, row.decoupledPermitting ? 1 : 2);
  if (row.enabled && !row.decoupledPermitting) riskRank = 2;
  const permittingRiskLevel = riskRank >= 2 ? 'elevated' : (riskRank === 1 ? 'moderate' : 'low');
  const decoupledFromCoreBuild = !(row.enabled && !row.decoupledPermitting);

  const carryRate = defaults.planningStress.capexCarryRatePerYear;
  const planningAndInterfaceSensitivity = {
    assumption: 'Kapitalbindung waehrend Planungsverzug als [Modellannahme], getrennt von DSCR/NKI',
    capexCarryRatePerYear: carryRate,
    includedInDscr: false,
    includedInEnpv: false,
    scenarios: [0, ...defaults.planningStress.delayMonths].map((months) => ({
      delayMonths: months,
      capexCarryCostMioEur: roundTo(totalCapexMio * carryRate * (months / 12), 4),
      dscrBaseUnchanged: true,
      dscrOptUnchanged: true
    }))
  };

  const cockpitSummary = [
    {
      optionKey: 'darkFiber',
      active: df.enabled && darkFiberLengthCapped > 0,
      headline: 'Glasfaser im Fahrweg',
      effectNote: 'Verlässliche Zusatzpacht für Datenleitungen, kaum zusätzlicher Bauaufwand.',
      riskNote: 'Geringes Zusatzrisiko; ohne langfristigen Vertrag nicht in die Grundfinanzierung eingerechnet.'
    },
    {
      optionKey: 'converterWasteHeat',
      active: whEnabled && whAnyEnabled,
      headline: 'Abwärme der Stromstation lokal nutzen',
      effectNote: 'Heizt angrenzende Gewerbe oder Wohngebiete und stärkt den Rückhalt vor Ort (nicht in die Grundfinanzierung eingerechnet).',
      riskNote: 'Nur bis etwa 30 km Entfernung sinnvoll; braucht Abnehmer in der Nähe.'
    },
    {
      optionKey: 'h2Co2Row',
      active: row.enabled,
      headline: 'Freigehaltene Leitungstrasse im Untergrund',
      effectNote: 'Mögliche spätere Pacht durch Gas- oder CO₂-Netzbetreiber – höherer Prüfaufwand, aber erst dann aktiviert, wenn ein externer Betreiber tatsächlich baut.',
      riskNote: 'Nicht auf dem Fahrweg; getrennte Prüfung und erst nach externer Zusage zahlungswirksam.'
    }
  ];

  const coreEnpvFormula = {
    factorYears: defaults.coreEnpvFactor,
    basis: 'coreCfadsMioPerYear * factorYears - capexMioEur [Modellannahme]',
    note: 'Vereinfachter Screening-Barwert der Kernachse; kein vollständiger 60-/24-Jahres-DCF.'
  };

  const byOption = {
    darkFiber: {
      eligibleInBaseMioY: roundTo(dfBaseEligible, 6),
      eligibleInOptMioY: roundTo(dfOptEligible, 6),
      haircutAppliedBase: df.enabled ? df.baseHaircut : 0,
      haircutAppliedOpt: df.enabled ? df.optHaircut : 0,
      statusTag: dfStatus
    },
    converterWasteHeat: {
      eligibleInBaseMioY: roundTo(whBaseEligible, 6),
      eligibleInOptMioY: roundTo(whOptEligible, 6),
      haircutAppliedBase: whHaircutAppliedBase,
      haircutAppliedOpt: whHaircutAppliedOpt,
      statusTag: whStatus
    },
    h2Co2Row: {
      eligibleInBaseMioY: rowBaseEligible,
      eligibleInOptMioY: roundTo(rowOptEligible, 6),
      haircutAppliedBase: 0,
      haircutAppliedOpt: row.enabled && row.externalFidConfirmed ? row.optHaircut : 0,
      statusTag: rowStatus
    }
  };

  const multiUtilityInvariants = {
    coreEnpvUnchanged: true,
    noDoubleCountedHubPull: true,
    baseDscrExcludesWasteHeatAndRow,
    modelAssumptionsTagged: true,
    spvIsolationStatus
  };

  const axes = {
    bankability: {
      coreCfadsMioPerYear: roundTo(coreCfadsMioPerYear, 4),
      cfadsBaseMioPerYear: roundTo(cfadsBaseMioPerYear, 4),
      cfadsOptMioPerYear: roundTo(cfadsOptMioPerYear, 4),
      debtServiceMioPerYear: roundTo(debtServiceMioPerYear, 4),
      dscrBase,
      dscrOpt,
      capexMioEur: roundTo(totalCapexMio, 3),
      coreEnpvMioEur,
      coreEnpvFormula,
      bridgeCostMioQ,
      bridgeCostMioPerYear,
      componentCount,
      islandDampedComponents: dampedComponents,
      multiUtility: {
        debtSizingBasis: 'base_only',
        cfadsBaseDeltaMioPerYear,
        cfadsOptDeltaMioPerYear,
        dscrBase,
        dscrOpt,
        spvIsolationStatus,
        byOption,
        powerProvenanceRef: powerStatus,
        assumptionsVersion: defaults.version,
        modelAssumptionsTagged: true
      }
    },
    systemImpact: {
      trucksShiftedPerDay,
      hvdcTransitGw,
      co2SavedTPerYear,
      multiUtilityMemo: {
        includedInCoreFreightAndPower: false,
        h2Co2BalanceIncluded: false,
        wasteHeatRecoveredMwhPerYear: roundTo(whRecoveredMwh, 2)
      }
    },
    regionalPull: {
      connectedHubCount,
      catchupHubCount,
      drainHubCount,
      hubCount: hubIds.length,
      corridorCount,
      multiUtilityMemo: { additionalHubPullIncluded: false }
    },
    executionReadiness: {
      supportPctBase: roundTo(baseSupportPct, 2),
      supportPctNet: roundTo(clamp(baseSupportPct + acceptanceNet, 0, 100), 2),
      buildYearsMax: roundTo(totalBuildYearsMax, 3),
      buildCo2T: roundTo(totalBuildCo2T, 3),
      logistics: {
        componentCount,
        components: compDetails,
        bridgeCostMioQ,
        islandDampingFactor: defaults.islandDampingFactor
      },
      multiUtility: {
        acceptanceDeltaPct: {
          darkFiber: acceptanceDarkFiber,
          converterWasteHeat: acceptanceWasteHeat,
          h2Co2Row: acceptanceRow,
          net: acceptanceNet
        },
        permittingRiskLevel,
        decoupledFromCoreBuild,
        blockingFlags,
        planningAndInterfaceSensitivity
      }
    }
  };

  return {
    engineVersion: FREE_BUILD_ENGINE_VERSION,
    modelAssumptionsTagged: true,
    axes,
    multiUtilityInvariants,
    cockpitSummary
  };
}

export default evaluateFreeBuildPlan;
