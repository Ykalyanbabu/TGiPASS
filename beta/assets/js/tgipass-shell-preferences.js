/**
 * Portal shell preferences: layout modes, theme, sidebar, profile avatar, layout position.
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'tgipass-shell-preferences-v1';
  var DEFAULT_AVATAR = 'assets/images/avatar/avatar1.webp';
  var MAX_AVATAR_BYTES = 512000;

  var SHELL_LAYOUTS = [
    { id: 'vertical', label: 'Vertical Layout', menu: 'vertical' },
    { id: 'horizontal', label: 'Horizontal Layout', menu: 'horizontal' },
    { id: 'two-column', label: 'Two Column Layout', menu: 'horizontal' },
    { id: 'semi-box', label: 'Semi Box Layout', menu: 'vertical' }
  ];

  var DEFAULT_PREFS = {
    shellLayout: 'horizontal',
    colorScheme: 'light',
    appTheme: 'blue',
    sidebarVisible: 'show',
    layoutPosition: 'fixed',
    profileAvatar: DEFAULT_AVATAR
  };

  function deepClone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function loadPrefs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return Object.assign(deepClone(DEFAULT_PREFS), JSON.parse(raw));
    } catch (e) { /* ignore */ }
    return deepClone(DEFAULT_PREFS);
  }

  function savePrefs(prefs) {
    var p = Object.assign(deepClone(DEFAULT_PREFS), prefs);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('tgipass-shell-preferences-changed'));
    }
    return p;
  }

  function shellLayoutMeta(id) {
    for (var i = 0; i < SHELL_LAYOUTS.length; i++) {
      if (SHELL_LAYOUTS[i].id === id) return SHELL_LAYOUTS[i];
    }
    return SHELL_LAYOUTS[1];
  }

  function applySidebarWidth(prefs) {
    var root = document.documentElement;
    var show = prefs.sidebarVisible !== 'hide';
    var layout = prefs.shellLayout;
    var width = '0px';

    if (show && (layout === 'two-column' || layout === 'semi-box')) {
      width = '260px';
    }

    root.style.setProperty('--app-sidebar-width', width);
    if (show && width !== '0px') {
      root.setAttribute('data-app-sidebar', 'full');
    }
  }

  function ensureSidebarProfile() {
    var menubar = document.querySelector('.app-menubar');
    if (!menubar) return null;
    var block = menubar.querySelector('.tgipass-sidebar-profile');
    if (!block) {
      block = document.createElement('div');
      block.className = 'tgipass-sidebar-profile';
      block.setAttribute('id', 'tgipass-sidebar-profile');
      block.innerHTML =
        '<img class="tgipass-sidebar-profile__avatar" alt="User profile" width="48" height="48">' +
        '<div class="tgipass-sidebar-profile__meta">' +
        '<span class="tgipass-sidebar-profile__name">Portal User</span>' +
        '<span class="tgipass-sidebar-profile__role small text-muted">TGiPASS</span></div>';
      var footer = menubar.querySelector('.app-footer');
      if (footer) menubar.insertBefore(block, footer);
      else menubar.appendChild(block);
    }
    return block;
  }

  function applyProfileAvatar(src) {
    var block = ensureSidebarProfile();
    if (!block) return;
    var img = block.querySelector('.tgipass-sidebar-profile__avatar');
    if (img) {
      img.src = src || DEFAULT_AVATAR;
    }
    var headerImgs = document.querySelectorAll('.app-header .avatar img');
    headerImgs.forEach(function (el) {
      el.src = src || DEFAULT_AVATAR;
    });
  }

  function applyShellPreferences(prefs) {
    prefs = prefs || loadPrefs();
    var root = document.documentElement;
    var meta = shellLayoutMeta(prefs.shellLayout);

    root.setAttribute('data-tgipass-shell-layout', prefs.shellLayout);
    root.setAttribute('data-tgipass-sidebar-visible', prefs.sidebarVisible);
    root.setAttribute('data-tgipass-layout-position', prefs.layoutPosition);
    if (global.TGiPassColorScheme) {
      var scheme = TGiPassColorScheme.getScheme();
      root.setAttribute('data-bs-theme', scheme);
      root.setAttribute('data-tgipass-color-scheme', scheme);
    } else {
      root.setAttribute('data-bs-theme', prefs.colorScheme === 'dark' ? 'dark' : 'light');
    }
    root.setAttribute('data-color-theme', prefs.appTheme === 'green' ? 'green' : 'blue');

    root.setAttribute('data-tgipass-menu-layout', meta.menu);
    if (document.body) document.body.setAttribute('data-tgipass-menu-layout', meta.menu);

    applySidebarWidth(prefs);
    applyProfileAvatar(prefs.profileAvatar);

    var menubar = document.querySelector('.app-menubar');
    if (menubar) {
      menubar.setAttribute('aria-hidden', prefs.sidebarVisible === 'hide' ? 'true' : 'false');
    }

    return prefs;
  }

  function updatePref(key, value) {
    var p = loadPrefs();
    p[key] = value;
    savePrefs(p);
    return applyShellPreferences(p);
  }

  function setShellLayout(layoutId) {
    var meta = shellLayoutMeta(layoutId);
    var p = loadPrefs();
    p.shellLayout = layoutId;
    savePrefs(p);
    if (global.TGiPassTheme) {
      TGiPassTheme.updateMenuLayout({ type: 'global' }, meta.menu);
    }
    return applyShellPreferences(p);
  }

  function resetShellPreferences() {
    savePrefs(deepClone(DEFAULT_PREFS));
    if (global.TGiPassTheme) {
      TGiPassTheme.updateMenuLayout({ type: 'global' }, DEFAULT_PREFS.shellLayout === 'vertical' ? 'vertical' : 'horizontal');
    }
    return applyShellPreferences(loadPrefs());
  }

  function renderLayoutThumbnails(container, selectedId) {
    if (!container) return;
    container.innerHTML = SHELL_LAYOUTS.map(function (item) {
      var selected = item.id === selectedId ? ' is-selected' : '';
      var thumbClass = 'du-shell-thumb du-shell-thumb--' + item.id;
      return (
        '<button type="button" class="du-shell-layout-option' + selected + '" data-shell-layout="' + item.id + '" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
          '<span class="du-shell-layout-option__check" aria-hidden="true">✓</span>' +
          '<span class="' + thumbClass + '" aria-hidden="true"></span>' +
          '<span class="du-shell-layout-option__label">' + item.label + '</span>' +
        '</button>'
      );
    }).join('');
  }

  function syncShellPanelUI() {
    var prefs = loadPrefs();
    renderLayoutThumbnails(document.getElementById('du-shell-layout-grid'), prefs.shellLayout);

    var hiddenMenu = document.getElementById('du-menu-layout');
    if (hiddenMenu) {
      hiddenMenu.value = shellLayoutMeta(prefs.shellLayout).menu;
    }

    var scheme = document.getElementById('du-color-scheme');
    if (scheme) scheme.value = prefs.colorScheme;

    var theme = document.getElementById('du-app-theme');
    if (theme) theme.value = prefs.appTheme;

    var vis = document.getElementById('du-sidebar-visible');
    if (vis) vis.value = prefs.sidebarVisible;

    var pos = document.getElementById('du-layout-position');
    if (pos) pos.value = prefs.layoutPosition;

    var preview = document.getElementById('du-profile-avatar-preview');
    if (preview) preview.src = prefs.profileAvatar || DEFAULT_AVATAR;
  }

  function wirePanelControls() {
    var grid = document.getElementById('du-shell-layout-grid');
    if (grid && !grid.getAttribute('data-wired')) {
      grid.setAttribute('data-wired', '1');
      grid.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-shell-layout]');
        if (!btn) return;
        setShellLayout(btn.getAttribute('data-shell-layout'));
        syncShellPanelUI();
        toast('Layout updated');
      });
    }

    var scheme = document.getElementById('du-color-scheme');
    if (scheme && !scheme.getAttribute('data-wired')) {
      scheme.setAttribute('data-wired', '1');
      scheme.addEventListener('change', function () {
        updatePref('colorScheme', scheme.value);
        if (global.TGiPassColorScheme) {
          TGiPassColorScheme.setColorScheme(scheme.value);
        }
        toast('Color scheme: ' + scheme.value);
      });
    }

    var theme = document.getElementById('du-app-theme');
    if (theme && !theme.getAttribute('data-wired')) {
      theme.setAttribute('data-wired', '1');
      theme.addEventListener('change', function () {
        updatePref('appTheme', theme.value);
        toast('Theme color updated');
      });
    }

    var vis = document.getElementById('du-sidebar-visible');
    if (vis && !vis.getAttribute('data-wired')) {
      vis.setAttribute('data-wired', '1');
      vis.addEventListener('change', function () {
        updatePref('sidebarVisible', vis.value);
        syncShellPanelUI();
        toast(vis.value === 'hide' ? 'Sidebar hidden' : 'Sidebar shown');
      });
    }

    var pos = document.getElementById('du-layout-position');
    if (pos && !pos.getAttribute('data-wired')) {
      pos.setAttribute('data-wired', '1');
      pos.addEventListener('change', function () {
        updatePref('layoutPosition', pos.value);
        toast('Layout position: ' + pos.value);
      });
    }

    var file = document.getElementById('du-profile-avatar-file');
    if (file && !file.getAttribute('data-wired')) {
      file.setAttribute('data-wired', '1');
      file.addEventListener('change', function () {
        var f = file.files && file.files[0];
        if (!f) return;
        if (f.size > MAX_AVATAR_BYTES) {
          toast('Image too large (max 500 KB)');
          file.value = '';
          return;
        }
        var reader = new FileReader();
        reader.onload = function () {
          updatePref('profileAvatar', reader.result);
          syncShellPanelUI();
          toast('Profile avatar updated');
        };
        reader.readAsDataURL(f);
      });
    }

    var useDefault = document.getElementById('du-profile-avatar-default');
    if (useDefault && !useDefault.getAttribute('data-wired')) {
      useDefault.setAttribute('data-wired', '1');
      useDefault.addEventListener('click', function () {
        updatePref('profileAvatar', DEFAULT_AVATAR);
        syncShellPanelUI();
        toast('Avatar reset to default');
      });
    }

    var resetShell = document.getElementById('du-reset-shell-btn');
    if (resetShell && !resetShell.getAttribute('data-wired')) {
      resetShell.setAttribute('data-wired', '1');
      resetShell.addEventListener('click', function () {
        if (!confirm('Reset layout, theme, sidebar, and profile settings to defaults?')) return;
        resetShellPreferences();
        syncShellPanelUI();
        toast('Shell settings reset');
      });
    }

    syncShellPanelUI();
  }

  function toast(msg) {
    if (typeof window.showDuToast === 'function') {
      window.showDuToast(msg);
      return;
    }
    var el = document.getElementById('du-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', function (e) {
      if (e.key === STORAGE_KEY) applyShellPreferences();
    });
  }

  function init() {
    applyShellPreferences(loadPrefs());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.TGiPassShellPreferences = {
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_PREFS: DEFAULT_PREFS,
    SHELL_LAYOUTS: SHELL_LAYOUTS,
    loadPrefs: loadPrefs,
    savePrefs: savePrefs,
    applyShellPreferences: applyShellPreferences,
    updatePref: updatePref,
    setShellLayout: setShellLayout,
    resetShellPreferences: resetShellPreferences,
    wirePanelControls: wirePanelControls,
    syncShellPanelUI: syncShellPanelUI,
    DEFAULT_AVATAR: DEFAULT_AVATAR
  };
})(window);