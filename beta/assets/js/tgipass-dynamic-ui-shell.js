/**
 * Floating Dynamic UI panel — available on all portal pages.
 */
(function (global) {
  'use strict';

  var PARTIAL = 'assets/partials/dynamicui-panel.html';
  var STORAGE_OPEN = 'tgipass-du-panel-open';
  var mounted = false;
  var contentLoaded = false;

  function isDynamicUiPage() {
    return document.body && document.body.classList.contains('dynamicui-page');
  }

  function scriptBase() {
    var s = document.querySelector('script[src*="appSettings.js"]');
    if (!s || !s.src) return '';
    return s.src.replace(/assets\/js\/appSettings\.js.*$/, '');
  }

  function loadScript(src, next) {
    if (document.querySelector('script[src="' + src + '"]')) {
      if (typeof next === 'function') next();
      return;
    }
    var el = document.createElement('script');
    el.src = src;
    el.async = false;
    el.onload = function () { if (typeof next === 'function') next(); };
    el.onerror = function () { if (typeof next === 'function') next(); };
    document.head.appendChild(el);
  }

  function ensureAppThemeUi(done) {
    function afterUi() {
      if (typeof done === 'function') done();
    }
    function afterPresets() {
      if (global.TGiPassAppThemeUI) {
        afterUi();
        return;
      }
      loadScript('assets/js/tgipass-app-theme-ui.js', afterUi);
    }
    function afterColorScheme() {
      if (global.TGiPassAppThemePresets) {
        afterPresets();
        return;
      }
      loadScript('assets/js/tgipass-app-theme-presets.js', afterPresets);
    }
    if (global.TGiPassColorScheme) {
      afterColorScheme();
      return;
    }
    loadScript('assets/js/tgipass-color-scheme.js', afterColorScheme);
  }

  function ensureDependencies(done) {
    function afterScanner() {
      loadScript('assets/js/dynamicui.js', function () {
        ensureAppThemeUi(done);
      });
    }
    if (global.TGiPassPageScanner) {
      afterScanner();
      return;
    }
    loadScript('assets/js/tgipass-page-scanner.js', afterScanner);
  }

  function createShell() {
    if (mounted) return;
    mounted = true;

    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'tgipass-du-fab';
    fab.id = 'tgipass-du-fab';
    fab.title = 'Open Dynamic UI customization';
    fab.setAttribute('aria-label', 'Open Dynamic UI customization panel');
    fab.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.794-.437-1.047-.23-.224-.522-.397-.867-.512A5 5 0 0 0 17 13a5 5 0 1 0-5-5"/></svg>';

    var backdrop = document.createElement('div');
    backdrop.className = 'tgipass-du-backdrop';
    backdrop.id = 'tgipass-du-backdrop';

    var panel = document.createElement('aside');
    panel.className = 'tgipass-du-panel';
    panel.id = 'tgipass-du-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Dynamic UI customization');
    panel.innerHTML =
      '<header class="tgipass-du-panel__header">' +
        '<div>' +
          '<h2 class="tgipass-du-panel__title">Dynamic UI</h2>' +
          '<p class="tgipass-du-panel__subtitle">Centralized theme &amp; layout controls</p>' +
        '</div>' +
        '<div class="tgipass-du-panel__actions">' +
          '<button type="button" class="tgipass-du-panel__btn" id="tgipass-du-minimize" title="Minimize" aria-label="Minimize panel">−</button>' +
          '<button type="button" class="tgipass-du-panel__btn" id="tgipass-du-maximize" title="Maximize" aria-label="Maximize panel">⤢</button>' +
          '<button type="button" class="tgipass-du-panel__btn" id="tgipass-du-close" title="Close" aria-label="Close panel">×</button>' +
        '</div>' +
      '</header>' +
      '<div class="tgipass-du-panel__body" id="tgipass-du-panel-body"></div>';

    document.body.appendChild(backdrop);
    document.body.appendChild(panel);
    document.body.appendChild(fab);
    if (!document.getElementById('du-toast')) {
      var toast = document.createElement('div');
      toast.className = 'du-toast';
      toast.id = 'du-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }

    if (global.lucide && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }

    fab.addEventListener('click', openPanel);
    backdrop.addEventListener('click', closePanel);
    document.getElementById('tgipass-du-close').addEventListener('click', closePanel);
    document.getElementById('tgipass-du-minimize').addEventListener('click', toggleMinimize);
    document.getElementById('tgipass-du-maximize').addEventListener('click', toggleMaximize);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) closePanel();
    });

    try {
      if (sessionStorage.getItem(STORAGE_OPEN) === '1') {
        openPanel();
      }
    } catch (eOpen) { /* ignore */ }
  }

  function toggleMinimize() {
    var panel = document.getElementById('tgipass-du-panel');
    if (!panel) return;
    panel.classList.toggle('is-minimized');
    panel.classList.remove('is-maximized');
  }

  function toggleMaximize() {
    var panel = document.getElementById('tgipass-du-panel');
    if (!panel) return;
    panel.classList.toggle('is-maximized');
    panel.classList.remove('is-minimized');
  }

  function loadPanelContent(next) {
    if (contentLoaded) {
      if (typeof next === 'function') next();
      return;
    }
    var body = document.getElementById('tgipass-du-panel-body');
    if (!body) return;

    var url = PARTIAL;
    var base = scriptBase();
    if (base && url.indexOf('http') !== 0) {
      url = base + PARTIAL;
    }

    fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('partial');
        return res.text();
      })
      .then(function (html) {
        body.innerHTML = html;
        contentLoaded = true;
        initSectionNav(body);
        if (global.lucide && typeof lucide.createIcons === 'function') {
          lucide.createIcons({ nodes: [body] });
        }
        if (global.TGiPassAppThemeUI && typeof TGiPassAppThemeUI.wireAppThemeControls === 'function') {
          TGiPassAppThemeUI.wireAppThemeControls();
        }
        if (typeof next === 'function') next();
      })
      .catch(function () {
        body.innerHTML =
          '<p class="text-danger small mb-0">Could not load Dynamic UI panel. Open via a local web server.</p>';
      });
  }

  function initSectionNav(root) {
    root.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-du-scroll]');
      if (!btn) return;
      var id = btn.getAttribute('data-du-scroll');
      var target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function bootDynamicUi() {
    ensureDependencies(function () {
      if (global.TGiPassDynamicUI && typeof TGiPassDynamicUI.resetBootState === 'function') {
        TGiPassDynamicUI.resetBootState();
      }
      if (global.TGiPassDynamicUI && typeof TGiPassDynamicUI.boot === 'function') {
        TGiPassDynamicUI.boot({ preferCurrentPage: true });
      }
      if (global.TGiPassAppThemeUI && typeof TGiPassAppThemeUI.wireAppThemeControls === 'function') {
        TGiPassAppThemeUI.wireAppThemeControls();
      }
      if (global.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
      }
    });
  }

  function dynamicUiCustomizationHost() {
    return document.getElementById('du-page-customization-host');
  }

  function openPanelFromDynamicUiPage() {
    var panel = document.getElementById('tgipass-du-panel');
    var backdrop = document.getElementById('tgipass-du-backdrop');
    var body = document.getElementById('tgipass-du-panel-body');
    var host = dynamicUiCustomizationHost();
    if (!panel || !body || !host) return;

    panel.classList.add('is-open', 'is-maximized');
    panel.classList.remove('is-minimized');
    if (backdrop) backdrop.classList.add('is-open');
    document.body.classList.add('tgipass-du-panel-open');

    if (!body.contains(host)) {
      body.appendChild(host);
    }

    ensureDependencies(function () {
      if (global.TGiPassAppThemeUI && typeof TGiPassAppThemeUI.wireAppThemeControls === 'function') {
        TGiPassAppThemeUI.wireAppThemeControls();
      }
      if (global.TGiPassShellPreferences && typeof TGiPassShellPreferences.wirePanelControls === 'function') {
        TGiPassShellPreferences.wirePanelControls();
      }
      if (global.TGiPassDynamicUI && !global.__tgipassDynamicUiBooted) {
        TGiPassDynamicUI.boot({ preferCurrentPage: false });
      }
      if (global.lucide && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
      }
    });

    try { sessionStorage.setItem(STORAGE_OPEN, '1'); } catch (eS) { /* ignore */ }
  }

  function openPanel() {
    if (!document.getElementById('tgipass-du-panel')) createShell();
    if (isDynamicUiPage() && dynamicUiCustomizationHost()) {
      openPanelFromDynamicUiPage();
      return;
    }

    var panel = document.getElementById('tgipass-du-panel');
    var backdrop = document.getElementById('tgipass-du-backdrop');
    if (!panel) return;
    loadPanelContent(bootDynamicUi);
    panel.classList.add('is-open');
    if (backdrop) backdrop.classList.add('is-open');
    document.body.classList.add('tgipass-du-panel-open');
    try { sessionStorage.setItem(STORAGE_OPEN, '1'); } catch (eS) { /* ignore */ }
  }

  function closePanel() {
    var panel = document.getElementById('tgipass-du-panel');
    var backdrop = document.getElementById('tgipass-du-backdrop');
    if (isDynamicUiPage()) {
      var host = dynamicUiCustomizationHost();
      var mount = document.getElementById('du-page-customization-mount');
      if (host && mount && panel && panel.contains(host)) {
        mount.appendChild(host);
      }
      document.body.classList.remove('tgipass-du-panel-open');
    }
    if (panel) panel.classList.remove('is-open', 'is-minimized', 'is-maximized');
    if (backdrop) backdrop.classList.remove('is-open');
    if (!isDynamicUiPage()) document.body.classList.remove('tgipass-du-panel-open');
    try { sessionStorage.setItem(STORAGE_OPEN, '0'); } catch (eC) { /* ignore */ }
  }

  function init() {
    createShell();

    if (isDynamicUiPage()) {
      var openBtn = document.getElementById('du-open-panel-page-btn');
      if (openBtn && !openBtn.getAttribute('data-wired')) {
        openBtn.setAttribute('data-wired', '1');
        openBtn.addEventListener('click', openPanel);
      }
      try {
        if (sessionStorage.getItem(STORAGE_OPEN) === '1') {
          openPanelFromDynamicUiPage();
        }
      } catch (eDu) { /* ignore */ }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.TGiPassDynamicUIShell = {
    open: openPanel,
    close: closePanel,
    createShell: createShell
  };
})(window);