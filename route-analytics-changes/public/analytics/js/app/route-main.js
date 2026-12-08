/**
 * Entry point for the individual route analytics page (route-analytics.html).
 */
import { requestAuthentication } from '../auth/handshake.js';
import { loadRoutePage } from '../controller/route-page.js';
import { store } from '../core/store.js';
import { initializeTheme, toggleTheme } from '../core/theme.js';
import { initializeSidebar } from '../ui/sidebar.js';
import { initializeDateFilter } from '../utils/dates.js';
import { sanitizeRouteId } from '../utils/html.js';
import { exportRequestEvents } from '../views/requests.js';

document.addEventListener("DOMContentLoaded", () => {
    const routeId = sanitizeRouteId(
        new URLSearchParams(window.location.search).get("routeId") ?? ""
    );

    // No (or invalid) routeId: nothing to show here, go back to the dashboard.
    if (!routeId) {
        window.location.replace("/analytics/analytics-dashboard.html#routes");
        return;
    }

    store.selectedRouteId = routeId;

    document.title = `GateKeeper | ${routeId} Analytics`;
    document.getElementById("routePageTitle").textContent = "Route Analytics";
    document.getElementById("routePageSubtitle").textContent =
        `Detailed usage and health for ${routeId}`;
    document.getElementById("routeSectionHeading").textContent =
        `${routeId} Analytics`;

    initializeTheme();
    initializeSidebar();
    initializeDateFilter(loadRoutePage);

    document.getElementById("themeToggleButton")
        .addEventListener("click", toggleTheme);
    document.getElementById("exportCsvButton")
        .addEventListener("click", () =>
            exportRequestEvents(store.selectedRouteEvents, `route-${routeId}`)
        );

    requestAuthentication(loadRoutePage);
});
