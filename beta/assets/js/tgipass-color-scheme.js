/**
 * Global light / dark color scheme for TGiPASS (Bootstrap data-bs-theme + surface tokens).
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'tgipass-color-scheme-v1';
  var DEFAULT_SCHEME = 'light';

  function normalizeScheme(value) {
    return value === 'dark' ? 'dark' : 'light';
  }

  function loadScheme() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw === 'dark' || raw === 'light') return raw;
      var shell = localStorage.getItem('tgipass-shell-preferences-v1');
      if (shell) {
        var p = JSON.parse(shell);
        if (p && (p.colorScheme === 'dark' || p.colorScheme === 'light')) {
          return p.colorScheme;
        }
      }
      var cookie = document.cookie.match(/(?:^|;\s*)theme=([^;]*)/);
      if (cookie && (cookie[1] === 'dark' || cookie[1] === 'light')) {
        return cookie[1];
      }
    } catch (e) { /* ignore */ }
    return DEFAULT_SCHEME;
  }

  function saveScheme(scheme) {
    scheme = normalizeScheme(scheme);
    try {
      localStorage.setItem(STORAGE_KEY, scheme);
    } catch (eLs) { /* ignore */ }
    try {
      document.cookie = 'theme=' + scheme + '; path=/; max-age=31536000';
    } catch (eCk) { /* ignore */ }
    try {
      var shellRaw = localStorage.getItem('tgipass-shell-preferences-v1');
      if (shellRaw) {
        var prefs = JSON.parse(shellRaw);
        if (prefs && typeof prefs === 'object') {
          prefs.colorScheme = scheme;
          localStorage.setItem('tgipass-shell-preferences-v1', JSON.stringify(prefs));
        }
      }
    } catch (eSh) { /* ignore */ }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('tgipass-color-scheme-changed', { detail: { scheme: scheme } }));
    }
    return scheme;
  }

  function applySchemeToDocument(scheme) {
    scheme = normalizeScheme(scheme);
    var root = document.documentElement;
    root.setAttribute('data-bs-theme', scheme);
    root.setAttribute('data-tgipass-color-scheme', scheme);
    return scheme;
  }

  function darkenSurfaces(surfaces) {
    if (!surfaces) return null;
    return {
      bodyBg: '#0f1419',
      cardBg: '#1c2128',
      cardBorder: '#30363d',
      text: '#e6edf3',
      muted: '#8b949e',
      link: surfaces.link || '#58a6ff',
      headerBg: '#161b22',
      tableStripe: '#21262d',
      icon: '#c9d1d9'
    };
  }

  function resolveSurfaces(surfaces, scheme, presetId) {
    surfaces = surfaces || {};
    if (normalizeScheme(scheme) === 'light') {
      return surfaces;
    }
    if (presetId === 'galaxy') {
      return surfaces;
    }
    return darkenSurfaces(surfaces);
  }

  function getScheme() {
    return normalizeScheme(loadScheme());
  }

  function setColorScheme(scheme) {
    scheme = saveScheme(scheme);
    applySchemeToDocument(scheme);
    if (global.TGiPassTheme && typeof TGiPassTheme.applyThemeForCurrentPage === 'function') {
      TGiPassTheme.applyThemeForCurrentPage();
    }
    return scheme;
  }

  function applyStoredScheme() {
    return applySchemeToDocument(loadScheme());
  }

  applyStoredScheme();
  if (global.TGiPassTheme && typeof TGiPassTheme.applyThemeForCurrentPage === 'function') {
    TGiPassTheme.applyThemeForCurrentPage();
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', function (e) {
      if (e.key === STORAGE_KEY) {
        applySchemeToDocument(loadScheme());
        if (global.TGiPassTheme) TGiPassTheme.applyThemeForCurrentPage();
      }
    });
  }

  global.TGiPassColorScheme = {
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_SCHEME: DEFAULT_SCHEME,
    getScheme: getScheme,
    setColorScheme: setColorScheme,
    applyStoredScheme: applyStoredScheme,
    resolveSurfaces: resolveSurfaces,
    normalizeScheme: normalizeScheme
  };
})(window);