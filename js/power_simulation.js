/* ==========================================================================
   TSB Europa-Backbone – Stromverbund- & Sektorkopplungs-Simulation (UMD)
   AUTOGENERIERT aus js/power_core.mjs – nicht manuell editieren.
   Generator: node scripts/build_power_umd.mjs
   SHA-256(js/power_core.mjs): c6cdf4d2531b2675a199e5d554d43877125c67b2af75e7ef6466cd702b3cf1ee

   Browser-/Kompatibilitätsschicht für map.html und js/app.js.
   Der reine M2/Welle-2-Kern (PTDF/B_red, LODF, N-1, cbet/cbpf-Fallback,
   vier Kontrafaktuale, Kosten-Ledger, Kopplungsrente) liegt in
   js/power_core.mjs; diese Datei wird deterministisch daraus erzeugt und
   stellt die bestehende UMD-/CJS-API (run, solveDcPower, PRESETS, ...) bereit.
   ========================================================================== */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TSBPowerSimulation = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

/* ==========================================================================
   TSB Europa-Backbone – M2 Stromverbund-Kern (reines ESM, ohne DOM-Zugriff)
   Deterministischer DC-Leistungsfluss über reduzierte Suszeptanz-/Laplace-
   Matrix B_red (Slack-Bus), PTDF, N-1-LODF / B_red-Neuaufbau, Kirchhoff-
   Bilanz (KCL), Konverter-/Curtailment-Bilanz, cbet/cbpf-Fallback-Vertrag
   sowie vier Kontrafaktuale mit exakter Kopplungsrente.

   Alle Netzparameter sind [Modellannahme] (src_18, src_20, src_21, src_22).
   Die Funktion ist deterministisch, DOM-frei und locale-unabhängig.
   ========================================================================== */

const VERSION = '2.0.0';
const PRESETS = ['live', 'wind_north', 'solar_south', 'dunkelflaute', 'fallback'];

const DEFAULT_OPTIONS = Object.freeze({
  redispatchCostEurPerMwh: 120.0,
  redispatchHoursPerYear: 1200.0,
  tractionKwhPerKm: 3.3,
  craneKwhPerTeu: 1.8,
  mcsShareOfServedTrucks: 0.12,
  mcsKwhPerTruck: 180.0,
  batteryUsableDod: 0.85,
  batteryBufferHours: 4.0,
  pvMwpPerKm: 1.0,
  converterInterfaceReactancePu: 0.02,
  vollEurPerMwh: 3000.0,
  eensHours: 8760.0,
  sharedCorridorSavingMioPerKmYear: 0.01
});

function num(value, fallback) {
  if (value === null || value === undefined || value === '') return fallback !== undefined ? fallback : 0;
  const n = Number(value);
  return Number.isFinite(n) ? n : (fallback !== undefined ? fallback : 0);
}

function finiteOr(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : (fallback !== undefined ? fallback : 0);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function round(value, digits) {
  const f = Math.pow(10, digits === undefined || digits === null ? 0 : digits);
  const r = Math.round((Number(value) + Number.EPSILON) * f) / f;
  return Number.isFinite(r) ? r : 0;
}

function round6(value) {
  return round(finiteOr(value, 0), 6);
}

function mean(values) {
  if (!values || !values.length) return 0;
  let sum = 0;
  for (let i = 0; i < values.length; i++) sum += num(values[i], 0);
  return sum / values.length;
}

function powerLoadColor(loadPct) {
  if (loadPct > 100.05) return '#ff2d95';
  if (loadPct >= 85) return '#f59e0b';
  if (loadPct >= 60) return '#eab308';
  return '#10b981';
}

function envNumber(name) {
  if (typeof process !== 'undefined' && process && process.env) {
    const raw = process.env[name];
    if (raw !== undefined && raw !== null && raw !== '') {
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return null;
}

function resolveDiscountRate(options, costModel, regime) {
  const opt = options || {};
  if (opt.discountRate !== undefined && opt.discountRate !== null && opt.discountRate !== '') return finiteOr(opt.discountRate, 0.018);
  if (opt.discount_rate !== undefined && opt.discount_rate !== null && opt.discount_rate !== '') return finiteOr(opt.discount_rate, 0.018);
  if (regime && typeof regime === 'object') {
    if (regime.discountRate !== undefined) return finiteOr(regime.discountRate, 0.018);
    if (regime.discount_rate !== undefined) return finiteOr(regime.discount_rate, 0.018);
  }
  const env = envNumber('COUPLING_DISCOUNT_RATE');
  if (env !== null) return env;
  const fromAssumption = num(costModel && costModel.assumptions && costModel.assumptions.discount_rate && costModel.assumptions.discount_rate.value, NaN);
  if (Number.isFinite(fromAssumption) && fromAssumption > 0) return fromAssumption;
  const fromCalc = num(costModel && costModel.calculator && costModel.calculator.discount_rate, NaN);
  if (Number.isFinite(fromCalc) && fromCalc > 0) return fromCalc;
  return 0.018;
}

/* --------------------------------------------------------------------------
   Lineares Gleichungssystem / Matrixinvertierung (Gauß-Jordan, pivotiert)
   -------------------------------------------------------------------------- */
function solveLinearSystem(matrix, rhs) {
  const n = rhs.length;
  if (!n) return [];
  const a = matrix.map((row, i) => row.slice().concat([rhs[i]]));
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r;
    }
    if (Math.abs(a[pivot][col]) < 1e-14) continue;
    if (pivot !== col) { const tmp = a[pivot]; a[pivot] = a[col]; a[col] = tmp; }
    const piv = a[col][col];
    for (let k = col; k <= n; k++) a[col][k] /= piv;
    for (let r2 = 0; r2 < n; r2++) {
      if (r2 === col) continue;
      const factor = a[r2][col];
      if (Math.abs(factor) < 1e-18) continue;
      for (let k2 = col; k2 <= n; k2++) a[r2][k2] -= factor * a[col][k2];
    }
  }
  const x = [];
  for (let i = 0; i < n; i++) x.push(Number.isFinite(a[i][n]) ? a[i][n] : 0);
  return x;
}

function invertMatrix(matrix) {
  const n = matrix.length;
  if (!n) return [];
  const a = matrix.map((row, i) => row.slice().concat(Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))));
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r;
    }
    if (Math.abs(a[pivot][col]) < 1e-12) return null;
    if (pivot !== col) { const tmp = a[pivot]; a[pivot] = a[col]; a[col] = tmp; }
    const piv = a[col][col];
    for (let k = 0; k < 2 * n; k++) a[col][k] /= piv;
    for (let r2 = 0; r2 < n; r2++) {
      if (r2 === col) continue;
      const factor = a[r2][col];
      if (Math.abs(factor) < 1e-18) continue;
      for (let k2 = 0; k2 < 2 * n; k2++) a[r2][k2] -= factor * a[col][k2];
    }
  }
  const inv = [];
  for (let i = 0; i < n; i++) {
    const row = [];
    for (let j = 0; j < n; j++) {
      const v = a[i][n + j];
      row.push(Number.isFinite(v) ? v : 0);
    }
    inv.push(row);
  }
  return inv;
}

/* --------------------------------------------------------------------------
   Normalisierung der Netzdaten (flexibel für Fixtures und data/power_grid)
   -------------------------------------------------------------------------- */
function normalizeNodeIds(grid) {
  const out = [];
  const seen = new Set();
  const add = (id) => {
    if (id === null || id === undefined || id === '') return;
    const s = String(id);
    if (!seen.has(s)) { seen.add(s); out.push(s); }
  };
  const source = grid && (grid.zones || grid.nodes);
  if (Array.isArray(source)) {
    source.forEach((z) => add(typeof z === 'object' && z ? (z.id || z.name || z.zone) : z));
  } else if (source && typeof source === 'object') {
    Object.keys(source).forEach((k) => add(k));
  }
  const edges = grid ? (grid.ac_edges || grid.edges || []) : [];
  if (Array.isArray(edges)) {
    edges.forEach((e) => { if (e) { add(e.from || e.source || e.u || e.start); add(e.to || e.target || e.v || e.end); } });
  } else if (edges && typeof edges === 'object') {
    Object.keys(edges).forEach((k) => { const e = edges[k] || {}; add(e.from || e.source || e.u || e.start); add(e.to || e.target || e.v || e.end); });
  }
  if (grid && grid.live_model && grid.live_model.rest_zone_base_gw) {
    Object.keys(grid.live_model.rest_zone_base_gw).forEach((k) => add(k));
  }
  if (grid && Array.isArray(grid.converters)) {
    grid.converters.forEach((c) => { if (c && c.zone) add(c.zone); });
  }
  return out.length ? out : ['N1', 'N2'];
}

function normalizeEdgeList(raw) {
  if (!raw) return [];
  let list = [];
  if (Array.isArray(raw)) list = raw.slice();
  else if (typeof raw === 'object') list = Object.keys(raw).map((k) => Object.assign({ id: k }, raw[k] || {}));
  return list.map((e, idx) => {
    if (!e || typeof e !== 'object') return null;
    const from = e.from !== undefined ? e.from : (e.source !== undefined ? e.source : (e.u !== undefined ? e.u : e.start));
    const to = e.to !== undefined ? e.to : (e.target !== undefined ? e.target : (e.v !== undefined ? e.v : e.end));
    if (from === undefined || to === undefined) return null;
    const cap = num(e.capacity_gw, num(e.capacity, num(e.cap_gw, num(e.limit_gw, num(e.rating_gw, 1)))));
    let reactance;
    let b;
    if (e.susceptance !== undefined || e.b !== undefined) {
      b = Math.abs(num(e.susceptance !== undefined ? e.susceptance : e.b, 1));
      if (b < 1e-9) b = 1;
      reactance = 1 / b;
    } else if (e.x !== undefined || e.x_pu !== undefined) {
      const x = Math.abs(num(e.x !== undefined ? e.x : e.x_pu, 0.1));
      reactance = x < 1e-6 ? 0.1 : x;
      b = 1 / reactance;
    } else {
      const xpu = Math.abs(num(e.reactance_pu, num(e.reactance, 0.1)));
      const xBase = xpu < 1e-6 ? 0.1 : xpu;
      // Kapazitätsgewichtete Suszeptanz wie im Planungsmodell (b = F_max / x_pu)
      reactance = xBase / Math.max(0.1, cap);
      b = 1 / reactance;
    }
    return Object.assign({}, e, {
      id: String(e.id !== undefined ? e.id : ('edge_' + idx)),
      from: String(from),
      to: String(to),
      capacity: cap,
      reactance,
      b
    });
  }).filter(Boolean);
}

/* --------------------------------------------------------------------------
   Snapshot-Normalisierung: altes Schema (wind_gw/...) + neues cbet/cbpf-Schema
   -------------------------------------------------------------------------- */
function normalizeSnapshot(snapshotInput, grid, preset, forceFallback) {
  let ps = null;
  if (snapshotInput && typeof snapshotInput === 'object') {
    if (snapshotInput.power_snapshot && typeof snapshotInput.power_snapshot === 'object') ps = snapshotInput.power_snapshot;
    else ps = snapshotInput;
  }
  const rawStatus = ps && ps.status ? String(ps.status).toLowerCase() : null;
  const reasons = [];
  if (!ps) reasons.push('snapshot_missing');
  if (forceFallback) reasons.push('preset_fallback');
  const errorTexts = [];
  const collectErrors = (value) => {
    if (!value) return;
    if (Array.isArray(value)) { value.forEach((x) => errorTexts.push(String(x))); return; }
    if (typeof value === 'object') {
      if (Array.isArray(value.errors)) value.errors.forEach((x) => errorTexts.push(String(x)));
      if (value.status && String(value.status).toLowerCase() === 'fallback') errorTexts.push('fallback');
      if (value.fallback_reason) errorTexts.push(String(value.fallback_reason));
      return;
    }
    errorTexts.push(String(value));
  };
  if (ps) {
    collectErrors(ps.errors);
    collectErrors(ps.fallback_reason);
    collectErrors(ps.cbet);
    if (Array.isArray(ps.cbet_errors)) collectErrors(ps.cbet_errors);
    if (rawStatus === 'fallback') reasons.push(ps.fallback_reason || 'snapshot_status_fallback');
  }
  const joinedErrors = errorTexts.join(' | ').toLowerCase();
  if (/503|service unavailable|timeout|timed out|schema|unit.?swap|vertauscht|fallback/.test(joinedErrors) && !forceFallback) {
    reasons.push(errorTexts.find((t) => /503|timeout|timed out|schema|unit.?swap|vertauscht|fallback/i.test(t)) || 'snapshot_fallback_error');
  }

  const units = (ps && ps.units && typeof ps.units === 'object') ? ps.units : {};
  const unitValues = Object.keys(units).map((k) => String(units[k] || '').toLowerCase());
  if (units.generation && !/mw/.test(String(units.generation).toLowerCase())) reasons.push('unit_swap_generation');
  if (units.exchange_cbet && /mw/.test(String(units.exchange_cbet).toLowerCase())) reasons.push('unit_swap_exchange_cbet');
  if (units.physical_flow_cbpf && /mw/.test(String(units.physical_flow_cbpf).toLowerCase())) reasons.push('unit_swap_cbpf');
  if (unitValues.some((u) => /swap|vertauscht/.test(u))) reasons.push('unit_swap');

  const signConvention = (ps && (ps.sign_convention || (ps.units && ps.units.sign_convention))) || 'import_positive_export_negative';
  const rawCountries = (ps && ps.countries && typeof ps.countries === 'object') ? ps.countries : {};
  const lm = (grid && grid.live_model) || {};
  const fallbackCountries = lm.fallback_countries || {};
  const countryCodes = new Set();
  Object.keys(rawCountries).forEach((k) => countryCodes.add(k.toLowerCase()));
  Object.keys(fallbackCountries).forEach((k) => countryCodes.add(k.toLowerCase()));
  if (ps && ps.wind_gw && typeof ps.wind_gw === 'object') Object.keys(ps.wind_gw).forEach((k) => countryCodes.add(k.toLowerCase()));
  if (ps && ps.wind_mw && typeof ps.wind_mw === 'object') Object.keys(ps.wind_mw).forEach((k) => countryCodes.add(k.toLowerCase()));
  if (!countryCodes.size && ps) ['de', 'cz', 'pl', 'fr', 'nl', 'at', 'ch'].forEach((c) => countryCodes.add(c));

  const countries = {};
  let anyValidCountry = false;
  for (const code of countryCodes) {
    const rawUpper = rawCountries[code.toUpperCase()];
    const raw = rawCountries[code] || rawUpper || {};
    const fallback = fallbackCountries[code] || { wind_gw: 0, solar_gw: 0, net_export_gw: 0 };
    const rawWindGw = raw.wind_gw !== undefined ? raw.wind_gw
      : (raw.wind_mw !== undefined ? num(raw.wind_mw, 0) / 1000
        : (ps && ps.wind_gw && ps.wind_gw[code] !== undefined ? ps.wind_gw[code]
          : (ps && ps.wind_mw && ps.wind_mw[code] !== undefined ? num(ps.wind_mw[code], 0) / 1000 : undefined)));
    const rawSolarGw = raw.solar_gw !== undefined ? raw.solar_gw
      : (raw.solar_mw !== undefined ? num(raw.solar_mw, 0) / 1000
        : (ps && ps.solar_gw && ps.solar_gw[code] !== undefined ? ps.solar_gw[code]
          : (ps && ps.solar_mw && ps.solar_mw[code] !== undefined ? num(ps.solar_mw[code], 0) / 1000 : undefined)));
    const windGw = Number.isFinite(Number(rawWindGw)) ? Number(rawWindGw) : num(fallback.wind_gw, 0);
    const solarGw = Number.isFinite(Number(rawSolarGw)) ? Number(rawSolarGw) : num(fallback.solar_gw, 0);

    let cbetImportPositive = raw.cbet_net_gw !== undefined ? num(raw.cbet_net_gw, null)
      : (ps && ps.cbet_net_gw && typeof ps.cbet_net_gw === 'object' && ps.cbet_net_gw[code] !== undefined ? num(ps.cbet_net_gw[code], null) : null);
    let cbpfImportPositive = raw.cbpf_net_gw !== undefined ? num(raw.cbpf_net_gw, null)
      : (ps && ps.cbpf_net_gw && typeof ps.cbpf_net_gw === 'object' && ps.cbpf_net_gw[code] !== undefined ? num(ps.cbpf_net_gw[code], null) : null);
    if (cbetImportPositive !== null && !Number.isFinite(cbetImportPositive)) cbetImportPositive = null;
    if (cbpfImportPositive !== null && !Number.isFinite(cbpfImportPositive)) cbpfImportPositive = null;

    // Internes Vorzeichen: Export positiv (wie bestehendes live_model und App-UI)
    let netExportInternal = null;
    if (raw.net_export_gw !== undefined && Number.isFinite(Number(raw.net_export_gw))) {
      netExportInternal = Number(raw.net_export_gw);
      // Neues Schema mit ausdrücklicher Import-positiv-Konvention: net_export_gw kann dort
      // ebenfalls Import-positiv sein, wenn cbet/cbpf-Felder vorhanden sind und kein Altfeld.
      if (isImportPositive(signConvention) && (raw.cbet_net_gw !== undefined || raw.cbpf_net_gw !== undefined)) {
        netExportInternal = -netExportInternal;
      }
    } else if (ps && ps.net_export_gw && ps.net_export_gw[code] !== undefined && Number.isFinite(Number(ps.net_export_gw[code]))) {
      netExportInternal = Number(ps.net_export_gw[code]);
      if (isImportPositive(signConvention) && (cbetImportPositive !== null || cbpfImportPositive !== null)) netExportInternal = -netExportInternal;
    } else {
      const ref = cbpfImportPositive !== null ? cbpfImportPositive : cbetImportPositive;
      if (ref !== null) {
        netExportInternal = isImportPositive(signConvention) ? -ref : ref;
      } else if (raw.status !== undefined || fallback.net_export_gw !== undefined) {
        netExportInternal = num(fallback.net_export_gw, 0);
      } else {
        netExportInternal = 0;
      }
    }

    const windMwRaw = raw.wind_mw !== undefined ? num(raw.wind_mw, null) : null;
    const solarMwRaw = raw.solar_mw !== undefined ? num(raw.solar_mw, null) : null;
    if (windMwRaw !== null && windMwRaw > 200000) reasons.push('schema_mismatch_wind_mw');
    if (solarMwRaw !== null && solarMwRaw > 200000) reasons.push('schema_mismatch_solar_mw');
    if (rawWindGw !== undefined && Number.isFinite(Number(rawWindGw)) && Math.abs(Number(rawWindGw)) > 200) reasons.push('schema_mismatch_wind_gw');
    if (rawSolarGw !== undefined && Number.isFinite(Number(rawSolarGw)) && Math.abs(Number(rawSolarGw)) > 200) reasons.push('schema_mismatch_solar_gw');

    const hasAnyValue = rawWindGw !== undefined || rawSolarGw !== undefined || raw.cbpf_net_gw !== undefined || raw.cbet_net_gw !== undefined || raw.net_export_gw !== undefined || raw.wind_mw !== undefined || raw.solar_mw !== undefined;
    if (hasAnyValue) anyValidCountry = true;

    countries[code] = {
      code: raw.code || code.toUpperCase(),
      name: raw.name || code.toUpperCase(),
      wind_gw: round(windGw, 4),
      solar_gw: round(solarGw, 4),
      wind_mw: round(windGw * 1000, 3),
      solar_mw: round(solarGw * 1000, 3),
      net_export_gw: round(netExportInternal, 4),
      net_export_source: raw.net_export_source || null,
      cbet_net_gw: cbetImportPositive !== null ? round(cbetImportPositive, 4) : (raw.cbet_net_gw !== undefined ? round(num(raw.cbet_net_gw, 0), 4) : null),
      cbpf_net_gw: cbpfImportPositive !== null ? round(cbpfImportPositive, 4) : (raw.cbpf_net_gw !== undefined ? round(num(raw.cbpf_net_gw, 0), 4) : null),
      neighbors_cbpf_gw: raw.neighbors_cbpf_gw || {},
      status: raw.status || rawStatus || 'fallback',
      errors: Array.isArray(raw.errors) ? raw.errors.slice() : []
    };
  }
  if (ps && !anyValidCountry && Object.keys(countries).length === 0) reasons.push('missing_fields');

  let status = 'fallback';
  if (ps && rawStatus === 'ok' && reasons.length === 0) {
    const countryStatuses = Object.keys(countries).map((c) => countries[c].status);
    status = countryStatuses.length && countryStatuses.every((s) => s === 'ok' || s === undefined) ? 'ok' : (countryStatuses.length ? 'fallback' : 'fallback');
    if (status === 'fallback' && reasons.length === 0) reasons.push('country_status_fallback');
  }
  const showLiveBadge = status === 'ok';
  const referenceFlowType = 'cbpf';
  const explicitReason = (ps && ps.fallback_reason) || null;
  const detailedReason = reasons.find((r) => /503|timeout|timed out|schema|unit.?swap|missing/i.test(String(r)))
    || errorTexts.find((t) => /503|timeout|timed out|schema|unit.?swap|missing/i.test(String(t)))
    || reasons.find((r) => r !== 'snapshot_status_fallback' && r !== 'fallback')
    || null;
  const fallbackReason = status === 'fallback'
    ? (explicitReason || detailedReason || reasons[0] || (ps && Array.isArray(ps.errors) && ps.errors[0]) || 'fallback')
    : null;
  const generatedAt = (ps && (ps.generated_at || ps.generatedAt)) || null;
  return {
    present: !!ps,
    raw: ps,
    status,
    show_live_badge: showLiveBadge,
    reference_flow_type: referenceFlowType,
    fallback_reason: fallbackReason,
    fallback_reasons: reasons,
    generated_at: generatedAt,
    generatedAt,
    source: (ps && ps.source) || null,
    api_version: (ps && (ps.api_version || ps.schema_version)) || null,
    units: Object.assign({
      generation: 'MW',
      exchange_cbet: 'GW',
      physical_flow_cbpf: 'GW'
    }, units),
    sign_convention: signConvention,
    countries,
    de: countries.de || (countries.DE || null)
  };
}

