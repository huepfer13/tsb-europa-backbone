/* ==========================================================================
   TSB Europa-Backbone – i18n Loader (ohne Build-Step, DRY)
   Sprachen kommen dynamisch aus i18n/languages.json. Sprach-Overlays unter
   i18n/<lang>/{ui,paper,data_overlay}.json; Fallback auf Default-Sprache.
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'tsb_lang';
  var state = {
    defaultLang: 'de',
    languages: [],
    lang: 'de',
    bundles: new Map(),
    glossary: null,
    listeners: [],
    initialized: false
  };

  function fetchJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error(url + ': HTTP ' + res.status);
      return res.json();
    });
  }
  function storeGet() { try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; } }
  function storeSet(v) { try { window.localStorage.setItem(STORAGE_KEY, v); } catch (e) { /* ignore */ } }
  function params() { return new URLSearchParams(window.location.search); }
  function isSupported(code) {
    return !!code && state.languages.some(function (l) { return l.code === code; });
  }
  function detectLang() {
    var q = (params().get('lang') || '').toLowerCase();
    if (isSupported(q)) return q;
    var stored = (storeGet() || '').toLowerCase();
    if (isSupported(stored)) return stored;
    var nav = (navigator.language || navigator.userLanguage || 'de').toLowerCase();
    var base = nav.split('-')[0];
    if (isSupported(base)) return base;
    if (base === 'de') return 'de';
    // Similar languages fall back to English if active, otherwise default
    if (['nl', 'cs', 'pl', 'fr', 'it', 'es', 'sk', 'hu', 'da'].indexOf(base) !== -1 && isSupported('en')) return 'en';
    return state.defaultLang;
  }
  function getLangMeta(code) {
    return state.languages.find(function (l) { return l.code === code; }) || state.languages[0] || { code: 'de', label: 'Deutsch', locale: 'de-DE', badge: 'DE' };
  }

  function loadBundle(lang) {
    if (state.bundles.has(lang)) return Promise.resolve(state.bundles.get(lang));
    var base = 'i18n/' + lang + '/';
    return Promise.all([
      fetchJson(base + 'ui.json'), fetchJson(base + 'paper.json'), fetchJson(base + 'data_overlay.json')
    ]).then(function (arr) {
      var bundle = { ui: arr[0], paper: arr[1], dataOverlay: arr[2] };
      state.bundles.set(lang, bundle);
      return bundle;
    });
  }

  function expand(key, params, str) {
    if (typeof str !== 'string') return str;
    if (!params) return str;
    return str.replace(/\{(\w+)\}/g, function (m, k) { return params[k] != null ? String(params[k]) : m; });
  }
  function t(key, params, fallback) {
    var active = state.bundles.get(state.lang) || {};
    var base = state.bundles.get(state.defaultLang) || {};
    var val = (active.ui && active.ui[key]);
    if (val == null && base.ui) val = base.ui[key];
    if (val == null) val = fallback != null ? fallback : key;
    return expand(key, params, val);
  }
  function tData(section, id, field, fallback) {
    var active = state.bundles.get(state.lang) || {};
    var base = state.bundles.get(state.defaultLang) || {};
    var a = active.dataOverlay && active.dataOverlay[section] && active.dataOverlay[section][String(id)];
    var b = base.dataOverlay && base.dataOverlay[section] && base.dataOverlay[section][String(id)];
    var val = a && a[field] != null ? a[field] : (b && b[field] != null ? b[field] : null);
    return val != null ? val : (fallback != null ? fallback : id);
  }
  function formatNumber(value, digits, options) {
    if (value == null || !isFinite(value)) return '–';
    var d = digits == null ? 0 : digits;
    var locale = getLangMeta(state.lang).locale || 'de-DE';
    var opts = Object.assign({ maximumFractionDigits: d, minimumFractionDigits: d }, options || {});
    try { return new Intl.NumberFormat(locale, opts).format(Number(value)); }
    catch (e) { return Number(value).toFixed(d); }
  }
  function formatDate(value, options) {
    var date = value instanceof Date ? value : new Date(value);
    if (isNaN(date.getTime())) return '–';
    var locale = getLangMeta(state.lang).locale || 'de-DE';
    var opts = Object.assign({ day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }, options || {});
    try { return new Intl.DateTimeFormat(locale, opts).format(date); } catch (e) { return date.toISOString(); }
  }
  function sourceBadge(id) {
    var active = state.bundles.get(state.lang) || {};
    var base = state.bundles.get(state.defaultLang) || {};
    var b = (active.dataOverlay && active.dataOverlay.sourceBadges && active.dataOverlay.sourceBadges[id]) ||
      (base.dataOverlay && base.dataOverlay.sourceBadges && base.dataOverlay.sourceBadges[id]) || 'DE';
    return '[' + b + ']';
  }
  function sourceContext(id) {
    var active = state.bundles.get(state.lang) || {};
    var base = state.bundles.get(state.defaultLang) || {};
    return (active.dataOverlay && active.dataOverlay.sourceContext && active.dataOverlay.sourceContext[id]) ||
      (base.dataOverlay && base.dataOverlay.sourceContext && base.dataOverlay.sourceContext[id]) || '';
  }
  function sourceTypeLabel(type) {
    return t('source_type_' + type, null, type);
  }

  function withLangParam(url, lang) {
    if (!url || /^(https?:|mailto:|#)/.test(url)) return url;
    try {
      var u = new URL(url, window.location.href);
      u.searchParams.set('lang', lang || state.lang);
      if (/^[a-z]+\.html/.test(url)) return u.pathname.split('/').pop() + (u.search ? u.search : '');
      return u.toString();
    } catch (e) { return url; }
  }

  function buildSwitcher(container) {
    container.innerHTML = '';
    state.languages.forEach(function (l) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lang-btn' + (l.code === state.lang ? ' active' : '');
      btn.dataset.lang = l.code;
      btn.textContent = l.badge || l.code.toUpperCase();
      btn.title = l.label;
      btn.setAttribute('aria-label', (l.label || l.code) + ' (' + l.code + ')');
      btn.setAttribute('aria-pressed', String(l.code === state.lang));
      btn.addEventListener('click', function () { setLang(l.code); });
      container.appendChild(btn);
    });
  }
  function updateSwitchers() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang-switcher]'), buildSwitcher);
  }

  function applyStatic() {
    var bundle = state.bundles.get(state.lang) || {};
    var ui = bundle.ui || {};
    document.documentElement.lang = state.lang;
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
      var key = el.dataset.i18n;
      if (ui[key] != null) el.textContent = ui[key];
    });
    var baseBundle = state.bundles.get(state.defaultLang) || {};
    var frags = (bundle.paper && bundle.paper.fragments) || {};
    var baseFrags = (baseBundle.paper && baseBundle.paper.fragments) || {};
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-html]'), function (el) {
      var key = el.dataset.i18nHtml;
      var val = ui[key];
      if (val == null) val = frags[key];
      if (val == null) val = baseFrags[key];
      if (val != null) el.innerHTML = val;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-title]'), function (el) {
      var key = el.dataset.i18nTitle;
      if (ui[key] != null) el.title = ui[key];
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-label]'), function (el) {
      var key = el.dataset.i18nLabel;
      if (ui[key] != null) el.setAttribute('aria-label', ui[key]);
    });
    // Paper-spezifische Selektoren (Überschriften, TOC, Navigation) + Metadaten
    var isPaper = document.documentElement.dataset.page === 'paper';
    if (bundle.paper && bundle.paper.selectors) {
      Object.keys(bundle.paper.selectors).forEach(function (sel) {
        var val = bundle.paper.selectors[sel];
        var nodes;
        try { nodes = document.querySelectorAll(sel); } catch (e) { nodes = []; }
        Array.prototype.forEach.call(nodes, function (el) {
          if (val && typeof val === 'object') {
            if (val.html != null) el.innerHTML = val.html;
            if (val.text != null) el.textContent = val.text;
          } else if (val != null) el.textContent = val;
        });
      });
    }
    var page = document.documentElement.dataset.page || '';
    if (isPaper && bundle.paper && bundle.paper.meta) {
      if (bundle.paper.meta.title) document.title = bundle.paper.meta.title;
      var md = document.querySelector('meta[name="description"]');
      if (md && bundle.paper.meta.description) md.setAttribute('content', bundle.paper.meta.description);
    } else if (page === 'portal') {
      if (ui.portal_doc_title) document.title = ui.portal_doc_title;
      var mdPortal = document.querySelector('meta[name="description"]');
      if (mdPortal && ui.portal_meta_desc) mdPortal.setAttribute('content', ui.portal_meta_desc);
    } else if (!isPaper && ui.map_title) {
      document.title = ui.map_title;
    }
    // [Modellannahme]-Badges lokalisieren
    var assumptionText = '[' + t('source_type_model_assumption', null, 'Modellannahme') + ']';
    Array.prototype.forEach.call(document.querySelectorAll('span.assumption'), function (el) { el.textContent = assumptionText; });
    // Sprach-Badge an jeder Quelle im Paper-Literaturverzeichnis (einmalig)
    Array.prototype.forEach.call(document.querySelectorAll('.source-list li[id^="quelle-"]'), function (li) {
      var id = li.id.replace('quelle-', '');
      var sid = li.querySelector('.src-id');
      if (!sid) return;
      var badge = li.querySelector('.src-lang');
      if (!badge) { badge = document.createElement('span'); badge.className = 'src-lang'; sid.insertAdjacentElement('afterend', badge); }
      badge.textContent = sourceBadge(id);
      badge.title = sourceTypeLabel(id.indexOf('src_1') === 0 && ['src_11','src_12','src_13','src_14','src_15','src_16','src_17','src_18','src_19'].indexOf(id) !== -1 ? 'model_assumption' : ((id === 'src_09' || id === 'src_10' || id === 'src_20') ? 'data_api' : 'primary'));
    });
  }

  function syncEmbeds() {
    // 1) Eingebettete Karten & Vollbild-Links mit aktuellem lang-Parameter aktualisieren
    Array.prototype.forEach.call(document.querySelectorAll('iframe.map-frame'), function (frame) {
      if (frame.dataset.src) {
        var next = withLangParam(frame.dataset.src, state.lang);
        frame.dataset.src = next;
        if (frame.dataset.loaded === '1') {
          try {
            if (frame.contentWindow) frame.contentWindow.postMessage({ type: 'tsb-lang', lang: state.lang }, window.location.origin);
          } catch (e) { /* ignore */ }
        }
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
      var href = a.getAttribute('href');
      if (!href) return;
      if (a.id === 'fig4FullLink' || a.classList.contains('fig-open') || a.classList.contains('toc-live-link') || a.classList.contains('top-cta')) {
        if (href.indexOf('map.html') === 0) a.setAttribute('href', withLangParam(href, state.lang));
      }
    });
    // 2) Karten-Engine informieren (falls auf derselben Seite eingebunden)
    if (window.TSBI18n && typeof window.TSBI18n._notify === 'function') { /* no-op, unten aufgerufen */ }
  }

  function notify() {
    state.listeners.forEach(function (fn) { try { fn(state.lang); } catch (e) { if (window.console && console.warn) console.warn('i18n listener error', e); } });
  }

  function setLang(code, opts) {
    opts = opts || {};
    var next = isSupported(code) ? code : state.defaultLang;
    if (next === state.lang && state.initialized && !opts.force) {
      updateSwitchers();
      return Promise.resolve(state.lang);
    }
    return Promise.all([loadBundle(next), state.bundles.has(state.defaultLang) ? Promise.resolve() : loadBundle(state.defaultLang)]).then(function () {
      state.lang = next;
      state.initialized = true;
      if (!opts.fromMessage) storeSet(next);
      if (!opts.fromMessage) {
        try {
          var u = new URL(window.location.href);
          if (!u.searchParams.has('lang') || opts.forceUrl || opts.fromUI) u.searchParams.set('lang', next); else u.searchParams.set('lang', next);
          window.history.replaceState({}, '', u.pathname + (u.search ? u.search : '') + u.hash);
        } catch (e) { /* ignore */ }
      }
      applyStatic();
      updateSwitchers();
      if (!opts.fromMessage) syncEmbeds();
      notify();
      return next;
    });
  }

  function onChange(fn) { if (typeof fn === 'function') state.listeners.push(fn); }

  function init() {
    return fetchJson('i18n/languages.json').then(function (manifest) {
      state.languages = (manifest.languages || []).filter(function (l) { return l && l.code; });
      state.defaultLang = manifest.default || (state.languages[0] && state.languages[0].code) || 'de';
      if (!isSupported(state.defaultLang) && state.languages[0]) state.defaultLang = state.languages[0].code;
      var wanted = detectLang();
      return Promise.all([loadBundle(state.defaultLang), loadBundle(wanted), fetchJson('i18n/glossary.json').catch(function () { return null; })]);
    }).then(function (arr) {
      state.glossary = arr[2];
      var wanted = detectLang();
      state.lang = wanted;
      state.initialized = true;
      // Initiale URL nur bei explizitem ?lang oder gespeicherter Wahl vereinheitlichen
      var q = params().get('lang');
      if (q && isSupported(q.toLowerCase())) {
        try {
          var u = new URL(window.location.href);
          u.searchParams.set('lang', state.lang);
          window.history.replaceState({}, '', u.pathname + (u.search ? u.search : '') + u.hash);
        } catch (e) { /* ignore */ }
      }
      applyStatic();
      updateSwitchers();
      syncEmbeds();
      // Nachrichten von Parent/Embed-Karten annehmen (Sprachwechsel ohne Reload)
      window.addEventListener('message', function (ev) {
        if (!ev || !ev.data || ev.data.type !== 'tsb-lang') return;
        var code = String(ev.data.lang || '').toLowerCase();
        if (isSupported(code) && code !== state.lang) setLang(code, { fromMessage: true });
      });
      return state.lang;
    });
  }

  window.TSBI18n = {
    t: t,
    tData: tData,
    getLang: function () { return state.lang; },
    getLocale: function () { return getLangMeta(state.lang).locale || 'de-DE'; },
    getLanguages: function () { return state.languages.slice(); },
    getGlossary: function () { return state.glossary; },
    formatNumber: formatNumber,
    formatDate: formatDate,
    sourceBadge: sourceBadge,
    sourceContext: sourceContext,
    sourceTypeLabel: sourceTypeLabel,
    withLangParam: withLangParam,
    langParam: function () { return state.lang; },
    setLang: function (code) { return setLang(code, { fromUI: true }); },
    onChange: onChange,
    applyStatic: applyStatic
  };
  window.TSBI18nReady = init().catch(function (err) {
    if (window.console && console.error) console.error('i18n init failed', err);
    return 'de';
  });
})();
