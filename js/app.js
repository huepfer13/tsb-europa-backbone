/* ==========================================================================
   TSB Europa-Backbone – Karten-Engine (map.html)
   Leaflet-Karte, Simulation, Live-Snapshot, NUTS-2-Pull, Trassenvarianten,
   Konzept-Modal (Markdown) und GeoJSON-Export. Vanilla JS, keine Bundles.
   ========================================================================== */
(function () {
  'use strict';

  var SIM = window.TSBSimulation;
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
    { id: 'docTab06', file: '06_Multi_Utility_und_Topologie_Trassierung.md', url: 'docs/06_Multi_Utility_und_Topologie_Trassierung.md', label: 'Multi-Utility & Geologie' }
  ];
  var DATA_URLS = {
    terminals: 'data/terminals.json',
    highways: 'data/highways.json',
    baseline: 'data/baseline_infra.json',
    network: 'data/tsb_network.json',
    liveSnapshot: 'data/live_snapshot.json',
    routes: 'data/route_variants.json',
    sources: 'data/sources.json',
    costModel: 'data/cost_model.json',
    nuts: 'data/nuts2_prosperity.geojson'
  };
  var TYPE_LABEL = {
    seehafen: 'Seehafen-Terminal', kv_bahnhof: 'KV-Bahnhof / GVZ',
    binnenhafen: 'Binnenhafen-Terminal', autobahn_hub: 'Super-Knoten GVZ / Autobahn-Hub'
  };
  var FOCUS_PRESETS = {
    europe: [[36.0, -5.8], [55.8, 29.2]],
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
    variantFilter: null,
    routeShowAll: false,
    layerVisibility: {
      water: true, rail: true, motorways: true, cells: true, crossBraces: true,
      pilots: true, hubs: true, nuts: false, routes: false, labels: true
    },
    simSettings: SIM ? Object.assign({}, SIM.DEFAULT_SETTINGS) : {},
    failures: { edges: [], terminals: [] },
    docCache: new Map(),
    docLoadToken: 0,
    modalOpen: false,
    modalTrigger: null,
    activeDoc: 0,
    nutsLayers: new Map(),
    nutsLayer: null,
    renderQueued: false
  };

  var map, basemaps, currentBasemapKey = 'esriDark', currentBasemap;
  var layerGroups = {};
  var data, simResult, catalog;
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
      html += '<a class="cite" href="index.html#quelle-' + id + '" target="_top" title="' + esc(badge + ' ' + (src.publisher || '') + ' – ' + (src.title || '') + (ctx ? ' — ' + ctx : '')) + '">[' + src.index + ']</a> ';
    });
    return html ? '<div class="popup-sources"><span>' + esc(tr('popup_quellen_prefix', 'Quellen:')) + '</span> ' + html + '</div>' : '';
  }
  function popupOpen(layer, html, latlng) {
    layer.unbindPopup();
    layer.bindPopup(html, POPUP_OPTS);
    if (latlng) layer.openPopup(latlng); else layer.openPopup();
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

  /* ------------------------------------------------------------------------
     URL-Parameter
     ------------------------------------------------------------------------ */
  function applyUrlParams() {
    var layersParam = params.get('layers');
    if (layersParam != null) {
      var tokens = layersParam.toLowerCase().split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      var keys = ['water', 'rail', 'motorways', 'cells', 'crossBraces', 'pilots', 'hubs', 'nuts', 'routes', 'labels'];
      keys.forEach(function (k) { state.layerVisibility[k] = false; });
      tokens.forEach(function (t) {
        if (t === 'highways' || t === 'motorways') state.layerVisibility.motorways = true;
        else if (t === 'baseline') { state.layerVisibility.rail = true; state.layerVisibility.water = true; }
        else if (t === 'terminals' || t === 'hubs') state.layerVisibility.hubs = true;
        else if (t === 'tsb') { state.layerVisibility.pilots = true; state.layerVisibility.cells = true; state.layerVisibility.crossBraces = true; }
        else if (t === 'nuts2' || t === 'nuts') state.layerVisibility.nuts = true;
        else if (t === 'routes' || t === 'variants') state.layerVisibility.routes = true;
        else if (t === 'labels') state.layerVisibility.labels = true;
        else if (t === 'all') keys.forEach(function (k) { state.layerVisibility[k] = true; });
      });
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
    if (/^P\d+[ab]?$/i.test(t)) return 'pilot:' + t.toUpperCase().replace('P4A', 'P4a').replace('P4B', 'P4b');
    if (/^B\d+$/i.test(t)) return 'brace:' + t.toUpperCase();
    if (/^[A-Z]{3}$/.test(t)) return 'terminal:' + t;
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
      variantChips: $('variantChips'), nutsLegend: $('nutsLegend'), simSection: $('simSection')
    };
    if (!window.L || !SIM) { showFatal('Leaflet oder die Simulations-Engine konnten nicht geladen werden.'); return; }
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
      renderRoutes();
      buildMilestones();
      syncControlsFromState();
      bindEvents();
      renderStep(false);
      if (window.TSBI18n) window.TSBI18n.onChange(function () { if (simResult) { renderStep(false); } });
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
      if (!Array.isArray(out.terminals) || out.terminals.length !== 41) throw new Error('terminals.json: 41 Terminals erwartet');
      if (!Array.isArray(out.highways) || out.highways.length !== 18) throw new Error('highways.json: 18 Autobahnen erwartet');
      if (!out.network || !Array.isArray(out.network.stages) || out.network.stages.length !== 10) throw new Error('tsb_network.json: 10 Ausbaustufen erwartet');
      return out;
    });
  }

  function showFatal(message) {
    var el = dom.status || $('mapStatus');
    if (!el) return;
    el.hidden = false;
    el.classList.add('is-error');
    var hint = window.location.protocol === 'file:'
      ? 'Bitte lokal starten: <code>python3 -m http.server 8080</code> und <code>http://localhost:8080/map.html</code> öffnen (fetch() funktioniert nicht über file://).'
      : 'Bitte lokalen HTTP-Server starten: <code>python3 -m http.server 8080</code>.';
    el.innerHTML = '<strong>Karte konnte nicht geladen werden.</strong><span>' + esc(message) + '</span><span class="status-hint">' + hint + '</span>';
  }

  function initMap() {
    map = L.map('map', {
      center: [49.0, 10.5], zoom: 5, minZoom: 4, maxZoom: 16, zoomControl: false,
      attributionControl: true, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 120
    });
    L.control.zoom({ position: 'topright', zoomInTitle: 'Vergrößern', zoomOutTitle: 'Verkleinern' }).addTo(map);
    map.attributionControl.setPrefix(false);
    var panes = { nuts: 405, water: 410, rail: 420, motorways: 430, cells: 440, crossBraces: 450, cellLabels: 460, pilots: 470, routes: 480, failures: 485 };
    Object.keys(panes).forEach(function (name) {
      var pane = map.createPane('pane-' + name);
      pane.style.zIndex = String(panes[name]);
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
    ['nuts', 'water', 'rail', 'motorways', 'cells', 'crossBraces', 'pilots', 'routes', 'hubs'].forEach(function (key) {
      layerGroups[key] = L.layerGroup();
      if (state.layerVisibility[key]) layerGroups[key].addTo(map);
    });
  }

  /* ------------------------------------------------------------------------
     Statische Bestands-Layer
     ------------------------------------------------------------------------ */
  function initStaticLayers() {
    data.baseline.rail.forEach(function (r) {
      var tabu = r.name.indexOf('Fehmarnbelt') !== -1 || r.corridor === 'Fehmarnbelttunnel';
      var line = L.polyline(r.coords, {
        pane: 'pane-rail', color: tabu ? '#93c5fd' : '#60a5fa', weight: tabu ? 2.9 : 2.2,
        opacity: tabu ? 0.72 : 0.5, dashArray: tabu ? '3 6' : '7 7', lineCap: 'round', lineJoin: 'round'
      });
      line.bindTooltip('<strong>TEN-T-Schiene:</strong> ' + esc(r.name) + (tabu ? '<br/><span class="tt-warn">Tabu-Layer · kein TSB-Ring über den Belt</span>' : ''), { sticky: true });
      line.on('click', function () {
        popupOpen(line,
          '<div class="popup-box"><span class="popup-badge" style="background:#60a5fa22;color:#93c5fd;border:1px solid #60a5fa66;">TEN-T-Schiene · Bestand' + (tabu ? ' · Tabu' : '') + '</span>' +
          '<div class="popup-title">' + esc(r.name) + '</div><div class="popup-text">' + esc(r.note || '') + '</div>' +
          '<div class="savings-banner' + (tabu ? ' none' : '') + '">' + (tabu ? 'Kein TSB-Ring über den Fehmarnbelt – Bestandsschutz' : 'Tabu-Layer: TSB ergänzt, ohne Konkurrenz aufzubauen') + '</div>' +
          citeHtml(['src_15']) + '</div>');
      });
      line.addTo(layerGroups.rail);
    });

    data.baseline.waterways.forEach(function (w) {
      var isCanal = w.kind.indexOf('Kanal') !== -1;
      var low = !!w.lowWaterRisk;
      var line = L.polyline(w.coords, {
        pane: 'pane-water', color: isCanal ? '#14b8a6' : '#0ea5e9', weight: isCanal ? 2.6 : 3.2,
        opacity: 0.56, lineCap: 'round', lineJoin: 'round'
      });
      line.bindTooltip('<strong>' + esc(w.name) + '</strong> (' + esc(w.kind) + ')' + (low ? '<br/><span class="tt-warn">⚠ Niedrigwasser-Risiko</span>' : ''), { sticky: true });
      line.on('click', function () {
        popupOpen(line,
          '<div class="popup-box"><span class="popup-badge" style="background:#0ea5e922;color:#7dd3fc;border:1px solid #0ea5e966;">Binnenwasserstraße · Bestand' + (low ? ' · Niedrigwasser-Risiko' : '') + '</span>' +
          '<div class="popup-title">' + esc(w.name) + '</div><div class="popup-meta-grid"><div class="popup-meta-item"><span>Typ</span><strong>' + esc(w.kind) + '</strong></div><div class="popup-meta-item"><span>Rolle</span><strong>Tabu-Layer · Landbrücke</strong></div></div>' +
          '<div class="popup-text">' + esc(w.note || '') + '</div>' + (low ? '<div class="savings-banner none">Niedrigwasser-Risiko: TSB wirkt als witterungsunabhängige Landbrücke, ersetzt die Donau aber nicht.</div>' : '') +
          citeHtml(['src_15']) + '</div>');
      });
      line.addTo(layerGroups.water);
    });

    data.baseline.shortSea.forEach(function (s) {
      var line = L.polyline(s.coords, {
        pane: 'pane-water', color: '#22d3ee', weight: 2.4, opacity: 0.56, dashArray: '2 8', lineCap: 'round'
      });
      line.bindTooltip('<strong>Short Sea Shipping:</strong> ' + esc(s.name), { sticky: true });
      line.on('click', function () {
        popupOpen(line,
          '<div class="popup-box"><span class="popup-badge" style="background:#22d3ee22;color:#67e8f9;border:1px solid #22d3ee66;">Short Sea · Bestand</span>' +
          '<div class="popup-title">' + esc(s.name) + '</div><div class="popup-text">' + esc(s.note || '') + '</div>' +
          '<div class="savings-banner">Tabu-Layer: keine Konkurrenz zu Seewegen und Fähren</div>' + citeHtml(['src_15']) + '</div>');
      });
      line.addTo(layerGroups.water);
    });
  }

  /* ------------------------------------------------------------------------
     NUTS-2-Wohlstandslayer
     ------------------------------------------------------------------------ */
  function nutsColor(mode, props) {
    var regions = simResult && simResult.prosperity ? simResult.prosperity.regions : {};
    if (mode === 'pull') {
      var r = regions[props.nuts_id];
      if (!r) return '#64748b';
      if (r.classification === 'pull') return r.delta >= 10 ? '#34d399' : '#2dd4bf';
      if (r.classification === 'sog') return r.delta <= -10 ? '#ef4444' : '#f97316';
      return '#94a3b8';
    }
    var g = props.gdp_pps;
    if (g == null) return '#64748b';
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

  function initNutsLayer() {
    state.nutsLayer = L.geoJSON(data.nuts, {
      pane: 'pane-nuts',
      style: nutsStyle,
      onEachFeature: function (feature, layer) {
        var p = feature.properties;
        state.nutsLayers.set(p.nuts_id, layer);
        layer.bindTooltip('<strong>' + esc(p.name) + '</strong> · ' + esc(p.country || '') + (p.gdp_pps != null ? ' · BIP/KKS ' + fmt(p.gdp_pps, 1) + ' % EU-27' : ''), { sticky: true });
        layer.on('click', function () {
          popupOpen(layer, buildNutsPopup(p));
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
      el.innerHTML = '<div class="nuts-legend-title">Ist-Wohlstand · BIP/KKS in % des EU-27-Durchschnitts</div>' +
        '<div class="nuts-legend-row"><span class="nuts-swatch" style="background:#f97316"></span>&lt; 75 %<span class="nuts-swatch" style="background:#eab308"></span>75–90 %<span class="nuts-swatch" style="background:#14b8a6"></span>90–110 %<span class="nuts-swatch" style="background:#38bdf8"></span>&gt; 110 %<span class="nuts-swatch" style="background:#64748b"></span>k. A.</div>' +
        citeHtml(['src_10']) + '<div class="legend-caption">' + fmt(data.nuts.feature_count) + ' NUTS-2-Regionen, Datenstand ' + esc(data.nuts.gdp_latest_year) + ' (Eurostat tgs00006).</div>';
    } else {
      var s = simResult && simResult.prosperity ? simResult.prosperity.summary : { pullRegions: 0, neutralRegions: 0, sogRegions: 0, avgDelta: 0, activeHubs: 0 };
      el.innerHTML = '<div class="nuts-legend-title">TSB-Pull-Effekt (Delta) · Stufe ' + state.currentStep + '</div>' +
        '<div class="nuts-legend-row"><span class="nuts-swatch" style="background:#34d399"></span>Aufhol-Impuls ≥ +4<span class="nuts-swatch" style="background:#94a3b8"></span>neutral<span class="nuts-swatch" style="background:#f97316"></span>Sog ≤ −3</div>' +
        '<div class="nuts-legend-stats"><span><strong>' + s.pullRegions + '</strong> Aufhol</span><span><strong>' + s.neutralRegions + '</strong> neutral</span><span><strong>' + s.sogRegions + '</strong> Sog</span><span>Ø Delta <strong>' + signed(s.avgDelta, 1) + '</strong></span></div>' +
        citeHtml(['src_10', 'src_16']) + '</div>';
    }
  }

  function buildNutsPopup(p) {
    var r = simResult && simResult.prosperity ? simResult.prosperity.regions[p.nuts_id] : null;
    var cls = r ? r.classification : 'neutral';
    var clsLabel = cls === 'pull' ? tr('popup_pull', 'Aufhol-Impuls') : cls === 'sog' ? tr('popup_sog', 'Abwanderungsdruck / Strohhalm') : tr('popup_neutral', 'Neutral');
    var col = cls === 'pull' ? '#34d399' : cls === 'sog' ? '#fb923c' : '#cbd5e1';
    var deltaHtml = r ? '<strong style="color:' + col + '">' + signed(r.delta, 1) + '</strong>' : '–';
    return '<div class="popup-box"><span class="popup-badge" style="background:#0ea5e922;color:#7dd3fc;border:1px solid #0ea5e966;">NUTS-2 · ' + esc(p.country || p.country_code || '') + '</span>' +
      '<div class="popup-title">' + esc(p.name) + '</div>' +
      '<div class="popup-meta-grid">' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_bip', 'BIP/KKS (% EU-27)')) + '</span><strong>' + (p.gdp_pps != null ? fmt(p.gdp_pps, 1) + ' % · ' + esc(p.gdp_year || '–') : 'kein EU-27-Wert') + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_delta', 'Pull-Delta')) + '</span>' + deltaHtml + ' <span style="display:inline;font-size:9px;color:' + col + '">' + clsLabel + '</span></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_nearest_hub', 'Nächster aktiver TSB-Hub')) + '</span><strong>' + (r && r.distanceKm != null ? fmt(r.distanceKm) + ' km · ' + esc(r.nearestHubName) : 'noch kein Hub aktiv') + '</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_network_mass', 'Erreichbare Wirtschaftsmasse')) + '</span><strong>' + (r ? fmt(r.networkMass * 100, 1) + ' %' + (r.within250km ? ' · im 250-km-Radius' : ' · außerhalb 250 km') : '–') + '</strong></div>' +
      '</div>' +
      (r && r.note ? '<div class="popup-text">' + esc(r.note) + '</div>' : '') +
      '<div class="savings-banner' + (cls === 'sog' ? ' none' : '') + '">' + (r ? 'Einordnung: ' + clsLabel + (r.secondDistanceKm != null ? ' · zweitnächster Hub ' + fmt(r.secondDistanceKm) + ' km' : '') : 'Keine Daten') + '</div>' +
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

  function renderRoutes() {
    layerGroups.routes.clearLayers();
    var ids = visibleVariantIds();
    data.routes.variants.forEach(function (v) {
      if (ids.indexOf(v.id) === -1) return;
      var line = L.polyline(v.coords, {
        pane: 'pane-routes', color: v.color, weight: v.variant === 'C' ? 3.4 : 4.2, opacity: 0.94,
        dashArray: v.dash_array || null, lineCap: 'round', lineJoin: 'round', className: 'route-variant-line'
      });
      line.bindTooltip('<strong>' + esc(v.label) + '</strong><br/>' + fmt(v.length_km) + ' km · CAPEX ' + fmt(v.capex_base_mio_eur) + ' Mio. € · ' + fmt(v.construction_years, 1) + ' J. Bauzeit', { sticky: true });
      line.on('click', function (e) {
        popupOpen(line, buildRoutePopup(v), e.latlng);
      });
      line.addTo(layerGroups.routes);
    });
    updateCounts();
    updateVariantControls();
    updateEmbedTopbar();
  }

  function buildRoutePopup(v) {
    var modeLabel = v.mode === 'tsb' ? 'TSB' : v.mode === 'rail' ? tr('popup_rail_ref', 'Schienen-Referenz') : tr('popup_road_ref', 'Straße + Schiene');
    var vLabel = dataT('variants', v.id, 'label', v.label);
    var vName = dataT('variants', v.id, 'name', v.name);
    var vGeo = dataT('variants', v.id, 'geology_advantage', v.geology_advantage || '');
    var pros = (v.pros || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');
    var cons = (v.cons || []).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');
    return '<div class="popup-box popup-route"><span class="popup-badge" style="background:' + v.color + '22;color:' + v.color + ';border:1px solid ' + v.color + '66;">' + esc(v.id) + ' · ' + esc(modeLabel) + '</span>' +
      '<div class="popup-title">' + esc(vName) + '</div>' +
      '<div class="popup-meta-grid">' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_len', 'Länge')) + '</span><strong>' + fmt(v.length_km) + ' km</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_gradient', 'max. Steigung / Radius')) + '</span><strong>' + fmt(v.max_gradient_pct, 1) + ' % · ' + fmt(v.min_radius_m) + ' m</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_capex', 'CAPEX Basis (Bandbreite)')) + '</span><strong>' + fmt(v.capex_base_mio_eur) + ' Mio. € (' + fmt(v.capex_low_mio_eur) + '–' + fmt(v.capex_high_mio_eur) + ')</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_time', 'Bauzeit / Tunnel')) + '</span><strong>' + fmt(v.construction_years, 1) + ' · ' + fmt(v.tunnel_km, 1) + ' km</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_radius', 'Genutzter Mindestradius')) + '</span><strong>' + fmt(v.min_radius_used_m != null ? v.min_radius_used_m : v.min_radius_m) + ' m</strong></div>' +
      '<div class="popup-meta-item"><span>' + esc(tr('popup_tunnel_avoided', 'Vermiedener Tunnel (ggü. C)')) + '</span><strong>' + fmt(v.tunnel_avoided_km || 0, 1) + ' km</strong></div>' +
      '</div>' +
      '<div class="popup-text"><strong>' + esc(tr('popup_geology', 'Geologie-Vorteil')) + ':</strong> ' + esc(vGeo) + '</div>' +
      '<div class="popup-text"><strong>' + esc(tr('popup_planning', 'Planungsrecht')) + ':</strong> ' + esc(v.planning_status) + ' <em>' + esc(v.planning_assessment) + '</em></div>' +
      '<div class="route-procon"><div><span>' + esc(tr('popup_pros', 'Chancen')) + '</span><ul>' + pros + '</ul></div><div><span>' + esc(tr('popup_cons', 'Risiken')) + '</span><ul>' + cons + '</ul></div></div>' +
      '<div class="savings-banner">CAPEX+25 %: ' + fmt(v.capex_with_risk_buffer_mio_eur) + ' Mio. €</div>' +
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
      btn.textContent = v.variant + ' · ' + (v.variant === 'A' ? 'Bündelung' : v.variant === 'B' ? 'Kontur-Trasse' : v.mode === 'rail' ? 'NBS-Schiene' : 'Straßen-/Schienenausbau');
      btn.title = v.name + ' (' + fmt(v.length_km) + ' km, ' + fmt(v.capex_base_mio_eur) + ' Mio. €)';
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
  }

  function renderStep(shouldFly) {
    recompute();
    var step = state.currentStep;
    var stepInfo = data.network.stages[step];
    renderMotorways(step);
    renderCells(step);
    renderCrossBraces(step);
    renderPilots(step);
    renderFailureOverlay();
    renderTerminals();
    updateKpis(stepInfo);
    updateNutsStyles();
    updateNutsLegend();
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
      line.bindTooltip(
        '<strong>' + esc(hw.name) + '</strong><br/>Auslastung ' + m.year + ': <strong>' + m.withTsbLoad + ' %</strong> (' + fmt(m.withTsbLkw) + ' LKW/Tag)' +
        (m.trend === 'worsened' ? '<br/><span class="tt-warn">⚠ zusätzlich belastet (Trichter-Effekt)</span>' : '') +
        (m.overloadedEdgeCount ? '' : ''), { sticky: true });
      line.on('click', function (e) { popupOpen(line, buildMotorwayPopup(hw, m), e.latlng); });
      line.addTo(layerGroups.motorways);
    });
  }

  function buildMotorwayPopup(hw, m) {
    var noPct = Math.min(100, Math.round(m.noTsbLoad / 170 * 100));
    var withPct = Math.min(100, Math.round(m.withTsbLoad / 170 * 100));
    var edge = m.anchorEdgeId ? simResult.edges[m.anchorEdgeId] : null;
    var routeNote = m.routeType === 'rerouted' ? 'N-1-Umleitung über Nachbarkanten der Raute' :
      m.routeType === 'spilled' ? 'Keine TSB-Route verfügbar – Fluss fällt auf die Autobahn zurück' :
      edge ? 'Ankerkante: ' + esc(edge.label) + ' (' + fmt(edge.utilizationPct, 1) + ' % ausgelastet)' : 'Keine aktive TSB-Kante zugeordnet';
    var extraParts = [];
    if (m.funnelLkw > 0) extraParts.push('Trichter +' + fmt(m.funnelLkw));
    if (m.backpressureLkw > 0) extraParts.push('Backpressure +' + fmt(m.backpressureLkw));
    if (m.reboundLkw > 0) extraParts.push('Rebound +' + fmt(m.reboundLkw));
    var trendBanner = m.trend === 'worsened'
      ? '<div class="savings-banner none">Zusätzlich belastet: +' + fmt(m.withTsbLkw - m.noTsbLkw) + ' LKW/Tag durch ' + esc(extraParts.join(' · ')) + ' (Trichter-Effekt)</div>'
      : '<div class="savings-banner' + (m.savedLkw <= 0 ? ' none' : '') + '">' + (m.savedLkw > 0
        ? 'Entlastung: −' + fmt(m.savedLkw) + ' LKW/Tag (−' + fmt(m.effectiveReliefPct) + ' %)'
        : 'Keine Netto-Entlastung in dieser Konstellation') + '</div>';
    return '<div class="popup-box popup-motorway">' +
      '<span class="popup-badge" style="background:' + m.color + '25;color:' + m.color + ';border:1px solid ' + m.color + '66;">Autobahn · ' + esc(m.statusLabel) + (m.trend === 'worsened' ? ' · zusätzlich belastet' : '') + '</span>' +
      '<div class="popup-title">' + esc(hw.name) + '</div>' +
      '<div class="popup-meta-grid">' +
      '<div class="popup-meta-item"><span>Basis 2026</span><strong>' + fmt(hw.baseLkw) + ' LKW/Tag · ' + hw.baseLoad2026 + ' %</strong></div>' +
      '<div class="popup-meta-item"><span>Live-Faktor ' + m.year + '</span><strong>' + fmt(m.liveDamping, 2) + (m.liveDamping < 1 ? ' (Baustellen/Warnungen)' : ' (kein Abzug)') + '</strong></div>' +
      '<div class="popup-meta-item"><span>Ohne TSB (' + m.year + ')</span><strong>' + fmt(m.noTsbLkw) + ' LKW/Tag · ' + m.noTsbLoad + ' %</strong></div>' +
      '<div class="popup-meta-item"><span>Mit TSB (' + m.year + ')</span><strong>' + fmt(m.withTsbLkw) + ' LKW/Tag · ' + m.withTsbLoad + ' %</strong></div>' +
      '</div>' +
      '<div class="bar-section">' +
      '<div class="bar-block"><div class="bar-row-label"><span>Ohne TSB (' + m.year + ')</span><strong style="color:' + SIM.loadColor(m.noTsbLoad) + '">' + m.noTsbLoad + ' %</strong></div><div class="bar-track"><div class="bar-fill" style="width:' + noPct + '%;background:' + SIM.loadColor(m.noTsbLoad) + ';"></div><span class="bar-threshold"></span></div><div class="bar-caption">' + fmt(m.noTsbLkw) + ' LKW/Tag · ' + esc(SIM.loadLabel(m.noTsbLoad)) + '</div></div>' +
      '<div class="bar-block"><div class="bar-row-label"><span>Mit TSB-Backbone (' + m.year + ')</span><strong style="color:' + m.color + '">' + m.withTsbLoad + ' %</strong></div><div class="bar-track"><div class="bar-fill" style="width:' + withPct + '%;background:' + m.color + ';"></div><span class="bar-threshold"></span></div><div class="bar-caption">' + fmt(m.withTsbLkw) + ' LKW/Tag · ' + esc(m.statusLabel) + '</div></div>' +
      '</div>' +
      '<div class="popup-meta-grid">' +
      '<div class="popup-meta-item"><span>Verlagerter Fluss</span><strong>' + fmt(m.servedLkw) + ' LKW/Tag</strong></div>' +
      '<div class="popup-meta-item"><span>Trichter / Backpressure / Rebound</span><strong>+' + fmt(m.funnelLkw) + ' / +' + fmt(m.backpressureLkw) + ' / +' + fmt(m.reboundLkw) + '</strong></div>' +
      '</div>' +
      '<div class="popup-text">' + routeNote + (m.spilledLkw > 0 ? ' · Rückfall auf Straße: ' + fmt(m.spilledLkw) + ' LKW/Tag' : '') + '</div>' +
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

  function cellPopup(c) {
    var activeEdges = Object.keys(simResult.edges).filter(function (id) { return simResult.edges[id].layer === c.id && simResult.edges[id].refs.some(function (r) { return r.indexOf('cell:' + c.id + ':') === 0; }); });
    var failed = activeEdges.filter(function (id) { return simResult.edges[id].failed; }).length;
    var overloaded = activeEdges.filter(function (id) { return simResult.edges[id].overloaded; }).length;
    return '<div class="popup-box"><span class="popup-badge" style="background:' + c.color + '25;color:' + c.color + ';border:1px solid ' + c.color + '66;">Makro-Raute · Stufe ' + c.step + ' · ungefüllt</span>' +
      '<div class="popup-title">' + esc(c.name) + '</div>' +
      '<div class="popup-meta-grid"><div class="popup-meta-item"><span>Umfang</span><strong>ca. ' + fmt(c.km) + ' km</strong></div><div class="popup-meta-item"><span>Kantenstatus</span><strong>' + activeEdges.length + ' Kanten · ' + failed + ' Ausfall · ' + overloaded + ' überlastet</strong></div></div>' +
      '<div class="popup-text">' + esc(c.description || '') + '</div>' +
      '<div class="savings-banner' + (failed > 0 ? ' none' : '') + '">' + (failed > 0 ? 'N-1-Störung aktiv: Umleitung über die übrigen Ringkanten' : 'N-1-redundante Kettenhemd-Zelle · fillOpacity 0 · keine Flächenbelegung') + '</div>' +
      citeHtml(['src_15']) + '</div>';
  }

  function renderCells(step) {
    layerGroups.cells.clearLayers();
    data.network.cells.forEach(function (c) {
      if (c.step > step) return;
      var isNew = c.step === step;
      var poly = L.polygon(c.coords, {
        pane: 'pane-cells', color: c.color, weight: isNew ? 3.8 : 2.2, opacity: isNew ? 1 : 0.72,
        dashArray: isNew ? null : '8 6', fill: false, fillOpacity: 0, interactive: true, className: isNew ? 'cell-new' : ''
      });
      poly.bindTooltip('<strong>' + esc(c.name) + '</strong><br/>Makro-Raute · Stufe ' + c.step + ' · Umfang ca. ' + fmt(c.km) + ' km' + (state.failureMode ? '<br/><span class="tt-warn">Störungsmodus: Klick auf eine Kante schaltet den Ausfall um</span>' : ''), { sticky: true });
      poly.on('click', function (e) {
        if (state.failureMode) {
          var idx = nearestSegmentIndex(c.coords, e.latlng);
          toggleFailureRef('cell:' + c.id + ':' + idx);
          return;
        }
        popupOpen(poly, cellPopup(c), e.latlng);
      });
      poly.addTo(layerGroups.cells);

      var labelIcon = L.divIcon({
        className: 'cell-label-icon',
        html: '<div class="cell-label' + (isNew ? ' is-new' : '') + '" style="--cell-color:' + c.color + ';"><span class="cell-label-id">' + c.id + '</span><span class="cell-label-name">' + esc(c.name.replace(/^Z\d+:\s*/, '')) + '</span></div>',
        iconSize: [0, 0]
      });
      var label = L.marker(c.labelPos, { icon: labelIcon, pane: 'pane-cellLabels', keyboard: false, interactive: true, zIndexOffset: isNew ? 200 : 0 });
      label.bindTooltip('<strong>' + esc(c.name) + '</strong><br/>' + (state.failureMode ? 'Störungsmodus: Kante der Raute anklicken (N-1)' : 'Klick öffnet Details zur Raute'), { direction: 'top', offset: [0, -10] });
      label.on('click', function () {
        if (state.failureMode) {
          showToast('Bitte auf eine Kante der Raute klicken, um sie ausfallen zu lassen.', 'error');
          return;
        }
        popupOpen(label, cellPopup(c));
      });
      label.addTo(layerGroups.cells);
    });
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
      line.bindTooltip('<strong>' + esc(b.name) + '</strong><br/>Querstrebe/Zubringer · Stufe ' + b.step + ' · ca. ' + fmt(b.km) + ' km' + (failed ? '<br/><span class="tt-warn">AUSFALL (N-1-Störungstest)</span>' : ''), { sticky: true });
      line.on('click', function (e) {
        if (state.failureMode) { toggleFailureRef(ref); return; }
        popupOpen(line,
          '<div class="popup-box"><span class="popup-badge" style="background:#fbbf2422;color:#fbbf24;border:1px solid #fbbf2466;">Querstrebe/Zubringer · Stufe ' + b.step + (failed ? ' · AUSFALL' : '') + '</span>' +
          '<div class="popup-title">' + esc(b.name) + '</div>' +
          '<div class="popup-meta-grid"><div class="popup-meta-item"><span>Länge</span><strong>ca. ' + fmt(b.km) + ' km</strong></div><div class="popup-meta-item"><span>Kantenlast</span><strong>' + (es ? fmt(es.loadLkw) + ' / ' + fmt(es.capacityLkw) + ' LKW · ' + fmt(es.utilizationPct, 1) + ' %' : '–') + '</strong></div></div>' +
          '<div class="popup-text">' + esc(b.note || 'Verdichtungs-Querstrebe bzw. Zubringer des TSB-Kettenhemds.') + '</div>' +
          (es && es.carriedBy.length ? '<div class="savings-banner">Trägt Fluss von ' + esc(es.carriedBy.join(', ')) + '</div>' : '<div class="savings-banner none">Kein Fluss zugeordnet</div>') +
          citeHtml(['src_15']) + '</div>', e.latlng);
      });
      line.addTo(layerGroups.crossBraces);
    });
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
      line.bindTooltip('<strong>' + esc(p.name) + '</strong><br/>TSB-Pilottrasse · Stufe ' + p.step + ' · ca. ' + fmt(p.km) + ' km' + (failed ? '<br/><span class="tt-warn">AUSFALL (N-1-Störungstest)</span>' : ''), { sticky: true });
      line.on('click', function (e) {
        if (state.failureMode) { toggleFailureRef(ref); return; }
        popupOpen(line,
          '<div class="popup-box"><span class="popup-badge" style="background:' + p.color + '22;color:' + p.color + ';border:1px solid ' + p.color + '66;">TSB-Pilottrasse · Stufe ' + p.step + (failed ? ' · AUSFALL' : (es && es.routeType === 'rerouted' ? ' · N-1-Umleitung' : '')) + '</span>' +
          '<div class="popup-title">' + esc(p.name) + '</div>' +
          '<div class="popup-meta-grid"><div class="popup-meta-item"><span>Länge</span><strong>ca. ' + fmt(p.km) + ' km</strong></div><div class="popup-meta-item"><span>Kantenlast</span><strong>' + (es ? fmt(es.loadLkw) + ' / ' + fmt(es.capacityLkw) + ' LKW · ' + fmt(es.utilizationPct, 1) + ' %' : '–') + '</strong></div></div>' +
          '<div class="popup-text">Pilottrasse zwischen realen Umschlagplätzen. Bei Ausfall wird der Fluss über die Nachbarkanten der Makro-Raute umgeleitet oder fällt auf die Autobahn zurück.</div>' +
          (es && es.carriedBy.length ? '<div class="savings-banner">Trägt Fluss von ' + esc(es.carriedBy.join(', ')) + (es.overloaded ? ' · Kante war überlastet, Flow gedrosselt' : '') + '</div>' : '<div class="savings-banner none">Kein Fluss zugeordnet (Stufe oder Störung)</div>') +
          citeHtml(['src_15']) + '</div>', e.latlng);
      });
      line.addTo(layerGroups.pilots);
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
    if (vis.ts.failed) txt += ' · Ausfall';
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
      var ct = c.id + ' ' + c.name.replace(/^Z\d+:\s*/, '');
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
      banner = 'Ausfall simuliert (N-1-Störungstest) – Terminal nimmt nicht am TSB-Umschlag teil. Erneuter Klick hebt den Ausfall auf.';
      bannerClass = ' none';
    } else if (ts.backpressure) {
      banner = 'Überlastet / Backpressure: ' + fmt(ts.utilizationPct, 1) + ' % Auslastung · ' + fmt(ts.inflowTeu) + ' TEU/Tag TSB-Zufluss bei ' + fmt(ts.capacityTeu) + ' TEU/Tag Kapazität · Überschuss +' + fmt(ts.excessLkw) + ' LKW/Tag auf angrenzende Autobahnen.';
      bannerClass = ' none';
    } else if (vis.isConnected) {
      banner = 'TSB-angeschlossen seit Stufe ' + t.connectStage + ' · Puls −35 % (' + vis.rawPulse + ' → ' + vis.pulseSize + ' px) · Auslastung ' + fmt(ts.utilizationPct, 1) + ' %.';
    } else {
      banner = 'Staudruck unentlastet · Warn-Ring ' + vis.rawPulse + ' px (' + (t.pressure >= 4 ? 'Rot' : t.pressure === 3 ? 'Orange' : 'Amber') + ') · geplanter TSB-Anschluss ab Stufe ' + t.connectStage + '.';
      bannerClass = ' none';
    }
    return '<div class="popup-box"><span class="popup-badge" style="background:' + color + '22;color:#f8fafc;border:1px solid ' + color + '88;">' + esc(typeLabel) + ' · ' + esc(t.country || '') + '</span>' +
      '<div class="popup-title">' + esc(t.name) + (t.isSuperHub ? '<span class="super-pin">★ Super-Knoten</span>' : '') + '</div>' +
      '<div class="popup-meta-grid">' +
      '<div class="popup-meta-item"><span>Güterdruck</span><strong>Stufe ' + t.pressure + '/5 · Puls ' + vis.pulseSize + ' px' + (ts.backpressure ? ' · Backpressure' : ts.failed ? ' · Ausfall' : vis.isConnected ? ' · entlastet' : '') + '</strong></div>' +
      '<div class="popup-meta-item"><span>TSB-Anschluss</span><strong>' + (vis.isConnected ? 'Aktiv seit Stufe ' + t.connectStage : 'Geplant ab Stufe ' + t.connectStage) + '</strong></div>' +
      '<div class="popup-meta-item"><span>Umschlag heute (Basis)</span><strong>' + fmt(ts.baselineTeu) + ' TEU/Tag</strong></div>' +
      '<div class="popup-meta-item"><span>TSB-Zufluss / Kapazität</span><strong>+' + fmt(ts.inflowTeu) + ' / ' + fmt(ts.capacityTeu) + ' TEU/Tag</strong></div>' +
      '</div>' +
      '<div class="popup-text">' + esc(t.capacityText) + '</div>' +
      '<div class="savings-banner' + bannerClass + '">' + esc(banner) + '</div>' +
      citeHtml(['src_15']) + '</div>';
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
        '<div class="terminal-tile type-' + t.terminalType + superClass + (ts.backpressure ? ' is-backpressure' : '') + (ts.failed ? ' is-failed' : '') + '" style="width:' + vis.tileSize + 'px;height:' + vis.tileSize + 'px;background:' + vis.tileBg + ';">' + terminalSvg(t.terminalType) + '</div>' + labelHtml + '</div>';
      var icon = L.divIcon({ className: 'terminal-div-icon', html: html, iconSize: [vis.wrapSize, vis.wrapSize], iconAnchor: [vis.wrapSize / 2, vis.wrapSize / 2] });
      var marker = L.marker(t.coords, { icon: icon, zIndexOffset: t.pressure * 120 + (t.isSuperHub ? 600 : 0) + (vis.isConnected ? 60 : 0), riseOnHover: true });
      marker.bindTooltip('<strong>' + esc(t.name) + '</strong><br/>' + esc(termTypeLabel(t.terminalType)) + ' · Druck ' + t.pressure + '/5 · ' +
        (ts.failed ? 'AUSFALL (Störungstest)' : ts.backpressure ? 'Überlastet / Backpressure (' + fmt(ts.utilizationPct, 1) + ' %)' : vis.isConnected ? 'TSB-entlastet seit Stufe ' + t.connectStage : 'LKW-Staudruck · TSB ab Stufe ' + t.connectStage) +
        (state.failureMode ? '<br/><span class="tt-warn">Klick schaltet Terminal-Ausfall um</span>' : ''), { direction: 'top', offset: [0, -vis.tileSize / 2 - 2] });
      marker.on('click', function () {
        if (state.failureMode) { toggleTerminalFailure(t.id); return; }
        popupOpen(marker, terminalPopup(t, terminalVisual(t)));
      });
      marker.addTo(layerGroups.hubs);
    });
  }

  function toggleTerminalFailure(id) {
    var arr = state.failures.terminals;
    var i = arr.indexOf(id);
    if (i === -1) arr.push(id); else arr.splice(i, 1);
    renderStep(false);
    showToast(i === -1 ? 'Terminal-Ausfall simuliert: ' + id : 'Terminal-Ausfall aufgehoben: ' + id, i === -1 ? 'error' : '');
  }
  function toggleFailureRef(ref) {
    var arr = state.failures.edges;
    var i = arr.indexOf(ref);
    if (i === -1) arr.push(ref); else arr.splice(i, 1);
    renderStep(false);
    showToast(i === -1 ? 'Kanten-Ausfall simuliert: ' + ref : 'Kanten-Ausfall aufgehoben: ' + ref, i === -1 ? 'error' : '');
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
    savedEl.textContent = k.savedLkwPerDay > 0 ? '−' + fmt(k.savedLkwPerDay) + ' LKW/Tag' : (k.savedLkwPerDay < 0 ? '+' + fmt(-k.savedLkwPerDay) + ' LKW/Tag' : '0 LKW/Tag');
    savedEl.classList.toggle('has-savings', k.savedLkwPerDay > 0);
    $('dashAvgLoad').innerHTML = '<span class="bad">' + k.avgLoadNoTsb + '%</span><span class="arrow">→</span><span class="' + (k.avgLoadWithTsb < k.avgLoadNoTsb ? 'good' : 'neutral') + '">' + k.avgLoadWithTsb + '%</span>';
    $('dashTsbKm').textContent = fmt(k.tsbKm) + ' km';
    $('dashTerminals').textContent = k.connectedTerminals + '/' + k.totalTerminals;

    $('storyBadge').textContent = tr('stage_word', 'Stufe') + ' ' + step + ' / 9';
    $('storyYear').textContent = stepInfo.labelYear;
    $('storyTitle').textContent = dataT('stages', step, 'title', stepInfo.title);
    $('kpiKm').textContent = fmt(k.tsbKm) + ' km';
    $('kpiLkw').textContent = k.savedLkwPerDay > 0 ? '−' + fmt(k.savedLkwPerDay) : (k.savedLkwPerDay < 0 ? '+' + fmt(-k.savedLkwPerDay) : '0');
    $('kpiLkw').className = 'story-kpi-val ' + (k.savedLkwPerDay > 0 ? 'is-good' : k.savedLkwPerDay < 0 ? 'is-alert' : 'is-neutral');
    $('kpiTerminals').textContent = k.connectedTerminals + ' / ' + k.totalTerminals;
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
    if (snap) {
      var date = snap.generated_at ? new Date(snap.generated_at) : null;
      var stamp = date && !isNaN(date.getTime()) ? (window.TSBI18n ? window.TSBI18n.formatDate(date, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : date.toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })) : 'unbekannt';
      liveInfo.textContent = (snap.summary ? snap.summary.roads_ok + '/' + snap.summary.roads_total + ' Straßen ok · ' + fmt(snap.summary.roadworks_total) + ' Baustellen · ' : '') + 'Stand ' + stamp + ' · Status ' + (snap.status || '–');
    }
    $('simImproved').textContent = k.improvedMotorways;
    $('simWorsened').textContent = k.worsenedMotorways;
    $('simBackpressure').textContent = k.backpressureTerminals;
    var failBtn = $('failModeBtn');
    failBtn.classList.toggle('active', state.failureMode);
    failBtn.setAttribute('aria-pressed', String(state.failureMode));
    map.getContainer().classList.toggle('failure-mode', state.failureMode);
    var activeFailures = k.failedEdges + k.failedTerminals;
    $('simFailInfo').textContent = (state.failureMode ? 'Störungsmodus AN – TSB-Kante oder Terminal anklicken' : 'Störungsmodus aus') + ' · ' + activeFailures + ' aktive Ausfälle' + (k.overloadedEdges ? ' · ' + k.overloadedEdges + ' TSB-Kanten überlastet' : '');
  }

  function updateCounts() {
    var k = simResult ? simResult.kpis : null;
    if ($('cnt-hubs')) $('cnt-hubs').textContent = data.terminals.length;
    if ($('cnt-motorways')) $('cnt-motorways').textContent = data.highways.length;
    if ($('cnt-rail')) $('cnt-rail').textContent = data.baseline.rail.length;
    if ($('cnt-water')) $('cnt-water').textContent = data.baseline.waterways.length + data.baseline.shortSea.length;
    if ($('cnt-routes')) $('cnt-routes').textContent = visibleVariantIds().length + '/' + data.routes.variants.length;
    if ($('cnt-nuts')) $('cnt-nuts').textContent = data.nuts.feature_count || data.nuts.features.length;
    if ($('labelsState')) $('labelsState').textContent = state.labelsEnabled ? 'AN' : 'AUS';
    if (k) {
      $('cnt-pilots').textContent = k.activePilots + '/' + data.network.pilots.length;
      $('cnt-cells').textContent = k.activeCells + '/' + data.network.cells.length;
      $('cnt-braces').textContent = k.activeBraces + '/' + data.network.crossBraces.length;
    }
  }

  function updateTimelineUI() {
    var step = state.currentStep;
    if (dom.slider) {
      dom.slider.value = String(step);
      dom.slider.style.setProperty('--slider-fill', (step / 9 * 100) + '%');
      var s = data.network.stages[step];
      dom.slider.setAttribute('aria-valuetext', 'Stufe ' + step + ': ' + s.labelYear + ' – ' + s.title);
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
    if (state.layerVisibility.motorways) activeLayers.push('Autobahnen');
    if (state.layerVisibility.rail || state.layerVisibility.water) activeLayers.push('Bestand');
    if (state.layerVisibility.pilots || state.layerVisibility.cells) activeLayers.push('TSB');
    if (state.layerVisibility.hubs) activeLayers.push('Terminals');
    if (state.layerVisibility.nuts) activeLayers.push(state.nutsMode === 'pull' ? 'NUTS-2 Pull' : 'NUTS-2 BIP');
    if (state.layerVisibility.routes) activeLayers.push('Varianten ' + visibleVariantIds().join('/'));
    dom.embedSubtitle.textContent = 'Stufe ' + state.currentStep + ' · ' + s.labelYear + ' · ' + (state.focusKey || 'Europa');
    dom.embedStatus.textContent = activeLayers.join(' · ') + (simResult && simResult.kpis.failedEdges ? ' · N-1-Ausfall aktiv' : '');
    dom.embedFullLink.href = buildFullUrl();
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
    if (state.layerVisibility.labels) tokens.push('labels');
    p.set('layers', tokens.join(','));
    if (state.layerVisibility.nuts) p.set('nuts2', state.nutsMode);
    if (state.layerVisibility.routes) {
      var ids = visibleVariantIds();
      p.set('routes', ids.length === data.routes.variants.length ? 'all' : ids.join(','));
    }
    if (state.failures.edges.length) p.set('fail', state.failures.edges.concat(state.failures.terminals.map(function (t) { return 'terminal:' + t; })).join(','));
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
      btn.title = 'Stufe ' + s.step + ' (' + s.labelYear + '): ' + s.title;
      btn.setAttribute('aria-label', 'Stufe ' + s.step + ', ' + s.labelYear + ': ' + s.title);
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
    dom.playText.textContent = state.isPlaying ? 'Pause' : 'Abspielen';
    dom.playBtn.setAttribute('aria-label', state.isPlaying ? 'Slideshow pausieren' : 'Slideshow abspielen');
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
    dom.toggleStory.setAttribute('aria-label', collapsed ? 'Infokarte ausklappen' : 'Infokarte einklappen');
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
    if (key === 'nuts' && visible) { updateNutsStyles(); }
    updateEmbedTopbar();
    updateCounts();
  }

  function syncControlsFromState() {
    ['water', 'rail', 'motorways', 'cells', 'crossBraces', 'pilots', 'hubs', 'nuts', 'routes', 'labels'].forEach(function (key) {
      var cb = $('toggle-' + key);
      if (cb) cb.checked = !!state.layerVisibility[key];
    });
    setLayerVisibility('labels', !!state.layerVisibility.labels);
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
      dom.autoCamBtn.textContent = tr(state.autoCamera ? 'auto_cam' : 'auto_cam_off', '🎥 Auto-Kamera: ' + (state.autoCamera ? 'AN' : 'AUS'));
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

    ['water', 'rail', 'motorways', 'cells', 'crossBraces', 'pilots', 'hubs', 'nuts', 'routes', 'labels'].forEach(function (key) {
      var cb = $('toggle-' + key);
      if (cb) cb.addEventListener('change', function () { setLayerVisibility(key, cb.checked); });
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
      showToast(state.failureMode ? 'Störungsmodus aktiv: TSB-Kante oder Terminal anklicken.' : 'Störungsmodus beendet. Aktive Ausfälle bleiben bis zum Reset.', state.failureMode ? 'error' : '');
    });
    $('simResetBtn').addEventListener('click', function () {
      state.simSettings = Object.assign({}, SIM.DEFAULT_SETTINGS);
      state.failures = { edges: [], terminals: [] };
      state.failureMode = false;
      syncControlsFromState();
      renderStep(false);
      showToast('Standardwerte wiederhergestellt, alle Störungen aufgehoben.');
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
      simToggle.title = collapsed ? 'Simulationsregler ausklappen' : 'Simulationsregler einklappen';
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
        if (i >= candidates.length) return Promise.reject(new Error('Dokument nicht gefunden: ' + file));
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

  function selectDoc(index) {
    var idx = clamp(index, 0, DOCS.length - 1);
    state.activeDoc = idx;
    var doc = DOCS[idx];
    var file = doc.file || doc.url.split('/').pop();
    dom.modalTabs.forEach(function (tab, i) {
      var active = i === idx;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    dom.docPanel.setAttribute('aria-labelledby', doc.id);
    dom.docSource.textContent = '… ' + file;
    dom.docPanel.innerHTML = '<div class="doc-loading"><span class="spinner" aria-hidden="true"></span> ' + esc(tr('doc_loading', 'Dokument wird geladen …')) + '</div>';
    dom.docPanel.scrollTop = 0;
    var token = ++state.docLoadToken;
    docFetch(file).then(function (res) {
      if (token !== state.docLoadToken || !state.modalOpen) return;
      dom.docSource.textContent = 'Quelle: ' + res.url;
      dom.docPanel.innerHTML = '<article class="doc-content">' + renderMarkdown(res.text) + '</article>';
      dom.docPanel.scrollTop = 0;
    }).catch(function (err) {
      if (token !== state.docLoadToken) return;
      dom.docPanel.innerHTML = '<div class="doc-error"><strong>' + esc(tr('doc_error', 'Dokument konnte nicht geladen werden.')) + '</strong><span>' + esc(doc.url) + ' (' + esc(err.message) + ')</span><span><code>python3 -m http.server 8080</code></span></div>';
    });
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

    return {
      type: 'FeatureCollection',
      name: 'tsb_europa_backbone',
      title: 'TSB Europa-Backbone (Güterverkehr) – Simulation & Wohlstandsmodell',
      stage: step, stage_label: 'Stufe ' + step + ' / 9', year: stepInfo.year, period: stepInfo.labelYear, stage_title: stepInfo.title,
      exported_at: new Date().toISOString(), generator: 'TSBSimulation v' + SIM.VERSION,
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
      failures: { edges: state.failures.edges.slice(), terminals: state.failures.terminals.slice() },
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
      showToast('GeoJSON exportiert: tsb_europa_backbone.geojson · Stufe ' + state.currentStep + ' · ' + geojson.features.length + ' Objekte');
    } catch (err) {
      showToast('GeoJSON-Export fehlgeschlagen: ' + err.message, 'error');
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