function isImportPositive(signConvention) {
  const s = String(signConvention || '').toLowerCase();
  if (!s) return false;
  if (/export_positive|export-positive/.test(s)) return false;
  return /import_positive|import-positive|import.*positive/.test(s);
}

/* --------------------------------------------------------------------------
   Zonenbilanzen, Sektor-Kopplung und Einspeisungen
   -------------------------------------------------------------------------- */
function normalizeBalanceNets(zoneNets, nodeIds) {
  const out = {};
  let total = 0;
  nodeIds.forEach((id) => { out[id] = num(zoneNets ? zoneNets[id] : 0, 0); total += out[id]; });
  if (Math.abs(total) > 1e-9) {
    let weightSum = 0;
    nodeIds.forEach((id) => { weightSum += Math.abs(out[id]) + 1; });
    nodeIds.forEach((id) => { out[id] -= total * ((Math.abs(out[id]) + 1) / weightSum); });
  }
  return out;
}

function snapshotCountry(grid, snapshotNorm, code) {
  const lm = (grid && grid.live_model) || {};
  const cc = String(code || '').toLowerCase();
  const fallback = (lm.fallback_countries || {})[cc] || { wind_gw: 0, solar_gw: 0, net_export_gw: 0 };
  const src = snapshotNorm && snapshotNorm.countries ? (snapshotNorm.countries[cc] || snapshotNorm.countries[cc.toUpperCase()]) : null;
  const wind = num(src && src.wind_gw, num(fallback.wind_gw, 0));
  const solar = num(src && src.solar_gw, num(fallback.solar_gw, 0));
  let exportVal = src && src.net_export_gw !== undefined ? Number(src.net_export_gw) : NaN;
  if (!Number.isFinite(exportVal)) {
    exportVal = num(fallback.net_export_gw, 0) +
      (wind - num(fallback.wind_gw, 0)) * 0.6 +
      (solar - num(fallback.solar_gw, 0)) * 0.4;
  }
  return {
    wind_gw: finiteOr(wind, 0),
    solar_gw: finiteOr(solar, 0),
    net_export_gw: finiteOr(exportVal, 0),
    status: (src && src.status) || (snapshotNorm && snapshotNorm.status) || 'fallback'
  };
}

function computeLiveZoneNets(grid, snapshotNorm, nodeIds) {
  const lm = (grid && grid.live_model) || {};
  const nets = {};
  nodeIds.forEach((id) => { nets[id] = 0; });
  const bias = num(lm.distribution_bias, 0.18);
  const countryNets = {};
  Object.keys(lm.countries || {}).forEach((code) => {
    const cfg = lm.countries[code] || {};
    const data = snapshotCountry(grid, snapshotNorm, code);
    const zoneWeights = cfg.zones || {};
    const windWeights = cfg.wind_weights || zoneWeights;
    const solarWeights = cfg.solar_weights || zoneWeights;
    let netTotal = 0;
    Object.keys(zoneWeights).forEach((zid) => {
      if (nets[zid] === undefined) return;
      const lw = num(zoneWeights[zid], 0);
      const ww = num(windWeights[zid], lw);
      const sw = num(solarWeights[zid], lw);
      const val = data.net_export_gw * lw + bias * (data.wind_gw * (ww - lw) + data.solar_gw * (sw - lw));
      nets[zid] += val;
      netTotal += val;
    });
    countryNets[code] = {
      netTotalGw: round(netTotal, 4), windGw: data.wind_gw, solarGw: data.solar_gw,
      netExportGw: data.net_export_gw, status: data.status
    };
  });
  let sumCountries = 0;
  Object.keys(nets).forEach((id) => { sumCountries += nets[id]; });
  const restBase = lm.rest_zone_base_gw || {};
  const restIds = Object.keys(restBase).filter((id) => nets[id] !== undefined);
  restIds.forEach((id) => { nets[id] = num(restBase[id], 0); });
  if (restIds.length && Math.abs(sumCountries) > 1e-9) {
    let recvWeight = 0;
    restIds.forEach((id) => { recvWeight += sumCountries > 0 ? Math.max(0, -nets[id]) : Math.max(0, nets[id]); });
    if (recvWeight < 1e-9) {
      restIds.forEach((id) => { nets[id] -= sumCountries / restIds.length; });
    } else {
      restIds.forEach((id) => {
        const w = sumCountries > 0 ? Math.max(0, -nets[id]) : Math.max(0, nets[id]);
        if (w > 0) nets[id] -= sumCountries * (w / recvWeight);
      });
    }
  }
  return { nets: normalizeBalanceNets(nets, nodeIds), countries: countryNets };
}

function readCustomInjections(grid, options) {
  const candidates = [
    options && options.injections,
    options && options.injections_gw,
    options && options.nodeInjections,
    options && options.node_injections,
    options && options.zone_net_gw,
    grid && grid.injections,
    grid && grid.injections_gw,
    grid && grid.nodeInjections,
    grid && grid.node_injections,
    grid && grid.zone_net_gw,
    grid && grid.zone_net,
    grid && grid.zone_nets,
    grid && grid.net_injections_gw,
    grid && grid.bus_injections,
    grid && grid.p_inj,
    options && options.zone_nets,
    options && options.net_injections_gw,
    options && options.bus_injections,
    options && options.p_inj
  ];
  for (const candidate of candidates) {
    if (candidate === undefined || candidate === null) continue;
    if (Array.isArray(candidate)) {
      return { array: candidate };
    }
    if (typeof candidate === 'object') {
      const out = {};
      let any = false;
      Object.keys(candidate).forEach((k) => {
        const v = candidate[k];
        if (typeof v === 'number' || (typeof v === 'string' && v !== '' && Number.isFinite(Number(v)))) {
          out[k] = Number(v);
          any = true;
        }
      });
      if (any) return out;
    }
  }
  return null;
}

function computeZoneNetsForPreset(grid, snapshotNorm, presetInput, options, nodeIds) {
  const custom = readCustomInjections(grid, options);
  if (custom) {
    if (custom.array) {
      const out = {};
      nodeIds.forEach((id, idx) => { out[id] = num(custom.array[idx], 0); });
      return normalizeBalanceNets(out, nodeIds);
    }
    return normalizeBalanceNets(custom, nodeIds);
  }
  const scenarios = (grid && grid.scenarios) || {};
  const preset = String(presetInput || 'live');
  if (scenarios[preset] && scenarios[preset].zone_net_gw) {
    return normalizeBalanceNets(scenarios[preset].zone_net_gw, nodeIds);
  }
  if (grid && grid.zone_net_gw && typeof grid.zone_net_gw === 'object' && !Object.keys(scenarios).length) {
    return normalizeBalanceNets(grid.zone_net_gw, nodeIds);
  }
  if (preset === 'live' || preset === 'fallback' || !scenarios[preset]) {
    const live = computeLiveZoneNets(grid, snapshotNorm, nodeIds);
    if (preset === 'fallback' || Object.keys(live.countries).length) return live.nets;
    return normalizeBalanceNets({}, nodeIds);
  }
  return normalizeBalanceNets({}, nodeIds);
}

function computeSectorCoupling(grid, trafficState, stageNum, preset, snapshotNorm, failedConverters, params, trafficActive) {
  const tractionKwhPerKm = num(params.traction_kwh_per_km, DEFAULT_OPTIONS.tractionKwhPerKm);
  const craneKwhPerTeu = num(params.crane_kwh_per_teu, DEFAULT_OPTIONS.craneKwhPerTeu);
  const mcsShare = num(params.mcs_share_of_served_trucks, DEFAULT_OPTIONS.mcsShareOfServedTrucks);
  const mcsKwh = num(params.mcs_kwh_per_truck, DEFAULT_OPTIONS.mcsKwhPerTruck);
  const pvMwpPerKm = num(params.tsb_pv_mwp_per_km, DEFAULT_OPTIONS.pvMwpPerKm);
  const batteryDod = num(params.battery_usable_dod, DEFAULT_OPTIONS.batteryUsableDod);
  const bufferHours = Math.max(0.5, num(params.battery_buffer_hours, DEFAULT_OPTIONS.batteryBufferHours));

  let servedLkwDay = 0;
  let vehicleKmDay = 0;
  let connectedTeuDay = 0;
  let tsbKm = 0;

  if (trafficActive && trafficState && typeof trafficState === 'object') {
    const mws = trafficState.motorways;
    if (mws) {
      if (Array.isArray(mws)) mws.forEach((m) => { servedLkwDay += num(m && m.servedLkw, 0); });
      else Object.keys(mws).forEach((id) => { servedLkwDay += num(mws[id] && mws[id].servedLkw, 0); });
    }
    const edges = trafficState.edges;
    if (edges) {
      if (Array.isArray(edges)) edges.forEach((e) => { vehicleKmDay += num(e && e.loadLkw, 0) * num(e && e.km, 0); });
      else Object.keys(edges).forEach((id) => {
        const e = edges[id];
        vehicleKmDay += num(e && e.loadLkw, 0) * num(e && e.km, 0);
      });
    }
    const terminals = trafficState.terminals;
    if (terminals) {
      const visit = (t) => { if (t && t.connected && !t.failed) connectedTeuDay += num(t.totalTeu, 0); };
      if (Array.isArray(terminals)) terminals.forEach(visit);
      else Object.keys(terminals).forEach((id) => visit(terminals[id]));
    }
    if (trafficState.kpis) tsbKm = num(trafficState.kpis.tsbKm, num(trafficState.kpis.tsb_km, 0));
    if (trafficState.vehicleKmDay !== undefined) vehicleKmDay = trafficState.vehicleKmDay;
    if (trafficState.servedLkwDay !== undefined) servedLkwDay = trafficState.servedLkwDay;
    if (trafficState.connectedTeuDay !== undefined) connectedTeuDay = trafficState.connectedTeuDay;
    if (trafficState.tsbKm !== undefined) tsbKm = trafficState.tsbKm;
  }

  const tractionMw = (vehicleKmDay * tractionKwhPerKm) / 1000 / 24;
  const craneMw = (connectedTeuDay * craneKwhPerTeu) / 1000 / 24;
  const mcsMw = (servedLkwDay * mcsShare * mcsKwh) / 1000 / 24;
  const tsbLoadMw = tractionMw + craneMw + mcsMw;

  let pvCapacityFactor;
  const scenKey = preset === 'fallback' ? 'live' : preset;
  if (scenKey === 'live') {
    const lm = grid.live_model || {};
    const de = snapshotCountry(grid, snapshotNorm, 'de');
    const base = num(lm.pv_capacity_factor_base, 0.10);
    const divisor = Math.max(1, num(lm.pv_capacity_factor_divisor_gw, 45));
    pvCapacityFactor = clamp(base + de.solar_gw / divisor, 0.05, 0.75);
  } else {
    const sc = (grid.scenarios || {})[preset] || {};
    pvCapacityFactor = clamp(num(sc.pv_capacity_factor, 0.2), 0.0, 1.0);
  }

  const pvCapacityMwp = tsbKm * pvMwpPerKm;
  const pvGenerationMw = pvCapacityMwp * pvCapacityFactor;

  const activeTsbConverters = (grid.converters || []).filter((c) => {
    return c && c.kind === 'tsb_multi_terminal' && num(c.stage, 0) <= stageNum && !failedConverters.has(c.id);
  });
  let batteryMwh = 0;
  activeTsbConverters.forEach((c) => { batteryMwh += num(c.battery_mwh, 0); });
  const batteryPowerMw = (batteryMwh * batteryDod) / bufferHours;

  const directPvUsed = Math.min(tsbLoadMw, pvGenerationMw);
  const pvSurplusMw = Math.max(0, pvGenerationMw - directPvUsed);
  const deficitMw = Math.max(0, tsbLoadMw - directPvUsed);
  const batterySupportMw = Math.min(deficitMw, batteryPowerMw);
  const selfSupplyPct = tsbLoadMw > 0 ? clamp(((directPvUsed + batterySupportMw) / tsbLoadMw) * 100, 0, 100) : 0;

  return {
    servedLkwDay,
    vehicleKmDay,
    connectedTeuDay,
    activeTsbKm: tsbKm,
    pvCapacityMwp,
    pvCapacityFactor,
    pvGenerationMw,
    directPvUsedMw: directPvUsed,
    pvSurplusMw,
    batteryMwh,
    batteryPowerMw,
    batterySupportMw,
    tractionMw,
    craneMw,
    mcsMw,
    tsbLoadMw,
    selfSupplyPct,
    sectorNetInjectionGw: (pvGenerationMw - tsbLoadMw) / 1000,
    activeTsbConverters
  };
}

/* --------------------------------------------------------------------------
   Graph-/B_red-/PTDF-Kern
   -------------------------------------------------------------------------- */
function normalizeNodeSet(nodeIds) {
  const out = [];
  const seen = new Set();
  (nodeIds || []).forEach((id) => {
    const s = String(id);
    if (!seen.has(s)) { seen.add(s); out.push(s); }
  });
  return out;
}

function findComponents(nodeIds, edges) {
  const adj = {};
  nodeIds.forEach((id) => { adj[id] = []; });
  edges.forEach((e) => {
    if (adj[e.from] === undefined || adj[e.to] === undefined) return;
    adj[e.from].push(e.to);
    adj[e.to].push(e.from);
  });
  const visited = new Set();
  const comps = [];
  nodeIds.forEach((start) => {
    if (visited.has(start)) return;
    const comp = [];
    const queue = [start];
    visited.add(start);
    while (queue.length) {
      const cur = queue.shift();
      comp.push(cur);
      const nbrs = adj[cur] || [];
      for (let i = 0; i < nbrs.length; i++) {
        if (!visited.has(nbrs[i])) { visited.add(nbrs[i]); queue.push(nbrs[i]); }
      }
    }
    comps.push(comp);
  });
  return comps;
}

