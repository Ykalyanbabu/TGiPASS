/**
 * Scans TGiPASS HTML pages and returns UI components actually used on each page.
 */
(function (global) {
  'use strict';

  var SEMANTIC_BTN_MAP = {
    'btn-primary': 'primary',
    'btn-secondary': 'secondary',
    'btn-success': 'success',
    'btn-info': 'info',
    'btn-warning': 'warning',
    'btn-danger': 'danger',
    'btn-dark': 'dark',
    'btn-light': 'light'
  };

  var SUBTLE_PREFIX = 'btn-subtle-';
  var OUTLINE_PREFIX = 'btn-outline-';
  var ACTION_PREFIX = 'btn-action-';

  var UTILITY_BTN_CLASSES = [
    'btn-sm', 'btn-md', 'btn-lg', 'btn-xl', 'btn-icon', 'btn-shadow',
    'btn-app-nav', 'btn-link', 'btn-close', 'theme-btn', 'waves-effect', 'waves-light'
  ];

  var TYPOGRAPHY_CLASSES = [
    'app-page-title', 'card-title', 'form-label', 'breadcrumb',
    'fw-bold', 'fw-semibold', 'text-body', 'text-primary', 'text-danger', 'text-info'
  ];

  var scanCache = {};

  function extractClassStrings(html) {
    var classes = [];
    var re = /class\s*=\s*["']([^"']+)["']/gi;
    var match;
    while ((match = re.exec(html)) !== null) {
      classes.push(match[1]);
    }
    return classes;
  }

  function tokenizeBtnClasses(classStr) {
    return classStr.split(/\s+/).filter(function (c) {
      return c.indexOf('btn') === 0 || c === 'waves-effect' || c === 'waves-light';
    });
  }

  function getButtonLabel(html, classStr) {
    var escaped = classStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var re = new RegExp('<[^>]+class\\s*=\\s*["\']' + escaped + '["\'][^>]*>([^<]{0,40})', 'i');
    var m = html.match(re);
    if (m && m[1]) return m[1].trim().replace(/\s+/g, ' ');
    return '';
  }

  function scanHtml(html, sourceLabel) {
    var classStrings = extractClassStrings(html);
    var solid = {};
    var subtle = {};
    var outline = {};
    var action = {};
    var utilities = {};
    var combos = [];
    var typography = {};
    var badges = {};
    var cards = 0;
    var forms = 0;
    var formControls = {
      input: { key: 'input', className: 'form-control', count: 0 },
      select: { key: 'select', className: 'form-select', count: 0 },
      check: { key: 'check', className: 'form-check-input', count: 0 }
    };

    classStrings.forEach(function (classStr) {
      if (/\bcard\b/.test(classStr)) cards++;
      if (/\bform-label\b/.test(classStr) || /\bform-control\b/.test(classStr) || /\bform-select\b/.test(classStr) || /\bform-check-input\b/.test(classStr)) forms++;
      if (/\bform-control\b/.test(classStr)) formControls.input.count++;
      if (/\bform-select\b/.test(classStr) || /\bselectpicker\b/.test(classStr) || /\bbootstrap-select\b/.test(classStr)) formControls.select.count++;
      if (/\bform-check-input\b/.test(classStr)) formControls.check.count++;

      TYPOGRAPHY_CLASSES.forEach(function (tc) {
        if (new RegExp('\\b' + tc + '\\b').test(classStr)) {
          if (!typography[tc]) typography[tc] = { className: tc, count: 0 };
          typography[tc].count++;
        }
      });

      if (/\bbadge\b/.test(classStr)) {
        classStr.split(/\s+/).forEach(function (c) {
          if (c.indexOf('badge') === 0 || c === 'rounded-pill') {
            var bk = c;
            if (!badges[bk]) badges[bk] = { className: bk, count: 0 };
            badges[bk].count++;
          }
        });
      }

      if (!/\bbtn\b/.test(classStr)) return;

      var btnTokens = classStr.split(/\s+/).filter(function (c) { return c.indexOf('btn') === 0 || c === 'waves-effect' || c === 'waves-light'; });
      if (btnTokens.length) {
        var comboKey = btnTokens.sort().join(' ');
        if (!combos.some(function (c) { return c.key === comboKey; })) {
          combos.push({
            key: comboKey,
            classes: btnTokens.join(' '),
            label: getButtonLabel(html, classStr) || 'Button',
            count: 1
          });
        } else {
          combos.forEach(function (c) {
            if (c.key === comboKey) c.count++;
          });
        }
      }

      classStr.split(/\s+/).forEach(function (cls) {
        if (SEMANTIC_BTN_MAP[cls]) {
          var key = SEMANTIC_BTN_MAP[cls];
          if (!solid[key]) solid[key] = { key: key, className: cls, count: 0, labels: [] };
          solid[key].count++;
          var lbl = getButtonLabel(html, classStr);
          if (lbl && solid[key].labels.indexOf(lbl) === -1) solid[key].labels.push(lbl);
        } else if (cls.indexOf(SUBTLE_PREFIX) === 0) {
          var sk = cls.replace(SUBTLE_PREFIX, '');
          if (!subtle[sk]) subtle[sk] = { key: sk, className: cls, count: 0 };
          subtle[sk].count++;
        } else if (cls.indexOf(OUTLINE_PREFIX) === 0) {
          var ok = cls.replace(OUTLINE_PREFIX, '');
          if (!outline[ok]) outline[ok] = { key: ok, className: cls, count: 0 };
          outline[ok].count++;
        } else if (cls.indexOf(ACTION_PREFIX) === 0) {
          var ak = cls.replace(ACTION_PREFIX, '');
          if (!action[ak]) action[ak] = { key: ak, className: cls, count: 0 };
          action[ak].count++;
        } else if (UTILITY_BTN_CLASSES.indexOf(cls) !== -1 || cls === 'btn') {
          if (!utilities[cls]) utilities[cls] = { className: cls, count: 0 };
          utilities[cls].count++;
        }
      });
    });

    var hasNav = /\buh-topnav\b|\buh-menu\b/.test(html);
    var hasHeader = /\bapp-header\b/.test(html);
    var hasSidebar = /\bapp-menubar\b/.test(html);
    var inlineFont = html.match(/font-family\s*:\s*([^;}"']+)/i);

    return {
      source: sourceLabel,
      solid: Object.keys(solid).map(function (k) { return solid[k]; }),
      subtle: Object.keys(subtle).map(function (k) { return subtle[k]; }),
      outline: Object.keys(outline).map(function (k) { return outline[k]; }),
      action: Object.keys(action).map(function (k) { return action[k]; }),
      utilities: Object.keys(utilities).map(function (k) { return utilities[k]; }),
      combos: combos.sort(function (a, b) { return b.count - a.count; }),
      typography: Object.keys(typography).map(function (k) { return typography[k]; }),
      badges: Object.keys(badges).map(function (k) { return badges[k]; }),
      fonts: {
        hasBody: true,
        hasNav: hasNav,
        hasHeader: hasHeader,
        hasSidebar: hasSidebar,
        inlineFont: inlineFont ? inlineFont[1].trim() : null
      },
      formControls: Object.keys(formControls).map(function (k) { return formControls[k]; }).filter(function (item) { return item.count > 0; }),
      stats: {
        cards: cards,
        forms: forms,
        totalButtons: combos.reduce(function (n, c) { return n + c.count; }, 0)
      }
    };
  }

  function mergeInventories(list) {
    var merged = {
      sources: [],
      solid: {},
      subtle: {},
      outline: {},
      action: {},
      utilities: {},
      combos: {},
      typography: {},
      badges: {},
      formControls: {},
      fonts: { hasBody: true, hasNav: false, hasHeader: false, hasSidebar: false, inlineFont: null },
      stats: { cards: 0, forms: 0, totalButtons: 0 }
    };

    list.forEach(function (inv) {
      merged.sources.push(inv.source);
      inv.solid.forEach(function (item) {
        if (!merged.solid[item.key]) merged.solid[item.key] = Object.assign({}, item, { labels: item.labels ? item.labels.slice() : [] });
        else {
          merged.solid[item.key].count += item.count;
          if (item.labels) item.labels.forEach(function (l) {
            if (merged.solid[item.key].labels.indexOf(l) === -1) merged.solid[item.key].labels.push(l);
          });
        }
      });
      ['subtle', 'outline', 'action', 'utilities', 'typography', 'badges'].forEach(function (type) {
        inv[type].forEach(function (item) {
          var id = item.key || item.className;
          if (!merged[type][id]) merged[type][id] = Object.assign({}, item);
          else merged[type][id].count += item.count;
        });
      });
      (inv.formControls || []).forEach(function (item) {
        if (!merged.formControls[item.key]) merged.formControls[item.key] = Object.assign({}, item);
        else merged.formControls[item.key].count += item.count;
      });
      inv.combos.forEach(function (c) {
        if (!merged.combos[c.key]) merged.combos[c.key] = Object.assign({}, c);
        else merged.combos[c.key].count += c.count;
      });
      merged.fonts.hasNav = merged.fonts.hasNav || inv.fonts.hasNav;
      merged.fonts.hasHeader = merged.fonts.hasHeader || inv.fonts.hasHeader;
      merged.fonts.hasSidebar = merged.fonts.hasSidebar || inv.fonts.hasSidebar;
      merged.stats.cards += inv.stats.cards;
      merged.stats.forms += inv.stats.forms;
      merged.stats.totalButtons += inv.stats.totalButtons;
    });

    return {
      source: merged.sources.join(', '),
      sources: merged.sources,
      solid: Object.keys(merged.solid).map(function (k) { return merged.solid[k]; }),
      subtle: Object.keys(merged.subtle).map(function (k) { return merged.subtle[k]; }),
      outline: Object.keys(merged.outline).map(function (k) { return merged.outline[k]; }),
      action: Object.keys(merged.action).map(function (k) { return merged.action[k]; }),
      utilities: Object.keys(merged.utilities).map(function (k) { return merged.utilities[k]; }),
      combos: Object.keys(merged.combos).map(function (k) { return merged.combos[k]; }).sort(function (a, b) { return b.count - a.count; }),
      typography: Object.keys(merged.typography).map(function (k) { return merged.typography[k]; }),
      badges: Object.keys(merged.badges).map(function (k) { return merged.badges[k]; }),
      formControls: Object.keys(merged.formControls).map(function (k) { return merged.formControls[k]; }),
      fonts: merged.fonts,
      stats: merged.stats
    };
  }

  function fetchPageHtml(file) {
    if (scanCache[file]) return Promise.resolve(scanCache[file]);
    return fetch(file, { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      })
      .then(function (html) {
        scanCache[file] = html;
        return html;
      });
  }

  function scanPage(file) {
    return fetchPageHtml(file).then(function (html) {
      return scanHtml(html, file);
    });
  }

  function scanModule(moduleId) {
    var mod = global.TGiPassModules && TGiPassModules.getModuleById(moduleId);
    if (!mod) return Promise.resolve(emptyInventory('module'));
    return Promise.all(mod.pages.map(function (p) {
      return scanPage(p.file).catch(function () {
        return scanHtml('', p.file);
      });
    })).then(function (list) {
      var merged = mergeInventories(list);
      merged.source = mod.label + ' (' + mod.pages.length + ' pages)';
      return merged;
    });
  }

  function scanProject() {
    var files = [];
    global.TGiPassModules.PROJECT_MODULES.forEach(function (mod) {
      mod.pages.forEach(function (p) {
        if (files.indexOf(p.file) === -1) files.push(p.file);
      });
    });
    return Promise.all(files.map(function (file) {
      return scanPage(file).catch(function () { return scanHtml('', file); });
    })).then(function (list) {
      var merged = mergeInventories(list);
      merged.source = 'Total Project (' + files.length + ' pages)';
      return merged;
    });
  }

  function emptyInventory(label) {
    return {
      source: label || 'unknown',
      sources: [],
      solid: [],
      subtle: [],
      outline: [],
      action: [],
      utilities: [],
      combos: [],
      typography: [],
      badges: [],
      formControls: [],
      fonts: { hasBody: true, hasNav: false, hasHeader: false, hasSidebar: false, inlineFont: null },
      stats: { cards: 0, forms: 0, totalButtons: 0 }
    };
  }

  function getButtonMetaForKey(key) {
    if (!global.TGiPassTheme) return null;
    for (var i = 0; i < TGiPassTheme.BUTTON_META.length; i++) {
      if (TGiPassTheme.BUTTON_META[i].key === key) return TGiPassTheme.BUTTON_META[i];
    }
    return null;
  }

  global.TGiPassPageScanner = {
    scanPage: scanPage,
    scanModule: scanModule,
    scanProject: scanProject,
    scanHtml: scanHtml,
    mergeInventories: mergeInventories,
    getButtonMetaForKey: getButtonMetaForKey,
    clearCache: function () { scanCache = {}; }
  };
})(window);
