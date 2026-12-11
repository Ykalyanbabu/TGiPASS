/**
 * Vertical sidebar: expand / mini (icon-only), persisted globally.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'tgipass-vertical-sidebar-collapsed';
  var DESKTOP_QUERY = '(min-width: 992px)';
  var WIDTH_EXPANDED = '220px';
  var WIDTH_MINI = '72px';

  function isVerticalLayout() {
    var l = document.documentElement.getAttribute('data-tgipass-menu-layout');
    return l === 'vertical' || (document.body && document.body.getAttribute('data-tgipass-menu-layout') === 'vertical');
  }

  function isDesktop() {
    return window.matchMedia(DESKTOP_QUERY).matches;
  }

  function shouldUseMiniChrome() {
    return isVerticalLayout() && isDesktop();
  }

  function loadCollapsed() {
    try {
      return localStorage.getItem(STORAGE_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function saveCollapsed(collapsed) {
    try {
      localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0');
    } catch (e) { /* ignore */ }
  }

  function applyCollapsedState(collapsed) {
    var root = document.documentElement;
    if (!shouldUseMiniChrome()) {
      root.removeAttribute('data-tgipass-sidebar-mini');
      root.style.setProperty('--tgipass-vertical-menu-width', WIDTH_EXPANDED);
      return;
    }
    if (collapsed) {
      root.setAttribute('data-tgipass-sidebar-mini', 'true');
      root.style.setProperty('--tgipass-vertical-menu-width', WIDTH_MINI);
    } else {
      root.removeAttribute('data-tgipass-sidebar-mini');
      root.style.setProperty('--tgipass-vertical-menu-width', WIDTH_EXPANDED);
    }
    document.querySelectorAll('.uh-sidebar-collapse-toggle').forEach(function (btn) {
      var expanded = !collapsed;
      var tip = expanded ? 'Collapse sidebar' : 'Expand sidebar';
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      btn.setAttribute('aria-label', tip);
      btn.setAttribute('title', tip);
      btn.classList.toggle('is-collapsed', collapsed);
    });
  }

  function markChevronIcons(nav) {
    nav.querySelectorAll('.uh-dropdown > a').forEach(function (a) {
      var icons = a.querySelectorAll('svg, i');
      if (icons.length > 1) icons[icons.length - 1].classList.add('uh-menu-chevron');
    });
  }

  function wrapMenuLabels(nav) {
    nav.querySelectorAll('.uh-menu a').forEach(function (a) {
      if (a.getAttribute('data-uh-label-init') === '1') return;
      var textParts = [];
      Array.prototype.slice.call(a.childNodes).forEach(function (n) {
        if (n.nodeType === 3 && n.textContent && n.textContent.trim()) {
          textParts.push(n.textContent.trim());
        }
      });
      if (textParts.length) {
        var span = document.createElement('span');
        span.className = 'uh-menu-label';
        span.textContent = textParts.join(' ').replace(/\s+/g, ' ');
        Array.prototype.slice.call(a.childNodes).forEach(function (n) {
          if (n.nodeType === 3) a.removeChild(n);
        });
        var firstIcon = a.querySelector('svg, i');
        if (firstIcon && firstIcon.nextSibling) {
          a.insertBefore(span, firstIcon.nextSibling);
        } else if (firstIcon) {
          a.appendChild(span);
        } else {
          a.appendChild(span);
        }
      }
      var labelSpan = a.querySelector('.uh-menu-label');
      if (labelSpan && !a.getAttribute('title')) {
        a.setAttribute('title', labelSpan.textContent);
      }
      a.setAttribute('data-uh-label-init', '1');
    });
    markChevronIcons(nav);
  }

  function removeNavSidebarToggles() {
    document.querySelectorAll('.uh-topnav .uh-sidebar-collapse-toggle, .uh-menu .uh-sidebar-collapse-toggle').forEach(function (el) {
      if (el.parentElement) el.parentElement.removeChild(el);
    });
    document.querySelectorAll('.uh-menu-item-with-collapse').forEach(function (li) {
      li.classList.remove('uh-menu-item-with-collapse');
    });
  }

  function createCollapseButton() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'uh-sidebar-collapse-toggle';
    btn.innerHTML =
      '<span class="uh-sidebar-collapse-toggle__icon" aria-hidden="true">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
      '<path d="M15 18l-6-6 6-6"/>' +
      '</svg></span>';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var next = !document.documentElement.hasAttribute('data-tgipass-sidebar-mini');
      saveCollapsed(next);
      applyCollapsedState(next);
    });
    return btn;
  }

  function placeToggleBesideLogo(header, btn) {
    var start = header.querySelector('.app-header-start');
    if (!start) return false;

    var brand = start.querySelector('.app-header-brand');
    var brandLogo = brand ? brand.querySelector('.navbar-brand-logo') : null;
    var formLogo = start.querySelector('form .navbar-brand-logo');
    var anchor = isVerticalLayout() && isDesktop() && brandLogo ? brandLogo : (brandLogo || formLogo);
    if (!anchor) return false;

    var host = anchor.parentElement;
    if (!host) return false;

    header.querySelectorAll('.app-header-logo-cluster').forEach(function (el) {
      if (el !== host) el.classList.remove('app-header-logo-cluster');
    });
    host.classList.add('app-header-logo-cluster');
    if (brand) brand.classList.add('app-header-brand--with-sidebar-toggle');

    if (host.contains(btn) && anchor.nextElementSibling === btn) return true;

    if (btn.parentElement && btn.parentElement !== host) {
      btn.parentElement.removeChild(btn);
    }

    if (anchor.nextSibling) {
      host.insertBefore(btn, anchor.nextSibling);
    } else {
      host.appendChild(btn);
    }
    return true;
  }

  function injectHeaderCollapseToggle() {
    removeNavSidebarToggles();

    var header = document.querySelector('header.app-header');
    if (!header) return;

    var btn = header.querySelector('.uh-sidebar-collapse-toggle');

    if (!shouldUseMiniChrome()) {
      if (btn && btn.parentElement) btn.parentElement.removeChild(btn);
      header.querySelectorAll('.app-header-logo-cluster').forEach(function (el) {
        el.classList.remove('app-header-logo-cluster');
      });
      header.querySelectorAll('.app-header-brand--with-sidebar-toggle').forEach(function (el) {
        el.classList.remove('app-header-brand--with-sidebar-toggle');
      });
      return;
    }

    if (!btn) btn = createCollapseButton();

    if (!placeToggleBesideLogo(header, btn) && !header.contains(btn)) {
      var brand = header.querySelector('.app-header-brand');
      if (brand) {
        brand.classList.add('app-header-brand--with-sidebar-toggle', 'app-header-logo-cluster');
        brand.appendChild(btn);
      }
    }

    applyCollapsedState(loadCollapsed());
  }

  function setupNav(nav) {
    if (!nav) return;
    wrapMenuLabels(nav);
  }

  function initUhVerticalSidebar() {
    applyCollapsedState(loadCollapsed() && shouldUseMiniChrome());
    document.querySelectorAll('header.uh-topnav, .uh-topnav').forEach(setupNav);
    injectHeaderCollapseToggle();
  }

  function onResize() {
    applyCollapsedState(loadCollapsed() && shouldUseMiniChrome());
    if (!shouldUseMiniChrome()) {
      document.querySelectorAll('.uh-sidebar-collapse-toggle').forEach(function (el) {
        el.style.display = 'none';
      });
      injectHeaderCollapseToggle();
    } else {
      document.querySelectorAll('.uh-sidebar-collapse-toggle').forEach(function (el) {
        el.style.display = '';
      });
      injectHeaderCollapseToggle();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUhVerticalSidebar);
  } else {
    initUhVerticalSidebar();
  }

  window.addEventListener('resize', onResize);
  window.addEventListener('tgipass-theme-applied', initUhVerticalSidebar);
  window.addEventListener('tgipass-dashboard-settings-changed', initUhVerticalSidebar);

  window.initUhVerticalSidebar = initUhVerticalSidebar;
  window.TGiPassVerticalSidebar = {
    applyCollapsedState: applyCollapsedState,
    loadCollapsed: loadCollapsed,
    toggle: function () {
      var next = !loadCollapsed();
      saveCollapsed(next);
      applyCollapsedState(next);
    }
  };

  try {
    if (localStorage.getItem(STORAGE_KEY) === '1' && document.documentElement.getAttribute('data-tgipass-menu-layout') === 'vertical') {
      document.documentElement.setAttribute('data-tgipass-sidebar-mini', 'true');
      document.documentElement.style.setProperty('--tgipass-vertical-menu-width', WIDTH_MINI);
    }
  } catch (eEarly) { /* ignore */ }
})();