function solveDcGraph(nodeIdsInput, edgesInput, injectionsInput, options) {
  const nodeIds = normalizeNodeSet(nodeIdsInput);
  const edges = (edgesInput || []).filter((e) => e && e.from !== undefined && e.to !== undefined && e.from !== e.to &&
    nodeIds.includes(String(e.from)) && nodeIds.includes(String(e.to)));
  const cleanEdges = edges.map((e) => {
    let b = num(e.b, NaN);
    if (!Number.isFinite(b) || Math.abs(b) < 1e-12) {
      const x = Math.abs(num(e.x !== undefined ? e.x : e.reactance, 0.1));
      b = 1 / (x < 1e-6 ? 0.1 : x);
    }
    return Object.assign({}, e, { from: String(e.from), to: String(e.to), id: String(e.id), b, capacity: num(e.capacity, 1) });
  });
  const injections = {};
  nodeIds.forEach((id) => { injections[id] = num(injectionsInput ? injectionsInput[id] : 0, 0); });
  const adj = {};
  nodeIds.forEach((id) => { adj[id] = []; });
  cleanEdges.forEach((e) => { adj[e.from].push(e); adj[e.to].push(e); });

  const visited = new Set();
  const flows = {};
  const theta = {};
  let islandImbalanceGw = 0;
  let unservedGw = 0;
  const islands = [];
  const adjustedInjections = {};
  nodeIds.forEach((id) => { adjustedInjections[id] = injections[id]; });
  let finite = true;

  nodeIds.forEach((start) => {
    if (visited.has(start)) return;
    const comp = [];
    const queue = [start];
    visited.add(start);
    while (queue.length) {
      const cur = queue.shift();
      comp.push(cur);
      (adj[cur] || []).forEach((e) => {
        const other = e.from === cur ? e.to : e.from;
        if (!visited.has(other)) { visited.add(other); queue.push(other); }
      });
    }
    const compSet = new Set(comp);
    const compEdges = cleanEdges.filter((e) => compSet.has(e.from) && compSet.has(e.to));
    const pComp = {};
    let sumP = 0;
    comp.forEach((id) => { pComp[id] = num(injections[id], 0); sumP += pComp[id]; });
    if (Math.abs(sumP) > 1e-8) {
      islandImbalanceGw += Math.abs(sumP);
      if (sumP < 0) unservedGw += -sumP;
      comp.forEach((id) => { pComp[id] -= sumP / comp.length; });
    }
    comp.forEach((id) => { adjustedInjections[id] = pComp[id]; });
    if (!compEdges.length) {
      comp.forEach((id) => { theta[id] = 0; });
      return;
    }
    const slack = (options && options.slack && compSet.has(options.slack)) ? String(options.slack) : comp[0];
    const unknowns = comp.filter((id) => id !== slack);
    const idx = {};
    unknowns.forEach((id, i) => { idx[id] = i; });
    const m = unknowns.length;
    const matrix = Array.from({ length: m }, () => new Array(m).fill(0));
    const rhs = unknowns.map((id) => pComp[id]);
    compEdges.forEach((e) => {
      const b = e.b;
      const u = e.from, v = e.to;
      if (u !== slack) matrix[idx[u]][idx[u]] += b;
      if (v !== slack) matrix[idx[v]][idx[v]] += b;
      if (u !== slack && v !== slack) {
        matrix[idx[u]][idx[v]] -= b;
        matrix[idx[v]][idx[u]] -= b;
      }
    });
    const solved = solveLinearSystem(matrix, rhs);
    theta[slack] = 0;
    unknowns.forEach((id, i) => { theta[id] = Number.isFinite(solved[i]) ? solved[i] : 0; });
    compEdges.forEach((e) => {
      const raw = e.b * ((theta[e.from] || 0) - (theta[e.to] || 0));
      if (Number.isFinite(raw)) flows[e.id] = raw;
      else { flows[e.id] = 0; finite = false; }
    });
    islands.push(comp);
  });

  if (islands.length <= 1) islands.length = 0;
  return { flows, theta, islandImbalanceGw, unservedGw, islands, adjustedInjections, finite };
}

/* PTDF-Cache (Topologie + Suszeptanzen) */
const ptdfCache = new Map();

function ptdfTopologyKey(nodeIds, edges, slackHint) {
  const nodeKey = nodeIds.join(',');
  const edgeKey = edges.map((e) => e.id + ':' + e.from + ':' + e.to + ':' + Number(e.b).toPrecision(12)).sort().join('|');
  return (slackHint || '') + '#' + nodeKey + '#' + edgeKey;
}

function buildPtdfBundle(nodeIdsInput, edgesInput, options) {
  const nodeIds = normalizeNodeSet(nodeIdsInput);
  const edges = (edgesInput || []).filter((e) => e && e.from !== undefined && e.to !== undefined &&
    nodeIds.includes(String(e.from)) && nodeIds.includes(String(e.to)) && String(e.from) !== String(e.to));
  const cleanEdges = edges.map((e) => {
    let b = num(e.b, NaN);
    if (!Number.isFinite(b) || Math.abs(b) < 1e-12) {
      const x = Math.abs(num(e.x !== undefined ? e.x : e.reactance, 0.1));
      b = 1 / (x < 1e-6 ? 0.1 : x);
    }
    return Object.assign({}, e, { from: String(e.from), to: String(e.to), id: String(e.id), b, capacity: num(e.capacity, 1) });
  });
  const slackHint = options && options.slack ? String(options.slack) : '';
  const cacheKey = ptdfTopologyKey(nodeIds, cleanEdges, slackHint);
  if (ptdfCache.has(cacheKey)) return ptdfCache.get(cacheKey);

  const comps = findComponents(nodeIds, cleanEdges);
  const components = [];
  const rows = {};
  const edgeById = {};
  cleanEdges.forEach((e) => { edgeById[e.id] = e; rows[e.id] = {}; });
  const matrix = [];
  const edgeIds = cleanEdges.map((e) => e.id);
  const nodeIndex = {};
  nodeIds.forEach((id, i) => { nodeIndex[id] = i; });
  cleanEdges.forEach(() => matrix.push(new Array(nodeIds.length).fill(0)));
  let finite = true;
  const edgeRowIndex = {};
  edgeIds.forEach((id, i) => { edgeRowIndex[id] = i; });

  comps.forEach((comp) => {
    const compSet = new Set(comp);
    const compEdges = cleanEdges.filter((e) => compSet.has(e.from) && compSet.has(e.to));
    if (!compEdges.length) {
      components.push({ nodes: comp, edges: [], slack: comp[0], unknowns: [], inv: [] });
      return;
    }
    const slack = (options && options.slack && compSet.has(String(options.slack))) ? String(options.slack) : comp[0];
    const unknowns = comp.filter((id) => id !== slack);
    const idx = {};
    unknowns.forEach((id, i) => { idx[id] = i; });
    const m = unknowns.length;
    const bRed = Array.from({ length: m }, () => new Array(m).fill(0));
    compEdges.forEach((e) => {
      const b = e.b;
      const u = e.from, v = e.to;
      if (u !== slack) bRed[idx[u]][idx[u]] += b;
      if (v !== slack) bRed[idx[v]][idx[v]] += b;
      if (u !== slack && v !== slack) {
        bRed[idx[u]][idx[v]] -= b;
        bRed[idx[v]][idx[u]] -= b;
      }
    });
    const inv = invertMatrix(bRed);
    if (!inv) {
      finite = false;
    }
    compEdges.forEach((e) => {
      const row = {};
      nodeIds.forEach((id) => { row[id] = 0; });
      if (inv) {
        const uIdx = e.from === slack ? -1 : idx[e.from];
        const vIdx = e.to === slack ? -1 : idx[e.to];
        unknowns.forEach((nodeId, k) => {
          const bu = uIdx >= 0 ? inv[uIdx][k] : 0;
          const bv = vIdx >= 0 ? inv[vIdx][k] : 0;
          const val = e.b * (bu - bv);
          const safe = Number.isFinite(val) ? val : 0;
          if (!Number.isFinite(val)) finite = false;
          row[nodeId] = safe;
          rows[e.id][nodeId] = safe;
          matrix[edgeRowIndex[e.id]][nodeIndex[nodeId]] = safe;
        });
      } else {
        nodeIds.forEach((nodeId) => { rows[e.id][nodeId] = 0; });
      }
    });
    components.push({ nodes: comp, edges: compEdges, slack, unknowns, inv: inv || [] });
  });

  const bundle = {
    nodeIds: nodeIndex ? Object.keys(nodeIndex) : [],
    edgeIds,
    edges: cleanEdges,
    edgeById,
    components,
    rows,
    matrix,
    finite,
    bRedByComponent: components
  };
  bundle.nodeIds = nodeIds;
  if (ptdfCache.size > 128) {
    const firstKey = ptdfCache.keys().next().value;
    ptdfCache.delete(firstKey);
  }
  ptdfCache.set(cacheKey, bundle);
  return bundle;
}

function applyPtdfBundle(bundle, injectionsInput) {
  const injections = {};
  bundle.nodeIds.forEach((id) => { injections[id] = num(injectionsInput ? injectionsInput[id] : 0, 0); });
  const adjusted = {};
  bundle.nodeIds.forEach((id) => { adjusted[id] = injections[id]; });
  const flows = {};
  const theta = {};
  bundle.nodeIds.forEach((id) => { theta[id] = 0; });
  let islandImbalanceGw = 0;
  let unservedGw = 0;
  const nonIslandComponentCount = bundle.components.length;
  const islands = [];
  let finite = bundle.finite;
  const flowMethodPtdf = {};

  bundle.components.forEach((comp) => {
    const pComp = {};
    let sumP = 0;
    comp.nodes.forEach((id) => { pComp[id] = num(injections[id], 0); sumP += pComp[id]; });
    if (Math.abs(sumP) > 1e-8) {
      islandImbalanceGw += Math.abs(sumP);
      if (sumP < 0) unservedGw += -sumP;
      comp.nodes.forEach((id) => { pComp[id] -= sumP / comp.nodes.length; });
    }
    comp.nodes.forEach((id) => { adjusted[id] = pComp[id]; });
    if (!comp.edges.length) return;
    // Theta aus B_red^{-1} * P_red (nur für Anzeige/Diagnose)
    if (comp.inv && comp.inv.length) {
      const pUnknown = comp.unknowns.map((id) => pComp[id]);
      comp.unknowns.forEach((id, r) => {
        let val = 0;
        for (let k = 0; k < pUnknown.length; k++) val += comp.inv[r][k] * pUnknown[k];
        theta[id] = Number.isFinite(val) ? val : 0;
        if (!Number.isFinite(val)) finite = false;
      });
      theta[comp.slack] = 0;
    }
    // Flüsse explizit über PTDF * P_inj,red
    comp.edges.forEach((e) => {
      const row = bundle.rows[e.id] || {};
      let val = 0;
      Object.keys(row).forEach((nodeId) => { val += row[nodeId] * pComp[nodeId]; });
      if (!Number.isFinite(val)) { val = 0; finite = false; }
      flows[e.id] = val;
      flowMethodPtdf[e.id] = true;
    });
  });
  if (bundle.components.length > 1 || islandImbalanceGw > 1e-8) {
    bundle.components.forEach((c) => { if (c.nodes.length) islands.push(c.nodes.slice()); });
    if (islands.length <= 1) islands.length = 0;
  }
  void nonIslandComponentCount;
  return { flows, theta, adjustedInjections: adjusted, islandImbalanceGw, unservedGw, islands, finite, flowMethodPtdf };
}

function islandUnservedAndEens(solved, options) {
  const hours = Math.max(0, num(options && options.eensHours !== undefined ? options.eensHours : options && options.hours, DEFAULT_OPTIONS.eensHours));
  const unservedGw = finiteOr(solved && solved.unservedGw, 0);
  const eensMwh = unservedGw * 1000 * hours;
  return {
    unserved_gw: unservedGw,
    unserved_mw: unservedGw * 1000,
    eens_mwh: Number.isFinite(eensMwh) ? eensMwh : 0,
    eens_gwh: Number.isFinite(eensMwh) ? eensMwh / 1000 : 0,
    eens_mwh_scaled: round(Number.isFinite(eensMwh) ? eensMwh : 0, 6),
    hours
  };
}

/* --------------------------------------------------------------------------
   Kontrollierbare HGÜ-/TSB-Transferpaare + AC-Netz
   -------------------------------------------------------------------------- */
function buildGridContext(grid, options, trafficState, snapshotNorm, preset, regime) {
  const nodeIds = normalizeNodeIds(grid);
  const stageNum = clamp(Math.round(num(
    options && options.stage !== undefined ? options.stage
      : (regime && typeof regime === 'object' && regime.stage !== undefined ? regime.stage
        : (typeof regime === 'number' ? regime
          : (trafficState && trafficState.stage !== undefined ? trafficState.stage : 5))), 0)), 0, 9);
  const params = Object.assign({}, DEFAULT_OPTIONS, (grid && grid.model_parameters) || {}, options || {});
  const failedEdges = new Set();
  const failedConverters = new Set();
  const addIds = (target, value, prefix) => {
    if (!value) return;
    const list = Array.isArray(value) ? value : (typeof value === 'string' ? [value] : (typeof value === 'object' ? Object.keys(value).filter((k) => value[k]) : []));
    list.forEach((x) => {
      let id = String(x);
      if (prefix && id.startsWith(prefix)) id = id.slice(prefix.length);
      if (id) target.add(id);
    });
  };
  addIds(failedEdges, options && options.failedEdges);
  addIds(failedEdges, options && options.powerEdges, 'power:');
  addIds(failedEdges, options && options.failures && options.failures.powerEdges, 'power:');
  addIds(failedEdges, options && options.failures && options.failures.edges, '');
  addIds(failedConverters, options && options.failedConverters);
  addIds(failedConverters, options && options.powerConverters, 'converter:');
  addIds(failedConverters, options && options.failures && options.failures.powerConverters, 'converter:');
  addIds(failedConverters, options && options.failures && options.failures.converters, 'converter:');
  return {
    grid, options: options || {}, trafficState, snapshotNorm, preset,
    regime: regime || {}, stageNum, params, nodeIds, failedEdges, failedConverters
  };
}

function buildAcEdges(ctx, flags) {
  const raw = ctx.grid && ctx.grid.ac_edges ? ctx.grid.ac_edges : (ctx.grid && ctx.grid.edges ? ctx.grid.edges : []);
  const list = normalizeEdgeList(raw);
  const out = [];
  list.forEach((e, idx) => {
    const failed = ctx.failedEdges.has(e.id);
    const meta = {
      id: e.id,
      name_de: e.name_de || e.name || e.id,
      name_en: e.name_en || e.name || e.id,
      short: e.short || '',
      type: 'ac_380kv',
      stage: 0,
      from: e.from,
      to: e.to,
      capacityGw: num(e.capacity, num(e.capacity_gw, 1)),
      capacityRangeGw: null,
      voltageKv: num(e.voltage_kv, 380),
      km: num(e.km, 0),
      networkRef: e.network_ref || null,
      pvMwpPerKm: 0,
      pvCapacityMwp: 0,
      coupling: !!e.coupling,
      statusPlanned: e.role || 'ac_380kv',
      role: e.role || 'ac_380kv',
      coords: e.coords || [],
      sourceIds: e.source_ids || ['src_21', 'src_22'],
      failed,
      blockedByConverter: false,
      included: ctx.nodeIds.includes(e.from) && ctx.nodeIds.includes(e.to),
      fromZone: e.from,
      toZone: e.to,
      reactance: e.reactance,
      b: e.b
    };
    if (!flags || flags.ac !== false) {
      out.push({ meta, edge: { id: e.id, from: e.from, to: e.to, capacity: meta.capacityGw, x: e.reactance, b: e.b, type: 'ac_380kv' } });
      void idx;
    }
  });
  return out;
}

function buildControllableEdges(ctx, flags) {
  const grid = ctx.grid || {};
  const converterMap = {};
  (grid.converters || []).forEach((c) => { if (c && c.id) converterMap[String(c.id)] = c; });
  const out = [];
  const failedEdgeIds = ctx.failedEdges;
  const failedConverters = ctx.failedConverters;

  const resolveZone = (endpoint, c) => {
    if (c && c.zone) return String(c.zone);
    if (ctx.nodeIds.includes(String(endpoint))) return String(endpoint);
    return null;
  };

  const addEdge = (e, kind, stageOfEdge, capacityField, metaExtra) => {
    if (!e || !e.id) return;
    const fromId = String(e.from);
    const toId = String(e.to);
    const cFrom = converterMap[fromId] || null;
    const cTo = converterMap[toId] || null;
    const fromActiveBase = cFrom ? (num(cFrom.stage, 0) <= ctx.stageNum) : true;
    const toActiveBase = cTo ? (num(cTo.stage, 0) <= ctx.stageNum) : true;
    const fromFailedConv = failedConverters.has(fromId);
    const toFailedConv = failedConverters.has(toId);
    const blockedByConverter = fromFailedConv || toFailedConv;
    const failed = failedEdgeIds.has(String(e.id)) || blockedByConverter;
    const endpointsActive = fromActiveBase && toActiveBase && !fromFailedConv && !toFailedConv;
    const fromZone = resolveZone(fromId, cFrom);
    const toZone = resolveZone(toId, cTo);
    const capacityGw = num(e[capacityField], num(e.capacity_gw, num(e.capacity, 1)));
    const convCapFrom = cFrom && cFrom.converter_gw !== undefined ? num(cFrom.converter_gw, capacityGw) : Infinity;
    const convCapTo = cTo && cTo.converter_gw !== undefined ? num(cTo.converter_gw, capacityGw) : Infinity;
    const effectiveCap = Math.max(0, Math.min(capacityGw, convCapFrom, convCapTo));
    const reactancePu = Math.abs(num(e.reactance_pu, 0.1)) < 1e-6 ? 0.1 : Math.abs(num(e.reactance_pu, 0.1));
    // Suszeptanz aus nominaler Kante (nicht aus gedrosselter Konvertergrenze), damit
    // ein Zuviel an Transferwunsch sauber gegen converter_gw/hvdc_capacity_gw gedrosselt wird.
    const b = capacityGw > 0 ? Math.max(0.1, capacityGw) / reactancePu : 1;
    const meta = Object.assign({
      id: String(e.id),
      name_de: e.name_de || e.name || String(e.id),
      name_en: e.name_en || e.name || String(e.id),
      short: e.short || '',
      type: kind,
      role: kind === 'tsb_hvdc' ? 'tsb_hvdc' : 'baseline_hvdc',
      stage: kind === 'tsb_hvdc' ? stageOfEdge : 0,
      from: fromId,
      to: toId,
      capacityGw,
      effectiveCapacityGw: Number.isFinite(effectiveCap) ? effectiveCap : capacityGw,
      capacityRangeGw: e.capacity_range_gw || null,
      voltageKv: num(e.voltage_kv, kind === 'tsb_hvdc' ? 525 : 525),
      km: num(e.km, 0),
      networkRef: e.network_ref || null,
      pvMwpPerKm: kind === 'tsb_hvdc' ? num(e.pv_mwp_per_km, num(ctx.params.tsb_pv_mwp_per_km, 1.0)) : 0,
      pvCapacityMwp: kind === 'tsb_hvdc' ? num(e.km, 0) * num(e.pv_mwp_per_km, num(ctx.params.tsb_pv_mwp_per_km, 1.0)) : 0,
      coupling: false,
      statusPlanned: kind === 'tsb_hvdc' ? 'tsb_planned' : (e.status || 'existing'),
      coords: e.coords || [],
      sourceIds: e.source_ids || (kind === 'tsb_hvdc' ? ['src_18', 'src_21', 'src_22'] : ['src_21', 'src_22']),
      failed: !!failed,
      blockedByConverter: !!blockedByConverter && !failedEdgeIds.has(String(e.id)),
      included: !!endpointsActive,
      fromConverter: cFrom ? fromId : null,
      toConverter: cTo ? toId : null,
      fromZone: fromZone || fromId,
      toZone: toZone || toId,
      fromConverterCapacityGw: Number.isFinite(convCapFrom) ? convCapFrom : null,
      toConverterCapacityGw: Number.isFinite(convCapTo) ? convCapTo : null
    }, metaExtra || {});
    const link = {
      id: String(e.id),
      from: fromZone,
      to: toZone,
      capacity: meta.effectiveCapacityGw,
      nominalCapacity: capacityGw,
      x: reactancePu,
      b,
      type: kind,
      meta,
      fromConverter: meta.fromConverter,
      toConverter: meta.toConverter
    };
    const usable = flags && flags.gridEdges !== false && endpointsActive && !failed && fromZone && toZone && fromZone !== toZone && meta.effectiveCapacityGw > 1e-9;
    out.push({ meta, link, usable });
  };

  // Baseline-HGÜ (Bestand/NEP)
  const hvdc = normalizeEdgeList(grid.hvdc_edges || []);
  hvdc.forEach((e) => addEdge(e, 'hvdc', 0, 'capacity_gw', {}));

  // TSB-gekoppelte 525-kV-HGÜ-Kanten (nur aktive Stufen, optional ohne TSB)
  if (!flags || flags.tsbEdges !== false) {
    const tsb = normalizeEdgeList(grid.tsb_hvdc_edges || []).filter((e) => num(e.stage, 0) <= ctx.stageNum);
    tsb.forEach((e) => {
      const cap = num(e.hvdc_capacity_gw, num(ctx.params.tsb_hvdc_capacity_gw, 2.0));
      addEdge(Object.assign({}, e, { capacity_gw: cap }), 'tsb_hvdc', num(e.stage, 0), 'capacity_gw', {});
    });
  }
  return out;
}

