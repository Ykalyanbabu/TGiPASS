(function loadTGiPassThemeScripts() {
	function injectThemeScript() {
		if (window.TGiPassTheme) {
			TGiPassTheme.applyThemeForCurrentPage();
			return;
		}
		var themeScript = document.createElement("script");
		themeScript.src = "assets/js/tgipassTheme.js";
		themeScript.async = false;
		themeScript.onload = function () {
			if (window.TGiPassTheme) TGiPassTheme.applyThemeForCurrentPage();
		};
		document.head.appendChild(themeScript);
	}
	if (!window.TGiPassModules) {
		var modulesScript = document.createElement("script");
		modulesScript.src = "assets/js/tgipass-modules.js";
		modulesScript.async = false;
		modulesScript.onload = injectThemeScript;
		document.head.appendChild(modulesScript);
	} else {
		injectThemeScript();
	}
})();

document.addEventListener("DOMContentLoaded", () => {
    
	const { appTheme, appSidebar, appColor, appLayout, appBoxed } = appSettings;
	
	switch (appTheme) {
        case "light":
            document.documentElement.setAttribute("data-bs-theme", "light");
            break;
        case "dark":
            document.documentElement.setAttribute("data-bs-theme", "dark");
            break;
        default:
            document.documentElement.setAttribute("data-bs-theme", "light");
    }
	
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

});

const appSettings = {
    appTheme: 'light',
    appSidebar: 'full',
    appColor: 'blue',
};