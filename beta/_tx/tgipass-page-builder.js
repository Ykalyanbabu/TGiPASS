/**
 * Dynamic Page Builder — UI logic.
 */
(function (global) {
  'use strict';

  var state = { page: null, selectedFieldId: null, dragFieldIndex: null };

  function $(id) { return document.getElementById(id); }

  function toast(msg) {
    var el = $('dpb-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(function () { el.classList.remove('show'); }, 2800);
  }

  function loadPageFromQuery() {
    var params = new URLSearchParams(window.location.search);
    var edit = params.get('edit');
    if (edit && global.TGiPassBuiltPagesStore) {
      var p = TGiPassBuiltPagesStore.getBySlug(edit) || TGiPassBuiltPagesStore.getById(edit);
      if (p) return JSON.parse(JSON.stringify(p));
    }
    var copy = params.get('copy');
    if (copy && global.TGiPassBuiltPagesStore) {
      var c = TGiPassBuiltPagesStore.getBySlug(copy);
      if (c) {
        var n = JSON.parse(JSON.stringify(c));
        n.id = TGiPassBuiltPagesStore.newId();
        n.slug = '';
        n.status = 'draft';
        n.title = c.title + ' (Copy)';
        return n;
      }
    }
    var mod = params.get('module') || 'policy-application';
    return TGiPassBuiltPagesStore.defaultPage(mod);
  }

  function syncMetaInputs() {
    var title = $('dpb-title');
    var cols = $('dpb-columns');
    var mod = $('dpb-module');
    if (title) title.value = state.page.title || '';
    if (cols) cols.value = String(state.page.columns || 3);
    if (mod) mod.value = state.page.moduleId;
  }

  function addField(type, index) {
    var field = TGiPassPageBuilderCatalog.newFieldFromType(type);
    if (index == null || index < 0 || index > state.page.fields.length) {
      state.page.fields.push(field);
    } else {
      state.page.fields.splice(index, 0, field);
    }
    state.selectedFieldId = field.id;
    renderFieldList();
    renderProperties();
    refreshPreview();
  }

  function selectedField() {
    if (!state.selectedFieldId) return null;
    for (var i = 0; i < state.page.fields.length; i++) {
      if (state.page.fields[i].id === state.selectedFieldId) return state.page.fields[i];
    }
    return null;
  }

  function removeField(id) {
    state.page.fields = state.page.fields.filter(function (f) { return f.id !== id; });
    if (state.selectedFieldId === id) state.selectedFieldId = null;
    renderFieldList();
    renderProperties();
    refreshPreview();
  }

  function moveField(from, to) {
    if (from === to || from < 0 || to < 0) return;
    var fields = state.page.fields;
    if (from >= fields.length || to >= fields.length) return;
    var item = fields.splice(from, 1)[0];
    fields.splice(to, 0, item);
    renderFieldList();
    refreshPreview();
  }

  function renderCatalog() {
    var host = $('dpb-catalog');
    if (!host) return;
    host.innerHTML = TGiPassPageBuilderCatalog.CONTROL_TYPES.map(function (c) {
      return '<button type="button" class="dpb-catalog-item" draggable="true" data-control-type="' + c.type + '">' +
        '<i data-lucide="' + c.icon + '"></i><span>' + c.label + '</span></button>';
    }).join('');
    host.querySelectorAll('[data-control-type]').forEach(function (btn) {
      btn.addEventListener('dragstart', function (e) {
        e.dataTransfer.setData('text/tgipass-control', btn.getAttribute('data-control-type'));
      });
      btn.addEventListener('click', function () {
        addField(btn.getAttribute('data-control-type'));
      });
    });
    if (global.lucide) lucide.createIcons({ nodes: [host] });
  }

  function populateModules() {
    var sel = $('dpb-module');
    if (!sel || !global.TGiPassModules) return;
    sel.innerHTML = TGiPassModules.PROJECT_MODULES.map(function (m) {
      return '<option value="' + m.id + '">' + m.label + '</option>';
    }).join('');
    sel.value = state.page.moduleId;
  }

  function renderModulePagesHint() {
    var el = $('dpb-module-pages');
    if (!el || !global.TGiPassModules) return;
    var mod = TGiPassModules.getModuleById(state.page.moduleId);
    if (!mod) { el.textContent = ''; return; }
    var staticCount = mod.pages.filter(function (p) { return !p.dynamic; }).length;
    el.innerHTML = '<strong>' + mod.label + '</strong> — ' + staticCount + ' registered pages. Add controls from the UI Kit catalog.';
  }

  function renderFieldList() {
    var list = $('dpb-field-list');
    if (!list) return;
    if (!state.page.fields.length) {
      list.innerHTML = '<p class="small text-muted mb-0">Drag controls here or click catalog items.</p>';
      return;
    }
    list.innerHTML = state.page.fields.map(function (f, i) {
      var sel = f.id === state.selectedFieldId ? ' is-selected' : '';
      return '<div class="dpb-field-chip' + sel + '" draggable="true" data-field-id="' + f.id + '" data-index="' + i + '">' +
        '<span><strong>' + TGiPassDynamicPageRender.esc(f.label) + '</strong> <span class="text-muted small">(' + f.type + ')</span></span>' +
        '<span class="btn-group btn-group-sm">' +
        '<button type="button" class="btn btn-outline-secondary btn-sm" data-move-up="' + i + '" title="Move up">↑</button>' +
        '<button type="button" class="btn btn-outline-secondary btn-sm" data-move-down="' + i + '" title="Move down">↓</button>' +
        '<button type="button" class="btn btn-outline-danger btn-sm" data-remove="' + f.id + '" title="Remove">×</button>' +
        '</span></div>';
    }).join('');

    list.querySelectorAll('[data-field-id]').forEach(function (chip) {
      chip.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        state.selectedFieldId = chip.getAttribute('data-field-id');
        renderFieldList();
        renderProperties();
      });
      chip.addEventListener('dragstart', function (e) {
        state.dragFieldIndex = parseInt(chip.getAttribute('data-index'), 10);
        e.dataTransfer.setData('text/tgipass-reorder', String(state.dragFieldIndex));
      });
    });
    list.querySelectorAll('[data-remove]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        removeField(btn.getAttribute('data-remove'));
      });
    });
    list.querySelectorAll('[data-move-up]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var i = parseInt(btn.getAttribute('data-move-up'), 10);
        moveField(i, i - 1);
      });
    });
    list.querySelectorAll('[data-move-down]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var i = parseInt(btn.getAttribute('data-move-down'), 10);
        moveField(i, i + 1);
      });
    });
  }

  function renderProperties() {
    var host = $('dpb-properties');
    if (!host) return;
    var field = selectedField();
    if (!field) {
      host.innerHTML = '<p class="small text-muted mb-0">Select a control to edit label, name, placeholder, and validation.</p>';
      return;
    }

    var html = '' +
      '<motion'.slice(0,0) + '' +
      '<div class="mb-2"><label class="form-label">Label</label><input type="text" class="form-control form-control-sm" id="dpb-prop-label" value="' + TGiPassDynamicPageRender.esc(field.label) + '"></div>' +
      '<div class="mb-2"><label class="form-label">Field name</label><input type="text" class="form-control form-control-sm" id="dpb-prop-name" value="' + TGiPassDynamicPageRender.esc(field.name) + '"></div>';

    if (field.type !== 'divider' && field.type !== 'label') {
      html += '<div class="mb-2"><label class="form-label">Placeholder</label><input type="text" class="form-control form-control-sm" id="dpb-prop-placeholder" value="' + TGiPassDynamicPageRender.esc(field.placeholder || '') + '"></div>';
      html += '<div class="form-check mb-2"><input class="form-check-input" type="checkbox" id="dpb-prop-required"' + (field.required ? ' checked' : '') + '><label class="form-check-label" for="dpb-prop-required">Required</label></div>';
    }
    html += '<div class="mb-2"><label class="form-label">Help text</label><input type="text" class="form-control form-control-sm" id="dpb-prop-help" value="' + TGiPassDynamicPageRender.esc(field.helpText || '') + '"></div>';

    if (field.type === 'button') {
      html += '<div class="mb-2"><label class="form-label">Button text</label><input type="text" class="form-control form-control-sm" id="dpb-prop-btntext" value="' + TGiPassDynamicPageRender.esc(field.buttonText || '') + '"></div>';
      html += '<div class="mb-2"><label class="form-label">Variant</label><select class="form-select form-select-sm" id="dpb-prop-btnvariant">' +
        ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'dark'].map(function (v) {
          return '<option value="' + v + '"' + (field.buttonVariant === v ? ' selected' : '') + '>' + v + '</option>';
        }).join('') + '</select></div>';
    }

    if (field.type === 'select' || field.type === 'radio') {
      html += '<div class="mb-2"><label class="form-label">Options (label|value per line)</label><textarea class="form-control form-control-sm" id="dpb-prop-options" rows="4">' +
        (field.options || []).map(function (o) { return o.label + '|' + o.value; }).join('\n') + '</textarea></div>';
    }

    if (field.type === 'table') {
      html += '<div class="mb-2"><label class="form-label">Table headers (comma separated)</label><input type="text" class="form-control form-control-sm" id="dpb-prop-table-headers" value="' +
        TGiPassDynamicPageRender.esc((field.tableHeaders || []).join(', ')) + '"></div>';
      html += '<div class="mb-2"><label class="form-label">Preview rows</label><input type="number" min="1" max="20" class="form-control form-control-sm" id="dpb-prop-table-rows" value="' + (field.tableRows || 3) + '"></div>';
    }

    if (field.type === 'checkbox') {
      html += '<div class="mb-2"><label class="form-label">Checkbox caption</label><input type="text" class="form-control form-control-sm" id="dpb-prop-checkbox-label" value="' +
        TGiPassDynamicPageRender.esc(field.checkboxLabel || field.label) + '"></div>';
    }

    host.innerHTML = html;
    wirePropertyInputs(field);
  }

  function wirePropertyInputs(field) {
    function bind(id, apply) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', function () { apply(el); refreshPreview(); renderFieldList(); });
      el.addEventListener('change', function () { apply(el); refreshPreview(); renderFieldList(); });
    }
    bind('dpb-prop-label', function (el) {
      field.label = el.value;
      if (!field.name || field.name.indexOf('_') >= 0) field.name = TGiPassPageBuilderCatalog.slugName(field.label);
    });
    bind('dpb-prop-name', function (el) { field.name = TGiPassPageBuilderCatalog.slugName(el.value); });
    bind('dpb-prop-placeholder', function (el) { field.placeholder = el.value; });
    bind('dpb-prop-help', function (el) { field.helpText = el.value; });
    bind('dpb-prop-required', function (el) { field.required = el.checked; });
    bind('dpb-prop-btntext', function (el) { field.buttonText = el.value; });
    bind('dpb-prop-btnvariant', function (el) { field.buttonVariant = el.value; });
    bind('dpb-prop-checkbox-label', function (el) { field.checkboxLabel = el.value; });
    bind('dpb-prop-table-rows', function (el) { field.tableRows = parseInt(el.value, 10) || 3; });
    bind('dpb-prop-table-headers', function (el) {
      field.tableHeaders = el.value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    });
    var opts = $('dpb-prop-options');
    if (opts) {
      opts.addEventListener('input', function () {
        field.options = opts.value.split('\n').map(function (line) {
          var parts = line.split('|');
          return { label: (parts[0] || '').trim(), value: (parts[1] || parts[0] || '').trim() };
        }).filter(function (o) { return o.label; });
        refreshPreview();
      });
    }
  }

  function refreshPreview() {
    var host = $('dpb-preview');
    if (!host) return;
    host.innerHTML = TGiPassDynamicPageRender.renderPage(state.page, { canvas: true });
    if (global.TGiPassFormLayout && TGiPassFormLayout.refreshFormLayoutScope) {
      TGiPassFormLayout.refreshFormLayoutScope();
    }
  }

  function renderSavedList() {
    var el = $('dpb-saved-list');
    if (!el) return;
    var list = TGiPassBuiltPagesStore.listAll();
    if (!list.length) { el.innerHTML = '<p class="small text-muted mb-0">No saved pages.</p>'; return; }
    el.innerHTML = list.map(function (p) {
      var badge = p.status === 'published' ? '<span class="badge text-bg-success">Published</span>' : '<span class="badge text-bg-secondary">Draft</span>';
      return '<div class="dpb-saved-item">' +
        '<a href="dynamic-page-builder.html?edit=' + encodeURIComponent(p.slug) + '">' + TGiPassDynamicPageRender.esc(p.title) + '</a> ' + badge +
        '<span class="btn-group btn-group-sm">' +
        '<a class="btn btn-outline-primary btn-sm" href="' + TGiPassBuiltPagesStore.pageHref(p) + '" target="_blank">Open</a>' +
        '<button type="button" class="btn btn-outline-danger btn-sm" data-del-page="' + p.id + '">Del</button></span></div>';
    }).join('');
    el.querySelectorAll('[data-del-page]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('Delete this page configuration?')) return;
        TGiPassBuiltPagesStore.removeById(btn.getAttribute('data-del-page'));
        renderSavedList();
        toast('Page deleted');
      });
    });
  }

  function wireCanvasDrop() {
    var canvas = $('dpb-canvas');
    if (!canvas) return;
    canvas.addEventListener('dragover', function (e) {
      e.preventDefault();
      canvas.classList.add('is-dragover');
    });
    canvas.addEventListener('dragleave', function () { canvas.classList.remove('is-dragover'); });
    canvas.addEventListener('drop', function (e) {
      e.preventDefault();
      canvas.classList.remove('is-dragover');
      var type = e.dataTransfer.getData('text/tgipass-control');
      if (type) addField(type);
      var reorder = e.dataTransfer.getData('text/tgipass-reorder');
      if (reorder !== '') moveField(parseInt(reorder, 10), state.page.fields.length - 1);
    });
  }

  function savePage(publish) {
    state.page.title = ($('dpb-title') && $('dpb-title').value) || state.page.title;
    state.page.columns = parseInt(($('dpb-columns') && $('dpb-columns').value) || '3', 10);
    state.page.moduleId = ($('dpb-module') && $('dpb-module').value) || state.page.moduleId;
    state.page.status = publish ? 'published' : 'draft';
    if (!state.page.fields.length) {
      toast('Add at least one control');
      return;
    }
    var saved = TGiPassBuiltPagesStore.upsert(state.page);
    state.page = saved;
    toast(publish ? 'Page published to module menu' : 'Draft saved');
    renderSavedList();
    if (publish && global.TGiPassDynamicNav) TGiPassDynamicNav.injectDynamicNavLinks();
  }

  function wireConfig() {
    var title = $('dpb-title');
    var cols = $('dpb-columns');
    var mod = $('dpb-module');
    if (title) title.addEventListener('input', function () { state.page.title = title.value; refreshPreview(); });
    if (cols) cols.addEventListener('change', function () {
      state.page.columns = parseInt(cols.value, 10) || 3;
      refreshPreview();
    });
    if (mod) mod.addEventListener('change', function () {
      state.page.moduleId = mod.value;
      renderModulePagesHint();
    });

    var save = $('dpb-save-draft');
    var pub = $('dpb-publish');
    if (save) save.addEventListener('click', function () { savePage(false); });
    if (pub) pub.addEventListener('click', function () { savePage(true); });
    var reset = $('dpb-new-page');
    if (reset) reset.addEventListener('click', function () {
      if (!confirm('Start a new blank page? Unsaved changes will be lost.')) return;
      state.page = TGiPassBuiltPagesStore.defaultPage(state.page.moduleId);
      state.selectedFieldId = null;
      syncMetaInputs();
      renderFieldList();
      renderProperties();
      refreshPreview();
    });
  }

  function init() {
    if (!global.TGiPassBuiltPagesStore || !global.TGiPassPageBuilderCatalog) return;
    state.page = loadPageFromQuery();
    populateModules();
    syncMetaInputs();
    renderModulePagesHint();
    renderCatalog();
    renderFieldList();
    renderProperties();
    refreshPreview();
    renderSavedList();
    wireCanvasDrop();
    wireConfig();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.TGiPassPageBuilder = { init: init };
})(window);