function solveNetworkWithControllableLinks(ctx, acEdges, controllable, baseInjections) {
  const nodeIds = ctx.nodeIds;
  const linkById = {};
  controllable.forEach((c) => { linkById[c.link.id] = c.link; });
  const usableLinks = controllable.filter((c) => c.usable).map((c) => c.link);
  if (!nodeIds.length) {
    return {
      flows: {}, acFlows: {}, acTheta: {}, acAdjustedInjections: {}, linkFlows: {},
      requestedFlows: {}, linkCurtailGw: {}, linkCurtailReason: {}, converterCurtailGw: 0,
      islandImbalanceGw: 0, unservedGw: 0, islands: [], finite: true,
      ptdfBundle: buildPtdfBundle(nodeIds, acEdges.map((x) => x.edge), ctx.options)
    };
  }

  let free = usableLinks.slice();
  const fixed = new Map();
  const desired = new Map();
  const clampReason = {};
  let solved = null;
  let lastAcInjections = null;
  const maxIterations = Math.max(12, usableLinks.length * 3 + 6);

  for (let iteration = 0; iteration < maxIterations; iteration++) {
    const injections = {};
    nodeIds.forEach((id) => { injections[id] = num(baseInjections[id], 0); });
    fixed.forEach((f, id) => {
      const l = linkById[id];
      if (!l) return;
      injections[l.from] = num(injections[l.from], 0) - f;
      injections[l.to] = num(injections[l.to], 0) + f;
    });
    const graphEdges = acEdges.map((x) => x.edge).concat(free.map((l) => ({
      id: l.id, from: l.from, to: l.to, capacity: l.capacity, b: l.b, type: l.type
    })));
    solved = solveDcGraph(nodeIds, graphEdges, injections, ctx.options);
    lastAcInjections = injections;

    // Kanten-Überlast der steuerbaren HGÜ-/TSB-Transferpaare -> drosseln
    const linkViolations = [];
    free.forEach((l) => {
      const f = finiteOr(solved.flows[l.id], 0);
      if (!desired.has(l.id)) desired.set(l.id, f);
      if (Math.abs(f) > l.capacity + 1e-8) {
        linkViolations.push({ link: l, flow: f });
      }
    });
    // Konverter-Sättigung (Summe inzidenter Flüsse > converter_gw) -> proportional drosseln
    const convViolations = [];
    const converterIds = new Set();
    usableLinks.forEach((l) => {
      if (l.fromConverter) converterIds.add(l.fromConverter);
      if (l.toConverter) converterIds.add(l.toConverter);
    });
    converterIds.forEach((cid) => {
      const conv = (ctx.grid.converters || []).find((c) => String(c.id) === cid);
      if (!conv) return;
      const convCap = Math.max(0, num(conv.converter_gw, 1));
      if (convCap <= 0) return;
      const incident = usableLinks.filter((l) => l.fromConverter === cid || l.toConverter === cid);
      let sumAbs = 0;
      const current = {};
      incident.forEach((l) => {
        let f;
        if (fixed.has(l.id)) f = fixed.get(l.id);
        else f = finiteOr(solved.flows[l.id], 0);
        current[l.id] = f;
        sumAbs += Math.abs(f);
      });
      if (sumAbs > convCap + 1e-8) convViolations.push({ id: cid, cap: convCap, incident, current, sumAbs });
    });

    if (!linkViolations.length && !convViolations.length) break;

    if (linkViolations.length) {
      linkViolations.forEach((v) => {
        if (!free.some((l) => l.id === v.link.id)) return;
        const sign = v.flow >= 0 ? 1 : -1;
        if (!desired.has(v.link.id)) desired.set(v.link.id, v.flow);
        fixed.set(v.link.id, sign * v.link.capacity);
        const edgeCap = v.link.nominalCapacity;
        const reason = Math.abs(v.link.capacity - edgeCap) < 1e-9 && Math.abs(v.link.capacity - Math.min(
          v.link.meta.fromConverterCapacityGw !== null ? v.link.meta.fromConverterCapacityGw : Infinity,
          v.link.meta.toConverterCapacityGw !== null ? v.link.meta.toConverterCapacityGw : Infinity
        )) > 1e-9 ? 'converter' : (Math.abs(v.link.capacity - edgeCap) < 1e-9 ? 'edge' : 'converter');
        clampReason[v.link.id] = reason;
        free = free.filter((l) => l.id !== v.link.id);
      });
    }
    if (convViolations.length) {
      convViolations.forEach((v) => {
        const scale = v.cap > 0 && v.sumAbs > 0 ? v.cap / v.sumAbs : 0;
        v.incident.forEach((l) => {
          const cur = v.current[l.id] || 0;
          if (!desired.has(l.id)) desired.set(l.id, cur);
          const next = cur * scale;
          fixed.set(l.id, next);
          clampReason[l.id] = 'converter';
          free = free.filter((x) => x.id !== l.id);
        });
      });
    }
  }

  // Falls die Iteration wegen free=0 endet: letzte Lösung mit allen Fixwerten einholen
  const injectionsFinal = {};
  nodeIds.forEach((id) => { injectionsFinal[id] = num(baseInjections[id], 0); });
  fixed.forEach((f, id) => {
    const l = linkById[id];
    if (!l) return;
    injectionsFinal[l.from] = num(injectionsFinal[l.from], 0) - f;
    injectionsFinal[l.to] = num(injectionsFinal[l.to], 0) + f;
  });
  const freeFinal = free.slice();
  const graphEdgesFinal = acEdges.map((x) => x.edge).concat(freeFinal.map((l) => ({
    id: l.id, from: l.from, to: l.to, capacity: l.capacity, b: l.b, type: l.type
  })));
  solved = solveDcGraph(nodeIds, graphEdgesFinal, injectionsFinal, ctx.options);
  lastAcInjections = injectionsFinal;

  const linkFlows = {};
  const requestedFlows = {};
  const linkCurtailGw = {};
  const linkCurtailReason = {};
  usableLinks.forEach((l) => {
    let finalFlow;
    if (fixed.has(l.id)) finalFlow = finiteOr(fixed.get(l.id), 0);
    else finalFlow = finiteOr(solved.flows[l.id], 0);
    if (!Number.isFinite(finalFlow)) finalFlow = 0;
    linkFlows[l.id] = finalFlow;
    let req = desired.has(l.id) ? desired.get(l.id) : finalFlow;
    if (!Number.isFinite(req)) req = finalFlow;
    // Bei freien Kanten gilt der tatsächliche Fluss als angefordert
    if (!fixed.has(l.id)) req = finalFlow;
    requestedFlows[l.id] = req;
    const curt = Math.max(0, Math.abs(req) - Math.abs(finalFlow));
    linkCurtailGw[l.id] = curt;
    if (curt > 1e-9) linkCurtailReason[l.id] = clampReason[l.id] || 'edge';
  });
  // Auch nicht nutzbare Kanten mit 0 belegen
  controllable.forEach((c) => {
    const id = c.link.id;
    if (linkFlows[id] === undefined) {
      linkFlows[id] = 0;
      requestedFlows[id] = 0;
      linkCurtailGw[id] = 0;
    }
  });

  // AC-Injektionen aus Basis + festen HGÜ/TSB-Transferpaaren
  const acInjections = {};
  nodeIds.forEach((id) => { acInjections[id] = num(baseInjections[id], 0); });
  usableLinks.forEach((l) => {
    const f = linkFlows[l.id] || 0;
    if (l.from && acInjections[l.from] !== undefined) acInjections[l.from] -= f;
    if (l.to && acInjections[l.to] !== undefined) acInjections[l.to] += f;
  });

  const ptdfBundle = buildPtdfBundle(nodeIds, acEdges.map((x) => x.edge), ctx.options);
  const acSolved = applyPtdfBundle(ptdfBundle, acInjections);
  const acFlows = acSolved.flows;
  const acTheta = acSolved.theta;

  let converterCurtailGw = 0;
  usableLinks.forEach((l) => {
    if (linkCurtailReason[l.id] === 'converter') converterCurtailGw += linkCurtailGw[l.id] || 0;
  });

  const flows = {};
  acEdges.forEach((x) => {
    const id = x.edge.id;
    const val = finiteOr(acFlows[id], 0);
    flows[id] = Number.isFinite(val) ? val : 0;
  });
  usableLinks.forEach((l) => { flows[l.id] = finiteOr(linkFlows[l.id], 0); });
  // Ausgefallene/inklude Kanten mit 0
  controllable.forEach((c) => {
    if (flows[c.link.id] === undefined) flows[c.link.id] = 0;
  });

  // Tatsächlich bediente Knoten-Injektionen: AC-verteilte Injektion + HGÜ/TSB-Transfernetto.
  // Bei Inseln/Konverterdrosselung weicht sie um Curtailment/Lastabwurf von der Rohinjektion ab,
  // sodass die Kirchhoff-Bilanz mit den physikalischen Flüssen exakt bleibt.
  const linkNetOutflow = {};
  nodeIds.forEach((id) => { linkNetOutflow[id] = 0; });
  usableLinks.forEach((l) => {
    const f = linkFlows[l.id] || 0;
    if (linkNetOutflow[l.from] !== undefined) linkNetOutflow[l.from] += f;
    if (linkNetOutflow[l.to] !== undefined) linkNetOutflow[l.to] -= f;
  });
  const effectiveInjections = {};
  nodeIds.forEach((id) => {
    effectiveInjections[id] = num(acSolved.adjustedInjections[id], 0) + num(linkNetOutflow[id], 0);
  });

  // KCL-Residuum über alle aktiven Kanten (AC + HGÜ/TSB) gegenüber bedienten Injektionen
  const netOutflow = {};
  nodeIds.forEach((id) => { netOutflow[id] = 0; });
  acEdges.forEach((x) => {
    const e = x.edge;
    const f = flows[e.id] || 0;
    if (netOutflow[e.from] !== undefined) netOutflow[e.from] += f;
    if (netOutflow[e.to] !== undefined) netOutflow[e.to] -= f;
  });
  usableLinks.forEach((l) => {
    const f = linkFlows[l.id] || 0;
    if (netOutflow[l.from] !== undefined) netOutflow[l.from] += f;
    if (netOutflow[l.to] !== undefined) netOutflow[l.to] -= f;
  });
  let kclMax = 0;
  const kclResiduals = {};
  nodeIds.forEach((id) => {
    const r = effectiveInjections[id] - netOutflow[id];
    kclResiduals[id] = Number.isFinite(r) ? r : 0;
    if (Math.abs(r) > kclMax) kclMax = Math.abs(r);
  });

  return {
    flows,
    acFlows,
    acTheta,
    acAdjustedInjections: acSolved.adjustedInjections,
    acInjections,
    effectiveInjections,
    linkFlows,
    requestedFlows,
    linkCurtailGw,
    linkCurtailReason,
    converterCurtailGw,
    islandImbalanceGw: finiteOr(acSolved.islandImbalanceGw, 0),
    unservedGw: finiteOr(acSolved.unservedGw, 0),
    islands: acSolved.islands || [],
    finite: acSolved.finite && solved.finite,
    ptdfBundle,
    kclMaxResidualGw: kclMax,
    kclResiduals
  };
}

/* --------------------------------------------------------------------------
   Einzellauf (ohne N-1/Kontrafaktuale): Netz, Sektor, Kennzahlen
   -------------------------------------------------------------------------- */
