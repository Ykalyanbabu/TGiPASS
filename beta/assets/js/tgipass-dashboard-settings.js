/**
 * Dashboard-only customization (index.html). Does not alter other pages.
 */
(function (global) {
  'use strict';

  var DASHBOARD_PAGE = 'index.html';
  var STORAGE_KEY = 'tgipass-dashboard-settings-v1';

  var DASHBOARD_GRID_COLS = 12;

  var DEFAULT_SETTINGS = {
    menu: 'horizontal',
    fontSize: '14',
    btnHeight: '36',
    btnMinWidth: '0',
    cardCols: '3',
    notifyCols: '3',
    mainCols: '9',
    cardOrder: ['plot-allotment', 'industry-registration', 'other-services']
  };

  var FONT_SIZE_OPTIONS = [
    { value: '10', label: '10px' },
    { value: '12', label: '12px' },
    { value: '14', label: '14px (default)' },
    { value: '16', label: '16px' },
    { value: '18', label: '18px' }
  ];

  var MENU_LAYOUT_OPTIONS = [
    { value: 'horizontal', label: 'Horizontal Menu' },
    { value: 'vertical', label: 'Vertical Menu' }
  ];

  var CARD_COL_OPTIONS = [
    { value: '2', label: '2 Columns' },
    { value: '3', label: '3 Columns (default)' },
    { value: '4', label: '4 Columns' },
    { value: '5', label: '5 Columns' }
  ];

  var NOTIFY_COL_OPTIONS = [
    { value: '3', label: '3 columns — notification on right (9 col dashboard left, default)' },
    { value: '4', label: '4 columns — notification on right (8 col dashboard left)' },
    { value: '5', label: '5 columns — notification on right (7 col dashboard left)' }
  ];

  var CARD_CATALOG = [
    { id: 'plot-allotment', label: 'Plot Allotment' },
    { id: 'industry-registration', label: 'Industry Registration' },
    { id: 'other-services', label: 'Other Services' }
  ];

  var BTN_HEIGHT_MIN = 28;
  var BTN_HEIGHT_MAX = 52;
  var BTN_HEIGHT_STEP = 2;
  var BTN_WIDTH_MIN = 0;
  var BTN_WIDTH_MAX = 200;
  var BTN_WIDTH_STEP = 4;

  function getPageFile() {
    if (global.TGiPassTheme && TGiPassTheme.getCurrentPageFile) {
      return TGiPassTheme.getCurrentPageFile();
    }
    var path = window.location.pathname || '';
    var file = path.split('/').pop() || 'index.html';
    return decodeURIComponent(file || 'index.html');
  }

  function isDashboardPage() {
    return getPageFile() === DASHBOARD_PAGE;
  }

  function deepClone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function mainColsForNotify(notifyCols) {
    var n = parseInt(notifyCols, 10);
    if (isNaN(n)) return DEFAULT_SETTINGS.mainCols;
    return String(Math.max(1, DASHBOARD_GRID_COLS - n));
  }

  var VALID_CARD_COLS = ['2', '3', '4', '5'];

  function normalizeCardCols(value) {
    var cols = String(value == null ? DEFAULT_SETTINGS.cardCols : value);
    return VALID_CARD_COLS.indexOf(cols) >= 0 ? cols : DEFAULT_SETTINGS.cardCols;
  }

  function getGlobalCardCols() {
    if (!global.TGiPassTheme || typeof TGiPassTheme.getGlobalLayout !== 'function') return null;
    var layout = TGiPassTheme.getGlobalLayout(TGiPassTheme.loadStore());
    if (!layout || layout.cardCols == null) return null;
    return normalizeCardCols(layout.cardCols);
  }

  function syncDashboardCardColsFromGlobal(persist) {
    var globalCols = getGlobalCardCols();
    if (!globalCols) return null;
    var s = loadDashboardSettings();
    if (s.cardCols === globalCols) return globalCols;
    s.cardCols = globalCols;
    if (persist !== false) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeSettings(s)));
      } catch (e) { /* ignore */ }
    }
    return globalCols;
  }

  function lgColSuffix(n) {
    var cols = parseInt(n, 10);
    if (cols >= 1 && cols <= 12) return cols;
    return 9;
  }

  function applySplitColumnClasses(settings) {
    var split = document.querySelector('.tgipass-dashboard-split');
    var main = document.querySelector('.tgipass-dashboard-main');
    var notify = document.querySelector('.tgipass-notification-bar');
    if (split) {
      split.classList.add('row', 'g-3', 'align-items-start');
    }
    var mainN = lgColSuffix(settings.mainCols);
    var notifyN = lgColSuffix(settings.notifyCols);
    if (main) {
      main.className =
        'tgipass-dashboard-main col-12 col-lg-' + mainN + ' order-2 order-lg-1';
    }
    if (notify) {
      notify.className =
        'tgipass-notification-bar col-12 col-lg-' +
        notifyN +
        ' order-1 order-lg-2 card border-0 shadow-sm';
    }
  }

  function normalizeSettings(raw) {
    var s = deepClone(DEFAULT_SETTINGS);
    if (raw) Object.assign(s, raw);
    if (s.notifyCols === '2' || s.notifyCols === 2) s.notifyCols = '3';
    if (!s.cardOrder || !s.cardOrder.length) s.cardOrder = deepClone(DEFAULT_SETTINGS.cardOrder);
    s.mainCols = mainColsForNotify(s.notifyCols);
    if (s.menu !== 'horizontal' && s.menu !== 'vertical') s.menu = 'horizontal';
    s.cardCols = normalizeCardCols(s.cardCols);
    return s;
  }

  function migrateFromGlobalTheme() {
    if (!global.TGiPassTheme) return null;
    var layout = TGiPassTheme.getGlobalLayout(TGiPassTheme.loadStore());
    return normalizeSettings({
      menu: layout.menu,
      fontSize: layout.fontSize || '14',
      btnHeight: layout.btnHeight,
      btnMinWidth: layout.btnMinWidth,
      cardCols: layout.cardCols,
      notifyCols: (layout.notifyCols === '2' || layout.notifyCols === '4') ? '3' : layout.notifyCols,
      cardOrder: DEFAULT_SETTINGS.cardOrder
    });
  }

  function loadDashboardSettings() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return normalizeSettings(JSON.parse(raw));
    } catch (e) { /* ignore */ }
    return migrateFromGlobalTheme() || deepClone(DEFAULT_SETTINGS);
  }

  function saveDashboardSettings(settings) {
    var s = normalizeSettings(settings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('tgipass-dashboard-settings-changed'));
      window.dispatchEvent(new CustomEvent('tgipass-theme-applied'));
    }
    return s;
  }

  function applyCardOrder(order) {
    var grid = document.querySelector('.maindashboardcard');
    if (!grid || !order) return;
    order.forEach(function (id, index) {
      var el = grid.querySelector('[data-tgipass-card-id="' + id + '"]');
      if (el) {
        el.style.order = String(index);
        grid.appendChild(el);
      }
    });
  }

  function applyForCurrentPage() {
    var root = document.documentElement;
    var isDash = isDashboardPage();

    if (!isDash) {
      root.removeAttribute('data-tgipass-dashboard-page');
      if (document.body) {
        document.body.removeAttribute('data-tgipass-dashboard-page');
      }
      return loadDashboardSettings();
    }

    var s = loadDashboardSettings();

    root.setAttribute('data-tgipass-dashboard-page', 'true');
    var menuLayout = s.menu;
    if (global.TGiPassTheme && typeof global.TGiPassTheme.getGlobalLayout === 'function') {
      var gMenu = TGiPassTheme.getGlobalLayout(TGiPassTheme.loadStore()).menu;
      if (gMenu === 'horizontal' || gMenu === 'vertical') menuLayout = gMenu;
    }
    root.setAttribute('data-tgipass-menu-layout', menuLayout);
    if (document.body) {
      document.body.setAttribute('data-tgipass-dashboard-page', 'true');
      document.body.setAttribute('data-tgipass-menu-layout', menuLayout);
    }

    root.style.setProperty('--tgipass-dash-font-size', s.fontSize + 'px');
    root.style.setProperty('--tgipass-dash-btn-height', s.btnHeight + 'px');
    root.style.setProperty(
      '--tgipass-dash-btn-min-width',
      s.btnMinWidth === '0' || s.btnMinWidth === 0 ? 'auto' : s.btnMinWidth + 'px'
    );
    var cardCols = getGlobalCardCols() || normalizeCardCols(s.cardCols);
    root.style.setProperty('--tgipass-dash-card-cols', cardCols);
    root.style.setProperty('--tgipass-card-cols', cardCols);
    root.style.setProperty('--tgipass-dashboard-grid-cols', String(DASHBOARD_GRID_COLS));
    root.style.setProperty('--tgipass-notify-cols', s.notifyCols);
    root.style.setProperty('--tgipass-main-cols', s.mainCols);
    root.setAttribute('data-tgipass-card-cols', cardCols);
    if (document.body) document.body.setAttribute('data-tgipass-card-cols', cardCols);

    var grid = document.querySelector('.maindashboardcard');
    if (grid) {
      grid.style.setProperty('--tgipass-dash-card-cols', cardCols);
      grid.style.setProperty('--tgipass-card-cols', cardCols);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function onReady() {
        applyCardOrder(s.cardOrder);
        applySplitColumnClasses(s);
      });
    } else {
      applyCardOrder(s.cardOrder);
      applySplitColumnClasses(s);
    }

    return s;
  }

  function updateSetting(key, value) {
    var s = loadDashboardSettings();
    if (key === 'cardCols') value = normalizeCardCols(value);
    s[key] = String(value);
    if (key === 'notifyCols') s.mainCols = mainColsForNotify(value);
    saveDashboardSettings(s);
    if (isDashboardPage()) applyForCurrentPage();
    return s;
  }

  function adjustButtonHeight(delta) {
    var s = loadDashboardSettings();
    var h = parseInt(s.btnHeight, 10) || 36;
    h = Math.min(BTN_HEIGHT_MAX, Math.max(BTN_HEIGHT_MIN, h + delta * BTN_HEIGHT_STEP));
    return updateSetting('btnHeight', String(h));
  }

  function adjustButtonWidth(delta) {
    var s = loadDashboardSettings();
    var w = parseInt(s.btnMinWidth, 10);
    if (isNaN(w)) w = 0;
    w = Math.min(BTN_WIDTH_MAX, Math.max(BTN_WIDTH_MIN, w + delta * BTN_WIDTH_STEP));
    return updateSetting('btnMinWidth', String(w));
  }

  function moveCard(cardId, direction) {
    var s = loadDashboardSettings();
    var order = s.cardOrder.slice();
    var idx = order.indexOf(cardId);
    if (idx === -1) return s;
    var next = idx + direction;
    if (next < 0 || next >= order.length) return s;
    var tmp = order[next];
    order[next] = order[idx];
    order[idx] = tmp;
    s.cardOrder = order;
    saveDashboardSettings(s);
    if (isDashboardPage()) applyCardOrder(order);
    return s;
  }

  function resetDashboardSettings() {
    saveDashboardSettings(deepClone(DEFAULT_SETTINGS));
    return applyForCurrentPage();
  }

  var THEME_STORAGE_KEY = 'tgipass-theme-v2';

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', function (e) {
      if (!isDashboardPage()) return;
      if (e.key === STORAGE_KEY || e.key === THEME_STORAGE_KEY) {
        syncDashboardCardColsFromGlobal(true);
        applyForCurrentPage();
      }
    });
    window.addEventListener('tgipass-dashboard-settings-changed', function () {
      if (isDashboardPage()) applyForCurrentPage();
    });
    window.addEventListener('tgipass-theme-applied', function () {
      if (isDashboardPage()) {
        syncDashboardCardColsFromGlobal(true);
        applyForCurrentPage();
      }
    });
  }

  global.TGiPassDashboardSettings = {
    DASHBOARD_PAGE: DASHBOARD_PAGE,
    DASHBOARD_GRID_COLS: DASHBOARD_GRID_COLS,
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    FONT_SIZE_OPTIONS: FONT_SIZE_OPTIONS,
    MENU_LAYOUT_OPTIONS: MENU_LAYOUT_OPTIONS,
    CARD_COL_OPTIONS: CARD_COL_OPTIONS,
    NOTIFY_COL_OPTIONS: NOTIFY_COL_OPTIONS,
    CARD_CATALOG: CARD_CATALOG,
    BTN_HEIGHT_MIN: BTN_HEIGHT_MIN,
    BTN_HEIGHT_MAX: BTN_HEIGHT_MAX,
    BTN_HEIGHT_STEP: BTN_HEIGHT_STEP,
    BTN_WIDTH_MIN: BTN_WIDTH_MIN,
    BTN_WIDTH_MAX: BTN_WIDTH_MAX,
    BTN_WIDTH_STEP: BTN_WIDTH_STEP,
    loadDashboardSettings: loadDashboardSettings,
    saveDashboardSettings: saveDashboardSettings,
    applyForCurrentPage: applyForCurrentPage,
    updateSetting: updateSetting,
    adjustButtonHeight: adjustButtonHeight,
    adjustButtonWidth: adjustButtonWidth,
    moveCard: moveCard,
    resetDashboardSettings: resetDashboardSettings,
    isDashboardPage: isDashboardPage,
    applyCardOrder: applyCardOrder,
    normalizeCardCols: normalizeCardCols,
    syncDashboardCardColsFromGlobal: syncDashboardCardColsFromGlobal
  };

  applyForCurrentPage();
})(window);