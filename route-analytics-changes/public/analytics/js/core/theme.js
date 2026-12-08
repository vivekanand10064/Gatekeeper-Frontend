/**
 * Light/dark theme and chart colors.
 */
import { store } from './store.js';

/* Theme */

export function initializeTheme() {
    const savedTheme = localStorage.getItem("gatekeeper-theme");
    applyTheme(savedTheme === "dark" ? "dark" : "light");
}

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    const isDark = theme === "dark";

    document.getElementById("themeToggleIcon").textContent =
        isDark ? "☀️" : "🌙";

    document.getElementById("themeToggleText").textContent =
        isDark ? "Light mode" : "Dark mode";

    document.getElementById("themeToggleButton").setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );

    localStorage.setItem("gatekeeper-theme", theme);

    if (store.performanceChart || store.statusChart || store.routeDetailChart) {
        updateChartTheme();
    }
}

export function toggleTheme() {
    const current =
        document.documentElement.getAttribute("data-theme") || "light";

    applyTheme(current === "light" ? "dark" : "light");
}

export function getThemeColors() {
    const styles = getComputedStyle(document.documentElement);

    return {
        text: styles.getPropertyValue("--muted").trim(),
        grid: styles.getPropertyValue("--border").trim(),
        min: styles.getPropertyValue("--chart-min").trim(),
        average: styles.getPropertyValue("--chart-avg").trim(),
        max: styles.getPropertyValue("--chart-max").trim(),
        success: styles.getPropertyValue("--chart-success").trim(),
        client: styles.getPropertyValue("--chart-client").trim(),
        server: styles.getPropertyValue("--chart-server").trim()
    };
}

function updateChartTheme() {
    const colors = getThemeColors();

    if (store.performanceChart) {
        store.performanceChart.data.datasets[0].backgroundColor = [
            colors.min,
            colors.average,
            colors.max
        ];

        store.performanceChart.options.plugins.legend.labels.color = colors.text;
        store.performanceChart.options.scales.x.ticks.color = colors.text;
        store.performanceChart.options.scales.x.grid.color = colors.grid;
        store.performanceChart.options.scales.y.ticks.color = colors.text;
        store.performanceChart.options.scales.y.grid.color = colors.grid;

        store.performanceChart.update();
    }

    if (store.statusChart) {
        store.statusChart.data.datasets[0].backgroundColor = [
            colors.success,
            colors.client,
            colors.server
        ];

        store.statusChart.options.plugins.legend.labels.color = colors.text;
        store.statusChart.update();
    }
	if (store.trafficTrendChart) {
	    store.trafficTrendChart.data.datasets[0].borderColor = colors.average;
	    store.trafficTrendChart.data.datasets[0].backgroundColor =
	        getComputedStyle(document.documentElement)
	            .getPropertyValue("--accent-soft").trim();

	    store.trafficTrendChart.options.plugins.legend.labels.color = colors.text;
	    store.trafficTrendChart.options.scales.x.ticks.color = colors.text;
	    store.trafficTrendChart.options.scales.x.grid.color = colors.grid;
	    store.trafficTrendChart.options.scales.y.ticks.color = colors.text;
	    store.trafficTrendChart.options.scales.y.grid.color = colors.grid;

	    store.trafficTrendChart.update();
	}

	if (store.routeTrafficChart) {
	    store.routeTrafficChart.data.datasets[0].backgroundColor = [
	        colors.average,
	        colors.success,
	        colors.client,
	        colors.server,
	        colors.max
	    ];

	    store.routeTrafficChart.options.plugins.legend.labels.color = colors.text;
	    store.routeTrafficChart.update();
	}

    if (store.routeDetailChart) {
        store.routeDetailChart.data.datasets[0].borderColor = colors.average;
        store.routeDetailChart.data.datasets[0].backgroundColor =
            getComputedStyle(document.documentElement)
                .getPropertyValue("--accent-soft").trim();
        store.routeDetailChart.options.plugins.legend.labels.color = colors.text;
        store.routeDetailChart.options.scales.x.ticks.color = colors.text;
        store.routeDetailChart.options.scales.x.grid.color = colors.grid;
        store.routeDetailChart.options.scales.y.ticks.color = colors.text;
        store.routeDetailChart.options.scales.y.grid.color = colors.grid;
        store.routeDetailChart.update();
    }
}
