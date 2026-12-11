/**
 * Injects Index Dashboard app-header + uh-topnav on tool pages (shared partials).
 */
(function (global) {
  'use strict';

  var HEADER_PARTIAL = 'assets/partials/portal-app-header.html';
  var TOPNAV_PARTIAL = 'assets/partials/dashboard-uh-topnav.html';

  function fetchText(url) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error('partial');
      return res.text();
    });
  }

  function replaceMount(mountId, html) {
    var mount = document.getElementById(mountId);
    if (!mount) return;
    mount.outerHTML = html.trim();
  }

  function getNavActiveKey() {
    var body = document.body;
    if (!body) return '';
    if (body.getAttribute('data-tgipass-nav-active')) {
      return body.getAttribute('data-tgipass-nav-active');
    }
    if (body.classList.contains('dynamicui-page')) return 'dynamicui';
    if (body.classList.contains('dynamic-page-builder-page')) return 'page-builder';
    if (body.classList.contains('tgipass-dynamic-runtime-page')) return 'built-page';
    return '';
  }

  function applyActiveNav() {
    var key = getNavActiveKey();
    document.querySelectorAll('.uh-topnav .uh-menu a.active').forEach(function (a) {
      a.classList.remove('active');
    });
    if (key === 'dynamicui') {
      var du = document.querySelector('.uh-topnav .uh-menu a[href*="dynamicui.html"]');
      if (du) du.classList.add('active');
    } else if (key === 'page-builder') {
      var pb = document.querySelector('.uh-topnav .uh-menu a[href*="dynamic-page-builder.html"]');
      if (pb) pb.classList.add('active');
    } else if (key === 'dashboard') {
      var dash = document.querySelector('.uh-topnav .uh-menu > li:first-child > a');
      if (dash) dash.classList.add('active');
    }
  }

  function afterShellMounted() {
    applyActiveNav();

    if (global.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
    if (typeof global.initUhVerticalSidebar === 'function') {
      global.initUhVerticalSidebar();
    }
    if (typeof global.initUhMobileMenu === 'function') {
      global.initUhMobileMenu();
    }
    if (global.TGiPassDynamicNav && TGiPassDynamicNav.init) {
      TGiPassDynamicNav.init();
    }
    if (global.TGiPassFixedTopnav && TGiPassFixedTopnav.sync) {
      TGiPassFixedTopnav.sync();
    }
    window.dispatchEvent(new CustomEvent('tgipass-portal-header-mounted'));
    window.dispatchEvent(new CustomEvent('tgipass-theme-applied'));
  }

  function mountDashboardShell(done) {
    var headerMount = document.getElementById('tgipass-portal-header-mount');
    var topnavMount = document.getElementById('tgipass-dashboard-topnav-mount');
    if (!headerMount && !topnavMount) {
      if (typeof done === 'function') done();
      return;
    }

    var proto = (global.location && global.location.protocol) || '';
    if (proto === 'file:' || proto === 'blob:') {
      if (typeof done === 'function') done();
      console.warn('TGiPASS: load this site over HTTP(S) to inject the dashboard header and navigation.');
      return;
    }

    var headerP = headerMount ? fetchText(HEADER_PARTIAL) : Promise.resolve('');
    var topnavP = topnavMount ? fetchText(TOPNAV_PARTIAL) : Promise.resolve('');

    Promise.all([headerP, topnavP])
      .then(function (parts) {
        if (headerMount && parts[0]) replaceMount('tgipass-portal-header-mount', parts[0]);
        if (topnavMount && parts[1]) replaceMount('tgipass-dashboard-topnav-mount', parts[1]);
        if (typeof done === 'function') done();
      })
      .catch(function () {
        if (typeof done === 'function') done();
      });
  }

  function init() {
    var needsInject =
      document.getElementById('tgipass-portal-header-mount') ||
      document.getElementById('tgipass-dashboard-topnav-mount');
    if (needsInject) {
      mountDashboardShell(afterShellMounted);
    } else {
      afterShellMounted();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.TGiPassPortalShell = {
    mountHeader: mountDashboardShell,
    mountDashboardShell: mountDashboardShell,
    applyActiveNav: applyActiveNav
  };
})(window);