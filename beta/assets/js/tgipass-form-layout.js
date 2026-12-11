/**
 * Marks pages that contain application forms so form column CSS applies.
 */
(function (global) {
  'use strict';

  var SKIP_FORM_LAYOUT_PAGES = {
    'index.html': true,
    'dynamicui.html': true,
    'indexbackup.html': true,
    'Demo.html': true
  };

  var EXTRA_FORM_SELECTOR =
    'main.app-wrapper form.tgipass-built-form,' +
    'main.app-wrapper .dpb-canvas form,' +
    'main.app-wrapper .dpb-preview-card form,' +
    'main.app-wrapper form:not([role="search"])';

  function getPageFile() {
    if (global.TGiPassTheme && TGiPassTheme.getCurrentPageFile) {
      return TGiPassTheme.getCurrentPageFile();
    }
    var path = window.location.pathname || '';
    var file = path.split('/').pop() || '';
    if (!file || file.indexOf('.') === -1) return 'index.html';
    return decodeURIComponent(file);
  }

  function pageExcluded(file) {
    return !!SKIP_FORM_LAYOUT_PAGES[file];
  }

  var FORM_ROW_SELECTOR =
    'main.app-wrapper form.row.g-2,' +
    'main.app-wrapper form.row.g-3,' +
    'main.app-wrapper form.row.g-4,' +
    'main.app-wrapper form.row.needs-validation,' +
    'main.app-wrapper .card .card-body form.row,' +
    'main.app-wrapper .card-body > form.row';

  /** Application forms in main content (excludes header search forms). */
  function hasApplicationForm() {
    if (document.querySelector(FORM_ROW_SELECTOR)) return true;
    var extra = document.querySelector(EXTRA_FORM_SELECTOR);
    if (!extra) return false;
    if (extra.getAttribute('role') === 'search') return false;
    if (extra.closest('header.app-header, .app-header')) return false;
    return true;
  }

  function refreshFormLayoutScope() {
    var root = document.documentElement;
    var file = getPageFile();
    if (pageExcluded(file) || !hasApplicationForm()) {
      root.removeAttribute('data-tgipass-form-layout');
      root.removeAttribute('data-tgipass-application-form-page');
      return;
    }
    root.setAttribute('data-tgipass-form-layout', 'true');
    root.setAttribute('data-tgipass-application-form-page', 'true');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('tgipass-form-layout-ready'));
    }
  }

  function scheduleRefresh() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', refreshFormLayoutScope);
    } else {
      refreshFormLayoutScope();
    }
  }

  scheduleRefresh();

  window.addEventListener('tgipass-theme-applied', refreshFormLayoutScope);

  global.TGiPassFormLayout = {
    refreshFormLayoutScope: refreshFormLayoutScope,
    hasApplicationForm: hasApplicationForm
  };
})(window);