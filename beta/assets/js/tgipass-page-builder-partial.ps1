/**
 * Dynamic New Page Builder — UI logic.
 */
(function (global) {
  "use strict";

  var state = { page: null, selectedFieldId: null, dragFieldIndex: null };

  function $(id) { return document.getElementById(id); }

  function toast(msg) {
    var el = $("dpb-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    setTimeout(function () { el.classList.remove("show"); }, 2800);
  }

  function loadPageFromQuery() {
    var params = new URLSearchParams(window.location.search);
    var edit = params.get("edit");
    if (edit) {
      var p = TGiPassBuiltPagesStore.getBySlug(edit) || TGiPassBuiltPagesStore.getById(edit);
      if (p) return JSON.parse(JSON.stringify(p));
    }
    var copy = params.get("copy");
    if (copy) {
      var c = TGiPassBuiltPagesStore.getBySlug(copy);
      if (c) {
        var n = JSON.parse(JSON.stringify(c));
        n.id = TGiPassBuiltPagesStore.newId();
        n.slug = "";
        n.status = "draft";
        n.title = c.title + " (Copy)";
        return n;
      }
    }
    return TGiPassBuiltPagesStore.defaultPage(params.get("module") || "policy-application");
  }

  function addField(type) {
    state.page.fields.push(TGiPassPageBuilderCatalog.newFieldFromType(type));
    state.selectedFieldId = state.page.fields[state.page.fields.length - 1].id;
    renderCanvas();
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

  function renderCatalog() {
    var host = $("dpb-catalog");
    if (!host) return;
    host.innerHTML = TGiPassPageBuilderCatalog.CONTROL_TYPES.map(function (c) {
      return '<button type="button" class="dpb-catalog-item" draggable="true" data-control-type="' + c.type + '">' +
        '<i data-lucide="' + c.icon + '"></i><span>' + c.label + '</span></button>';
    }).join("");
    host.querySelectorAll("[data-control-type]").forEach(function (btn) {
      btn.addEventListener("dragstart", function (e) {
        e.dataTransfer.setData("text/tgipass-control", btn.getAttribute("data-control-type"));
      });
      btn.addEventListener("click", function () {
        addField(btn.getAttribute("data-control-type"));
      });
    });
    if (global.lucide) lucide.createIcons({ nodes: [host] });
  }

  function populateModules() {
    var sel = $("dpb-module");
    if (!sel) return;
    sel.innerHTML = TGiPassModules.PROJECT_MODULES.map(function (m) {
      return '<option value="' + m.id + '">' + m.label + "</option>";
    }).join("");
    sel.value = state.page.moduleId;
    sel.onchange = function () {
      state.page.moduleId = sel.value;
      renderModulePagesHint();
    };
  }

  function renderModulePagesHint() {
    var el = $("dpb-module-pages");
    if (!el) return;
    var mod = TGiPassModules.getModuleById(state.page.moduleId);
    if (!mod) { el.textContent = ""; return; }
    el.innerHTML = "<strong>" + mod.label + "</strong> — " + mod.pages.length + " pages in module registry.";
  }

  function renderSavedList() {
    var el = $("dpb-saved-list");
    if (!el) return;
    var list = TGiPassBuiltPagesStore.listAll();
    if (!list.length) { el.innerHTML = '<p class="small text-muted mb-0">No saved pages.</p>'; return; }
    el.innerHTML = list.map(function (p) {
      return '<Button')</function_calls>!
