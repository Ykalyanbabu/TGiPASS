/**
 * TGiPASS Dynamic Theme Manager
 * Supports scoped themes: Total Project → Module → Single Page
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'tgipass-theme-v2';

  var DEFAULT_THEME = {
    fonts: {
      body: '"Inter Tight", sans-serif',
      nav: '"Inter", "Segoe UI", sans-serif'
    },
    nav: {
      topnavBg: '#0D919C',
      topnavBgEnd: '#034C52',
      menubarBg: '#ffffff'
    },
    buttons: {
      primary:   { bg: '#0D919C', color: '#ffffff', border: '#0D919C' },
      secondary: { bg: '#FF815E', color: '#ffffff', border: '#FF815E' },
      success:   { bg: '#59C86B', color: '#ffffff', border: '#59C86B' },
      info:      { bg: '#02B4FA', color: '#ffffff', border: '#02B4FA' },
      warning:   { bg: '#FEDB33', color: '#000000', border: '#FEDB33' },
      danger:    { bg: '#FF401C', color: '#ffffff', border: '#FF401C' },
      dark:      { bg: '#08363A', color: '#ffffff', border: '#08363A' },
      light:     { bg: '#EBF3F4', color: '#000000', border: '#EBF3F4' }
    },
    forms: {
      input:  { bg: '#ffffff', color: '#6a717e', border: '#757575', focusBorder: '#0D919C' },
      select: { bg: '#ffffff', color: '#6a717e', border: '#757575', focusBorder: '#0D919C' },
      check:  { bg: '#ffffff', border: '#e5e7eb', checkedBg: '#0D919C' }
    }
  };

  var BUTTON_META = [
    { key: 'primary',   className: 'btn-primary',   label: 'Primary',   usage: 'Save, Submit, Search' },
    { key: 'info',      className: 'btn-info',      label: 'Info',      usage: 'Previous, Payment' },
    { key: 'warning',   className: 'btn-warning',   label: 'Warning',   usage: 'Clear All, Cancel' },
    { key: 'success',   className: 'btn-success',   label: 'Success',   usage: 'Confirm actions' },
    { key: 'danger',    className: 'btn-danger',    label: 'Danger',    usage: 'Delete, Reject' },
    { key: 'secondary', className: 'btn-secondary', label: 'Secondary', usage: 'Alternate actions' },
    { key: 'dark',      className: 'btn-dark',      label: 'Dark',      usage: 'Track Application' },
    { key: 'light',     className: 'btn-light',     label: 'Light',     usage: 'Neutral actions' }
  ];

  var FORM_META = [
    { key: 'input',  className: 'form-control',      label: 'Text Input',  usage: 'Text, number, date, file, textarea' },
    { key: 'select', className: 'form-select',       label: 'Dropdown',    usage: 'Select / dropdown lists' },
    { key: 'check',  className: 'form-check-input',  label: 'Check / Radio', usage: 'Checkbox and radio buttons' }
  ];

  var SUBTLE_META = [
    { key: 'primary', className: 'btn-subtle-primary', label: 'Subtle Primary' },
    { key: 'info',    className: 'btn-subtle-info',    label: 'Subtle Info' },
    { key: 'danger',  className: 'btn-subtle-danger',  label: 'Subtle Danger' },
    { key: 'dark',    className: 'btn-subtle-dark',    label: 'Subtle Dark' }
  ];

  var FONT_OPTIONS = [
    { value: '"Inter Tight", sans-serif', label: 'Inter Tight' },
    { value: '"Inter", sans-serif', label: 'Inter' },
    { value: '"Segoe UI", sans-serif', label: 'Segoe UI' },
    { value: 'system-ui, sans-serif', label: 'System UI' },
    { value: 'Roboto, sans-serif', label: 'Roboto' },
    { value: 'Arial, sans-serif', label: 'Arial' }
  ];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function mergeTheme(base, patch) {
    var theme = deepClone(base);
    if (!patch) return theme;
    if (patch.fonts) Object.assign(theme.fonts, patch.fonts);
    if (patch.nav) Object.assign(theme.nav, patch.nav);
    if (patch.buttons) {
      Object.keys(patch.buttons).forEach(function (key) {
        if (!theme.buttons[key]) theme.buttons[key] = {};
        Object.assign(theme.buttons[key], patch.buttons[key]);
      });
    }
    if (patch.forms) {
      Object.keys(patch.forms).forEach(function (key) {
        if (!theme.forms[key]) theme.forms[key] = {};
        Object.assign(theme.forms[key], patch.forms[key]);
      });
    }
    return theme;
  }

  function mergeScopedTheme(base, patch) {
    var theme = deepClone(base);
    if (!patch) return theme;
    if (patch.fonts) Object.assign(theme.fonts, patch.fonts);
    if (patch.buttons) {
      Object.keys(patch.buttons).forEach(function (key) {
        if (!theme.buttons[key]) theme.buttons[key] = {};
        Object.assign(theme.buttons[key], patch.buttons[key]);
      });
    }
    if (patch.forms) {
      Object.keys(patch.forms).forEach(function (key) {
        if (!theme.forms[key]) theme.forms[key] = {};
        Object.assign(theme.forms[key], patch.forms[key]);
      });
    }
    return theme;
  }

  function getGlobalNav(store) {
    var nav = deepClone(DEFAULT_THEME.nav);
    if (store.global && store.global.nav) Object.assign(nav, store.global.nav);
    return nav;
  }

  function applyGlobalNav(theme, store) {
    theme.nav = getGlobalNav(store || loadStore());
    return theme;
  }

  function saveGlobalNav(nav) {
    var store = loadStore();
    if (!store.global) {
      store.global = {
        fonts: deepClone(DEFAULT_THEME.fonts),
        nav: deepClone(DEFAULT_THEME.nav),
        buttons: deepClone(DEFAULT_THEME.buttons)
      };
    }
    if (!store.global.nav) store.global.nav = deepClone(DEFAULT_THEME.nav);
    Object.assign(store.global.nav, nav);
    saveStore(store);
    return store;
  }

  function migrateNavToGlobal(store) {
    var nav = getGlobalNav(store);
    var changed = false;

    function collectNav(patch) {
      if (patch && patch.nav) {
        Object.assign(nav, patch.nav);
        delete patch.nav;
        changed = true;
      }
    }

    Object.keys(store.modules).forEach(function (key) {
      collectNav(store.modules[key]);
    });
    Object.keys(store.pages).forEach(function (key) {
      collectNav(store.pages[key]);
    });

    if (!changed) return store;

    if (!store.global) {
      store.global = {
        fonts: deepClone(DEFAULT_THEME.fonts),
        nav: deepClone(nav),
        buttons: deepClone(DEFAULT_THEME.buttons)
      };
    } else {
      store.global.nav = deepClone(nav);
    }

    saveStore(store);
    return store;
  }

  function emptyStore() {
    return { version: 2, global: null, modules: {}, pages: {} };
  }

  function migrateStore(raw) {
    if (!raw) return emptyStore();
    if (raw.version === 2) return raw;
    return { version: 2, global: raw, modules: {}, pages: {} };
  }

  function loadStore() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        var legacy = localStorage.getItem('tgipass-theme-v1');
        if (legacy) return migrateNavToGlobal(migrateStore(JSON.parse(legacy)));
        return emptyStore();
      }
      return migrateNavToGlobal(migrateStore(JSON.parse(raw)));
    } catch (e) {
      return emptyStore();
    }
  }

  function saveStore(store) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }

  function getCurrentPageFile() {
    var path = window.location.pathname || '';
    var file = path.split('/').pop() || 'index.html';
    if (!file || file.indexOf('.') === -1) file = 'index.html';
    return decodeURIComponent(file);
  }

  function getModuleForPage(file) {
    if (global.TGiPassModules) return TGiPassModules.getModuleForPage(file);
    return null;
  }

  function resolveThemeForPage(file) {
    var store = loadStore();
    var theme = deepClone(DEFAULT_THEME);
    if (store.global) theme = mergeTheme(theme, store.global);

    var moduleId = getModuleForPage(file);
    if (moduleId && store.modules[moduleId]) {
      theme = mergeScopedTheme(theme, store.modules[moduleId]);
    }
    if (store.pages[file]) {
      theme = mergeScopedTheme(theme, store.pages[file]);
    }
    return applyGlobalNav(theme, store);
  }

  function makeScope(type, moduleId, pageFile) {
    if (type === 'global') return { type: 'global' };
    if (type === 'module') return { type: 'module', moduleId: moduleId };
    return { type: 'page', moduleId: moduleId, pageFile: pageFile };
  }

  function scopeKey(scope) {
    if (scope.type === 'global') return 'global';
    if (scope.type === 'module') return 'module:' + scope.moduleId;
    return 'page:' + scope.pageFile;
  }

  function scopeLabel(scope) {
    if (scope.type === 'global') return 'Total Project';
    if (!global.TGiPassModules) {
      return scope.type === 'module' ? scope.moduleId : scope.pageFile;
    }
    if (scope.type === 'module') {
      var mod = TGiPassModules.getModuleById(scope.moduleId);
      return mod ? 'Module: ' + mod.label + ' (all pages)' : 'Module: ' + scope.moduleId;
    }
    var pageLabel = scope.pageFile;
    TGiPassModules.allPages.forEach(function (p) {
      if (p.file === scope.pageFile) pageLabel = p.label + ' (' + p.file + ')';
    });
    return 'Page: ' + pageLabel;
  }

  function getScopePatch(store, scope) {
    if (scope.type === 'global') return store.global;
    if (scope.type === 'module') return store.modules[scope.moduleId] || null;
    return store.pages[scope.pageFile] || null;
  }

  function loadThemeForScope(scope) {
    var store = loadStore();
    var theme = deepClone(DEFAULT_THEME);

    if (scope.type === 'global') {
      if (store.global) theme = mergeTheme(theme, store.global);
      return applyGlobalNav(theme, store);
    }

    if (store.global) theme = mergeTheme(theme, store.global);

    if (scope.type === 'module') {
      if (store.modules[scope.moduleId]) theme = mergeScopedTheme(theme, store.modules[scope.moduleId]);
      return applyGlobalNav(theme, store);
    }

    var moduleId = scope.moduleId || getModuleForPage(scope.pageFile);
    if (moduleId && store.modules[moduleId]) {
      theme = mergeScopedTheme(theme, store.modules[moduleId]);
    }
    if (store.pages[scope.pageFile]) {
      theme = mergeScopedTheme(theme, store.pages[scope.pageFile]);
    }
    return applyGlobalNav(theme, store);
  }

  function saveThemeForScope(scope, theme) {
    var store = loadStore();
    var patch = {
      fonts: deepClone(theme.fonts),
      buttons: deepClone(theme.buttons),
      forms: deepClone(theme.forms || DEFAULT_THEME.forms)
    };

    if (scope.type === 'global') {
      patch.nav = deepClone(theme.nav || DEFAULT_THEME.nav);
      store.global = patch;
    } else if (scope.type === 'module') {
      store.modules[scope.moduleId] = patch;
    } else {
      store.pages[scope.pageFile] = patch;
    }

    if (theme.nav) {
      if (!store.global) {
        store.global = {
          fonts: deepClone(DEFAULT_THEME.fonts),
          nav: deepClone(theme.nav),
          buttons: deepClone(DEFAULT_THEME.buttons)
        };
      } else {
        store.global.nav = deepClone(theme.nav);
      }
    }

    saveStore(store);
    return store;
  }

  function resetScope(scope) {
    var store = loadStore();
    if (scope.type === 'global') {
      store.global = null;
    } else if (scope.type === 'module') {
      delete store.modules[scope.moduleId];
    } else {
      delete store.pages[scope.pageFile];
    }
    saveStore(store);
    return loadThemeForScope(scope);
  }

  function hasScopeOverride(scope) {
    var store = loadStore();
    return !!getScopePatch(store, scope);
  }

  function cssVarName(key, prop) {
    return '--tgipass-btn-' + key + '-' + prop;
  }

  function applyTheme(theme) {
    var root = document.documentElement;
    root.style.setProperty('--tgipass-body-font-family', theme.fonts.body);
    root.style.setProperty('--tgipass-nav-font-family', theme.fonts.nav);

    if (theme.nav) {
      root.style.setProperty('--tgipass-topnav-bg', theme.nav.topnavBg);
      root.style.setProperty('--tgipass-topnav-bg-end', theme.nav.topnavBgEnd);
      root.style.setProperty('--tgipass-menubar-bg', theme.nav.menubarBg);
    }

    Object.keys(theme.buttons).forEach(function (key) {
      var btn = theme.buttons[key];
      root.style.setProperty(cssVarName(key, 'bg'), btn.bg);
      root.style.setProperty(cssVarName(key, 'color'), btn.color);
      root.style.setProperty(cssVarName(key, 'border'), btn.border);
    });

    if (theme.forms) {
      Object.keys(theme.forms).forEach(function (key) {
        var ctrl = theme.forms[key];
        Object.keys(ctrl).forEach(function (prop) {
          root.style.setProperty('--tgipass-form-' + key + '-' + prop, ctrl[prop]);
        });
      });
    }

    var pageFile = getCurrentPageFile();
    root.setAttribute('data-tgipass-page', pageFile);
  }

  function applyThemeForCurrentPage() {
    applyTheme(resolveThemeForPage(getCurrentPageFile()));
  }

  function updateButton(scope, key, prop, value, persist) {
    var theme = loadThemeForScope(scope);
    if (!theme.buttons[key]) theme.buttons[key] = {};
    theme.buttons[key][prop] = value;
    applyTheme(theme);
    if (persist !== false) saveThemeForScope(scope, theme);
    return theme;
  }

  function updateFont(scope, target, value, persist) {
    var theme = loadThemeForScope(scope);
    theme.fonts[target] = value;
    applyTheme(theme);
    if (persist !== false) saveThemeForScope(scope, theme);
    return theme;
  }

  function updateForm(scope, key, prop, value, persist) {
    var theme = loadThemeForScope(scope);
    if (!theme.forms) theme.forms = deepClone(DEFAULT_THEME.forms);
    if (!theme.forms[key]) theme.forms[key] = {};
    theme.forms[key][prop] = value;
    applyTheme(theme);
    if (persist !== false) saveThemeForScope(scope, theme);
    return theme;
  }

  function updateNav(scope, prop, value, persist) {
    var theme = loadThemeForScope(scope);
    if (!theme.nav) theme.nav = deepClone(DEFAULT_THEME.nav);
    theme.nav[prop] = value;
    if (persist !== false) saveGlobalNav(theme.nav);
    applyTheme(theme);
    return theme;
  }

  function resetGlobalNav() {
    saveGlobalNav(deepClone(DEFAULT_THEME.nav));
    var store = loadStore();

    Object.keys(store.modules).forEach(function (key) {
      if (store.modules[key] && store.modules[key].nav) delete store.modules[key].nav;
    });
    Object.keys(store.pages).forEach(function (key) {
      if (store.pages[key] && store.pages[key].nav) delete store.pages[key].nav;
    });

    saveStore(store);
    return deepClone(DEFAULT_THEME.nav);
  }

  function hexToRgb(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function getContrastColor(hex) {
    var rgb = hexToRgb(hex);
    var luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
    return luminance > 0.55 ? '#000000' : '#ffffff';
  }

  /* Backward-compatible helpers */
  function loadTheme() {
    return resolveThemeForPage(getCurrentPageFile());
  }

  function saveTheme(theme) {
    saveThemeForScope({ type: 'global' }, theme);
  }

  function resetTheme() {
    var store = loadStore();
    store.global = null;
    store.modules = {};
    store.pages = {};
    saveStore(store);
    var theme = deepClone(DEFAULT_THEME);
    applyTheme(theme);
    return theme;
  }

  global.TGiPassTheme = {
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_THEME: DEFAULT_THEME,
    BUTTON_META: BUTTON_META,
    FORM_META: FORM_META,
    SUBTLE_META: SUBTLE_META,
    FONT_OPTIONS: FONT_OPTIONS,
    deepClone: deepClone,
    mergeTheme: mergeTheme,
    loadStore: loadStore,
    loadTheme: loadTheme,
    loadThemeForScope: loadThemeForScope,
    saveTheme: saveTheme,
    saveThemeForScope: saveThemeForScope,
    saveStore: saveStore,
    applyTheme: applyTheme,
    applyThemeForCurrentPage: applyThemeForCurrentPage,
    resolveThemeForPage: resolveThemeForPage,
    resetTheme: resetTheme,
    resetScope: resetScope,
    hasScopeOverride: hasScopeOverride,
    updateButton: updateButton,
    updateForm: updateForm,
    updateFont: updateFont,
    updateNav: updateNav,
    resetGlobalNav: resetGlobalNav,
    getGlobalNav: getGlobalNav,
    saveGlobalNav: saveGlobalNav,
    getContrastColor: getContrastColor,
    cssVarName: cssVarName,
    getCurrentPageFile: getCurrentPageFile,
    makeScope: makeScope,
    scopeKey: scopeKey,
    scopeLabel: scopeLabel
  };

  applyThemeForCurrentPage();
})(window);
