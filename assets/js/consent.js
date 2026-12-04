/* ============================================================================
   Alimentação Saudável 360 — Consent Management (LGPD / Guia ANPD de Cookies)
   - Bloqueia GA4 (G-XVL513GNQH) e Microsoft Clarity (z8p5b4xv94) ate aceite
     explicito (opt-in real, sem consentimento tacito por scroll ou timeout).
   - Paridade visual entre Aceitar, Rejeitar e Gerenciar preferencias.
   - Suporte a revogacao imediata a qualquer momento pelo rodape.
   ============================================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'as360_cookie_consent_v1';
  var GA4_ID = 'G-XVL513GNQH';
  var CLARITY_ID = 'z8p5b4xv94';

  var ga4Loaded = false;
  var clarityLoaded = false;

  function readConsent() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null) return null;
      return {
        necessary: true,
        analytics: Boolean(parsed.analytics),
        clarity: Boolean(parsed.clarity),
        timestamp: parsed.timestamp || null
      };
    } catch (_err) {
      return null;
    }
  }

  function writeConsent(prefs) {
    var record = {
      necessary: true,
      analytics: Boolean(prefs.analytics),
      clarity: Boolean(prefs.clarity),
      timestamp: new Date().toISOString()
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch (_err) {
      // Storage indisponivel: mantem estado apenas em memoria na sessao atual.
    }
    return record;
  }

  function expireCookie(name) {
    var host = window.location.hostname;
    var parts = host.split('.');
    var domains = [''];
    if (parts.length >= 2) {
      domains.push(host);
      domains.push('.' + host);
      domains.push('.' + parts.slice(-2).join('.'));
      if (parts.length >= 3) {
        domains.push('.' + parts.slice(-3).join('.'));
      }
    }
    domains.forEach(function (domain) {
      var domainAttr = domain ? '; domain=' + domain : '';
      document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + domainAttr + '; SameSite=Lax';
    });
  }

  function clearNonEssentialCookies() {
    var all = document.cookie ? document.cookie.split(';') : [];
    all.forEach(function (entry) {
      var eq = entry.indexOf('=');
      var name = (eq > -1 ? entry.slice(0, eq) : entry).trim();
      if (/^(_ga|_gid|_gat|_clck|_clsk|CLID|ANONCHK|MR|MUID|SM)/.test(name)) {
        expireCookie(name);
      }
    });
  }

  function loadGA4() {
    window['ga-disable-' + GA4_ID] = false;
    if (ga4Loaded) return;
    ga4Loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID, {
      anonymize_ip: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });

    var script = document.createElement('script');
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
    script.async = true;
    document.head.appendChild(script);
  }

  function disableGA4() {
    window['ga-disable-' + GA4_ID] = true;
    clearNonEssentialCookies();
  }

  function loadClarity() {
    if (clarityLoaded) {
      if (typeof window.clarity === 'function') {
        try {
          window.clarity('consent', true);
        } catch (_err) {
          // Ignora erro caso Clarity ainda nao tenha inicializado.
        }
      }
      return;
    }
    clarityLoaded = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () {
        (c[a].q = c[a].q || []).push(arguments);
      };
      t = l.createElement(r);
      t.async = 1;
      t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0];
      if (y && y.parentNode) {
        y.parentNode.insertBefore(t, y);
      } else {
        l.head.appendChild(t);
      }
    })(window, document, 'clarity', 'script', CLARITY_ID);
  }

  function disableClarity() {
    if (typeof window.clarity === 'function') {
      try {
        window.clarity('consent', false);
      } catch (_err) {
        // Ignora erro caso Clarity ainda nao tenha inicializado.
      }
    }
    clearNonEssentialCookies();
  }

  function applyConsent(prefs) {
    if (prefs.analytics) {
      loadGA4();
    } else {
      disableGA4();
    }

    if (prefs.clarity) {
      loadClarity();
    } else {
      disableClarity();
    }

    syncModalInputs(prefs);
  }

  function syncModalInputs(prefs) {
    var gaInput = document.getElementById('consent-analytics');
    var clInput = document.getElementById('consent-clarity');
    var statusEl = document.getElementById('consent-status-note');
    if (gaInput) gaInput.checked = Boolean(prefs && prefs.analytics);
    if (clInput) clInput.checked = Boolean(prefs && prefs.clarity);
    if (statusEl) {
      if (!prefs) {
        statusEl.textContent = 'Estado atual: rastreadores não essenciais bloqueados (aguardando sua escolha).';
      } else {
        statusEl.textContent =
          'Preferência salva — Google Analytics 4: ' +
          (prefs.analytics ? 'Ativado' : 'Desativado') +
          ' | Microsoft Clarity: ' +
          (prefs.clarity ? 'Ativado' : 'Desativado') +
          '.';
      }
    }
  }

  function hideBanner() {
    var banner = document.getElementById('cookie-consent-banner');
    if (banner) banner.hidden = true;
  }

  function showBanner() {
    var banner = document.getElementById('cookie-consent-banner');
    if (banner) banner.hidden = false;
  }

  function openPreferences(triggerEl) {
    var current = readConsent();
    syncModalInputs(current);
    if (window.AS360UI) {
      window.AS360UI.openModal('cookie-preferences-modal', triggerEl);
    } else {
      var modal = document.getElementById('cookie-preferences-modal');
      if (modal) modal.hidden = false;
    }
  }

  function closePreferences() {
    var modal = document.getElementById('cookie-preferences-modal');
    if (window.AS360UI && modal) {
      window.AS360UI.closeModal(modal);
    } else if (modal) {
      modal.hidden = true;
    }
  }

  function acceptAll() {
    var saved = writeConsent({ analytics: true, clarity: true });
    applyConsent(saved);
    hideBanner();
    closePreferences();
  }

  function rejectAll() {
    var saved = writeConsent({ analytics: false, clarity: false });
    applyConsent(saved);
    hideBanner();
    closePreferences();
  }

  function savePreferences() {
    var gaInput = document.getElementById('consent-analytics');
    var clInput = document.getElementById('consent-clarity');
    var saved = writeConsent({
      analytics: Boolean(gaInput && gaInput.checked),
      clarity: Boolean(clInput && clInput.checked)
    });
    applyConsent(saved);
    hideBanner();
    closePreferences();
  }

  function trackOutboundOffer(label) {
    var current = readConsent();
    if (!current || !current.analytics) return;
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'select_offer_link', {
        event_category: 'Affiliate',
        event_label: String(label || 'kiwify_offer')
      });
    }
  }

  function initConsent() {
    var existing = readConsent();
    if (existing) {
      applyConsent(existing);
      hideBanner();
    } else {
      disableGA4();
      disableClarity();
      syncModalInputs(null);
      showBanner();
    }

    document.addEventListener('click', function (event) {
      var actionEl = event.target.closest('[data-consent-action]');
      if (!actionEl) return;
      var action = actionEl.getAttribute('data-consent-action');
      if (action === 'accept-all') acceptAll();
      if (action === 'reject-all') rejectAll();
      if (action === 'open-preferences') openPreferences(actionEl);
      if (action === 'save-preferences') savePreferences();
    });
  }

  window.AS360Consent = {
    getConsent: readConsent,
    acceptAll: acceptAll,
    rejectAll: rejectAll,
    savePreferences: savePreferences,
    openPreferences: openPreferences,
    trackOutboundOffer: trackOutboundOffer
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initConsent);
  } else {
    initConsent();
  }
})();
