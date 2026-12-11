/**
 * TGiPASS Dynamic Theme Manager
 * Supports scoped themes: Total Project → Module → Single Page
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'tgipass-theme-v2';
  var APP_THEME_PRESET_KEY = 'tgipass-app-theme-preset';
  var MENU_LAYOUT_KEY = 'tgipass-menu-layout';
  var DASHBOARD_GRID_COLS = 12;

  var FONT_SIZE_OPTIONS = [
    { value: '10', label: '10px' },
    { value: '12', label: '12px' },
    { value: '14', label: '14px (default)' },
    { value: '16', label: '16px' },
    { value: '18', label: '18px' }
  ];

  var MENU_LAYOUT_OPTIONS = [
    { value: 'horizontal', label: 'Horizontal menu bar' },
    { value: 'vertical', label: 'Vertical sidebar menu' }
  ];

  var CARD_COL_OPTIONS = [
    { value: '2', label: '2 columns' },
    { value: '3', label: '3 columns (default)' },
    { value: '4', label: '4 columns' },
    { value: '5', label: '5 columns' }
  ];

  var FORM_COL_OPTIONS = [
    { value: '2', label: '2 columns' },
    { value: '3', label: '3 columns (default)' },
    { value: '4', label: '4 columns' },
    { value: '5', label: '5 columns' }
  ];

  var NOTIFY_COL_OPTIONS = [
    { value: '3', label: '3 columns — notifications right (9 col dashboard left, default)' },
    { value: '4', label: '4 columns — notifications right (8 col dashboard left)' },
    { value: '5', label: '5 columns — notifications right (7 col dashboard left)' }
  ];

  var BTN_HEIGHT_OPTIONS = [
    { value: '28', label: '28px height' },
    { value: '32', label: '32px height' },
    { value: '36', label: '36px (default)' },
    { value: '40', label: '40px height' },
    { value: '44', label: '44px height' },
    { value: '48', label: '48px height' }
  ];

  var BTN_WIDTH_OPTIONS = [
    { value: '0', label: 'Auto width' },
    { value: '80', label: 'Min 80px' },
    { value: '100', label: 'Min 100px' },
    { value: '120', label: 'Min 120px' },
    { value: '140', label: 'Min 140px' },
    { value: '160', label: 'Min 160px' }
  ];

  var BTN_PAD_X_OPTIONS = [
    { value: '8', label: '8px horizontal padding' },
    { value: '12', label: '12px (default)' },
    { value: '16', label: '16px horizontal padding' },
    { value: '20', label: '20px horizontal padding' },
    { value: '24', label: '24px horizontal padding' }
  ];

  var DEFAULT_THEME = {
    fonts: {
      body: '"Inter Tight", sans-serif',
      nav: '"Inter", "Segoe UI", sans-serif',
      baseSize: '14'
    },
    layout: {
      menu: 'horizontal',
      cardCols: '3',
      formCols: '3',
      notifyCols: '3',
      mainCols: '9',
      btnHeight: '36',
      btnMinWidth: '0',
      btnPadX: '12',
      cardGap: '16'
    },
    nav: {
      topnavBg: '#0D919C',
      topnavBgEnd: '#034C52',
      menubarBg: '#ffffff',
      menuLink: '#ffffff',
      menuHoverBg: '#e6fffa',
      menuActiveBg: '#ccfbf1',
      menuHoverText: '#0f766e',
      menuActiveText: '#0f766e',
      submenuBg: '#ffffff'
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
    },
    surfaces: {
      bodyBg: '#EBF3F4',
      cardBg: '#ffffff',
      cardBorder: '#d1d5db',
      text: '#1f2937',
      muted: '#6b7280',
      link: '#0D919C',
      headerBg: '#ffffff',
      tableStripe: '#f3f4f6',
      icon: '#374151'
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
    if (patch.layout) Object.assign(theme.layout, patch.layout);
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
    if (patch.surfaces) Object.assign(theme.surfaces, patch.surfaces);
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

  function mainColsForNotify(notifyCols) {
    var n = parseInt(notifyCols, 10);
    if (isNaN(n)) return DEFAULT_THEME.layout.mainCols;
    return String(Math.max(1, DASHBOARD_GRID_COLS - n));
  }

  function normalizeDashboardSplit(layout) {
    var notify = parseInt(layout.notifyCols, 10);
    var main = parseInt(layout.mainCols, 10);
    if (isNaN(notify)) notify = parseInt(DEFAULT_THEME.layout.notifyCols, 10);
    if (isNaN(main)) main = parseInt(DEFAULT_THEME.layout.mainCols, 10);
    if (notify + main !== DASHBOARD_GRID_COLS) {
      if ((notify === 4 && main === 8) || (notify === 2 && main === 8)) {
        notify = 3;
        main = 9;
      } else {
        if (notify >= DASHBOARD_GRID_COLS) notify = parseInt(DEFAULT_THEME.layout.notifyCols, 10);
        main = DASHBOARD_GRID_COLS - notify;
      }
      layout.notifyCols = String(notify);
      layout.mainCols = String(main);
    }
    return layout;
  }

  function getGlobalLayout(store) {
    var layout = deepClone(DEFAULT_THEME.layout);
    var baseSize = DEFAULT_THEME.fonts.baseSize;
    if (store.global && store.global.fonts && store.global.fonts.baseSize) {
      baseSize = store.global.fonts.baseSize;
    }
    if (store.global && store.global.layout) Object.assign(layout, store.global.layout);
    try {
      var storedMenu = localStorage.getItem(MENU_LAYOUT_KEY);
      if (storedMenu === 'horizontal' || storedMenu === 'vertical') {
        layout.menu = storedMenu;
      }
    } catch (eMenu) { /* ignore */ }
    layout.fontSize = baseSize;
    layout.cardCols = normalizeCardColsValue(layout.cardCols || DEFAULT_THEME.layout.cardCols);
    if (!layout.formCols) layout.formCols = DEFAULT_THEME.layout.formCols;
    if (!layout.notifyCols) layout.notifyCols = DEFAULT_THEME.layout.notifyCols;
    if (!layout.mainCols) layout.mainCols = mainColsForNotify(layout.notifyCols);
    layout = normalizeDashboardSplit(layout);
    if (!layout.btnHeight) layout.btnHeight = DEFAULT_THEME.layout.btnHeight;
    if (layout.btnMinWidth == null) layout.btnMinWidth = DEFAULT_THEME.layout.btnMinWidth;
    if (!layout.btnPadX) layout.btnPadX = DEFAULT_THEME.layout.btnPadX;
    if (!layout.cardGap) layout.cardGap = DEFAULT_THEME.layout.cardGap;
    return layout;
  }

  function saveGlobalLayout(layout, baseSize) {
    var store = loadStore();
    if (!store.global) {
      store.global = {
        fonts: deepClone(DEFAULT_THEME.fonts),
        layout: deepClone(DEFAULT_THEME.layout),
        nav: deepClone(DEFAULT_THEME.nav),
        buttons: deepClone(DEFAULT_THEME.buttons)
      };
    }
    if (!store.global.layout) store.global.layout = deepClone(DEFAULT_THEME.layout);
    if (!store.global.fonts) store.global.fonts = deepClone(DEFAULT_THEME.fonts);
    if (layout) Object.assign(store.global.layout, layout);
    if (baseSize != null) store.global.fonts.baseSize = String(baseSize);
    saveStore(store);
    return store;
  }

  function applyGlobalNav(theme, store) {
    var s = store || loadStore();
    theme.nav = getGlobalNav(s);
    theme.layout = getGlobalLayout(s);
    if (!theme.fonts) theme.fonts = deepClone(DEFAULT_THEME.fonts);
    theme.fonts.baseSize = theme.layout.fontSize;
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
      forms: deepClone(theme.forms || DEFAULT_THEME.forms),
      surfaces: deepClone(theme.surfaces || DEFAULT_THEME.surfaces)
    };

    if (scope.type === 'global') {
      patch.nav = deepClone(theme.nav || DEFAULT_THEME.nav);
      patch.layout = deepClone(theme.layout || DEFAULT_THEME.layout);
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

  function getAppThemePresetId() {
    var store = loadStore();
    if (store.global && store.global.layout && store.global.layout.appThemePreset) {
      return store.global.layout.appThemePreset;
    }
    try {
      var stored = localStorage.getItem(APP_THEME_PRESET_KEY);
      if (stored) return stored;
    } catch (eId) { /* ignore */ }
    return 'default';
  }

  function setAppThemePresetId(presetId) {
    try {
      localStorage.setItem(APP_THEME_PRESET_KEY, presetId);
    } catch (eSet) { /* ignore */ }
    var store = loadStore();
    if (!store.global) {
      store.global = {
        fonts: deepClone(DEFAULT_THEME.fonts),
        layout: deepClone(DEFAULT_THEME.layout),
        nav: deepClone(DEFAULT_THEME.nav),
        buttons: deepClone(DEFAULT_THEME.buttons),
        forms: deepClone(DEFAULT_THEME.forms),
        surfaces: deepClone(DEFAULT_THEME.surfaces)
      };
    }
    if (!store.global.layout) store.global.layout = deepClone(DEFAULT_THEME.layout);
    store.global.layout.appThemePreset = presetId;
    saveStore(store);
  }

  function applySurfaces(root, surfaces) {
    var s = surfaces || DEFAULT_THEME.surfaces;
    if (!s) return;
    root.style.setProperty('--tgipass-app-body-bg', s.bodyBg);
    root.style.setProperty('--tgipass-app-card-bg', s.cardBg);
    root.style.setProperty('--tgipass-app-card-border', s.cardBorder);
    root.style.setProperty('--tgipass-app-text', s.text);
    root.style.setProperty('--tgipass-app-muted', s.muted);
    root.style.setProperty('--tgipass-app-link', s.link);
    root.style.setProperty('--tgipass-app-header-bg', s.headerBg);
    root.style.setProperty('--tgipass-app-table-stripe', s.tableStripe);
    root.style.setProperty('--tgipass-app-icon', s.icon);
    root.style.setProperty('--custom-body-bg', s.bodyBg);
  }

  function applyAppThemePreset(presetId) {
    if (!global.TGiPassAppThemePresets) return null;
    var id = presetId || 'default';
    var built = TGiPassAppThemePresets.buildThemePatch(id);
    if (!built) return null;

    var store = loadStore();
    if (!store.global) {
      store.global = {
        fonts: deepClone(DEFAULT_THEME.fonts),
        layout: deepClone(DEFAULT_THEME.layout),
        nav: deepClone(built.nav),
        buttons: deepClone(built.buttons),
        forms: deepClone(built.forms),
        surfaces: deepClone(built.surfaces)
      };
    } else {
      store.global.nav = deepClone(built.nav);
      store.global.buttons = deepClone(built.buttons);
      store.global.forms = deepClone(built.forms);
      store.global.surfaces = deepClone(built.surfaces);
      if (!store.global.layout) store.global.layout = deepClone(DEFAULT_THEME.layout);
    }
    store.global.layout.appThemePreset = id;
    saveStore(store);
    try {
      localStorage.setItem(APP_THEME_PRESET_KEY, id);
    } catch (ePreset) { /* ignore */ }
    applyThemeForCurrentPage();
    return built;
  }

  function resetAppThemePreset() {
    return applyAppThemePreset('default');
  }

  function normalizeCardColsValue(value) {
    var cols = String(value == null ? DEFAULT_THEME.layout.cardCols : value);
    var allowed = ['2', '3', '4', '5'];
    return allowed.indexOf(cols) >= 0 ? cols : DEFAULT_THEME.layout.cardCols;
  }

  function applyTheme(theme) {
    if (!theme.surfaces) {
      theme.surfaces = deepClone(DEFAULT_THEME.surfaces);
    }
    if (!theme.forms) {
      theme.forms = deepClone(DEFAULT_THEME.forms);
    }
    var root = document.documentElement;
    root.style.setProperty('--tgipass-body-font-family', theme.fonts.body);
    root.style.setProperty('--tgipass-nav-font-family', theme.fonts.nav);

    var layout = theme.layout || getGlobalLayout(loadStore());
    var fontSize = (theme.fonts && theme.fonts.baseSize) || layout.fontSize || DEFAULT_THEME.fonts.baseSize;
    root.style.setProperty('--tgipass-base-font-size', fontSize + 'px');
    var menuLayout = layout.menu || DEFAULT_THEME.layout.menu;
    if (menuLayout !== 'horizontal' && menuLayout !== 'vertical') {
      menuLayout = DEFAULT_THEME.layout.menu;
    }
    root.setAttribute('data-tgipass-menu-layout', menuLayout);
    document.body && document.body.setAttribute('data-tgipass-menu-layout', menuLayout);

    var cardCols = normalizeCardColsValue(layout.cardCols || DEFAULT_THEME.layout.cardCols);
    var notifyCols = layout.notifyCols || DEFAULT_THEME.layout.notifyCols;
    var mainCols = layout.mainCols || mainColsForNotify(notifyCols);
    var formCols = layout.formCols || DEFAULT_THEME.layout.formCols;
    root.setAttribute('data-tgipass-card-cols', cardCols);
    root.setAttribute('data-tgipass-form-cols', formCols);
    root.style.setProperty('--tgipass-dashboard-grid-cols', String(DASHBOARD_GRID_COLS));
    root.style.setProperty('--tgipass-card-cols', cardCols);
    root.style.setProperty('--tgipass-form-cols', formCols);
    root.style.setProperty('--tgipass-notify-cols', notifyCols);
    root.style.setProperty('--tgipass-main-cols', mainCols);

    var btnHeight = layout.btnHeight || DEFAULT_THEME.layout.btnHeight;
    var btnMinWidth = layout.btnMinWidth != null ? layout.btnMinWidth : DEFAULT_THEME.layout.btnMinWidth;
    var btnPadX = layout.btnPadX || DEFAULT_THEME.layout.btnPadX;
    root.style.setProperty('--tgipass-btn-min-height', btnHeight + 'px');
    root.style.setProperty(
      '--tgipass-btn-min-width',
      btnMinWidth === '0' || btnMinWidth === 0 ? 'auto' : btnMinWidth + 'px'
    );
    root.style.setProperty('--tgipass-btn-padding-x', btnPadX + 'px');

    if (theme.nav) {
      root.style.setProperty('--tgipass-topnav-bg', theme.nav.topnavBg);
      root.style.setProperty('--tgipass-topnav-bg-end', theme.nav.topnavBgEnd);
      if (theme.nav.topnavBgVia) {
        root.style.setProperty('--tgipass-topnav-bg-via', theme.nav.topnavBgVia);
        root.setAttribute('data-tgipass-topnav-via', '1');
      } else {
        root.style.removeProperty('--tgipass-topnav-bg-via');
        root.removeAttribute('data-tgipass-topnav-via');
      }
      root.style.setProperty('--tgipass-menubar-bg', theme.nav.menubarBg);
      root.style.setProperty('--tgipass-menu-link', theme.nav.menuLink || DEFAULT_THEME.nav.menuLink);
      root.style.setProperty('--tgipass-menu-hover-bg', theme.nav.menuHoverBg || DEFAULT_THEME.nav.menuHoverBg);
      root.style.setProperty('--tgipass-menu-active-bg', theme.nav.menuActiveBg || DEFAULT_THEME.nav.menuActiveBg);
      root.style.setProperty('--tgipass-submenu-bg', theme.nav.submenuBg || DEFAULT_THEME.nav.submenuBg);
      root.style.setProperty(
        '--tgipass-menu-hover-text',
        theme.nav.menuHoverText || DEFAULT_THEME.nav.menuHoverText || '#0f766e'
      );
      root.style.setProperty(
        '--tgipass-menu-active-text',
        theme.nav.menuActiveText || DEFAULT_THEME.nav.menuActiveText || '#0f766e'
      );
    }

    var surfaces = theme.surfaces || DEFAULT_THEME.surfaces;
    if (global.TGiPassColorScheme) {
      surfaces = TGiPassColorScheme.resolveSurfaces(
        surfaces,
        TGiPassColorScheme.getScheme(),
        getAppThemePresetId()
      );
    }
    applySurfaces(root, surfaces);
    root.setAttribute('data-tgipass-app-theme', getAppThemePresetId());

    var cardGap = layout.cardGap || DEFAULT_THEME.layout.cardGap || '16';
    root.style.setProperty('--tgipass-card-gap', cardGap + 'px');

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

    if (global.TGiPassDashboardSettings) {
      TGiPassDashboardSettings.applyForCurrentPage();
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('tgipass-theme-applied'));
    }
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

  function updateMenuLayout(scope, value, persist) {
    if (value !== 'horizontal' && value !== 'vertical') {
      value = DEFAULT_THEME.layout.menu;
    }
    var theme = loadThemeForScope(scope);
    theme.layout = getGlobalLayout(loadStore());
    theme.layout.menu = String(value);
    if (persist !== false) {
      saveGlobalLayout({ menu: value }, null);
      try {
        localStorage.setItem(MENU_LAYOUT_KEY, value);
      } catch (eSave) { /* ignore */ }
      if (global.TGiPassDashboardSettings) {
        var dash = TGiPassDashboardSettings.loadDashboardSettings();
        dash.menu = String(value);
        TGiPassDashboardSettings.saveDashboardSettings(dash);
      }
    }
    applyTheme(theme);
    return theme;
  }

  function updateDashboardLayout(scope, prop, value, persist) {
    var theme = loadThemeForScope(scope);
    if (!theme.layout) theme.layout = deepClone(DEFAULT_THEME.layout);
    if (prop === 'cardCols') value = normalizeCardColsValue(value);
    theme.layout[prop] = String(value);
    if (prop === 'notifyCols') {
      theme.layout.mainCols = mainColsForNotify(value);
    }
    if (persist !== false) saveGlobalLayout(theme.layout, null);
    if (persist !== false && prop === 'cardCols' && global.TGiPassDashboardSettings) {
      if (typeof TGiPassDashboardSettings.syncDashboardCardColsFromGlobal === 'function') {
        TGiPassDashboardSettings.syncDashboardCardColsFromGlobal(true);
      } else {
        var dash = TGiPassDashboardSettings.loadDashboardSettings();
        dash.cardCols = String(value);
        TGiPassDashboardSettings.saveDashboardSettings(dash);
      }
    }
    applyTheme(theme);
    return theme;
  }

  function updateBaseFontSize(scope, value, persist) {
    var theme = loadThemeForScope(scope);
    if (!theme.fonts) theme.fonts = deepClone(DEFAULT_THEME.fonts);
    theme.fonts.baseSize = String(value);
    if (!theme.layout) theme.layout = getGlobalLayout(loadStore());
    theme.layout.fontSize = String(value);
    if (persist !== false) saveGlobalLayout(null, value);
    applyTheme(theme);
    return theme;
  }

  function resetGlobalLayout() {
    saveGlobalLayout(deepClone(DEFAULT_THEME.layout), DEFAULT_THEME.fonts.baseSize);
    try {
      localStorage.setItem(MENU_LAYOUT_KEY, DEFAULT_THEME.layout.menu);
    } catch (eRl) { /* ignore */ }
    return getGlobalLayout(loadStore());
  }

  function resetMenuLayout() {
    try {
      localStorage.setItem(MENU_LAYOUT_KEY, DEFAULT_THEME.layout.menu);
    } catch (eRm) { /* ignore */ }
    saveGlobalLayout({ menu: DEFAULT_THEME.layout.menu }, null);
    var theme = loadThemeForScope({ type: 'global' });
    applyTheme(theme);
    return theme;
  }

  function getMenuLayout() {
    return getGlobalLayout(loadStore()).menu || DEFAULT_THEME.layout.menu;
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
    try {
      localStorage.setItem(MENU_LAYOUT_KEY, DEFAULT_THEME.layout.menu);
      localStorage.setItem(APP_THEME_PRESET_KEY, 'default');
    } catch (eRt) { /* ignore */ }
    var theme = deepClone(DEFAULT_THEME);
    applyTheme(theme);
    return theme;
  }

  global.TGiPassTheme = {
    STORAGE_KEY: STORAGE_KEY,
    APP_THEME_PRESET_KEY: APP_THEME_PRESET_KEY,
    DEFAULT_THEME: DEFAULT_THEME,
    BUTTON_META: BUTTON_META,
    FORM_META: FORM_META,
    SUBTLE_META: SUBTLE_META,
    FONT_OPTIONS: FONT_OPTIONS,
    DASHBOARD_GRID_COLS: DASHBOARD_GRID_COLS,
    FONT_SIZE_OPTIONS: FONT_SIZE_OPTIONS,
    MENU_LAYOUT_OPTIONS: MENU_LAYOUT_OPTIONS,
    CARD_COL_OPTIONS: CARD_COL_OPTIONS,
    FORM_COL_OPTIONS: FORM_COL_OPTIONS,
    NOTIFY_COL_OPTIONS: NOTIFY_COL_OPTIONS,
    BTN_HEIGHT_OPTIONS: BTN_HEIGHT_OPTIONS,
    BTN_WIDTH_OPTIONS: BTN_WIDTH_OPTIONS,
    BTN_PAD_X_OPTIONS: BTN_PAD_X_OPTIONS,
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
    updateMenuLayout: updateMenuLayout,
    updateDashboardLayout: updateDashboardLayout,
    updateBaseFontSize: updateBaseFontSize,
    resetGlobalNav: resetGlobalNav,
    resetGlobalLayout: resetGlobalLayout,
    resetMenuLayout: resetMenuLayout,
    getMenuLayout: getMenuLayout,
    MENU_LAYOUT_KEY: MENU_LAYOUT_KEY,
    getGlobalLayout: getGlobalLayout,
    saveGlobalLayout: saveGlobalLayout,
    getGlobalNav: getGlobalNav,
    saveGlobalNav: saveGlobalNav,
    getContrastColor: getContrastColor,
    cssVarName: cssVarName,
    getCurrentPageFile: getCurrentPageFile,
    makeScope: makeScope,
    scopeKey: scopeKey,
    scopeLabel: scopeLabel,
    getAppThemePresetId: getAppThemePresetId,
    applyAppThemePreset: applyAppThemePreset,
    resetAppThemePreset: resetAppThemePreset
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', function (e) {
      if (e.key === STORAGE_KEY || e.key === APP_THEME_PRESET_KEY) {
        applyThemeForCurrentPage();
      }
    });
  }

  applyThemeForCurrentPage();
})(window);
