/**
 * Measures uh-topnav height for fixed-menu content offset (--tgipass-uh-topnav-height).
 */
(function (global) {
  'use strict';

  function shouldMeasureTopBar() {
    var layout = document.documentElement.getAttribute('data-tgipass-menu-layout');
    if (layout === 'vertical' && global.matchMedia('(min-width: 992px)').matches) {
      return false;
    }
    return true;
  }

  function syncTopnavHeightVar() {
    var root = document.documentElement;
    if (!shouldMeasureTopBar()) {
      root.style.removeProperty('--tgipass-uh-topnav-height');
      return;
    }
    var nav = document.querySelector('header.uh-topnav, .uh-topnav');
    if (!nav) return;
    var height = Math.ceil(nav.getBoundingClientRect().height);
    if (height > 0) {
      root.style.setProperty('--tgipass-uh-topnav-height', height + 'px');
    }
  }

  function scheduleSync() {
    syncTopnavHeightVar();
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(syncTopnavHeightVar);
    }
  }

  window.addEventListener('resize', scheduleSync);
  window.addEventListener('tgipass-portal-header-mounted', scheduleSync);
  window.addEventListener('tgipass-theme-applied', scheduleSync);
  window.addEventListener('tgipass-form-layout-ready', scheduleSync);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleSync);
  } else {
    scheduleSync();
  }

  global.TGiPassFixedTopnav = { sync: syncTopnavHeightVar };
})(window);