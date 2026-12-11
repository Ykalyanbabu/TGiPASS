/**
 * Runtime loader for published dynamic pages (dynamic-page.html?slug=...).
 */
(function (global) {
  'use strict';

  function getSlug() {
    try {
      return new URLSearchParams(window.location.search).get('slug') || '';
    } catch (e) {
      return '';
    }
  }

  function mountPage(page) {
    var titleEl = document.getElementById('tgipass-dynamic-page-title');
    var mount = document.getElementById('tgipass-dynamic-page-mount');
    if (!mount || !global.TGiPassDynamicPageRender) return;

    document.title = (page.title || 'Dynamic Page') + ' — TGiPASS';
    if (titleEl) titleEl.textContent = page.title;
    if (document.body) {
      document.body.setAttribute('data-tgipass-built-page', page.slug);
      document.body.setAttribute('data-tgipass-built-module', page.moduleId);
    }

    mount.innerHTML = TGiPassDynamicPageRender.renderPage(page);
    if (global.TGiPassFormLayout && TGiPassFormLayout.refreshFormLayoutScope) {
      TGiPassFormLayout.refreshFormLayoutScope();
    }
    if (global.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  function init() {
    var slug = getSlug();
    if (!slug || !global.TGiPassBuiltPagesStore) return;
    var page = TGiPassBuiltPagesStore.getBySlug(slug);
    if (!page) {
      var mount = document.getElementById('tgipass-dynamic-page-mount');
      if (mount) {
        mount.innerHTML = '<div class="alert alert-warning">Page not found. Open <a href="dynamic-page-builder.html">Dynamic Page Builder</a> to create it.</div>';
      }
      return;
    }
    mountPage(page);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.TGiPassDynamicPageRuntime = { init: init, getSlug: getSlug };
})(window);