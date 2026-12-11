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

  function fieldWrapClass(fullWidth) {
    return fullWidth ? 'tgipass-dyn-field is-full-width' : 'tgipass-dyn-field';
  }

  function normalizeTextareaColLg(value) {
    if (global.TGiPassPageBuilderCatalog && TGiPassPageBuilderCatalog.normalizeTextareaColLg) {
      return TGiPassPageBuilderCatalog.normalizeTextareaColLg(value);
    }
    var v = String(value == null ? '4' : value);
    return v === '6' || v === '12' ? v : '4';
  }

  function textareaBootstrapColClass(colLg) {
    return 'col-12 col-lg-' + normalizeTextareaColLg(colLg);
  }

  function textareaGridColumnStyle(colLg, columns) {
    var lg = parseInt(normalizeTextareaColLg(colLg), 10);
    if (lg >= 12) return 'grid-column: 1 / -1 !important';
    var cols = Math.min(5, Math.max(2, parseInt(columns, 10) || 3));
    var span = Math.max(1, Math.min(cols, Math.round((lg / 12) * cols)));
    return 'grid-column: span ' + span + ' !important';
  }

  function renderStandardFieldBody(field) {
    var labelFor = field.type === 'radio' ? '' : ' for="' + esc(field.id) + '"';
    return (
      '<label class="form-label"' + labelFor + '>' + esc(field.label) +
      (field.required ? ' <span class="text-danger">*</span>' : '') + '</label>' +
      renderFieldControl(field) +
      (field.helpText ? '<div class="form-text">' + esc(field.helpText) + '</div>' : '')
    );
  }

  function renderFieldControl(field) {
    var req = field.required ? ' required' : '';
    var ph = field.placeholder ? ' placeholder="' + esc(field.placeholder) + '"' : '';
    var name = esc(field.name || field.id);
    var minL = field.minLength != null && field.minLength !== '' ? ' minlength="' + esc(field.minLength) + '"' : '';
    var maxL = field.maxLength != null && field.maxLength !== '' ? ' maxlength="' + esc(field.maxLength) + '"' : '';
    var pat = field.pattern ? ' pattern="' + esc(field.pattern) + '"' : '';

    switch (field.type) {
      case 'text':
      case 'email':
      case 'tel':
      case 'search':
      case 'number':
      case 'date':
        return '<input type="' + esc(field.type) + '" class="form-control" id="' + esc(field.id) + '" name="' + name + '"' + ph + req + minL + maxL + pat + '>';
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
        var inline = (field.options || []).map(function (o, i) {
          var rid = field.id + '_' + i;
          return (
            '<div class="form-check form-check-inline tgipass-dyn-radio-option">' +
            '<input class="form-check-input" type="radio" name="' + name + '" id="' + esc(rid) + '" value="' + esc(o.value) + '"' + req + '>' +
            '<label class="form-check-label" for="' + esc(rid) + '">' + esc(o.label) + '</label></div>'
          );
        }).join('');
        return '<div class="tgipass-dyn-radio-group">' + inline + '</div>';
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
      return '<div class="' + fieldWrapClass(true) + ' tgipass-dyn-field--' + esc(field.type) + '">' + renderFieldControl(field) + '</div>';
    }
    if (field.type === 'button') {
      return (
        '<div class="tgipass-dyn-field--button-wrap is-full-width" style="grid-column: 1 / -1 !important;">' +
        '<div class="row g-3">' +
        '<div class="col-lg-12 tgipass-dyn-field tgipass-dyn-field--button">' +
        renderFieldControl(field) +
        (field.helpText ? '<div class="form-text">' + esc(field.helpText) + '</div>' : '') +
        '</div></div></div>'
      );
    }
    if (field.type === 'textarea') {
      var colLg = normalizeTextareaColLg(field.colLg);
      return (
        '<div class="tgipass-dyn-field tgipass-dyn-field--textarea ' + textareaBootstrapColClass(colLg) + '" data-col-lg="' + esc(colLg) + '" style="' + textareaGridColumnStyle(colLg, columns) + '">' +
        renderStandardFieldBody(field) +
        '</div>'
      );
    }
    if (field.type === 'table') {
      var tableFull = field.fullWidth !== false;
      return '<div class="' + fieldWrapClass(tableFull) + ' tgipass-dyn-field--' + esc(field.type) + '">' +
        '<label class="form-label">' + esc(field.label) + '</label>' +
        renderFieldControl(field) +
        (field.helpText ? '<div class="form-text">' + esc(field.helpText) + '</div>' : '') +
        '</div>';
    }
    return (
      '<div class="' + fieldWrapClass(!!field.fullWidth) + ' tgipass-dyn-field--' + esc(field.type) + '">' +
      renderStandardFieldBody(field) +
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

    var cols = Math.min(5, Math.max(2, parseInt(columns, 10) || 3));
    document.documentElement.setAttribute('data-tgipass-form-cols', String(cols));
    var formOpen =
      '<form class="tgipass-built-form" novalidate data-columns="' + cols + '" style="--tgipass-built-form-cols: ' + cols + '">';

    if (options.canvas) {
      return formOpen + body + '</form>';
    }

    var cat = page.category ? '<span class="badge text-bg-light ms-2">' + esc(page.category) + '</span>' : '';

    return (
      '<div class="card tgipass-built-page-card">' +
      '<div class="card-header"><h5 class="card-title mb-0">' + esc(title) + cat + '</h5></div>' +
      '<div class="card-body">' + formOpen + body + '</form></div></div>'
    );
  }

  global.TGiPassDynamicPageRender = {
    renderPage: renderPage,
    renderField: renderField,
    esc: esc
  };
})(window);