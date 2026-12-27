/* ==========================================================================
   TSB Europa-Backbone – Paper-Controller (paper.html)
   Lädt Quellen, Live-Snapshot, Kostenmodell und Simulationsdaten; befüllt
   Inline-KPIs, Fußnoten, Rechner, Theme-Umschalter und Lazy-Iframes.
   ========================================================================== */
(function () {
  'use strict';

  var DATA = {
    sources: 'data/sources.json',
    live: 'data/live_snapshot.json',
    cost: 'data/cost_model.json',
    routes: 'data/route_variants.json',
    terminals: 'data/terminals.json',
    highways: 'data/highways.json',
    baseline: 'data/baseline_infra.json',
    network: 'data/tsb_network.json',
    nuts: 'data/nuts2_prosperity.geojson'
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmt(n, digits) {
    if (n == null || !isFinite(n)) return '–';
    if (window.TSBI18n) return window.TSBI18n.formatNumber(Number(n), digits == null ? 0 : digits);
    return Number(n).toLocaleString('de-DE', { maximumFractionDigits: digits == null ? 0 : digits, minimumFractionDigits: digits == null ? 0 : digits });
  }
  function signed(n, digits) { return (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n), digits); }
  function tr(key, fallback, params) { return (window.TSBI18n && window.TSBI18n.t(key, params, fallback)) || fallback || key; }
  function activeLang() { return (window.TSBI18n && window.TSBI18n.getLang && window.TSBI18n.getLang()) || 'de'; }
  function loadJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error(url + ': HTTP ' + res.status);
      return res.json();
    });
  }
  function setLive(key, value) {
    $all('[data-live="' + key + '"]').forEach(function (el) { el.textContent = value; });
  }
  function setCost(key, value) {
    $all('[data-cost="' + key + '"]').forEach(function (el) { el.textContent = value; });
  }

  /* ------------------------------------------------------------------------
     Theme, TOC, Lesefortschritt
     ------------------------------------------------------------------------ */
  function initTheme() {
    var root = document.documentElement;
    var btn = $('#themeToggle');
    var stored = null;
    try { stored = window.localStorage.getItem('tsb-paper-theme'); } catch (e) { stored = null; }
    if (!stored) stored = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    applyTheme(stored);
    if (window.TSBI18n) window.TSBI18n.onChange(function () { applyTheme(document.documentElement.getAttribute('data-theme') || 'light'); });
    if (btn) btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { window.localStorage.setItem('tsb-paper-theme', next); } catch (e) { /* ignore */ }
    });
    function applyTheme(theme) {
      root.setAttribute('data-theme', theme);
      if (btn) btn.textContent = theme === 'dark' ? tr('top_theme_light', '☀ Hell') : tr('top_theme_dark', '◐ Dunkel');
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b111c' : '#f6f4ef');
    }
  }

  function initToc() {
    var sections = ['abstract', 'kapitel-1', 'kapitel-2', 'kapitel-3', 'kapitel-4', 'kapitel-5', 'kapitel-6', 'kapitel-7', 'kapitel-8', 'kapitel-9', 'contact', 'quellen']
      .map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var links = $all('.toc a[href^="#"]');
    var bar = $('#readProgress');
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset;
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = Math.max(0, Math.min(100, (y / Math.max(1, docH)) * 100)) + '%';
      var activeId = sections[0] ? sections[0].id : '';
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top <= 130) activeId = sections[i].id;
      }
      links.forEach(function (a) {
        a.classList.toggle('active', a.getAttribute('href') === '#' + activeId);
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ------------------------------------------------------------------------
     Quellen & klickbare Fußnoten
     ------------------------------------------------------------------------ */
  function renderCitations(sources) {
    var byId = new Map();
    sources.sources.forEach(function (s, i) { s.index = i + 1; byId.set(s.id, s); });
    $all('.cite[data-source-id]').forEach(function (el) {
      var ids = (el.dataset.sourceId || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      var html = [];
      ids.forEach(function (id) {
        var s = byId.get(id);
        if (!s) { html.push('<span title="Quelle fehlt: ' + esc(id) + '">[?]</span>'); return; }
        if (s.type === 'model_assumption') html.push('<span class="assumption">[' + esc(tr('source_type_model_assumption', 'Modellannahme')) + ']</span>');
        var badge = window.TSBI18n ? window.TSBI18n.sourceBadge(s.id) : '';
        var ctx = window.TSBI18n ? window.TSBI18n.sourceContext(s.id) : '';
        html.push('<a class="cite-link" href="#quelle-' + esc(s.id) + '" title="' + esc(badge + ' ' + (s.publisher || '') + ': ' + (s.title || '') + (ctx ? ' — ' + ctx : '')) + '">[' + s.index + ']</a>');
      });
      if (html.length) el.innerHTML = html.join(' ');
    });
    return byId;
  }

  /* ------------------------------------------------------------------------
     Lazy-Loading der Karten-Iframes + Variantenumschalter (Abb. 4)
     ------------------------------------------------------------------------ */
  function loadFrame(frame) {
    if (!frame || frame.dataset.loaded === '1') return;
    var src = frame.dataset.src;
    if (!src) return;
    frame.dataset.loaded = '1';
    frame.src = src;
  }

  function initLazyFrames() {
    var frames = $all('iframe.map-frame');
    if (!('IntersectionObserver' in window)) { frames.forEach(loadFrame); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { loadFrame(entry.target); io.unobserve(entry.target); }
      });
    }, { rootMargin: '360px 0px', threshold: 0.01 });
    frames.forEach(function (f) { io.observe(f); });
  }

  function initFigure4() {
    var frame = $('#fig4Map');
    if (!frame) return;
    $all('.fig-route-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var corridor = btn.dataset.corridor;
        var stage = btn.dataset.stage;
        var focus = btn.dataset.focus;
        var url = 'map.html?embed=1&lang=' + activeLang() + '&stage=' + stage + '&focus=' + focus + '&layers=tsb,highways,terminals,routes&routes=' + corridor;
        frame.dataset.src = url;
        frame.dataset.loaded = '0';
        frame.src = url;
        frame.dataset.loaded = '1';
        var full = $('#fig4FullLink');
        if (full) full.href = 'map.html?lang=' + activeLang() + '&stage=' + stage + '&focus=' + focus + '&layers=tsb,highways,terminals,routes&routes=' + corridor;
        $all('.fig-route-btn').forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', String(active));
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Live-Daten & Simulation
     ------------------------------------------------------------------------ */
  function initLive(live, sources) {
    var SIM = window.TSBSimulation;
    if (!SIM) { markLiveUnavailable('Simulations-Engine nicht geladen'); return; }
    var snapshot = live.live;
    var data = {
      terminals: live.terminals, highways: live.highways, baseline: live.baseline,
      network: live.network, nuts: live.nuts
    };
    var defaults = Object.assign({}, SIM.DEFAULT_SETTINGS);
    function run(step, overrides) {
      return SIM.run(data, step, Object.assign({}, defaults, overrides || {}), { edges: [], terminals: [] }, snapshot);
    }
    var s0live = run(0);
    var s0 = run(0, { useLiveSnapshot: false });
    var s1 = run(1);
    var s5 = run(5);
    var s9 = run(9);
    var s9NoLive = run(9, { useLiveSnapshot: false });
    var s9NoRebound = run(9, { reboundElasticityPct: 0 });
    var prop9 = SIM.computeProsperity(data.nuts, s9, data);
    var prop1 = SIM.computeProsperity(data.nuts, s1, data);

    // Live-Snapshot
    var snap = snapshot || {};
    var roads = snap.roads || {};
    var summary = snap.summary || { roads_ok: 0, roads_total: 13, roadworks_total: 0, warnings_total: 0 };
    var dt = snap.generated_at ? new Date(snap.generated_at) : null;
    var stamp = dt && !isNaN(dt.getTime())
      ? (window.TSBI18n ? window.TSBI18n.formatDate(dt) : dt.toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }))
      : 'unbekannt';
    setLive('live-roads-ok', summary.roads_ok + ' / ' + summary.roads_total);
    setLive('live-roadworks-total', fmt(summary.roadworks_total));
    setLive('live-warnings-total', fmt(summary.warnings_total));
    setLive('live-timestamp', stamp + (snap.status ? ' (' + snap.status + ')' : ''));
    var a6 = roads.A6;
    setLive('a6-roadworks', a6 ? fmt(a6.roadworks_count) : '–');
    setLive('a6-damping-pct', a6 ? fmt(Math.round((1 - a6.damping_factor) * 100)) + ' %' : '–');
    setLive('avg-load-2026', s0live.kpis.avgLoadNoTsb + ' %');

    // Stromverbund-Live-KPIs aus power_snapshot (Energy-Charts, Fallback moeglich)
    var ps = snap.power_snapshot || null;
    if (ps) {
      var psCountries = ps.countries || {};
      var psDe = psCountries.de || {};
      var psWind = psDe.wind_gw != null ? psDe.wind_gw : (ps.wind_gw ? ps.wind_gw.de : null);
      var psSolar = psDe.solar_gw != null ? psDe.solar_gw : (ps.solar_gw ? ps.solar_gw.de : null);
      var psExport = psDe.net_export_gw != null ? psDe.net_export_gw : (ps.net_export_gw ? ps.net_export_gw.de : null);
      setLive('power-wind-de', psWind != null ? fmt(psWind, 1) + ' GW' : '–');
      setLive('power-solar-de', psSolar != null ? fmt(psSolar, 1) + ' GW' : '–');
      setLive('power-net-export-de', psExport != null ? signed(psExport, 1) + ' GW' : '–');
      var psDt = ps.generated_at ? new Date(ps.generated_at) : null;
      var psStamp = psDt && !isNaN(psDt.getTime())
        ? (window.TSBI18n ? window.TSBI18n.formatDate(psDt, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : psDt.toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))
        : '–';
      var psStatus = ps.status === 'ok' ? tr('sim_status_ok', 'OK') : tr('sim_status_fallback', 'Fallback');
      setLive('power-live-status', psStatus + ' · ' + psStamp);
    } else {
      setLive('power-wind-de', '–');
      setLive('power-solar-de', '–');
      setLive('power-net-export-de', '–');
      setLive('power-live-status', '–');
    }

    // Simulation
    var k9 = s9.kpis;
    setLive('saved-2055', '−' + tr('unit_lkw_day', '{value} LKW/Tag', { value: fmt(k9.savedLkwPerDay) }));
    setLive('saved-2055-rebound0', fmt(s9NoRebound.kpis.savedLkwPerDay));
    setLive('avg-load-2055-without', k9.avgLoadNoTsb + ' %');
    setLive('avg-load-2055-with', k9.avgLoadWithTsb + ' %');
    setLive('backpressure-2055', String(k9.backpressureTerminals));
    setLive('improved-2055', String(k9.improvedMotorways));
    setLive('worsened-2055', String(k9.worsenedMotorways));
    setLive('funnel-2055', fmt(k9.funnelLkwPerDay));
    setLive('rebound-2055', fmt(k9.reboundLkwPerDay));
    setLive('bp-lkw-2055', fmt(k9.backpressureLkwPerDay));
    setLive('connected-2055', k9.connectedTerminals + ' / ' + k9.totalTerminals);
    setLive('stage1-improved', String(s1.kpis.improvedMotorways));
    setLive('stage1-worsened', String(s1.kpis.worsenedMotorways));
    setLive('stage1-saved', fmt(s1.kpis.savedLkwPerDay));
    setLive('stage1-funnel', fmt(s1.kpis.funnelLkwPerDay));
    setLive('stage5-improved', String(s5.kpis.improvedMotorways));
    setLive('stage5-worsened', String(s5.kpis.worsenedMotorways));
    setLive('stage5-saved', fmt(s5.kpis.savedLkwPerDay));
    setLive('stage5-backpressure', String(s5.kpis.backpressureTerminals));
    setLive('no-live-2055-with', s9NoLive.kpis.avgLoadWithTsb + ' %');
    setLive('no-live-2055-without', s9NoLive.kpis.avgLoadNoTsb + ' %');

    // Wohlstand
    var p9 = prop9.summary, p1 = prop1.summary;
    setLive('pull-regions-2055', String(p9.pullRegions));
    setLive('neutral-regions-2055', String(p9.neutralRegions));
    setLive('sog-regions-2055', String(p9.sogRegions));
    setLive('avg-delta-2055', signed(p9.avgDelta, 1));
    setLive('pull-regions-2055-active-hubs', String(p9.activeHubs));
    setLive('pull-regions-stage1', String(p1.pullRegions));
    setLive('sog-regions-stage1', String(p1.sogRegions));
  }

  function markLiveUnavailable(reason) {
    $all('[data-live]').forEach(function (el) { if (el.textContent.trim() === '–' || !el.textContent.trim()) el.textContent = 'n. v.'; });
    var note = $('#dataStatusNote');
    if (note) note.textContent = 'Live-Daten derzeit nicht verfügbar: ' + reason;
  }

  /* ------------------------------------------------------------------------
     Kostenmodell & interaktiver Rechner
     ------------------------------------------------------------------------ */
  function initCosts(cm) {
    var c = cm.calculator;
    var comp = cm.computed_results || {};
    var def = comp.p1_reference_default || {};
    var E = window.TSBEconomics;
    if (!E || typeof E.computeProjectEconomics !== 'function') return;
    function signedMrd(v, digits) {
      var d = digits == null ? 1 : digits;
      return (v >= 0 ? '+' : '−') + tr('unit_billion_eur', '{value} Mrd. €', { value: fmt(Math.abs(v) / 1000, d) });
    }
    setCost('p1-capex', tr('unit_mio_eur', '{value} Mio. €', { value: fmt(def.capex_mio_eur, 0) }));
    setCost('p1-capex-risk', tr('unit_mio_eur', '{value} Mio. €', { value: fmt(comp.p1_reference_with_risk_buffer ? comp.p1_reference_with_risk_buffer.capex_mio_eur : def.capex_mio_eur * 1.25, 0) }));
    setCost('p1-tco-adv', signedMrd(def.tco_advantage_discounted_mio_eur, 1));
    setCost('p1-nki', (def.nki_pv_60_mio_eur >= 0 ? '+' : '−') + tr('unit_mio_eur', '{value} Mio. €', { value: fmt(Math.abs(def.nki_pv_60_mio_eur || 0), 1) }));
    setCost('p1-payback', fmt(def.simple_payback_years, 1) + ' ' + tr('calc_years', 'Jahre'));
    setCost('tco-p1', tr('unit_mio_eur', '{value} Mio. €', { value: fmt(def.tco_tsb_60_mio_eur, 0) }));
    setCost('tco-rail-p1', tr('unit_mio_eur', '{value} Mio. €', { value: fmt(def.tco_rail_reference_60_mio_eur, 0) }));

    var inputs = {
      capex: $('#calcCapex'), shift: $('#calcShift'), co2: $('#calcCo2'), price: $('#calcPrice')
    };
    if (!inputs.capex || !inputs.shift || !inputs.co2 || !inputs.price) return;
    var boxes = {
      pv: $('#muPv'), hvdc: $('#muHgv'), fiber: $('#muFiber'),
      honest: $('#calcHonestMode'), deduction: $('#calcHonestDeduction'),
      construction: $('#calcHonestConstruction'), rampUp: $('#calcHonestRampUp')
    };
    var mu = cm.multi_utility || null;
    var out = {
      capex: $('#calcCapexOut'), shift: $('#calcShiftOut'), co2: $('#calcCo2Out'), price: $('#calcPriceOut')
    };
    var res = {
      capex: $('#calcResCapex'), netCapex: $('#calcResNetCapex'), opex: $('#calcResOpex'), revenue: $('#calcResRevenue'), surplus: $('#calcResSurplus'),
      payback: $('#calcResPayback'), tco: $('#calcResTco'), tcoRail: $('#calcResTcoRail'), tcoAdv: $('#calcResTcoAdv'),
      tcoDisc: $('#calcResTcoDisc'), tcoRailDisc: $('#calcResTcoRailDisc'), tcoAdvDisc: $('#calcResTcoAdvDisc'),
      tcoSym: $('#calcResTcoSym'), co2: $('#calcResCo2'), nki: $('#calcResNki'), bcr: $('#calcResBcr'),
      honestNki: $('#calcResHonestNki'), honestBcr: $('#calcResHonestBcr'),
      fnpv: $('#calcResFnpv'), firr: $('#calcResFirr'), minDscr: $('#calcResMinDscr'),
      dscrStatus: $('#calcResDscrStatus'), fundingGap: $('#calcResFundingGap'), fundingGapPct: $('#calcResFundingGapPct'),
      shipperSlot: $('#calcShipperSlot'), shipperAllIn: $('#calcShipperAllIn'), shipperComponents: $('#calcShipperComponents'),
      shipperEtruck: $('#calcShipperEtruck'), shipperTop: $('#calcShipperTop'), shipperChannel: $('#calcShipperChannel'),
      note: $('#calcNote')
    };

    function update() {
      var vals = {
        capex: parseFloat(inputs.capex.value), shift: parseFloat(inputs.shift.value),
        co2: parseFloat(inputs.co2.value), price: parseFloat(inputs.price.value)
      };
      var opts = { pv: !!(boxes.pv && boxes.pv.checked), hvdc: !!(boxes.hvdc && boxes.hvdc.checked), fiber: !!(boxes.fiber && boxes.fiber.checked) };
      ['pv', 'hvdc', 'fiber'].forEach(function (k) {
        var cb = boxes[k];
        if (!cb) return;
        var label = cb.closest ? cb.closest('label') : null;
        if (label) label.classList.toggle('is-active', cb.checked);
        var stateEl = label ? label.querySelector('.mu-state') : null;
        if (stateEl) stateEl.textContent = tr(cb.checked ? 'calc_mu_state_on' : 'calc_mu_state_off', cb.checked ? 'aktiv' : 'aus');
      });
      var honestOn = !!(boxes.honest && boxes.honest.checked);
      var honestDed = honestOn && !!(boxes.deduction && boxes.deduction.checked);
      var honestConstr = honestOn && !!(boxes.construction && boxes.construction.checked);
      var honestRamp = honestOn && !!(boxes.rampUp && boxes.rampUp.checked);
      var econInput = {
        capexMioPerKm: vals.capex, shiftPct: vals.shift, co2PriceEurPerT: vals.co2, routePriceCtPerKm: vals.price,
        pv: opts.pv, hvdc: opts.hvdc, fiber: opts.fiber,
        realistic: honestDed, construction: honestConstr, rampUp: honestRamp
      };
      var r = E.computeProjectEconomics(cm, econInput);
      out.capex.textContent = tr('unit_mio_eur_km', '{value} Mio. €/km', { value: fmt(vals.capex, 1) });
      out.shift.textContent = fmt(vals.shift, 0) + ' %';
      out.co2.textContent = fmt(vals.co2, 0) + ' €/t';
      out.price.textContent = fmt(vals.price, 1) + ' ct/km';
      res.capex.textContent = tr('unit_mio_eur', '{value} Mio. €', { value: fmt(r.gross.capex, 1) });
      res.netCapex.textContent = tr('unit_mio_eur', '{value} Mio. €', { value: fmt(r.gross.netCapex, 1) }) + ' · ' + tr('unit_mio_eur_km', '{value} Mio. €/km', { value: fmt(r.gross.netCapexPerKm, 1) });
      res.opex.textContent = tr('unit_mio_eur', '{value} Mio. €', { value: fmt(r.gross.opex, 1) });
      res.revenue.textContent = tr('unit_mio_eur', '{value} Mio. €', { value: fmt(r.gross.revenue, 1) });
      res.surplus.textContent = tr('unit_mio_eur', '{value} Mio. €', { value: fmt(r.gross.surplus, 1) });
      res.payback.textContent = r.gross.payback != null ? fmt(r.gross.payback, 1) + ' ' + tr('calc_years', 'Jahre') : tr('calc_not_amortizable', 'nicht amortisierbar');
      res.tco.textContent = tr('unit_mio_eur', '{value} Mio. €', { value: fmt(r.tco.tsbUndiscounted, 1) });
      res.tcoRail.textContent = tr('unit_mio_eur', '{value} Mio. €', { value: fmt(r.tco.railUndiscounted, 1) });
      res.tcoAdv.textContent = signedMrd(r.tco.advantageUndiscounted, 1);
      res.tcoDisc.textContent = tr('unit_mio_eur', '{value} Mio. €', { value: fmt(r.tco.tsbDiscounted, 1) });
      res.tcoRailDisc.textContent = tr('unit_mio_eur', '{value} Mio. €', { value: fmt(r.tco.railDiscounted, 1) });
      res.tcoAdvDisc.textContent = signedMrd(r.tco.advantageDiscounted, 1);
      res.tcoSym.textContent = signedMrd(r.tco.advantageSymmetricOpex, 2);
      res.co2.textContent = tr('unit_t_co2_year', '{value} t CO₂/Jahr', { value: fmt(r.gross.co2T, 0) });
      res.nki.textContent = (r.gross.nki >= 0 ? '+' : '−') + tr('unit_mio_eur', '{value} Mio. €', { value: fmt(Math.abs(r.gross.nki), 1) });
      res.nki.classList.toggle('neg', r.gross.nki < 0);
      res.bcr.textContent = r.gross.bcr != null ? fmt(r.gross.bcr, 3) : '–';
      res.honestNki.textContent = (r.honest.nki >= 0 ? '+' : '−') + tr('unit_mio_eur', '{value} Mio. €', { value: fmt(Math.abs(r.honest.nki), 1) });
      res.honestNki.classList.toggle('neg', r.honest.nki < 0);
      res.honestBcr.textContent = r.honest.bcr != null ? fmt(r.honest.bcr, 3) : '–';
      var fin = r.financial && r.financial.honest ? r.financial.honest : null;
      if (fin && res.fnpv) {
        res.fnpv.textContent = (fin.fnpvC >= 0 ? '+' : '−') + tr('unit_mio_eur', '{value} Mio. €', { value: fmt(Math.abs(fin.fnpvC), 1) });
        res.fnpv.classList.toggle('neg', fin.fnpvC < 0);
        res.firr.textContent = fin.firrPct != null ? fmt(fin.firrPct, 2) + ' %' : '–';
        res.firr.classList.toggle('neg', fin.firrPct != null && fin.firrPct < 0);
        res.minDscr.textContent = fin.minDscr != null ? fmt(fin.minDscr, 3) : '–';
        res.minDscr.classList.toggle('neg', fin.minDscr != null && fin.minDscr < 1.0);
        var statusText = tr('calc_dscr_status_' + fin.dscrStatus, fin.dscrStatus || '–');
        res.dscrStatus.textContent = statusText;
        res.dscrStatus.classList.toggle('neg', fin.dscrStatus === 'breach' || fin.dscrStatus === 'watch_below_covenant');
        res.dscrStatus.classList.toggle('ok', fin.dscrStatus === 'bankable');
        res.fundingGap.textContent = tr('unit_mio_eur', '{value} Mio. €', { value: fmt(fin.fundingGapMioEur, 1) });
        res.fundingGapPct.textContent = fmt(fin.fundingGapPct, 1) + ' %';
      }
      var noteBase = tr('calc_note_template', '[Modellannahme] P1-Referenz: {trips} Fahrten/Jahr, CAPEX brutto {gross} Mio. €, OPEX {opex} Mio. €/Jahr, jährlicher NKI-Nutzen {benefit} Mio. € (CO₂-Wert + externe Kosten), Barwertfaktor {factor}, PV-Nutzen {pvbenefit} Mio. € vs. PV-Kosten {pvcost} Mio. €.', {
        trips: fmt(r.gross.trips, 0), gross: fmt(r.gross.capex, 1), opex: fmt(r.gross.opex, 1), benefit: fmt(r.gross.annualBenefit, 1), factor: fmt(r.gross.pvFactor, 2), pvbenefit: fmt(r.gross.pvBenefits, 1), pvcost: fmt(r.gross.pvCosts, 1)
      });
      var honestText = '';
      if (honestOn) {
        honestText = tr('calc_note_honest_template', ' Ehrlicher Modus: Abzug {ded} % (Stufe-9-Referenz inkl. Rebound), Bauzeit {years} J., NKI {nki} Mio. €, BCR {bcr}.', {
          ded: fmt(r.honest.deductionPct, 2), years: fmt(r.honest.constructionYears, 1), nki: fmt(r.honest.nki, 1), bcr: r.honest.bcr != null ? fmt(r.honest.bcr, 3) : '–'
        });
      }
      var tcoText = tr('calc_note_tco_template', ' Infrastruktur-Lebenszykluskosten-Vergleich (1,8 %, NBS-Basis 5.600 Mio. €, inkl. Flotte/Re-CAPEX, ohne Personenverkehrsnutzen): TSB {tsb} Mio. € vs. Schiene {rail} Mio. € = Differenz +{adv} Mrd. € (undiskontiert +{advUnd} Mrd. €); symmetrische OPEX-Sensitivität 2,2 % vs. 2,2 % p.a. = +{sym} Mrd. €.', {
        tsb: fmt(r.tco.tsbDiscounted, 0), rail: fmt(r.tco.railDiscounted, 0), adv: fmt(r.tco.advantageDiscounted / 1000, 1), advUnd: fmt(r.tco.advantageUndiscounted / 1000, 1), sym: fmt(r.tco.advantageSymmetricOpex / 1000, 2)
      });
      var passengerGap = tr('calc_note_passenger_gap', ' Vergleichsgrenze: Der Schienen-Nutzen des Personenverkehrs (NBS Dresden–Prag) ist im Güter-Rechner nicht enthalten; der TCO-Vergleich ist keine vollständige Bahnbewertung.');
      var muText = '';
      if (mu) {
        var status = [
          opts.hvdc ? tr('calc_note_hgv_on', 'HGÜ-Kofinanzierung −{cofin} Mio. € (Netto-CAPEX {capex} Mio. €)', { cofin: fmt(r.gross.cofinancing, 1), capex: fmt(r.gross.netCapex, 1) }) : tr('calc_note_hgv_off', 'HGÜ-Kofinanzierung aus'),
          opts.pv ? tr('calc_note_pv_on', 'PV-Erträge +{rev} Mio. €/a', { rev: fmt(r.pvRev, 2) }) : tr('calc_note_pv_off', 'PV-Erträge aus'),
          opts.fiber ? tr('calc_note_fiber_on', 'Dark-Fiber-Pacht +{rev} Mio. €/a', { rev: fmt(r.fiberRev, 2) }) : tr('calc_note_fiber_off', 'Dark-Fiber-Pacht aus')
        ].join(', ');
        muText = tr('calc_note_mu_template', ' Multi-Utility [Modellannahme]: {status}.', { status: status });
      }
      var tariff = null;
      if (typeof E.computeShipperTariff === 'function') {
        try { tariff = E.computeShipperTariff(cm, { slotCtPerKm: vals.price }); } catch (err) { tariff = null; }
      }
      if (tariff && res.shipperSlot) {
        res.shipperSlot.textContent = fmt(tariff.slotNetCtPerKm, 1) + ' ct/km';
        res.shipperAllIn.textContent = fmt(tariff.allInCtPerKm, 1) + ' ct/km';
        res.shipperComponents.textContent = fmt(tariff.tractionCtPerKm, 1) + ' + ' + fmt(tariff.handlingCtPerKm, 1) + ' ct/km';
        var rb = tariff.road_benchmark || {};
        res.shipperEtruck.textContent = tariff.eTruckTollAdvantageActive
          ? tr('calc_shipper_etruck_value', '0 ct/km bis {date} · Vorteil {adv} ct/km', { date: '30.06.2031', adv: fmt(tariff.road_benchmark.eTruckTollAdvantageCtPerKm, 1) })
          : (rb.e_truck_toll_after_window_ct_per_km !== null && rb.e_truck_toll_after_window_ct_per_km !== undefined
            ? tr('calc_shipper_etruck_after_value', 'ab 07/2031 Post-Window {toll} ct/km (Sensitivität)', { toll: fmt(rb.e_truck_toll_after_window_ct_per_km, 1) })
            : tr('calc_shipper_etruck_after_pending', 'ab 07/2031 Post-Window offen · Sensitivität {sens} ct/km', { sens: fmt(rb.e_truck_toll_after_window_sensitivity_ct_per_km, 1) }));
        var topTier = (tariff.tiers || []).find(function (t) { return t.tier === 'multi_year_take_or_pay'; });
        res.shipperTop.textContent = topTier ? fmt(topTier.allInCtPerKm, 1) + ' ct/km' : '–';
        res.shipperChannel.textContent = tr('calc_shipper_channel_value', 'goods_pot_points · ohne Parallelexpense');
      }
      var finText = '';
      if (fin) {
        finText = tr('calc_note_financial_template', ' Betriebswirtschaft (4 %): totalCapex {total} Mio. €, Fremdkapital {debt} Mio. € (40 %, 4 %, 30 J. Annuität {annuity} Mio. €/a), Zuschuss {grant} Mio. €, EBITDA J1 {ebitda} Mio. €, Min-DSCR {dscr} ({status}), FNPV(C) {fnpv} Mio. €, Funding Gap {gap} Mio. € ({gapPct} % des PV-CAPEX). Preisstand: Modellannahmen; Steuern/Rücklagen/Re-CAPEX inklusive.', {
          total: fmt(fin.totalCapex, 1), debt: fmt(fin.debtAmount, 1), annuity: fmt(fin.annualDebtService, 2),
          grant: fmt(fin.grantAmount, 1), ebitda: fmt(fin.ebitdaYear1, 1), dscr: fmt(fin.minDscr, 3),
          status: tr('calc_dscr_status_' + fin.dscrStatus, fin.dscrStatus || '–'),
          fnpv: fmt(fin.fnpvC, 1), gap: fmt(fin.fundingGapMioEur, 1), gapPct: fmt(fin.fundingGapPct, 1)
        });
      }
      var capText = tr('calc_note_capacity_template', ' Kapazitätsdeckel (P0-1): Wunschmenge {req} LKW/Tag, bedient {served} LKW/Tag von {cap} LKW-Äq./Tag je Doppelspur (Auslastung {util} %, Spill {spill} LKW/Tag); NKI/BCR vor P0-1 (+360,6 Mio. € / 1,054) sind überholt.', {
        req: fmt(r.gross.requestedLkwPerDay, 0), served: fmt(r.gross.servedLkwPerDay, 0), cap: fmt(r.gross.effectiveCapacityLkwPerDay, 0), util: fmt(r.gross.capacityUtilizationPct, 1), spill: fmt(r.gross.spilledLkwPerDay, 0)
      });
      var capCfg = (cm.calculator && cm.calculator.capacity_coupling) || {};
      var sensCfg = capCfg.operational_sensitivity || {};
      var sensFactor = sensCfg.availability_factor !== undefined ? Number(sensCfg.availability_factor) : NaN;
      var capSensText = '';
      if (isFinite(sensFactor) && sensFactor > 0 && sensFactor < 1) {
        var rSens = E.computeProjectEconomics(cm, Object.assign({}, econInput, { availabilityFactor: sensFactor }));
        capSensText = tr('calc_note_capacity_sensitivity_template', ' Sensitivität {pct} % Betriebsauslastung ({cap} LKW-Äq./Tag): bedient {served} LKW/Tag, NKI brutto {nki} Mio. €, BCR {bcr}.', {
          pct: fmt(sensFactor * 100, 0),
          cap: fmt(rSens.gross.effectiveCapacityLkwPerDay, 0),
          served: fmt(rSens.gross.servedLkwPerDay, 0),
          nki: (rSens.gross.nki >= 0 ? '+' : '−') + fmt(Math.abs(rSens.gross.nki), 1),
          bcr: rSens.gross.bcr != null ? fmt(rSens.gross.bcr, 3) : '–'
        });
      }
      var eb = r.energy_balance || {};
      var nkiSplitText = tr('calc_note_nki_split_template', ' NKI-Split (P0-3): mit externen Kosten {withExt} Mio. € (BCR {bcr}) / ohne externe Kosten {withoutExt} Mio. € (BCR {bcrNoExt}) – partielle Screening-Rechnung, keine vollständige BVWP-CBA.', {
        withExt: fmt(r.gross.nki, 1), bcr: fmt(r.gross.bcr, 3), withoutExt: fmt(r.gross.nki_without_external_costs, 1), bcrNoExt: fmt(r.gross.bcr_without_external_costs, 3)
      });
      var energyText = tr('calc_note_energy_template', ' Energie/OPEX (P0-2): Jahresbedarf {demand} GWh, PV-Ertrag {pv} GWh (Deckung {cov} %, unverified_annual_ratio), Stromkosten {ecost} Mio. €/a vs. OPEX {opex} Mio. €/a (Brutto-CAPEX; Energie > OPEX: {exceeds}); Multi-Utility-CAPEX aktiv {capex} Mio. € (PV/Batterie/Netz/Fiber).', {
        demand: fmt((eb.total_demand_kwh_per_year || 0) / 1e6, 1), pv: fmt((eb.pv_yield_kwh_per_year || 0) / 1e6, 1), cov: fmt((eb.annual_coverage_ratio || 0) * 100, 1), ecost: fmt(eb.energy_cost_mio_eur_per_year || 0, 1), opex: fmt(eb.opex_mio_eur_per_year || 0, 1), exceeds: eb.energy_cost_exceeds_opex ? 'ja' : 'nein', capex: fmt(((r.multi_utility_capex || {}).total_active_eur || 0) / 1e6, 1)
      });
      res.note.textContent = noteBase + honestText + nkiSplitText + tcoText + passengerGap + muText + finText + capText + capSensText + energyText;
    }
    if (!inputs.capex.dataset.bound) {
      Object.keys(inputs).forEach(function (k) { inputs[k].addEventListener('input', update); });
      Object.keys(boxes).forEach(function (k) { if (boxes[k]) boxes[k].addEventListener('change', update); });
      inputs.capex.dataset.bound = '1';
    }
    update();
  }


  /* ------------------------------------------------------------------------
     Inline figure lightbox / detail inspector
     ------------------------------------------------------------------------ */
  function initFigureLightbox() {
    var dialog = $('#figureLightbox');
    if (!dialog) return;
    var stage = $('#figureLightboxStage', dialog);
    var img = $('#figureLightboxImage', dialog);
    var titleEl = $('#figureLightboxTitle', dialog);
    var captionEl = $('#figureLightboxCaption', dialog);
    var methodEl = $('#figureLightboxMethod', dialog);
    var provEl = $('#figureLightboxProvenance', dialog);
    var openLink = $('#figureLightboxOpen', dialog);
    var zoomBtn = $('#figureLightboxZoom', dialog);
    var closeBtn = $('#figureLightboxClose', dialog);
    if (!img || !stage || !zoomBtn) return;

    function setZoom(zoomed) {
      if (stage) stage.classList.toggle('is-zoomed', !!zoomed);
      zoomBtn.textContent = zoomed ? tr('lightbox_zoom_reset', '100 % anzeigen') : tr('lightbox_zoom', '150 % anzeigen');
    }
    function close() {
      if (typeof dialog.close === 'function' && dialog.hasAttribute('open')) dialog.close();
      else dialog.removeAttribute('open');
      document.documentElement.classList.remove('lightbox-open');
    }
    function openFigure(fig) {
      var figImg = fig.querySelector('img');
      if (!figImg) return;
      var src = figImg.currentSrc || figImg.getAttribute('src') || '';
      var cap = fig.querySelector('figcaption');
      var method = fig.querySelector('.table-note');
      var heading = fig.querySelector('figcaption strong');
      var label = heading ? heading.textContent.replace(/[—–-]+\s*$/, '').trim() : (fig.id || 'Abbildung');
      if (titleEl) titleEl.textContent = figImg.alt || label;
      img.src = src;
      img.alt = figImg.alt || label;
      if (captionEl) captionEl.innerHTML = cap ? cap.innerHTML : '';
      if (methodEl) { methodEl.innerHTML = method ? method.innerHTML : ''; methodEl.style.display = method ? '' : 'none'; }
      if (provEl) provEl.textContent = tr('lightbox_provenance', 'Provenance: deterministisch gerendert aus data/chart_series.json') + ' · ' + src;
      if (openLink) openLink.href = src;
      if (closeBtn) closeBtn.setAttribute('aria-label', tr('lightbox_close', 'Lightbox schließen'));
      setZoom(false);
      if (typeof dialog.showModal === 'function') {
        if (!dialog.hasAttribute('open')) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      document.documentElement.classList.add('lightbox-open');
    }

    $all('figure.paper-figure').forEach(function (fig) {
      fig.addEventListener('click', function (ev) {
        if (ev.target && (ev.target.tagName === 'A' || ev.target.tagName === 'BUTTON')) return;
        openFigure(fig);
      });
      fig.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openFigure(fig); }
      });
    });
    if (closeBtn) closeBtn.addEventListener('click', close);
    zoomBtn.addEventListener('click', function () { setZoom(!stage.classList.contains('is-zoomed')); });
    dialog.addEventListener('cancel', function (ev) { ev.preventDefault(); close(); });
    dialog.addEventListener('click', function (ev) { if (ev.target === dialog) close(); });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && dialog.hasAttribute('open')) { ev.preventDefault(); close(); }
    });
  }

  /* ------------------------------------------------------------------------
     Start
     ------------------------------------------------------------------------ */
  var lastState = { sources: null, cm: null, liveArgs: null };
  function refreshDynamic() {
    // Reihenfolge nach jedem applyStatic(): erst Quellen-Fußnoten, dann Live-KPIs, dann Rechner
    if (lastState.sources) renderCitations(lastState.sources);
    if (lastState.liveArgs) initLive(lastState.liveArgs.live, lastState.liveArgs.sources);
    if (lastState.cm) initCosts(lastState.cm);
  }

  function init() {
    initTheme();
    initToc();
    initLazyFrames();
    initFigure4();
    initFigureLightbox();
    if (window.TSBI18n && !init._hooked) { window.TSBI18n.onChange(refreshDynamic); init._hooked = true; }

    Promise.all([
      loadJson(DATA.sources).catch(function (e) { return { error: e }; }),
      loadJson(DATA.cost).catch(function (e) { return { error: e }; })
    ]).then(function (res) {
      if (res[0] && !res[0].error) { lastState.sources = res[0]; renderCitations(res[0]); }
      if (res[1] && !res[1].error) { lastState.cm = res[1]; initCosts(res[1]); }

      var livePromise = Promise.all([
        loadJson(DATA.live), loadJson(DATA.terminals), loadJson(DATA.highways),
        loadJson(DATA.baseline), loadJson(DATA.network), loadJson(DATA.nuts)
      ]).then(function (vals) {
        var args = { live: vals[0], terminals: vals[1], highways: vals[2], baseline: vals[3], network: vals[4], nuts: vals[5] };
        lastState.liveArgs = { live: args, sources: res[0] && !res[0].error ? res[0] : { sources: [] } };
        initLive(args, lastState.liveArgs.sources);
      }).catch(function (err) { markLiveUnavailable(err.message || String(err)); });
      return livePromise;
    });
  }

  function start() {
    if (window.TSBI18nReady && window.TSBI18nReady.then) window.TSBI18nReady.then(init).catch(init);
    else init();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
