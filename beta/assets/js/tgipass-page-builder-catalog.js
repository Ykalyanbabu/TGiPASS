/**
 * UI Kit control catalog for Dynamic Page Builder.
 */
(function (global) {
  'use strict';

  function fid() {
    return 'fld_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function slugName(label) {
    return String(label || 'field')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'field';
  }

  var CONTROL_TYPES = [
    { type: 'text', label: 'Text Box', icon: 'text-cursor-input', category: 'input' },
    { type: 'textarea', label: 'Text Area', icon: 'align-left', category: 'input' },
    { type: 'select', label: 'Dropdown', icon: 'chevron-down', category: 'input' },
    { type: 'checkbox', label: 'Checkbox', icon: 'square-check', category: 'input' },
    { type: 'radio', label: 'Radio Button', icon: 'circle-dot', category: 'input' },
    { type: 'date', label: 'Date Picker', icon: 'calendar', category: 'input' },
    { type: 'number', label: 'Number Input', icon: 'hash', category: 'input' },
    { type: 'file', label: 'File Upload', icon: 'upload', category: 'input' },
    { type: 'search', label: 'Search', icon: 'search', category: 'input' },
    { type: 'email', label: 'Email', icon: 'mail', category: 'input' },
    { type: 'tel', label: 'Phone', icon: 'phone', category: 'input' },
    { type: 'button', label: 'Button', icon: 'square', category: 'action' },
    { type: 'label', label: 'Label / Heading', icon: 'type', category: 'display' },
    { type: 'divider', label: 'Section Divider', icon: 'minus', category: 'display' },
    { type: 'table', label: 'Data Table', icon: 'table', category: 'data' }
  ];

  /** Longer phrases first so e.g. "radio button" wins over "button". */
  var FIELD_TYPE_ALIAS_GROUPS = [
    { type: 'radio', phrases: ['radio button', 'radio buttons', 'radiobutton', 'radio group', 'yes no', 'yes / no', 'yes/no'] },
    { type: 'textarea', phrases: ['text area', 'textarea', 'multi line', 'multiline', 'multiline text', 'long text'] },
    { type: 'text', phrases: ['text box', 'textbox', 'text field', 'single line', 'single line text', 'input box', 'input field'] },
    { type: 'select', phrases: ['drop down', 'dropdown', 'select list', 'select box', 'combobox', 'combo box', 'pick list', 'select'] },
    { type: 'checkbox', phrases: ['check box', 'checkbox', 'tick box', 'agree checkbox'] },
    { type: 'date', phrases: ['date picker', 'date field', 'calendar', 'date input', 'date'] },
    { type: 'number', phrases: ['number input', 'numeric', 'number field', 'integer', 'decimal', 'number'] },
    { type: 'file', phrases: ['file upload', 'file input', 'attachment', 'upload file', 'upload'] },
    { type: 'email', phrases: ['email address', 'e mail', 'email field', 'email'] },
    { type: 'tel', phrases: ['phone number', 'telephone', 'mobile number', 'mobile phone', 'contact number', 'phone', 'mobile', 'tel'] },
    { type: 'search', phrases: ['search box', 'search field', 'search input', 'search'] },
    { type: 'button', phrases: ['submit button', 'action button', 'button'] },
    { type: 'label', phrases: ['section title', 'heading', 'title text', 'form heading', 'label heading', 'label'] },
    { type: 'divider', phrases: ['section divider', 'horizontal rule', 'horizontal line', 'separator', 'hr', 'divider'] },
    { type: 'table', phrases: ['data table', 'grid table', 'tabular data', 'table'] }
  ];

  function normalizeFieldPhrase(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function flattenAliasList() {
    var list = [];
    CONTROL_TYPES.forEach(function (c) {
      list.push({ type: c.type, phrase: normalizeFieldPhrase(c.label) });
      list.push({ type: c.type, phrase: normalizeFieldPhrase(c.type) });
    });
    FIELD_TYPE_ALIAS_GROUPS.forEach(function (g) {
      g.phrases.forEach(function (p) {
        list.push({ type: g.type, phrase: normalizeFieldPhrase(p) });
      });
    });
    list.sort(function (a, b) {
      return b.phrase.length - a.phrase.length;
    });
    return list;
  }

  var _aliasList = null;
  function aliasList() {
    if (!_aliasList) _aliasList = flattenAliasList();
    return _aliasList;
  }

  /**
   * Map free-text field description to an internal control type.
   * @returns {{ ok: true, type: string, displayName: string } | { ok: false, input: string }}
   */
  function phraseMatchesNorm(norm, phrase) {
    if (!norm || !phrase) return false;
    if (norm === phrase) return true;
    if (norm.length < phrase.length) {
      return phrase.indexOf(norm) === 0 &&
        (phrase.length === norm.length || phrase.charAt(norm.length) === ' ');
    }
    var idx = norm.indexOf(phrase);
    if (idx === -1) return false;
    var before = idx === 0 ? ' ' : norm.charAt(idx - 1);
    var after = norm.charAt(idx + phrase.length);
    return (idx === 0 || before === ' ') && (!after || after === ' ');
  }

  function resolveFieldTypeFromInput(raw) {
    var trimmed = String(raw || '').trim();
    if (!trimmed) return { ok: false, empty: true };
    var norm = normalizeFieldPhrase(trimmed);
    if (!norm) return { ok: false, empty: true };

    var aliases = aliasList();
    var i;
    for (i = 0; i < aliases.length; i++) {
      if (norm === aliases[i].phrase) {
        return { ok: true, type: aliases[i].type, displayName: trimmed };
      }
    }
    for (i = 0; i < aliases.length; i++) {
      var phrase = aliases[i].phrase;
      if (phrase.length >= 3 && phraseMatchesNorm(norm, phrase)) {
        return { ok: true, type: aliases[i].type, displayName: trimmed };
      }
    }
    return { ok: false, input: trimmed };
  }

  function splitFieldTypeInput(text) {
    return String(text || '')
      .split(/[\n,;]+/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }

  function supportedFieldTypeSummary() {
    return CONTROL_TYPES.map(function (c) { return c.label; }).join(', ');
  }

  function defaultOptions() {
    return [
      { label: 'Option 1', value: 'option_1' },
      { label: 'Option 2', value: 'option_2' }
    ];
  }

  function defaultRadioOptions() {
    return [
      { label: 'Yes', value: 'yes' },
      { label: 'No', value: 'no' }
    ];
  }

  var TEXTAREA_COL_LG_OPTIONS = [
    { value: '4', label: 'col-lg-4 (one third)' },
    { value: '6', label: 'col-lg-6 (half row)' },
    { value: '12', label: 'col-lg-12 (full row)' }
  ];

  function normalizeTextareaColLg(value) {
    var v = String(value == null ? '4' : value);
    return v === '6' || v === '12' ? v : '4';
  }

  function newFieldFromType(type) {
    var meta = CONTROL_TYPES.filter(function (c) { return c.type === type; })[0];
    var label = meta ? meta.label : 'Field';
    var field = {
      id: fid(),
      type: type,
      label: label,
      name: slugName(label),
      nameCustomized: false,
      placeholder: '',
      required: false,
      helpText: '',
      fullWidth: type === 'divider' || type === 'label'
    };

    if (type === 'select') field.options = defaultOptions();
    if (type === 'radio') {
      field.options = defaultRadioOptions();
      field.label = 'Yes / No';
      field.name = slugName(field.label);
    }
    if (type === 'button') {
      field.buttonText = 'Submit';
      field.buttonVariant = 'primary';
    }
    if (type === 'label') field.label = 'Section title';
    if (type === 'checkbox') field.checkboxLabel = label;
    if (type === 'textarea') field.colLg = '4';
    if (type === 'table') {
      field.fullWidth = true;
      field.tableHeaders = ['Column 1', 'Column 2', 'Column 3'];
      field.tableRows = 3;
    }
    return field;
  }

  global.TGiPassPageBuilderCatalog = {
    CONTROL_TYPES: CONTROL_TYPES,
    TEXTAREA_COL_LG_OPTIONS: TEXTAREA_COL_LG_OPTIONS,
    normalizeTextareaColLg: normalizeTextareaColLg,
    normalizeFieldPhrase: normalizeFieldPhrase,
    resolveFieldTypeFromInput: resolveFieldTypeFromInput,
    splitFieldTypeInput: splitFieldTypeInput,
    supportedFieldTypeSummary: supportedFieldTypeSummary,
    newFieldFromType: newFieldFromType,
    newFieldId: fid,
    slugName: slugName
  };
})(window);