/* ==========================================================================
   TSB Europa-Backbone – Karten-Engine (map.html)
   Leaflet-Karte, Simulation, Live-Snapshot, NUTS-2-Pull, Trassenvarianten,
   Konzept-Modal (Markdown) und GeoJSON-Export. Vanilla JS, keine Bundles.
   ========================================================================== */
(function () {
  'use strict';

  var SIM = window.TSBSimulation;
  var PG = window.TSBPowerSimulation;
  var ECON = window.TSBEconomics;
  var POWER_PRESETS = ['live', 'wind_north', 'solar_south', 'dunkelflaute'];
  var SLIDE_DURATION_MS = 6000;
  var POPUP_OPTS = { maxWidth: 340, minWidth: 270, autoPanPadding: [22, 22], className: 'tsb-popup' };
  var BASE_PULSE_SIZES = { 1: 14, 2: 24, 3: 36, 4: 52, 5: 72 };
  var TILE_SIZES = { 1: 14, 2: 16, 3: 18, 4: 21, 5: 25 };
  var DOCS = [
    { id: 'docTab01', file: '01_Konzept_und_Systemarchitektur.md', url: 'docs/01_Konzept_und_Systemarchitektur.md', label: 'Konzept & Architektur' },
    { id: 'docTab02', file: '02_Europa_Netztopologie_und_Ausbaustufen.md', url: 'docs/02_Europa_Netztopologie_und_Ausbaustufen.md', label: 'Netztopologie & Ausbaustufen' },
    { id: 'docTab03', file: '03_Konsortium_und_Governance.md', url: 'docs/03_Konsortium_und_Governance.md', label: 'Konsortium & Governance' },
    { id: 'docTab04', file: '04_Simulation_und_Wohlstandsmodell.md', url: 'docs/04_Simulation_und_Wohlstandsmodell.md', label: 'Simulation & Wohlstand' },
    { id: 'docTab05', file: '05_Detailplanung_und_Kostenmodell.md', url: 'docs/05_Detailplanung_und_Kostenmodell.md', label: 'Detailplanung & Kosten' },
    { id: 'docTab06', file: '06_Multi_Utility_und_Topologie_Trassierung.md', url: 'docs/06_Multi_Utility_und_Topologie_Trassierung.md', label: 'Multi-Utility & Geologie' },
    { id: 'docTab07', file: '07_Stromverbund_und_HGUE_Simulation.md', url: 'docs/07_Stromverbund_und_HGUE_Simulation.md', label: 'Stromverbund & HGÜ' }
  ];
  var DATA_URLS = {
    gameWorld: 'data/game_world.json',
    highways: 'data/highways.json',
    baseline: 'data/baseline_infra.json',
    network: 'data/tsb_network.json',
    liveSnapshot: 'data/live_snapshot.json',
    routes: 'data/route_variants.json',
    sources: 'data/sources.json',
    costModel: 'data/cost_model.json',
    cooperativeModel: 'data/cooperative_model.json',
    powerGrid: 'data/power_grid.json',
    nuts: 'data/nuts2_prosperity.geojson'
  };
  var TYPE_LABEL = {
    seehafen: 'Seehafen-Terminal', kv_bahnhof: 'KV-Bahnhof / GVZ',
    binnenhafen: 'Binnenhafen-Terminal', autobahn_hub: 'Super-Knoten GVZ / Autobahn-Hub'
  };
  var BAULOS0_PHASES = ['all', '0a', '0b'];
  var FOCUS_PRESETS = {
    europe: [[36.0, -5.8], [55.8, 29.2]],
    baulos0: [[48.85, 10.85], [49.48, 12.25]],
    p1: [[49.15, 12.85], [51.45, 15.1]],
    p2: [[48.75, 10.75], [50.75, 15.05]],
    p3: [[48.55, 8.85], [49.65, 11.55]],
    nuernberg: [[48.55, 9.0], [50.05, 14.7]],
    north: [[50.7, 9.0], [55.3, 22.6]],
    bohemian: [[47.6, 10.5], [51.55, 17.3]],
    iberia: [[35.8, -6.2], [44.0, 3.6]],
    balkans: [[36.8, 13.0], [48.0, 29.5]]
  };
  var FAILURE_ALIASES = {
    e_dd_prg: 'pilot:P1', dd_prg: 'pilot:P1', dresden_prag: 'pilot:P1',
    e_dd_nue: 'cell:Z1:0', e_dresden_nuernberg: 'cell:Z1:0'
  };

  function normalizeBaulos0Phase(raw) {
    var v = String(raw || '').toLowerCase();
    if (v === '0a' || v === 'a' || v === 'pilot') return '0a';
    if (v === '0b' || v === 'b' || v === 'regensburg') return '0b';
    if (v === 'all' || v === 'gesamt' || v === 'full' || v === 'both') return 'all';
    return 'all';
  }

  function normalizeSceCap(raw) {
    var n = Number(raw);
    if (Number.isFinite(n) && n > 0 && n <= 1) n = n * 100;
    if (n === 5 || n === 10 || n === 15) return n;
    return 10;
  }

  var params = new URLSearchParams(window.location.search);
  var state = {
    embed: params.get('embed') === '1' || params.get('embed') === 'true',
    focusKey: (params.get('focus') || '').toLowerCase(),
    currentStep: Math.max(0, Math.min(9, parseInt(params.get('stage') || '0', 10) || 0)),
    autoCamera: true,
    isPlaying: false,
    slideTimer: null,
    progressTimer: null,
    progressStart: 0,
    toastTimer: null,
    failureMode: false,
    labelsEnabled: true,
    nutsMode: 'ist',
    activeCorridor: 'P1',
    powerPreset: POWER_PRESETS.indexOf((params.get('power_preset') || 'live').toLowerCase()) !== -1 ? (params.get('power_preset') || 'live').toLowerCase() : 'live',
    baulos0Phase: normalizeBaulos0Phase(params.get('baulos0_phase') || 'all'),
    sceCoreCapPct: normalizeSceCap(params.get('sce_cap') || '10'),
    sceSensitivity: null,
    sceSensitivityKey: '',
    sceLedger: null,
    sceCashflowLedger: null,
    variantFilter: null,
    routeShowAll: false,
    layerVisibility: {
      water: true, rail: true, motorways: true, cells: true, crossBraces: true,
      pilots: true, hubs: true, nuts: false, routes: false, europe: false, labels: true, power: false, baulos0: true
    },
    simSettings: SIM ? Object.assign({}, SIM.DEFAULT_SETTINGS) : {},
    failures: { edges: [], terminals: [], powerEdges: [], powerConverters: [] },
    docCache: new Map(),
    docLoadToken: 0,
    modalOpen: false,
    modalTrigger: null,
    activeDoc: 0,
    nutsLayers: new Map(),
    nutsLayer: null,
    renderQueued: false,
    openPopupLayer: null,
    openPopupGenerator: null,
    i18nHookBound: false
  };

  var map, basemaps, currentBasemapKey = 'esriDark', currentBasemap;
  var layerGroups = {};
  var coopEnginePromise = null;
  var data, simResult, powerResult, catalog;
  var sourceIndex = new Map();
  var dom = {};

  /* ------------------------------------------------------------------------
     Helfer
     ------------------------------------------------------------------------ */
  function $(id) { return document.getElementById(id); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(n, digits) {
    if (n == null || !isFinite(n)) return '–';
    if (window.TSBI18n) return window.TSBI18n.formatNumber(Number(n), digits == null ? 0 : digits);
    return Number(n).toLocaleString('de-DE', { maximumFractionDigits: digits == null ? 0 : digits });
  }
  function signed(n, digits) {
    var f = fmt(Math.abs(n), digits);
    return (n > 0 ? '+' : n < 0 ? '−' : '') + f;
  }
  function toLngLat(coords) { return coords.map(function (c) { return [c[1], c[0]]; }); }
  function citeHtml(ids) {
    if (!ids || !ids.length) return '';
    var html = '';
    ids.forEach(function (id) {
      var src = sourceIndex.get(id);
      if (!src) return;
      if (src.type === 'model_assumption') html += '<span class="cite-assumption">[' + esc(tr('source_type_model_assumption', 'Modellannahme')) + ']</span> ';
      var badge = window.TSBI18n ? window.TSBI18n.sourceBadge(id) : '';
      var ctx = window.TSBI18n ? window.TSBI18n.sourceContext(id) : '';
      html += '<a class="cite" href="paper.html#quelle-' + id + '" target="_top" title="' + esc(badge + ' ' + (src.publisher || '') + ' – ' + (src.title || '') + (ctx ? ' — ' + ctx : '')) + '">[' + src.index + ']</a> ';
    });
    return html ? '<div class="popup-sources"><span>' + esc(tr('popup_quellen_prefix', 'Quellen:')) + '</span> ' + html + '</div>' : '';
  }
  function popupOpen(layer, contentOrGenerator, latlng) {
    var generator = typeof contentOrGenerator === 'function' ? contentOrGenerator : function () { return contentOrGenerator; };
    layer.unbindPopup();
    layer._tsbPopupGenerator = generator;
    layer.bindPopup(generator(), POPUP_OPTS);
    state.openPopupLayer = layer;
    state.openPopupGenerator = generator;
    if (latlng) layer.openPopup(latlng); else layer.openPopup();
  }
  function bindGeneratedTooltip(layer, generator, options) {
    layer._tsbTooltipGenerator = generator;
    layer.bindTooltip(generator(), options || { sticky: true });
    return layer;
  }
  function refreshTooltipForLayer(layer) {
    if (!layer || typeof layer._tsbTooltipGenerator !== 'function') return;
    var html = layer._tsbTooltipGenerator();
    if (typeof layer.setTooltipContent === 'function') layer.setTooltipContent(html);
    var tooltip = layer.getTooltip && layer.getTooltip();
    if (tooltip && typeof tooltip.setContent === 'function' && typeof layer.setTooltipContent !== 'function') tooltip.setContent(html);
    if (tooltip && tooltip.isOpen && tooltip.isOpen() && typeof tooltip.update === 'function') tooltip.update();
  }
  function visitLayersDeep(layer, fn) {
    if (!layer) return;
    fn(layer);
    if (typeof layer.eachLayer === 'function') {
      layer.eachLayer(function (child) { visitLayersDeep(child, fn); });
    }
  }
  function refreshAllTooltips() {
    Object.keys(layerGroups).forEach(function (key) {
      visitLayersDeep(layerGroups[key], refreshTooltipForLayer);
    });
  }
  function refreshOpenPopup() {
    if (!map) return;
    var popup = map._popup;
    if (!popup || (typeof map.hasLayer === 'function' && !map.hasLayer(popup))) return;
    if (popup.isOpen && !popup.isOpen()) return;
    var source = popup._source || state.openPopupLayer;
    var generator = (source && source._tsbPopupGenerator) || state.openPopupGenerator;
    if (typeof generator !== 'function') return;
    popup.setContent(generator());
    if (typeof popup.update === 'function') popup.update();
  }
  function refreshLayerLabels() {
    if (layerGroups.hubs && typeof layerGroups.hubs.eachLayer === 'function') {
      layerGroups.hubs.eachLayer(function (marker) {
        var terminal = marker && marker._tsbTerminal;
        if (!terminal) return;
        var el = marker.getElement && marker.getElement();
        var labelEl = el && el.querySelector && el.querySelector('.terminal-short-label');
        if (labelEl) labelEl.textContent = labelText(terminal, terminalVisual(terminal));
      });
    }
    if (layerGroups.cells && typeof layerGroups.cells.eachLayer === 'function') {
      layerGroups.cells.eachLayer(function (layer) {
        var cell = layer && layer._tsbCell;
        if (!cell) return;
        var el = layer.getElement && layer.getElement();
        var nameEl = el && el.querySelector && el.querySelector('.cell-label-name');
        if (nameEl) nameEl.textContent = cellName(cell).replace(/^Z\d+:\s*/, '');
      });
    }
  }
  function refreshLayerLanguage() {
    refreshAllTooltips();
    refreshLayerLabels();
    refreshOpenPopup();
  }
  function showToast(message, tone) {
    var el = dom.toast;
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('error', tone === 'error');
    el.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2800);
  }
  function fetchJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error(url + ': HTTP ' + res.status);
      return res.json();
    });
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function tr(key, fallback, params) { return (window.TSBI18n && window.TSBI18n.t(key, params, fallback)) || fallback || key; }
  function dataT(section, id, field, fallback) { return (window.TSBI18n && window.TSBI18n.tData(section, id, field, fallback)) || fallback; }
  function termTypeLabel(type) { return dataT('terminalTypes', type, 'label', TYPE_LABEL[type] || type); }
  function unitKm(v) { return tr('unit_km', '{value} km', { value: v }); }
  function unitMio(v) { return tr('unit_mio_eur', '{value} Mio. €', { value: v }); }
  function unitYears(v) { return tr('unit_years', '{value} J.', { value: v }); }
  function unitLkwDay(v) { return tr('unit_lkw_day', '{value} LKW/Tag', { value: v }); }
  function unitTeuDay(v) { return tr('unit_teu_day', '{value} TEU/Tag', { value: v }); }
  function approxKm(v) { return tr('value_approx_km', 'ca. {value} km', { value: v }); }
  function loadStatusLabel(pct) {
    if (pct > 115) return tr('load_status_collapse', 'Kollaps (>115 %)');
    if (pct >= 100) return tr('load_status_overloaded', 'Überlastet');
    if (pct >= 85) return tr('load_status_high', 'Hoch belastet');
    if (pct >= 70) return tr('load_status_normalized', 'Normalisiert');
    return tr('load_status_smooth', 'Flüssig / entlastet');
  }
  function powerName(obj) {
    if (!obj) return '';
    var loc = window.TSBI18n && window.TSBI18n.tData ? window.TSBI18n.tData('powerNames', obj.id, 'name', null) : null;
    if (loc) return loc;
    var lang = window.TSBI18n && window.TSBI18n.getLang ? window.TSBI18n.getLang() : 'de';
    if (lang === 'en' && obj.name_en) return obj.name_en;
    return obj.name_de || obj.name || obj.id || '';
  }
  function powerStatusLabel(pct, failed) {
    if (failed) return tr('power_status_failed', 'Ausfall');
    if (pct > 100.05) return tr('power_status_overloaded', 'Überlastet');
    if (pct >= 85) return tr('power_status_high', 'Hoch belastet');
    if (pct >= 60) return tr('power_status_normal', 'Normal');
    return tr('power_status_low', 'Flüssig');
  }
  function unitMw(v) { return tr('unit_mw', '{value} MW', { value: v }); }
  function unitGw(v) { return tr('unit_gw', '{value} GW', { value: v }); }
  function unitMwh(v) { return tr('unit_mwh', '{value} MWh', { value: v }); }
  function unitMwp(v) { return tr('unit_mwp', '{value} MWp', { value: v }); }
  function powerEdgeColor(e) {
    if (e.failed) return '#ef4444';
    if (e.overloaded) return '#ff2d95';
    if (e.type === 'ac_380kv') return e.loadPct >= 85 ? '#fb923c' : '#f59e0b';
    return e.loadPct >= 85 ? '#fbbf24' : (e.type === 'tsb_hvdc' ? '#22d3ee' : '#38bdf8');
  }
  function powerEdgeTypeLabel(e) {
    if (e.type === 'tsb_hvdc') return tr('power_badge_tsb', 'TSB-HGÜ 525 kV · Stufe {stage}', { stage: e.stage });
    if (e.type === 'hvdc') return tr('power_badge_hvdc', 'HGÜ · Bestand/NEP');
    if (e.role === 'border_coupling') return tr('power_badge_ac_border', '380-kV-Grenzkupplung');
    return tr('power_badge_ac_backbone', '380-kV-Backbone');
  }
  function countryLabel(p) {
    var code = p && (p.country_code || p.country);
    if (code && /^[A-Za-z]{2}$/.test(code)) {
      try {
        var loc = (window.TSBI18n && window.TSBI18n.getLocale && window.TSBI18n.getLocale()) || 'de-DE';
        if (typeof Intl !== 'undefined' && Intl.DisplayNames) {
          var name = new Intl.DisplayNames([loc], { type: 'region' }).of(code.toUpperCase());
          if (name && name.toUpperCase() !== code.toUpperCase()) return name;
        }
      } catch (e) { /* Fallback unten */ }
    }
    return (p && (p.country || p.country_code)) || '';
  }
  function stageTitle(stepInfo) {
    return dataT('stages', stepInfo.step != null ? stepInfo.step : state.currentStep, 'title', stepInfo.title);
  }
  function variantKey(id) { return String(id).replace(/-/g, '_'); }
  function variantText(v, field, fallback) { return tr('variant_' + variantKey(v.id) + '_' + field, fallback); }
  function variantList(v, field, items) {
    return (items || []).map(function (item, i) { return tr('variant_' + variantKey(v.id) + '_' + field + '_' + i, item); });
  }
  function terminalCapacity(t) { return tr('terminal_' + t.id + '_capacity', t.capacityText || ''); }
  function railName(r) { return tr('rail_' + r.id + '_name', r.name); }
  function railNote(r) { return tr('rail_' + r.id + '_note', r.note || ''); }
  function waterName(w) { return tr('water_' + w.id + '_name', w.name); }
  function waterKindLabel(kind) {
    var kindKeys = { 'Fluss': 'water_kind_river', 'Kanal': 'water_kind_canal', 'Fluss/Kanal': 'water_kind_river_canal' };
    return kindKeys[kind] ? tr(kindKeys[kind], kind) : kind;
  }
  function waterNote(w) { return tr('water_' + w.id + '_note', w.note || ''); }
  function seaName(s) { return tr('sea_' + s.id + '_name', s.name); }
  function seaNote(s) { return tr('sea_' + s.id + '_note', s.note || ''); }
  function cellName(c) { return tr('cell_' + c.id + '_name', c.name); }
  function cellDesc(c) { return tr('cell_' + c.id + '_desc', c.description || ''); }
  function braceName(b) { return tr('brace_' + b.id + '_name', b.name); }
  function braceNote(b) { return b.note ? tr('brace_' + b.id + '_note', b.note) : tr('brace_default_note', 'Verdichtungs-Querstrebe bzw. Zubringer des TSB-Kettenhemds.'); }
  function pilotName(p) { return tr('pilot_' + p.id + '_name', p.name); }
  function highwayName(hw) { return tr('highway_' + hw.id + '_name', hw.name); }
  function localizedNutsNote(note) {
    if (!note) return '';
    if (note.indexOf('Keine Geometrie') === 0) return tr('nuts_note_no_geometry', note);
    if (note.indexOf('Noch kein TSB-Hub') === 0) return tr('nuts_note_no_hub', note);
    if (note.indexOf('Aufhol-Impuls') === 0) return tr('nuts_note_pull', note);
    if (note.indexOf('Transitregion') === 0) return tr('nuts_note_transit_sog', note);
    if (note.indexOf('Zwischen zwei TSB-Hubs') === 0) return tr('nuts_note_between_neutral', note);
    if (note.indexOf('Im Einzugsbereich') === 0) return tr('nuts_note_local_neutral', note);
    if (note.indexOf('Außerhalb des 250-km-Radius:') === 0) return tr('nuts_note_far_sog', note);
    if (note.indexOf('Außerhalb des 250-km-Radius,') === 0) return tr('nuts_note_far_neutral', note);
    if (note.indexOf('Kein BIP/KKS') === 0) return tr('nuts_note_no_data', note);
    return note;
  }
  function updateStaticMeta() {
    var meta = document.getElementById('mapMetaDescription');
    if (meta) meta.setAttribute('content', tr('map_meta_description', meta.getAttribute('content') || ''));
  }

  /* ------------------------------------------------------------------------
     URL-Parameter
     ------------------------------------------------------------------------ */
  function applyUrlParams() {
    var layersParam = params.get('layers');
    if (layersParam != null) {
      var tokens = layersParam.toLowerCase().split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      var keys = ['water', 'rail', 'motorways', 'cells', 'crossBraces', 'pilots', 'hubs', 'nuts', 'routes', 'labels', 'power', 'baulos0'];
      keys.forEach(function (k) { state.layerVisibility[k] = false; });
      tokens.forEach(function (t) {
        if (t === 'highways' || t === 'motorways') state.layerVisibility.motorways = true;
        else if (t === 'baseline') { state.layerVisibility.rail = true; state.layerVisibility.water = true; }
        else if (t === 'terminals' || t === 'hubs') state.layerVisibility.hubs = true;
        else if (t === 'tsb') { state.layerVisibility.pilots = true; state.layerVisibility.cells = true; state.layerVisibility.crossBraces = true; }
        else if (t === 'nuts2' || t === 'nuts') state.layerVisibility.nuts = true;
        else if (t === 'routes' || t === 'variants') state.layerVisibility.routes = true;
        else if (t === 'europe' || t === 'europe_routes' || t === 'europa') state.layerVisibility.europe = true;
        else if (t === 'labels') state.layerVisibility.labels = true;
        else if (t === 'power' || t === 'strom' || t === 'grid' || t === 'hvdc' || t === 'hgv') state.layerVisibility.power = true;
        else if (t === 'baulos0' || t === 'baulos_0' || t === 'nukleus' || t === 'nucleus') state.layerVisibility.baulos0 = true;
        else if (t === 'all') keys.forEach(function (k) { state.layerVisibility[k] = true; });
      });
    }
    var baulos0Param = (params.get('baulos0') || '').toLowerCase();
    if (baulos0Param === '0' || baulos0Param === 'off' || baulos0Param === 'false') state.layerVisibility.baulos0 = false;
    else if (baulos0Param === '1' || baulos0Param === 'on' || baulos0Param === 'true' || params.get('baulos0_phase')) {
      if (layersParam == null) state.layerVisibility.baulos0 = true;
    }
    if (params.get('baulos0_phase')) state.baulos0Phase = normalizeBaulos0Phase(params.get('baulos0_phase'));
    var powerPresetParam = (params.get('power_preset') || '').toLowerCase();
    if (POWER_PRESETS.indexOf(powerPresetParam) !== -1) {
      state.powerPreset = powerPresetParam;
      if (layersParam == null) state.layerVisibility.power = true;
    }
    var nutsParam = (params.get('nuts2') || '').toLowerCase();
    if (nutsParam === 'pull' || nutsParam === 'ist') {
      state.nutsMode = nutsParam;
      state.layerVisibility.nuts = true;
    } else if (nutsParam === '0' || nutsParam === 'off') {
      state.layerVisibility.nuts = false;
    }
    var routesParam = params.get('routes');
    if (routesParam) {
      var ids = parseRoutesParam(routesParam);
      if (ids.length) {
        state.layerVisibility.routes = true;
        state.routeShowAll = ids.length === data.routes.variants.length;
        var corridors = Array.from(new Set(ids.map(function (id) {
          var v = data.routes.variants.find(function (x) { return x.id === id; });
          return v ? v.corridor : null;
        }).filter(Boolean)));
        state.activeCorridor = corridors[0] || 'P1';
        state.variantFilter = (corridors.length === 1 && ids.length === 3 && ids.every(function (id) { return id.indexOf(state.activeCorridor + '-') === 0; })) ? null : new Set(ids);
      }
    }
    var failParam = params.get('fail');
    if (failParam) {
      failParam.split(',').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (raw) {
        var ref = resolveFailToken(raw);
        if (!ref) return;
        if (ref.indexOf('terminal:') === 0) {
          var tid = ref.slice(9);
          if (state.failures.terminals.indexOf(tid) === -1) state.failures.terminals.push(tid);
        } else if (ref.indexOf('power:') === 0) {
          var peid = ref.slice(6);
          if (state.failures.powerEdges.indexOf(peid) === -1) state.failures.powerEdges.push(peid);
        } else if (ref.indexOf('converter:') === 0) {
          var pcid = ref.slice(10);
          if (state.failures.powerConverters.indexOf(pcid) === -1) state.failures.powerConverters.push(pcid);
        } else if (state.failures.edges.indexOf(ref) === -1) {
          state.failures.edges.push(ref);
        }
      });
    }
    if (state.embed) state.autoCamera = false;
    state.labelsEnabled = state.layerVisibility.labels;
  }

  function resolveFailToken(raw) {
    var t = FAILURE_ALIASES[raw.toLowerCase()] || raw;
    if (t.indexOf('pilot:') === 0 || t.indexOf('brace:') === 0 || t.indexOf('cell:') === 0 || t.indexOf('terminal:') === 0) return t;
    if (t.indexOf('power:') === 0) return 'power:' + t.slice(6);
    if (t.indexOf('hvdc:') === 0) return 'power:' + t.slice(5);
    if (t.indexOf('converter:') === 0) return 'converter:' + t.slice(10);
    if (/^P\d+[ab]?$/i.test(t)) return 'pilot:' + t.toUpperCase().replace('P4A', 'P4a').replace('P4B', 'P4b');
    if (/^B\d+$/i.test(t)) return 'brace:' + t.toUpperCase();
    if (/^[A-Z]{3}$/.test(t)) return 'terminal:' + t;
    if (data && data.powerGrid) {
      var edgeHit = (data.powerGrid.hvdc_edges || []).concat(data.powerGrid.ac_edges || [], data.powerGrid.tsb_hvdc_edges || []).some(function (e) { return e.id === t; });
      if (edgeHit) return 'power:' + t;
      var convHit = (data.powerGrid.converters || []).some(function (c) { return c.id === t; });
      if (convHit) return 'converter:' + t;
    }
    return null;
  }

  function parseRoutesParam(raw) {
    var out = [];
    raw.split(',').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (tok) {
      var t = tok.toLowerCase();
      if (t === 'all' || t === 'alle') { data.routes.variants.forEach(function (v) { out.push(v.id); }); return; }
      var m = /^(p[123])(?:_alt|_all)?$/.exec(t);
      if (m) { data.routes.variants.forEach(function (v) { if (v.corridor === m[1].toUpperCase()) out.push(v.id); }); return; }
      var m2 = /^(p[123])[-_:]?([abc])$/.exec(t);
      if (m2) { out.push(m2[1].toUpperCase() + '-' + m2[2].toUpperCase()); return; }
    });
    return Array.from(new Set(out));
  }

  /* ------------------------------------------------------------------------
     Initialisierung
     ------------------------------------------------------------------------ */
  function init() {
    updateStaticMeta();
    dom = {
      status: $('mapStatus'), statusText: $('mapStatusText'), toast: $('toast'),
      sidebar: $('sidebar'), openSidebar: $('openSidebarBtn'), closeSidebar: $('closeSidebarBtn'),
      storyCard: $('storyCard'), toggleStory: $('toggleStoryBtn'),
      timeline: $('slideshowBar'), milestones: $('milestonesGrid'), slider: $('stepSlider'),
      progressFill: $('progressFill'), playBtn: $('playBtn'), playIcon: $('playBtnIcon'), playText: $('playBtnText'),
      prevBtn: $('prevBtn'), nextBtn: $('nextBtn'), autoCamBtn: $('autoCamBtn'),
      modal: $('conceptModal'), closeModal: $('closeModalBtn'), docPanel: $('docPanel'),
      docSource: $('docSourceLabel'), modalTabs: Array.prototype.slice.call(document.querySelectorAll('.modal-tab')),
      embedTopbar: $('embedTopbar'), embedSubtitle: $('embedSubtitle'), embedStatus: $('embedStatus'), embedFullLink: $('embedFullLink'),
      variantChips: $('variantChips'), nutsLegend: $('nutsLegend'), simSection: $('simSection'),
      baulos0PhaseInfo: $('baulos0PhaseInfo'), baulos0PhaseState: $('baulos0PhaseState')
    };
    if (!window.L || !SIM || !PG) { showFatal(tr('leaflet_missing', 'Leaflet oder die Simulations-Engine konnten nicht geladen werden.')); return; }
    loadAll().then(function (loaded) {
      data = loaded;
      sourceIndex = new Map();
      (data.sources.sources || []).forEach(function (s, i) { s.index = i + 1; sourceIndex.set(s.id, s); });
      applyUrlParams();
      initMap();
      buildBasemaps();
      initLayerGroups();
      initNutsLayer();
      initStaticLayers();
      renderEuropeRoutes();
      renderRoutes();
      buildMilestones();
      syncControlsFromState();
      bindEvents();
      renderStep(false);
      if (window.TSBI18n && !state.i18nHookBound) {
        state.i18nHookBound = true;
        window.TSBI18n.onChange(function () { refreshDynamicUiForLanguage(); });
      }
      applyInitialView();
      dom.status.hidden = true;
      if (state.embed) setupEmbedMode();
      if (window.innerWidth < 960 && !state.embed) setSidebarVisible(false);
      if (window.innerWidth < 720 && !state.embed) setStoryCollapsed(true);
    }).catch(function (err) {
      if (window.console && console.error) console.error(err && err.stack ? err.stack : err);
      showFatal(err && err.message ? err.message : String(err));
    });
  }

  function loadAll() {
    var keys = Object.keys(DATA_URLS);
    return Promise.all(keys.map(function (key) { return fetchJson(DATA_URLS[key]); })).then(function (values) {
      var out = {};
      keys.forEach(function (k, i) { out[k] = values[i]; });
      if (!out.gameWorld || !Array.isArray(out.gameWorld.hubs) || out.gameWorld.hubs.length !== 195) throw new Error(tr('load_error_terminals', 'Hubs: 195 (41 Kern + 39 Erweiterung + 20 Spedition + 59 Top-100 + 25 Stützpunkte + 11 Mega/Bahn) erwartet'));
      out.terminals = out.gameWorld.hubs;
      if (!Array.isArray(out.highways) || out.highways.length !== 18) throw new Error(tr('load_error_highways', 'highways.json: 18 Autobahnen erwartet'));
      if (!out.network || !Array.isArray(out.network.stages) || out.network.stages.length !== 10) throw new Error(tr('load_error_stages', 'tsb_network.json: 10 Ausbaustufen erwartet'));
      if (!out.powerGrid || !Array.isArray(out.powerGrid.zones) || !Array.isArray(out.powerGrid.hvdc_edges)) throw new Error(tr('load_error_power', 'power_grid.json: Stromverbunddaten erwartet'));
      return out;
    });
  }

  function showFatal(message) {
    var el = dom.status || $('mapStatus');
    if (!el) return;
    el.hidden = false;
    el.classList.add('is-error');
    var hint = window.location.protocol === 'file:'
      ? tr('fatal_hint_file', 'Bitte lokal starten: <code>python3 -m http.server 8080</code> und <code>http://localhost:8080/map.html</code> öffnen (fetch() funktioniert nicht über file://).')
      : tr('fatal_hint_http', 'Bitte lokalen HTTP-Server starten: <code>python3 -m http.server 8080</code>.');
    el.innerHTML = '<strong>' + esc(tr('fatal_title', 'Karte konnte nicht geladen werden.')) + '</strong><span>' + esc(message) + '</span><span class="status-hint">' + hint + '</span>';
  }

  function initMap() {
    map = L.map('map', {
      center: [49.0, 10.5], zoom: 5, minZoom: 4, maxZoom: 16, zoomControl: false,
      attributionControl: true, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 120
    });
    L.control.zoom({ position: 'topright', zoomInTitle: tr('zoom_in', 'Vergrößern'), zoomOutTitle: tr('zoom_out', 'Verkleinern') }).addTo(map);
    map.attributionControl.setPrefix(false);
    var panes = { nuts: 405, water: 410, rail: 420, motorways: 430, cells: 440, crossBraces: 450, cellLabels: 460, pilots: 470, power: 475, baulos0: 478, routes: 480, failures: 485, baulos0Nodes: 648, powerNodes: 650 };
    Object.keys(panes).forEach(function (name) {
      var pane = map.createPane('pane-' + name);
      pane.style.zIndex = String(panes[name]);
    });
    map.on('popupopen', function (e) {
      var popup = e && e.popup;
      var source = popup && popup._source;
      if (source && typeof source._tsbPopupGenerator === 'function') {
        state.openPopupLayer = source;
        state.openPopupGenerator = source._tsbPopupGenerator;
      }
    });
    map.on('popupclose', function (e) {
      var popup = e && e.popup;
      if (popup && popup._source === state.openPopupLayer && (!map._popup || map._popup === popup)) {
        state.openPopupLayer = null;
        state.openPopupGenerator = null;
      }
    });
  }

  function buildBasemaps() {
    var base = 'https://server.arcgisonline.com/ArcGIS/rest/services';
    function canvas(name, withRef) {
      var layers = [L.tileLayer(base + '/Canvas/' + name + '_Base/MapServer/tile/{z}/{y}/{x}', { attribution: 'Tiles &copy; Esri', maxZoom: 16 })];
      if (withRef) layers.push(L.tileLayer(base + '/Canvas/' + name + '_Reference/MapServer/tile/{z}/{y}/{x}', { attribution: '', maxZoom: 16 }));
      return L.layerGroup(layers);
    }
    basemaps = {
      esriDark: canvas('World_Dark_Gray', true),
      esriLight: canvas('World_Light_Gray', true),
      esriTopo: L.tileLayer(base + '/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', { attribution: 'Tiles &copy; Esri', maxZoom: 16 }),
      esriStreet: L.tileLayer(base + '/World_Street_Map/MapServer/tile/{z}/{y}/{x}', { attribution: 'Tiles &copy; Esri', maxZoom: 16 })
    };
    currentBasemap = basemaps.esriDark.addTo(map);
  }

  function initLayerGroups() {
    ['nuts', 'water', 'rail', 'motorways', 'power', 'baulos0', 'cells', 'crossBraces', 'pilots', 'routes', 'europe', 'hubs'].forEach(function (key) {
      layerGroups[key] = L.layerGroup();
      if (state.layerVisibility[key]) layerGroups[key].addTo(map);
    });
  }

  /* ------------------------------------------------------------------------
     Statische Bestands-Layer
     ------------------------------------------------------------------------ */
  function railTooltipHtml(r, tabu) {
    return '<strong>' + esc(tr('rail_tooltip_label', 'TEN-T-Schiene:')) + '</strong> ' + esc(railName(r)) + (tabu ? '<br/><span class="tt-warn">' + esc(tr('rail_tabu_tooltip', 'Tabu-Layer · kein TSB-Ring über den Belt')) + '</span>' : '');
  }
  function railPopupHtml(r, tabu) {
    return '<div class="popup-box"><span class="popup-badge" style="background:#60a5fa22;color:#93c5fd;border:1px solid #60a5fa66;">' + esc(tr('rail_badge_baseline', 'TEN-T-Schiene · Bestand')) + (tabu ? esc(tr('rail_badge_tabu', ' · Tabu')) : '') + '</span>' +
      '<div class="popup-title">' + esc(railName(r)) + '</div><div class="popup-text">' + esc(railNote(r)) + '</div>' +
      '<div class="savings-banner' + (tabu ? ' none' : '') + '">' + esc(tabu ? tr('rail_banner_tabu', 'Kein TSB-Ring über den Fehmarnbelt – Bestandsschutz') : tr('rail_banner_general', 'Tabu-Layer: TSB ergänzt, ohne Konkurrenz aufzubauen')) + '</div>' +
      citeHtml(['src_15']) + '</div>';
  }
  function waterTooltipHtml(w) {
    var low = !!w.lowWaterRisk;
    return '<strong>' + esc(waterName(w)) + '</strong> (' + esc(waterKindLabel(w.kind)) + ')' + (low ? '<br/><span class="tt-warn">' + esc(tr('water_low_risk', '⚠ Niedrigwasser-Risiko')) + '</span>' : '');
  }
  function waterPopupHtml(w) {
    var low = !!w.lowWaterRisk;
    var wKind = waterKindLabel(w.kind);
    return '<div class="popup-box"><span class="popup-badge" style="background:#0ea5e922;color:#7dd3fc;border:1px solid #0ea5e966;">' + esc(tr('water_badge', 'Binnenwasserstraße · Bestand')) + (low ? esc(tr('water_badge_low', ' · Niedrigwasser-Risiko')) : '') + '</span>' +
      '<div class="popup-title">' + esc(waterName(w)) + '</div><div class="popup-meta-grid"><div class="popup-meta-item"><span>' + esc(tr('popup_type', 'Typ')) + '</span><strong>' + esc(wKind) + '</strong></div><div class="popup-meta-item"><span>' + esc(tr('popup_role', 'Rolle')) + '</span><strong>' + esc(tr('water_role_value', 'Tabu-Layer · Landbrücke')) + '</strong></div></div>' +
      '<div class="popup-text">' + esc(waterNote(w)) + '</div>' + (low ? '<div class="savings-banner none">' + esc(tr('water_low_banner', 'Niedrigwasser-Risiko: TSB wirkt als witterungsunabhängige Landbrücke, ersetzt die Donau aber nicht.')) + '</div>' : '') +
      citeHtml(['src_15']) + '</div>';
  }
  function seaTooltipHtml(s) {
    return '<strong>' + esc(tr('sea_tooltip_label', 'Short Sea Shipping:')) + '</strong> ' + esc(seaName(s));
  }
  function seaPopupHtml(s) {
    return '<div class="popup-box"><span class="popup-badge" style="background:#22d3ee22;color:#67e8f9;border:1px solid #22d3ee66;">' + esc(tr('sea_badge', 'Short Sea · Bestand')) + '</span>' +
      '<div class="popup-title">' + esc(seaName(s)) + '</div><div class="popup-text">' + esc(seaNote(s)) + '</div>' +
      '<div class="savings-banner">' + esc(tr('sea_banner', 'Tabu-Layer: keine Konkurrenz zu Seewegen und Fähren')) + '</div>' + citeHtml(['src_15']) + '</div>';
  }

  function initStaticLayers() {
    data.baseline.rail.forEach(function (r) {
      var tabu = r.name.indexOf('Fehmarnbelt') !== -1 || r.corridor === 'Fehmarnbelttunnel';
      var line = L.polyline(r.coords, {
        pane: 'pane-rail', color: tabu ? '#93c5fd' : '#60a5fa', weight: tabu ? 2.9 : 2.2,
        opacity: tabu ? 0.72 : 0.5, dashArray: tabu ? '3 6' : '7 7', lineCap: 'round', lineJoin: 'round'
      });
      bindGeneratedTooltip(line, function () { return railTooltipHtml(r, tabu); }, { sticky: true });
      line.on('click', function () {
        popupOpen(line, function () { return railPopupHtml(r, tabu); });
      });
      line.addTo(layerGroups.rail);
    });

    data.baseline.waterways.forEach(function (w) {
      var isCanal = w.kind.indexOf('Kanal') !== -1;
      var line = L.polyline(w.coords, {
        pane: 'pane-water', color: isCanal ? '#14b8a6' : '#0ea5e9', weight: isCanal ? 2.6 : 3.2,
        opacity: 0.56, lineCap: 'round', lineJoin: 'round'
      });
      bindGeneratedTooltip(line, function () { return waterTooltipHtml(w); }, { sticky: true });
      line.on('click', function () {
        popupOpen(line, function () { return waterPopupHtml(w); });
      });
      line.addTo(layerGroups.water);
    });

    data.baseline.shortSea.forEach(function (s) {
      var line = L.polyline(s.coords, {
        pane: 'pane-water', color: '#22d3ee', weight: 2.4, opacity: 0.56, dashArray: '2 8', lineCap: 'round'
      });
      bindGeneratedTooltip(line, function () { return seaTooltipHtml(s); }, { sticky: true });
      line.on('click', function () {
        popupOpen(line, function () { return seaPopupHtml(s); });
      });
      line.addTo(layerGroups.water);
    });
  }

  /* ------------------------------------------------------------------------
     NUTS-2-Wohlstandslayer
     ------------------------------------------------------------------------ */
  function hasGdpValue(v) {
    if (v === null || v === undefined || v === '') return false;
    var n = Number(v);
    return isFinite(n) && n > 0;
  }

  function nutsColor(mode, props) {
    var regions = simResult && simResult.prosperity ? simResult.prosperity.regions : {};
    if (mode === 'pull') {
      var r = regions[props.nuts_id];
      if (!r || r.classification === 'unclassified' || r.data_status === 'no_data') return '#64748b';
      if (r.classification === 'pull') return r.delta >= 10 ? '#34d399' : '#2dd4bf';
      if (r.classification === 'sog') return r.delta <= -10 ? '#ef4444' : '#f97316';
      return '#94a3b8';
    }
    if (!hasGdpValue(props.gdp_pps)) return '#64748b';
    var g = Number(props.gdp_pps);
    if (g < 75) return '#f97316';
    if (g < 90) return '#eab308';
    if (g < 110) return '#14b8a6';
    return '#38bdf8';
  }

  function nutsStyle(feature) {
    return {
      pane: 'pane-nuts', color: '#94a3b8', weight: 0.6, opacity: 0.35,
      fillColor: nutsColor(state.nutsMode, feature.properties),
      fillOpacity: state.nutsMode === 'pull' ? 0.30 : 0.26
    };
  }

  function nutsTooltipHtml(p) {
    var hasG = hasGdpValue(p.gdp_pps);
    return '<strong>' + esc(p.name) + '</strong> · ' + esc(countryLabel(p)) +
      (hasG ? ' · ' + esc(tr('nuts_tooltip_bip', 'BIP/KKS')) + ' ' + fmt(Number(p.gdp_pps), 1) + ' ' + esc(tr('nuts_tooltip_unit', 'PPS-Indexpunkte (EU-27=100)'))
        : ' · ' + esc(tr('nuts_no_gdp_value', 'kein EU-27-Wert')) + ' · ' + esc(tr('popup_unclassified', 'no_data / nicht klassifiziert')));
  }

  function initNutsLayer() {
    state.nutsLayer = L.geoJSON(data.nuts, {
      pane: 'pane-nuts',
      style: nutsStyle,
      onEachFeature: function (feature, layer) {
        var p = feature.properties;
        state.nutsLayers.set(p.nuts_id, layer);
        bindGeneratedTooltip(layer, function () { return nutsTooltipHtml(p); }, { sticky: true });
        layer.on('click', function () {
          popupOpen(layer, function () { return buildNutsPopup(p); });
        });
      }
    });
    state.nutsLayer.addTo(layerGroups.nuts);
  }

  function updateNutsStyles() {
    if (!state.nutsLayer) return;
    state.nutsLayer.setStyle(nutsStyle);
  }

  function updateNutsLegend() {
    var el = dom.nutsLegend;
    if (!el) return;
    if (state.nutsMode === 'ist') {
      var noData = data.nuts.features.filter(function (f) { return !hasGdpValue(f.properties && f.properties.gdp_pps); }).length;
      el.innerHTML = '<div class="nuts-legend-title">' + esc(tr('nuts_legend_ist_title', 'Ist-Wohlstand · BIP/KKS in PPS-Indexpunkten (EU-27=100)')) + '</div>' +
        '<div class="nuts-legend-row"><span class="nuts-swatch" style="background:#f97316"></span>&lt; 75<span class="nuts-swatch" style="background:#eab308"></span>75–90<span class="nuts-swatch" style="background:#14b8a6"></span>90–110<span class="nuts-swatch" style="background:#38bdf8"></span>&gt; 110<span class="nuts-swatch" style="background:#64748b"></span>' + esc(tr('nuts_legend_no_data', 'k. A. / no_data')) + ' (' + noData + ')</div>' +
        citeHtml(['src_10']) + '<div class="legend-caption">' + esc(tr('nuts_legend_ist_caption', '{count} NUTS-2-Regionen, Datenstand {year} (Eurostat tgs00006); {withData} mit Wert, {noData} no_data (nicht klassifiziert).', { count: fmt(data.nuts.feature_count), year: data.nuts.gdp_latest_year, withData: fmt(data.nuts.feature_count - noData), noData: fmt(noData) })) + '</div>';
    } else {
      var s = simResult && simResult.prosperity ? simResult.prosperity.summary : { pullRegions: 0, neutralRegions: 0, sogRegions: 0, avgDelta: 0, activeHubs: 0, classifiedRegions: 226, unclassifiedRegions: 53, totalRegions: 279 };
      el.innerHTML = '<div class="nuts-legend-title">' + esc(tr('nuts_legend_pull_title', 'TSB-Pull-Effekt (PPS-Indexpunkte) · Stufe {step}', { step: state.currentStep })) + '</div>' +
        '<div class="nuts-legend-row"><span class="nuts-swatch" style="background:#34d399"></span>' + esc(tr('nuts_legend_catchup', 'Aufhol-Impuls ≥ +4')) + '<span class="nuts-swatch" style="background:#94a3b8"></span>' + esc(tr('nuts_legend_neutral', 'neutral')) + '<span class="nuts-swatch" style="background:#f97316"></span>' + esc(tr('nuts_legend_drain', 'Sog ≤ −3')) + '<span class="nuts-swatch" style="background:#64748b"></span>' + esc(tr('nuts_legend_unclassified', 'no_data / nicht klassifiziert')) + '</div>' +
        '<div class="nuts-legend-stats"><span><strong>' + s.pullRegions + '</strong> ' + esc(tr('nuts_stat_catchup', 'Aufhol')) + '</span><span><strong>' + s.neutralRegions + '</strong> ' + esc(tr('nuts_stat_neutral', 'neutral')) + '</span><span><strong>' + s.sogRegions + '</strong> ' + esc(tr('nuts_stat_drain', 'Sog')) + '</span><span>' + esc(tr('nuts_stat_avg_delta', 'Ø Delta')) + ' <strong>' + signed(s.avgDelta, 1) + '</strong></span></div>' +
        '<div class="legend-caption">' + esc(tr('nuts_legend_pull_base', 'Klassifikationsbasis n = {n} von {total} (ohne {unclassified} no_data-Regionen); Einheit: PPS-Indexpunkte (Niveau-Effekt), keine Wachstumsrate; weiche 250-km-Rampe ±{half} km.', { n: s.classifiedRegions, total: s.totalRegions, unclassified: s.unclassifiedRegions, half: s.transitionHalfWidthKm || 50 })) + '</div>' +
        citeHtml(['src_10', 'src_16']) + '</div>';
    }
  }

  function buildNutsPopup(p) {
    var r = simResult && simResult.prosperity ? simResult.prosperity.regions[p.nuts_id] : null;
    var cls = r ? r.classification : 'neutral';
    var hasG = hasGdpValue(p.gdp_pps);
    var clsLabel = cls === 'pull' ? tr('popup_pull', 'Aufhol-Impuls') : cls === 'sog' ? tr('popup_sog', 'Abwanderungsdruck / Strohhalm') : cls === 'unclassified' ? tr('popup_unclassified', 'no_data / nicht klassifiziert') : tr('popup_neutral', 'Neutral');
    var col = cls === 'pull' ? '#34d399' : cls === 'sog' ? '#fb923c' : cls === 'unclassified' ? '#64748b' : '#cbd5e1';
    var deltaHtml = (r && r.classification !== 'unclassified' && r.delta != null) ? '<strong style="color:' + col + '">' + signed(r.delta, 1) + '</strong> <span style="display:inline;font-size:9px;color:#94a3b8">' + esc(tr('nuts_unit_short', 'PPS-Indexpunkte')) + '</span>' : '–';
    return '<div class="popup-box"><span class="popup-badge" style="background:#0ea5e922;color:#7dd3fc;border:1px solid #0ea5e966;">NUTS-2 · ' + esc(countryLabel(p)) + '</span>' +
      '<div class="popup-title">' + esc(p.name) + '</div>' +
      '<div class="popup-meta-grid">' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_bip', 'BIP/KKS (PPS-Indexpunkte, EU-27=100)')) + '</span><strong>' + (hasG ? fmt(Number(p.gdp_pps), 1) + ' · ' + esc(p.gdp_year || '–') : esc(tr('nuts_no_gdp_value', 'kein EU-27-Wert')) + ' · no_data') + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_delta', 'Pull-Delta (PPS-Indexpunkte, Niveau-Effekt)')) + '</span>' + deltaHtml + ' <span style="display:inline;font-size:9px;color:' + col + '">' + esc(clsLabel) + '</span></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_nearest_hub', 'Nächster aktiver TSB-Hub')) + '</span><strong>' + (r && r.distanceKm != null ? unitKm(fmt(r.distanceKm)) + ' · ' + esc(r.nearestHubName) : esc(tr('nuts_no_hub_active', 'noch kein Hub aktiv'))) + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_network_mass', 'Erreichbare Wirtschaftsmasse')) + '</span><strong>' + (r && cls !== 'unclassified' ? fmt(r.networkMass * 100, 1) + ' %' + (r.within250km ? esc(tr('nuts_within_250', ' · im 250-km-Radius')) : esc(tr('nuts_outside_250', ' · außerhalb 250 km'))) : '–') + '</strong></div>' +
      '</div>' +
      (r && r.note ? '<div class="popup-text">' + esc(localizedNutsNote(r.note)) + '</div>' : '') +
      '<div class="savings-banner' + (cls === 'sog' ? ' none' : '') + '">' + (r ? esc(tr('nuts_banner_order', 'Einordnung: ')) + esc(clsLabel) + (r.secondDistanceKm != null ? esc(tr('nuts_second_hub', ' · zweitnächster Hub ')) + unitKm(fmt(r.secondDistanceKm)) : '') : esc(tr('nuts_no_data', 'Keine Daten'))) + '</div>' +
      citeHtml(['src_10', 'src_16']) + '</div>';
  }

  function updateNutsMode(mode) {
    state.nutsMode = mode === 'pull' ? 'pull' : 'ist';
    ['ist', 'pull'].forEach(function (m) {
      var btn = $('nutsMode' + (m === 'ist' ? 'Ist' : 'Pull'));
      if (!btn) return;
      var active = state.nutsMode === m;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    updateNutsStyles();
    updateNutsLegend();
  }

  /* ------------------------------------------------------------------------
     Trassenvarianten
     ------------------------------------------------------------------------ */
  function visibleVariantIds() {
    var out = [];
    data.routes.variants.forEach(function (v) {
      if (state.routeShowAll) { out.push(v.id); return; }
      if (v.corridor !== state.activeCorridor) return;
      if (!state.variantFilter || state.variantFilter.has(v.id)) out.push(v.id);
    });
    return out;
  }

  function routeTooltipHtml(v) {
    var vLabel = dataT('variants', v.id, 'label', v.label);
    return '<strong>' + esc(vLabel) + '</strong><br/>' + esc(unitKm(fmt(v.length_km)) + ' · ' + tr('route_tooltip_capex', 'CAPEX {value}', { value: unitMio(fmt(v.capex_base_mio_eur)) }) + ' · ' + tr('route_tooltip_duration', '{value} Bauzeit', { value: unitYears(fmt(v.construction_years, 1)) }));
  }

  function renderRoutes() {
    layerGroups.routes.clearLayers();
    var ids = visibleVariantIds();
    data.routes.variants.forEach(function (v) {
      if (ids.indexOf(v.id) === -1) return;
      var line = L.polyline(v.coords, {
        pane: 'pane-routes', color: v.color, weight: v.variant === 'C' ? 3.4 : 4.2, opacity: 0.94,
        dashArray: v.dash_array || null, lineCap: 'round', lineJoin: 'round', className: 'route-variant-line'
      });
      bindGeneratedTooltip(line, function () { return routeTooltipHtml(v); }, { sticky: true });
      line.on('click', function (e) {
        popupOpen(line, function () { return buildRoutePopup(v); }, e.latlng);
      });
      line.addTo(layerGroups.routes);
    });
    updateCounts();
    updateVariantControls();
    updateEmbedTopbar();
  }

  function renderEuropeRoutes() {
    if (!layerGroups.europe) return;
    layerGroups.europe.clearLayers();
    if (!data.gameWorld || !Array.isArray(data.gameWorld.routes)) return;
    var solverById = new Map();
    ((data.gameWorld.solver_summary && data.gameWorld.solver_summary.ranked_routes) || []).forEach(function (r) {
      solverById.set(r.id, r);
    });
    data.gameWorld.routes.forEach(function (route) {
      if (!Array.isArray(route.coords) || route.coords.length < 2) return;
      var sr = solverById.get(route.id) || null;
      var verdict = sr ? sr.verdict : 'not_prioritized';
      var color = verdict === 'prioritize' ? '#15803d' : (verdict === 'conditional' ? '#d97706' : '#94a3b8');
      var line = L.polyline(toLngLat(route.coords), {
        pane: 'pane-routes', color: color, weight: verdict === 'prioritize' ? 3 : 2,
        opacity: 0.62, dashArray: route.mode === 'sea_link' ? '4 6' : null,
        lineCap: 'round', lineJoin: 'round', className: 'europe-world-route'
      });
      var verdictLabel = verdict === 'prioritize'
        ? tr('europe_badge_prioritize', 'priorisiert')
        : (verdict === 'conditional' ? tr('europe_badge_conditional', 'bedingt') : tr('europe_badge_not_prioritized', 'nicht priorisiert'));
      bindGeneratedTooltip(line, function () {
        return '<strong>' + esc(route.name) + '</strong><br/>' + esc(route.chapter || '') + ' · ' + esc(unitKm(fmt(route.km))) +
          (sr ? '<br/>' + esc(verdictLabel) + ' · ' + fmt(sr.served_trucks_day || 0) + ' LKW/Tag · ' + tr('europe_route_econ_meta', 'Kostendeckung {coverage} % · Saldo {saldo} Mio. €', { coverage: fmt((sr.bcr || 0) * 100, 0), saldo: signed(sr.nki_mio_eur || 0, 0) }) : '');
      }, { sticky: true });
      line.on('click', function (e) {
        popupOpen(line, function () {
          var html = '<div class="popup-box"><span class="popup-badge" style="background:' + color + '22;color:' + color + ';border:1px solid ' + color + '66;">' + esc(verdictLabel) + '</span>' +
            '<div class="popup-title">' + esc(route.name) + '</div>' +
            '<div class="popup-meta-grid">' +
            '<div class="popup-meta-item"><span>' + esc(tr('popup_len', 'Länge')) + '</span><strong>' + esc(unitKm(fmt(route.km))) + '</strong></div>' +
            '<div class="popup-meta-item"><span>' + esc(tr('popup_route', 'Relation')) + '</span><strong>' + esc((route.from || '') + ' → ' + (route.to || '')) + '</strong></div>' +
            (sr ? '<div class="popup-meta-item"><span>' + esc(tr('map_layer_europe_name', 'Europa-Korridore')) + '</span><strong>' + fmt(sr.served_trucks_day || 0) + ' LKW/Tag</strong></div>' +
              '<div class="popup-meta-item"><span>' + esc(tr('europe_route_econ_meta', 'Kostendeckung {coverage} % · Saldo {saldo} Mio. €', { coverage: '', saldo: '' }).split('·')[0].replace('{coverage}', '').trim()) + '</span><strong>' + fmt((sr.bcr || 0) * 100, 0) + ' % · ' + signed(sr.nki_mio_eur || 0, 0) + ' Mio. €</strong></div>' : '') +
            '</div>' +
            '<div class="savings-banner none">' + esc(route.note || '') + '</div>' +
            citeHtml(route.source_ids || []) + '</div>';
          return html;
        }, e.latlng);
      });
      line.addTo(layerGroups.europe);
    });
    updateCounts();
  }

  function buildRoutePopup(v) {
    var modeLabel = v.mode === 'tsb' ? 'TSB' : v.mode === 'rail' ? tr('popup_rail_ref', 'Schienen-Referenz') : tr('popup_road_ref', 'Straße + Schiene');
    var vLabel = dataT('variants', v.id, 'label', v.label);
    var vName = dataT('variants', v.id, 'name', v.name);
    var vGeo = dataT('variants', v.id, 'geology_advantage', v.geology_advantage || '');
    var vPlanning = variantText(v, 'planning_status', v.planning_status);
    var vAssessment = variantText(v, 'planning_assessment', v.planning_assessment);
    var pros = variantList(v, 'pros', v.pros).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');
    var cons = variantList(v, 'cons', v.cons).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');
    return '<div class="popup-box popup-route"><span class="popup-badge" style="background:' + v.color + '22;color:' + v.color + ';border:1px solid ' + v.color + '66;">' + esc(v.id) + ' · ' + esc(modeLabel) + '</span>' +
      '<div class="popup-title">' + esc(vName) + '</div>' +
      '<div class="popup-meta-grid">' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_len', 'Länge')) + '</span><strong>' + esc(unitKm(fmt(v.length_km))) + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_gradient', 'max. Steigung / Radius')) + '</span><strong>' + fmt(v.max_gradient_pct, 1) + ' % · ' + fmt(v.min_radius_m) + ' m</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_capex', 'CAPEX Basis (Bandbreite)')) + '</span><strong>' + esc(tr('popup_capex_range', '{base} Mio. € ({low}–{high})', { base: fmt(v.capex_base_mio_eur), low: fmt(v.capex_low_mio_eur), high: fmt(v.capex_high_mio_eur) })) + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_time', 'Bauzeit / Tunnel')) + '</span><strong>' + esc(unitYears(fmt(v.construction_years, 1)) + ' · ' + unitKm(fmt(v.tunnel_km, 1))) + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_radius', 'Genutzter Mindestradius')) + '</span><strong>' + fmt(v.min_radius_used_m != null ? v.min_radius_used_m : v.min_radius_m) + ' m</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_tunnel_avoided', 'Vermiedener Tunnel (ggü. C)')) + '</span><strong>' + esc(unitKm(fmt(v.tunnel_avoided_km || 0, 1))) + '</strong></div>' +
      '</div>' +
      '<div class="popup-text"><strong>' + esc(tr('popup_geology', 'Geologie-Vorteil')) + ':</strong> ' + esc(vGeo) + '</div>' +
      '<div class="popup-text"><strong>' + esc(tr('popup_planning', 'Planungsrecht')) + ':</strong> ' + esc(vPlanning) + ' <em>' + esc(vAssessment) + '</em></div>' +
      '<div class="route-procon"><div><span>' + esc(tr('popup_pros', 'Chancen')) + '</span><ul>' + pros + '</ul></div><div><span>' + esc(tr('popup_cons', 'Risiken')) + '</span><ul>' + cons + '</ul></div></div>' +
      '<div class="savings-banner">' + esc(tr('popup_capex_risk', 'CAPEX+25 %: {value} Mio. €', { value: fmt(v.capex_with_risk_buffer_mio_eur) })) + '</div>' +
      citeHtml(v.source_ids) + '</div>';
  }

  function updateVariantControls() {
    Array.prototype.forEach.call(document.querySelectorAll('.variant-btn'), function (btn) {
      var active = !state.routeShowAll && btn.dataset.corridor === state.activeCorridor;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (!dom.variantChips) return;
    var opts = data.routes.variants.filter(function (v) { return v.corridor === state.activeCorridor; });
    dom.variantChips.innerHTML = '';
    opts.forEach(function (v) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'variant-chip' + ((!state.variantFilter || state.variantFilter.has(v.id)) ? ' active' : '');
      btn.style.setProperty('--chip-color', v.color);
      btn.dataset.variantId = v.id;
      var chipLabel = v.variant === 'A' ? tr('variant_chip_a', 'Bündelung') : v.variant === 'B' ? tr('variant_chip_b', 'Kontur-Trasse') : v.mode === 'rail' ? tr('variant_chip_c_rail', 'NBS-Schiene') : tr('variant_chip_c_road', 'Straßen-/Schienenausbau');
      btn.textContent = v.variant + ' · ' + chipLabel;
      btn.title = dataT('variants', v.id, 'name', v.name) + ' (' + unitKm(fmt(v.length_km)) + ', ' + unitMio(fmt(v.capex_base_mio_eur)) + ')';
      btn.addEventListener('click', function () {
        if (state.variantFilter && state.variantFilter.size === 1 && state.variantFilter.has(v.id)) {
          state.variantFilter = null;
        } else {
          state.variantFilter = new Set([v.id]);
        }
        state.routeShowAll = false;
        setLayerVisibility('routes', true);
        renderRoutes();
      });
      dom.variantChips.appendChild(btn);
    });
  }

  /* ------------------------------------------------------------------------
     Basiskarte / Fokus
     ------------------------------------------------------------------------ */
  function applyInitialView() {
    if (state.focusKey && FOCUS_PRESETS[state.focusKey]) {
      fitFocus(FOCUS_PRESETS[state.focusKey], false);
    } else if (!state.embed) {
      fitFocus(FOCUS_PRESETS.europe, false);
    }
  }

  function fitFocus(bounds, animate) {
    var opt = { paddingTopLeft: [16, 14], paddingBottomRight: [16, 14], animate: !!animate, duration: 1.0 };
    if (!state.embed) {
      var narrow = window.innerWidth <= 960;
      var sbOpen = !dom.sidebar.classList.contains('collapsed');
      opt.paddingTopLeft = [narrow ? 16 : (sbOpen ? 372 : 18), 22];
      opt.paddingBottomRight = [narrow ? 16 : (window.innerWidth >= 1180 ? 402 : 376), 170];
    }
    if (animate) map.flyToBounds(bounds, opt); else map.fitBounds(bounds, opt);
  }

  function flyToStage(stepInfo) {
    if (!stepInfo.bounds || !state.autoCamera) return;
    if (state.embed) return;
    fitFocus(stepInfo.bounds, true);
  }

  /* ------------------------------------------------------------------------
     Simulation & Rendering
     ------------------------------------------------------------------------ */
  function recompute() {
    simResult = SIM.run(data, state.currentStep, state.simSettings, state.failures, data.liveSnapshot);
    simResult.prosperity = SIM.computeProsperity(data.nuts, simResult, data);
    catalog = SIM.buildCatalog(data, state.currentStep);
    powerResult = PG ? PG.run(data.powerGrid, simResult, state.currentStep, state.powerPreset, data.liveSnapshot, state.failures) : null;
  }

  function renderStep(shouldFly) {
    recompute();
    var step = state.currentStep;
    var stepInfo = data.network.stages[step];
    renderMotorways(step);
    renderCells(step);
    renderCrossBraces(step);
    renderPilots(step);
    renderPower();
    renderBaulos0();
    renderFailureOverlay();
    renderTerminals();
    updateKpis(stepInfo);
    updateNutsStyles();
    updateNutsLegend();
    updatePowerUI();
    renderSceDashboard();
    updateSimUI();
    updateTimelineUI();
    updateCounts();
    updateEmbedTopbar();
    if (shouldFly && state.autoCamera) flyToStage(stepInfo);
  }

  function isRefFailed(ref) {
    if (!catalog || !simResult) return false;
    var id = catalog.byRef.get(ref);
    return !!(id && simResult.edges[id] && simResult.edges[id].failed);
  }
  function edgeForRef(ref) {
    if (!catalog) return null;
    var id = catalog.byRef.get(ref);
    return id ? simResult.edges[id] : null;
  }

  function motorwayTooltipHtml(hw, m) {
    return '<strong>' + esc(highwayName(hw)) + '</strong><br/>' + esc(tr('mw_tooltip_load', 'Auslastung {year}: ', { year: m.year })) + '<strong>' + m.withTsbLoad + ' %</strong> (' + esc(unitLkwDay(fmt(m.withTsbLkw))) + ')' +
      (m.trend === 'worsened' ? '<br/><span class="tt-warn">' + esc(tr('mw_warn_funnel', '⚠ zusätzlich belastet (Trichter-Effekt)')) + '</span>' : '') +
      (m.overloadedEdgeCount ? '' : '');
  }

  function renderMotorways(step) {
    layerGroups.motorways.clearLayers();
    data.highways.forEach(function (hw) {
      var m = simResult.motorways[hw.id];
      var weight = Math.max(3.0, Math.min(7.8, 2.2 + (m.withTsbLkw / 5400)));
      var line = L.polyline(hw.coords, {
        pane: 'pane-motorways', color: m.color, weight: weight, opacity: 0.86, lineCap: 'round', lineJoin: 'round'
      });
      line.on('mouseover', function () { line.setStyle({ weight: weight + 2.4, opacity: 1 }); });
      line.on('mouseout', function () { line.setStyle({ weight: weight, opacity: 0.86 }); });
      bindGeneratedTooltip(line, function () {
        var mm = simResult && simResult.motorways[hw.id];
        return mm ? motorwayTooltipHtml(hw, mm) : '';
      }, { sticky: true });
      line.on('click', function (e) {
        var mm = simResult && simResult.motorways[hw.id];
        if (!mm) return;
        popupOpen(line, function () {
          var curr = simResult && simResult.motorways[hw.id];
          return curr ? buildMotorwayPopup(hw, curr) : '';
        }, e.latlng);
      });
      line.addTo(layerGroups.motorways);
    });
  }

  function buildMotorwayPopup(hw, m) {
    var noPct = Math.min(100, Math.round(m.noTsbLoad / 170 * 100));
    var withPct = Math.min(100, Math.round(m.withTsbLoad / 170 * 100));
    var edge = m.anchorEdgeId ? simResult.edges[m.anchorEdgeId] : null;
    var statusLabel = loadStatusLabel(m.withTsbLoad);
    var routeNote = m.routeType === 'rerouted' ? tr('mw_route_rerouted', 'N-1-Umleitung über Nachbarkanten der Raute') :
      m.routeType === 'spilled' ? tr('mw_route_spilled', 'Keine TSB-Route verfügbar – Fluss fällt auf die Autobahn zurück') :
      edge ? esc(tr('mw_route_anchor', 'Ankerkante: {label} ({util} % ausgelastet)', { label: edge.label, util: fmt(edge.utilizationPct, 1) })) : tr('mw_route_none', 'Keine aktive TSB-Kante zugeordnet');
    var extraParts = [];
    if (m.funnelLkw > 0) extraParts.push(tr('mw_extra_funnel', 'Trichter +{value}', { value: fmt(m.funnelLkw) }));
    if (m.backpressureLkw > 0) extraParts.push(tr('mw_extra_backpressure', 'Backpressure +{value}', { value: fmt(m.backpressureLkw) }));
    if (m.reboundLkw > 0) extraParts.push(tr('mw_extra_rebound', 'Rebound +{value}', { value: fmt(m.reboundLkw) }));
    var trendBanner = m.trend === 'worsened'
      ? '<div class="savings-banner none">' + esc(tr('mw_banner_worsened', 'Zusätzlich belastet: +{delta} LKW/Tag durch {parts} (Trichter-Effekt)', { delta: fmt(m.withTsbLkw - m.noTsbLkw), parts: extraParts.join(' · ') })) + '</div>'
      : '<div class="savings-banner' + (m.savedLkw <= 0 ? ' none' : '') + '">' + (m.savedLkw > 0
        ? esc(tr('mw_banner_relief', 'Entlastung: −{saved} LKW/Tag (−{pct} %)', { saved: fmt(m.savedLkw), pct: fmt(m.effectiveReliefPct) }))
        : esc(tr('mw_banner_no_relief', 'Keine Netto-Entlastung in dieser Konstellation'))) + '</div>';
    return '<div class="popup-box popup-motorway">' +
      '<span class="popup-badge" style="background:' + m.color + '25;color:' + m.color + ';border:1px solid ' + m.color + '66;">' + esc(tr('mw_badge', 'Autobahn · {status}', { status: statusLabel })) + (m.trend === 'worsened' ? esc(tr('mw_badge_worsened_suffix', ' · zusätzlich belastet')) : '') + '</span>' +
      '<div class="popup-title">' + esc(highwayName(hw)) + '</div>' +
      '<div class="popup-meta-grid">' +
      '<div class="popup-meta-item"><span>' + esc(tr('mw_base_2026', 'Basis 2026')) + '</span><strong>' + esc(unitLkwDay(fmt(hw.baseLkw)) + ' · ' + hw.baseLoad2026 + ' %') + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('mw_live_factor', 'Live-Faktor {year}', { year: m.year })) + '</span><strong>' + fmt(m.liveDamping, 2) + esc(m.liveDamping < 1 ? tr('mw_live_works_suffix', ' (Baustellen/Warnungen)') : tr('mw_live_no_deduction_suffix', ' (kein Abzug)')) + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('mw_without_tsb_year', 'Ohne TSB ({year})', { year: m.year })) + '</span><strong>' + esc(unitLkwDay(fmt(m.noTsbLkw)) + ' · ' + m.noTsbLoad + ' %') + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('mw_with_tsb_year', 'Mit TSB ({year})', { year: m.year })) + '</span><strong>' + esc(unitLkwDay(fmt(m.withTsbLkw)) + ' · ' + m.withTsbLoad + ' %') + '</strong></div>' +
      '</div>' +
      '<div class="bar-section">' +
      '<div class="bar-block"><div class="bar-row-label"><span>' + esc(tr('mw_without_tsb_year', 'Ohne TSB ({year})', { year: m.year })) + '</span><strong style="color:' + SIM.loadColor(m.noTsbLoad) + '">' + m.noTsbLoad + ' %</strong></div><div class="bar-track"><div class="bar-fill" style="width:' + noPct + '%;background:' + SIM.loadColor(m.noTsbLoad) + ';"></div><span class="bar-threshold"></span></div><div class="bar-caption">' + esc(unitLkwDay(fmt(m.noTsbLkw)) + ' · ' + loadStatusLabel(m.noTsbLoad)) + '</div></div>' +
      '<div class="bar-block"><div class="bar-row-label"><span>' + esc(tr('mw_with_tsb_backbone_year', 'Mit TSB-Backbone ({year})', { year: m.year })) + '</span><strong style="color:' + m.color + '">' + m.withTsbLoad + ' %</strong></div><div class="bar-track"><div class="bar-fill" style="width:' + withPct + '%;background:' + m.color + ';"></div><span class="bar-threshold"></span></div><div class="bar-caption">' + esc(unitLkwDay(fmt(m.withTsbLkw)) + ' · ' + statusLabel) + '</div></div>' +
      '</div>' +
      '<div class="popup-meta-grid">' +
      '<div class="popup-meta-item"><span>' + esc(tr('mw_shifted_flow', 'Verlagerter Fluss')) + '</span><strong>' + esc(unitLkwDay(fmt(m.servedLkw))) + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('mw_extra_parts_label', 'Trichter / Backpressure / Rebound')) + '</span><strong>+' + fmt(m.funnelLkw) + ' / +' + fmt(m.backpressureLkw) + ' / +' + fmt(m.reboundLkw) + '</strong></div>' +
      '</div>' +
      '<div class="popup-text">' + routeNote + (m.spilledLkw > 0 ? esc(tr('mw_spill_suffix', ' · Rückfall auf Straße: {value} LKW/Tag', { value: fmt(m.spilledLkw) })) : '') + '</div>' +
      trendBanner + '<div class="popup-sources">' + citeHtml(['src_15', 'src_09']) + '</div></div>';
  }

  function renderFailureOverlay() {
    // rote gestrichelte Sperrung für ausgefallene physikalische Kanten (fixe Pane)
    if (!state.failureOverlay) {
      state.failureOverlay = L.layerGroup().addTo(map);
    }
    state.failureOverlay.clearLayers();
    Object.keys(simResult.edges).forEach(function (id) {
      var e = simResult.edges[id];
      if (!e.failed) return;
      var line = L.polyline(e.coords, {
        pane: 'pane-failures', color: '#ef4444', weight: 4.2, opacity: 0.95, dashArray: '3 7', lineCap: 'round', interactive: false
      });
      line.addTo(state.failureOverlay);
    });
  }

  function nearestSegmentIndex(coords, latlng) {
    var best = 0, bestD = Infinity;
    var p = [latlng.lat, latlng.lng];
    for (var i = 0; i < coords.length - 1; i++) {
      var mid = [(coords[i][0] + coords[i + 1][0]) / 2, (coords[i][1] + coords[i + 1][1]) / 2];
      var d = SIM.haversineKm(p, mid);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  function cellTooltipHtml(c) {
    return '<strong>' + esc(cellName(c)) + '</strong><br/>' + esc(tr('cell_tooltip', 'Makro-Raute · Stufe {step} · Umfang ca. {km} km', { step: c.step, km: fmt(c.km) })) + (state.failureMode ? '<br/><span class="tt-warn">' + esc(tr('cell_tooltip_failure_mode', 'Störungsmodus: Klick auf eine Kante schaltet den Ausfall um')) + '</span>' : '');
  }
  function cellLabelTooltipHtml(c) {
    return '<strong>' + esc(cellName(c)) + '</strong><br/>' + esc(state.failureMode ? tr('cell_label_tooltip_failure', 'Störungsmodus: Kante der Raute anklicken (N-1)') : tr('cell_label_tooltip', 'Klick öffnet Details zur Raute'));
  }

  function cellPopup(c) {
    var activeEdges = Object.keys(simResult.edges).filter(function (id) { return simResult.edges[id].layer === c.id && simResult.edges[id].refs.some(function (r) { return r.indexOf('cell:' + c.id + ':') === 0; }); });
    var failed = activeEdges.filter(function (id) { return simResult.edges[id].failed; }).length;
    var overloaded = activeEdges.filter(function (id) { return simResult.edges[id].overloaded; }).length;
    return '<div class="popup-box"><span class="popup-badge" style="background:' + c.color + '25;color:' + c.color + ';border:1px solid ' + c.color + '66;">' + esc(tr('cell_badge', 'Makro-Raute · Stufe {step} · ungefüllt', { step: c.step })) + '</span>' +
      '<div class="popup-title">' + esc(cellName(c)) + '</div>' +
      '<div class="popup-meta-grid"><div class="popup-meta-item"><span>' + esc(tr('cell_perimeter', 'Umfang')) + '</span><strong>' + esc(approxKm(fmt(c.km))) + '</strong></div><div class="popup-meta-item"><span>' + esc(tr('cell_edge_status', 'Kantenstatus')) + '</span><strong>' + esc(tr('cell_edge_status_value', '{edges} Kanten · {failed} Ausfall · {overloaded} überlastet', { edges: activeEdges.length, failed: failed, overloaded: overloaded })) + '</strong></div></div>' +
      '<div class="popup-text">' + esc(cellDesc(c)) + '</div>' +
      '<div class="savings-banner' + (failed > 0 ? ' none' : '') + '">' + esc(failed > 0 ? tr('cell_banner_failed', 'N-1-Störung aktiv: Umleitung über die übrigen Ringkanten') : tr('cell_banner_ok', 'N-1-redundante Kettenhemd-Zelle · fillOpacity 0 · keine Flächenbelegung')) + '</div>' +
      citeHtml(['src_15']) + '</div>';
  }

  function renderCells(step) {
    layerGroups.cells.clearLayers();
    data.network.cells.forEach(function (c) {
      if (c.step > step) return;
      var isNew = c.step === step;
      var cName = cellName(c);
      var poly = L.polygon(c.coords, {
        pane: 'pane-cells', color: c.color, weight: isNew ? 3.8 : 2.2, opacity: isNew ? 1 : 0.72,
        dashArray: isNew ? null : '8 6', fill: false, fillOpacity: 0, interactive: true, className: isNew ? 'cell-new' : ''
      });
      bindGeneratedTooltip(poly, function () { return cellTooltipHtml(c); }, { sticky: true });
      poly.on('click', function (e) {
        if (state.failureMode) {
          var idx = nearestSegmentIndex(c.coords, e.latlng);
          toggleFailureRef('cell:' + c.id + ':' + idx);
          return;
        }
        popupOpen(poly, function () { return cellPopup(c); }, e.latlng);
      });
      poly.addTo(layerGroups.cells);

      var labelIcon = L.divIcon({
        className: 'cell-label-icon',
        html: '<div class="cell-label' + (isNew ? ' is-new' : '') + '" style="--cell-color:' + c.color + ';"><span class="cell-label-id">' + c.id + '</span><span class="cell-label-name">' + esc(cName.replace(/^Z\d+:\s*/, '')) + '</span></div>',
        iconSize: [0, 0]
      });
      var label = L.marker(c.labelPos, { icon: labelIcon, pane: 'pane-cellLabels', keyboard: false, interactive: true, zIndexOffset: isNew ? 200 : 0 });
      label._tsbCell = c;
      bindGeneratedTooltip(label, function () { return cellLabelTooltipHtml(c); }, { direction: 'top', offset: [0, -10] });
      label.on('click', function () {
        if (state.failureMode) {
          showToast(tr('cell_toast_click_edge', 'Bitte auf eine Kante der Raute klicken, um sie ausfallen zu lassen.'), 'error');
          return;
        }
        popupOpen(label, function () { return cellPopup(c); });
      });
      label.addTo(layerGroups.cells);
    });
  }

  function braceTooltipHtml(b) {
    var es = edgeForRef('brace:' + b.id);
    var failed = es && es.failed;
    return '<strong>' + esc(braceName(b)) + '</strong><br/>' + esc(tr('brace_tooltip', 'Querstrebe/Zubringer · Stufe {step} · ca. {km} km', { step: b.step, km: fmt(b.km) })) + (failed ? '<br/><span class="tt-warn">' + esc(tr('failure_suffix_tooltip', 'AUSFALL (N-1-Störungstest)')) + '</span>' : '');
  }
  function buildBracePopup(b) {
    var es = edgeForRef('brace:' + b.id);
    var failed = es && es.failed;
    var edgeLoad = es ? tr('edge_load_value', '{load} / {capacity} LKW · {util} %', { load: fmt(es.loadLkw), capacity: fmt(es.capacityLkw), util: fmt(es.utilizationPct, 1) }) : '–';
    return '<div class="popup-box"><span class="popup-badge" style="background:#fbbf2422;color:#fbbf24;border:1px solid #fbbf2466;">' + esc(tr('brace_badge', 'Querstrebe/Zubringer · Stufe {step}', { step: b.step })) + (failed ? esc(tr('badge_failed_suffix', ' · AUSFALL')) : '') + '</span>' +
      '<div class="popup-title">' + esc(braceName(b)) + '</div>' +
      '<div class="popup-meta-grid"><div class="popup-meta-item"><span>' + esc(tr('popup_len', 'Länge')) + '</span><strong>' + esc(approxKm(fmt(b.km))) + '</strong></div><div class="popup-meta-item"><span>' + esc(tr('edge_load', 'Kantenlast')) + '</span><strong>' + esc(edgeLoad) + '</strong></div></div>' +
      '<div class="popup-text">' + esc(braceNote(b)) + '</div>' +
      (es && es.carriedBy.length ? '<div class="savings-banner">' + esc(tr('brace_carries_flow', 'Trägt Fluss von {list}', { list: es.carriedBy.join(', ') })) + '</div>' : '<div class="savings-banner none">' + esc(tr('brace_no_flow', 'Kein Fluss zugeordnet')) + '</div>') +
      citeHtml(['src_15']) + '</div>';
  }

  function renderCrossBraces(step) {
    layerGroups.crossBraces.clearLayers();
    data.network.crossBraces.forEach(function (b) {
      if (b.step > step) return;
      var ref = 'brace:' + b.id;
      var es = edgeForRef(ref);
      var failed = es && es.failed;
      var isNew = b.step === step;
      var line = L.polyline(b.coords, {
        pane: 'pane-crossBraces', color: failed ? '#ef4444' : '#fbbf24', weight: failed ? 4 : (isNew ? 3.6 : 2.6),
        opacity: failed ? 0.95 : (isNew ? 1 : 0.82), dashArray: failed ? '3 7' : '6 6', lineCap: 'round'
      });
      bindGeneratedTooltip(line, function () { return braceTooltipHtml(b); }, { sticky: true });
      line.on('click', function (e) {
        if (state.failureMode) { toggleFailureRef(ref); return; }
        popupOpen(line, function () { return buildBracePopup(b); }, e.latlng);
      });
      line.addTo(layerGroups.crossBraces);
    });
  }

  function pilotTooltipHtml(p) {
    var es = edgeForRef('pilot:' + p.id);
    var failed = es && es.failed;
    return '<strong>' + esc(pilotName(p)) + '</strong><br/>' + esc(tr('pilot_tooltip', 'TSB-Pilottrasse · Stufe {step} · ca. {km} km', { step: p.step, km: fmt(p.km) })) + (failed ? '<br/><span class="tt-warn">' + esc(tr('failure_suffix_tooltip', 'AUSFALL (N-1-Störungstest)')) + '</span>' : '');
  }
  function buildPilotPopup(p) {
    var es = edgeForRef('pilot:' + p.id);
    var failed = es && es.failed;
    var edgeLoad = es ? tr('edge_load_value', '{load} / {capacity} LKW · {util} %', { load: fmt(es.loadLkw), capacity: fmt(es.capacityLkw), util: fmt(es.utilizationPct, 1) }) : '–';
    return '<div class="popup-box"><span class="popup-badge" style="background:' + p.color + '22;color:' + p.color + ';border:1px solid ' + p.color + '66;">' + esc(tr('pilot_badge', 'TSB-Pilottrasse · Stufe {step}', { step: p.step })) + (failed ? esc(tr('badge_failed_suffix', ' · AUSFALL')) : (es && es.routeType === 'rerouted' ? esc(tr('badge_rerouted_suffix', ' · N-1-Umleitung')) : '')) + '</span>' +
      '<div class="popup-title">' + esc(pilotName(p)) + '</div>' +
      '<div class="popup-meta-grid"><div class="popup-meta-item"><span>' + esc(tr('popup_len', 'Länge')) + '</span><strong>' + esc(approxKm(fmt(p.km))) + '</strong></div><div class="popup-meta-item"><span>' + esc(tr('edge_load', 'Kantenlast')) + '</span><strong>' + esc(edgeLoad) + '</strong></div></div>' +
      '<div class="popup-text">' + esc(tr('pilot_popup_text', 'Pilottrasse zwischen realen Umschlagplätzen. Bei Ausfall wird der Fluss über die Nachbarkanten der Makro-Raute umgeleitet oder fällt auf die Autobahn zurück.')) + '</div>' +
      (es && es.carriedBy.length ? '<div class="savings-banner">' + esc(tr('brace_carries_flow', 'Trägt Fluss von {list}', { list: es.carriedBy.join(', ') }) + (es.overloaded ? tr('pilot_carried_overloaded_suffix', ' · Kante war überlastet, Flow gedrosselt') : '')) + '</div>' : '<div class="savings-banner none">' + esc(tr('pilot_no_flow', 'Kein Fluss zugeordnet (Stufe oder Störung)')) + '</div>') +
      citeHtml(['src_15']) + '</div>';
  }

  function renderPilots(step) {
    layerGroups.pilots.clearLayers();
    data.network.pilots.forEach(function (p) {
      if (p.step > step) return;
      var ref = 'pilot:' + p.id;
      var es = edgeForRef(ref);
      var failed = es && es.failed;
      var isNew = p.step === step;
      var line = L.polyline(p.coords, {
        pane: 'pane-pilots', color: failed ? '#ef4444' : p.color, weight: failed ? 4.4 : (isNew ? 4.8 : 3.2),
        opacity: failed ? 0.96 : (isNew ? 1 : 0.8), lineCap: 'round', lineJoin: 'round',
        dashArray: failed ? '3 7' : null, className: failed ? 'sim-failed-line' : (isNew ? 'step-new-line' : '')
      });
      bindGeneratedTooltip(line, function () { return pilotTooltipHtml(p); }, { sticky: true });
      line.on('click', function (e) {
        if (state.failureMode) { toggleFailureRef(ref); return; }
        popupOpen(line, function () { return buildPilotPopup(p); }, e.latlng);
      });
      line.addTo(layerGroups.pilots);
    });
  }


  /* ------------------------------------------------------------------------
     Stromverbund & HGÜ-Layer (Power-Simulation)
     ------------------------------------------------------------------------ */
  function buildPowerEdgePopup(e) {
    var color = powerEdgeColor(e);
    var status = powerStatusLabel(e.loadPct, e.failed);
    var typeLabel = powerEdgeTypeLabel(e);
    var flowText = fmt(e.absFlowGw, 2) + ' / ' + fmt(e.capacityGw, 1) + ' GW';
    var meta = '<div class="popup-meta-item"><span>' + esc(tr('power_flow_label', 'Fluss / Nennleistung')) + '</span><strong>' + esc(flowText) + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('power_load_label', 'Auslastung')) + '</span><strong>' + fmt(e.loadPct, 1) + ' % · ' + esc(status) + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('power_length_label', 'Länge')) + '</span><strong>' + esc(unitKm(fmt(e.km))) + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('power_status_label', 'Status')) + '</span><strong>' + esc(status) + '</strong></div>';
    if (e.type === 'tsb_hvdc') {
      meta += '<div class="popup-meta-item"><span>' + esc(tr('power_pv_label', 'Fahrweg-PV (1,0 MWp/km)')) + '</span><strong>' + esc(unitMwp(fmt(e.pvCapacityMwp, 1))) + '</strong></div>' +
        '<div class="popup-meta-item"><span>' + esc(tr('power_network_ref_label', 'TSB-Referenz')) + '</span><strong>' + esc((e.networkRef || '–') + ' · ' + tr('stage_word', 'Stufe') + ' ' + e.stage) + '</strong></div>';
    }
    if (e.overloaded && e.curtailmentMw > 0) {
      meta += '<div class="popup-meta-item"><span>' + esc(tr('power_curtailment_label', 'Curtailment-Beitrag')) + '</span><strong>' + esc(unitMw(fmt(e.curtailmentMw, 0))) + '</strong></div>';
    }
    var text = e.type === 'tsb_hvdc'
      ? tr('power_edge_text_tsb', 'TSB-gekoppelte 525-kV-HGÜ-Kante (2,0 GW Nennleistung, 1,0 MWp/km Fahrweg-PV) – aktiv ab Stufe {stage} und mit {ref} gebündelt.', { stage: e.stage, ref: e.networkRef || '–' })
      : e.type === 'hvdc'
        ? tr('power_edge_text_hvdc', 'Baseline-HGÜ-Verbindung aus Bestand bzw. NEP-/TYNDP-Planung; dient als Rückgrat für Nord-Süd- und europäischen Ausgleich.')
        : tr('power_edge_text_ac', '380-kV-Kuppelleitung zur Abbildung von Ringflüssen (Loop Flows) und N-1-Umverteilung; Überschreitung über 100 % wird als Curtailment/Redispatch-Bedarf ausgewiesen.');
    var bannerClass = (e.failed || e.overloaded) ? ' none' : '';
    var banner = e.failed
      ? tr('power_banner_failed', 'N-1-Ausfall aktiv – Kante ist abgeschaltet; der Fluss wird über benachbarte HGÜ-/380-kV-Pfade umverteilt. Erneuter Klick hebt den Ausfall auf.')
      : e.overloaded
        ? tr('power_banner_overloaded', 'Überlastet: {mw} MW erzwungene Abregelung/Engpassüberschreitung. Konverter und Kuppelleitungen zeigen die Grenze ehrlich an.', { mw: fmt(e.curtailmentMw, 0) })
        : tr('power_banner_ok', 'Im thermischen Limit · Auslastung {load} % · Status {status}.', { load: fmt(e.loadPct, 1), status: status });
    return '<div class="popup-box popup-power"><span class="popup-badge" style="background:' + color + '22;color:' + color + ';border:1px solid ' + color + '88;">' + esc(typeLabel) + (e.failed ? esc(tr('badge_failed_suffix', ' · AUSFALL')) : '') + '</span>' +
      '<div class="popup-title">' + esc(powerName(e)) + '</div>' +
      '<div class="popup-meta-grid">' + meta + '</div>' +
      '<div class="popup-text">' + esc(text) + '</div>' +
      '<div class="savings-banner' + bannerClass + '">' + esc(banner) + '</div>' +
      citeHtml(e.sourceIds || ['src_21', 'src_22']) + '</div>';
  }

  function buildPowerConverterPopup(c) {
    var color = c.failed ? '#ef4444' : c.overloaded ? '#ff2d95' : (c.kind === 'tsb_multi_terminal' ? '#22d3ee' : '#38bdf8');
    var status = powerStatusLabel(c.loadPct, c.failed);
    var typeLabel = c.kind === 'tsb_multi_terminal'
      ? tr('power_badge_converter_tsb', 'Multi-Terminal-Konverter · Stufe {stage}', { stage: c.stage })
      : tr('power_badge_converter', 'HGÜ-Konverter');
    var terminalName = '–';
    if (c.terminalId) {
      var t = data.terminals.find(function (x) { return x.id === c.terminalId; });
      if (t) terminalName = t.name;
    }
    var meta = '<div class="popup-meta-item"><span>' + esc(tr('power_throughput_label', 'Konverter-Durchsatz')) + '</span><strong>' + esc(fmt(c.throughputGw, 2) + ' / ' + fmt(c.converterGw, 1) + ' GW') + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('power_load_label', 'Auslastung')) + '</span><strong>' + fmt(c.loadPct, 1) + ' % · ' + esc(status) + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('power_zone_label', 'Netzzone')) + '</span><strong>' + esc(c.zone || '–') + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('power_status_label', 'Status')) + '</span><strong>' + esc(status) + '</strong></div>';
    if (c.terminalId) {
      meta += '<div class="popup-meta-item"><span>' + esc(tr('power_terminal_label', 'TSB-Terminal')) + '</span><strong>' + esc(terminalName) + '</strong></div>' +
        '<div class="popup-meta-item"><span>' + esc(tr('power_battery_label', 'Batteriepuffer')) + '</span><strong>' + esc(unitMwh(fmt(c.batteryMwh, 0))) + '</strong></div>';
    }
    if (c.overloaded && c.curtailmentMw > 0) {
      meta += '<div class="popup-meta-item"><span>' + esc(tr('power_curtailment_label', 'Curtailment-Beitrag')) + '</span><strong>' + esc(unitMw(fmt(c.curtailmentMw, 0))) + '</strong></div>';
    }
    var text = c.kind === 'tsb_multi_terminal'
      ? tr('power_converter_text_tsb', 'Multi-Terminal-Konverter am TSB-Terminal: bündelt Fahrweg-PV, Terminal-Batterie und 525-kV-HGÜ. Bei Sättigung über 100 % schlägt der Knoten auf Warn-Magenta um.')
      : tr('power_converter_text_minor', 'HGÜ-Endpunktkonverter der Baseline-Verbindung; Durchsatz wird über die Konverterkapazität begrenzt und bei Sättigung als Curtailment ausgewiesen.');
    var banner = c.failed
      ? tr('power_converter_banner_failed', 'N-1-Ausfall aktiv: Konverter und angrenzende HGÜ-Kanten sind abgeschaltet; die Umverteilung ist live sichtbar. Erneuter Klick hebt den Ausfall auf.')
      : c.overloaded
        ? tr('power_converter_banner_overloaded', 'Konverter gesättigt: {mw} MW erzwungene Abregelung/Engpassüberschreitung.', { mw: fmt(c.curtailmentMw, 0) })
        : tr('power_converter_banner_ok', 'Konverter im Limit · Durchsatz {flow} / {cap} GW · Auslastung {load} %.', { flow: fmt(c.throughputGw, 2), cap: fmt(c.converterGw, 1), load: fmt(c.loadPct, 1) });
    var bannerClass = (c.failed || c.overloaded) ? ' none' : '';
    return '<div class="popup-box popup-power"><span class="popup-badge" style="background:' + color + '22;color:' + color + ';border:1px solid ' + color + '88;">' + esc(typeLabel) + (c.failed ? esc(tr('badge_failed_suffix', ' · AUSFALL')) : '') + '</span>' +
      '<div class="popup-title">' + esc(powerName(c)) + '</div>' +
      '<div class="popup-meta-grid">' + meta + '</div>' +
      '<div class="popup-text">' + esc(text) + '</div>' +
      '<div class="savings-banner' + bannerClass + '">' + esc(banner) + '</div>' +
      citeHtml(c.sourceIds || ['src_21', 'src_22']) + '</div>';
  }

  function powerEdgeTooltipHtml(e) {
    var flowTxt = fmt(e.absFlowGw, 2) + ' / ' + fmt(e.capacityGw, 1) + ' GW';
    return '<strong>' + esc(powerName(e)) + '</strong><br/>' + esc(powerEdgeTypeLabel(e)) + '<br/>' +
      esc(tr('power_tooltip_edge', '{flow} · {load} % Auslastung', { flow: flowTxt, load: fmt(e.loadPct, 1) })) +
      (e.failed ? '<br/><span class="tt-warn">' + esc(tr('power_tooltip_edge_failed_suffix', 'AUSFALL (N-1-Störungstest)')) + '</span>' :
        e.overloaded ? '<br/><span class="tt-warn">' + esc(tr('power_tooltip_edge_overloaded_suffix', 'ÜBERLASTET – Curtailment/Redispatch')) + '</span>' : '') +
      (state.failureMode ? '<br/><span class="tt-warn">' + esc(tr('power_tooltip_edge_failure_mode', 'Klick schaltet Ausfall um')) + '</span>' : '');
  }

  function powerConverterTooltipHtml(c) {
    return '<strong>' + esc(powerName(c)) + '</strong><br/>' +
      esc(tr('power_tooltip_converter', '{flow} / {cap} GW · {load} %', { flow: fmt(c.throughputGw, 2), cap: fmt(c.converterGw, 1), load: fmt(c.loadPct, 1) })) +
      (c.failed ? '<br/><span class="tt-warn">' + esc(tr('power_tooltip_converter_failed_suffix', 'AUSFALL (N-1-Störungstest)')) + '</span>' :
        c.overloaded ? '<br/><span class="tt-warn">' + esc(tr('power_tooltip_converter_overloaded_suffix', 'GESÄTTIGT – Warn-Magenta')) + '</span>' : '') +
      (state.failureMode ? '<br/><span class="tt-warn">' + esc(tr('power_tooltip_converter_failure_mode', 'Klick schaltet Konverter-Ausfall um')) + '</span>' : '');
  }

  function renderPower() {
    if (!layerGroups.power) return;
    layerGroups.power.clearLayers();
    if (!powerResult) return;

    powerResult.edgeList.forEach(function (e) {
      var col = powerEdgeColor(e);
      var isTsb = e.type === 'tsb_hvdc';
      var isAc = e.type === 'ac_380kv';
      var weight = e.failed ? 3.4 : (e.overloaded ? (isTsb ? 4.8 : 4.2) : (isTsb ? 3.4 : e.type === 'hvdc' ? 3.0 : 2.2));
      var line = L.polyline(e.coords, {
        pane: 'pane-power', color: col, weight: weight, opacity: e.failed ? 0.96 : (e.overloaded ? 0.98 : 0.82),
        dashArray: e.failed ? '3 7' : (isAc ? '6 5' : null), lineCap: 'round', lineJoin: 'round', className: 'power-edge-line'
      });
      bindGeneratedTooltip(line, function () { return powerEdgeTooltipHtml(e); }, { sticky: true });
      line.on('click', function (ev) {
        if (state.failureMode) { togglePowerEdgeFailure(e.id); return; }
        popupOpen(line, function () { return buildPowerEdgePopup(e); }, ev.latlng);
      });
      line.addTo(layerGroups.power);
    });

    powerResult.converterList.forEach(function (c) {
      var isTsb = c.kind === 'tsb_multi_terminal';
      var size = isTsb ? (c.overloaded ? 21 : 17) : (c.overloaded ? 14 : 10);
      var cls = 'converter-marker' + (isTsb ? ' is-tsb' : ' is-minor') + (c.overloaded ? ' is-overloaded' : '') + (c.failed ? ' is-failed' : '');
      var glyph = c.failed ? '×' : c.overloaded ? '!' : '';
      var html = '<div class="' + cls + '"><span class="converter-glyph">' + glyph + '</span></div>';
      var icon = L.divIcon({ className: 'converter-div-icon', html: html, iconSize: [size, size], iconAnchor: [size / 2, size / 2] });
      var marker = L.marker(c.coords, { icon: icon, pane: 'pane-powerNodes', zIndexOffset: isTsb ? 520 : 180, keyboard: false });
      bindGeneratedTooltip(marker, function () { return powerConverterTooltipHtml(c); }, { direction: 'top', offset: [0, -size / 2 - 2] });
      marker.on('click', function () {
        if (state.failureMode) { togglePowerConverterFailure(c.id); return; }
        popupOpen(marker, function () { return buildPowerConverterPopup(c); });
      });
      marker.addTo(layerGroups.power);
    });
  }

  function togglePowerEdgeFailure(id) {
    var arr = state.failures.powerEdges || (state.failures.powerEdges = []);
    var i = arr.indexOf(id);
    if (i === -1) arr.push(id); else arr.splice(i, 1);
    renderStep(false);
    showToast(i === -1 ? tr('power_edge_toast_failed', 'HGÜ-/Kuppelleitungs-Ausfall simuliert: {id}', { id: id }) : tr('power_edge_toast_restored', 'HGÜ-/Kuppelleitungs-Ausfall aufgehoben: {id}', { id: id }), i === -1 ? 'error' : '');
  }

  function togglePowerConverterFailure(id) {
    var arr = state.failures.powerConverters || (state.failures.powerConverters = []);
    var i = arr.indexOf(id);
    if (i === -1) arr.push(id); else arr.splice(i, 1);
    renderStep(false);
    showToast(i === -1 ? tr('power_converter_toast_failed', 'Konverter-Ausfall simuliert: {id}', { id: id }) : tr('power_converter_toast_restored', 'Konverter-Ausfall aufgehoben: {id}', { id: id }), i === -1 ? 'error' : '');
  }

  function updatePowerUI() {
    Array.prototype.forEach.call(document.querySelectorAll('.power-preset-btn'), function (btn) {
      var active = btn.dataset.powerPreset === state.powerPreset;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (!powerResult) return;
    var k = powerResult.kpis;
    if ($('cnt-power')) $('cnt-power').textContent = String(powerResult.edgeList.length);
    if ($('powerKpiUtil')) $('powerKpiUtil').textContent = fmt(k.avgHvdcUtilizationPct, 1) + ' %';
    if ($('powerKpiSelf')) $('powerKpiSelf').textContent = fmt(k.selfSupplyPct, 1) + ' %';
    if ($('powerKpiCurtail')) $('powerKpiCurtail').textContent = fmt(k.curtailmentMw, 0) + ' MW';
    if ($('powerKpiOverload')) $('powerKpiOverload').textContent = String(k.overloadedCount);
    if ($('powerDetailInfo')) {
      $('powerDetailInfo').textContent = tr('power_detail_info',
        'Last {load} MW (Traktion {traction} · Kräne {crane} · MCS {mcs}) · PV {pv} MW · Batterie {battery} MW · Redispatch-Entlastung {relief} GW / {mio} Mio. €',
        {
          load: fmt(k.tsbLoadMw, 0), traction: fmt(k.tractionMw, 0), crane: fmt(k.craneMw, 0), mcs: fmt(k.mcsMw, 0),
          pv: fmt(k.pvGenerationMw, 0), battery: fmt(k.batterySupportMw, 0),
          relief: fmt(k.redispatchReliefGw, 2), mio: fmt(k.redispatchReliefMioEur, 0)
        });
    }
    if ($('powerLiveInfo')) {
      var snap = powerResult.snapshot;
      if (snap) {
        var dt = snap.generatedAt ? new Date(snap.generatedAt) : null;
        var stamp = dt && !isNaN(dt.getTime())
          ? (window.TSBI18n ? window.TSBI18n.formatDate(dt, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : dt.toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))
          : '–';
        var statusText = snap.status === 'ok' ? tr('sim_status_ok', 'OK') : tr('sim_status_fallback', 'Fallback');
        var de = snap.de || {};
        $('powerLiveInfo').textContent = tr('power_live_info',
          '{preset} · Energy-Charts-Snapshot {status} ({stamp}) · DE Wind {wind} GW · Solar {solar} GW · Nettoexport {export} GW',
          {
            preset: tr('power_preset_' + state.powerPreset, state.powerPreset),
            status: statusText, stamp: stamp,
            wind: fmt(de.wind_gw, 1), solar: fmt(de.solar_gw, 1), export: signed(de.net_export_gw, 1)
          });
      } else {
        $('powerLiveInfo').textContent = tr('power_live_missing', 'Kein power_snapshot geladen – Fallback-Modell aktiv');
      }
    }
  }

  /* ------------------------------------------------------------------------
     Baulos 0 – Nukleus Bayern (strikt additiver Pilot-/Bauphasen-Layer)
     ------------------------------------------------------------------------ */
  function baulos0Context() {
    var b0 = data && data.network && data.network.baulos0;
    if (!b0) return null;
    return {
      b0: b0,
      route: (data.routes && data.routes.baulos0_route) || {},
      logistics: (data.costModel && data.costModel.baulos0_logistics) || {},
      reference: (data.cooperativeModel && data.cooperativeModel.baulos0_reference) || {}
    };
  }
  function baulos0PhaseLabel(phase) {
    if (phase === '0a') return tr('map_baulos0_phase_0a', '0a Pilot');
    if (phase === '0b') return tr('map_baulos0_phase_0b', '0b Regensburg');
    return tr('map_baulos0_phase_all', 'Gesamt');
  }
  function baulos0AnchorKey(id) { return String(id || '').toLowerCase().replace(/[^a-z0-9]+/g, '_'); }
  function baulos0AnchorName(anchor) {
    if (!anchor) return '';
    return tr('baulos0_anchor_' + baulos0AnchorKey(anchor.id) + '_name', anchor.name_de || anchor.name_en || anchor.id);
  }
  function baulos0AnchorNameById(ctx, id) {
    var anchors = (ctx && ctx.b0 && ctx.b0.anchors) || [];
    var hit = anchors.find(function (a) { return a.id === id; });
    return hit ? baulos0AnchorName(hit) : String(id || '');
  }
  function baulos0ValidCoord(c) {
    return Array.isArray(c) && c.length >= 2 && isFinite(c[0]) && isFinite(c[1]) &&
      Math.abs(c[0]) <= 90 && Math.abs(c[1]) <= 180;
  }
  function baulos0ValidLine(coords) {
    return Array.isArray(coords) && coords.length >= 2 && coords.every(baulos0ValidCoord);
  }
  function baulos0Segment(ctx, segmentId) {
    var segs = (ctx && ctx.reference && ctx.reference.segments) || [];
    return segs.find(function (s) { return s.id === segmentId; }) || null;
  }
  function baulos0SceShareText(segment) {
    if (!segment) return tr('baulos0_meta_sce_na', 'kein Referenzsegment');
    return tr('baulos0_meta_sce_share', 'SCE: {goods} % Güter / {energy} % Energie', {
      goods: fmt(Number(segment.goods_ledger_share || 0) * 100, 0),
      energy: fmt(Number(segment.energy_ledger_share || 0) * 100, 0)
    });
  }
  function baulos0Meta(label, value) {
    return '<div class="popup-meta-item"><span>' + esc(label) + '</span><strong>' + esc(value) + '</strong></div>';
  }
  function baulos0PhaseInfoText(ctx) {
    if (!ctx) return '';
    var axisKm = Number(ctx.b0.axis_length_km || 0);
    var loopKm = Number(ctx.b0.loop_length_km || 0);
    var regKm = Number(ctx.b0.expansion_0b && ctx.b0.expansion_0b.approx_length_km || 0);
    var phase = state.baulos0Phase;
    var params = { axis: fmt(axisKm, 0), loop: fmt(loopKm, 1), reg: fmt(regKm, 0) };
    if (phase === '0a') return tr('map_baulos0_phase_info_0a', '{axis} km Achse + {loop} km Loop · Sengenthal ↔ Feucht-Loop ↔ Bayernhafen Nürnberg/GVZ', params);
    if (phase === '0b') return tr('map_baulos0_phase_info_0b', '{reg} km A3-Achse · Sengenthal ↔ Bayernhafen Regensburg · Doppel-Hub / Donau-Resilienz', params);
    return tr('map_baulos0_phase_info_all', '{axis} km Achse 0a + {loop} km Loop + {reg} km A3 nach Regensburg · Vor-Kopf-Bau ab Sengenthal in beide Richtungen', params);
  }
  function updateBaulos0UI() {
    Array.prototype.forEach.call(document.querySelectorAll('.baulos0-phase-btn'), function (btn) {
      var active = normalizeBaulos0Phase(btn.dataset.baulos0Phase) === state.baulos0Phase;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    var ctx = baulos0Context();
    if (ctx) {
      if (dom.baulos0PhaseState) {
        dom.baulos0PhaseState.textContent = tr('map_baulos0_state_' + state.baulos0Phase,
          state.baulos0Phase === '0a' ? 'Pilot 0a · Nordwest' : state.baulos0Phase === '0b' ? 'Südost 0b · Regensburg' : 'Gesamt-Nukleus 0a + 0b');
      }
      if (dom.baulos0PhaseInfo) dom.baulos0PhaseInfo.textContent = baulos0PhaseInfoText(ctx);
    }
    if ($('cnt-baulos0')) {
      $('cnt-baulos0').textContent = state.baulos0Phase === 'all' ? tr('map_baulos0_count_all', '0a + 0b') : state.baulos0Phase.toUpperCase();
    }
  }
  function baulos0LineTooltip(kind) {
    var ctx = baulos0Context();
    if (!ctx) return '';
    var b0 = ctx.b0;
    if (kind === '0b') {
      var exp = b0.expansion_0b || {};
      var range = Array.isArray(exp.length_range_km) ? exp.length_range_km : [65, 70];
      return '<strong>' + esc(tr('baulos0_axis_0b_name', 'Baulos 0b: Sengenthal → A3 → bayernhafen Regensburg')) + '</strong><br/>' +
        esc(tr('baulos0_meta_axis_0b_length', '{km} km ({range} km) · A3', { km: fmt(exp.approx_length_km || 68, 0), range: fmt(range[0], 0) + '–' + fmt(range[1], 0) })) +
        '<br/><span class="tt-warn">' + esc(tr('baulos0_tooltip_0b', 'Donau-Oberstrom-Umgehung · bayerischer Doppel-Hub')) + '</span>';
    }
    if (kind === 'loop') {
      return '<strong>' + esc(tr('baulos0_loop_name', 'Offline-Loop Gewerbepark Feucht / A6')) + '</strong><br/>' +
        esc(tr('baulos0_meta_loop_length', '{km} km Loop', { km: fmt(b0.loop_length_km || 6.5, 1) })) +
        '<br/><span class="tt-warn">' + esc(tr('baulos0_tooltip_loop', 'Ausfahrtsweiche · automatisches Be-/Entladen · Slot-Merging')) + '</span>';
    }
    return '<strong>' + esc(tr('baulos0_axis_0a_name', 'Baulos 0a: Sengenthal → Feucht-Loop → Bayernhafen Nürnberg/GVZ')) + '</strong><br/>' +
      esc(tr('baulos0_meta_length', '{km} km Achse', { km: fmt(b0.axis_length_km || 38, 0) })) + ' + ' +
      esc(tr('baulos0_meta_loop_length', '{km} km Loop', { km: fmt(b0.loop_length_km || 6.5, 1) })) +
      '<br/><span class="tt-warn">' + esc(tr('baulos0_tooltip_0a', 'Transit-Bypass · Werk-Gleisanschluss · Vor-Kopf-Bau')) + '</span>';
  }
  function buildBaulos0AxisPopup(kind) {
    var ctx = baulos0Context();
    if (!ctx) return '';
    var b0 = ctx.b0;
    var title, badge, color, meta = '', text, banner, segmentId;
    if (kind === '0b') {
      var exp = b0.expansion_0b || {};
      var range = Array.isArray(exp.length_range_km) ? exp.length_range_km : [65, 70];
      color = '#f59e0b';
      badge = tr('baulos0_badge_0b', 'Baulos 0b · Südost-Ast Regensburg');
      title = tr('baulos0_axis_0b_name', exp.name_de || 'Baulos 0b: Sengenthal → A3 → bayernhafen Regensburg');
      segmentId = 'B0B_REGENSBURG';
      meta += baulos0Meta(tr('baulos0_meta_length_label', 'Länge'), tr('baulos0_meta_axis_0b_length', '{km} km ({range} km) · A3', { km: fmt(exp.approx_length_km || 68, 0), range: fmt(range[0], 0) + '–' + fmt(range[1], 0) }));
      meta += baulos0Meta(tr('baulos0_meta_destination_label', 'Ziel'), tr('baulos0_anchor_regensburg_hafen_name', 'bayernhafen Regensburg'));
      meta += baulos0Meta(tr('baulos0_meta_role_label', 'Rolle'), tr('baulos0_role_double_hub', 'Doppel-Hub Nürnberg + Regensburg'));
      meta += baulos0Meta(tr('baulos0_meta_resilience_label', 'Resilienz'), tr('baulos0_meta_resilience_value', 'Umgehung Donau-Oberstrom / Main-Donau-Kanal'));
      meta += baulos0Meta(tr('baulos0_meta_sce_label', 'SCE-Referenz'), baulos0SceShareText(baulos0Segment(ctx, segmentId)));
      text = tr('baulos0_axis_0b_text', exp.resilience_case || 'Wetterunabhängige Umgehung des niedrigwasser- und schleusenanfälligen Donau-Oberstroms inkl. Main-Donau-Kanal; koppelt Nürnberg und Regensburg zum Doppel-Hub.');
      banner = tr('baulos0_banner_0b', 'Fester Südost-Ast ab Sengenthal · ~65–70 km entlang A3 · bayerischer Doppel-Hub');
    } else if (kind === 'loop') {
      var loop = b0.offline_loop || {};
      var sw = loop.switch_in || {};
      var buf = loop.buffer || {};
      color = '#22d3ee';
      badge = tr('baulos0_badge_loop', 'Baulos 0a · Offline-Loop Feucht / A6');
      title = tr('baulos0_loop_name', loop.name_de || 'Offline-Loop Gewerbepark Feucht / A6');
      segmentId = 'B0_FEUCHT_LOOP';
      meta += baulos0Meta(tr('baulos0_meta_length_label', 'Länge'), tr('baulos0_meta_loop_length', '{km} km Loop', { km: fmt(b0.loop_length_km || 6.5, 1) }));
      meta += baulos0Meta(tr('baulos0_meta_operation_label', 'Betrieb'), tr('baulos0_meta_loop_operation', 'geschlossene Einbahn-Schleife · automatisches Be-/Entladen'));
      meta += baulos0Meta(tr('baulos0_meta_ramp_label', 'Einfahrtsweiche'), tr('baulos0_meta_ramp_value', '{m} m Beschleunigungsrampe · digitales Slot-Merging', { m: fmt(sw.acceleration_ramp_m || 0, 0) }));
      meta += baulos0Meta(tr('baulos0_meta_buffer_label', 'Puffer'), tr('baulos0_meta_buffer_value', sw.slot_merging && buf.buffer_siding ? 'Pufferstich / weitere Loop-Runde · Hauptkorridor frei' : 'Loop-Runde ohne Blockade des Hauptkorridors'));
      meta += baulos0Meta(tr('baulos0_meta_sce_label', 'SCE-Referenz'), baulos0SceShareText(baulos0Segment(ctx, segmentId)));
      text = tr('baulos0_loop_text', 'Lokale Container werden über die Ausfahrtsweiche in die geschlossene Schleife geführt, automatisch an den Stakeholder-Stationen be- und entladen und über die Einfahrtsweiche mit Slot-Merging zurück in den Transitstrom geführt.');
      banner = tr('baulos0_banner_loop', 'Offline-Betrieb · kein Bremsen des Transit-Bypasses · Pufferstich oder weitere Runde');
    } else {
      var axis = b0.main_axis || {};
      var rail = axis.werk_gleisanschluss || {};
      var pre = axis.vor_kopf_bau || {};
      color = '#14b8a6';
      badge = tr('baulos0_badge_0a', 'Baulos 0a · Pilot-Nukleus');
      title = tr('baulos0_axis_0a_name', axis.name_de || 'Baulos 0a: Sengenthal → Feucht-Loop → Bayernhafen Nürnberg/GVZ');
      segmentId = 'B0_AXIS';
      meta += baulos0Meta(tr('baulos0_meta_length_label', 'Länge'), tr('baulos0_meta_length', '{km} km Achse', { km: fmt(b0.axis_length_km || 38, 0) }));
      meta += baulos0Meta(tr('baulos0_meta_loop_label', 'Offline-Loop'), tr('baulos0_meta_loop_length', '{km} km Loop', { km: fmt(b0.loop_length_km || 6.5, 1) }));
      meta += baulos0Meta(tr('baulos0_meta_rail_siding_label', 'Werk-Gleisanschluss'), tr('baulos0_meta_rail_siding', 'seit {year} · {station}', { year: rail.existing_since || 1992, station: rail.station || 'Neumarkt (Oberpfalz)' }));
      meta += baulos0Meta(tr('baulos0_meta_test_track_label', 'Teststrecke'), tr('baulos0_meta_test_track', '{m} m seit {year}', { m: fmt(pre.existing_test_track_m || 860, 0), year: pre.test_track_since || 2012 }));
      meta += baulos0Meta(tr('baulos0_meta_sce_label', 'SCE-Referenz'), baulos0SceShareText(baulos0Segment(ctx, segmentId)));
      text = tr('baulos0_axis_0a_text', 'Hauptachse als Transit-Bypass von Sengenthal über A6/Südwesttangente zum bayernhafen Nürnberg/GVZ; die Offline-Loop Feucht/A6 verteilt lokale Container automatisch, ohne den Durchgangsverkehr zu bremsen.');
      banner = tr('baulos0_banner_0a', 'Sofort-Entlastung Hafen ↔ Containerbahnhof ↔ Gewerbepark · Extended Gate Rotterdam');
    }
    return '<div class="popup-box popup-baulos0">' +
      '<span class="popup-badge" style="background:' + color + '22;color:' + color + ';border:1px solid ' + color + '88;">' + esc(badge) + '</span>' +
      '<div class="popup-title">' + esc(title) + '</div>' +
      '<div class="popup-meta-grid">' + meta + '</div>' +
      '<div class="popup-text">' + esc(text) + '</div>' +
      '<div class="savings-banner">' + esc(banner) + '</div>' +
      citeHtml(b0.source_ids || ['src_01', 'src_18']) + '</div>';
  }
  function buildBaulos0AnchorPopup(anchor) {
    var ctx = baulos0Context();
    if (!ctx || !anchor) return '';
    var b0 = ctx.b0;
    var color = anchor.id === 'SENG_WERK' ? '#14b8a6' : anchor.id === 'REGENSBURG_HAFEN' ? '#f59e0b' : '#22d3ee';
    var badge = anchor.id === 'SENG_WERK' ? tr('baulos0_badge_plant', 'Baulos 0 · Zentraler Bau-Hub') : tr('baulos0_badge_anchor', 'Baulos 0 · Nukleus-Anker');
    var meta = '';
    var text = '';
    var banner = tr('baulos0_banner_hub', 'Additiver Pilot-Layer · unveränderte 10 Ausbaustufen und 41 Terminals');
    if (anchor.id === 'SENG_WERK') {
      var axis = b0.main_axis || {};
      var rail = axis.werk_gleisanschluss || {};
      var pre = axis.vor_kopf_bau || {};
      var ports = ((b0.bulk_supply_from_ports || {}).ports || []).map(function (p) { return baulos0AnchorNameById(ctx, p.anchor_id); });
      var site = ((b0.precast_delivery_from_plant || {}).construction_sites || [])[0];
      meta += baulos0Meta(tr('baulos0_meta_rail_siding_label', 'Werk-Gleisanschluss'), tr('baulos0_meta_rail_siding', 'seit {year} · {station}', { year: rail.existing_since || 1992, station: rail.station || 'Neumarkt (Oberpfalz)' }));
      meta += baulos0Meta(tr('baulos0_meta_test_track_label', 'Teststrecke'), tr('baulos0_meta_test_track', '{m} m seit {year}', { m: fmt(pre.existing_test_track_m || 860, 0), year: pre.test_track_since || 2012 }));
      meta += baulos0Meta(tr('baulos0_meta_bulk_ports_label', 'Schüttgut aus Häfen'), ports.length ? ports.join(' · ') : tr('baulos0_meta_bulk_ports_value', 'Nürnberg/GVZ und Regensburg'));
      meta += baulos0Meta(tr('baulos0_meta_construction_label', 'Elemente zu Baustellen'), site ? tr('baulos0_p2_prague', 'Strecke nach Prag (P2: GVZ Nürnberg/Feucht – Pilsen – Praha)') : tr('baulos0_p2_prague', 'Strecke nach Prag (P2: GVZ Nürnberg/Feucht – Pilsen – Praha)'));
      meta += baulos0Meta(tr('baulos0_meta_sce_label', 'SCE-Referenz'), baulos0SceShareText(baulos0Segment(ctx, 'B0_AXIS')));
      text = tr('baulos0_anchor_seng_werk_text', 'Zentraler Bau-Hub: Serienfertigung für Fahrwegträger und Stützen, Werk-Gleisanschluss, 860-m-Teststrecke und zweistufiger Vor-Kopf-Bau nach Nordwesten (0a) und Südosten (0b). Beide bayernhäfen liefern Schüttgut; das Werk liefert Elemente an die Baustellen, z. B. P2 nach Prag.');
      banner = tr('baulos0_banner_plant', 'Vor-Kopf-Bau in beide Richtungen · keine Schwerlast-LKW-Lawine');
    } else if (anchor.id === 'FEUCHT_LOOP') {
      var loop = b0.offline_loop || {};
      var sw = loop.switch_in || {};
      meta += baulos0Meta(tr('baulos0_meta_length_label', 'Länge'), tr('baulos0_meta_loop_length', '{km} km Loop', { km: fmt(b0.loop_length_km || 6.5, 1) }));
      meta += baulos0Meta(tr('baulos0_meta_ramp_label', 'Einfahrtsweiche'), tr('baulos0_meta_ramp_value', '{m} m Beschleunigungsrampe · digitales Slot-Merging', { m: fmt(sw.acceleration_ramp_m || 0, 0) }));
      meta += baulos0Meta(tr('baulos0_meta_buffer_label', 'Puffer'), tr('baulos0_meta_buffer_value', 'Pufferstich / weitere Loop-Runde · Hauptkorridor frei'));
      meta += baulos0Meta(tr('baulos0_meta_sce_label', 'SCE-Referenz'), baulos0SceShareText(baulos0Segment(ctx, 'B0_FEUCHT_LOOP')));
      text = tr('baulos0_anchor_feucht_text', 'Offline-Loop im Gewerbepark Feucht/A6: automatisches Abklappern der Stakeholder-Stationen, Pufferstich bzw. weitere Runde bei vollen Stationen und Slot-Merging zurück in den Transitstrom.');
    } else if (anchor.id === 'REGENSBURG_HAFEN') {
      var exp = b0.expansion_0b || {};
      var rangeReg = Array.isArray(exp.length_range_km) ? exp.length_range_km : [65, 70];
      meta += baulos0Meta(tr('baulos0_meta_length_label', 'Länge'), tr('baulos0_meta_axis_0b_length', '{km} km ({range} km) · A3', { km: fmt(exp.approx_length_km || 68, 0), range: fmt(rangeReg[0], 0) + '–' + fmt(rangeReg[1], 0) }));
      meta += baulos0Meta(tr('baulos0_meta_role_label', 'Rolle'), tr('baulos0_role_double_hub', 'Doppel-Hub Nürnberg + Regensburg'));
      meta += baulos0Meta(tr('baulos0_meta_resilience_label', 'Resilienz'), tr('baulos0_meta_resilience_value', 'Umgehung Donau-Oberstrom / Main-Donau-Kanal'));
      meta += baulos0Meta(tr('baulos0_meta_sce_label', 'SCE-Referenz'), baulos0SceShareText(baulos0Segment(ctx, 'B0B_REGENSBURG')));
      text = tr('baulos0_anchor_regensburg_text', 'Fester 0b-Südost-Anker: witterungsunabhängige TSB-Brücke zwischen Nürnberg und Regensburg, umgeht Donau-Oberstrom und Main-Donau-Kanal-Schleusen und bildet den gekoppelten bayerischen Doppel-Hub.');
    } else {
      meta += baulos0Meta(tr('baulos0_meta_role_label', 'Rolle'), tr('baulos0_role_extended_gate', 'Trimodaler Anker · Extended Gate Rotterdam'));
      meta += baulos0Meta(tr('baulos0_meta_operation_label', 'Betrieb'), tr('baulos0_meta_pendulum', 'Container-Pendel Hafen ↔ Containerbahnhof ↔ Gewerbepark-Hubs'));
      meta += baulos0Meta(tr('baulos0_meta_loop_label', 'Offline-Loop'), tr('baulos0_anchor_feucht_loop_name', 'Offline-Loop Gewerbepark Feucht / A6'));
      meta += baulos0Meta(tr('baulos0_meta_sce_label', 'SCE-Referenz'), baulos0SceShareText(baulos0Segment(ctx, 'B0_AXIS')));
      text = tr('baulos0_anchor_nue_text', 'Südlicher trimodaler Anker: bayernhafen Nürnberg/GVZ bündelt Binnenschiff, Schiene und Autobahn, bedient den Container-Pendelverkehr und positioniert sich als Extended Gate Rotterdam.');
      banner = tr('baulos0_banner_nue', 'Extended Gate Rotterdam · Container-Pendel · unveränderte 41-Terminal-Liste');
    }
    return '<div class="popup-box popup-baulos0">' +
      '<span class="popup-badge" style="background:' + color + '22;color:' + color + ';border:1px solid ' + color + '88;">' + esc(badge) + '</span>' +
      '<div class="popup-title">' + esc(baulos0AnchorName(anchor)) + '</div>' +
      '<div class="popup-meta-grid">' + meta + '</div>' +
      (text ? '<div class="popup-text">' + esc(text) + '</div>' : '') +
      '<div class="savings-banner">' + esc(banner) + '</div>' +
      citeHtml(b0.source_ids || ['src_01', 'src_11', 'src_12', 'src_18']) + '</div>';
  }
  function renderBaulos0() {
    updateBaulos0UI();
    if (!layerGroups.baulos0) return;
    layerGroups.baulos0.clearLayers();
    var ctx = baulos0Context();
    if (!ctx || !state.layerVisibility.baulos0) return;
    var b0 = ctx.b0;
    var show0a = state.baulos0Phase !== '0b';
    var show0b = state.baulos0Phase !== '0a';
    function addLine(coords, kind, style) {
      if (!baulos0ValidLine(coords)) return;
      var line = L.polyline(toLngLat(coords), Object.assign({
        pane: 'pane-baulos0', lineCap: 'round', lineJoin: 'round', className: 'baulos0-line baulos0-line-' + kind
      }, style || {}));
      bindGeneratedTooltip(line, function () { return baulos0LineTooltip(kind); }, { sticky: true });
      line.on('click', function (ev) { popupOpen(line, function () { return buildBaulos0AxisPopup(kind); }, ev.latlng); });
      line.addTo(layerGroups.baulos0);
    }
    if (show0a) {
      var axisCoords = (b0.main_axis && b0.main_axis.coords) || ctx.route.coords;
      var loopCoords = (b0.offline_loop && b0.offline_loop.coords) || ctx.route.loop_coords;
      addLine(axisCoords, '0a', { color: '#14b8a6', weight: 5.2, opacity: 0.95 });
      addLine(loopCoords, 'loop', { color: '#22d3ee', weight: 4.0, opacity: 0.95, dashArray: '7 5' });
    }
    if (show0b) {
      var regCoords = (b0.expansion_0b && b0.expansion_0b.coords) || ctx.route.south_east_coords ||
        (ctx.route.extension_0b && ctx.route.extension_0b.coords);
      addLine(regCoords, '0b', { color: '#f59e0b', weight: 5.2, opacity: 0.95 });
    }
    ((b0.anchors) || []).forEach(function (anchor) {
      if (!anchor || !baulos0ValidCoord(anchor.coords)) return;
      if (anchor.id === 'REGENSBURG_HAFEN' && !show0b) return;
      if ((anchor.id === 'NUE_HAFEN_GVZ' || anchor.id === 'FEUCHT_LOOP') && !show0a) return;
      var kind = anchor.id === 'SENG_WERK' ? 'plant' : anchor.id === 'FEUCHT_LOOP' ? 'loop' : anchor.id === 'REGENSBURG_HAFEN' ? 'south' : 'port';
      var glyph = kind === 'plant' ? '⚙' : kind === 'loop' ? '⟳' : kind === 'south' ? '★' : '◆';
      var size = kind === 'plant' ? 30 : 24;
      var icon = L.divIcon({
        className: 'baulos0-div-icon',
        html: '<div class="baulos0-marker baulos0-marker-' + kind + '"><span class="baulos0-marker-glyph">' + glyph + '</span></div>',
        iconSize: [size, size], iconAnchor: [size / 2, size / 2]
      });
      var marker = L.marker([anchor.coords[0], anchor.coords[1]], {
        pane: 'pane-baulos0Nodes', icon: icon, keyboard: false,
        zIndexOffset: kind === 'plant' ? 520 : (kind === 'south' ? 420 : 300),
        title: baulos0AnchorName(anchor)
      });
      bindGeneratedTooltip(marker, function () {
        return '<strong>' + esc(baulos0AnchorName(anchor)) + '</strong><br/>' +
          esc(tr('baulos0_badge_anchor', 'Baulos 0 · Nukleus-Anker')) + ' · ' + esc(baulos0PhaseLabel(state.baulos0Phase));
      }, { direction: 'top', offset: [0, -size / 2 - 2] });
      marker.on('click', function () { popupOpen(marker, function () { return buildBaulos0AnchorPopup(anchor); }); });
      marker.addTo(layerGroups.baulos0);
    });
  }

  /* ------------------------------------------------------------------------
     SCE-Finanzierung: Tranchen, Anti-Finanzhai-Schutz & Core-Cap-Sensitivität
     ------------------------------------------------------------------------ */
  function getCoopEngine() {
    if (!coopEnginePromise) {
      try {
        var moduleUrl = new URL('js/cooperative_model.mjs', window.location.href).href;
        coopEnginePromise = import(moduleUrl);
      } catch (err) {
        coopEnginePromise = Promise.reject(err);
      }
    }
    return coopEnginePromise;
  }

  function sceStateKey() {
    return 'canonical-v2-cashflow';
  }

  function sceCanonicalLedger() {
    if (state.sceLedger) return state.sceLedger;
    if (!PG || typeof PG.computePowerSimulation !== 'function' || !data || !data.powerGrid || !data.costModel) return null;
    state.sceLedger = PG.computePowerSimulation({
      grid: data.powerGrid,
      costModel: data.costModel,
      trafficState: { kpis: { tsbKm: 150 }, motorways: {}, edges: {}, terminals: {} },
      snapshot: data.liveSnapshot,
      preset: 'wind_north',
      contingencies: [],
      options: { stage: 5, discountRate: 0.018, computeN1: false },
      regime: 'joint',
      n1Mode: 'lodf'
    });
    return state.sceLedger;
  }

  function sceCanonicalCashflow() {
    if (state.sceCashflowLedger) return state.sceCashflowLedger;
    if (!ECON || typeof ECON.computeProjectEconomics !== 'function' || !data || !data.costModel) return null;
    try {
      var econ = ECON.computeProjectEconomics(data.costModel, {
        pv: true, hvdc: true, fiber: true, realistic: true
      });
      state.sceCashflowLedger = ECON.buildCashflowLedger(econ, { scenario: 'honest' });
      return state.sceCashflowLedger;
    } catch (err) {
      if (window.console && console.error) console.error(err);
      return null;
    }
  }

  function sceFixtureRow(sensitivity, fixtureId, capPct) {
    var fixture = sensitivity && sensitivity.fixtures && sensitivity.fixtures[fixtureId];
    if (!fixture || !Array.isArray(fixture.results)) return null;
    for (var i = 0; i < fixture.results.length; i++) {
      if (Math.abs(Number(fixture.results[i].cap_pct) - Number(capPct)) < 1e-6) return fixture.results[i];
    }
    return null;
  }

  function sceFmtMio(value, digits) {
    return tr('unit_mio_eur', '{value} Mio. €', { value: fmt(value, digits == null ? 2 : digits) });
  }

  function paintSceDashboard(sensitivity) {
    var dashboard = $('sceDashboard');
    if (!dashboard) return;
    var guardEl = $('sceGuardState');
    var guardOk = true;
    var guardFailures = 0;
    Object.keys(sensitivity.fixtures || {}).forEach(function (fid) {
      (sensitivity.fixtures[fid].results || []).forEach(function (row) {
        if (!row.guard_ok) {
          guardOk = false;
          guardFailures += (row.guard_failures && row.guard_failures.length) ? row.guard_failures.length : 1;
        }
      });
    });
    if (guardEl) {
      guardEl.textContent = guardOk
        ? tr('map_sce_guard_ok', 'Guard OK')
        : tr('map_sce_guard_fail', 'Guard verletzt ({n})', { n: guardFailures });
      guardEl.classList.toggle('is-fail', !guardOk);
      guardEl.classList.toggle('sce-guard-ok', guardOk);
    }

    var model = data && data.cooperativeModel ? data.cooperativeModel : {};
    var tranches = Array.isArray(model.tranches) ? model.tranches : [];
    var baselineCap = sensitivity.baseline_cap_pct || 10;
    var baseRow = sceFixtureRow(sensitivity, 'baulos0_reference', baselineCap) || {};
    var dscrEl = $('sceDscrValue');
    if (dscrEl) dscrEl.textContent = baseRow.dscr != null ? fmt(baseRow.dscr, 3) : '–';
    var statusEl = $('sceDscrStatusValue');
    if (statusEl) {
      var st = baseRow.dscr_status || 'no_debt';
      var statusLabel = tr('map_sce_status_' + st, st);
      statusEl.textContent = statusLabel;
      statusEl.classList.toggle('is-fail', st === 'breach' || st === 'watch_below_covenant');
      statusEl.classList.toggle('is-ok', st === 'bankable');
    }
    var lockEl = $('sceLockValue');
    if (lockEl) {
      var locked = baseRow.distribution_locked === true;
      lockEl.textContent = locked
        ? tr('map_sce_lock_locked', 'Gesperrt (DSCR < 1,0)')
        : tr('map_sce_lock_open', 'Offen');
      lockEl.classList.toggle('is-fail', locked);
      lockEl.classList.toggle('is-ok', !locked);
    }
    var fcfeEl = $('sceFcfeValue');
    if (fcfeEl) fcfeEl.textContent = sceFmtMio(baseRow.fcfe_distributable_mio_eur || 0, 3);
    var trancheShares = baseRow.tranche_points_share_pct || {};
    var tranchePayouts = baseRow.tranche_total_payouts_mio_eur || {};
    var grid = $('sceTrancheGrid');
    if (grid) {
      grid.innerHTML = tranches.map(function (t) {
        var idl = String(t.id || '').toLowerCase();
        var share = trancheShares[t.id];
        var payout = tranchePayouts[t.id];
        var name = tr('map_sce_tranche_' + idl + '_name', t.label_de || t.id);
        var holding = Number(t.min_holding_years || 0) > 0
          ? tr('map_sce_tranche_holding', 'Mindesthaltedauer {years} J.', { years: fmt(t.min_holding_years, 0) })
          : tr('map_sce_tranche_base', 'Basis · kein Risiko-Bonus');
        var effect = (share !== undefined && payout !== undefined)
          ? tr('map_sce_tranche_effect', '{share} % der Punkte · {payout} Mio. €', { share: fmt(share, 1), payout: fmt(payout, 2) })
          : '';
        return '<div class="sce-tranche sce-tranche-' + esc(idl) + '">' +
          '<div class="sce-tranche-top"><span class="sce-tranche-id">' + esc(t.id) + '</span><strong class="sce-tranche-mult">' + esc(fmt(t.multiplier, 2) + '×') + '</strong></div>' +
          '<div class="sce-tranche-name">' + esc(name) + '</div>' +
          '<div class="sce-tranche-meta">' + esc(holding) + '</div>' +
          '<div class="sce-tranche-effect">' + esc(effect) + '</div>' +
          '</div>';
      }).join('');
    }

    var rules = model.anti_takeover_rules || {};
    var votingCfg = rules.voting_cap || {};
    var holdByTranche = {};
    tranches.forEach(function (t) { holdByTranche[t.id] = Number(t.min_holding_years || 0); });
    if ($('sceAntiTransfer')) {
      $('sceAntiTransfer').textContent = tr('map_sce_anti_transfer_desc',
        '{t0} J. / {t1} J. Mindesthaltedauer · Weiterverkauf an Dritte → m = 1,00',
        { t0: fmt(holdByTranche.T0 || 0, 0), t1: fmt(holdByTranche.T1 || 0, 0) });
    }
    if ($('sceAntiVoting')) {
      var votingMode = votingCfg.one_member_one_vote
        ? tr('map_sce_voting_one_member', '1 Mitglied = 1 Stimme')
        : tr('map_sce_voting_capped', 'Mehrstimmrechte gedeckelt');
      $('sceAntiVoting').textContent = tr('map_sce_anti_voting_desc',
        'Art. 59 SCE-VO · {mode} · max. {votes} Stimmen · kein T2-Durchgriff',
        { mode: votingMode, votes: fmt(votingCfg.max_votes_per_member || 5, 0) });
    }
    if ($('sceAntiCore')) {
      $('sceAntiCore').textContent = tr('map_sce_anti_core_desc',
        'T0/T1 zuerst im Energie-Topf · T2 max. {cap} % · Überschuss pro rata an T0/T1',
        { cap: fmt(state.sceCoreCapPct, 0) });
    }

    Array.prototype.forEach.call(document.querySelectorAll('.sce-cap-btn'), function (btn) {
      var val = normalizeSceCap(btn.dataset.sceCap);
      var active = val === state.sceCoreCapPct;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    var detail = $('sceCapDetail');
    if (detail) {
      var fixtureCard = function (fixtureId, labelKey, fallback) {
        var row = sceFixtureRow(sensitivity, fixtureId, state.sceCoreCapPct);
        if (!row) return '';
        var guardTxt = row.guard_ok
          ? tr('map_sce_guard_ok', 'Guard OK')
          : tr('map_sce_guard_fail_short', 'Guard verletzt');
        var bindingTxt = row.cap_binding
          ? tr('map_sce_cap_binding_yes', 'Cap bindet')
          : tr('map_sce_cap_binding_no', 'Cap nicht bindend');
        var segChips = Object.keys(row.segments || {}).map(function (sid) {
          var seg = row.segments[sid];
          return '<span class="sce-seg-chip">' + esc(sid) + ' · ' + esc(sceFmtMio(seg.total_payout_mio_eur, 2)) + '</span>';
        }).join('');
        return '<div class="sce-cap-card' + (row.cap_binding ? ' is-binding' : '') + '">' +
          '<div class="sce-cap-card-head"><strong>' + esc(tr(labelKey, fallback)) + '</strong>' +
            '<span class="sce-cap-chip' + (row.cap_binding ? ' is-binding' : '') + '">' + esc(bindingTxt) + '</span></div>' +
          '<div class="sce-cap-metrics">' +
            '<div><span>' + esc(tr('map_sce_cap_t2_label', 'T2-Energie')) + '</span><strong>' + esc(sceFmtMio(row.t2_energy_payout_mio_eur, 3)) + '</strong></div>' +
            '<div><span>' + esc(tr('map_sce_cap_excess_label', 'Umverteilt an T0/T1')) + '</span><strong>' + esc(sceFmtMio(row.excess_redistributed_mio_eur, 3)) + '</strong></div>' +
            '<div><span>' + esc(tr('map_sce_cap_total_label', 'Gesamtausschüttung')) + '</span><strong>' + esc(sceFmtMio(row.total_payout_mio_eur, 3)) + '</strong></div>' +
            '<div><span>' + esc(tr('map_sce_cap_guard_label', 'Guard')) + '</span><strong>' + esc(guardTxt) + '</strong></div>' +
          '</div>' +
          '<div class="sce-seg-chips">' + segChips + '</div>' +
          '</div>';
      };
      detail.innerHTML = '<div class="sce-cap-summary">' +
        esc(tr('map_sce_cap_selected', 'Gewählter Core-Cap: {cap} % (T2 im direkten Energie-Topf)', { cap: fmt(state.sceCoreCapPct, 0) })) +
        '</div>' +
        fixtureCard('baulos0_reference', 'map_sce_fixture_baulos0', 'Baulos 0 (Nukleus Bayern)') +
        fixtureCard('worked_example', 'map_sce_fixture_worked', 'Referenzfixture P1 / Alpen');
    }
  }

  function renderSceDashboard() {
    var dashboard = $('sceDashboard');
    if (!dashboard) return;
    var guardEl = $('sceGuardState');
    var ledger = sceCanonicalLedger();
    var cashflowLedger = sceCanonicalCashflow();
    if (!data || !data.cooperativeModel || !ledger || !cashflowLedger) {
      if (guardEl) guardEl.textContent = tr('map_sce_loading', 'SCE-Kennzahlen werden berechnet …');
      return;
    }
    var key = sceStateKey();
    if (state.sceSensitivity && state.sceSensitivityKey === key) {
      paintSceDashboard(state.sceSensitivity);
      return;
    }
    if (guardEl && !state.sceSensitivity) {
      guardEl.textContent = tr('map_sce_loading', 'SCE-Kennzahlen werden berechnet …');
    }
    getCoopEngine().then(function (engine) {
      if (!engine || !data || !data.cooperativeModel) return;
      try {
        var sens = engine.runCoreCapSensitivity(data.cooperativeModel, [0.05, 0.10, 0.15], { ledger: ledger, cashflowLedger: cashflowLedger });
        state.sceSensitivity = sens;
        state.sceSensitivityKey = sceStateKey();
        paintSceDashboard(sens);
      } catch (err) {
        if (window.console && console.error) console.error(err);
        if (guardEl) {
          guardEl.textContent = tr('map_sce_unavailable', 'SCE-Modell nicht verfügbar');
          guardEl.classList.add('is-fail');
        }
      }
    }).catch(function (err) {
      if (window.console && console.error) console.error(err);
      if (guardEl) {
        guardEl.textContent = tr('map_sce_unavailable', 'SCE-Modell nicht verfügbar');
        guardEl.classList.add('is-fail');
      }
    });
  }

  /* ------------------------------------------------------------------------
     Terminal-Marker, Druckpuls, Backpressure & Labels
     ------------------------------------------------------------------------ */
  function terminalSvg(type) {
    if (type === 'seehafen') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.6"/><path d="M12 8v13"/><path d="M5 13H2.5a9.5 9.5 0 0 0 19 0H19"/></svg>';
    if (type === 'binnenhafen') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/></svg>';
    if (type === 'autobahn_hub') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.6"/><path d="M12 2.8v4M12 17.2v4M2.8 12h4M17.2 12h4M5.5 5.5l2.8 2.8M15.7 15.7l2.8 2.8M18.5 5.5l-2.8 2.8M8.3 15.7l-2.8 2.8"/></svg>';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="11" rx="2"/><path d="M8 4v11M16 4v11M2 20h20M6 15l-2 5M18 15l2 5"/></svg>';
  }

  function terminalVisual(t) {
    var ts = simResult.terminals[t.id] || {};
    var isConnected = !!ts.connected;
    var rawPulse = BASE_PULSE_SIZES[t.pressure] || 24;
    var pulseSize = isConnected ? Math.round(rawPulse * 0.65) : rawPulse;
    var tileSize = TILE_SIZES[t.pressure] || 18;
    var duration = isConnected ? '2.8s' : (2.6 - t.pressure * 0.32).toFixed(2) + 's';
    var ringColor, tileBg, stateCls = '';
    if (ts.failed) {
      ringColor = '#ef4444'; tileBg = '#7f1d1d'; stateCls = ' is-failed'; duration = '1.6s';
    } else if (ts.backpressure) {
      ringColor = '#ff2d95'; tileBg = '#9d174d'; stateCls = ' is-backpressure';
      pulseSize = Math.max(pulseSize, Math.round(rawPulse * 0.8)); duration = '1.25s';
    } else if (isConnected) {
      ringColor = t.pressure >= 4 ? '#06b6d4' : '#10b981'; tileBg = '#047857';
    } else if (t.tier === 'forwarder') {
      ringColor = '#8b5cf6'; tileBg = '#5b21b6';
    } else if (t.tier === 'top100') {
      ringColor = '#b45309'; tileBg = '#78350f';
    } else if (t.tier === 'support') {
      ringColor = '#0891b2'; tileBg = '#155e75';
    } else if (t.tier === 'mega') {
      ringColor = '#be123c'; tileBg = '#881337';
    } else if (t.tier === 'expansion') {
      ringColor = '#0ea5e9'; tileBg = '#0369a1';
    } else if (t.pressure >= 4) {
      ringColor = '#ef4444'; tileBg = '#b91c1c';
    } else if (t.pressure === 3) {
      ringColor = '#f97316'; tileBg = '#c2410c';
    } else {
      ringColor = '#f59e0b'; tileBg = '#b45309';
    }
    var wrapSize = Math.max(pulseSize, tileSize + 6, 18);
    return { ts: ts, isConnected: isConnected, rawPulse: rawPulse, pulseSize: pulseSize, tileSize: tileSize, wrapSize: wrapSize, duration: duration, ringColor: ringColor, tileBg: tileBg, stateCls: stateCls };
  }

  function labelText(t, vis) {
    var txt = t.shortName;
    if (vis.ts.failed) txt += tr('label_suffix_failed', ' · Ausfall');
    else if (vis.ts.backpressure) txt += ' · ⚠';
    return txt;
  }

  function computeLabelPlacements(list) {
    var placements = new Map();
    if (!state.labelsEnabled || !state.layerVisibility.hubs) return placements;
    var ordered = list.slice().sort(function (a, b) {
      if (!!b.isSuperHub !== !!a.isSuperHub) return b.isSuperHub ? 1 : -1;
      var va = terminalVisual(a).ts, vb = terminalVisual(b).ts;
      var sa = (va.backpressure ? 100 : 0) + (va.failed ? 90 : 0) + a.pressure * 10 - a.connectStage;
      var sb = (vb.backpressure ? 100 : 0) + (vb.failed ? 90 : 0) + b.pressure * 10 - b.connectStage;
      return sb - sa || a.id.localeCompare(b.id);
    });
    var rects = [];
    var size = map.getSize();
    function overlap(r, o, pad) { var p = pad == null ? 2 : pad; return !(r.right + p <= o.left || r.left - p >= o.right || r.bottom + p <= o.top || r.top - p >= o.bottom); }
    // Hindernisse: zentrierte Zell-Labels aktiver Makro-Rauten und Terminal-Kerne
    var cellObstacles = [];
    data.network.cells.forEach(function (c) {
      if (c.step > state.currentStep) return;
      var cp = map.latLngToContainerPoint(c.labelPos);
      var ct = c.id + ' ' + cellName(c).replace(/^Z\d+:\s*/, '');
      var cw = Math.ceil(ct.length * 4.85) + 24, ch = 17;
      cellObstacles.push({ left: cp.x - cw / 2, top: cp.y - ch / 2, right: cp.x + cw / 2, bottom: cp.y + ch / 2 });
    });
    var markerCores = new Map();
    list.forEach(function (t) {
      var vis = terminalVisual(t);
      var mp = map.latLngToContainerPoint(t.coords);
      var half = vis.tileSize / 2 + 2;
      markerCores.set(t.id, { left: mp.x - half, top: mp.y - half, right: mp.x + half, bottom: mp.y + half });
    });
    ordered.forEach(function (t) {
      var vis = terminalVisual(t);
      var p = map.latLngToContainerPoint(t.coords);
      var text = labelText(t, vis);
      var w = Math.max(36, Math.ceil(text.length * 5.25) + 12), h = 16;
      var gap = 2, half = vis.wrapSize / 2;
      var cands = [
        { pos: 'bottom', left: p.x - w / 2, top: p.y + half + gap },
        { pos: 'top', left: p.x - w / 2, top: p.y - half - gap - h },
        { pos: 'right', left: p.x + half + gap, top: p.y - h / 2 },
        { pos: 'left', left: p.x - half - gap - w, top: p.y - h / 2 }
      ];
      for (var i = 0; i < cands.length; i++) {
        var c = cands[i];
        var rect = { left: c.left, top: c.top, right: c.left + w, bottom: c.top + h };
        if (rect.left < 4 || rect.top < 4 || rect.right > size.x - 4 || rect.bottom > size.y - 4) continue;
        var hit = false;
        for (var j = 0; j < rects.length; j++) { if (overlap(rect, rects[j], 2)) { hit = true; break; } }
        if (!hit) {
          for (var k = 0; k < cellObstacles.length; k++) { if (overlap(rect, cellObstacles[k], 2)) { hit = true; break; } }
        }
        if (!hit) {
          var blocked = false;
          markerCores.forEach(function (core, id) {
            if (id !== t.id && overlap(rect, core, 1)) blocked = true;
          });
          if (blocked) hit = true;
        }
        if (!hit) { rects.push(rect); placements.set(t.id, { pos: c.pos, text: text }); return; }
      }
      // Bei sehr dichtem Raum: Groß-Hub und Backpressure-Terminals notfalls unten belassen
      if (t.isSuperHub || vis.ts.backpressure) {
        var fallback = { left: p.x - w / 2, top: p.y + half + gap, right: p.x + w / 2, bottom: p.y + half + gap + h };
        if (fallback.left >= 4 && fallback.right <= size.x - 4 && fallback.top >= 4 && fallback.bottom <= size.y - 4) {
          rects.push(fallback); placements.set(t.id, { pos: 'bottom', text: text });
        }
      }
    });
    return placements;
  }

  function terminalPopup(t, vis) {
    var ts = vis.ts;
    var typeLabel = termTypeLabel(t.terminalType);
    var color = vis.ringColor;
    var banner, bannerClass = '';
    if (ts.failed) {
      banner = tr('terminal_banner_failed', 'Ausfall simuliert (N-1-Störungstest) – Terminal nimmt nicht am TSB-Umschlag teil. Erneuter Klick hebt den Ausfall auf.');
      bannerClass = ' none';
    } else if (ts.backpressure) {
      banner = tr('terminal_banner_backpressure', 'Überlastet / Backpressure: {util} % Auslastung · {inflow} TEU/Tag TSB-Zufluss bei {capacity} TEU/Tag Kapazität · Überschuss +{excess} LKW/Tag auf angrenzende Autobahnen.', { util: fmt(ts.utilizationPct, 1), inflow: fmt(ts.inflowTeu), capacity: fmt(ts.capacityTeu), excess: fmt(ts.excessLkw) });
      bannerClass = ' none';
    } else if (vis.isConnected) {
      banner = tr('terminal_banner_connected', 'TSB-angeschlossen seit Stufe {stage} · Puls −35 % ({raw} → {pulse} px) · Auslastung {util} %.', { stage: t.connectStage, raw: vis.rawPulse, pulse: vis.pulseSize, util: fmt(ts.utilizationPct, 1) });
    } else if (t.tier === 'forwarder') {
      banner = tr('terminal_forwarder_banner', 'Kuratierter Speditionsumschlagplatz · {forwarder} · Kapitel: {chapter}', { forwarder: t.forwarder || '–', chapter: t.role || t.chapter || '–' });
      bannerClass = ' none';
    } else if (t.tier === 'top100') {
      banner = tr('terminal_top100_banner', 'Top-100-Speditionsstandort #{rank} · {cluster} · regionaler Anschluss an das Backbone', { rank: t.top100_rank || '–', cluster: t.role || t.top100_cluster || '–' });
      bannerClass = ' none';
    } else if (t.tier === 'support') {
      banner = tr('terminal_support_banner', 'Regionaler Stützpunkt: {rationale}', { rationale: t.rationale || '–' });
      bannerClass = ' none';
    } else if (t.tier === 'mega') {
      banner = tr('terminal_mega_banner', 'Mega-/Bahn-/Hafenknoten · {cluster} · {rationale}', { cluster: (t.mega_cluster_ids || []).join(', ') || t.hub_type || '–', rationale: t.rationale || '–' });
      bannerClass = ' none';
    } else if (t.tier === 'expansion') {
      banner = tr('terminal_expansion_banner', 'Teil des additiven Erweiterungsnetzes · {chapter}', { chapter: t.role || t.chapter || '–' });
      bannerClass = ' none';
    } else {
      var ringColorLabel = t.pressure >= 4 ? tr('terminal_color_red', 'Rot') : t.pressure === 3 ? tr('terminal_color_orange', 'Orange') : tr('terminal_color_amber', 'Amber');
      banner = tr('terminal_banner_unrelieved', 'Staudruck unentlastet · Warn-Ring {raw} px ({color}) · geplanter TSB-Anschluss ab Stufe {stage}.', { raw: vis.rawPulse, color: ringColorLabel, stage: t.connectStage });
      bannerClass = ' none';
    }
    var suffix = ts.backpressure ? ' · Backpressure' : ts.failed ? tr('popup_suffix_failed', ' · Ausfall') : vis.isConnected ? tr('terminal_suffix_relieved', ' · entlastet') : '';
    return '<div class="popup-box"><span class="popup-badge" style="background:' + color + '22;color:#f8fafc;border:1px solid ' + color + '88;">' + esc(typeLabel) + ' · ' + esc(t.country || '') + '</span>' +
      '<div class="popup-title">' + esc(t.name) + (t.isSuperHub ? '<span class="super-pin">' + esc(tr('terminal_super_pin', '★ Super-Knoten')) + '</span>' : '') + '</div>' +
      '<div class="popup-meta-grid">' +
      '<div class="popup-meta-item"><span>' + esc(tr('terminal_pressure_label', 'Güterdruck')) + '</span><strong>' + esc(tr('terminal_pressure_value', 'Stufe {pressure}/5 · Puls {pulse} px', { pressure: t.pressure, pulse: vis.pulseSize }) + suffix) + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('terminal_connect_label', 'Netzstatus')) + '</span><strong>' + esc(vis.isConnected ? tr('terminal_active_since', 'Aktiv seit Stufe {stage}', { stage: t.connectStage }) : (t.tier === 'forwarder' ? tr('terminal_forwarder_label', 'Speditionsnetz (Großspeditionen)') : (t.tier === 'top100' ? tr('terminal_top100_label', 'Top-100-Speditionsnetz') : (t.tier === 'support' ? tr('terminal_support_label', 'Regionaler Stützpunkt') : (t.tier === 'mega' ? tr('terminal_mega_label', 'Mega-Cluster / Bahnlogistik') : (t.tier === 'expansion' ? tr('terminal_expansion_label', 'Erweiterungsnetz (39 Hubs)') : tr('terminal_planned_from', 'Geplant ab Stufe {stage}', { stage: t.connectStage }))))))) + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('terminal_baseline_label', 'Umschlag heute (Basis)')) + '</span><strong>' + esc(unitTeuDay(fmt(ts.baselineTeu))) + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('terminal_inflow_capacity_label', 'TSB-Zufluss / Kapazität')) + '</span><strong>' + esc(unitTeuDay('+' + fmt(ts.inflowTeu) + ' / ' + fmt(ts.capacityTeu))) + '</strong></div>' +
      '</div>' +
      '<div class="popup-text">' + esc(terminalCapacity(t)) + '</div>' +
      '<div class="savings-banner' + bannerClass + '">' + esc(banner) + '</div>' +
      citeHtml(['src_15']) + '</div>';
  }

  function terminalTooltipHtml(t) {
    var vis = terminalVisual(t);
    var ts = vis.ts;
    var tierState = t.tier === 'forwarder'
      ? tr('terminal_forwarder_tooltip', 'Speditionshub · {forwarder}', { forwarder: t.forwarder || '–' })
      : (t.tier === 'top100'
        ? tr('terminal_top100_tooltip', 'Top-100-Speditionsstandort #{rank}', { rank: t.top100_rank || '–' })
        : (t.tier === 'support'
          ? tr('terminal_support_tooltip', 'Regionaler Stützpunkt · Lücken-/Redundanzanschluss')
          : (t.tier === 'mega'
            ? tr('terminal_mega_tooltip', 'Mega-/Bahn-/Hafenknoten · {cluster}', { cluster: (t.mega_cluster_ids || []).join(', ') || t.hub_type || '–' })
            : (t.tier === 'expansion' ? tr('terminal_expansion_tooltip', 'Erweiterungshub · 195-Hub-Netz') : tr('terminal_state_unrelieved_tooltip', 'LKW-Staudruck · TSB ab Stufe {stage}', { stage: t.connectStage })))));
    return '<strong>' + esc(t.name) + '</strong><br/>' + esc(termTypeLabel(t.terminalType)) + ' · ' + esc(tr('terminal_tooltip_pressure', 'Druck {pressure}/5', { pressure: t.pressure })) + ' · ' +
      esc(ts.failed ? tr('terminal_state_failed_tooltip', 'AUSFALL (Störungstest)') : ts.backpressure ? tr('terminal_state_backpressure_tooltip', 'Überlastet / Backpressure ({util} %)', { util: fmt(ts.utilizationPct, 1) }) : vis.isConnected ? tr('terminal_state_connected_tooltip', 'TSB-entlastet seit Stufe {stage}', { stage: t.connectStage }) : tierState) +
      (state.failureMode ? '<br/><span class="tt-warn">' + esc(tr('terminal_tooltip_failure_mode', 'Klick schaltet Terminal-Ausfall um')) + '</span>' : '');
  }

  function renderTerminals() {
    if (!simResult || !layerGroups.hubs) return;
    layerGroups.hubs.clearLayers();
    var placements = computeLabelPlacements(data.terminals);
    data.terminals.forEach(function (t) {
      var vis = terminalVisual(t);
      var ts = vis.ts;
      var placement = placements.get(t.id);
      var labelHtml = placement ? '<div class="terminal-short-label pos-' + placement.pos + (t.isSuperHub ? ' is-super' : '') + (ts.backpressure ? ' is-backpressure' : '') + (ts.failed ? ' is-failed' : '') + '">' + esc(placement.text) + '</div>' : '';
      var superClass = t.isSuperHub ? ' is-super' : '';
      var html = '<div class="terminal-marker-wrap" style="width:' + vis.wrapSize + 'px;height:' + vis.wrapSize + 'px;">' +
        '<div class="terminal-pulse-ring" style="width:' + vis.pulseSize + 'px;height:' + vis.pulseSize + 'px;border-color:' + vis.ringColor + ';background:' + vis.ringColor + '30;animation-duration:' + vis.duration + ';"></div>' +
        '<div class="terminal-tile type-' + t.terminalType + superClass + (t.tier ? ' tier-' + t.tier : '') + (ts.backpressure ? ' is-backpressure' : '') + (ts.failed ? ' is-failed' : '') + '" style="width:' + vis.tileSize + 'px;height:' + vis.tileSize + 'px;background:' + vis.tileBg + ';">' + terminalSvg(t.terminalType) + '</div>' + labelHtml + '</div>';
      var icon = L.divIcon({ className: 'terminal-div-icon', html: html, iconSize: [vis.wrapSize, vis.wrapSize], iconAnchor: [vis.wrapSize / 2, vis.wrapSize / 2] });
      var marker = L.marker(t.coords, { icon: icon, zIndexOffset: t.pressure * 120 + (t.isSuperHub ? 600 : 0) + (vis.isConnected ? 60 : 0), riseOnHover: true });
      marker._tsbTerminal = t;
      bindGeneratedTooltip(marker, function () { return terminalTooltipHtml(t); }, { direction: 'top', offset: [0, -vis.tileSize / 2 - 2] });
      marker.on('click', function () {
        if (state.failureMode) { toggleTerminalFailure(t.id); return; }
        popupOpen(marker, function () { return terminalPopup(t, terminalVisual(t)); });
      });
      marker.addTo(layerGroups.hubs);
    });
  }

  function toggleTerminalFailure(id) {
    var arr = state.failures.terminals;
    var i = arr.indexOf(id);
    if (i === -1) arr.push(id); else arr.splice(i, 1);
    renderStep(false);
    showToast(i === -1 ? tr('terminal_toast_failed', 'Terminal-Ausfall simuliert: {id}', { id: id }) : tr('terminal_toast_restored', 'Terminal-Ausfall aufgehoben: {id}', { id: id }), i === -1 ? 'error' : '');
  }
  function toggleFailureRef(ref) {
    var arr = state.failures.edges;
    var i = arr.indexOf(ref);
    if (i === -1) arr.push(ref); else arr.splice(i, 1);
    renderStep(false);
    showToast(i === -1 ? tr('edge_toast_failed', 'Kanten-Ausfall simuliert: {ref}', { ref: ref }) : tr('edge_toast_restored', 'Kanten-Ausfall aufgehoben: {ref}', { ref: ref }), i === -1 ? 'error' : '');
  }

  /* ------------------------------------------------------------------------
     KPIs, Story, Simulation-UI, Timeline
     ------------------------------------------------------------------------ */
  function updateKpis(stepInfo) {
    var k = simResult.kpis;
    var step = state.currentStep;
    $('dashStep').textContent = step;
    $('dashYear').textContent = stepInfo.labelYear;
    var savedEl = $('dashLkwSaved');
    var savedValue = k.savedLkwPerDay > 0 ? '−' + fmt(k.savedLkwPerDay) : (k.savedLkwPerDay < 0 ? '+' + fmt(-k.savedLkwPerDay) : '0');
    savedEl.textContent = unitLkwDay(savedValue);
    savedEl.classList.toggle('has-savings', k.savedLkwPerDay > 0);
    $('dashAvgLoad').innerHTML = '<span class="bad">' + k.avgLoadNoTsb + '%</span><span class="arrow">→</span><span class="' + (k.avgLoadWithTsb < k.avgLoadNoTsb ? 'good' : 'neutral') + '">' + k.avgLoadWithTsb + '%</span>';
    $('dashTsbKm').textContent = unitKm(fmt(k.tsbKm));
    var coreConnected = k.connectedCoreTerminals != null ? k.connectedCoreTerminals : k.connectedTerminals;
    var coreTotal = k.totalCoreTerminals != null ? k.totalCoreTerminals : k.totalTerminals;
    $('dashTerminals').textContent = coreConnected + '/' + coreTotal;
    $('dashTerminals').title = k.connectedTerminals + ' / ' + k.totalTerminals;

    $('storyBadge').textContent = tr('stage_word', 'Stufe') + ' ' + step + ' / 9';
    $('storyYear').textContent = stepInfo.labelYear;
    $('storyTitle').textContent = dataT('stages', step, 'title', stepInfo.title);
    $('kpiKm').textContent = unitKm(fmt(k.tsbKm));
    $('kpiLkw').textContent = k.savedLkwPerDay > 0 ? '−' + fmt(k.savedLkwPerDay) : (k.savedLkwPerDay < 0 ? '+' + fmt(-k.savedLkwPerDay) : '0');
    $('kpiLkw').className = 'story-kpi-val ' + (k.savedLkwPerDay > 0 ? 'is-good' : k.savedLkwPerDay < 0 ? 'is-alert' : 'is-neutral');
    $('kpiTerminals').textContent = coreConnected + ' / ' + coreTotal;
    $('kpiTerminals').title = k.connectedTerminals + ' / ' + k.totalTerminals;
    var avgEl = $('kpiAvgLoad');
    avgEl.textContent = k.avgLoadWithTsb + ' %';
    avgEl.style.color = SIM.loadColor(k.avgLoadWithTsb);
    $('kpiAvgLoadRef').textContent = tr('popup_without_tsb', 'Ohne TSB') + ' ' + k.avgLoadNoTsb + ' %';
    $('storyDesc').textContent = dataT('stages', step, 'desc', stepInfo.desc);
    $('storyRelief').textContent = dataT('stages', step, 'relief', stepInfo.relief);
    $('growthPill').textContent = (tr('popup_growth', 'LKW-Wachstum') + ': ') + signed(Math.round((Math.pow(1.011, stepInfo.year - 2026) - 1) * 100)) + ' % · Rebound ' + state.simSettings.reboundElasticityPct + ' %';
    if (dom.autoCamBtn) { dom.autoCamBtn.textContent = tr(state.autoCamera ? 'auto_cam' : 'auto_cam_off', state.autoCamera ? '🎥 Auto-Kamera: AN' : '🎥 Auto-Kamera: AUS'); }
    $('exportStepLabel').textContent = step;
  }

  function updateSimUI() {
    var k = simResult.kpis;
    var set = state.simSettings;
    if ($('simGrowth')) $('simGrowth').value = set.goodsGrowthPct;
    if ($('simShift')) $('simShift').value = set.tsbShiftPct;
    if ($('simThroughput')) $('simThroughput').value = set.terminalThroughputPct;
    if ($('simRebound')) $('simRebound').value = set.reboundElasticityPct;
    if ($('simLive')) $('simLive').checked = !!set.useLiveSnapshot;
    $('simGrowthOut').textContent = signed(set.goodsGrowthPct) + ' %';
    $('simShiftOut').textContent = set.tsbShiftPct + ' %';
    $('simThroughputOut').textContent = set.terminalThroughputPct + ' %';
    $('simReboundOut').textContent = set.reboundElasticityPct + ' %';
    var snap = data.liveSnapshot;
    var liveInfo = dom.simLiveInfo || $('simLiveInfo');
    if (liveInfo) {
      if (snap) {
        var date = snap.generated_at ? new Date(snap.generated_at) : null;
        var stamp = date && !isNaN(date.getTime()) ? (window.TSBI18n ? window.TSBI18n.formatDate(date, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : date.toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })) : tr('sim_live_unknown', 'unbekannt');
        var statusText = snap.status === 'ok' ? tr('sim_status_ok', 'OK') : snap.status === 'fallback' ? tr('sim_status_fallback', 'Fallback') : (snap.status || '–');
        var summaryText = snap.summary ? tr('sim_live_summary', '{ok}/{total} Straßen ok · {works} Baustellen · ', { ok: snap.summary.roads_ok, total: snap.summary.roads_total, works: fmt(snap.summary.roadworks_total) }) : '';
        liveInfo.textContent = summaryText + tr('sim_live_stamp', 'Stand {stamp} · Status {status}', { stamp: stamp, status: statusText });
      } else {
        liveInfo.textContent = tr('map_sim_snapshot_loading', 'Snapshot wird geladen …');
      }
    }
    $('simImproved').textContent = k.improvedMotorways;
    $('simWorsened').textContent = k.worsenedMotorways;
    $('simBackpressure').textContent = k.backpressureTerminals;
    var failBtn = $('failModeBtn');
    failBtn.classList.toggle('active', state.failureMode);
    failBtn.setAttribute('aria-pressed', String(state.failureMode));
    map.getContainer().classList.toggle('failure-mode', state.failureMode);
    var powerFailures = powerResult ? (powerResult.failures.powerEdges.length + powerResult.failures.powerConverters.length) : 0;
    var activeFailures = k.failedEdges + k.failedTerminals + powerFailures;
    $('simFailInfo').textContent = (state.failureMode ? tr('sim_fail_mode_on', 'Störungsmodus AN – TSB-Kante, Terminal, HGÜ-Kante oder Konverter anklicken') : tr('sim_fail_mode_off', 'Störungsmodus aus')) + ' · ' + tr('sim_fail_active', '{n} aktive Ausfälle', { n: activeFailures }) + (k.overloadedEdges ? ' · ' + tr('sim_fail_overloaded', '{n} TSB-Kanten überlastet', { n: k.overloadedEdges }) : '') + (powerResult && powerResult.kpis.overloadedCount ? ' · ' + tr('sim_fail_overloaded_power', '{n} Stromverbund-Engpässe', { n: powerResult.kpis.overloadedCount }) : '');
  }

  function updateCounts() {
    var k = simResult ? simResult.kpis : null;
    if ($('cnt-hubs')) $('cnt-hubs').textContent = data.terminals.length;
    if ($('cnt-motorways')) $('cnt-motorways').textContent = data.highways.length;
    if ($('cnt-rail')) $('cnt-rail').textContent = data.baseline.rail.length;
    if ($('cnt-water')) $('cnt-water').textContent = data.baseline.waterways.length + data.baseline.shortSea.length;
    if ($('cnt-routes')) $('cnt-routes').textContent = visibleVariantIds().length + '/' + data.routes.variants.length;
    if ($('cnt-europe')) $('cnt-europe').textContent = data.gameWorld && Array.isArray(data.gameWorld.routes) ? String(data.gameWorld.routes.length) : '–';
    if ($('cnt-nuts')) $('cnt-nuts').textContent = data.nuts.feature_count || data.nuts.features.length;
    if ($('labelsState')) $('labelsState').textContent = state.labelsEnabled ? tr('state_on', 'AN') : tr('state_off', 'AUS');
    if (k) {
      $('cnt-pilots').textContent = k.activePilots + '/' + data.network.pilots.length;
      $('cnt-cells').textContent = k.activeCells + '/' + data.network.cells.length;
      $('cnt-braces').textContent = k.activeBraces + '/' + data.network.crossBraces.length;
    }
    if ($('cnt-power') && powerResult) $('cnt-power').textContent = String(powerResult.edgeList.length);
    if ($('cnt-baulos0')) $('cnt-baulos0').textContent = state.baulos0Phase === 'all' ? tr('map_baulos0_count_all', '0a + 0b') : state.baulos0Phase.toUpperCase();
  }

  function updateTimelineUI() {
    var step = state.currentStep;
    if (dom.slider) {
      dom.slider.value = String(step);
      dom.slider.style.setProperty('--slider-fill', (step / 9 * 100) + '%');
      var s = data.network.stages[step];
      dom.slider.setAttribute('aria-valuetext', tr('slider_valuetext', 'Stufe {step}: {year} – {title}', { step: step, year: s.labelYear, title: stageTitle(s) }));
    }
    Array.prototype.forEach.call(document.querySelectorAll('.milestone-btn'), function (btn) {
      var b = parseInt(btn.dataset.step, 10);
      btn.classList.toggle('active', b === step);
      btn.classList.toggle('passed', b < step);
      if (b === step) btn.setAttribute('aria-current', 'step'); else btn.removeAttribute('aria-current');
    });
  }

  function updateEmbedTopbar() {
    if (!state.embed || !dom.embedTopbar) return;
    var s = data.network.stages[state.currentStep];
    var activeLayers = [];
    if (state.layerVisibility.motorways) activeLayers.push(tr('embed_layer_motorways', 'Autobahnen'));
    if (state.layerVisibility.rail || state.layerVisibility.water) activeLayers.push(tr('embed_layer_baseline', 'Bestand'));
    if (state.layerVisibility.pilots || state.layerVisibility.cells) activeLayers.push('TSB');
    if (state.layerVisibility.hubs) activeLayers.push('Terminals');
    if (state.layerVisibility.nuts) activeLayers.push(state.nutsMode === 'pull' ? tr('embed_layer_nuts_pull', 'NUTS-2 Pull') : tr('embed_layer_nuts_gdp', 'NUTS-2 BIP'));
    if (state.layerVisibility.routes) activeLayers.push(tr('embed_layer_variants', 'Varianten {ids}', { ids: visibleVariantIds().join('/') }));
    if (state.layerVisibility.power) activeLayers.push(tr('embed_layer_power', 'Stromverbund'));
    if (state.layerVisibility.baulos0) activeLayers.push(tr('embed_layer_baulos0', 'Baulos 0'));
    var focusLabel = state.focusKey ? tr('focus_' + state.focusKey, state.focusKey) : tr('focus_europe', 'Europa');
    dom.embedSubtitle.textContent = tr('embed_subtitle', 'Stufe {step} · {year} · {focus}', { step: state.currentStep, year: s.labelYear, focus: focusLabel });
    var anyFail = (simResult && simResult.kpis.failedEdges) || (powerResult && (powerResult.failures.powerEdges.length || powerResult.failures.powerConverters.length));
    dom.embedStatus.textContent = activeLayers.join(' · ') + (anyFail ? ' · ' + tr('embed_n1_active', 'N-1-Ausfall aktiv') : '');
    dom.embedFullLink.href = buildFullUrl();
  }

  function trimDocCacheToCurrentLang() {
    if (!state.docCache) return;
    var lang = window.TSBI18n ? window.TSBI18n.getLang() : 'de';
    Array.from(state.docCache.keys()).forEach(function (key) {
      if (key.indexOf(lang + '|') !== 0) state.docCache.delete(key);
    });
  }

  function refreshDynamicUiForLanguage() {
    updateStaticMeta();
    if (!data) return;
    buildMilestones();
    updateVariantControls();
    if (data.network && data.network.baulos0) renderBaulos0();
    refreshLayerLanguage();
    if (simResult) {
      updateKpis(data.network.stages[state.currentStep]);
      updateNutsLegend();
      updatePowerUI();
      renderSceDashboard();
      updateSimUI();
      updateTimelineUI();
      updateCounts();
      updateEmbedTopbar();
    }
    setPlayButton();
    var simToggle = $('simToggle');
    if (simToggle && dom.simSection) {
      var simCollapsed = dom.simSection.classList.contains('collapsed');
      simToggle.title = simCollapsed ? tr('map_sim_expand', 'Simulationsregler ausklappen') : tr('map_sim_collapse', 'Simulationsregler einklappen');
    }
    if (dom.storyCard) setStoryCollapsed(dom.storyCard.classList.contains('collapsed'));
    trimDocCacheToCurrentLang();
    if (state.modalOpen) {
      reloadActiveDocForLanguage();
    } else {
      state.docLoadToken++;
    }
  }

  function buildFullUrl() {
    var p = new URLSearchParams();
    p.set('stage', String(state.currentStep));
    if (window.TSBI18n) p.set('lang', window.TSBI18n.getLang());
    if (state.focusKey) p.set('focus', state.focusKey);
    var tokens = [];
    if (state.layerVisibility.motorways) tokens.push('highways');
    if (state.layerVisibility.rail) tokens.push('baseline');
    if (state.layerVisibility.hubs) tokens.push('terminals');
    if (state.layerVisibility.pilots || state.layerVisibility.cells || state.layerVisibility.crossBraces) tokens.push('tsb');
    if (state.layerVisibility.nuts) tokens.push('nuts2');
    if (state.layerVisibility.routes) tokens.push('routes');
    if (state.layerVisibility.europe) tokens.push('europe');
    if (state.layerVisibility.labels) tokens.push('labels');
    if (state.layerVisibility.power) tokens.push('power');
    if (state.layerVisibility.baulos0) tokens.push('baulos0');
    p.set('layers', tokens.join(','));
    if (state.layerVisibility.baulos0 && state.baulos0Phase !== 'all') p.set('baulos0_phase', state.baulos0Phase);
    if (state.layerVisibility.nuts) p.set('nuts2', state.nutsMode);
    if (state.layerVisibility.power || state.powerPreset !== 'live') p.set('power_preset', state.powerPreset);
    if (state.layerVisibility.routes) {
      var ids = visibleVariantIds();
      p.set('routes', ids.length === data.routes.variants.length ? 'all' : ids.join(','));
    }
    var failTokens = state.failures.edges
      .concat(state.failures.terminals.map(function (t) { return 'terminal:' + t; }))
      .concat((state.failures.powerEdges || []).map(function (id) { return 'power:' + id; }))
      .concat((state.failures.powerConverters || []).map(function (id) { return 'converter:' + id; }));
    if (failTokens.length) p.set('fail', failTokens.join(','));
    return 'map.html?' + p.toString();
  }

  /* ------------------------------------------------------------------------
     Slideshow, Tastatur & Controls
     ------------------------------------------------------------------------ */
  function buildMilestones() {
    dom.milestones.innerHTML = '';
    data.network.stages.forEach(function (s) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'milestone-btn';
      btn.dataset.step = String(s.step);
      var sTitle = stageTitle(s);
      btn.title = tr('milestone_title', 'Stufe {step} ({year}): {title}', { step: s.step, year: s.labelYear, title: sTitle });
      btn.setAttribute('aria-label', tr('milestone_aria', 'Stufe {step}, {year}: {title}', { step: s.step, year: s.labelYear, title: sTitle }));
      btn.innerHTML = '<span class="m-num">' + s.step + '</span><span class="m-year">' + esc(s.shortYear) + '</span>';
      btn.addEventListener('click', function () { stopSlideshow(); goToStep(s.step, true); });
      dom.milestones.appendChild(btn);
    });
  }

  function goToStep(step, shouldFly) {
    state.currentStep = clamp(step, 0, 9);
    renderStep(shouldFly);
  }

  function setPlayButton() {
    dom.playIcon.textContent = state.isPlaying ? '⏸' : '▶';
    dom.playText.textContent = state.isPlaying ? tr('play_pause', 'Pause') : tr('play_start', 'Abspielen');
    dom.playBtn.setAttribute('aria-label', state.isPlaying ? tr('map_play_aria_pause', 'Slideshow pausieren') : tr('map_play_aria_play', 'Slideshow abspielen'));
    dom.playBtn.setAttribute('aria-pressed', String(state.isPlaying));
  }

  function startSlideshow() {
    if (state.currentStep >= 9) goToStep(0, true);
    state.isPlaying = true;
    setPlayButton();
    var scheduleNext = function () {
      state.progressStart = Date.now();
      dom.progressFill.style.width = '0%';
      clearInterval(state.progressTimer);
      state.progressTimer = setInterval(function () {
        var pct = Math.min(100, ((Date.now() - state.progressStart) / SLIDE_DURATION_MS) * 100);
        dom.progressFill.style.width = pct + '%';
      }, 60);
      clearTimeout(state.slideTimer);
      state.slideTimer = setTimeout(function () {
        if (!state.isPlaying) return;
        if (state.currentStep < 9) { goToStep(state.currentStep + 1, true); scheduleNext(); }
        else stopSlideshow();
      }, SLIDE_DURATION_MS);
    };
    scheduleNext();
  }

  function stopSlideshow() {
    state.isPlaying = false;
    clearTimeout(state.slideTimer);
    clearInterval(state.progressTimer);
    if (dom.progressFill) dom.progressFill.style.width = '0%';
    setPlayButton();
  }

  function setSidebarVisible(visible) {
    dom.sidebar.classList.toggle('collapsed', !visible);
    dom.openSidebar.classList.toggle('visible', !visible);
    dom.timeline.classList.toggle('expanded', !visible);
    dom.openSidebar.setAttribute('aria-expanded', String(visible));
    if (!visible && dom.sidebar.contains(document.activeElement)) dom.openSidebar.focus();
  }

  function setStoryCollapsed(collapsed) {
    dom.storyCard.classList.toggle('collapsed', collapsed);
    dom.toggleStory.textContent = collapsed ? '▸' : '▾';
    dom.toggleStory.setAttribute('aria-expanded', String(!collapsed));
    dom.toggleStory.setAttribute('aria-label', collapsed ? tr('map_story_expand_aria', 'Infokarte ausklappen') : tr('map_story_collapse_aria', 'Infokarte einklappen'));
  }

  function setLayerVisibility(key, visible) {
    state.layerVisibility[key] = visible;
    if (key === 'labels') state.labelsEnabled = visible;
    if (layerGroups[key]) {
      if (visible) layerGroups[key].addTo(map); else map.removeLayer(layerGroups[key]);
    }
    var cb = $('toggle-' + key);
    if (cb) cb.checked = visible;
    if (key === 'hubs' && visible && simResult) renderTerminals();
    if (key === 'labels' && simResult) renderTerminals();
    if (key === 'routes' && visible) renderRoutes();
    if (key === 'europe' && visible) renderEuropeRoutes();
    if (key === 'power' && visible) renderPower();
    if (key === 'baulos0' && visible) renderBaulos0();
    if (key === 'nuts' && visible) { updateNutsStyles(); }
    updateEmbedTopbar();
    updateCounts();
  }

  function syncControlsFromState() {
    ['water', 'rail', 'motorways', 'cells', 'crossBraces', 'pilots', 'hubs', 'nuts', 'routes', 'europe', 'labels', 'power', 'baulos0'].forEach(function (key) {
      var cb = $('toggle-' + key);
      if (cb) cb.checked = !!state.layerVisibility[key];
    });
    setLayerVisibility('labels', !!state.layerVisibility.labels);
    updateBaulos0UI();
    updateNutsMode(state.nutsMode);
    updateVariantControls();
    var growth = state.simSettings.goodsGrowthPct, shift = state.simSettings.tsbShiftPct,
      thr = state.simSettings.terminalThroughputPct, reb = state.simSettings.reboundElasticityPct;
    $('simGrowth').value = growth; $('simShift').value = shift; $('simThroughput').value = thr; $('simRebound').value = reb;
    $('simLive').checked = state.simSettings.useLiveSnapshot !== false;
  }

  function bindEvents() {
    dom.playBtn.addEventListener('click', function () { if (state.isPlaying) stopSlideshow(); else startSlideshow(); });
    dom.prevBtn.addEventListener('click', function () { stopSlideshow(); goToStep(state.currentStep - 1, true); });
    dom.nextBtn.addEventListener('click', function () { stopSlideshow(); goToStep(state.currentStep + 1, true); });
    dom.slider.addEventListener('input', function (e) { stopSlideshow(); goToStep(parseInt(e.target.value, 10) || 0, false); });
    dom.slider.addEventListener('change', function () { if (state.autoCamera) flyToStage(data.network.stages[state.currentStep]); });
    dom.autoCamBtn.addEventListener('click', function () {
      state.autoCamera = !state.autoCamera;
      dom.autoCamBtn.classList.toggle('active', state.autoCamera);
      dom.autoCamBtn.setAttribute('aria-pressed', String(state.autoCamera));
      dom.autoCamBtn.textContent = tr(state.autoCamera ? 'auto_cam' : 'auto_cam_off', state.autoCamera ? '🎥 Auto-Kamera: AN' : '🎥 Auto-Kamera: AUS');
    });
    dom.toggleStory.addEventListener('click', function () { setStoryCollapsed(!dom.storyCard.classList.contains('collapsed')); });
    dom.closeSidebar.addEventListener('click', function () { setSidebarVisible(false); });
    dom.openSidebar.addEventListener('click', function () { setSidebarVisible(true); });

    Array.prototype.forEach.call(document.querySelectorAll('.basemap-btn'), function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.dataset.basemap;
        if (!basemaps[key]) return;
        map.removeLayer(currentBasemap);
        currentBasemap = basemaps[key].addTo(map);
        currentBasemapKey = key;
        Array.prototype.forEach.call(document.querySelectorAll('.basemap-btn'), function (b) {
          var active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', String(active));
        });
      });
    });

    ['water', 'rail', 'motorways', 'cells', 'crossBraces', 'pilots', 'hubs', 'nuts', 'routes', 'europe', 'labels', 'power', 'baulos0'].forEach(function (key) {
      var cb = $('toggle-' + key);
      if (cb) cb.addEventListener('change', function () { setLayerVisibility(key, cb.checked); });
    });

    // Baulos-0-Bauphasen (0a / 0b / Gesamt)
    Array.prototype.forEach.call(document.querySelectorAll('.baulos0-phase-btn'), function (btn) {
      btn.addEventListener('click', function () {
        var phase = normalizeBaulos0Phase(btn.dataset.baulos0Phase);
        state.baulos0Phase = phase;
        if (!state.layerVisibility.baulos0) setLayerVisibility('baulos0', true);
        renderBaulos0();
        showToast(tr('baulos0_phase_toast', 'Baulos 0: {phase}', { phase: baulos0PhaseLabel(phase) }));
      });
    });

    // SCE Core-Cap-Umschalter (5 % / 10 % / 15 %)
    Array.prototype.forEach.call(document.querySelectorAll('.sce-cap-btn'), function (btn) {
      btn.addEventListener('click', function () {
        state.sceCoreCapPct = normalizeSceCap(btn.dataset.sceCap);
        renderSceDashboard();
        showToast(tr('map_sce_cap_toast', 'SCE Core-Cap: {cap} %', { cap: fmt(state.sceCoreCapPct, 0) }));
      });
    });

    // Power-Presets (Lastszenarien)
    Array.prototype.forEach.call(document.querySelectorAll('.power-preset-btn'), function (btn) {
      btn.addEventListener('click', function () {
        var preset = btn.dataset.powerPreset;
        if (POWER_PRESETS.indexOf(preset) === -1) return;
        state.powerPreset = preset;
        if (!state.layerVisibility.power) setLayerVisibility('power', true);
        renderStep(false);
        showToast(tr('power_preset_toast', 'Lastszenario: {preset}', { preset: tr('power_preset_' + preset, preset) }));
      });
    });

    // Simulation controls
    function onSlider(id, prop) {
      var el = $(id);
      el.addEventListener('input', function () {
        state.simSettings[prop] = parseInt(el.value, 10) || 0;
        renderStep(false);
      });
    }
    onSlider('simGrowth', 'goodsGrowthPct');
    onSlider('simShift', 'tsbShiftPct');
    onSlider('simThroughput', 'terminalThroughputPct');
    onSlider('simRebound', 'reboundElasticityPct');
    $('simLive').addEventListener('change', function (e) {
      state.simSettings.useLiveSnapshot = e.target.checked;
      renderStep(false);
    });
    $('failModeBtn').addEventListener('click', function () {
      state.failureMode = !state.failureMode;
      renderStep(false);
      showToast(state.failureMode ? tr('toast_failure_mode_on', 'Störungsmodus aktiv: TSB-Kante oder Terminal anklicken.') : tr('toast_failure_mode_off', 'Störungsmodus beendet. Aktive Ausfälle bleiben bis zum Reset.'), state.failureMode ? 'error' : '');
    });
    $('simResetBtn').addEventListener('click', function () {
      state.simSettings = Object.assign({}, SIM.DEFAULT_SETTINGS);
      state.failures = { edges: [], terminals: [], powerEdges: [], powerConverters: [] };
      state.powerPreset = 'live';
      state.failureMode = false;
      syncControlsFromState();
      renderStep(false);
      showToast(tr('toast_reset_done', 'Standardwerte wiederhergestellt, alle Störungen aufgehoben.'));
    });

    // Variant controls
    Array.prototype.forEach.call(document.querySelectorAll('.variant-btn'), function (btn) {
      btn.addEventListener('click', function () {
        state.activeCorridor = btn.dataset.corridor;
        state.variantFilter = null;
        state.routeShowAll = false;
        setLayerVisibility('routes', true);
        renderRoutes();
      });
    });

    // NUTS mode
    ['ist', 'pull'].forEach(function (mode) {
      var btn = $('nutsMode' + (mode === 'ist' ? 'Ist' : 'Pull'));
      if (btn) btn.addEventListener('click', function () {
        if (!state.layerVisibility.nuts) setLayerVisibility('nuts', true);
        updateNutsMode(mode);
      });
    });

    // Einklappbarer Simulationsabschnitt
    var simToggle = $('simToggle');
    if (simToggle) simToggle.addEventListener('click', function () {
      var box = $('simSection');
      var collapsed = box.classList.toggle('collapsed');
      simToggle.textContent = collapsed ? '▸' : '▾';
      simToggle.setAttribute('aria-expanded', String(!collapsed));
      simToggle.title = collapsed ? tr('map_sim_expand', 'Simulationsregler ausklappen') : tr('map_sim_collapse', 'Simulationsregler einklappen');
    });

    // Modal & docs
    $('conceptBtn').addEventListener('click', openModal);
    $('closeModalBtn').addEventListener('click', closeModal);
    dom.modal.addEventListener('click', function (e) { if (e.target === dom.modal) closeModal(); });
    dom.modalTabs.forEach(function (tab) {
      tab.addEventListener('click', function () { selectDoc(parseInt(tab.dataset.docIndex, 10) || 0); });
    });
    dom.modal.querySelector('.modal-tabs').addEventListener('keydown', function (e) {
      if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].indexOf(e.key) === -1) return;
      e.preventDefault();
      var cur = state.activeDoc;
      var next = e.key === 'Home' ? 0 : e.key === 'End' ? DOCS.length - 1 : (cur + (e.key === 'ArrowRight' ? 1 : -1) + DOCS.length) % DOCS.length;
      selectDoc(next);
      dom.modalTabs[next].focus();
    });

    $('exportBtn').addEventListener('click', exportGeoJSON);

    map.on('zoomend', function () { if (state.layerVisibility.hubs && simResult) renderTerminals(); });
    map.on('resize', function () { if (state.layerVisibility.hubs && simResult) renderTerminals(); });

    document.addEventListener('keydown', onGlobalKeydown, true);
  }

  function onGlobalKeydown(e) {
    if (state.modalOpen) {
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
      if (e.key === 'Tab') { trapModalFocus(e); return; }
      return;
    }
    if (state.embed) return;
    var t = e.target;
    var tag = t && t.tagName;
    var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable);
    if (typing) return;
    var buttonLike = t && t.closest && t.closest('button, a, [role="tab"]');
    if (e.code === 'ArrowRight') {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault(); stopSlideshow(); goToStep(state.currentStep + 1, true);
    } else if (e.code === 'ArrowLeft') {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault(); stopSlideshow(); goToStep(state.currentStep - 1, true);
    } else if (e.code === 'Space') {
      if (buttonLike) return;
      e.preventDefault();
      if (state.isPlaying) stopSlideshow(); else startSlideshow();
    }
  }

  /* ------------------------------------------------------------------------
     Konzept-Modal (Markdown)
     ------------------------------------------------------------------------ */
  function trapModalFocus(e) {
    var focusables = Array.prototype.slice.call(dom.modal.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])')).filter(function (el) {
      return !el.disabled && el.offsetParent !== null;
    });
    if (!focusables.length) return;
    var first = focusables[0], last = focusables[focusables.length - 1];
    if (e.shiftKey && (document.activeElement === first || !dom.modal.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !dom.modal.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  }

  function openModal() {
    if (state.modalOpen) return;
    state.modalOpen = true;
    state.modalTrigger = document.activeElement;
    stopSlideshow();
    dom.modal.hidden = false;
    dom.modal.classList.add('open');
    selectDoc(state.activeDoc || 0);
    dom.closeModal.focus();
  }

  function closeModal() {
    if (!state.modalOpen) return;
    state.modalOpen = false;
    state.docLoadToken++;
    dom.modal.classList.remove('open');
    dom.modal.hidden = true;
    if (state.modalTrigger && typeof state.modalTrigger.focus === 'function') state.modalTrigger.focus();
  }

  function docFetch(file) {
    var lang = window.TSBI18n ? window.TSBI18n.getLang() : 'de';
    var candidates = ['docs/' + lang + '/' + file];
    if (lang !== 'en') candidates.push('docs/en/' + file);
    if (lang !== 'de') candidates.push('docs/de/' + file);
    candidates.push('docs/' + file);
    var key = lang + '|' + file;
    if (!state.docCache.has(key)) {
      var p = (function tryNext(i) {
        if (i >= candidates.length) return Promise.reject(new Error(tr('doc_not_found', 'Dokument nicht gefunden: {file}', { file: file })));
        var url = candidates[i];
        return fetch(url, { cache: 'no-store' }).then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text().then(function (txt) { return { url: url, text: txt }; });
        }).catch(function () { return tryNext(i + 1); });
      })(0);
      p.catch(function () { state.docCache.delete(key); });
      state.docCache.set(key, p);
    }
    return state.docCache.get(key);
  }

  function updateModalTabState(idx, doc) {
    dom.modalTabs.forEach(function (tab, i) {
      var active = i === idx;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    dom.docPanel.setAttribute('aria-labelledby', doc.id);
  }

  function selectDoc(index, opts) {
    opts = opts || {};
    var idx = clamp(index, 0, DOCS.length - 1);
    state.activeDoc = idx;
    var doc = DOCS[idx];
    var file = doc.file || doc.url.split('/').pop();
    updateModalTabState(idx, doc);
    var token = ++state.docLoadToken;
    var keepContent = !!opts.keepContent;
    var prevScroll = keepContent ? dom.docPanel.scrollTop : 0;
    if (!keepContent) {
      dom.docSource.textContent = '… ' + file;
      dom.docPanel.innerHTML = '<div class="doc-loading"><span class="spinner" aria-hidden="true"></span> ' + esc(tr('doc_loading', 'Dokument wird geladen …')) + '</div>';
      dom.docPanel.scrollTop = 0;
    }
    docFetch(file).then(function (res) {
      if (token !== state.docLoadToken || !state.modalOpen) return;
      dom.docSource.textContent = tr('doc_source_prefix', 'Quelle:') + ' ' + res.url;
      dom.docPanel.innerHTML = '<article class="doc-content">' + renderMarkdown(res.text) + '</article>';
      if (keepContent) {
        var maxScroll = Math.max(0, dom.docPanel.scrollHeight - dom.docPanel.clientHeight);
        dom.docPanel.scrollTop = Math.min(prevScroll, maxScroll);
      } else {
        dom.docPanel.scrollTop = 0;
      }
    }).catch(function (err) {
      if (token !== state.docLoadToken || !state.modalOpen) return;
      dom.docPanel.innerHTML = '<div class="doc-error"><strong>' + esc(tr('doc_error', 'Dokument konnte nicht geladen werden.')) + '</strong><span>' + esc(doc.url) + ' (' + esc(err.message) + ')</span><span><code>python3 -m http.server 8080</code></span></div>';
      dom.docPanel.scrollTop = 0;
    });
  }

  function reloadActiveDocForLanguage() {
    if (!state.modalOpen) return;
    selectDoc(state.activeDoc || 0, { keepContent: true });
  }

  function inlineMd(text) {
    var codeSpans = [];
    var s = String(text).replace(/`([^`]+)`/g, function (m, code) {
      codeSpans.push(code);
      return '\u0000C' + (codeSpans.length - 1) + '\u0000';
    });
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, label, href) {
      var clean = href.replace(/&amp;/g, '&');
      var safe = /^(https?:\/\/|mailto:|#|\/|\.\/)/i.test(clean) ? href : '#';
      var external = /^https?:/i.test(clean);
      return '<a href="' + safe + '"' + (external ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + label + '</a>';
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    return s.replace(/\u0000C(\d+)\u0000/g, function (m, i) { return '<code>' + esc(codeSpans[Number(i)]) + '</code>'; });
  }

  function renderMarkdown(md) {
    var lines = String(md).replace(/\r\n/g, '\n').split('\n');
    var out = [], i = 0;
    function isTableSep(line) { return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line); }
    function splitRow(line) {
      var t = line.trim();
      if (t.charAt(0) === '|') t = t.slice(1);
      if (t.charAt(t.length - 1) === '|') t = t.slice(0, -1);
      return t.split('|').map(function (c) { return c.trim(); });
    }
    function isBlockStart(line) {
      return /^(#{1,4})\s+/.test(line) || /^```/.test(line.trim()) || /^(-{3,}|\*{3,}|_{3,})\s*$/.test(line.trim()) ||
        line.charAt(0) === '>' || /^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line) || line.trim().charAt(0) === '|';
    }
    while (i < lines.length) {
      var line = lines[i];
      if (!line.trim()) { i++; continue; }
      if (/^```/.test(line.trim())) {
        i++; var code = [];
        while (i < lines.length && !/^```/.test(lines[i].trim())) { code.push(lines[i]); i++; }
        i++;
        out.push('<pre><code>' + esc(code.join('\n')) + '</code></pre>');
        continue;
      }
      var h = /^(#{1,4})\s+(.*)$/.exec(line);
      if (h) { out.push('<h' + h[1].length + '>' + inlineMd(h[2]) + '</h' + h[1].length + '>'); i++; continue; }
      if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(line.trim())) { out.push('<hr />'); i++; continue; }
      if (line.trim().charAt(0) === '|' && lines[i + 1] && isTableSep(lines[i + 1])) {
        var header = splitRow(line); i += 2; var rows = [];
        while (i < lines.length && lines[i].trim().charAt(0) === '|') { rows.push(splitRow(lines[i])); i++; }
        var thead = '<thead><tr>' + header.map(function (c) { return '<th>' + inlineMd(c) + '</th>'; }).join('') + '</tr></thead>';
        var tbody = '<tbody>' + rows.map(function (r) {
          return '<tr>' + header.map(function (_, idx) { return '<td>' + inlineMd(r[idx] == null ? '' : r[idx]) + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody>';
        out.push('<div class="table-wrap"><table>' + thead + tbody + '</table></div>');
        continue;
      }
      if (line.charAt(0) === '>') {
        var quote = [];
        while (i < lines.length && lines[i].charAt(0) === '>') { quote.push(lines[i].replace(/^>\s?/, '')); i++; }
        out.push('<blockquote><p>' + quote.map(inlineMd).join('<br/>') + '</p></blockquote>');
        continue;
      }
      if (/^\s*[-*]\s+/.test(line)) {
        var items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*[-*]\s+/, '')); i++; }
        out.push('<ul>' + items.map(function (it) { return '<li>' + inlineMd(it) + '</li>'; }).join('') + '</ul>');
        continue;
      }
      if (/^\s*\d+\.\s+/.test(line)) {
        var oitems = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) { oitems.push(lines[i].replace(/^\s*\d+\.\s+/, '')); i++; }
        out.push('<ol>' + oitems.map(function (it) { return '<li>' + inlineMd(it) + '</li>'; }).join('') + '</ol>');
        continue;
      }
      var para = [];
      while (i < lines.length && lines[i].trim() && !(para.length && isBlockStart(lines[i]))) {
        if (!para.length && isBlockStart(lines[i])) break;
        para.push(lines[i].trim()); i++;
      }
      if (!para.length) { para.push(lines[i].trim()); i++; }
      out.push('<p>' + inlineMd(para.join(' ')) + '</p>');
    }
    return out.join('\n');
  }

  /* ------------------------------------------------------------------------
     GeoJSON-Export
     ------------------------------------------------------------------------ */
  function buildGeoJSON() {
    var step = state.currentStep;
    var stepInfo = data.network.stages[step];
    var features = [];
    var lv = state.layerVisibility;
    var k = simResult.kpis;

    if (lv.hubs) {
      data.terminals.forEach(function (t) {
        var ts = simResult.terminals[t.id];
        var vis = terminalVisual(t);
        features.push({
          type: 'Feature',
          properties: {
            id: t.id, name: t.name, shortName: t.shortName, layer: 'freight_terminal', terminalType: t.terminalType,
            country: t.country, pressure: t.pressure, capacity: t.capacityText, connectStage: t.connectStage,
            tsb_connected: !!ts.connected, connection_status: ts.status, is_super_hub: !!t.isSuperHub,
            pulse_px: vis.pulseSize, pulse_unrelieved_px: vis.rawPulse, failed: !!ts.failed,
            backpressure: !!ts.backpressure, utilization_pct: ts.utilizationPct, baseline_teu_day: ts.baselineTeu,
            inflow_teu_day: ts.inflowTeu, total_teu_day: ts.totalTeu, capacity_teu_day: ts.capacityTeu,
            excess_teu_day: ts.excessTeu, excess_lkw_day: ts.excessLkw, degree_in_tsb_graph: ts.degree,
            source_ids: ['src_15']
          },
          geometry: { type: 'Point', coordinates: [t.coords[1], t.coords[0]] }
        });
      });
    }

    if (lv.motorways) {
      data.highways.forEach(function (mw) {
        var m = simResult.motorways[mw.id];
        features.push({
          type: 'Feature',
          properties: {
            id: mw.id, name: mw.name, layer: 'motorway_load', stage: step, year: m.year,
            base_lkw_2026: mw.baseLkw, base_load_2026_pct: mw.baseLoad2026, annual_growth: mw.annualGrowth,
            live_damping_factor: m.liveDamping, projected_lkw_no_tsb: m.noTsbLkw, projected_load_no_tsb_pct: m.noTsbLoad,
            actual_lkw_with_tsb: m.withTsbLkw, actual_load_with_tsb_pct: m.withTsbLoad, saved_lkw_per_day: m.savedLkw,
            effective_relief_pct: m.effectiveReliefPct, served_lkw_per_day: m.servedLkw, spilled_lkw_per_day: m.spilledLkw,
            funnel_lkw_per_day: m.funnelLkw, rebound_lkw_per_day: m.reboundLkw, backpressure_lkw_per_day: m.backpressureLkw,
            delta_load_pct: m.deltaLoad, trend: m.trend, status: m.statusLabel, anchor_edge_id: m.anchorEdgeId, route_type: m.routeType, stroke: m.color, source_ids: ['src_15', 'src_09']
          },
          geometry: { type: 'LineString', coordinates: toLngLat(mw.coords) }
        });
      });
    }

    if (lv.pilots) {
      data.network.pilots.forEach(function (p) {
        if (p.step > step) return;
        var es = edgeForRef('pilot:' + p.id);
        features.push({
          type: 'Feature',
          properties: {
            id: p.id, name: p.name, layer: 'tsb_pilot', step: p.step, km: p.km, stroke: p.color,
            failed: !!(es && es.failed), overloaded: !!(es && es.overloaded), load_lkw_day: es ? es.loadLkw : 0,
            capacity_lkw_day: es ? es.capacityLkw : null, utilization_pct: es ? es.utilizationPct : null, carried_by: es ? es.carriedBy : []
          },
          geometry: { type: 'LineString', coordinates: toLngLat(p.coords) }
        });
      });
    }

    if (lv.cells) {
      data.network.cells.forEach(function (c) {
        if (c.step > step) return;
        var cellEdges = Object.keys(simResult.edges).map(function (id) { return simResult.edges[id]; }).filter(function (e) {
          return e.kind === 'cell' && e.layer === c.id && e.refs.some(function (r) { return r.indexOf('cell:' + c.id + ':') === 0; });
        });
        features.push({
          type: 'Feature',
          properties: {
            id: c.id, name: c.name, layer: 'tsb_cell', step: c.step, km: c.km, stroke: c.color, 'fill-opacity': 0, fill: false,
            description: c.description || '', label_pos: c.labelPos, n_minus_1_redundant: true,
            failed_edges: cellEdges.filter(function (e) { return e.failed; }).length,
            overloaded_edges: cellEdges.filter(function (e) { return e.overloaded; }).length, source_ids: ['src_15']
          },
          geometry: { type: 'Polygon', coordinates: [toLngLat(c.coords)] }
        });
      });
    }

    if (lv.crossBraces) {
      data.network.crossBraces.forEach(function (b) {
        if (b.step > step) return;
        var es = edgeForRef('brace:' + b.id);
        features.push({
          type: 'Feature',
          properties: {
            id: b.id, name: b.name, layer: 'tsb_crossbrace', step: b.step, km: b.km, stroke: '#fbbf24', note: b.note || '',
            failed: !!(es && es.failed), overloaded: !!(es && es.overloaded), load_lkw_day: es ? es.loadLkw : 0,
            capacity_lkw_day: es ? es.capacityLkw : null, utilization_pct: es ? es.utilizationPct : null, carried_by: es ? es.carriedBy : []
          },
          geometry: { type: 'LineString', coordinates: toLngLat(b.coords) }
        });
      });
    }

    if (lv.routes) {
      visibleVariantIds().forEach(function (id) {
        var v = data.routes.variants.find(function (x) { return x.id === id; });
        if (!v) return;
        features.push({
          type: 'Feature',
          properties: {
            id: v.id, name: v.name, layer: 'route_variant', corridor: v.corridor, variant: v.variant, mode: v.mode,
            length_km: v.length_km, max_gradient_pct: v.max_gradient_pct, min_radius_m: v.min_radius_m, tunnel_km: v.tunnel_km,
            capex_base_mio_eur: v.capex_base_mio_eur, capex_low_mio_eur: v.capex_low_mio_eur, capex_high_mio_eur: v.capex_high_mio_eur,
            capex_with_risk_buffer_mio_eur: v.capex_with_risk_buffer_mio_eur, construction_years: v.construction_years,
            planning_status: v.planning_status, stroke: v.color, source_ids: v.source_ids
          },
          geometry: { type: 'LineString', coordinates: toLngLat(v.coords) }
        });
      });
    }

    if (lv.rail) {
      data.baseline.rail.forEach(function (r) {
        var tabu = r.name.indexOf('Fehmarnbelt') !== -1 || r.corridor === 'Fehmarnbelttunnel';
        features.push({
          type: 'Feature',
          properties: { id: r.id, name: r.name, layer: 'tent_rail', corridor: r.corridor, tabu: !!r.tabu || tabu, note: r.note || '', stroke: '#60a5fa', source_ids: ['src_15'] },
          geometry: { type: 'LineString', coordinates: toLngLat(r.coords) }
        });
      });
    }

    if (lv.water) {
      data.baseline.waterways.forEach(function (w) {
        var canal = w.kind.indexOf('Kanal') !== -1;
        features.push({
          type: 'Feature',
          properties: { id: w.id, name: w.name, layer: 'waterway', kind: w.kind, low_water_risk: !!w.lowWaterRisk, note: w.note || '', stroke: canal ? '#14b8a6' : '#0ea5e9', source_ids: ['src_15'] },
          geometry: { type: 'LineString', coordinates: toLngLat(w.coords) }
        });
      });
      data.baseline.shortSea.forEach(function (s) {
        features.push({
          type: 'Feature',
          properties: { id: s.id, name: s.name, layer: 'short_sea', kind: s.kind, note: s.note || '', stroke: '#22d3ee', source_ids: ['src_15'] },
          geometry: { type: 'LineString', coordinates: toLngLat(s.coords) }
        });
      });
    }

    if (lv.nuts) {
      var regions = simResult.prosperity.regions;
      data.nuts.features.forEach(function (f) {
        var p = f.properties; var r = regions[p.nuts_id] || {};
        features.push({
          type: 'Feature',
          properties: {
            nuts_id: p.nuts_id, name: p.name, country: p.country, layer: 'nuts2_prosperity', gdp_pps_pct_eu27: p.gdp_pps, gdp_year: p.gdp_year,
            pull_delta: r.delta != null ? r.delta : 0, pull_classification: r.classification || 'neutral',
            distance_to_nearest_hub_km: r.distanceKm != null ? r.distanceKm : null, nearest_hub: r.nearestHub || null,
            within_250km: r.within250km != null ? r.within250km : null, network_mass: r.networkMass != null ? r.networkMass : null,
            mode_rendered: state.nutsMode, source_ids: ['src_10', 'src_16']
          },
          geometry: f.geometry
        });
      });
    }

    if (lv.power && powerResult) {
      powerResult.edgeList.forEach(function (e) {
        features.push({
          type: 'Feature',
          properties: {
            id: e.id, name: powerName(e), layer: 'power_edge', power_type: e.type, role: e.role, stage: e.stage,
            from: e.from, to: e.to, voltage_kv: e.voltageKv, capacity_gw: e.capacityGw, flow_gw: e.flowGw,
            abs_flow_gw: e.absFlowGw, load_pct: e.loadPct, overloaded: !!e.overloaded, failed: !!e.failed,
            curtailment_mw: e.curtailmentMw, km: e.km, network_ref: e.networkRef || null,
            pv_mwp_per_km: e.pvMwpPerKm, pv_capacity_mwp: e.pvCapacityMwp, power_preset: powerResult.preset,
            stroke: powerEdgeColor(e), source_ids: e.sourceIds
          },
          geometry: { type: 'LineString', coordinates: toLngLat(e.coords) }
        });
      });
      powerResult.converterList.forEach(function (c) {
        features.push({
          type: 'Feature',
          properties: {
            id: c.id, name: powerName(c), layer: 'power_converter', kind: c.kind, stage: c.stage, zone: c.zone,
            terminal_id: c.terminalId || null, converter_gw: c.converterGw, battery_mwh: c.batteryMwh,
            throughput_gw: c.throughputGw, load_pct: c.loadPct, overloaded: !!c.overloaded, failed: !!c.failed,
            curtailment_mw: c.curtailmentMw, power_preset: powerResult.preset, source_ids: c.sourceIds
          },
          geometry: { type: 'Point', coordinates: [c.coords[1], c.coords[0]] }
        });
      });
    }

    if (lv.baulos0) {
      var b0Ctx = baulos0Context();
      if (b0Ctx) {
        var b0 = b0Ctx.b0;
        var show0aGeo = state.baulos0Phase !== '0b';
        var show0bGeo = state.baulos0Phase !== '0a';
        function pushBaulos0Line(coords, kind, role, km, stroke) {
          if (!baulos0ValidLine(coords)) return;
          features.push({
            type: 'Feature',
            properties: {
              id: 'baulos0-' + role, name: tr('baulos0_' + role + '_name', role), layer: 'baulos0_line',
              baulos0_phase: kind, role: role, length_km: km, stroke: stroke, source_ids: b0.source_ids || ['src_01', 'src_12', 'src_18']
            },
            geometry: { type: 'LineString', coordinates: toLngLat(coords) }
          });
        }
        if (show0aGeo) {
          pushBaulos0Line((b0.main_axis && b0.main_axis.coords) || b0Ctx.route.coords, '0a', 'axis_0a', b0.axis_length_km, '#14b8a6');
          pushBaulos0Line((b0.offline_loop && b0.offline_loop.coords) || b0Ctx.route.loop_coords, '0a', 'loop', b0.loop_length_km, '#22d3ee');
        }
        if (show0bGeo) {
          pushBaulos0Line((b0.expansion_0b && b0.expansion_0b.coords) || b0Ctx.route.south_east_coords, '0b', 'axis_0b', b0.expansion_0b && b0.expansion_0b.approx_length_km, '#f59e0b');
        }
        ((b0.anchors) || []).forEach(function (anchor) {
          if (!anchor || !baulos0ValidCoord(anchor.coords)) return;
          if (anchor.id === 'REGENSBURG_HAFEN' && !show0bGeo) return;
          if ((anchor.id === 'NUE_HAFEN_GVZ' || anchor.id === 'FEUCHT_LOOP') && !show0aGeo) return;
          features.push({
            type: 'Feature',
            properties: {
              id: anchor.id, name: baulos0AnchorName(anchor), layer: 'baulos0_anchor', role: anchor.role,
              terminal_id: anchor.terminal_id || null, baulos0_phase: state.baulos0Phase,
              source_ids: b0.source_ids || ['src_01', 'src_11', 'src_12', 'src_18']
            },
            geometry: { type: 'Point', coordinates: [anchor.coords[1], anchor.coords[0]] }
          });
        });
      }
    }

    return {
      type: 'FeatureCollection',
      name: 'tsb_europa_backbone',
      title: tr('geojson_title', 'TSB Europa-Backbone (Güterverkehr) – Simulation & Wohlstandsmodell'),
      stage: step, stage_label: tr('geojson_stage_label', 'Stufe {step} / 9', { step: step }), year: stepInfo.year, period: stepInfo.labelYear, stage_title: stageTitle(stepInfo),
      exported_at: new Date().toISOString(), generator: 'TSBSimulation v' + SIM.VERSION + (PG ? ' + TSBPowerSimulation v' + PG.VERSION : ''),
      baulos0_phase: state.baulos0Phase,
      power_preset: powerResult ? powerResult.preset : null,
      power_kpis: powerResult ? Object.assign({}, powerResult.kpis) : null,
      power_sector: powerResult ? Object.assign({}, powerResult.sector) : null,
      settings: Object.assign({}, simResult.settings),
      live: Object.assign({}, simResult.live),
      kpis: {
        tsb_km: k.tsbKm, saved_lkw_per_day: k.savedLkwPerDay, avg_load_no_tsb_pct: k.avgLoadNoTsb,
        avg_load_with_tsb_pct: k.avgLoadWithTsb, connected_terminals: k.connectedTerminals, total_terminals: k.totalTerminals,
        improved_motorways: k.improvedMotorways, worsened_motorways: k.worsenedMotorways, backpressure_terminals: k.backpressureTerminals,
        failed_terminals: k.failedTerminals, overloaded_edges: k.overloadedEdges, failed_edges: k.failedEdges,
        funnel_lkw_per_day: k.funnelLkwPerDay, rebound_lkw_per_day: k.reboundLkwPerDay, backpressure_lkw_per_day: k.backpressureLkwPerDay,
        spilled_lkw_per_day: k.spilledLkwPerDay
      },
      prosperity_summary: Object.assign({}, simResult.prosperity.summary),
      failures: {
        edges: state.failures.edges.slice(), terminals: state.failures.terminals.slice(),
        power_edges: (state.failures.powerEdges || []).slice(), power_converters: (state.failures.powerConverters || []).slice()
      },
      features: features
    };
  }

  function exportGeoJSON() {
    try {
      var geojson = buildGeoJSON();
      var blob = new Blob([JSON.stringify(geojson, null, 2)], { type: 'application/geo+json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'tsb_europa_backbone.geojson';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
      showToast(tr('geojson_export_ok', 'GeoJSON exportiert: {file} · Stufe {step} · {count} Objekte', { file: 'tsb_europa_backbone.geojson', step: state.currentStep, count: geojson.features.length }));
    } catch (err) {
      showToast(tr('geojson_export_failed', 'GeoJSON-Export fehlgeschlagen: {message}', { message: err.message }), 'error');
    }
  }

  /* ------------------------------------------------------------------------
     Embed-Modus
     ------------------------------------------------------------------------ */
  function setupEmbedMode() {
    document.body.classList.add('embed-mode');
    dom.embedTopbar.hidden = false;
    updateEmbedTopbar();
  }

  function startApp() {
    if (window.TSBI18nReady && window.TSBI18nReady.then) window.TSBI18nReady.then(init).catch(init);
    else init();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startApp);
  else startApp();
})();