function computeSingleRun(ctx, flags, snapshotNorm, preset) {
  const grid = ctx.grid || {};
  const nodeIds = ctx.nodeIds;
  const options = ctx.options;
  const stageNum = ctx.stageNum;
  const failedConverters = ctx.failedConverters;
  const acMeta = buildAcEdges(ctx, flags);
  const controllable = buildControllableEdges(ctx, flags);

  // Zonen-Einspeisungen aus Preset/Snapshot/expliziten Fixture-Werten
  const scenarioNets = computeZoneNetsForPreset(grid, snapshotNorm, preset, options, nodeIds);
  const liveInfo = (preset === 'live' || preset === 'fallback' || !(grid.scenarios || {})[preset])
    ? computeLiveZoneNets(grid, snapshotNorm, nodeIds) : null;

  const trafficActive = !!(flags && flags.traffic);
  const sector = computeSectorCoupling(
    grid, ctx.trafficState, stageNum, preset, snapshotNorm, failedConverters, ctx.params,
    trafficActive && !(flags && flags.sector === false)
  );
  if (!trafficActive || (flags && flags.sector === false)) {
    sector.sectorNetInjectionGw = 0;
  }

  const baseInjections = {};
  nodeIds.forEach((id) => { baseInjections[id] = num(scenarioNets[id], 0); });

  let sectorUncoupledMw = 0;
  const sectorNet = finiteOr(sector.sectorNetInjectionGw, 0);
  if (Math.abs(sectorNet) > 1e-9) {
    const activeConvs = sector.activeTsbConverters || [];
    if (activeConvs.length) {
      let capSum = 0;
      activeConvs.forEach((c) => { capSum += num(c.converter_gw, 1); });
      activeConvs.forEach((c) => {
        const zid = String(c.zone || '');
        if (baseInjections[zid] === undefined) baseInjections[zid] = 0;
        baseInjections[zid] += sectorNet * (num(c.converter_gw, 1) / Math.max(0.01, capSum));
      });
    } else {
      if (sectorNet > 0) sectorUncoupledMw = sectorNet * 1000;
      const zid = baseInjections.DE_S !== undefined ? 'DE_S' : nodeIds[0];
      if (zid !== undefined) baseInjections[zid] += sectorNet;
    }
  }

  // Gesamtbilanz exakt null (Slack-/Verteilungsausgleich wie im Planungsmodell)
  let total = 0;
  nodeIds.forEach((id) => { total += num(baseInjections[id], 0); });
  const energyBalanceAdjustmentGw = total;
  if (Math.abs(total) > 1e-9) {
    let weightSum = 0;
    nodeIds.forEach((id) => { weightSum += Math.abs(num(baseInjections[id], 0)) + 1; });
    nodeIds.forEach((id) => {
      baseInjections[id] = num(baseInjections[id], 0) - total * ((Math.abs(num(baseInjections[id], 0)) + 1) / weightSum);
    });
  }

  const network = solveNetworkWithControllableLinks(ctx, acMeta, controllable, baseInjections);

  // Kantenergebnisse inkl. Stammdaten für Karte/UI
  const edgeResults = {};
  const edgeList = [];
  let edgeCurtailGw = 0;
  let overloadedAc = 0;
  let overloadedCoupling = 0;
  let overloadedHvdc = 0;
  let overloadedTsb = 0;
  let tsbTransferGw = 0;
  let hvdcTransferGw = 0;
  const hvdcUtil = [];
  const acUtil = [];

  const pushEdgeResult = (meta, rawFlow, requestedFlow, curtGw, curtReason) => {
    const absFlow = Math.abs(rawFlow);
    const capacity = meta.capacityGw > 0 ? meta.capacityGw : 1;
    const effectiveCap = meta.effectiveCapacityGw > 0 ? meta.effectiveCapacityGw : capacity;
    const absReq = Math.abs(requestedFlow);
    const isControlled = meta.type === 'hvdc' || meta.type === 'tsb_hvdc';
    const loadPct = isControlled && effectiveCap > 0
      ? (absReq / effectiveCap) * 100
      : (absFlow / capacity) * 100;
    const overloaded = !meta.failed && meta.included && (loadPct > 100.05 || curtGw > 1e-9);
    const excessGw = meta.type === 'ac_380kv'
      ? (overloaded ? Math.max(0, absFlow - capacity) : 0)
      : curtGw;
    if (overloaded) {
      if (meta.type === 'tsb_hvdc') overloadedTsb++;
      else if (meta.type === 'hvdc') overloadedHvdc++;
      else {
        overloadedAc++;
        if (meta.coupling) overloadedCoupling++;
      }
    }
    if (!meta.failed && meta.included) {
      if (isControlled) hvdcUtil.push(loadPct);
      if (meta.type === 'ac_380kv') acUtil.push(loadPct);
      if (meta.type === 'tsb_hvdc') { tsbTransferGw += absFlow; hvdcTransferGw += absFlow; }
      else if (meta.type === 'hvdc') hvdcTransferGw += absFlow;
    }
    const result = {
      id: meta.id,
      name_de: meta.name_de,
      name_en: meta.name_en,
      short: meta.short || '',
      type: meta.type,
      role: meta.role,
      stage: meta.stage,
      from: meta.from,
      to: meta.to,
      fromZone: meta.fromZone || meta.from,
      toZone: meta.toZone || meta.to,
      capacityGw: round(capacity, 6),
      effectiveCapacityGw: round(effectiveCap, 6),
      capacityRangeGw: meta.capacityRangeGw || null,
      voltageKv: meta.voltageKv,
      km: round(meta.km, 0),
      networkRef: meta.networkRef || null,
      pvMwpPerKm: meta.pvMwpPerKm,
      pvCapacityMwp: round(meta.pvCapacityMwp, 1),
      coupling: !!meta.coupling,
      statusPlanned: meta.statusPlanned,
      flowGw: round(rawFlow, 9),
      requestedFlowGw: round(requestedFlow, 9),
      absFlowGw: round(absFlow, 9),
      loadPct: round(loadPct, 3),
      utilizationPct: round(loadPct, 3),
      overloaded,
      failed: !!meta.failed,
      blockedByConverter: !!meta.blockedByConverter,
      included: !!meta.included,
      curtailmentMw: round(excessGw * 1000, 6),
      curtailReason: curtReason || null,
      coords: meta.coords,
      sourceIds: meta.sourceIds
    };
    edgeResults[meta.id] = result;
    edgeList.push(result);
  };

  acMeta.forEach((x) => {
    const meta = x.meta;
    const rawFlow = (!meta.failed && meta.included) ? finiteOr(network.acFlows[meta.id], 0) : 0;
    const capacity = meta.capacityGw > 0 ? meta.capacityGw : 1;
    const absFlow = Math.abs(rawFlow);
    const excess = (!meta.failed && meta.included && absFlow / capacity * 100 > 100.05) ? Math.max(0, absFlow - capacity) : 0;
    if (excess > 0) edgeCurtailGw += excess;
    pushEdgeResult(meta, rawFlow, rawFlow, excess, excess > 0 ? 'edge' : null);
  });

  controllable.forEach((c) => {
    const meta = c.meta;
    const rawFlow = (!meta.failed && meta.included) ? finiteOr(network.flows[meta.id], 0) : 0;
    const requested = (!meta.failed && meta.included) ? finiteOr(network.requestedFlows[meta.id], rawFlow) : 0;
    const curt = c.usable ? finiteOr(network.linkCurtailGw[meta.id], 0) : 0;
    const reason = network.linkCurtailReason[meta.id] || null;
    if (curt > 0 && reason === 'edge') edgeCurtailGw += curt;
    pushEdgeResult(meta, rawFlow, requested, curt, reason);
  });

  // Konverterergebnisse
  const converterResults = {};
  const converterList = [];
  let overloadedConverters = 0;
  let converterCurtailGw = 0;
  const converters = Array.isArray(grid.converters) ? grid.converters : [];
  converters.forEach((c) => {
    if (!c || !c.id) return;
    const active = c.kind === 'tsb_multi_terminal' ? num(c.stage, 0) <= stageNum : true;
    if (!active) return;
    const failed = failedConverters.has(String(c.id));
    const cap = Math.max(0.01, num(c.converter_gw, 1));
    const incident = controllable.filter((x) => x.link.fromConverter === String(c.id) || x.link.toConverter === String(c.id));
    let throughput = 0;
    let requestedThroughput = 0;
    let curtGw = 0;
    if (!failed) {
      incident.forEach((x) => {
        if (!x.usable) return;
        throughput += Math.abs(finiteOr(network.flows[x.link.id], 0));
        requestedThroughput += Math.abs(finiteOr(network.requestedFlows[x.link.id], 0));
        curtGw += finiteOr(network.linkCurtailGw[x.link.id], 0);
      });
    }
    // Fall konverterbasierte Drosselung: summierter Fluss kann capacitätsbedingt gekappt sein
    const rawRequest = Math.max(requestedThroughput, throughput);
    const loadPct = (rawRequest / cap) * 100;
    const overloaded = !failed && active && (loadPct > 100.05 || curtGw > 1e-9);
    // Nur konverterbedingte Drosselung dem Konverter zurechnen (keine Doppelzählung mit Kanten-Curtailment)
    let convCurt = 0;
    incident.forEach((x) => {
      if (x.usable && network.linkCurtailReason[x.link.id] === 'converter') {
        convCurt += finiteOr(network.linkCurtailGw[x.link.id], 0);
      }
    });
    const excessGw = convCurt > 0 ? convCurt : (curtGw === 0 && loadPct > 100.05 ? Math.max(0, rawRequest - cap) : 0);
    if (overloaded) { overloadedConverters++; converterCurtailGw += excessGw; }
    const result = {
      id: c.id,
      name_de: c.name_de || c.name_en || c.id,
      name_en: c.name_en || c.name_de || c.id,
      kind: c.kind,
      stage: num(c.stage, 0),
      zone: c.zone,
      terminalId: c.terminal_id || null,
      coords: c.coords || [],
      converterGw: round(cap, 6),
      batteryMwh: round(num(c.battery_mwh, 0), 0),
      throughputGw: round(throughput, 9),
      requestedThroughputGw: round(requestedThroughput, 9),
      loadPct: round(loadPct, 3),
      utilizationPct: round(loadPct, 3),
      overloaded,
      failed: !!failed,
      included: !failed,
      curtailmentMw: round(excessGw * 1000, 6),
      sourceIds: c.source_ids || ['src_21', 'src_22']
    };
    converterResults[c.id] = result;
    converterList.push(result);
  });

  // Konverter-Curtailment eindeutig je Transferpaar bilanzieren (nicht je Endpunkt doppelt)
  converterCurtailGw = 0;
  controllable.forEach((c) => {
    if (c.usable && network.linkCurtailReason[c.meta.id] === 'converter') {
      converterCurtailGw += finiteOr(network.linkCurtailGw[c.meta.id], 0);
    }
  });
  const islandImbalanceGw = finiteOr(network.islandImbalanceGw, 0);
  const totalCurtailGw = edgeCurtailGw + converterCurtailGw + islandImbalanceGw;
  const eens = islandUnservedAndEens(network, options);
  const totalCurtailMw = totalCurtailGw * 1000;

  const sectorSummary = {
    servedLkwDay: round(sector.servedLkwDay, 0),
    vehicleKmDay: round(sector.vehicleKmDay, 0),
    connectedTeuDay: round(sector.connectedTeuDay, 0),
    activeTsbKm: round(sector.activeTsbKm, 1),
    pvCapacityMwp: round(sector.pvCapacityMwp, 1),
    pvCapacityFactor: round(sector.pvCapacityFactor, 3),
    pvGenerationMw: round(sector.pvGenerationMw, 1),
    directPvUsedMw: round(sector.directPvUsedMw, 1),
    pvSurplusMw: round(sector.pvSurplusMw, 1),
    batteryMwh: round(sector.batteryMwh, 0),
    batteryPowerMw: round(sector.batteryPowerMw, 1),
    batterySupportMw: round(sector.batterySupportMw, 1),
    tractionMw: round(sector.tractionMw, 1),
    craneMw: round(sector.craneMw, 1),
    mcsMw: round(sector.mcsMw, 1),
    tsbLoadMw: round(sector.tsbLoadMw, 1),
    selfSupplyPct: round(sector.selfSupplyPct, 1),
    sectorNetInjectionGw: round(trafficActive && !(flags && flags.sector === false) ? sector.sectorNetInjectionGw : 0, 3)
  };

  const activeTsbEdges = edgeList.filter((e) => e.type === 'tsb_hvdc' && !e.failed && e.included).length;
  const activeHvdcEdges = edgeList.filter((e) => (e.type === 'hvdc' || e.type === 'tsb_hvdc') && !e.failed && e.included).length;
  const activeAcEdges = edgeList.filter((e) => e.type === 'ac_380kv' && !e.failed && e.included).length;

  const kpis = {
    avgHvdcUtilizationPct: round(mean(hvdcUtil), 3),
    avgAcUtilizationPct: round(mean(acUtil), 3),
    selfSupplyPct: round(sector.selfSupplyPct, 1),
    curtailmentMw: round(totalCurtailMw + sectorUncoupledMw, 6),
    converterCurtailmentMw: round(converterCurtailGw * 1000, 6),
    edgeCurtailmentMw: round(edgeCurtailGw * 1000, 6),
    islandImbalanceMw: round(islandImbalanceGw * 1000, 6),
    sectorUncoupledMw: round(sectorUncoupledMw, 6),
    congestionGw: round(totalCurtailGw, 9),
    overloadedConverters,
    overloadedAcEdges: overloadedAc,
    overloadedCouplingEdges: overloadedCoupling,
    overloadedHvdcEdges: overloadedHvdc,
    overloadedTsbEdges: overloadedTsb,
    overloadedCount: overloadedConverters + overloadedCoupling,
    overloadedAnyCount: overloadedConverters + overloadedAc + overloadedHvdc + overloadedTsb,
    tsbTransferGw: round(tsbTransferGw, 3),
    hvdcTransferGw: round(hvdcTransferGw, 3),
    tsbLoadMw: round(sector.tsbLoadMw, 1),
    tractionMw: round(sector.tractionMw, 1),
    craneMw: round(sector.craneMw, 1),
    mcsMw: round(sector.mcsMw, 1),
    pvCapacityMwp: round(sector.pvCapacityMwp, 1),
    pvGenerationMw: round(sector.pvGenerationMw, 1),
    directPvUsedMw: round(sector.directPvUsedMw, 1),
    pvSurplusMw: round(sector.pvSurplusMw, 1),
    pvCapacityFactor: round(sector.pvCapacityFactor, 3),
    batteryMwh: round(sector.batteryMwh, 0),
    batterySupportMw: round(sector.batterySupportMw, 1),
    activeTsbKm: round(sector.activeTsbKm, 1),
    activeTsbConverters: (sector.activeTsbConverters || []).length,
    activeHvdcEdges,
    activeAcEdges,
    activeTsbEdges
  };

  let maxEdge = null;
  edgeList.forEach((e) => { if (!e.failed && (!maxEdge || e.loadPct > maxEdge.loadPct)) maxEdge = e; });
  let maxConverter = null;
  converterList.forEach((c) => { if (!c.failed && (!maxConverter || c.loadPct > maxConverter.loadPct)) maxConverter = c; });

  // KCL-Diagnose
  let kclMax = finiteOr(network.kclMaxResidualGw, 0);
  const kclResiduals = {};
  nodeIds.forEach((id) => {
    const val = finiteOr(network.kclResiduals && network.kclResiduals[id], 0);
    kclResiduals[id] = val;
    if (Math.abs(val) > kclMax) kclMax = Math.abs(val);
  });

  const nodeInjections = {};
  nodeIds.forEach((id) => {
    const served = network.effectiveInjections && network.effectiveInjections[id] !== undefined
      ? network.effectiveInjections[id]
      : baseInjections[id];
    nodeInjections[id] = round(finiteOr(served, 0), 9);
  });

  return {
    acMeta,
    controllable,
    sector,
    sectorSummary,
    baseInjections,
    inputInjections: baseInjections,
    nodeInjections,
    network,
    edgeResults,
    edgeList,
    converterResults,
    converterList,
    maxEdgeId: maxEdge ? maxEdge.id : null,
    maxConverterId: maxConverter ? maxConverter.id : null,
    kpis,
    eens,
    kclMaxResidualGw: kclMax,
    kclResiduals,
    energyBalanceAdjustmentGw,
    sectorUncoupledMw,
    flags: flags || {}
  };
}

/* --------------------------------------------------------------------------
   N-1: LODF vs. B_red-Neuaufbau inkl. Insel-/EENS-Schutz
   -------------------------------------------------------------------------- */
function parseContingencies(raw, ctx) {
  const input = raw !== undefined && raw !== null ? raw
    : (ctx.options && ctx.options.contingencies !== undefined ? ctx.options.contingencies
      : (ctx.grid && ctx.grid.contingencies !== undefined ? ctx.grid.contingencies : undefined));
  const list = [];
  if (input === undefined || input === null) return null; // Default: alle AC-Kanten screenen
  if (typeof input === 'string') {
    input.split(/[,\s]+/).filter(Boolean).forEach((id) => list.push({ id }));
  } else if (Array.isArray(input)) {
    input.forEach((item) => {
      if (item === null || item === undefined) return;
      if (typeof item === 'string') list.push({ id: item });
      else if (typeof item === 'object') list.push(Object.assign({}, item, { id: String(item.id !== undefined ? item.id : (item.edge || item.edgeId || item.converter || item.from)) }));
    });
  } else if (typeof input === 'object') {
    if (Array.isArray(input.edges)) input.edges.forEach((id) => list.push({ id: String(id) }));
    if (Array.isArray(input.powerEdges)) input.powerEdges.forEach((id) => list.push({ id: String(id) }));
    if (Array.isArray(input.powerConverters)) input.powerConverters.forEach((id) => list.push({ id: 'converter:' + String(id) }));
    if (Array.isArray(input.ac)) input.ac.forEach((id) => list.push({ id: String(id) }));
    if (Array.isArray(input.converters)) input.converters.forEach((id) => list.push({ id: 'converter:' + String(id) }));
    if (!list.length && input.id !== undefined) list.push({ id: String(input.id), type: input.type });
  }
  return list.map((item) => {
    let id = String(item.id);
    let forcedType = item.type ? String(item.type) : null;
    if (id.startsWith('power:')) id = id.slice(6);
    if (id.startsWith('converter:')) {
      forcedType = 'converter';
      id = id.slice(10);
    }
    return { id, type: forcedType };
  });
}

function resolveContingencyType(spec, ctx, mainRun) {
  const converters = (ctx.grid && ctx.grid.converters) || [];
  if (spec.type === 'converter' || converters.some((c) => c && String(c.id) === spec.id)) return 'converter';
  const hvdc = normalizeEdgeList((ctx.grid && ctx.grid.hvdc_edges) || []);
  if (hvdc.some((e) => e.id === spec.id)) return 'hvdc';
  const tsb = normalizeEdgeList((ctx.grid && ctx.grid.tsb_hvdc_edges) || []);
  if (tsb.some((e) => e.id === spec.id)) return 'tsb_hvdc';
  const ac = normalizeEdgeList((ctx.grid && ctx.grid.ac_edges) || (ctx.grid && ctx.grid.edges) || []);
  if (ac.some((e) => e.id === spec.id)) return 'ac_380kv';
  if (mainRun && mainRun.edgeResults && mainRun.edgeResults[spec.id]) return mainRun.edgeResults[spec.id].type;
  if (spec.type) return spec.type;
  return 'ac_380kv';
}

function connectivityWithoutEdge(nodeIds, edges, skipId) {
  const remaining = edges.filter((e) => e.id !== skipId);
  return findComponents(nodeIds, remaining);
}

function evaluatePostFlows(nodeIds, edges, flows, options, outagedId) {
  const loading = {};
  const overloadedEdges = [];
  let maxLoading = 0;
  let redispatchMw = 0;
  edges.forEach((e) => {
    if (e.id === outagedId) {
      loading[e.id] = 0;
      return;
    }
    const f = finiteOr(flows[e.id], 0);
    const cap = e.capacity > 0 ? e.capacity : 1;
    const pct = (Math.abs(f) / cap) * 100;
    const safePct = Number.isFinite(pct) ? pct : 0;
    loading[e.id] = round(safePct, 4);
    if (safePct > maxLoading) maxLoading = safePct;
    if (safePct > 100.05) {
      const excessMw = Math.max(0, Math.abs(f) - cap) * 1000;
      if (Number.isFinite(excessMw)) redispatchMw += excessMw;
      overloadedEdges.push({ id: e.id, flow_gw: round(f, 9), loading_pct: round(safePct, 4), excess_mw: round(excessMw, 4) });
    }
  });
  return { loading, overloadedEdges, maxLoading, redispatchMw };
}

