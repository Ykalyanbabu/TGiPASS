/**
 * Configuration store for dynamically built application pages.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'tgipass-built-pages-v1';

  function uid() {
    return 'pg_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
  }

  function slugify(text) {
    return String(text || 'page')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'page';
  }

  function loadRaw() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return { version: 1, pages: [] };
  }

  function saveRaw(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('tgipass-built-pages-changed'));
    }
  }

  function listAll() {
    return loadRaw().pages.slice().sort(function (a, b) {
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
  }

  function listPublished() {
    return listAll().filter(function (p) { return p.status === 'published'; });
  }

  function getById(id) {
    var pages = loadRaw().pages;
    for (var i = 0; i < pages.length; i++) {
      if (pages[i].id === id) return pages[i];
    }
    return null;
  }

  function getBySlug(slug) {
    var pages = loadRaw().pages;
    for (var i = 0; i < pages.length; i++) {
      if (pages[i].slug === slug) return pages[i];
    }
    return null;
  }

  function uniqueSlug(base, ignoreId) {
    var slug = slugify(base);
    var pages = loadRaw().pages;
    var n = slug;
    var c = 1;
    while (true) {
      var clash = false;
      for (var i = 0; i < pages.length; i++) {
        if (pages[i].slug === n && pages[i].id !== ignoreId) {
          clash = true;
          break;
        }
      }
      if (!clash) return n;
      c += 1;
      n = slug + '-' + c;
    }
  }

  function defaultPage(moduleId) {
    var now = Date.now();
    return {
      id: uid(),
      slug: '',
      pageName: '',
      moduleId: moduleId || 'policy-application',
      title: 'New Application Page',
      category: '',
      columns: 3,
      status: 'draft',
      addToMenuBar: false,
      fields: [],
      createdAt: now,
      updatedAt: now
    };
  }

  function upsert(page) {
    var data = loadRaw();
    page.updatedAt = Date.now();
    if (!page.id) page.id = uid();
    if (!page.pageName) page.pageName = page.title || 'page';
    if (!page.category) page.category = '';
    page.addToMenuBar = !!page.addToMenuBar;
    if (!page.slug) page.slug = uniqueSlug(page.pageName || page.title, page.id);
    else page.slug = uniqueSlug(page.slug, page.id);
    if (!page.createdAt) page.createdAt = page.updatedAt;

    var found = false;
    for (var i = 0; i < data.pages.length; i++) {
      if (data.pages[i].id === page.id) {
        data.pages[i] = page;
        found = true;
        break;
      }
    }
    if (!found) data.pages.push(page);
    saveRaw(data);
    if (global.TGiPassModules && TGiPassModules.syncBuiltPages) {
      TGiPassModules.syncBuiltPages();
    }
    if (global.TGiPassBuiltPagesApi && TGiPassBuiltPagesApi.pushToServer) {
      TGiPassBuiltPagesApi.pushToServer(data);
    }
    return page;
  }

  function removeById(id) {
    var data = loadRaw();
    data.pages = data.pages.filter(function (p) { return p.id !== id; });
    saveRaw(data);
    if (global.TGiPassModules && TGiPassModules.syncBuiltPages) {
      TGiPassModules.syncBuiltPages();
    }
  }

  function newId() {
    return uid();
  }

  function pageHref(page) {
    return 'dynamic-page.html?slug=' + encodeURIComponent(page.slug);
  }

  global.TGiPassBuiltPagesStore = {
    STORAGE_KEY: STORAGE_KEY,
    newId: newId,
    defaultPage: defaultPage,
    listAll: listAll,
    listPublished: listPublished,
    getById: getById,
    getBySlug: getBySlug,
    upsert: upsert,
    removeById: removeById,
    uniqueSlug: uniqueSlug,
    slugify: slugify,
    pageHref: pageHref
  };
})(window);