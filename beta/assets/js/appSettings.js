(function applyColorSchemeBeforePaint() {
	try {
		var sc = localStorage.getItem("tgipass-color-scheme-v1");
		if (sc === "dark" || sc === "light") {
			document.documentElement.setAttribute("data-bs-theme", sc);
			document.documentElement.setAttribute("data-tgipass-color-scheme", sc);
		}
	} catch (eEarly) { /* ignore */ }
})();

window.applyAllTGiPassLayout = function applyAllTGiPassLayout() {
	if (window.TGiPassTheme) TGiPassTheme.applyThemeForCurrentPage();
	if (window.TGiPassDashboardSettings) TGiPassDashboardSettings.applyForCurrentPage();
	if (window.TGiPassFormLayout) TGiPassFormLayout.refreshFormLayoutScope();
};

(function loadUhMenuMobile() {
	if (window.__uhMenuMobileLoaded) return;
	var current = document.currentScript;
	if (!current) {
		var scripts = document.getElementsByTagName("script");
		current = scripts[scripts.length - 1];
	}
	if (!current || !current.parentNode) return;
	var mobileNav = document.createElement("script");
	mobileNav.src = "assets/js/uh-menu-mobile.js";
	mobileNav.async = false;
	mobileNav.onload = function () {
		if (window.__uhVerticalSidebarLoaded) return;
		window.__uhVerticalSidebarLoaded = true;
		var sideScript = document.createElement("script");
		sideScript.src = "assets/js/uh-vertical-sidebar.js";
		sideScript.async = false;
		sideScript.onload = function () {
			if (window.initUhVerticalSidebar) window.initUhVerticalSidebar();
		};
		document.head.appendChild(sideScript);
	};
	current.parentNode.insertBefore(mobileNav, current);
	window.__uhMenuMobileLoaded = true;
})();

(function loadFixedTopnavHelper() {
	if (window.TGiPassFixedTopnav) return;
	var current = document.currentScript;
	if (!current) {
		var scripts = document.getElementsByTagName("script");
		current = scripts[scripts.length - 1];
	}
	if (!current || !current.parentNode) return;
	var fixScript = document.createElement("script");
	fixScript.src = "assets/js/tgipass-fixed-topnav.js";
	fixScript.async = false;
	current.parentNode.insertBefore(fixScript, current);
})();

(function loadBuiltPagesNavScripts() {
	function injectNav(next) {
		if (window.TGiPassDynamicNav) {
			TGiPassDynamicNav.init();
			if (typeof next === "function") next();
			return;
		}
		var navScript = document.createElement("script");
		navScript.src = "assets/js/tgipass-dynamic-nav.js";
		navScript.async = false;
		navScript.onload = function () {
			if (window.TGiPassDynamicNav) TGiPassDynamicNav.init();
			if (typeof next === "function") next();
		};
		document.head.appendChild(navScript);
	}

	function injectBuiltPagesStore(next) {
		if (window.TGiPassBuiltPagesStore) {
			if (window.TGiPassModules && TGiPassModules.syncBuiltPages) {
				TGiPassModules.syncBuiltPages();
			}
			injectNav(next);
			return;
		}
		var storeScript = document.createElement("script");
		storeScript.src = "assets/js/tgipass-dynamic-pages-store.js";
		storeScript.async = false;
		storeScript.onload = function () {
			if (window.TGiPassModules && TGiPassModules.syncBuiltPages) {
				TGiPassModules.syncBuiltPages();
			}
			if (window.TGiPassBuiltPagesApi && TGiPassBuiltPagesApi.pullFromServer) {
				TGiPassBuiltPagesApi.pullFromServer().finally(function () {
					injectNav(next);
				});
				return;
			}
			injectNav(next);
		};
		document.head.appendChild(storeScript);
	}

	function injectBuiltPagesApi(next) {
		if (window.TGiPassBuiltPagesApi) {
			injectBuiltPagesStore(next);
			return;
		}
		var apiScript = document.createElement("script");
		apiScript.src = "assets/js/tgipass-built-pages-api.js";
		apiScript.async = false;
		apiScript.onload = function () {
			injectBuiltPagesStore(next);
		};
		document.head.appendChild(apiScript);
	}

	window.injectBuiltPagesNavScripts = injectBuiltPagesApi;
})();

