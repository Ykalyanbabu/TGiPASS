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

  function defaultOptions() {
    return [
      { label: 'Option 1', value: 'option_1' },
      { label: 'Option 2', value: 'option_2' }
    ];
  }

  function newFieldFromType(type) {
    var meta = CONTROL_TYPES.filter(function (c) { return c.type === type; })[0];
    var label = meta ? meta.label : 'Field';
    var field = {
      id: fid(),
      type: type,
      label: label,
      name: slugName(label),
      placeholder: '',
      required: false,
      helpText: '',
      fullWidth: type === 'table' || type === 'divider' || type === 'label' || type === 'button'
    };

    if (type === 'select' || type === 'radio') field.options = defaultOptions();
    if (type === 'button') {
      field.buttonText = 'Submit';
      field.buttonVariant = 'primary';
    }
    if (type === 'label') field.label = 'Section title';
    if (type === 'table') {
      field.tableHeaders = ['Column 1', 'Column 2', 'Column 3'];
      field.tableRows = 3;
    }
    if (type === 'checkbox') field.checkboxLabel = label;
    return field;
  }

  global.TGiPassPageBuilderCatalog = {
    CONTROL_TYPES: CONTROL_TYPES,
    newFieldFromType: newFieldFromType,
    newFieldId: fid,
    slugName: slugName
  };
})(window);