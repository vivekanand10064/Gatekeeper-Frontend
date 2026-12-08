/**
 * Loads all dashboard data.
 */
import { fetchAnalytics } from '../api/analytics-api.js';
import { store } from '../core/store.js';
import { resizeCharts } from '../ui/layout.js';
import { getDateRange } from '../utils/dates.js';
import { escapeHtml } from '../utils/html.js';
import { renderHealthAlerts, renderHealthTable } from '../views/health.js';
import { renderPerformanceChart, renderStatusChart, updatePerformance, updateSummary } from '../views/overview.js';
import { renderRequestTable } from '../views/requests.js';
import { renderRouteTable } from '../views/routes.js';
import { renderTrafficAnalytics } from '../views/traffic.js';

/* Dashboard loading */

export async function loadDashboard() {
    const applyButton =
        document.getElementById("applyDateFilterButton");

    try {
        const { startDate, endDate } = getDateRange();

        applyButton.disabled = true;
        applyButton.textContent = "Loading...";

		// /api/analytics/traffic has no "all time" mode on the backend
		// (startDate/endDate are required there), so when "All Time" is
		// selected (startDate/endDate are both null) fall back to the
		// widest range that will still match everything.
		const trafficStart = startDate ?? "1970-01-01T00:00:00";
		const trafficEnd = endDate ?? `${new Date().toISOString().slice(0, 10)}T23:59:59`;

		const [
		    summary,
		    performance,
		    routes,
		    events,
		    traffic
		] = await Promise.all([
		    fetchAnalytics("summary", startDate, endDate),
		    fetchAnalytics("performance", startDate, endDate),
		    fetchAnalytics("routes", startDate, endDate),
		    fetchAnalytics("events", startDate, endDate),
		    fetchAnalytics("traffic", trafficStart, trafficEnd)
		]);

        store.currentEvents = Array.isArray(events) ? events : [];
        store.routeAnalyticsData = Array.isArray(routes) ? routes : [];
        store.routeTrafficData = Array.isArray(traffic?.routeTraffic) ? traffic.routeTraffic : [];

        updateSummary(summary);
		updatePerformance(performance);

        renderRouteTable(routes);
        renderRequestTable(store.currentEvents);



        renderHealthTable(routes);
		renderHealthAlerts(routes);

		renderStatusChart(summary);
		renderPerformanceChart(performance);

		renderTrafficAnalytics(traffic);

		resizeCharts();

    } catch (error) {
        console.error("Dashboard loading failed:", error);

        if (error.message !== "Authentication required.") {
            document.getElementById("routeTable").innerHTML =
                `<tr><td colspan="5" class="empty">${escapeHtml(error.message)}</td></tr>`;
				document.getElementById("healthTable").innerHTML =
				    `<tr><td colspan="5" class="empty">${escapeHtml(error.message)}</td></tr>`;
            document.getElementById("requestTable").innerHTML =
                `<tr><td colspan="5" class="empty">${escapeHtml(error.message)}</td></tr>`;
        }

    } finally {
        applyButton.disabled = false;
        applyButton.textContent = "Apply Filter";
    }
}