function computeN1ForAcContingency(mainRun, ctx, outageId, n1Mode) {
  const bundle = mainRun.network.ptdfBundle;
  const acMeta = mainRun.acMeta;
  const acEdges = acMeta.map((x) => x.edge);
  const baseFlows = mainRun.network.acFlows;
  const injections = mainRun.network.acAdjustedInjections || mainRun.network.acInjections;
  const options = ctx.options;
  const nodeIds = ctx.nodeIds;
  const outEdge = acEdges.find((e) => e.id === outageId);

  if (!outEdge) return null;

  const postComps = connectivityWithoutEdge(nodeIds, acEdges, outageId);
  const baseCompCount = findComponents(nodeIds, acEdges).length;
  const disconnected = postComps.length > baseCompCount;
  const useRebuild = n1Mode === 'rebuild_b_red' || disconnected;

  let postFlows = {};
  let theta = {};
  let adjusted = injections;
  let islandImbalanceGw = 0;
  let unservedGw = 0;
  let islands = [];
  let finite = true;
  let method = n1Mode;

  if (!useRebuild) {
    const ptdf = (eid, node) => finiteOr(bundle.rows[eid] && bundle.rows[eid][node], 0);
    const a = outEdge.from, b = outEdge.to;
    const denom = 1 - (ptdf(outageId, a) - ptdf(outageId, b));
    if (!Number.isFinite(denom) || Math.abs(denom) < 1e-9) {
      // Insel-/Stichleitung -> sauberer Neuaufbau statt NaN
      return computeN1ForAcContingency(mainRun, ctx, outageId, 'rebuild_b_red');
    }
    const fk = finiteOr(baseFlows[outageId], 0);
    acEdges.forEach((e) => {
      if (e.id === outageId) { postFlows[e.id] = 0; return; }
      const lodf = (ptdf(e.id, a) - ptdf(e.id, b)) / denom;
      const val = finiteOr(baseFlows[e.id], 0) + lodf * fk;
      if (!Number.isFinite(val)) { finite = false; postFlows[e.id] = 0; }
      else postFlows[e.id] = val;
    });
    method = 'lodf';
    if (!finite) return computeN1ForAcContingency(mainRun, ctx, outageId, 'rebuild_b_red');
  } else {
    const remaining = acEdges.filter((e) => e.id !== outageId);
    const rebuilt = buildPtdfBundle(nodeIds, remaining, options);
    const solved = applyPtdfBundle(rebuilt, injections);
    postFlows = {};
    acEdges.forEach((e) => {
      if (e.id === outageId) postFlows[e.id] = 0;
      else postFlows[e.id] = finiteOr(solved.flows[e.id], 0);
    });
    theta = solved.theta;
    adjusted = solved.adjustedInjections;
    islandImbalanceGw = solved.islandImbalanceGw;
    unservedGw = solved.unservedGw;
    islands = solved.islands;
    finite = solved.finite;
    method = 'rebuild_b_red';
  }

  // Bei LODF kann eine unerwartete Insel nur über die Topologie erkannt werden.
  if (method === 'lodf' && disconnected) {
    return computeN1ForAcContingency(mainRun, ctx, outageId, 'rebuild_b_red');
  }
  if (method === 'lodf') {
    islands = disconnected ? postComps : [];
    unservedGw = 0;
    islandImbalanceGw = 0;
  }

  const evalPost = evaluatePostFlows(nodeIds, acEdges, postFlows, options, outageId);
  const eens = islandUnservedAndEens({ unservedGw }, options);
  // Alle HGÜ/TSB-Flüsse bleiben im AC-Kontingenzfall unverändert
  const allFlows = {};
  Object.keys(mainRun.network.flows || {}).forEach((id) => { allFlows[id] = finiteOr(mainRun.network.flows[id], 0); });
  acEdges.forEach((e) => { allFlows[e.id] = postFlows[e.id] === undefined ? 0 : postFlows[e.id]; });
  if (outageId) allFlows[outageId] = 0;

  const result = {
    id: outageId,
    contingency: outageId,
    contingency_type: 'ac_380kv',
    mode: n1Mode,
    method,
    finite: !!finite && Object.values(allFlows).every((v) => Number.isFinite(v)),
    converged: !!finite,
    flows: allFlows,
    flows_gw: allFlows,
    ac_flows: postFlows,
    loading_pct: evalPost.loading,
    max_loading_pct: round(Number.isFinite(evalPost.maxLoading) ? evalPost.maxLoading : 0, 4),
    overloaded: evalPost.maxLoading > 100.05,
    overloaded_edges: evalPost.overloadedEdges,
    redispatch_mw: round(evalPost.redispatchMw, 4),
    redispatch_need_mw: round(evalPost.redispatchMw, 4),
    islanded: !!disconnected || islands.length > 1,
    islands: islands.map((c) => c.slice()),
    unserved_gw: round(islandUnservedAndEens({ unservedGw }, options).unserved_gw, 9),
    eens_mwh: round(eens.eens_mwh, 6),
    eens_gwh: round(eens.eens_gwh, 9),
    island_imbalance_gw: round(finiteOr(method === 'rebuild_b_red' ? islandImbalanceGw : 0, 0), 9),
    adjusted_injections: adjusted ? Object.assign({}, adjusted) : {}
  };
  if (!result.finite) {
    result.flows = mapFinite(result.flows);
    result.flows_gw = result.flows;
    result.eens_mwh = Number.isFinite(result.eens_mwh) ? result.eens_mwh : 0;
  }
  return result;
}

function mapFinite(obj) {
  const out = {};
  Object.keys(obj || {}).forEach((k) => { out[k] = Number.isFinite(obj[k]) ? obj[k] : 0; });
  return out;
}

function computeN1ForSystemContingency(mainRun, ctx, contingencyId, type, n1Mode) {
  const failedEdges = new Set(ctx.failedEdges);
  const failedConverters = new Set(ctx.failedConverters);
  if (type === 'converter') failedConverters.add(contingencyId);
  else failedEdges.add(contingencyId);
  const subCtx = Object.assign({}, ctx, { failedEdges, failedConverters });
  const flags = Object.assign({}, mainRun.flags || {});
  const run = computeSingleRun(subCtx, flags, ctx.snapshotNorm, ctx.preset);
  const flows = mapFinite(run.network.flows || {});
  const evalPost = evaluatePostFlows(ctx.nodeIds, run.acMeta.map((x) => x.edge), run.network.acFlows || {}, ctx.options, type === 'ac_380kv' ? contingencyId : null);
  const eens = islandUnservedAndEens(run.network, ctx.options);
  return {
    id: contingencyId,
    contingency: contingencyId,
    contingency_type: type,
    mode: n1Mode,
    method: 'rebuild_b_red',
    finite: !!run.network.finite && Object.values(flows).every((v) => Number.isFinite(v)),
    converged: !!run.network.finite,
    flows,
    flows_gw: flows,
    ac_flows: mapFinite(run.network.acFlows || {}),
    loading_pct: evalPost.loading,
    max_loading_pct: round(Number.isFinite(evalPost.maxLoading) ? evalPost.maxLoading : 0, 4),
    overloaded: evalPost.maxLoading > 100.05 || num(run.kpis.curtailmentMw, 0) > 0,
    overloaded_edges: evalPost.overloadedEdges,
    redispatch_mw: round(evalPost.redispatchMw + num(run.kpis.curtailmentMw, 0), 4),
    redispatch_need_mw: round(evalPost.redispatchMw + num(run.kpis.curtailmentMw, 0), 4),
    islanded: (run.network.islands || []).length > 1 || num(run.network.unservedGw, 0) > 1e-9,
    islands: (run.network.islands || []).map((c) => c.slice()),
    unserved_gw: round(eens.unserved_gw, 9),
    eens_mwh: round(eens.eens_mwh, 6),
    eens_gwh: round(eens.eens_gwh, 9),
    curtailment_mw: round(num(run.kpis.curtailmentMw, 0), 6),
    adjusted_injections: run.network.acAdjustedInjections ? Object.assign({}, run.network.acAdjustedInjections) : {}
  };
}

/* --------------------------------------------------------------------------
   Kontrafaktuale & Kopplungsrente
   -------------------------------------------------------------------------- */
function deriveTrafficMetrics(trafficState, costModel, options) {
  const calc = (costModel && costModel.calculator) || {};
  const assumptions = (costModel && costModel.assumptions) || {};
  const ref = (costModel && costModel.reference_parameters) || {};
  const calcSliders = calc.sliders || {};
  const operatingDays = num(options && options.operatingDaysPerYear, num(calc.operating_days_per_year, 350));
  const defaultShift = num(calcSliders.shift_pct && calcSliders.shift_pct.default, 70) / 100;
  const defaultTrucks = num(calc.trucks_per_day_2026, 15500);
  const defaultLength = num(calc.length_km, 150);

  const capCfgMetrics = calc.capacity_coupling || {};
  const capLkw = num(capCfgMetrics.edge_capacity_trucks_per_day, 5760) * Math.max(1, num(capCfgMetrics.tracks, 1)) * Math.max(0, num(capCfgMetrics.availability_factor, 1));
  let servedLkwDay = null;
  if (trafficState && typeof trafficState === 'object') {
    const tc = trafficState.trafficCoupling || {};
    if (tc.served_lkw_per_day !== undefined) servedLkwDay = Math.min(num(tc.served_lkw_per_day, 0), capLkw);
    if (servedLkwDay === null) {
      const mws = trafficState.motorways;
      if (mws) {
        let sum = 0;
        let hasServed = false;
        if (Array.isArray(mws)) mws.forEach((m) => { if (m && m.servedLkw !== undefined) hasServed = true; sum += num(m && m.servedLkw, 0); });
        else Object.keys(mws).forEach((id) => { if (mws[id] && mws[id].servedLkw !== undefined) hasServed = true; sum += num(mws[id] && mws[id].servedLkw, 0); });
        if (hasServed) servedLkwDay = Math.min(sum, capLkw);
      }
    }
    if (servedLkwDay === null && trafficState.servedLkwDay !== undefined) servedLkwDay = Math.min(num(trafficState.servedLkwDay, 0), capLkw);
    if (servedLkwDay === null && trafficState.kpis && trafficState.kpis.servedLkwDay !== undefined) servedLkwDay = Math.min(num(trafficState.kpis.servedLkwDay, 0), capLkw);
  }
  const tripsPerYear = servedLkwDay !== null
    ? servedLkwDay * operatingDays
    : defaultTrucks * operatingDays * defaultShift;

  const lengthKm = num(options && options.averageTripKm,
    num(calc.length_km, defaultLength));
  const co2Price = num(options && options.co2PriceEurPerT,
    num(calcSliders.co2_price_eur_per_t && calcSliders.co2_price_eur_per_t.default,
      num(ref.uba_co2_cost && ref.uba_co2_cost.eur_per_t_2024, 300)));
  const co2Saved = num(assumptions.co2_saved_t_per_truck_km && assumptions.co2_saved_t_per_truck_km.value,
    num(calc.co2_saved_t_per_truck_km, 0.00072));
  const extSaved = num(assumptions.external_cost_saved_eur_per_truck_km && assumptions.external_cost_saved_eur_per_truck_km.value,
    num(calc.external_cost_saved_eur_per_truck_km, 0.12));
  const benefitPerVehKm = co2Saved * co2Price + extSaved;
  const annualBenefitMio = (tripsPerYear * lengthKm * benefitPerVehKm) / 1e6;

  const capexPerKm = num(calcSliders.capex_mio_per_km && calcSliders.capex_mio_per_km.default,
    num(ref.tsb_infrastructure_capex_mio_per_km && ref.tsb_infrastructure_capex_mio_per_km.base, 22.5));
  const nodeCost = num(calc.node_cost_mio_eur,
    num(ref.node_cost_mio_eur && ref.node_cost_mio_eur.base, 150));
  const nodeCount = num(calc.nodes, 2);
  const capexMio = lengthKm * capexPerKm + nodeCount * nodeCost;
  const opexPct = num(assumptions.tsb_opex_pct_capex_per_year && assumptions.tsb_opex_pct_capex_per_year.value,
    num(calc.tsb_opex_pct_capex, 2.2)) / 100;
  const annualOpexMio = annualBenefitMio > 0 ? capexMio * opexPct : 0;

  return {
    tripsPerYear,
    lengthKm,
    annualBenefitMio,
    annualOpexMio,
    annualNetBenefitMio: annualBenefitMio - annualOpexMio,
    capexMio
  };
}

function physicalTsbCorridorKm(edges, stageNum) {
  const active = (edges || []).filter((e) => num(e.stage, 0) <= stageNum);
  const rawSum = active.reduce((sum, e) => sum + num(e.km, 0), 0);
  const sorted = active.slice().sort((a, b) => num(a.km, 0) - num(b.km, 0));
  const parent = new Map();
  const find = (x) => {
    if (!parent.has(x)) parent.set(x, x);
    while (parent.get(x) !== x) { parent.set(x, parent.get(parent.get(x))); x = parent.get(x); }
    return x;
  };
  let physical = 0;
  let used = 0;
  for (const e of sorted) {
    const a = find(e.from), b = find(e.to);
    if (a !== b) { parent.set(a, b); physical += num(e.km, 0); used += 1; }
  }
  return { physicalKm: round(physical, 6), rawSumKm: round(rawSum, 6), activeEdges: active.length, mstEdges: used };
}

function deriveTrafficCoupling(trafficState, costModel) {
  const capCfg = (costModel && costModel.calculator && costModel.calculator.capacity_coupling) || {};
  const cap = num(capCfg.edge_capacity_trucks_per_day, 5760) * Math.max(1, num(capCfg.tracks, 1)) * Math.max(0, num(capCfg.availability_factor, 1));
  const validTraffic = !!(trafficState && trafficState.motorways && Object.keys(trafficState.motorways).length > 0 && trafficState.edges && Object.keys(trafficState.edges).length > 0 && ((trafficState.trafficCoupling && trafficState.trafficCoupling.served_lkw_per_day !== undefined) || trafficState.servedLkwDay !== undefined || (trafficState.kpis && trafficState.kpis.servedLkwDay !== undefined)));
  if (!validTraffic) {
    return {
      mode: 'uncoupled_stub', stub_reason: trafficState ? 'incomplete_or_empty_traffic_state' : 'no_traffic_state',
      capacity_lkw_per_day: cap, requested_lkw_per_day: null, served_lkw_per_day: null, spilled_lkw_per_day: null,
      coupled_traffic_proof_available: false
    };
  }
  const tc = trafficState.trafficCoupling || {};
  const servedRaw = tc.served_lkw_per_day !== undefined ? tc.served_lkw_per_day : (trafficState.servedLkwDay !== undefined ? trafficState.servedLkwDay : trafficState.kpis.servedLkwDay);
  const served = Math.min(num(servedRaw, 0), cap);
  const requested = num(tc.requested_lkw_per_day !== undefined ? tc.requested_lkw_per_day : trafficState.requestedLkwPerDay, served);
  return {
    mode: 'coupled_traffic_state', capacity_lkw_per_day: cap,
    requested_lkw_per_day: round(requested, 6), served_lkw_per_day: round(served, 6),
    spilled_lkw_per_day: round(Math.max(0, requested - served), 6),
    capacity_utilization_pct: cap > 0 ? round(served / cap * 100, 6) : null,
    coupled_traffic_proof_available: true,
    traffic_benefit_basis: 'served_lkw_per_day'
  };
}

