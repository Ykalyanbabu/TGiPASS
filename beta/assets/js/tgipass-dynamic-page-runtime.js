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
    if (titleEl) {
      titleEl.textContent = page.title;
      titleEl.classList.add('active');
    }
    if (document.body) {
      document.body.setAttribute('data-tgipass-built-page', page.slug);
      document.body.setAttribute('data-tgipass-built-module', page.moduleId);
    }

    mount.innerHTML = TGiPassDynamicPageRender.renderPage(page);
  }

  function refreshRuntimeShell(page) {
    if (global.applyAllTGiPassLayout) {
      global.applyAllTGiPassLayout();
    } else if (global.TGiPassTheme && TGiPassTheme.applyThemeForCurrentPage) {
      TGiPassTheme.applyThemeForCurrentPage();
    }
    if (global.TGiPassFormLayout && TGiPassFormLayout.refreshFormLayoutScope) {
      TGiPassFormLayout.refreshFormLayoutScope();
    }
    if (global.TGiPassFormResponsive && TGiPassFormResponsive.runEnhancements) {
      TGiPassFormResponsive.runEnhancements();
    }
    if (global.TGiPassPortalShell && TGiPassPortalShell.applyActiveNav) {
      TGiPassPortalShell.applyActiveNav();
    }
  }

  function applyActiveBuiltPageNav(page) {
    if (!page || !page.slug) return;
    document.querySelectorAll('.uh-topnav .uh-menu a.active').forEach(function (a) {
      a.classList.remove('active');
    });
    var hrefNeedle = 'slug=' + encodeURIComponent(page.slug);
    var links = document.querySelectorAll('.uh-menu a[href*="' + page.slug + '"]');
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute('href').indexOf(hrefNeedle) >= 0) {
        links[i].classList.add('active');
        break;
      }
    }
  }

  function initRuntimeChrome(page) {
    if (typeof global.initUhVerticalSidebar === 'function') {
      global.initUhVerticalSidebar();
    }
    if (typeof global.initUhMobileMenu === 'function') {
      global.initUhMobileMenu();
    }
    if (global.TGiPassDynamicNav) {
      if (TGiPassDynamicNav.injectDynamicNavLinks) TGiPassDynamicNav.injectDynamicNavLinks();
      else if (TGiPassDynamicNav.init) TGiPassDynamicNav.init();
    }
    refreshRuntimeShell(page);
    applyActiveBuiltPageNav(page);
    window.dispatchEvent(new CustomEvent('tgipass-form-layout-ready'));
    if (global.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  function init() {
    var loadedPage = resolveLoadedPage();
    if (!loadedPage) {
      var mount = document.getElementById('tgipass-dynamic-page-mount');
      if (mount) {
        mount.innerHTML = '<div class="alert alert-warning">Page not found. Open <a href="dynamic-page-builder.html">Page Builder</a> to create it.</div>';
      }
      initRuntimeChrome(null);
      return;
    }
    mountPage(loadedPage);
    initRuntimeChrome(loadedPage);
  }

  function resolveLoadedPage() {
    try {
      var params = new URLSearchParams(window.location.search);
      if (params.get('preview') === '1') {
        var raw = sessionStorage.getItem('tgipass-dpb-preview');
        if (raw) return JSON.parse(raw);
      }
    } catch (eRes) { /* ignore */ }
    var slug = getSlug();
    if (slug && global.TGiPassBuiltPagesStore) {
      return TGiPassBuiltPagesStore.getBySlug(slug);
    }
    return null;
  }

  window.addEventListener('tgipass-portal-header-mounted', function () {
    initRuntimeChrome(resolveLoadedPage());
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.TGiPassDynamicPageRuntime = { init: init, getSlug: getSlug };
})(window);