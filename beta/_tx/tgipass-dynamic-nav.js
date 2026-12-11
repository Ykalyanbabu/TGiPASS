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
    'policy-application': 'Policy'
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

  function injectDynamicNavLinks() {
    if (!global.TGiPassBuiltPagesStore) return;
    var published = TGiPassBuiltPagesStore.listPublished();

    published.forEach(function (page) {
      var mod = global.TGiPassModules && TGiPassModules.getModuleById(page.moduleId);
      if (!mod) return;

      var submenu = findSubmenuForModule(page.moduleId);
      if (!submenu) submenu = ensureModuleDropdown(page.moduleId, mod.label);
      if (!submenu) return;

      var href = TGiPassBuiltPagesStore.pageHref(page);
      if (submenu.querySelector('a[href="' + href + '"]')) return;

      var li = document.createElement('li');
      li.className = 'tgipass-dynamic-nav-item';
      li.setAttribute('data-tgipass-dynamic-page', page.slug);
      li.innerHTML = '<a href="' + href + '"><i data-lucide="file-text"></i> ' + esc(page.title) + '</a>';
      submenu.appendChild(li);
    });

    if (global.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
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