function computeWelfare(run, flags, ctx, costModel, metrics, faultInjection) {
  const fi = faultInjection ? String(faultInjection) : null;
  const horizon = Math.max(1, num(ctx.options && ctx.options.horizonYears,
    num(costModel && costModel.assumptions && costModel.assumptions.horizon_years && costModel.assumptions.horizon_years.value,
      num(costModel && costModel.calculator && costModel.calculator.horizon_years, 60))));
  const r = metrics.discountRate;
  const pvFactor = r > 0 ? (1 - Math.pow(1 + r, -horizon)) / r : horizon;
  const redispatchCost = num(ctx.options && ctx.options.redispatchCostEurPerMwh, num(ctx.params.redispatch_cost_eur_per_mwh, DEFAULT_OPTIONS.redispatchCostEurPerMwh));
  const redispatchHours = num(ctx.options && ctx.options.redispatchHoursPerYear, num(ctx.params.redispatch_hours_per_year, DEFAULT_OPTIONS.redispatchHoursPerYear));
  const voll = num(ctx.options && ctx.options.vollEurPerMwh, DEFAULT_OPTIONS.vollEurPerMwh);

  // Disjunkte physische Kostenbasen:
  // - Redispatch/Curtailment: Kante + Konverter + nicht ankoppelbarer Sektorüberschuss
  // - EENS: ausschließlich unserved Energie aus Inseln/Lastabwurf
  // Insel-/Bilanzabweichungen werden NICHT zusätzlich als Redispatch-Menge bepreist.
  const curtailmentTotalMw = finiteOr(run.kpis.curtailmentMw, 0);
  const edgeCurtailmentMw = finiteOr(run.kpis.edgeCurtailmentMw, 0);
  const converterCurtailmentMw = finiteOr(run.kpis.converterCurtailmentMw, 0);
  const sectorUncoupledMw = finiteOr(run.kpis.sectorUncoupledMw, 0);
  const islandImbalanceMw = finiteOr(run.kpis.islandImbalanceMw, 0);
  const nonIslandCurtailmentMw = Math.max(0, edgeCurtailmentMw + converterCurtailmentMw + sectorUncoupledMw);
  const islandDoubleCountFault = fi === 'island_double_count';
  const redispatchVolumeMw = islandDoubleCountFault ? curtailmentTotalMw : nonIslandCurtailmentMw;
  const redispatchBasisResidualMw = Math.abs((redispatchVolumeMw + islandImbalanceMw) - curtailmentTotalMw);
  const annualRedispatchMio = (redispatchVolumeMw * redispatchHours * redispatchCost) / 1e6;
  const eensMwh = finiteOr(run.eens && run.eens.eens_mwh, 0);
  const annualEensMio = (eensMwh * voll) / 1e6;

  // Fahrweg-PV: Jahresenergie = installierte MWp × Volllaststunden (nicht Snapshot-MW).
  // Der PV-Energiewert ist eine eigene private Erlöszeile und wird nicht dem Verkehrsnutzen zugeschlagen.
  const pvActive = !!(flags.traffic && flags.sector !== false);
  const pvCapacityMwp = finiteOr(run.sectorSummary.pvCapacityMwp, 0);
  const pvFullLoadHours = num(ctx.options && ctx.options.pvFullLoadHours, 950);
  const pvValueEurPerKwh = num(ctx.options && ctx.options.pvValueEurPerKwh, 0.14);
  const annualPvMio = pvActive
    ? (pvCapacityMwp * pvFullLoadHours * pvValueEurPerKwh * 1000) / 1e6
    : 0;
  const pvInTrafficFault = fi === 'pv_in_traffic';

  const annualTrafficBenefitBaseMio = flags.traffic ? metrics.traffic.annualBenefitMio : 0;
  const annualTrafficOpexMio = flags.traffic ? metrics.traffic.annualOpexMio : 0;
  const annualTrafficBenefitMio = annualTrafficBenefitBaseMio + (pvInTrafficFault && pvActive ? annualPvMio : 0);
  const annualTrafficMio = annualTrafficBenefitMio - annualTrafficOpexMio;
  const capexMio = flags.traffic ? metrics.traffic.capexMio : 0;

  // Geteilte Trassen-/Korridorkostensynergie entsteht nur im gemeinsamen Lauf (joint).
  // Fault-Injection 'shared_corridor_all_runs' weist sie fälschlich allen Netzlauf-Läufen zu.
  const sharedScopeFault = fi === 'shared_corridor_all_runs';
  const sharedScope = sharedScopeFault ? 'all_tsb_grid_runs' : 'joint_only';
  const sharedEligible = sharedScopeFault ? !!flags.tsbEdges : !!(flags.traffic && flags.tsbEdges);
  let sharedCorridorMio = 0;
  let sharedKm = 0;
  let sharedRawSumKm = 0;
  let sharedActiveEdges = 0;
  let sharedMstEdges = 0;
  if (sharedEligible) {
    const corridor = physicalTsbCorridorKm(ctx.grid && ctx.grid.tsb_hvdc_edges, ctx.stageNum);
    sharedKm = corridor.physicalKm;
    sharedRawSumKm = corridor.rawSumKm;
    sharedActiveEdges = corridor.activeEdges;
    sharedMstEdges = corridor.mstEdges;
    const cfgSyn = (ctx.grid && ctx.grid.shared_corridor_synergy) || {};
    const defaultRate = cfgSyn.default_mio_eur_per_km_year !== undefined
      ? num(cfgSyn.default_mio_eur_per_km_year, DEFAULT_OPTIONS.sharedCorridorSavingMioPerKmYear)
      : DEFAULT_OPTIONS.sharedCorridorSavingMioPerKmYear;
    const sharedRate = num(ctx.options && ctx.options.sharedCorridorSavingMioPerKmYear, defaultRate);
    sharedCorridorMio = sharedKm * sharedRate;
  }

  // P0-2: pv_energy_value ist ein privater Erlös/Transfer und nicht Teil des volkswirtschaftlichen Wohlfahrtsbarwerts W.
  const annualWelfareNetMio = annualTrafficMio - annualRedispatchMio - annualEensMio + sharedCorridorMio;
  const annualNetMio = annualWelfareNetMio;
  const annualCashNetMio = annualWelfareNetMio + annualPvMio;
  const welfareMio = annualWelfareNetMio * pvFactor - capexMio;
  const safeWelfare = round6(Number.isFinite(welfareMio) ? welfareMio : 0);
  const annualWelfareLineKeys = ['transport_benefit', 'transport_opex', 'grid_redispatch_cost', 'grid_eens_cost', 'shared_corridor_cost_synergy'];
  const pvWelfareLineKeys = ['transport_benefit', 'transport_opex', 'tsb_capex', 'grid_redispatch_cost', 'grid_eens_cost', 'shared_corridor_cost_synergy'];

  const annualLines = {
    transport_benefit: round(annualTrafficBenefitMio, 6),
    transport_opex: round(-annualTrafficOpexMio, 6),
    grid_redispatch_cost: round(-annualRedispatchMio, 6),
    grid_eens_cost: round(-annualEensMio, 6),
    shared_corridor_cost_synergy: round(sharedCorridorMio, 6),
    pv_energy_value: round(annualPvMio, 6)
  };
  const annualLineSum = round6(annualWelfareLineKeys.reduce((sum, k) => sum + num(annualLines[k], 0), 0));
  const pvLines = {
    transport_benefit: round6(annualTrafficBenefitMio * pvFactor),
    transport_opex: round6(-annualTrafficOpexMio * pvFactor),
    tsb_capex: round6(-capexMio),
    grid_redispatch_cost: round6(-annualRedispatchMio * pvFactor),
    grid_eens_cost: round6(-annualEensMio * pvFactor),
    shared_corridor_cost_synergy: round6(sharedCorridorMio * pvFactor),
    pv_energy_value: round6(annualPvMio * pvFactor)
  };
  const pvLineSum = round6(pvWelfareLineKeys.reduce((sum, k) => sum + num(pvLines[k], 0), 0));
  const pvPrivateSum = round6(num(pvLines.pv_energy_value, 0));
  const pvSumResidual = round6(safeWelfare - pvLineSum);

  const ledger = {
    annual_mio_eur_per_year: Object.assign({}, annualLines, {
      net_annual_mio_eur: round(annualNetMio, 6),
      private_revenue_mio_eur_per_year: round(annualPvMio, 6),
      total_cash_net_mio_eur_per_year: round(annualCashNetMio, 6),
      sum_of_lines_residual: round6(round(annualNetMio, 6) - annualLineSum),
      private_revenue_line_class: 'private_revenue_or_transfer'
    }),
    pv_mio_eur: Object.assign({}, pvLines, {
      sum_of_lines_mio_eur: pvLineSum,
      sum_of_welfare_lines_mio_eur: pvLineSum,
      sum_of_private_revenue_mio_eur: pvPrivateSum,
      private_revenue_line_class: 'private_revenue_or_transfer',
      welfare_excludes_private_revenue: true,
      welfare_meur: safeWelfare,
      sum_residual_meur: pvSumResidual
    }),
    pv_factor: round(pvFactor, 8),
    discount_rate: r,
    horizon_years: horizon,
    physical_bases: {
      curtailment_total_mw: round(curtailmentTotalMw, 6),
      edge_curtailment_mw: round(edgeCurtailmentMw, 6),
      converter_curtailment_mw: round(converterCurtailmentMw, 6),
      sector_uncoupled_mw: round(sectorUncoupledMw, 6),
      island_imbalance_mw: round(islandImbalanceMw, 6),
      non_island_curtailment_mw: round(nonIslandCurtailmentMw, 6),
      redispatch_volume_mw: round(redispatchVolumeMw, 6),
      redispatch_basis_residual_mw: round(redispatchBasisResidualMw, 6),
      redispatch_hours_per_year: redispatchHours,
      redispatch_cost_eur_per_mwh: redispatchCost,
      eens_volume_mwh: round(eensMwh, 6),
      eens_hours: finiteOr(run.eens && run.eens.hours, DEFAULT_OPTIONS.eensHours),
      voll_eur_per_mwh: voll,
      redispatch_formula: 'edge_curtailment_mw + converter_curtailment_mw + sector_uncoupled_mw',
      eens_formula: 'unserved_gw * 1000 * eens_hours'
    },
    pv_basis: {
      line_class: 'private_revenue_or_transfer',
      included_in_welfare_core: false,
      active: pvActive,
      capacity_mwp: round(pvCapacityMwp, 6),
      full_load_hours: pvFullLoadHours,
      value_eur_per_kwh: pvValueEurPerKwh,
      annual_generation_mwh: round(pvCapacityMwp * pvFullLoadHours, 6),
      annual_value_mio_eur_per_year: round(annualPvMio, 6)
    },
    shared_corridor_basis: {
      scope: sharedScope,
      length_mode: 'minimum_spanning_forest_physical_km',
      active_km: round(sharedKm, 6),
      raw_edge_sum_km: round(sharedRawSumKm, 6),
      active_edges: sharedActiveEdges,
      mst_edges: sharedMstEdges,
      overlap_removed_km: round(sharedRawSumKm - sharedKm, 6),
      saving_mio_per_km_year: round(num(ctx.options && ctx.options.sharedCorridorSavingMioPerKmYear, num(ctx.grid && ctx.grid.shared_corridor_synergy && ctx.grid.shared_corridor_synergy.default_mio_eur_per_km_year, DEFAULT_OPTIONS.sharedCorridorSavingMioPerKmYear)), 6),
      annual_saving_mio_eur_per_year: round(sharedCorridorMio, 6),
      sensitivity_range_mio_eur_per_km_year: (ctx.grid && ctx.grid.shared_corridor_synergy && ctx.grid.shared_corridor_synergy.range_mio_eur_per_km_year) || [0.005, 0.01, 0.02],
      headline_physical_proof_allowed: false
    },
    basis_flags: {
      traffic_benefit_includes_pv: !!(pvInTrafficFault && pvActive),
      redispatch_includes_island: islandDoubleCountFault,
      shared_corridor_scope: sharedScope
    },
    flags: {
      traffic: !!flags.traffic,
      tsb_edges: !!flags.tsbEdges,
      sector: !!(flags.sector !== false)
    }
  };

  return {
    welfare_meur: safeWelfare,
    welfare_mio_eur: safeWelfare,
    welfare: safeWelfare,
    value_meur: safeWelfare,
    W_meur: safeWelfare,
    W: safeWelfare,
    annual_net_mio_eur: round(Number.isFinite(annualNetMio) ? annualNetMio : 0, 6),
    pv_factor: round(pvFactor, 8),
    discount_rate: r,
    horizon_years: horizon,
    components: {
      traffic_net_mio_eur_per_year: round(annualTrafficMio, 6),
      redispatch_cost_mio_eur_per_year: round(annualRedispatchMio, 6),
      eens_cost_mio_eur_per_year: round(annualEensMio, 6),
      pv_revenue_mio_eur_per_year: round(annualPvMio, 6),
      pv_revenue_line_class: 'private_revenue_or_transfer',
      shared_corridor_saving_mio_eur_per_year: round(sharedCorridorMio, 6),
      capex_mio_eur: round(capexMio, 6)
    },
    ledger: ledger
  };
}

function validateAccountingLedger(costLedger, couplingRent, dW, faultInjection) {
  const tolerance = 1e-3;
  const invariants = {
    run_pv_ledger_identities: true,
    run_annual_ledger_identities: true,
    redispatch_eens_disjoint: true,
    curtailment_basis_exact: true,
    shared_corridor_only_joint: true,
    pv_value_not_in_traffic: true,
    private_revenue_not_in_welfare: true,
    coupling_identity: true,
    coupling_decomposition: true
  };
  const pvLineKeys = ['transport_benefit', 'transport_opex', 'tsb_capex', 'grid_redispatch_cost', 'grid_eens_cost', 'shared_corridor_cost_synergy'];
  const annualLineKeys = ['transport_benefit', 'transport_opex', 'grid_redispatch_cost', 'grid_eens_cost', 'shared_corridor_cost_synergy'];
  Object.keys(costLedger.runs || {}).forEach((key) => {
    const run = costLedger.runs[key];
    const pvSum = pvLineKeys.reduce((sum, line) => sum + num(run.pv_mio_eur && run.pv_mio_eur[line], 0), 0);
    if (Math.abs(num(run.welfare_meur, 0) - pvSum) > tolerance) invariants.run_pv_ledger_identities = false;
    if (num(run.pv_mio_eur && run.pv_mio_eur.welfare_excludes_private_revenue, 0) !== 1) invariants.private_revenue_not_in_welfare = false;
    if (Math.abs(num(run.pv_mio_eur && run.pv_mio_eur.private_revenue_line_class === 'private_revenue_or_transfer' ? 1 : 0, 0) - 1) > tolerance) invariants.private_revenue_not_in_welfare = false;
    const annualSum = annualLineKeys.reduce((sum, line) => sum + num(run.annual_mio_eur_per_year && run.annual_mio_eur_per_year[line], 0), 0);
    if (Math.abs(num(run.annual_net_mio_eur, 0) - annualSum) > tolerance) invariants.run_annual_ledger_identities = false;
    const bases = run.physical_bases || {};
    const basisResidual = num(bases.redispatch_basis_residual_mw, 0);
    if (Math.abs(basisResidual) > tolerance) invariants.curtailment_basis_exact = false;
    if (num(bases.island_imbalance_mw, 0) > tolerance &&
        num(bases.redispatch_volume_mw, 0) + num(bases.island_imbalance_mw, 0) > num(bases.curtailment_total_mw, 0) + tolerance) {
      invariants.redispatch_eens_disjoint = false;
    }
    const flags = run.basis_flags || {};
    if (flags.redispatch_includes_island && num(bases.island_imbalance_mw, 0) > tolerance) {
      invariants.redispatch_eens_disjoint = false;
      invariants.curtailment_basis_exact = false;
    }
    if (key !== 'joint' && Math.abs(num(run.shared_corridor_basis && run.shared_corridor_basis.annual_saving_mio_eur_per_year, 0)) > tolerance) {
      invariants.shared_corridor_only_joint = false;
    }
    if (flags.traffic_benefit_includes_pv) invariants.pv_value_not_in_traffic = false;
  });
  if (Math.abs(num(couplingRent.total_meur, 0) - (num(dW.dW_joint, 0) - (num(dW.dW_TSB, 0) + num(dW.dW_HVDC, 0)))) > tolerance) {
    invariants.coupling_identity = false;
  }
  const decomposed = num(couplingRent.cost_synergy_meur, 0) + num(couplingRent.physical_network_interaction_meur, 0) + num(couplingRent.transport_and_capex_residual_meur, 0);
  if (Math.abs(num(couplingRent.total_meur, 0) - decomposed) > tolerance ||
      Math.abs(num(couplingRent.decomposition_residual_meur, 0)) > tolerance) {
    invariants.coupling_decomposition = false;
  }
  const violations = Object.keys(invariants).filter((key) => !invariants[key]);
  return {
    ok: violations.length === 0,
    invariants: invariants,
    violations: violations,
    detected_faults: violations,
    faults_injected: faultInjection ? [String(faultInjection)] : [],
    tolerance_mio_eur: tolerance,
    unit: 'Mio. € (Barwert)',
    rules: [
      'redispatch_volume_mw = edge_curtailment_mw + converter_curtailment_mw + sector_uncoupled_mw (ohne Inselbilanz)',
      'eens_volume_mwh basiert ausschließlich auf unserved Energie; keine zusätzliche Redispatch-Bepreisung von Inseln',
      'pv_energy_value = capacity_mwp * full_load_hours * value_eur_per_kwh, private_revenue_or_transfer und NICHT im Wohlfahrtsbarwert W enthalten',
      'shared_corridor_cost_synergy nur im joint-Lauf',
      'coupling_rent_meur = dW_joint - (dW_TSB + dW_HVDC) = cost_synergy + physical_network_interaction + transport_capex_residual'
    ]
  };
}

/* --------------------------------------------------------------------------
   Öffentliche reine Funktion
   -------------------------------------------------------------------------- */
