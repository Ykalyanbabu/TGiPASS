/**
 * Optional server persistence for built pages (falls back to localStorage).
 * Configure: window.TGiPassBuiltPagesApiBase = '/api/built-pages';
 */
(function (global) {
  'use strict';

  function apiBase() {
    if (global.TGiPassBuiltPagesApiBase) return String(global.TGiPassBuiltPagesApiBase).replace(/\/$/, '');
    return '';
  }

  function useRemote() {
    return !!apiBase();
  }

  function fetchJson(url, options) {
    return fetch(url, options).then(function (res) {
      if (!res.ok) throw new Error('http_' + res.status);
      return res.json();
    });
  }

  function pullFromServer() {
    if (!useRemote() || !global.TGiPassBuiltPagesStore) {
      return Promise.resolve(null);
    }
    return fetchJson(apiBase())
      .then(function (data) {
        if (!data || !data.pages) return null;
        localStorage.setItem(TGiPassBuiltPagesStore.STORAGE_KEY, JSON.stringify(data));
        if (global.TGiPassModules && TGiPassModules.syncBuiltPages) TGiPassModules.syncBuiltPages();
        window.dispatchEvent(new CustomEvent('tgipass-built-pages-changed'));
        return data;
      })
      .catch(function () { return null; });
  }

  function pushToServer(payload) {
    if (!useRemote()) return Promise.resolve(null);
    return fetchJson(apiBase(), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(function () { return null; });
  }

  global.TGiPassBuiltPagesApi = {
    apiBase: apiBase,
    useRemote: useRemote,
    pullFromServer: pullFromServer,
    pushToServer: pushToServer
  };
})(window);