(function loadTGiPassThemeScripts() {
	function injectDashboardSettingsScript(next) {
		if (window.TGiPassDashboardSettings) {
			if (typeof next === "function") next();
			return;
		}
		var dashScript = document.createElement("script");
		dashScript.src = "assets/js/tgipass-dashboard-settings.js";
		dashScript.async = false;
		dashScript.onload = function () {
			if (typeof next === "function") next();
		};
		document.head.appendChild(dashScript);
	}

	function injectDynamicUiShell(next) {
		if (window.TGiPassDynamicUIShell) {
			if (typeof next === "function") next();
			return;
		}
		var shellScript = document.createElement("script");
		shellScript.src = "assets/js/tgipass-dynamic-ui-shell.js";
		shellScript.async = false;
		shellScript.onload = function () {
			if (typeof next === "function") next();
		};
		document.head.appendChild(shellScript);
	}

	function injectFormResponsiveScript(next) {
		if (window.TGiPassFormResponsive) {
			if (typeof next === "function") next();
			return;
		}
		var respScript = document.createElement("script");
		respScript.src = "assets/js/tgipass-form-responsive.js";
		respScript.async = false;
		respScript.onload = function () {
			if (typeof next === "function") next();
		};
		document.head.appendChild(respScript);
	}

	function injectFormLayoutScript(next) {
		if (window.TGiPassFormLayout) {
			injectFormResponsiveScript(next);
			return;
		}
		var layoutScript = document.createElement("script");
		layoutScript.src = "assets/js/tgipass-form-layout.js";
		layoutScript.async = false;
		layoutScript.onload = function () {
			injectFormResponsiveScript(next);
		};
		document.head.appendChild(layoutScript);
	}

	function injectAppThemePresets(next) {
		if (window.TGiPassAppThemePresets) {
			injectAppThemeUi(next);
			return;
		}
		var presetScript = document.createElement("script");
		presetScript.src = "assets/js/tgipass-app-theme-presets.js";
		presetScript.async = false;
		presetScript.onload = function () {
			injectAppThemeUi(next);
		};
		document.head.appendChild(presetScript);
	}

	function injectAppThemeUi(next) {
		if (window.TGiPassAppThemeUI) {
			if (typeof next === "function") next();
			return;
		}
		var uiScript = document.createElement("script");
		uiScript.src = "assets/js/tgipass-app-theme-ui.js";
		uiScript.async = false;
		uiScript.onload = function () {
			if (
				window.TGiPassAppThemeUI &&
				(document.getElementById("du-app-theme-grid") || document.getElementById("du-color-scheme-group"))
			) {
				TGiPassAppThemeUI.wireAppThemeControls();
			}
			if (typeof next === "function") next();
		};
		document.head.appendChild(uiScript);
	}

	function injectColorSchemeScript(next) {
		if (window.TGiPassColorScheme) {
			if (typeof next === "function") next();
			return;
		}
		var csScript = document.createElement("script");
		csScript.src = "assets/js/tgipass-color-scheme.js";
		csScript.async = false;
		csScript.onload = function () {
			if (typeof next === "function") next();
		};
		document.head.appendChild(csScript);
	}

	function injectThemeScript() {
		injectColorSchemeScript(function () {
			if (window.TGiPassTheme) {
				injectAppThemePresets(function () {
					injectFormLayoutScript(function () {
						injectDashboardSettingsScript(function () {
							injectDynamicUiShell(function () {
								window.applyAllTGiPassLayout();
							});
						});
					});
				});
				return;
			}
			var themeScript = document.createElement("script");
			themeScript.src = "assets/js/tgipassTheme.js";
			themeScript.async = false;
			themeScript.onload = function () {
				if (window.TGiPassTheme) {
					injectAppThemePresets(function () {
						injectFormLayoutScript(function () {
							injectDashboardSettingsScript(function () {
								injectDynamicUiShell(function () {
									window.applyAllTGiPassLayout();
								});
							});
						});
					});
				}
			};
			document.head.appendChild(themeScript);
		});
	}
	if (!window.TGiPassModules) {
		var modulesScript = document.createElement("script");
		modulesScript.src = "assets/js/tgipass-modules.js";
		modulesScript.async = false;
		modulesScript.onload = function () {
			if (typeof window.injectBuiltPagesNavScripts === "function") {
				window.injectBuiltPagesNavScripts(injectThemeScript);
			} else {
				injectThemeScript();
			}
		};
		document.head.appendChild(modulesScript);
	} else {
		if (typeof window.injectBuiltPagesNavScripts === "function") {
			window.injectBuiltPagesNavScripts(injectThemeScript);
		} else {
			injectThemeScript();
		}
	}
})();

function readStoredColorScheme() {
	try {
		var sc = localStorage.getItem("tgipass-color-scheme-v1");
		if (sc === "dark" || sc === "light") return sc;
	} catch (eSc) { /* ignore */ }
	return null;
}

function applyPageColorScheme(fallbackTheme) {
	if (window.TGiPassColorScheme) {
		window.TGiPassColorScheme.applyStoredScheme();
		return;
	}
	var stored = readStoredColorScheme();
	if (stored) {
		document.documentElement.setAttribute("data-bs-theme", stored);
		document.documentElement.setAttribute("data-tgipass-color-scheme", stored);
		return;
	}
	var theme = fallbackTheme === "dark" ? "dark" : "light";
	document.documentElement.setAttribute("data-bs-theme", theme);
	document.documentElement.setAttribute("data-tgipass-color-scheme", theme);
}

document.addEventListener("DOMContentLoaded", () => {
    
	const { appTheme, appSidebar, appColor, appLayout, appBoxed } = appSettings;
	
	applyPageColorScheme(appTheme);
	
	// Sidebar - handle based on screen width
    if (window.innerWidth >= 1191) {
        switch (appSidebar) {
            case "full":
                document.documentElement.setAttribute("data-app-sidebar", "full");
                break;
            case "mini":
                document.documentElement.setAttribute("data-app-sidebar", "mini");
                break;
            default:
                document.documentElement.setAttribute("data-app-sidebar", "full");
        }
    }
	
	switch (appColor) {
        case "blue":
            document.documentElement.setAttribute("data-color-theme", "blue");
            break;
        case "green":
            document.documentElement.setAttribute("data-color-theme", "green");
            break;
        default:
            document.documentElement.setAttribute("data-color-theme", "blue");
    }

	window.applyAllTGiPassLayout();
	if (window.initUhMobileMenu) window.initUhMobileMenu();
	if (window.initUhVerticalSidebar) window.initUhVerticalSidebar();
	if (window.TGiPassFixedTopnav && window.TGiPassFixedTopnav.sync) window.TGiPassFixedTopnav.sync();

});

const appSettings = {
    appTheme: 'light',
    appSidebar: 'full',
    appColor: 'blue',
};