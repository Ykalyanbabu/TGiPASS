/**
 * Application theme presets for Dynamic UI (Default, Corporate, Galaxy, Modern, Classic, Vintage).
 */
(function (global) {
  'use strict';

  var ORDER = ['default', 'corporate', 'galaxy', 'modern', 'classic', 'vintage'];

  function makePreset(meta, nav, buttonsPatch, formsPatch, surfaces) {
    return {
      id: meta.id,
      label: meta.label,
      tagline: meta.tagline,
      swatches: meta.swatches,
      nav: nav,
      buttonsPatch: buttonsPatch,
      formsPatch: formsPatch,
      surfaces: surfaces
    };
  }

  var PRESETS = {
    default: makePreset(
      {
        id: 'default',
        label: 'Default Theme',
        tagline: 'TGiPASS teal',
        swatches: ['#0D919C', '#034C52', '#EBF3F4']
      },
      {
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
      {},
      {},
      {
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
    ),
    corporate: makePreset(
      {
        id: 'corporate',
        label: 'Corporate Theme',
        tagline: 'Navy & professional blue',
        swatches: ['#1e3a5f', '#2563eb', '#f1f5f9']
      },
      {
        topnavBg: '#1e3a5f',
        topnavBgEnd: '#0f172a',
        menubarBg: '#f8fafc',
        menuLink: '#f8fafc',
        menuHoverBg: '#dbeafe',
        menuActiveBg: '#bfdbfe',
        menuHoverText: '#1d4ed8',
        menuActiveText: '#1e40af',
        submenuBg: '#ffffff'
      },
      {
        primary: { bg: '#2563eb', color: '#ffffff', border: '#2563eb' },
        secondary: { bg: '#64748b', color: '#ffffff', border: '#64748b' },
        info: { bg: '#0ea5e9', color: '#ffffff', border: '#0ea5e9' },
        dark: { bg: '#0f172a', color: '#ffffff', border: '#0f172a' },
        light: { bg: '#e2e8f0', color: '#0f172a', border: '#e2e8f0' }
      },
      {
        input: { focusBorder: '#2563eb' },
        select: { focusBorder: '#2563eb' },
        check: { checkedBg: '#2563eb' }
      },
      {
        bodyBg: '#f1f5f9',
        cardBg: '#ffffff',
        cardBorder: '#cbd5e1',
        text: '#0f172a',
        muted: '#64748b',
        link: '#2563eb',
        headerBg: '#ffffff',
        tableStripe: '#e2e8f0',
        icon: '#334155'
      }
    ),
    galaxy: makePreset(
      {
        id: 'galaxy',
        label: 'Galaxy Theme',
        tagline: 'Deep space violet',
        swatches: ['#4c1d95', '#a78bfa', '#1e1b4b']
      },
      {
        topnavBg: '#4c1d95',
        topnavBgEnd: '#1e1b4b',
        menubarBg: '#312e81',
        menuLink: '#ede9fe',
        menuHoverBg: 'rgba(167, 139, 250, 0.25)',
        menuActiveBg: 'rgba(139, 92, 246, 0.35)',
        menuHoverText: '#e9d5ff',
        menuActiveText: '#f5f3ff',
        submenuBg: '#312e81'
      },
      {
        primary: { bg: '#8b5cf6', color: '#ffffff', border: '#8b5cf6' },
        secondary: { bg: '#22d3ee', color: '#0f172a', border: '#22d3ee' },
        success: { bg: '#34d399', color: '#022c22', border: '#34d399' },
        info: { bg: '#818cf8', color: '#ffffff', border: '#818cf8' },
        dark: { bg: '#1e1b4b', color: '#ede9fe', border: '#1e1b4b' },
        light: { bg: '#4c1d95', color: '#f5f3ff', border: '#4c1d95' }
      },
      {
        input: { bg: '#312e81', color: '#e0e7ff', border: '#6366f1', focusBorder: '#a78bfa' },
        select: { bg: '#312e81', color: '#e0e7ff', border: '#6366f1', focusBorder: '#a78bfa' },
        check: { bg: '#312e81', border: '#6366f1', checkedBg: '#a78bfa' }
      },
      {
        bodyBg: '#1e1b4b',
        cardBg: '#312e81',
        cardBorder: '#4c1d95',
        text: '#ede9fe',
        muted: '#c4b5fd',
        link: '#a78bfa',
        headerBg: '#312e81',
        tableStripe: 'rgba(76, 29, 149, 0.45)',
        icon: '#ddd6fe'
      }
    ),
    modern: makePreset(
      {
        id: 'modern',
        label: 'Modern Theme',
        tagline: 'Slate & sky accent',
        swatches: ['#0f172a', '#0ea5e9', '#f8fafc']
      },
      {
        topnavBg: '#0f172a',
        topnavBgEnd: '#334155',
        menubarBg: '#ffffff',
        menuLink: '#f8fafc',
        menuHoverBg: '#e0f2fe',
        menuActiveBg: '#bae6fd',
        menuHoverText: '#0369a1',
        menuActiveText: '#0c4a6e',
        submenuBg: '#ffffff'
      },
      {
        primary: { bg: '#0ea5e9', color: '#ffffff', border: '#0ea5e9' },
        secondary: { bg: '#6366f1', color: '#ffffff', border: '#6366f1' },
        success: { bg: '#10b981', color: '#ffffff', border: '#10b981' },
        dark: { bg: '#0f172a', color: '#ffffff', border: '#0f172a' },
        light: { bg: '#f1f5f9', color: '#0f172a', border: '#f1f5f9' }
      },
      {
        input: { focusBorder: '#0ea5e9' },
        select: { focusBorder: '#0ea5e9' },
        check: { checkedBg: '#0ea5e9' }
      },
      {
        bodyBg: '#f8fafc',
        cardBg: '#ffffff',
        cardBorder: '#e2e8f0',
        text: '#0f172a',
        muted: '#64748b',
        link: '#0284c7',
        headerBg: '#ffffff',
        tableStripe: '#f1f5f9',
        icon: '#475569'
      }
    ),
    classic: makePreset(
      {
        id: 'classic',
        label: 'Classic Theme',
        tagline: 'Burgundy & cream',
        swatches: ['#7f1d1d', '#991b1b', '#faf7f2']
      },
      {
        topnavBg: '#7f1d1d',
        topnavBgVia: '#991b1b',
        topnavBgEnd: '#450a0a',
        menubarBg: '#fffbeb',
        menuLink: '#fff7ed',
        menuHoverBg: '#fde68a',
        menuActiveBg: '#fcd34d',
        menuHoverText: '#78350f',
        menuActiveText: '#7c2d12',
        submenuBg: '#fffbeb'
      },
      {
        primary: { bg: '#991b1b', color: '#ffffff', border: '#991b1b' },
        secondary: { bg: '#b45309', color: '#ffffff', border: '#b45309' },
        success: { bg: '#15803d', color: '#ffffff', border: '#15803d' },
        warning: { bg: '#ca8a04', color: '#1c1917', border: '#ca8a04' },
        dark: { bg: '#44403c', color: '#fafaf9', border: '#44403c' },
        light: { bg: '#fef3c7', color: '#292524', border: '#fef3c7' }
      },
      {
        input: { focusBorder: '#991b1b' },
        select: { focusBorder: '#991b1b' },
        check: { checkedBg: '#991b1b' }
      },
      {
        bodyBg: '#faf7f2',
        cardBg: '#fffbeb',
        cardBorder: '#e7e5e4',
        text: '#292524',
        muted: '#78716c',
        link: '#991b1b',
        headerBg: '#fffbeb',
        tableStripe: '#fef3c7',
        icon: '#57534e'
      }
    ),
    vintage: makePreset(
      {
        id: 'vintage',
        label: 'Vintage Theme',
        tagline: 'Sepia & olive',
        swatches: ['#3e2723', '#556b2f', '#f4ecd8']
      },
      {
        topnavBg: '#3e2723',
        topnavBgEnd: '#5d4037',
        menubarBg: '#f4ecd8',
        menuLink: '#f5f5dc',
        menuHoverBg: '#d7ccc8',
        menuActiveBg: '#bcaaa4',
        menuHoverText: '#33691e',
        menuActiveText: '#1b5e20',
        submenuBg: '#f4ecd8'
      },
      {
        primary: { bg: '#556b2f', color: '#ffffff', border: '#556b2f' },
        secondary: { bg: '#8d6e63', color: '#ffffff', border: '#8d6e63' },
        success: { bg: '#6b8e23', color: '#ffffff', border: '#6b8e23' },
        warning: { bg: '#d4a574', color: '#3e2723', border: '#d4a574' },
        dark: { bg: '#3e2723', color: '#f4ecd8', border: '#3e2723' },
        light: { bg: '#efebe9', color: '#3e2723', border: '#efebe9' }
      },
      {
        input: { bg: '#fffef9', color: '#4e342e', border: '#a1887f', focusBorder: '#556b2f' },
        select: { bg: '#fffef9', color: '#4e342e', border: '#a1887f', focusBorder: '#556b2f' },
        check: { bg: '#fffef9', border: '#bcaaa4', checkedBg: '#556b2f' }
      },
      {
        bodyBg: '#f4ecd8',
        cardBg: '#fffef9',
        cardBorder: '#d7ccc8',
        text: '#3e2723',
        muted: '#6d4c41',
        link: '#556b2f',
        headerBg: '#fffef9',
        tableStripe: '#efebe9',
        icon: '#5d4037'
      }
    )
  };

  function getPreset(id) {
    return PRESETS[id] || PRESETS.default;
  }

  function buildThemePatch(presetId) {
    if (!global.TGiPassTheme) return null;
    if (presetId === 'default') {
      var def = TGiPassTheme.DEFAULT_THEME;
      return {
        nav: TGiPassTheme.deepClone(def.nav),
        buttons: TGiPassTheme.deepClone(def.buttons),
        forms: TGiPassTheme.deepClone(def.forms),
        surfaces: TGiPassTheme.deepClone(def.surfaces)
      };
    }
    var preset = getPreset(presetId);
    var base = TGiPassTheme.deepClone(TGiPassTheme.DEFAULT_THEME);
    base.nav = TGiPassTheme.deepClone(preset.nav);
    Object.keys(preset.buttonsPatch || {}).forEach(function (key) {
      if (!base.buttons[key]) base.buttons[key] = {};
      Object.assign(base.buttons[key], preset.buttonsPatch[key]);
    });
    Object.keys(preset.formsPatch || {}).forEach(function (key) {
      if (!base.forms[key]) base.forms[key] = {};
      Object.assign(base.forms[key], preset.formsPatch[key]);
    });
    base.surfaces = TGiPassTheme.deepClone(preset.surfaces);
    return {
      nav: base.nav,
      buttons: base.buttons,
      forms: base.forms,
      surfaces: base.surfaces
    };
  }

  global.TGiPassAppThemePresets = {
    ORDER: ORDER,
    PRESETS: PRESETS,
    getPreset: getPreset,
    buildThemePatch: buildThemePatch
  };
})(window);