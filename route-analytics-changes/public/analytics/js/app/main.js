/**
 * Dashboard entry point and event wiring (analytics-dashboard.html).
 * The individual route page has its own entry: route-main.js.
 */
import { requestAuthentication } from '../auth/handshake.js';
import { loadDashboard } from '../controller/dashboard.js';
import { initializeTheme, toggleTheme } from '../core/theme.js';
import { initializeSidebar } from '../ui/sidebar.js';
import { initializeDateFilter } from '../utils/dates.js';
import { buildRouteDetailUrl } from '../utils/html.js';
import { exportRequestEvents } from '../views/requests.js';

/* Application initialization */

document.addEventListener("DOMContentLoaded", () => {
    // Old links (analytics-dashboard.html?routeId=...) now go to the route page.
    const legacyRouteUrl = buildRouteDetailUrl(
        new URLSearchParams(window.location.search).get("routeId") ?? ""
    );
    if (legacyRouteUrl) {
        window.location.replace(legacyRouteUrl);
        return;
    }

    initializeTheme();
    initializeSidebar();
    initializeDateFilter(loadDashboard);

    document.getElementById("themeToggleButton")
        .addEventListener("click", toggleTheme);
    document.getElementById("exportCsvButton")
        .addEventListener("click", () => exportRequestEvents());

    requestAuthentication(loadDashboard);
});
