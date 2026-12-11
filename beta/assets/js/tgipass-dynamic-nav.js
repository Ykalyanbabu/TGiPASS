/**
 * Inject published dynamic pages into module navigation menus.
 */
(function (global) {
  'use strict';

  var MODULE_MENU_KEYWORDS = {
    dashboard: 'Dashboard',
    'plot-allotment': 'Plot Allotment',
    'pre-establishment-cfe': 'Pre-Establishment',
    'pre-operational-cfo': 'Pre-Operational',
    renewals: 'Renewals',
    bmw: 'BMW',
    'battery-legal': 'Battery',
    'tourism-excise': 'Tourism',
    'help-registration': 'Registration',
    others: 'Other',
    system: 'Dynamic',
    'policy-application': 'Policy Application'
  };

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }

  function findSubmenuForModule(moduleId) {
    if (!global.TGiPassModules) return null;
    var mod = TGiPassModules.getModuleById(moduleId);
    if (!mod) return null;

    var staticPage = null;
    mod.pages.forEach(function (p) {
      if (!p.dynamic && p.file && staticPage == null) staticPage = p.file;
    });

    if (staticPage) {
      var link = document.querySelector('.uh-submenu a[href="' + staticPage + '"], .uh-menu a[href="' + staticPage + '"]');
      if (link) {
        var sub = link.closest('.uh-submenu');
        if (sub) return sub;
      }
    }

    var keyword = MODULE_MENU_KEYWORDS[moduleId] || mod.label;
    var dropdowns = document.querySelectorAll('.uh-menu > li.uh-dropdown');
    for (var i = 0; i < dropdowns.length; i++) {
      var a = dropdowns[i].querySelector(':scope > a');
      if (a && a.textContent.indexOf(keyword) >= 0) {
        return dropdowns[i].querySelector('.uh-submenu');
      }
    }
    return null;
  }

  function ensureModuleDropdown(moduleId, moduleLabel) {
    var menu = document.querySelector('.uh-menu');
    if (!menu) return null;
    var existing = menu.querySelector('[data-tgipass-dynamic-module="' + moduleId + '"]');
    if (existing) return existing.querySelector('.uh-submenu');

    var li = document.createElement('li');
    li.className = 'uh-dropdown tgipass-dynamic-module-dropdown';
    li.setAttribute('data-tgipass-dynamic-module', moduleId);
    li.innerHTML =
      '<a href="#"><i data-lucide="file-plus"></i> ' + esc(moduleLabel) + ' <i data-lucide="chevron-down"></i></a>' +
      '<ul class="uh-submenu"></ul>';
    menu.appendChild(li);
    return li.querySelector('.uh-submenu');
  }

  function ensurePageBuilderMenuItem() {
    document.querySelectorAll('.uh-menu').forEach(function (menu) {
      if (menu.querySelector('a[href*="dynamic-page-builder.html"]')) return;
      var du = menu.querySelector('a[href*="dynamicui.html"]');
      if (!du) return;
      var anchorLi = du.closest('li');
      if (!anchorLi || !anchorLi.parentNode) return;
      var li = document.createElement('li');
      li.className = 'tgipass-dynamic-page-builder-nav';
      li.innerHTML = '<a href="dynamic-page-builder.html"><i data-lucide="layout-template"></i> Page Builder</a>';
      if (anchorLi.nextSibling) anchorLi.parentNode.insertBefore(li, anchorLi.nextSibling);
      else anchorLi.parentNode.appendChild(li);
    });
    if (global.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }

  function eachNavMenu(cb) {
    document.querySelectorAll('.uh-menu').forEach(cb);
  }

  function clearInjectedDynamicNav() {
    document.querySelectorAll('.tgipass-dynamic-nav-item').forEach(function (el) {
      el.parentNode.removeChild(el);
    });
  }

  function menuBarInsertBefore(menu) {
    var du = menu.querySelector('a[href*="dynamicui.html"]');
    if (du) {
      var liDu = du.closest('li');
      if (liDu && liDu.parentNode === menu) return liDu;
    }
    var pb = menu.querySelector('a[href*="dynamic-page-builder.html"]');
    if (pb) {
      var liPb = pb.closest('li');
      if (liPb && liPb.parentNode === menu) return liPb;
    }
    return null;
  }

  function upsertDynamicNavItem(parent, page, className) {
    var href = TGiPassBuiltPagesStore.pageHref(page);
    var existing = parent.querySelector('[data-tgipass-dynamic-page="' + page.slug + '"]');
    if (existing) {
      var link = existing.querySelector('a');
      if (link) link.innerHTML = '<i data-lucide="file-text"></i> ' + esc(page.title);
      return existing;
    }
    if (parent.querySelector('a[href="' + href + '"]')) return null;

    var li = document.createElement('li');
    li.className = className;
    li.setAttribute('data-tgipass-dynamic-page', page.slug);
    li.innerHTML = '<a href="' + href + '"><i data-lucide="file-text"></i> ' + esc(page.title) + '</a>';
    parent.appendChild(li);
    return li;
  }

  function injectPageIntoMenuBar(page) {
    eachNavMenu(function (menu) {
      if (menu.closest('.uh-submenu')) return;
      var li = document.createElement('li');
      li.className = 'tgipass-dynamic-nav-item tgipass-dynamic-nav-item--menubar';
      li.setAttribute('data-tgipass-dynamic-page', page.slug);
      li.innerHTML =
        '<a href="' + TGiPassBuiltPagesStore.pageHref(page) + '"><i data-lucide="file-text"></i> ' + esc(page.title) + '</a>';
      var before = menuBarInsertBefore(menu);
      if (before) menu.insertBefore(li, before);
      else menu.appendChild(li);
    });
  }

  function injectPageIntoModuleMenu(page) {
    var mod = global.TGiPassModules && TGiPassModules.getModuleById(page.moduleId);
    if (!mod) return;

    var submenu = findSubmenuForModule(page.moduleId);
    if (!submenu) submenu = ensureModuleDropdown(page.moduleId, mod.label);
    if (!submenu) return;

    upsertDynamicNavItem(submenu, page, 'tgipass-dynamic-nav-item tgipass-dynamic-nav-item--module');
  }

  function refreshVerticalSidebarChrome() {
    if (global.initUhVerticalSidebar && typeof initUhVerticalSidebar === 'function') {
      try { initUhVerticalSidebar(); } catch (eVs) { /* ignore */ }
    }
  }

  function injectDynamicNavLinks() {
    ensurePageBuilderMenuItem();
    if (!global.TGiPassBuiltPagesStore) return;

    clearInjectedDynamicNav();

    var published = TGiPassBuiltPagesStore.listPublished().slice().sort(function (a, b) {
      return String(a.title || '').localeCompare(String(b.title || ''));
    });

    published.forEach(function (page) {
      if (page.addToMenuBar) injectPageIntoMenuBar(page);
      else injectPageIntoModuleMenu(page);
    });

    if (global.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
    refreshVerticalSidebarChrome();
  }

  function init() {
    injectDynamicNavLinks();
    if (typeof window !== 'undefined') {
      window.addEventListener('tgipass-built-pages-changed', injectDynamicNavLinks);
      window.addEventListener('storage', function (e) {
        if (global.TGiPassBuiltPagesStore && e.key === TGiPassBuiltPagesStore.STORAGE_KEY) {
          injectDynamicNavLinks();
        }
      });
    }
  }

  global.TGiPassDynamicNav = {
    init: init,
    injectDynamicNavLinks: injectDynamicNavLinks
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);