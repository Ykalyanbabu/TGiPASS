document.addEventListener('DOMContentLoaded', function () {
  if (!window.TGiPassTheme || !window.TGiPassModules || !window.TGiPassPageScanner) return;

  var currentScope;
  var theme;
  var pageInventory = null;
  var toastEl = document.getElementById('du-toast');
  var toastTimer;

  var scopeTypeEl = document.getElementById('du-scope-type');
  var scopeModuleEl = document.getElementById('du-scope-module');
  var scopePageEl = document.getElementById('du-scope-page');
  var scopePanelEl = document.getElementById('du-scope-specific');
  var scopeBadgeEl = document.getElementById('du-scope-badge');
  var scopeHintEl = document.getElementById('du-scope-hint');
  var componentsLoaderEl = document.getElementById('du-components-loader');
  var componentsBodyEl = document.getElementById('du-components-body');
  var inventorySummaryEl = document.getElementById('du-inventory-summary');
  var fontSectionEl = document.getElementById('du-font-section');
  var navBgSectionEl = document.getElementById('du-nav-bg-section');
  var solidSectionEl = document.getElementById('du-solid-section');
  var subtleSectionEl = document.getElementById('du-subtle-section');
  var outlineSectionEl = document.getElementById('du-outline-section');
  var utilitySectionEl = document.getElementById('du-utility-section');
  var liveSectionEl = document.getElementById('du-live-section');
  var typoSectionEl = document.getElementById('du-typo-section');
  var formSectionEl = document.getElementById('du-form-section');

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2800);
  }

  function updateScopeBadge() {
    var label = TGiPassTheme.scopeLabel(currentScope);
    var hasOverride = TGiPassTheme.hasScopeOverride(currentScope);
    scopeBadgeEl.textContent = label;
    scopeBadgeEl.className = 'du-scope-badge' + (hasOverride ? ' has-override' : '');

    if (currentScope.type === 'global') {
      scopeHintEl.textContent = 'Scanning all project pages — changes saved in Total Project apply across all TGiPASS pages that use these components.';
    } else if (currentScope.type === 'module') {
      scopeHintEl.textContent = 'Scanning all pages in this module — only components found in those pages are shown.';
    } else {
      scopeHintEl.textContent = 'Loaded components from ' + currentScope.pageFile + ' — edit only what this page actually uses.';
    }
  }

  function readScopeFromUI() {
    if (scopeTypeEl.value === 'global') return TGiPassTheme.makeScope('global');
    var moduleId = scopeModuleEl.value;
    if (scopePageEl.value === '__module__') return TGiPassTheme.makeScope('module', moduleId);
    return TGiPassTheme.makeScope('page', moduleId, scopePageEl.value);
  }

  function populateModuleDropdown() {
    scopeModuleEl.innerHTML = '';
    TGiPassModules.PROJECT_MODULES.forEach(function (mod) {
      var opt = document.createElement('option');
      opt.value = mod.id;
      opt.textContent = mod.label;
      scopeModuleEl.appendChild(opt);
    });
  }

  function populatePageDropdown(moduleId) {
    var mod = TGiPassModules.getModuleById(moduleId);
    scopePageEl.innerHTML = '';
    if (!mod) return;

    var allOpt = document.createElement('option');
    allOpt.value = '__module__';
    allOpt.textContent = '— All pages in this module —';
    scopePageEl.appendChild(allOpt);

    mod.pages.forEach(function (page) {
      var opt = document.createElement('option');
      opt.value = page.file;
      opt.textContent = page.label + ' (' + page.file + ')';
      scopePageEl.appendChild(opt);
    });
  }

  function toggleScopePanel() {
    var isGlobal = scopeTypeEl.value === 'global';
    scopePanelEl.classList.toggle('d-none', isGlobal);
    scopeModuleEl.disabled = isGlobal;
    scopePageEl.disabled = isGlobal;
  }

  function setLoading(isLoading) {
    componentsLoaderEl.classList.toggle('d-none', !isLoading);
    componentsBodyEl.classList.toggle('du-loading', isLoading);
  }

  function loadInventoryForScope(scope) {
    setLoading(true);
    var promise;
    if (scope.type === 'global') {
      promise = TGiPassPageScanner.scanProject();
    } else if (scope.type === 'module') {
      promise = TGiPassPageScanner.scanModule(scope.moduleId);
    } else {
      promise = TGiPassPageScanner.scanPage(scope.pageFile);
    }

    return promise
      .then(function (inv) {
        pageInventory = inv;
        return inv;
      })
      .catch(function (err) {
        pageInventory = TGiPassPageScanner.mergeInventories([]);
        pageInventory.source = 'Scan failed — open via web server (not file://)';
        showToast('Could not load page HTML. Use a local server.');
        return pageInventory;
      })
      .finally(function () {
        setLoading(false);
      });
  }

  function switchScope() {
    currentScope = readScopeFromUI();
    theme = TGiPassTheme.loadThemeForScope(currentScope);
    TGiPassTheme.applyTheme(theme);
    updateScopeBadge();

    loadInventoryForScope(currentScope).then(function () {
      renderAllFromInventory();
      showToast('Loaded UI from: ' + pageInventory.source);
    });
  }

  function renderInventorySummary() {
    if (!pageInventory) return;
    var inv = pageInventory;
    var chips = [
      { label: 'Buttons', value: inv.stats.totalButtons },
      { label: 'Solid types', value: inv.solid.length },
      { label: 'Subtle types', value: inv.subtle.length },
      { label: 'Outline types', value: inv.outline.length },
      { label: 'Cards', value: inv.stats.cards },
      { label: 'Form fields', value: inv.stats.forms },
      { label: 'Form types', value: (inv.formControls || []).length }
    ];

    inventorySummaryEl.innerHTML =
      '<div class="card-body">' +
        '<div class="du-summary-source"><strong>Scanned:</strong> ' + inv.source + '</div>' +
        '<div class="du-summary-chips">' +
          chips.map(function (c) {
            return '<span class="du-chip"><span class="du-chip-val">' + c.value + '</span> ' + c.label + '</span>';
          }).join('') +
        '</div>' +
      '</div>';
  }

  function renderFontSection() {
    var inv = pageInventory;
    var fontHints = [];
    if (inv.fonts.hasBody) fontHints.push('Body text');
    if (inv.fonts.hasNav) fontHints.push('Top navigation (.uh-menu)');
    if (inv.fonts.hasHeader) fontHints.push('App header');
    if (inv.fonts.hasSidebar) fontHints.push('Sidebar menu');

    document.getElementById('du-font-hint').textContent =
      'Used on this scope: ' + (fontHints.length ? fontHints.join(', ') : 'Body text');

    document.getElementById('du-font-body').value = theme.fonts.body;
    document.getElementById('du-font-nav').value = theme.fonts.nav;

    var navCol = document.getElementById('du-font-nav-col');
    navCol.classList.toggle('d-none', !inv.fonts.hasNav && currentScope.type === 'page');

    updateFontPreview();
    fontSectionEl.classList.remove('d-none');
  }

  function updateFontPreview() {
    var preview = document.getElementById('du-font-preview');
    preview.style.fontFamily = theme.fonts.body;
    preview.querySelector('.du-nav-sample').style.fontFamily = theme.fonts.nav;
  }

  function ensureNavTheme() {
    if (!theme.nav) theme.nav = TGiPassTheme.deepClone(TGiPassTheme.DEFAULT_THEME.nav);
  }

  function updateNavBgPreview() {
    ensureNavTheme();
    var topnavSample = document.getElementById('du-topnav-sample');
    var menubarSample = document.getElementById('du-menubar-sample');

    if (topnavSample) {
      topnavSample.style.background =
        'linear-gradient(101.72deg, ' + theme.nav.topnavBg + ' 14.51%, ' + theme.nav.topnavBgEnd + ' 95.93%)';
    }
    if (menubarSample) {
      menubarSample.style.backgroundColor = theme.nav.menubarBg;
    }
  }

  function renderNavBgSection() {
    ensureNavTheme();
    document.getElementById('du-nav-bg-hint').textContent =
      'Change menubar background here. These colors apply to all project pages (.uh-topnav and .app-menubar).';

    document.getElementById('du-topnav-bg-controls').innerHTML =
      controlRow('topnavBg', 'Start', theme.nav.topnavBg) +
      controlRow('topnavBgEnd', 'End', theme.nav.topnavBgEnd);

    document.getElementById('du-menubar-bg-controls').innerHTML =
      controlRow('menubarBg', 'Background', theme.nav.menubarBg);

    updateNavBgPreview();
    navBgSectionEl.classList.remove('d-none');
  }

  function controlRow(prop, label, value) {
    return '<div class="du-control-row">' +
      '<label>' + label + '</label>' +
      '<input type="color" data-prop="' + prop + '" value="' + value + '" aria-label="' + label + '">' +
      '<span class="du-hex">' + value + '</span>' +
    '</div>';
  }

  function ensureFormsTheme() {
    if (!theme.forms) theme.forms = TGiPassTheme.deepClone(TGiPassTheme.DEFAULT_THEME.forms);
  }

  function formControlPreview(key) {
    if (key === 'select') {
      return '<select class="form-select"><option>Select option</option><option>Option 2</option></select>';
    }
    if (key === 'check') {
      return '<div class="form-check mb-0">' +
        '<input class="form-check-input" type="checkbox" checked id="du-check-sample">' +
        '<label class="form-check-label" for="du-check-sample">Checkbox</label>' +
        '</div>' +
        '<div class="form-check mb-0 ms-3">' +
        '<input class="form-check-input" type="radio" checked name="du-radio-sample">' +
        '<label class="form-check-label">Radio</label>' +
        '</div>';
    }
    return '<input type="text" class="form-control" value="Sample input">';
  }

  function formControlRows(key, ctrl) {
    if (key === 'check') {
      return controlRow('bg', 'Background', ctrl.bg) +
        controlRow('border', 'Border', ctrl.border) +
        controlRow('checkedBg', 'Checked', ctrl.checkedBg);
    }
    return controlRow('bg', 'Background', ctrl.bg) +
      controlRow('color', 'Text', ctrl.color) +
      controlRow('border', 'Border', ctrl.border) +
      controlRow('focusBorder', 'Focus border', ctrl.focusBorder);
  }

  function createFormCard(meta, invItem) {
    ensureFormsTheme();
    var ctrl = theme.forms[meta.key] || TGiPassTheme.DEFAULT_THEME.forms[meta.key];
    var card = document.createElement('div');
    card.className = 'col-xl-4 col-lg-6';
    card.innerHTML =
      '<div class="du-card" data-form-key="' + meta.key + '">' +
        '<div class="du-card-header">' +
          '<div><strong>' + meta.label + '</strong>' +
          '<span class="du-count-badge">' + invItem.count + '× on page</span>' +
          '<div class="du-usage">' + meta.usage + '</div></div>' +
          '<code class="du-class-badge">.' + meta.className + '</code>' +
        '</div>' +
        '<div class="du-preview du-form-preview">' + formControlPreview(meta.key) + '</div>' +
        '<div class="du-controls">' + formControlRows(meta.key, ctrl) + '</div>' +
      '</div>';
    return card;
  }

  function renderFormControls() {
    var grid = document.getElementById('du-form-grid');
    if (!grid || !formSectionEl) return;
    grid.innerHTML = '';
    var items = pageInventory.formControls || [];

    if (!items.length) {
      formSectionEl.classList.add('d-none');
      return;
    }

    formSectionEl.classList.remove('d-none');
    document.getElementById('du-form-count').textContent = items.length + ' control type(s) found';

    items.forEach(function (invItem) {
      var meta = TGiPassTheme.FORM_META.find(function (m) { return m.key === invItem.key; });
      if (meta) grid.appendChild(createFormCard(meta, invItem));
    });
  }

  function createButtonCard(meta, invItem) {
    var btn = theme.buttons[meta.key];
    var usage = invItem.labels && invItem.labels.length
      ? 'Used as: ' + invItem.labels.slice(0, 3).join(', ')
      : meta.usage;
    var countBadge = '<span class="du-count-badge">' + invItem.count + '× on page</span>';

    var card = document.createElement('div');
    card.className = 'col-xl-3 col-lg-4 col-md-6';
    card.innerHTML =
      '<div class="du-card" data-btn-key="' + meta.key + '">' +
        '<div class="du-card-header">' +
          '<div><strong>' + meta.label + '</strong>' + countBadge +
          '<div class="du-usage">' + usage + '</div></div>' +
          '<code class="du-class-badge">.' + meta.className + '</code>' +
        '</div>' +
        '<div class="du-preview">' +
          '<button type="button" class="btn ' + meta.className + ' waves-effect waves-light">' +
            (invItem.labels && invItem.labels[0] ? invItem.labels[0] : 'Sample') +
          '</button>' +
        '</div>' +
        '<div class="du-controls">' +
          controlRow('bg', 'Background', btn.bg) +
          controlRow('color', 'Text', btn.color) +
          controlRow('border', 'Border', btn.border) +
        '</div>' +
      '</div>';
    return card;
  }

  function renderSolidButtons() {
    var grid = document.getElementById('du-button-grid');
    grid.innerHTML = '';
    var items = pageInventory.solid;

    if (!items.length) {
      solidSectionEl.classList.add('d-none');
      return;
    }

    solidSectionEl.classList.remove('d-none');
    document.getElementById('du-solid-count').textContent = items.length + ' type(s) found';

    items.forEach(function (invItem) {
      var meta = TGiPassPageScanner.getButtonMetaForKey(invItem.key);
      if (meta) grid.appendChild(createButtonCard(meta, invItem));
    });
  }

  function renderSubtleButtons() {
    var grid = document.getElementById('du-subtle-grid');
    grid.innerHTML = '';
    var items = pageInventory.subtle;

    if (!items.length) {
      subtleSectionEl.classList.add('d-none');
      return;
    }

    subtleSectionEl.classList.remove('d-none');
    document.getElementById('du-subtle-count').textContent = items.length + ' type(s) found';

    items.forEach(function (item) {
      var meta = TGiPassTheme.SUBTLE_META.find(function (m) { return m.key === item.key; });
      var label = meta ? meta.label : item.className;
      var col = document.createElement('div');
      col.className = 'col-lg-3 col-md-6';
      col.innerHTML =
        '<div class="du-card du-subtle-grid">' +
          '<div class="du-card-header">' +
            '<div><strong>' + label + '</strong><span class="du-count-badge">' + item.count + '×</span></div>' +
            '<code class="du-class-badge">.' + item.className + '</code>' +
          '</div>' +
          '<div class="du-preview">' +
            '<span class="btn ' + item.className + ' rounded-pill waves-effect waves-light">Status</span>' +
          '</div>' +
          '<div class="du-controls px-3 pb-3">' +
            '<p class="du-usage mb-0">Colour follows <code>.' + (SEMANTIC_CLASS(item.key)) + '</code> token</p>' +
          '</div>' +
        '</div>';
      grid.appendChild(col);
    });
  }

  function SEMANTIC_CLASS(key) {
    return 'btn-' + key;
  }

  function renderOutlineButtons() {
    var grid = document.getElementById('du-outline-grid');
    grid.innerHTML = '';
    var items = pageInventory.outline;

    if (!items.length) {
      outlineSectionEl.classList.add('d-none');
      return;
    }

    outlineSectionEl.classList.remove('d-none');
    document.getElementById('du-outline-count').textContent = items.length + ' type(s) found';

    items.forEach(function (item) {
      var col = document.createElement('div');
      col.className = 'col-lg-3 col-md-6';
      col.innerHTML =
        '<div class="du-card">' +
          '<div class="du-card-header">' +
            '<div><strong>Outline ' + item.key + '</strong><span class="du-count-badge">' + item.count + '×</span></div>' +
            '<code class="du-class-badge">.' + item.className + '</code>' +
          '</div>' +
          '<div class="du-preview">' +
            '<button type="button" class="btn ' + item.className + ' waves-effect waves-light">Outline Button</button>' +
          '</div>' +
          '<div class="du-controls px-3 pb-3">' +
            '<p class="du-usage mb-0">Border/text follows <code>.' + SEMANTIC_CLASS(item.key) + '</code> — edit solid button above to change</p>' +
          '</div>' +
        '</div>';
      grid.appendChild(col);
    });
  }

  function renderUtilityButtons() {
    var container = document.getElementById('du-utility-content');
    container.innerHTML = '';
    var items = pageInventory.utilities;
    var combos = pageInventory.combos;

    if (!items.length && !pageInventory.action.length) {
      utilitySectionEl.classList.add('d-none');
      return;
    }

    utilitySectionEl.classList.remove('d-none');

    if (pageInventory.action.length) {
      var actionRow = document.createElement('div');
      actionRow.className = 'du-size-row mb-3';
      pageInventory.action.forEach(function (item) {
        actionRow.innerHTML +=
          '<button type="button" class="btn btn-md btn-icon ' + item.className + '"><i data-lucide="bell"></i></button>' +
          '<span class="du-utility-tag">.' + item.className + ' (' + item.count + '×)</span>';
      });
      container.appendChild(actionRow);
    }

    if (items.length) {
      var utilTags = document.createElement('div');
      utilTags.className = 'du-utility-tags mb-3';
      items.forEach(function (item) {
        utilTags.innerHTML += '<span class="du-utility-tag">.' + item.className + ' <em>(' + item.count + '×)</em></span>';
      });
      container.appendChild(utilTags);
    }
  }

  function renderLiveCombos() {
    var grid = document.getElementById('du-live-grid');
    grid.innerHTML = '';
    var combos = pageInventory.combos.slice(0, 12);

    if (!combos.length) {
      liveSectionEl.classList.add('d-none');
      return;
    }

    liveSectionEl.classList.remove('d-none');
    document.getElementById('du-live-count').textContent = combos.length + ' unique combo(s)';

    combos.forEach(function (combo) {
      var col = document.createElement('div');
      col.className = 'col-lg-4 col-md-6';
      var safeClasses = combo.classes.replace(/"/g, '');
      col.innerHTML =
        '<div class="du-card du-live-card">' +
          '<div class="du-card-header">' +
            '<code class="du-class-badge du-class-badge-wide">.' + safeClasses.replace(/ /g, ' .') + '</code>' +
            '<span class="du-count-badge">' + combo.count + '×</span>' +
          '</div>' +
          '<div class="du-preview">' +
            '<button type="button" class="' + safeClasses + '">' + (combo.label || 'Button') + '</button>' +
          '</div>' +
        '</div>';
      grid.appendChild(col);
    });
  }

  function renderTypography() {
    var grid = document.getElementById('du-typo-grid');
    grid.innerHTML = '';
    var items = pageInventory.typography;

    if (!items.length) {
      typoSectionEl.classList.add('d-none');
      return;
    }

    typoSectionEl.classList.remove('d-none');
    items.forEach(function (item) {
      var col = document.createElement('div');
      col.className = 'col-md-4 col-sm-6';
      var sample = '';
      if (item.className === 'app-page-title') sample = '<h1 class="app-page-title mb-0">Page Title</h1>';
      else if (item.className === 'card-title') sample = '<h6 class="card-title mb-0">Card Title</h6>';
      else if (item.className === 'form-label') sample = '<label class="form-label">Form Label</label>';
      else if (item.className.indexOf('text-') === 0) sample = '<span class="' + item.className + '">Sample text</span>';
      else sample = '<span class="' + item.className + '">Sample ' + item.className + '</span>';

      col.innerHTML =
        '<div class="du-typo-item">' +
          '<code>.' + item.className + '</code>' +
          '<span class="du-count-badge">' + item.count + '×</span>' +
          '<div class="du-typo-sample">' + sample + '</div>' +
        '</div>';
      grid.appendChild(col);
    });
  }

  function renderAllFromInventory() {
    renderInventorySummary();
    renderFontSection();
    renderNavBgSection();
    renderFormControls();
    renderSolidButtons();
    renderSubtleButtons();
    renderOutlineButtons();
    renderUtilityButtons();
    renderLiveCombos();
    renderTypography();
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function scopeToastSuffix() {
    if (currentScope.type === 'global') return ' — saved for total project';
    if (currentScope.type === 'module') return ' — saved for this module';
    return ' — saved for this page only';
  }

  function initFontControls() {
    var bodySelect = document.getElementById('du-font-body');
    var navSelect = document.getElementById('du-font-nav');

    TGiPassTheme.FONT_OPTIONS.forEach(function (opt) {
      var o1 = document.createElement('option');
      o1.value = opt.value;
      o1.textContent = opt.label;
      bodySelect.appendChild(o1);

      var o2 = document.createElement('option');
      o2.value = opt.value;
      o2.textContent = opt.label;
      navSelect.appendChild(o2);
    });

    bodySelect.addEventListener('change', function () {
      theme = TGiPassTheme.updateFont(currentScope, 'body', bodySelect.value);
      updateFontPreview();
      showToast('Body font updated' + scopeToastSuffix());
    });

    navSelect.addEventListener('change', function () {
      theme = TGiPassTheme.updateFont(currentScope, 'nav', navSelect.value);
      updateFontPreview();
      showToast('Navigation font updated' + scopeToastSuffix());
    });
  }

  function initNavBgControls() {
    navBgSectionEl.addEventListener('input', function (e) {
      var input = e.target;
      if (input.type !== 'color') return;
      var prop = input.getAttribute('data-prop');
      if (!prop) return;
      var value = input.value;
      input.nextElementSibling.textContent = value;
      theme = TGiPassTheme.updateNav(currentScope, prop, value);
      updateNavBgPreview();
      showToast('Menubar background updated — applied to all project pages');
    });

    document.getElementById('du-reset-nav-btn').addEventListener('click', function () {
      if (!confirm('Reset menubar and top navigation colors to defaults on all project pages?')) return;

      TGiPassTheme.resetGlobalNav();
      theme = TGiPassTheme.loadThemeForScope(currentScope);
      TGiPassTheme.applyTheme(theme);
      renderNavBgSection();
      showToast('Menubar colors reset — applied to all project pages');
    });
  }

  function initFormGrid() {
    var grid = document.getElementById('du-form-grid');
    if (!grid) return;
    grid.addEventListener('input', function (e) {
      var input = e.target;
      if (input.type !== 'color') return;
      var card = input.closest('[data-form-key]');
      if (!card) return;
      var key = card.getAttribute('data-form-key');
      var prop = input.getAttribute('data-prop');
      var value = input.value;
      input.nextElementSibling.textContent = value;
      theme = TGiPassTheme.updateForm(currentScope, key, prop, value);
      showToast('.' + (key === 'input' ? 'form-control' : key === 'select' ? 'form-select' : 'form-check-input') + ' updated' + scopeToastSuffix());
    });
  }

  function initButtonGrid() {
    var grid = document.getElementById('du-button-grid');
    grid.addEventListener('input', function (e) {
      var input = e.target;
      if (input.type !== 'color') return;
      var card = input.closest('[data-btn-key]');
      if (!card) return;
      var key = card.getAttribute('data-btn-key');
      var prop = input.getAttribute('data-prop');
      var value = input.value;
      input.nextElementSibling.textContent = value;

      if (prop === 'bg') {
        var autoText = TGiPassTheme.getContrastColor(value);
        var colorInput = card.querySelector('[data-prop="color"]');
        var borderInput = card.querySelector('[data-prop="border"]');
        if (colorInput) {
          colorInput.value = autoText;
          colorInput.nextElementSibling.textContent = autoText;
          TGiPassTheme.updateButton(currentScope, key, 'color', autoText, false);
        }
        if (borderInput) {
          borderInput.value = value;
          borderInput.nextElementSibling.textContent = value;
          TGiPassTheme.updateButton(currentScope, key, 'border', value, false);
        }
      }

      theme = TGiPassTheme.updateButton(currentScope, key, prop, value);
      renderSubtleButtons();
      renderOutlineButtons();
      renderLiveCombos();
      showToast('.' + key + ' updated' + scopeToastSuffix());
    });
  }

  scopeTypeEl.addEventListener('change', function () {
    toggleScopePanel();
    switchScope();
  });

  scopeModuleEl.addEventListener('change', function () {
    populatePageDropdown(scopeModuleEl.value);
    switchScope();
  });

  scopePageEl.addEventListener('change', switchScope);

  document.getElementById('du-save-btn').addEventListener('click', function () {
    TGiPassTheme.saveThemeForScope(currentScope, theme);
    updateScopeBadge();
    showToast('Theme saved for: ' + TGiPassTheme.scopeLabel(currentScope));
  });

  document.getElementById('du-reset-btn').addEventListener('click', function () {
    var msg = currentScope.type === 'global'
      ? 'Reset total project theme to defaults? This also clears all module and page overrides.'
      : 'Reset theme for "' + TGiPassTheme.scopeLabel(currentScope) + '" only?';

    if (!confirm(msg)) return;

    if (currentScope.type === 'global') {
      theme = TGiPassTheme.resetTheme();
    } else {
      theme = TGiPassTheme.resetScope(currentScope);
      TGiPassTheme.applyTheme(theme);
    }
    updateScopeBadge();
    renderFontSection();
    renderNavBgSection();
    renderFormControls();
    renderSolidButtons();
    showToast('Theme reset for: ' + TGiPassTheme.scopeLabel(currentScope));
  });

  populateModuleDropdown();
  scopeModuleEl.value = 'pre-establishment-cfe';
  populatePageDropdown('pre-establishment-cfe');
  scopePageEl.value = 'Questionnaire.html';
  toggleScopePanel();
  currentScope = readScopeFromUI();
  theme = TGiPassTheme.loadThemeForScope(currentScope);
  TGiPassTheme.applyTheme(theme);
  initFontControls();
  initNavBgControls();
  initFormGrid();
  initButtonGrid();
  updateScopeBadge();
  renderNavBgSection();

  loadInventoryForScope(currentScope).then(function () {
    renderAllFromInventory();
  });
});
