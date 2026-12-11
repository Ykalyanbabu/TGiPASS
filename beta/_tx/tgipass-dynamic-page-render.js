/**
 * Render built page definitions into Bootstrap form markup.
 */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/"/g, '&quot;');
  }

  function colClass(columns, fullWidth) {
    if (fullWidth) return 'col-12';
    var cols = Math.min(5, Math.max(1, parseInt(columns, 10) || 3));
    var span = Math.floor(12 / cols);
    return 'col-12 col-md-' + span;
  }

  function renderFieldControl(field) {
    var req = field.required ? ' required' : '';
    var ph = field.placeholder ? ' placeholder="' + esc(field.placeholder) + '"' : '';
    var name = esc(field.name || field.id);

    switch (field.type) {
      case 'text':
      case 'email':
      case 'tel':
      case 'search':
      case 'number':
      case 'date':
        return '<input type="' + esc(field.type) + '" class="form-control" id="' + esc(field.id) + '" name="' + name + '"' + ph + req + '>';
      case 'textarea':
        return '<textarea class="form-control" id="' + esc(field.id) + '" name="' + name + '" rows="3"' + ph + req + '></textarea>';
      case 'select':
        var opts = (field.options || []).map(function (o) {
          return '<option value="' + esc(o.value) + '">' + esc(o.label) + '</option>';
        }).join('');
        return '<select class="form-select" id="' + esc(field.id) + '" name="' + name + '"' + req + '>' + opts + '</select>';
      case 'checkbox':
        return (
          '<div class="form-check">' +
          '<input class="form-check-input" type="checkbox" id="' + esc(field.id) + '" name="' + name + '"' + req + '>' +
          '<label class="form-check-label" for="' + esc(field.id) + '">' + esc(field.checkboxLabel || field.label) + '</label></div>'
        );
      case 'radio':
        return (field.options || []).map(function (o, i) {
          var rid = field.id + '_' + i;
          return (
            '<div class="form-check">' +
            '<input class="form-check-input" type="radio" name="' + name + '" id="' + esc(rid) + '" value="' + esc(o.value) + '"' + req + '>' +
            '<label class="form-check-label" for="' + esc(rid) + '">' + esc(o.label) + '</label></div>'
          );
        }).join('');
      case 'file':
        return '<input type="file" class="form-control" id="' + esc(field.id) + '" name="' + name + '"' + req + '>';
      case 'button':
        return '<button type="button" class="btn btn-' + esc(field.buttonVariant || 'primary') + '">' + esc(field.buttonText || field.label) + '</button>';
      case 'label':
        return '<h6 class="mb-0 fw-semibold">' + esc(field.label) + '</h6>';
      case 'divider':
        return '<hr class="my-2">';
      case 'table':
        var th = (field.tableHeaders || []).map(function (h) {
          return '<th>' + esc(h) + '</th>';
        }).join('');
        var rows = parseInt(field.tableRows, 10) || 3;
        var body = '';
        for (var r = 0; r < rows; r++) {
          body += '<tr>' + (field.tableHeaders || []).map(function () {
            return '<td>&nbsp;</td>';
          }).join('') + '</tr>';
        }
        return (
          '<div class="table-responsive"><table class="table table-bordered table-striped align-middle mb-0">' +
          '<thead class="table-light"><tr>' + th + '</tr></thead><tbody>' + body + '</tbody></table></div>'
        );
      default:
        return '<input type="text" class="form-control" name="' + name + '">';
    }
  }

  function renderField(field, columns) {
    if (field.type === 'divider' || field.type === 'label') {
      return '<div class="' + colClass(columns, true) + ' tgipass-dyn-field tgipass-dyn-field--' + esc(field.type) + '">' + renderFieldControl(field) + '</div>';
    }
    if (field.type === 'button' || field.type === 'table') {
      return '<div class="' + colClass(columns, field.fullWidth !== false) + ' tgipass-dyn-field tgipass-dyn-field--' + esc(field.type) + '">' +
        (field.type === 'button' ? '' : '<label class="form-label">' + esc(field.label) + '</label>') +
        renderFieldControl(field) +
        (field.helpText ? '<div class="form-text">' + esc(field.helpText) + '</div>' : '') +
        '</div>';
    }
    return (
      '<div class="' + colClass(columns, field.fullWidth) + ' tgipass-dyn-field tgipass-dyn-field--' + esc(field.type) + '">' +
      '<label class="form-label" for="' + esc(field.id) + '">' + esc(field.label) +
      (field.required ? ' <span class="text-danger">*</span>' : '') + '</label>' +
      renderFieldControl(field) +
      (field.helpText ? '<div class="form-text">' + esc(field.helpText) + '</div>' : '') +
      '</div>'
    );
  }

  function renderPage(page, options) {
    options = options || {};
    var fields = page.fields || [];
    var columns = page.columns || 3;
    var title = page.title || 'Dynamic Page';

    var body = fields.map(function (f) {
      return renderField(f, columns);
    }).join('');

    if (options.canvas) {
      return '<form class="row g-3 tgipass-built-form" novalidate data-columns="' + columns + '">' + body + '</form>';
    }

    return (
      '<div class="card tgipass-built-page-card">' +
      '<div class="card-header"><h5 class="card-title mb-0">' + esc(title) + '</h5></div>' +
      '<div class="card-body"><form class="row g-3 tgipass-built-form" novalidate data-columns="' + columns + '">' + body + '</form></div></div>'
    );
  }

  global.TGiPassDynamicPageRender = {
    renderPage: renderPage,
    renderField: renderField,
    esc: esc
  };
})(window);