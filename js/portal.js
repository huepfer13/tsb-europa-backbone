/* ==========================================================================
   TSB Europa-Backbone – Portal-Startseite (index.html)
   Sprachsynchronisation, Legacy-Hash-Redirect auf paper.html, Markdown-Modal
   (Single Source of Truth für Brief, FAQ, REPRODUCIBILITY, README, CHANGELOG),
   Presse-Boilerplate-Kopie und Changelog-basierter Release-Stand.
   ========================================================================== */
(function () {
  'use strict';

  var PAPER_ANCHORS = /^#(abstract|kapitel-[1-8]|multi-utility|contact|quellen|rechner|quelle-)/;
  function redirectLegacyPaperUrl() {
    var hash = window.location.hash || '';
    var params = new URLSearchParams(window.location.search);
    var hasDocParam = params.has('doc');
    if (!PAPER_ANCHORS.test(hash) && !hasDocParam) return false;
    window.location.replace('paper.html' + window.location.search + hash);
    return true;
  }
  if (redirectLegacyPaperUrl()) return;
  window.addEventListener('hashchange', redirectLegacyPaperUrl);

  var modal = null;
  var modalTitle = null;
  var modalBody = null;
  var modalClose = null;
  var lastFocus = null;
  var toastTimer = null;

  function $(id) { return document.getElementById(id); }
  function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function tr(key, fallback, params) {
    return (window.TSBI18n && window.TSBI18n.t(key, params, fallback)) || fallback || key;
  }
  function currentLang() {
    return (window.TSBI18n && window.TSBI18n.getLang && window.TSBI18n.getLang()) || 'de';
  }
  function showToast(message) {
    var el = $('portalToast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  function withLang(url, lang) {
    if (!url || /^(https?:|mailto:|#)/.test(url)) return url;
    try {
      var u = new URL(url, window.location.href);
      u.searchParams.set('lang', lang || currentLang());
      return u.pathname.split('/').pop() + (u.search ? u.search : '') + (u.hash || '');
    } catch (e) { return url; }
  }

  function applyLinkLanguage() {
    var lang = currentLang();
    $all('[data-map-base]').forEach(function (a) {
      a.setAttribute('href', withLang(a.getAttribute('data-map-base'), lang));
    });
    $all('a[href]').forEach(function (a) {
      if (a.hasAttribute('data-map-base')) return;
      var href = a.getAttribute('href');
      if (!href || /^(https?:|mailto:|#)/.test(href)) return;
      if (href.indexOf('paper.html') === 0) {
        a.setAttribute('href', withLang(href, lang));
      }
    });
  }

  /* ------------------------------------------------------------------------
     Minimaler Markdown-Renderer (identisch zur Karten-Dokumentenansicht)
     ------------------------------------------------------------------------ */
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
     Dokumentenmodal
     ------------------------------------------------------------------------ */
  function openDoc(url, titleKey) {
    if (!modal || !modalBody || !modalTitle) return;
    lastFocus = document.activeElement;
    modalTitle.textContent = tr(titleKey || '', titleKey || url);
    modalBody.innerHTML = '<p class="portal-modal-loading">' + esc(tr('portal_modal_loading', 'Dokument wird geladen …')) + '</p>';
    modal.hidden = false;
    document.body.classList.add('portal-modal-open');
    if (modalClose) modalClose.focus();
    fetch(url, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error(url + ': HTTP ' + res.status);
      return res.text();
    }).then(function (md) {
      modalBody.innerHTML = renderMarkdown(md);
    }).catch(function (err) {
      if (window.console && console.error) console.error(err);
      modalBody.innerHTML = '<p class="portal-modal-loading">' + esc(tr('portal_modal_error', 'Dokument konnte nicht geladen werden: {url}', { url: url })) + '</p>';
    });
  }

  function closeDoc() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('portal-modal-open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  /* ------------------------------------------------------------------------
     Presse-Kopie & Changelog-Stand
     ------------------------------------------------------------------------ */
  function copyBoilerplate() {
    var text = tr('portal_press_boilerplate', '');
    if (!text) return;
    var done = function () { showToast(tr('portal_copied', 'In die Zwischenablage kopiert.')); };
    var fail = function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    };
    function fallbackCopy() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) done(); else showToast(tr('portal_copy_failed', 'Kopieren nicht möglich – bitte Text markieren.'));
      } catch (e) {
        showToast(tr('portal_copy_failed', 'Kopieren nicht möglich – bitte Text markieren.'));
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fail);
    } else {
      fallbackCopy();
    }
  }

  var latestRelease = null;
  function renderLatestRelease() {
    var el = $('portalLatestRelease');
    if (!el) return;
    if (latestRelease) {
      el.textContent = tr('portal_news_latest', 'Letztes Release: {version} · {date}', latestRelease);
    } else {
      el.textContent = tr('portal_news_no_release', 'Release-Stand siehe CHANGELOG');
    }
  }

  function loadLatestRelease() {
    fetch('CHANGELOG.md', { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('CHANGELOG.md: HTTP ' + res.status);
      return res.text();
    }).then(function (md) {
      var m = /^##\s+\[([^\]]+)\]\s+-\s+(\S+)/m.exec(md);
      if (m) latestRelease = { version: m[1], date: m[2] };
      renderLatestRelease();
    }).catch(function () {
      latestRelease = null;
      renderLatestRelease();
    });
  }

  /* ------------------------------------------------------------------------
     Initialisierung
     ------------------------------------------------------------------------ */
  function bindEvents() {
    modal = $('portalModal');
    modalTitle = $('portalModalTitle');
    modalBody = $('portalModalBody');
    modalClose = $('portalModalClose');

    $all('[data-doc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openDoc(btn.getAttribute('data-doc'), btn.getAttribute('data-doc-title-key'));
      });
    });
    if (modalClose) modalClose.addEventListener('click', closeDoc);
    if (modal) {
      modal.addEventListener('click', function (e) { if (e.target === modal) closeDoc(); });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDoc();
    });
    var copyBtn = $('portalCopyBoilerplate');
    if (copyBtn) copyBtn.addEventListener('click', copyBoilerplate);
  }

  function init() {
    bindEvents();
    applyLinkLanguage();
    loadLatestRelease();
    if (window.TSBI18n && typeof window.TSBI18n.onChange === 'function') {
      window.TSBI18n.onChange(function () {
        applyLinkLanguage();
        renderLatestRelease();
      });
    }
  }

  if (window.TSBI18nReady && typeof window.TSBI18nReady.then === 'function') {
    window.TSBI18nReady.then(init).catch(init);
  } else {
    init();
  }
})();
