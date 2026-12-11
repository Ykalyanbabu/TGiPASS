/**
 * Dynamic Page Builder — UI logic.
 */
(function (global) {
  'use strict';

  var state = { page: null, selectedFieldId: null, dragFieldIndex: null };

  var INPUT_TYPES_WITH_PLACEHOLDER = {
    text: true, textarea: true, email: true, tel: true, search: true, number: true, date: true
  };

  function fieldUsesPlaceholder(type) {
    return !!INPUT_TYPES_WITH_PLACEHOLDER[type];
  }

  function fieldUsesFieldName(type) {
    return type !== 'divider' && type !== 'label';
  }

  function fieldUsesValidationRules(type) {
    return fieldUsesPlaceholder(type) || type === 'select' || type === 'file';
  }

  function labelInputCaption(type) {
    if (type === 'label') return 'Heading text';
    if (type === 'divider') return 'Section label';
    if (type === 'button') return 'Control label (builder list only)';
    if (type === 'checkbox') return 'Field label (above checkbox)';
    return 'Field label';
  }

  function $(id) { return document.getElementById(id); }

  function selectField(fieldId, opts) {
    opts = opts || {};
    state.selectedFieldId = fieldId;
    renderFieldList();
    renderProperties();
    if (opts.focusLabel) {
      var labelInput = $('dpb-prop-label');
      if (labelInput) {
        labelInput.focus();
        labelInput.select();
      }
    }
  }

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
    var pageName = $('dpb-page-name');
    var category = $('dpb-category');
    if (title) title.value = state.page.title || '';
    if (pageName) pageName.value = state.page.pageName || state.page.slug || '';
    if (category) category.value = state.page.category || '';
    if (cols) cols.value = String(state.page.columns || 3);
    if (mod) mod.value = state.page.moduleId;
    var menuBar = $('dpb-add-to-menu-bar');
    if (menuBar) menuBar.checked = !!state.page.addToMenuBar;
    syncMenuPlacementHint();
  }

  function syncMenuPlacementHint() {
    var hint = $('dpb-menu-placement-hint');
    var mod = $('dpb-module');
    if (!hint) return;
    var modLabel = mod && mod.options && mod.selectedIndex >= 0
      ? mod.options[mod.selectedIndex].text
      : 'the target module';
    if (state.page && state.page.addToMenuBar) {
      hint.textContent = 'Published pages will appear in the main menu bar (horizontal or vertical layout). Target module remains stored for configuration.';
    } else {
      hint.textContent = 'Published pages will appear under the "' + modLabel + '" module submenu in the navigation.';
    }
  }

  function addField(type, index, opts) {
    opts = opts || {};
    var field = TGiPassPageBuilderCatalog.newFieldFromType(type);
    if (index == null || index < 0 || index > state.page.fields.length) {
      state.page.fields.push(field);
    } else {
      state.page.fields.splice(index, 0, field);
    }
    if (opts.select !== false) {
      state.selectedFieldId = field.id;
    }
    if (!opts.silent) {
      renderFieldList();
      renderProperties();
      refreshPreview();
    }
    return field;
  }

  function canvasEmptyHtml() {
    return '<p class="dpb-canvas-empty small text-muted mb-0">Form preview will appear here after you add fields from <strong>Create fields</strong>.</p>';
  }

  function resetFieldComposer() {
    var input = $('dpb-field-type-input');
    if (input) input.value = '';
    setFieldTypeFeedback('', '');
  }

  function selectedField() {
    if (!state.selectedFieldId) return null;
    for (var i = 0; i < state.page.fields.length; i++) {
      if (state.page.fields[i].id === state.selectedFieldId) return state.page.fields[i];
    }
    return null;
  }

  function duplicateField(id) {
    var idx = -1;
    var src = null;
    for (var i = 0; i < state.page.fields.length; i++) {
      if (state.page.fields[i].id === id) {
        idx = i;
        src = state.page.fields[i];
        break;
      }
    }
    if (!src) return;
    var copy = JSON.parse(JSON.stringify(src));
    copy.id = TGiPassPageBuilderCatalog.newFieldId();
    copy.name = copy.name + '_copy';
    copy.label = copy.label + ' (copy)';
    copy.nameCustomized = true;
    state.page.fields.splice(idx + 1, 0, copy);
    state.selectedFieldId = copy.id;
    renderFieldList();
    renderProperties();
    refreshPreview();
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

  function setFieldTypeFeedback(kind, html) {
    var el = $('dpb-field-type-feedback');
    if (!el) return;
    el.className = 'dpb-field-type-feedback mt-2' + (kind ? ' dpb-field-type-feedback--' + kind : '');
    el.innerHTML = html || '';
  }

  function addFieldsFromComposer(opts) {
    opts = opts || {};
    var input = $('dpb-field-type-input');
    if (!input) return { added: 0, failed: [] };
    var tokens = TGiPassPageBuilderCatalog.splitFieldTypeInput(input.value);
    if (!tokens.length) {
      setFieldTypeFeedback('warn', '<p class="mb-0 text-warning-emphasis">Type at least one field type (e.g. <strong>Textbox</strong> or <strong>Dropdown</strong>), then add to the list.</p>');
      return { added: 0, failed: [] };
    }

    var added = 0;
    var failed = [];
    var lastFieldId = null;
    tokens.forEach(function (token) {
      var resolved = TGiPassPageBuilderCatalog.resolveFieldTypeFromInput(token);
      if (resolved.ok) {
        var created = addField(resolved.type, null, { silent: true, select: true });
        lastFieldId = created.id;
        added++;
      } else if (!resolved.empty) {
        failed.push(token);
      }
    });

    if (added) {
      state.selectedFieldId = lastFieldId;
      renderFieldList();
      renderProperties();
      refreshPreview();
    }

    if (added && !opts.keepInput && !failed.length) {
      input.value = '';
    } else if (failed.length) {
      input.value = failed.join('\n');
    }

    if (failed.length) {
      var examples = TGiPassPageBuilderCatalog.supportedFieldTypeSummary();
      var partial = added
        ? '<p class="mb-2 text-success">Added ' + added + ' field' + (added === 1 ? '' : 's') + '. These entries were not recognized:</p>'
        : '<p class="mb-1 fw-semibold text-danger">Could not recognize:</p>';
      setFieldTypeFeedback(added ? 'warn' : 'error',
        partial +
        '<ul class="mb-2 ps-3">' + failed.map(function (f) {
          return '<li>' + TGiPassDynamicPageRender.esc(f) + '</li>';
        }).join('') + '</ul>' +
        '<p class="mb-0 text-muted">Try wording closer to a supported control, for example: ' +
        TGiPassDynamicPageRender.esc(examples) + '.</p>');
    } else if (added) {
      setFieldTypeFeedback('success', '<p class="mb-0 text-success">Added ' + added + ' field' + (added === 1 ? '' : 's') + ' to the Page Field List. Select a field to edit its label, name, and options.</p>');
    } else {
      setFieldTypeFeedback('warn', '<p class="mb-0 text-warning-emphasis">No valid field types were found in your text.</p>');
    }

    if (added) {
      toast('Added ' + added + ' field' + (added === 1 ? '' : 's'));
    }
    return { added: added, failed: failed };
  }

  function wireFieldComposer() {
    var input = $('dpb-field-type-input');
    var btn = $('dpb-add-fields-from-text');
    if (btn) {
      btn.addEventListener('click', function () { addFieldsFromComposer(); });
    }
    if (input) {
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          addFieldsFromComposer();
        }
      });
    }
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
    var items = mod.pages.map(function (p) {
      var tag = p.dynamic ? ' <span class="badge text-bg-info">dynamic</span>' : '';
      return '<li>' + TGiPassDynamicPageRender.esc(p.label) + tag + '</li>';
    }).join('');
    el.innerHTML = '<strong>' + TGiPassDynamicPageRender.esc(mod.label) + '</strong> — ' + mod.pages.length +
      ' page(s)<ul class="mb-0 ps-3 mt-1">' + (items || '<li class="text-muted">No pages yet — publish here to add one.</li>') + '</ul>';
  }

  function renderFieldList() {
    var list = $('dpb-field-list');
    if (!list) return;
    if (!state.page.fields.length) {
      list.innerHTML = '<div class="dpb-field-list-empty small text-muted">No fields yet. Type field types in <strong>Create fields</strong> (left) and click <strong>Add to Page Field List</strong>.</div>';
      return;
    }
    list.innerHTML = state.page.fields.map(function (f, i) {
      var sel = f.id === state.selectedFieldId ? ' is-selected' : '';
      return '<div class="dpb-field-chip' + sel + '" draggable="true" data-field-id="' + f.id + '" data-index="' + i + '">' +
        '<span class="dpb-field-chip__meta"><strong>' + TGiPassDynamicPageRender.esc(f.label || f.type) + '</strong> ' +
        '<span class="text-muted small">(' + f.type + ')</span>' +
        (fieldUsesFieldName(f.type) ? '<span class="text-muted small d-block">name: ' + TGiPassDynamicPageRender.esc(f.name || '') + '</span>' : '') +
        '</span>' +
        '<span class="btn-group btn-group-sm">' +
        '<button type="button" class="btn btn-outline-secondary btn-sm" data-edit-field="' + f.id + '" title="Edit label and field name">Edit</button>' +
        '<button type="button" class="btn btn-outline-secondary btn-sm" data-move-up="' + i + '" title="Move up">↑</button>' +
        '<button type="button" class="btn btn-outline-secondary btn-sm" data-move-down="' + i + '" title="Move down">↓</button>' +
        '<button type="button" class="btn btn-outline-primary btn-sm" data-dup-field="' + f.id + '" title="Duplicate">⧉</button>' +
        '<button type="button" class="btn btn-outline-danger btn-sm" data-remove="' + f.id + '" title="Remove">×</button>' +
        '</span></div>';
    }).join('');

    list.querySelectorAll('[data-edit-field]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        selectField(btn.getAttribute('data-edit-field'), { focusLabel: true });
      });
    });
    list.querySelectorAll('[data-field-id]').forEach(function (chip) {
      chip.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        selectField(chip.getAttribute('data-field-id'));
      });
      chip.addEventListener('dragstart', function (e) {
        state.dragFieldIndex = parseInt(chip.getAttribute('data-index'), 10);
        e.dataTransfer.setData('text/tgipass-reorder', String(state.dragFieldIndex));
      });
    });
    list.querySelectorAll('[data-dup-field]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        duplicateField(btn.getAttribute('data-dup-field'));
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
      host.innerHTML = '<p class="small text-muted mb-0">Select a control in the list or canvas, or click <strong>Edit</strong>, to change its label, field name, and placeholder.</p>';
      return;
    }

    var html =
      '<div class="dpb-prop-section mb-3">' +
      '<p class="small fw-semibold mb-2">Edit label &amp; field name</p>' +
      '<div class="mb-2"><label class="form-label" for="dpb-prop-label">' + labelInputCaption(field.type) + '</label>' +
      '<input type="text" class="form-control form-control-sm" id="dpb-prop-label" value="' + TGiPassDynamicPageRender.esc(field.label) + '" autocomplete="off"></div>';

    if (fieldUsesFieldName(field.type)) {
      html += '<div class="mb-0"><label class="form-label" for="dpb-prop-name">Field name</label>' +
        '<input type="text" class="form-control form-control-sm" id="dpb-prop-name" value="' + TGiPassDynamicPageRender.esc(field.name) + '" autocomplete="off">' +
        '<p class="small text-muted mb-0 mt-1">Used as the <code>name</code> attribute on the generated page. Edit independently from the label.</p></div>';
    } else {
      html += '<p class="small text-muted mb-0">This display control does not use a field name on the published form.</p>';
    }
    html += '</div>';

    if (fieldUsesPlaceholder(field.type)) {
      html += '<div class="mb-2"><label class="form-label" for="dpb-prop-placeholder">Placeholder</label>' +
        '<input type="text" class="form-control form-control-sm" id="dpb-prop-placeholder" value="' + TGiPassDynamicPageRender.esc(field.placeholder || '') + '"></div>';
    }

    if (fieldUsesValidationRules(field.type)) {
      html += '<div class="form-check mb-2"><input class="form-check-input" type="checkbox" id="dpb-prop-required"' + (field.required ? ' checked' : '') + '><label class="form-check-label" for="dpb-prop-required">Required</label></div>';
    }
    if (fieldUsesPlaceholder(field.type)) {
      html += '<div class="row g-2 mb-2"><div class="col-6"><label class="form-label small">Min length</label><input type="number" min="0" class="form-control form-control-sm" id="dpb-prop-minlen" value="' + (field.minLength == null ? '' : field.minLength) + '"></div>' +
        '<div class="col-6"><label class="form-label small">Max length</label><input type="number" min="0" class="form-control form-control-sm" id="dpb-prop-maxlen" value="' + (field.maxLength == null ? '' : field.maxLength) + '"></div></div>';
      html += '<div class="mb-2"><label class="form-label">Pattern (regex)</label><input type="text" class="form-control form-control-sm" id="dpb-prop-pattern" value="' + TGiPassDynamicPageRender.esc(field.pattern || '') + '"></div>';
    }

    if (field.type !== 'divider' && field.type !== 'label') {
      html += '<div class="mb-2"><label class="form-label">Help text</label><input type="text" class="form-control form-control-sm" id="dpb-prop-help" value="' + TGiPassDynamicPageRender.esc(field.helpText || '') + '"></div>';
    }

    if (field.type === 'textarea') {
      var colLg = TGiPassPageBuilderCatalog.normalizeTextareaColLg(field.colLg);
      field.colLg = colLg;
      html += '<div class="mb-2"><label class="form-label">Column width</label><select class="form-select form-select-sm" id="dpb-prop-textarea-col">' +
        TGiPassPageBuilderCatalog.TEXTAREA_COL_LG_OPTIONS.map(function (o) {
          return '<option value="' + o.value + '"' + (colLg === o.value ? ' selected' : '') + '>' + o.label + '</option>';
        }).join('') + '</select></div>';
    }

    if (field.type === 'button') {
      html += '<div class="mb-2"><label class="form-label">Button text</label><input type="text" class="form-control form-control-sm" id="dpb-prop-btntext" value="' + TGiPassDynamicPageRender.esc(field.buttonText || '') + '"></div>';
      html += '<div class="mb-2"><label class="form-label">Variant</label><select class="form-select form-select-sm" id="dpb-prop-btnvariant">' +
        ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'dark'].map(function (v) {
          return '<option value="' + v + '"' + (field.buttonVariant === v ? ' selected' : '') + '>' + v + '</option>';
        }).join('') + '</select></div>';
    }

    if (field.type === 'select' || field.type === 'radio') {
      html += '<div class="mb-2"><label class="form-label">Options (label|value per line)</label>' +
        (field.type === 'radio' ? '<p class="small text-muted mb-1">Shown side by side (e.g. Yes|yes and No|no).</p>' : '') +
        '<textarea class="form-control form-control-sm" id="dpb-prop-options" rows="4">' +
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
      var previous = field.label;
      field.label = el.value;
      if (field.type === 'checkbox') {
        var cap = field.checkboxLabel == null ? '' : String(field.checkboxLabel);
        if (!cap || cap === previous) field.checkboxLabel = el.value;
      }
      if (fieldUsesFieldName(field.type) && !field.nameCustomized) {
        field.name = TGiPassPageBuilderCatalog.slugName(field.label);
        var nameInput = $('dpb-prop-name');
        if (nameInput) nameInput.value = field.name;
      }
    });
    bind('dpb-prop-name', function (el) {
      field.nameCustomized = true;
      field.name = TGiPassPageBuilderCatalog.slugName(el.value);
      if (el.value !== field.name) el.value = field.name;
    });
    bind('dpb-prop-placeholder', function (el) { field.placeholder = el.value; });
    bind('dpb-prop-help', function (el) { field.helpText = el.value; });
    bind('dpb-prop-required', function (el) { field.required = el.checked; });
    bind('dpb-prop-minlen', function (el) { field.minLength = el.value === '' ? null : parseInt(el.value, 10); });
    bind('dpb-prop-maxlen', function (el) { field.maxLength = el.value === '' ? null : parseInt(el.value, 10); });
    bind('dpb-prop-pattern', function (el) { field.pattern = el.value; });
    bind('dpb-prop-btntext', function (el) { field.buttonText = el.value; });
    bind('dpb-prop-btnvariant', function (el) { field.buttonVariant = el.value; });
    bind('dpb-prop-textarea-col', function (el) {
      field.colLg = TGiPassPageBuilderCatalog.normalizeTextareaColLg(el.value);
    });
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
    var canvas = $('dpb-canvas');
    var html = TGiPassDynamicPageRender.renderPage(state.page, { canvas: true });
    if (host) {
      host.innerHTML = state.page.fields.length ? html : '<p class="small text-muted mb-0">No fields to preview yet.</p>';
    }
    if (canvas) {
      if (state.page.fields.length) {
        canvas.classList.remove('is-empty');
        canvas.innerHTML = html;
      } else {
        canvas.classList.add('is-empty');
        canvas.innerHTML = canvasEmptyHtml();
      }
    }
    if (global.TGiPassFormLayout && TGiPassFormLayout.refreshFormLayoutScope) {
      TGiPassFormLayout.refreshFormLayoutScope();
    }
    if (global.TGiPassFormResponsive && TGiPassFormResponsive.runEnhancements) {
      TGiPassFormResponsive.runEnhancements();
    }
    window.dispatchEvent(new CustomEvent('tgipass-form-layout-ready'));
  }

  function renderSavedList() {
    var el = $('dpb-saved-list');
    if (!el) return;
    var list = TGiPassBuiltPagesStore.listAll();
    if (!list.length) { el.innerHTML = '<p class="small text-muted mb-0">No saved pages.</p>'; return; }
    el.innerHTML = list.map(function (p) {
      var badge = p.status === 'published' ? '<span class="badge text-bg-success">Published</span>' : '<span class="badge text-bg-secondary">Draft</span>';
      var placement = '';
      if (p.status === 'published') {
        placement = p.addToMenuBar
          ? ' <span class="badge text-bg-primary">Menu bar</span>'
          : ' <span class="badge text-bg-info">Module menu</span>';
      }
      return '<div class="dpb-saved-item">' +
        '<span>' + TGiPassDynamicPageRender.esc(p.title) + ' ' + badge + placement + '</span>' +
        '<span class="btn-group btn-group-sm flex-wrap">' +
        '<a class="btn btn-outline-warning btn-sm" href="dynamic-page-builder.html?edit=' + encodeURIComponent(p.slug) + '">Edit</a>' +
        '<a class="btn btn-outline-primary btn-sm" href="' + TGiPassBuiltPagesStore.pageHref(p) + '" target="_blank" rel="noopener">Open</a>' +
        '<a class="btn btn-outline-secondary btn-sm" href="dynamic-page-builder.html?copy=' + encodeURIComponent(p.slug) + '">Duplicate</a>' +
        '<button type="button" class="btn btn-outline-danger btn-sm" data-del-page="' + p.id + '">Delete</button></span></div>';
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

  function collectMetaFromInputs() {
    state.page.title = ($('dpb-title') && $('dpb-title').value) || state.page.title;
    state.page.pageName = ($('dpb-page-name') && $('dpb-page-name').value) || state.page.pageName;
    state.page.category = ($('dpb-category') && $('dpb-category').value) || state.page.category;
    state.page.columns = parseInt(($('dpb-columns') && $('dpb-columns').value) || '3', 10);
    state.page.moduleId = ($('dpb-module') && $('dpb-module').value) || state.page.moduleId;
    var menuBar = $('dpb-add-to-menu-bar');
    if (menuBar) state.page.addToMenuBar = menuBar.checked;
    if (state.page.pageName) {
      state.page.slug = TGiPassBuiltPagesStore.slugify(state.page.pageName);
    }
  }

  function previewPage() {
    collectMetaFromInputs();
    flushSelectedFieldFromPanel();
    try {
      sessionStorage.setItem('tgipass-dpb-preview', JSON.stringify(state.page));
    } catch (ePr) { /* ignore */ }
    window.open('dynamic-page.html?preview=1', '_blank', 'noopener');
  }

  function flushSelectedFieldFromPanel() {
    var field = selectedField();
    if (!field) return;
    var labelEl = $('dpb-prop-label');
    var nameEl = $('dpb-prop-name');
    var phEl = $('dpb-prop-placeholder');
    if (labelEl) field.label = labelEl.value;
    if (nameEl && fieldUsesFieldName(field.type)) {
      field.name = TGiPassPageBuilderCatalog.slugName(nameEl.value);
    }
    if (phEl && fieldUsesPlaceholder(field.type)) field.placeholder = phEl.value;
  }

  function savePage(publish) {
    collectMetaFromInputs();
    flushSelectedFieldFromPanel();
    state.page.status = publish ? 'published' : 'draft';
    if (!state.page.fields.length) {
      toast('Add at least one field');
      return;
    }
    var saved = TGiPassBuiltPagesStore.upsert(state.page);
    state.page = saved;
    syncPublishButtonLabel();
    if (publish) {
      toast(state.page.addToMenuBar ? 'Page published to menu bar' : 'Page published under target module');
    } else {
      toast('Draft saved');
    }
    renderSavedList();
    if (publish && global.TGiPassDynamicNav) TGiPassDynamicNav.injectDynamicNavLinks();
  }

  function syncPublishButtonLabel() {
    var pub = $('dpb-publish');
    if (!pub) return;
    if (state.page && state.page.slug && state.page.status === 'published') {
      pub.textContent = 'Update published page';
      return;
    }
    pub.textContent = state.page && state.page.addToMenuBar
      ? 'Publish to menu bar'
      : 'Publish to module';
  }

  function wireConfig() {
    var title = $('dpb-title');
    var cols = $('dpb-columns');
    var mod = $('dpb-module');
    var pageName = $('dpb-page-name');
    var category = $('dpb-category');
    if (title) title.addEventListener('input', function () { state.page.title = title.value; refreshPreview(); });
    if (pageName) pageName.addEventListener('input', function () { state.page.pageName = pageName.value; });
    if (category) category.addEventListener('input', function () { state.page.category = category.value; });
    if (cols) cols.addEventListener('change', function () {
      state.page.columns = parseInt(cols.value, 10) || 3;
      refreshPreview();
    });
    if (mod) mod.addEventListener('change', function () {
      state.page.moduleId = mod.value;
      if (global.TGiPassModules && TGiPassModules.syncBuiltPages) TGiPassModules.syncBuiltPages();
      renderModulePagesHint();
      syncMenuPlacementHint();
      syncPublishButtonLabel();
    });
    var menuBarToggle = $('dpb-add-to-menu-bar');
    if (menuBarToggle) {
      menuBarToggle.addEventListener('change', function () {
        state.page.addToMenuBar = menuBarToggle.checked;
        syncMenuPlacementHint();
        syncPublishButtonLabel();
      });
    }
    var previewBtn = $('dpb-preview-page');
    if (previewBtn) previewBtn.addEventListener('click', previewPage);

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
      syncPublishButtonLabel();
      resetFieldComposer();
      syncMenuPlacementHint();
      syncPublishButtonLabel();
      renderFieldList();
      renderProperties();
      refreshPreview();
    });
  }

  function inferNameCustomizedFlags(page) {
    if (!page || !page.fields) return;
    page.fields.forEach(function (f) {
      if (f.nameCustomized) return;
      var auto = TGiPassPageBuilderCatalog.slugName(f.label);
      if (f.name && f.name !== auto) f.nameCustomized = true;
    });
  }

  function init() {
    if (!global.TGiPassBuiltPagesStore || !global.TGiPassPageBuilderCatalog) return;
    if (global.TGiPassBuiltPagesApi && TGiPassBuiltPagesApi.pullFromServer) {
      TGiPassBuiltPagesApi.pullFromServer();
    }
    if (global.TGiPassModules && TGiPassModules.syncBuiltPages) {
      TGiPassModules.syncBuiltPages();
    }
    state.page = loadPageFromQuery();
    state.page.addToMenuBar = !!state.page.addToMenuBar;
    inferNameCustomizedFlags(state.page);
    populateModules();
    syncMetaInputs();
    renderModulePagesHint();
    wireFieldComposer();
    renderFieldList();
    renderProperties();
    refreshPreview();
    renderSavedList();
    wireCanvasDrop();
    wireConfig();
    syncMenuPlacementHint();
    syncPublishButtonLabel();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.TGiPassPageBuilder = { init: init };
})(window);