function computePowerSimulation({
  grid,
  costModel,
  trafficState,
  snapshot,
  preset,
  contingencies,
  options,
  regime,
  n1Mode
} = {}) {
  const safeGrid = grid && typeof grid === 'object' ? grid : { zones: [], ac_edges: [] };
  const safeOptions = options && typeof options === 'object' ? options : {};
  const presetInput = preset !== undefined && preset !== null ? String(preset) : 'live';
  const presetNorm = PRESETS.includes(presetInput) ? presetInput : presetInput;
  const normalizedN1Mode = String(n1Mode !== undefined ? n1Mode : (safeOptions.n1Mode || 'lodf')).toLowerCase().replace(/-/g, '_');
  const effectiveN1Mode = normalizedN1Mode === 'rebuild_b_red' || normalizedN1Mode === 'rebuild' || normalizedN1Mode === 'rebuild_bred'
    ? 'rebuild_b_red'
    : 'lodf';

  const regimeObj = (regime && typeof regime === 'object') ? regime : (typeof regime === 'number' ? { stage: regime } : {});
  const regimeNameRaw = typeof regime === 'string' ? regime.toLowerCase() : String(regimeObj.name || regimeObj.regime || 'joint').toLowerCase();
  const regimeNames = ['baseline', 'tsb_only', 'hvdc_only', 'joint'];
  const mainKey = regimeNames.includes(regimeNameRaw) ? regimeNameRaw : 'joint';

  const snapshotNorm = normalizeSnapshot(
    snapshot,
    safeGrid,
    presetNorm,
    presetNorm === 'fallback' || (regimeObj.forceFallback === true)
  );

  const baseCtx = buildGridContext(safeGrid, safeOptions, trafficState, snapshotNorm, presetNorm, regime);
  const runFlags = {
    baseline: { traffic: false, tsbEdges: false, sector: false, ac: true, gridEdges: true },
    tsb_only: { traffic: true, tsbEdges: false, sector: true, ac: true, gridEdges: true },
    hvdc_only: { traffic: false, tsbEdges: true, sector: false, ac: true, gridEdges: true },
    joint: { traffic: true, tsbEdges: true, sector: true, ac: true, gridEdges: true }
  };

  const runs = {};
  ['baseline', 'tsb_only', 'hvdc_only', 'joint'].forEach((key) => {
    const ctx = Object.assign({}, baseCtx, {
      snapshotNorm,
      preset: presetNorm,
      options: Object.assign({}, safeOptions, {
        stage: baseCtx.stageNum,
        failedEdges: Array.from(baseCtx.failedEdges),
        failedConverters: Array.from(baseCtx.failedConverters)
      }),
      failedEdges: new Set(baseCtx.failedEdges),
      failedConverters: new Set(baseCtx.failedConverters),
      trafficState: runFlags[key].traffic ? trafficState : null
    });
    const single = computeSingleRun(ctx, runFlags[key], snapshotNorm, presetNorm);
    const sectorStateForSector = runFlags[key].traffic ? single.sectorSummary : {
      servedLkwDay: 0, vehicleKmDay: 0, connectedTeuDay: 0, activeTsbKm: 0,
      pvCapacityMwp: 0, pvCapacityFactor: 0, pvGenerationMw: 0, directPvUsedMw: 0,
      pvSurplusMw: 0, batteryMwh: 0, batteryPowerMw: 0, batterySupportMw: 0,
      tractionMw: 0, craneMw: 0, mcsMw: 0, tsbLoadMw: 0, selfSupplyPct: 0, sectorNetInjectionGw: 0
    };
    single.sectorSummary = sectorStateForSector;
    runs[key] = { ctx, run: single };
  });

  const mainRun = runs[mainKey].run;
  const mainCtx = runs[mainKey].ctx;

  // N-1-Screening (LODF oder B_red-Neuaufbau)
  const screenContingencies = safeOptions.computeN1 !== false;
  const parsedContingencies = parseContingencies(contingencies, mainCtx);
  const n1ResultsById = {};
  let n1List = [];
  if (screenContingencies) {
    let specs = parsedContingencies;
    if (specs === null) {
      specs = mainRun.acMeta.filter((x) => !x.meta.failed && x.meta.included).map((x) => ({ id: x.meta.id }));
    }
    specs.forEach((spec) => {
      const type = resolveContingencyType(spec, mainCtx, mainRun);
      let result;
      if (type === 'ac_380kv') {
        result = computeN1ForAcContingency(mainRun, mainCtx, spec.id, effectiveN1Mode);
        if (!result) {
          // Unbekannte Kante: als System-Ausfall behandeln (bleibt endlich)
          result = computeN1ForSystemContingency(mainRun, mainCtx, spec.id, 'ac_380kv', effectiveN1Mode);
        }
      } else {
        result = computeN1ForSystemContingency(mainRun, mainCtx, spec.id, type, effectiveN1Mode);
      }
      if (result) {
        result.n1_mode = effectiveN1Mode;
        n1ResultsById[result.id] = result;
        n1List.push(result);
      }
    });
  }
  const n1Critical = n1List.reduce((best, r) => (!best || r.max_loading_pct > best.max_loading_pct ? r : best), null);
  const n1TotalEens = n1List.reduce((sum, r) => sum + num(r.eens_mwh, 0), 0);

  // Kontrafaktuale
  const discountRate = resolveDiscountRate(safeOptions, costModel, regimeObj);
  const trafficMetrics = deriveTrafficMetrics(trafficState, costModel, safeOptions);
  const welfareMetrics = { discountRate, traffic: trafficMetrics };
  const ledgerFaultInjection = safeOptions.ledgerFaultInjection || safeOptions.faultInjection || null;
  const counterfactualRuns = {};
  const counterfactuals = {};
  ['baseline', 'tsb_only', 'hvdc_only', 'joint'].forEach((key) => {
    const w = computeWelfare(runs[key].run, runFlags[key], runs[key].ctx, costModel, welfareMetrics, ledgerFaultInjection);
    counterfactualRuns[key] = runs[key];
    counterfactuals[key] = Object.assign({
      key,
      name: key,
      discount_rate: discountRate,
      curtailment_mw: runs[key].run.kpis.curtailmentMw,
      eens_mwh: runs[key].run.eens.eens_mwh,
      self_supply_pct: runs[key].run.kpis.selfSupplyPct
    }, w);
  });
  const trafficCoupling = deriveTrafficCoupling(trafficState, costModel);
  const welfareTrafficMode = trafficCoupling.mode === 'coupled_traffic_state' ? 'traffic_state' : 'uncoupled_stub';
  const W0 = counterfactuals.baseline.welfare_meur;
  const Wtsb = counterfactuals.tsb_only.welfare_meur;
  const Whvdc = counterfactuals.hvdc_only.welfare_meur;
  const Wjoint = counterfactuals.joint.welfare_meur;
  const dW_TSB = Wtsb - W0;
  const dW_HVDC = Whvdc - W0;
  const dW_joint = Wjoint - W0;
  const coupling_rent = dW_joint - (dW_TSB + dW_HVDC);

  // Eindeutiges, vorzeichenbehaftetes Kosten-Ledger (Barwert Mio. €) mit
  // getrennten physikalischen Basen und expliziter Kopplungsrenten-Zerlegung.
  const ledgerRuns = {};
  ['baseline', 'tsb_only', 'hvdc_only', 'joint'].forEach((key) => {
    ledgerRuns[key] = Object.assign({
      key: key,
      welfare_meur: counterfactuals[key].welfare_meur,
      annual_net_mio_eur: counterfactuals[key].annual_net_mio_eur,
      dW_vs_baseline_meur: key === 'baseline' ? 0 : round6(counterfactuals[key].welfare_meur - W0)
    }, counterfactuals[key].ledger);
  });
  const pvLineKeys = ['transport_benefit', 'transport_opex', 'tsb_capex', 'grid_redispatch_cost', 'grid_eens_cost', 'pv_energy_value', 'shared_corridor_cost_synergy'];
  const lineValue = (runKey, lineKey) => num(
    counterfactuals[runKey] && counterfactuals[runKey].ledger && counterfactuals[runKey].ledger.pv_mio_eur
      ? counterfactuals[runKey].ledger.pv_mio_eur[lineKey] : 0, 0);
  const interactionByLine = {};
  pvLineKeys.forEach((lineKey) => {
    interactionByLine[lineKey] = round6(
      lineValue('joint', lineKey) - lineValue('tsb_only', lineKey) - lineValue('hvdc_only', lineKey) + lineValue('baseline', lineKey)
    );
  });
  const costSynergyLines = ['shared_corridor_cost_synergy'];
  const physicalLines = ['grid_redispatch_cost', 'grid_eens_cost'];
  const neutralLines = ['transport_benefit', 'transport_opex', 'tsb_capex'];
  const sumInteraction = (lines) => round6(lines.reduce((sum, lineKey) => sum + num(interactionByLine[lineKey], 0), 0));
  const couplingCostSynergy = sumInteraction(costSynergyLines);
  const couplingPhysical = sumInteraction(physicalLines);
  const couplingNeutralResidual = sumInteraction(neutralLines);
  const couplingDecompositionResidual = round6(coupling_rent - (couplingCostSynergy + couplingPhysical + couplingNeutralResidual));

  const costLedgerCoupling = {
    total_meur: coupling_rent,
    cost_synergy_meur: couplingCostSynergy,
    physical_network_interaction_meur: couplingPhysical,
    physical_meur: couplingPhysical,
    transport_and_capex_residual_meur: couplingNeutralResidual,
    decomposition_residual_meur: couplingDecompositionResidual,
    identity_residual_meur: round6(coupling_rent - (dW_joint - (dW_TSB + dW_HVDC))),
    interaction_by_pv_line_mio_eur: interactionByLine,
    private_revenue_interaction_meur: round6(num(interactionByLine.pv_energy_value, 0)),
    private_revenue_excluded_from_coupling_rent: true,
    identity_formula: 'coupling_rent_meur = dW_joint - (dW_TSB + dW_HVDC)',
    decomposition_formula: 'coupling_rent_meur = cost_synergy_meur + physical_network_interaction_meur + transport_and_capex_residual_meur'
  };
  const costLedger = {
    schema_version: '2.0',
    title: 'Signed Present-Value Cost Ledger (Mio. €)',
    welfare_traffic_mode: welfareTrafficMode,
    traffic_coupling: trafficCoupling,
    headline_coupling_rent_eur: null,
    coupling_rent_sensitivity_range_mio_eur_per_km_y: [0.005, 0.01, 0.02],
    physical_coupling_proof_available: welfareTrafficMode !== 'uncoupled_stub' && trafficCoupling.coupled_traffic_proof_available === true,
    unit: 'Mio. € (Barwert, konsistenter Horizont/Diskontsatz je Lauf)',
    boundary: {
      horizon_years: counterfactuals.joint.ledger.horizon_years,
      discount_rate: discountRate,
      pv_factor: counterfactuals.joint.ledger.pv_factor,
      sign_convention: 'positive Beiträge erhöhen das Wohlfahrtsbarwert-Ledger; Kosten tragen negatives Vorzeichen',
      physical_cost_separation: 'Redispatch/Curtailment und EENS nutzen disjunkte physische Basen; Inselbilanz wird nicht doppelt als Redispatch bepreist',
      pv_separation: 'PV-Energiewert = installierte MWp × Volllaststunden × €/kWh und ist eine eigene Zeile, kein Bestandteil des Verkehrsnutzens',
      cost_synergy_separation: 'shared_corridor_cost_synergy entsteht ausschließlich im joint-Lauf und wird getrennt von physischer Netzinteraktion ausgewiesen',
      transport_capex: 'Verkehrsnutzen (CO₂ + externe Kosten), OPEX und TSB-CAPEX sind getrennte Zeilen und kappen sich in der Kopplungsrenten-Interaktion heraus'
    },
    runs: ledgerRuns,
    deltas: {
      dW_TSB: dW_TSB,
      dW_HVDC: dW_HVDC,
      dW_joint: dW_joint,
      coupling_rent_meur: coupling_rent
    },
    coupling_rent: costLedgerCoupling
  };
  const accountingGuard = validateAccountingLedger(
    costLedger,
    costLedgerCoupling,
    { dW_TSB: dW_TSB, dW_HVDC: dW_HVDC, dW_joint: dW_joint },
    ledgerFaultInjection
  );
  costLedger.invariants = accountingGuard.invariants;
  costLedger.guard = accountingGuard;

  // Main output (kompatibel zur UMD-/Browser-Schicht + M2-Felder)
  const snapshotSummary = {
    generatedAt: snapshotNorm.generated_at,
    generated_at: snapshotNorm.generated_at,
    status: snapshotNorm.status,
    source: snapshotNorm.source,
    api_version: snapshotNorm.api_version,
    fallback_reason: snapshotNorm.fallback_reason,
    show_live_badge: snapshotNorm.show_live_badge,
    reference_flow_type: snapshotNorm.reference_flow_type,
    units: snapshotNorm.units,
    sign_convention: snapshotNorm.sign_convention,
    de: snapshotNorm.de,
    countries: snapshotNorm.countries,
    reference_countries: snapshotNorm.countries
  };

  const mainCounterparty = runs.tsb_only.run; // ohne TSB-HGÜ-Adern bei aktivem Verkehr
  const reliefGw = num(mainCounterparty.kpis.congestionGw, 0) - num(mainRun.kpis.congestionGw, 0);
  const reliefMioEur = (reliefGw * 1000 * num(baseCtx.params.redispatch_cost_eur_per_mwh, DEFAULT_OPTIONS.redispatchCostEurPerMwh) *
    num(baseCtx.params.redispatch_hours_per_year, DEFAULT_OPTIONS.redispatchHoursPerYear)) / 1e6;
  const kpis = Object.assign({}, mainRun.kpis, {
    redispatchReliefGw: round(reliefGw, 3),
    redispatchReliefMioEur: round(reliefMioEur, 1)
  });

  const n1 = {
    mode: effectiveN1Mode,
    n1Mode: effectiveN1Mode,
    results: n1ResultsById,
    by_id: n1ResultsById,
    list: n1List,
    count: n1List.length,
    max_loading_pct: n1Critical ? round(n1Critical.max_loading_pct, 4) : 0,
    critical_contingency: n1Critical ? n1Critical.id : null,
    total_eens_mwh: round(n1TotalEens, 6),
    finite: n1List.every((r) => r.finite !== false)
  };

  const result = {
    schema_version: '2.0',
    version: VERSION,
    preset: presetNorm,
    stage: baseCtx.stageNum,
    year: trafficState && trafficState.year !== undefined ? trafficState.year : null,
    regime: mainKey,
    n1_mode: effectiveN1Mode,
    n1Mode: effectiveN1Mode,
    status: snapshotNorm.status,
    show_live_badge: snapshotNorm.show_live_badge,
    reference_flow_type: snapshotNorm.reference_flow_type,
    fallback_reason: snapshotNorm.fallback_reason,
    snapshot: snapshotSummary,
    liveCountries: computeLiveZoneNets(safeGrid, snapshotNorm, baseCtx.nodeIds).countries || {},
    sector: mainRun.sectorSummary,
    kpis,
    maxEdgeId: mainRun.maxEdgeId,
    maxConverterId: mainRun.maxConverterId,
    edges: mainRun.edgeResults,
    edgeList: mainRun.edgeList,
    converters: mainRun.converterResults,
    converterList: mainRun.converterList,
    nodeInjections: mainRun.nodeInjections,
    injections: mainRun.nodeInjections,
    flows: mainRun.network.flows,
    edgeFlowsGw: mainRun.network.flows,
    nodeIds: baseCtx.nodeIds,
    nodes: baseCtx.nodeIds,
    kcl: {
      residuals_gw: mainRun.kclResiduals,
      max_residual_gw: mainRun.kclMaxResidualGw,
      balanced: mainRun.kclMaxResidualGw < 1e-6
    },
    kcl_residual_gw: mainRun.kclMaxResidualGw,
    kcl_max_residual_gw: mainRun.kclMaxResidualGw,
    energy_balance: {
      total_injection_gw: round(baseCtx.nodeIds.reduce((s, id) => s + num(mainRun.nodeInjections[id], 0), 0), 12),
      adjustment_gw: round(mainRun.energyBalanceAdjustmentGw, 12),
      max_kcl_residual_gw: mainRun.kclMaxResidualGw,
      balanced: mainRun.kclMaxResidualGw < 1e-6
    },
    curtailment_mw: kpis.curtailmentMw,
    curtailment_gw: round(kpis.congestionGw, 9),
    converter_curtailment_mw: kpis.converterCurtailmentMw,
    edge_curtailment_mw: kpis.edgeCurtailmentMw,
    island_imbalance_mw: kpis.islandImbalanceMw,
    eens: mainRun.eens,
    eens_mwh: mainRun.eens.eens_mwh,
    eens_gwh: mainRun.eens.eens_gwh,
    ptdf: (() => {
      const bundle = mainRun.network.ptdfBundle;
      const slackNodes = new Set((bundle.components || []).map((c) => c.slack));
      const reducedNodeIds = baseCtx.nodeIds.filter((id) => !slackNodes.has(id));
      const reducedMatrix = bundle.edgeIds.map((eid) => reducedNodeIds.map((nid) => finiteOr(bundle.rows[eid] && bundle.rows[eid][nid], 0)));
      return {
        nodeIds: baseCtx.nodeIds,
        edgeIds: bundle.edgeIds,
        matrix: bundle.matrix,
        reducedNodeIds,
        reduced_node_ids: reducedNodeIds,
        reducedMatrix,
        reduced_matrix: reducedMatrix,
        slackNodes: Array.from(slackNodes),
        slack: slackNodes.size ? Array.from(slackNodes)[0] : null,
        rows: bundle.rows,
        finite: bundle.finite,
        method: 'B_red^-1 (PTDF)'
      };
    })(),
    n1,
    n1_results: n1ResultsById,
    contingencies: n1ResultsById,
    counterfactuals,
    counterfactual: {
      congestionGw: round(num(mainCounterparty.kpis.congestionGw, 0), 9),
      curtailmentMw: num(mainCounterparty.kpis.curtailmentMw, 0),
      welfare_meur: counterfactuals.tsb_only.welfare_meur
    },
    dW_baseline: 0,
    dW_TSB: dW_TSB,
    dW_HVDC: dW_HVDC,
    dW_joint: dW_joint,
    dW_syn: coupling_rent,
    coupling_rent_meur: coupling_rent,
    welfare_traffic_mode: welfareTrafficMode,
    traffic_coupling: trafficCoupling,
    headline_coupling_rent_eur: null,
    physical_coupling_proof_available: welfareTrafficMode !== 'uncoupled_stub' && trafficCoupling.coupled_traffic_proof_available === true,
    coupling_rent: coupling_rent,
    couplingRentMioEur: coupling_rent,
    coupling_rent_cost_synergy_meur: couplingCostSynergy,
    coupling_rent_physical_interaction_meur: couplingPhysical,
    coupling_rent_physical_meur: couplingPhysical,
    coupling_rent_transport_capex_residual_meur: couplingNeutralResidual,
    coupling_rent_decomposition_residual_meur: couplingDecompositionResidual,
    welfare_traffic_mode: welfareTrafficMode,
    traffic_coupling: trafficCoupling,
    headline_coupling_rent_eur: null,
    physical_coupling_proof_available: welfareTrafficMode !== 'uncoupled_stub' && trafficCoupling.coupled_traffic_proof_available === true,
    cost_ledger: costLedger,
    ledger: costLedger,
    double_counting_guard: accountingGuard,
    accounting_guard: accountingGuard,
    discount_rate: discountRate,
    failures: {
      powerEdges: Array.from(baseCtx.failedEdges),
      powerConverters: Array.from(baseCtx.failedConverters)
    },
    sources: safeGrid.source_ids || ['src_18', 'src_20', 'src_21', 'src_22']
  };

  // Strukturell garantiertes cbet/cbpf-Fallback-Vertragsfeld
  result.cbet_cbpf = {
    status: snapshotNorm.status,
    show_live_badge: snapshotNorm.status === 'ok',
    reference_flow_type: 'cbpf',
    reference_reason: 'physical_flow_cbpf_primary_thermal_limits',
    cbet_role: 'market_reference',
    fallback_reason: snapshotNorm.fallback_reason,
    units: snapshotNorm.units,
    sign_convention: snapshotNorm.sign_convention
  };

  return result;
}

  function solveDcPower(nodeIds, edges, injectionsInput) {
    var list = (edges || []).map(function (e) {
      var x = Math.abs(num(e.x, 0.1)) < 1e-5 ? 0.1 : Math.abs(num(e.x, 0.1));
      return {
        id: String(e.id),
        from: String(e.from),
        to: String(e.to),
        capacity: num(e.capacity, 1),
        b: 1 / x
      };
    });
    var sol = solveDcGraph(nodeIds, list, injectionsInput || {}, {});
    return {
      flows: sol.flows,
      theta: sol.theta,
      islandImbalanceGw: sol.islandImbalanceGw
    };
  }

  function run(powerGrid, freightSim, stage, presetInput, liveSnapshot, failuresInput, options) {
    if (!powerGrid || !Array.isArray(powerGrid.zones)) return null;
    var stageNum = clamp(Math.round(num(stage, 0)), 0, 9);
    var allowed = ['live', 'wind_north', 'solar_south', 'dunkelflaute'];
    var preset = allowed.indexOf(presetInput) !== -1 ? presetInput : 'live';
    var failures = failuresInput || {};
    var opts = Object.assign({}, options || {});
    opts.stage = stageNum;
    opts.computeN1 = opts.computeN1 !== undefined ? opts.computeN1 : false;
    var failedEdges = [];
    (failures.powerEdges || []).forEach(function (x) {
      var s = String(x);
      failedEdges.push(s.indexOf('power:') === 0 ? s.slice(6) : s);
    });
    if (!failedEdges.length && Array.isArray(failures.edges)) {
      failures.edges.forEach(function (x) {
        if (typeof x === 'string' && x.indexOf('power:') === 0) failedEdges.push(x.slice(6));
      });
    }
    var failedConverters = [];
    (failures.powerConverters || failures.converters || []).forEach(function (x) {
      var s = String(x);
      failedConverters.push(s.indexOf('converter:') === 0 ? s.slice(10) : s);
    });
    opts.failedEdges = failedEdges;
    opts.failedConverters = failedConverters;
    return computePowerSimulation({
      grid: powerGrid,
      costModel: opts.costModel || null,
      trafficState: freightSim || null,
      snapshot: liveSnapshot || null,
      preset: preset,
      contingencies: opts.contingencies,
      options: opts,
      regime: 'joint',
      n1Mode: opts.n1Mode || 'lodf'
    });
  }

  return {
    VERSION: VERSION,
    PRESETS: ['live', 'wind_north', 'solar_south', 'dunkelflaute'],
    DEFAULT_OPTIONS: DEFAULT_OPTIONS,
    run: run,
    powerLoadColor: powerLoadColor,
    solveDcPower: solveDcPower,
    computePowerSimulation: computePowerSimulation
  };
});
