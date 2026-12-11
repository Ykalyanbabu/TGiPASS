/**
 * Dynamic UI — application theme preview cards & wiring.
 */
(function (global) {
  'use strict';

  function toast(msg) {
    if (typeof global.showDuToast === 'function') {
      global.showDuToast(msg);
      return;
    }
    var el = document.getElementById('du-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  function renderAppThemeCards() {
    var grid = document.getElementById('du-app-theme-grid');
    if (!grid || !global.TGiPassAppThemePresets || !global.TGiPassTheme) return;

    var selected = TGiPassTheme.getAppThemePresetId();
    var order = TGiPassAppThemePresets.ORDER;

    grid.innerHTML = order.map(function (id) {
      var p = TGiPassAppThemePresets.getPreset(id);
      var isSel = id === selected;
      var nav = p.nav || {};
      var previewGrad =
        'linear-gradient(135deg,' +
        (nav.topnavBg || p.swatches[0] || '#ccc') +
        ' 0%,' +
        (nav.topnavBgVia || p.swatches[1] || p.swatches[0] || '#999') +
        ' 52%,' +
        (nav.topnavBgEnd || p.swatches[2] || '#fff') +
        ' 100%)';
      var sw = (p.swatches || []).map(function (c) {
        return '<span class="du-app-theme-card__swatch" style="background:' + c + '" aria-hidden="true"></span>';
      }).join('');
      return (
        '<button type="button" class="du-app-theme-card' + (isSel ? ' is-selected' : '') + '"' +
        ' data-app-theme="' + id + '" aria-pressed="' + (isSel ? 'true' : 'false') + '">' +
        '<span class="du-app-theme-card__check" aria-hidden="true">✓</span>' +
        '<span class="du-app-theme-card__preview" style="background:' + previewGrad + '"></span>' +
        '<span class="du-app-theme-card__body">' +
        '<span class="du-app-theme-card__title">' + p.label + '</span>' +
        '<span class="du-app-theme-card__tag">' + p.tagline + '</span>' +
        '<span class="du-app-theme-card__swatches">' + sw + '</span>' +
        '</span></button>'
      );
    }).join('');
  }

  function syncSelection() {
    if (!global.TGiPassTheme) return;
    var selected = TGiPassTheme.getAppThemePresetId();
    document.querySelectorAll('.du-app-theme-card[data-app-theme]').forEach(function (btn) {
      var on = btn.getAttribute('data-app-theme') === selected;
      btn.classList.toggle('is-selected', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function syncColorSchemeUi() {
    if (!global.TGiPassColorScheme) return;
    var scheme = TGiPassColorScheme.getScheme();
    var lightBtn = document.getElementById('du-color-scheme-light');
    var darkBtn = document.getElementById('du-color-scheme-dark');
    if (lightBtn) {
      var onLight = scheme === 'light';
      lightBtn.classList.toggle('is-active', onLight);
      lightBtn.setAttribute('aria-pressed', onLight ? 'true' : 'false');
    }
    if (darkBtn) {
      var onDark = scheme === 'dark';
      darkBtn.classList.toggle('is-active', onDark);
      darkBtn.setAttribute('aria-pressed', onDark ? 'true' : 'false');
    }
  }

  function wireColorSchemeControls() {
    var group = document.getElementById('du-color-scheme-group');
    if (!group || !global.TGiPassColorScheme) return;

    if (!group.getAttribute('data-wired')) {
      group.setAttribute('data-wired', '1');
      group.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-color-scheme]');
        if (!btn || !global.TGiPassColorScheme) return;
        var scheme = btn.getAttribute('data-color-scheme');
        TGiPassColorScheme.setColorScheme(scheme);
        syncColorSchemeUi();
        toast(scheme === 'dark' ? 'Dark mode on' : 'Light mode on');
      });
    }

    syncColorSchemeUi();

    if (!global.__tgipassColorSchemeUiGlobalWired) {
      global.__tgipassColorSchemeUiGlobalWired = true;
      window.addEventListener('tgipass-color-scheme-changed', syncColorSchemeUi);
      window.addEventListener('storage', function (e) {
        if (global.TGiPassColorScheme && e.key === TGiPassColorScheme.STORAGE_KEY) {
          syncColorSchemeUi();
        }
      });
    }
  }

  function wireAppThemeGridControls() {
    var grid = document.getElementById('du-app-theme-grid');
    if (!grid || !global.TGiPassTheme || !global.TGiPassAppThemePresets) return;

    if (!grid.getAttribute('data-wired')) {
      grid.setAttribute('data-wired', '1');
      grid.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-app-theme]');
        if (!btn || !global.TGiPassTheme) return;
        var id = btn.getAttribute('data-app-theme');
        TGiPassTheme.applyAppThemePreset(id);
        syncSelection();
        toast(TGiPassAppThemePresets.getPreset(id).label + ' applied');
      });

      var resetBtn = document.getElementById('du-reset-app-theme-btn');
      if (resetBtn && !resetBtn.getAttribute('data-wired')) {
        resetBtn.setAttribute('data-wired', '1');
        resetBtn.addEventListener('click', function () {
          if (!global.TGiPassTheme) return;
          TGiPassTheme.resetAppThemePreset();
          renderAppThemeCards();
          syncSelection();
          toast('Application theme reset to Default');
        });
      }

      if (!global.__tgipassAppThemeStorageWired) {
        global.__tgipassAppThemeStorageWired = true;
        window.addEventListener('tgipass-theme-applied', syncSelection);
        window.addEventListener('storage', function (e) {
          if (
            !global.TGiPassTheme ||
            (e.key !== TGiPassTheme.APP_THEME_PRESET_KEY && e.key !== TGiPassTheme.STORAGE_KEY)
          ) {
            return;
          }
          syncSelection();
          renderAppThemeCards();
        });
      }
    }

    renderAppThemeCards();
    syncSelection();
  }

  function wireAppThemeControls() {
    wireColorSchemeControls();
    wireAppThemeGridControls();
  }

  function autoInitWhenReady() {
    var hasGrid = document.getElementById('du-app-theme-grid');
    var hasScheme = document.getElementById('du-color-scheme-group');
    if (!hasGrid && !hasScheme) return;

    if (hasScheme && !global.TGiPassColorScheme) {
      window.setTimeout(autoInitWhenReady, 150);
      return;
    }
    if (hasGrid && (!global.TGiPassTheme || !global.TGiPassAppThemePresets)) {
      window.setTimeout(autoInitWhenReady, 150);
      return;
    }
    wireAppThemeControls();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoInitWhenReady);
  } else {
    autoInitWhenReady();
  }

  global.TGiPassAppThemeUI = {
    wireAppThemeControls: wireAppThemeControls,
    wireColorSchemeControls: wireColorSchemeControls,
    renderAppThemeCards: renderAppThemeCards,
    syncSelection: syncSelection,
    syncColorSchemeUi: syncColorSchemeUi
  };
})(window);