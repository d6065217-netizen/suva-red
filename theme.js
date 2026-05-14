/**
 * SUVA — theme.js
 * Módulo compartido: manejo de tema claro/oscuro y logo dinámico.
 * Importado por todos los scripts de página.
 */

const Theme = (() => {

    const ROOT   = document.documentElement;
    const TOGGLE = document.getElementById("themeToggle");
    const LOGO   = document.getElementById("logo");

    // Las constantes LOGO_DARK / LOGO_LIGHT se definen en cada HTML (Jinja2)
    function _applyTheme(theme) {
        ROOT.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);

        if (LOGO) {
            LOGO.src = theme === "light" ? LOGO_LIGHT : LOGO_DARK;
        }

        if (TOGGLE) {
            TOGGLE.textContent = theme === "light" ? "☾" : "☀";
        }
    }

    function init() {
        const saved = localStorage.getItem("theme") || "dark";
        _applyTheme(saved);

        if (TOGGLE) {
            TOGGLE.addEventListener("click", () => {
                const current = ROOT.getAttribute("data-theme");
                _applyTheme(current === "light" ? "dark" : "light");
            });
        }
    }

    return { init };

})();

document.addEventListener("DOMContentLoaded", Theme.init);
