/**
 * .uh-topnav: hamburger (≤991px) + vertical layout click submenus.
 */
(function () {
  'use strict';

  var MOBILE_QUERY = '(max-width: 991.98px)';

  function isMobileNav() {
    return window.matchMedia(MOBILE_QUERY).matches;
  }

  function isVerticalLayout() {
    var layout = document.documentElement.getAttribute('data-tgipass-menu-layout');
    if (layout === 'vertical') return true;
    return document.body && document.body.getAttribute('data-tgipass-menu-layout') === 'vertical';
  }

  function shouldUseClickSubmenus() {
    return isMobileNav() || isVerticalLayout();
  }

  function closeSubmenusInNav(nav) {
    if (!nav) return;
    nav.querySelectorAll('.uh-dropdown.uh-submenu-open').forEach(function (li) {
      li.classList.remove('uh-submenu-open');
      var t = li.firstElementChild;
      if (t && t.tagName === 'A') t.setAttribute('aria-expanded', 'false');
    });
  }

  function closeNav(nav) {
    if (!nav) return;
    nav.classList.remove('uh-menu-open');
    var toggle = nav.querySelector('.uh-menu-toggle');
    if (toggle) {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation menu');
      toggle.classList.remove('is-active');
    }
    closeSubmenusInNav(nav);
  }

  function closeAllMobileNavs() {
    document.querySelectorAll('header.uh-topnav.uh-menu-open, .uh-topnav.uh-menu-open').forEach(closeNav);
  }

  function closeAllSubmenus() {
    document.querySelectorAll('header.uh-topnav, .uh-topnav').forEach(closeSubmenusInNav);
  }

  function closeSiblingSubmenus(nav, currentLi) {
    if (!nav || !currentLi) return;
    nav.querySelectorAll('.uh-dropdown.uh-submenu-open').forEach(function (li) {
      if (li !== currentLi) {
        li.classList.remove('uh-submenu-open');
        var t = li.firstElementChild;
        if (t && t.tagName === 'A') t.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function bindDropdownToggles(nav) {
    if (!nav) return;

    nav.querySelectorAll('.uh-dropdown > a').forEach(function (trigger) {
      if (trigger.getAttribute('data-uh-dropdown-bound') === '1') return;
      trigger.setAttribute('data-uh-dropdown-bound', '1');
      if (!trigger.hasAttribute('aria-haspopup')) trigger.setAttribute('aria-haspopup', 'true');
      if (!trigger.hasAttribute('aria-expanded')) trigger.setAttribute('aria-expanded', 'false');

      trigger.addEventListener('click', function (e) {
        if (!shouldUseClickSubmenus()) return;
        var li = trigger.parentElement;
        if (!li || !li.classList.contains('uh-dropdown')) return;
        if (!li.querySelector('.uh-submenu')) return;

        e.preventDefault();
        e.stopPropagation();

        var willOpen = !li.classList.contains('uh-submenu-open');
        if (willOpen) closeSiblingSubmenus(nav, li);
        li.classList.toggle('uh-submenu-open', willOpen);
        trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        if (willOpen) {
          var sub = li.querySelector('.uh-submenu');
          if (sub) {
            sub.setAttribute('aria-hidden', 'false');
          }
        } else {
          var subClosed = li.querySelector('.uh-submenu');
          if (subClosed) subClosed.setAttribute('aria-hidden', 'true');
        }
      });
    });

    nav.querySelectorAll('.uh-submenu a[href]').forEach(function (link) {
      if (link.getAttribute('data-uh-submenu-link-bound') === '1') return;
      link.setAttribute('data-uh-submenu-link-bound', '1');
      link.addEventListener('click', function (e) {
        e.stopPropagation();
      });
    });
  }

  function setupNav(nav) {
    if (!nav) return;

    var toggle = nav.querySelector('.uh-menu-toggle');
    if (!toggle) {
      toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'uh-menu-toggle';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', 'uh-primary-menu');
      toggle.setAttribute('aria-label', 'Open navigation menu');
      toggle.innerHTML =
        '<span class="uh-menu-toggle-icon" aria-hidden="true">' +
        '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
        '<line x1="4" y1="7" x2="20" y2="7"></line>' +
        '<line x1="4" y1="12" x2="20" y2="12"></line>' +
        '<line x1="4" y1="17" x2="20" y2="17"></line>' +
        '</svg></span>';
      nav.insertBefore(toggle, nav.firstChild);

      toggle.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (!isMobileNav()) return;
        var open = !nav.classList.contains('uh-menu-open');
        closeAllMobileNavs();
        if (open) {
          nav.classList.add('uh-menu-open');
          toggle.setAttribute('aria-expanded', 'true');
          toggle.setAttribute('aria-label', 'Close navigation menu');
          toggle.classList.add('is-active');
        }
      });
    }

    var menu = nav.querySelector('.uh-menu');
    if (menu && !menu.id) menu.id = 'uh-primary-menu';

    bindDropdownToggles(nav);
  }

  function initUhMobileMenu() {
    document.querySelectorAll('header.uh-topnav, .uh-topnav').forEach(setupNav);

    if (window.__uhMenuGlobalBound) return;
    window.__uhMenuGlobalBound = true;

    document.addEventListener('click', function (e) {
      if (e.target.closest('.uh-submenu a[href]')) return;

      document.querySelectorAll('header.uh-topnav, .uh-topnav').forEach(function (nav) {
        if (isMobileNav() && nav.classList.contains('uh-menu-open') && !nav.contains(e.target)) {
          closeNav(nav);
          return;
        }
        if (isVerticalLayout() && !isMobileNav() && !nav.contains(e.target)) {
          closeSubmenusInNav(nav);
        }
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      closeAllMobileNavs();
      closeAllSubmenus();
    });

    window.addEventListener('resize', function () {
      document.querySelectorAll('header.uh-topnav, .uh-topnav').forEach(setupNav);
      if (!isMobileNav()) closeAllMobileNavs();
      if (!shouldUseClickSubmenus()) closeAllSubmenus();
    });

    window.addEventListener('tgipass-theme-applied', function () {
      document.querySelectorAll('header.uh-topnav, .uh-topnav').forEach(setupNav);
    });

    window.addEventListener('tgipass-dashboard-settings-changed', function () {
      document.querySelectorAll('header.uh-topnav, .uh-topnav').forEach(bindDropdownToggles);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUhMobileMenu);
  } else {
    initUhMobileMenu();
  }

  window.initUhMobileMenu = initUhMobileMenu;
})();