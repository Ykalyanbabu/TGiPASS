/**
 * Application mobile enhancements — tables, file inputs, overflow.
 */
(function (global) {
  'use strict';

  var TABLE_WRAP_CLASS = 'tgipass-table-scroll';
  var MOBILE_QUERY = '(max-width: 991.98px)';
  var resizeTimer;

  function isFormLayoutPage() {
    return document.documentElement.getAttribute('data-tgipass-form-layout') === 'true';
  }

  function isMobileViewport() {
    return global.matchMedia && global.matchMedia(MOBILE_QUERY).matches;
  }

  function shouldWrapTable(table) {
    if (!table || table.closest('.' + TABLE_WRAP_CLASS)) return false;
    if (table.closest('main.app-wrapper') === null) return false;
    if (table.closest('.table-responsive')) return false;
    return true;
  }

  function wrapWideTables() {
    if (!isMobileViewport()) return;
    var scope = document.querySelectorAll(
      'main.app-wrapper .card-body table, main.app-wrapper .table-responsive table, main.app-wrapper form table'
    );
    scope.forEach(function (table) {
      if (!shouldWrapTable(table)) return;
      var parent = table.parentElement;
      if (!parent) return;
      var wrap = document.createElement('div');
      wrap.className = 'table-responsive ' + TABLE_WRAP_CLASS;
      parent.insertBefore(wrap, table);
      wrap.appendChild(table);
    });
  }

  function enhanceFileInputs() {
    if (!isFormLayoutPage()) return;
    document.querySelectorAll('main.app-wrapper form input[type="file"]').forEach(function (input) {
      if (input.classList.contains('tgipass-file-enhanced')) return;
      input.classList.add('form-control', 'tgipass-file-enhanced');
    });
  }

  function runEnhancements() {
    wrapWideTables();
    enhanceFileInputs();
  }

  function onReady() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runEnhancements);
    } else {
      runEnhancements();
    }
    window.addEventListener('tgipass-theme-applied', runEnhancements);
    window.addEventListener('tgipass-form-layout-ready', runEnhancements);
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(runEnhancements, 200);
    });
  }

  onReady();

  global.TGiPassFormResponsive = {
    runEnhancements: runEnhancements,
    wrapWideTables: wrapWideTables
  };
})(window);