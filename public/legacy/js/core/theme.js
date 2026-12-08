/**
 * Light/dark theme handling.
 */
import { elements } from './state.js';

export function initializeTheme() {
	    const savedTheme = localStorage.getItem("gatekeeper-theme");
	    const theme = savedTheme === "dark" ? "dark" : "light";

	    applyTheme(theme);
	}

function applyTheme(theme) {
	    document.documentElement.setAttribute("data-theme", theme);

	    const isDark = theme === "dark";

	    elements.themeToggleIcon.textContent = isDark ? "☀️" : "🌙";
	    elements.themeToggleText.textContent = isDark ? "Light mode" : "Dark mode";

	    elements.themeToggleButton.setAttribute(
	        "aria-label",
	        isDark ? "Switch to light mode" : "Switch to dark mode"
	    );

	    localStorage.setItem("gatekeeper-theme", theme);
	}

export function toggleTheme() {
	    const currentTheme =
	        document.documentElement.getAttribute("data-theme") || "light";

	    applyTheme(currentTheme === "light" ? "dark" : "light");
	}
