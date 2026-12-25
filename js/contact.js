/* ==========================================================================
   TSB Europa-Backbone – Bot-geschützte Kontaktaktionen
   Die Projekt-E-Mail wird erst zur Laufzeit aus getrennten Teilen zusammengesetzt
   und taucht nicht als Klartext in index.html / map.html auf.
   ========================================================================== */
(function () {
  'use strict';

  var localPart = 'tsbeuropabackboneproject';
  var domainPart = 'gmail.com';

  function email() { return [localPart, domainPart].join('@'); }
  function tr(key) { return window.TSBI18n ? window.TSBI18n.t(key) : key; }

  function mailtoHref() {
    var subject = tr('contact_mail_subject');
    return 'mailto:' + email() + '?subject=' + encodeURIComponent(subject);
  }

  function updateMailLinks() {
    var href = mailtoHref();
    Array.prototype.forEach.call(document.querySelectorAll('[data-contact-action="mail"]'), function (a) {
      if (a.tagName === 'A') a.setAttribute('href', href);
      else a.dataset.mailto = href;
    });
    var display = document.getElementById('contactEmailDisplay');
    if (display) display.textContent = email();
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok ? Promise.resolve() : Promise.reject(new Error('copy failed'));
    } catch (e) { return Promise.reject(e); }
  }

  var resetTimer = null;
  function bindCopyButtons() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-contact-action="copy"]'), function (btn) {
      if (btn.dataset.contactBound === '1') return;
      btn.dataset.contactBound = '1';
      btn.addEventListener('click', function () {
        var label = btn.querySelector('[data-i18n]') || btn;
        clearTimeout(resetTimer);
        copyText(email()).then(function () {
          label.textContent = tr('contact_copied');
          btn.classList.add('is-copied');
        }).catch(function () {
          label.textContent = tr('contact_copy_failed');
          btn.classList.add('is-copy-error');
        });
        resetTimer = setTimeout(function () {
          label.textContent = tr('contact_copy');
          btn.classList.remove('is-copied', 'is-copy-error');
        }, 2200);
      });
    });
  }

  function initContact() {
    updateMailLinks();
    bindCopyButtons();
    if (window.TSBI18n && window.TSBI18n.onChange) {
      window.TSBI18n.onChange(function () {
        clearTimeout(resetTimer);
        Array.prototype.forEach.call(document.querySelectorAll('[data-contact-action="copy"]'), function (btn) {
          btn.classList.remove('is-copied', 'is-copy-error');
        });
        updateMailLinks();
      });
    }
  }

  function start() {
    if (window.TSBI18nReady && window.TSBI18nReady.then) window.TSBI18nReady.then(initContact).catch(initContact);
    else initContact();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
