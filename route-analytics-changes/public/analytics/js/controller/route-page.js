/**
 * Loads data for the individual route analytics page.
 */
import { fetchAnalytics } from '../api/analytics-api.js';
import { store } from '../core/store.js';
import { resizeCharts } from '../ui/layout.js';
import { getDateRange } from '../utils/dates.js';
import { escapeHtml } from '../utils/html.js';
import { renderRouteDetail } from '../views/route-detail.js';

export async function loadRoutePage() {
    const applyButton = document.getElementById("applyDateFilterButton");
    const routeId = store.selectedRouteId;

    try {
        const { startDate, endDate } = getDateRange();

        applyButton.disabled = true;
        applyButton.textContent = "Loading...";

        // /api/analytics/traffic requires a date range (no "all time" mode).
        const trafficStart = startDate ?? "1970-01-01T00:00:00";
        const trafficEnd = endDate ?? `${new Date().toISOString().slice(0, 10)}T23:59:59`;

        const [routes, events, traffic] = await Promise.all([
            fetchAnalytics("routes", startDate, endDate),
            fetchAnalytics("events", startDate, endDate),
            fetchAnalytics("traffic", trafficStart, trafficEnd)
        ]);

        const route = (Array.isArray(routes) ? routes : [])
            .find(item => String(item.routeId) === routeId) || null;

        const routeTraffic = (Array.isArray(traffic?.routeTraffic) ? traffic.routeTraffic : [])
            .find(item => String(item.routeId) === routeId) || null;

        store.selectedRouteEvents = (Array.isArray(events) ? events : [])
            .filter(event => String(event.routeId) === routeId)
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        renderRouteDetail(route, routeTraffic, store.selectedRouteEvents);

        if (!route) {
            document.getElementById("selectedRouteHealthMessage").textContent =
                "No analytics data was found for this route in the selected date range.";
        }

        resizeCharts();

    } catch (error) {
        console.error("Route analytics loading failed:", error);

        if (error.message !== "Authentication required.") {
            document.getElementById("selectedRouteHealthMessage").textContent = error.message;
            document.getElementById("selectedRouteRequestTable").innerHTML =
                `<tr><td colspan="5" class="empty">${escapeHtml(error.message)}</td></tr>`;
        }

    } finally {
        applyButton.disabled = false;
        applyButton.textContent = "Apply Filter";
    }
}
