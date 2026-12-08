/**
 * Route Analytics table on the main dashboard.
 * Clicking a route opens route-analytics.html (see views/route-detail.js).
 */
import { buildRouteDetailUrl, escapeAttribute, escapeHtml } from '../utils/html.js';

const HEALTH_BADGE_CLASSES = {
    HEALTHY: "health-healthy",
    WARNING: "health-warning",
    CRITICAL: "health-critical"
};

/* Route-wise analytics */

export function renderRouteTable(routes) {
    const table = document.getElementById("routeTable");

    if (!routes || !routes.length) {
        table.innerHTML =
            '<tr><td colspan="7" class="empty">No route data available for this period.</td></tr>';
        return;
    }

    table.innerHTML = routes.map(route => {
        const status = String(route.healthStatus ?? "UNKNOWN");
        const badgeClass = Object.prototype.hasOwnProperty.call(HEALTH_BADGE_CLASSES, status)
            ? HEALTH_BADGE_CLASSES[status]
            : "";

        const routeUrl = buildRouteDetailUrl(route.routeId);
        const routeLinkHtml = routeUrl
            ? `<a class="route-detail-link" href="${escapeAttribute(routeUrl)}" target="_blank" rel="noopener noreferrer" title="Open ${escapeAttribute(route.routeId)} analytics in a new tab">${escapeHtml(route.routeId)}</a>`
            : escapeHtml(route.routeId);

        return `
            <tr>
                <td>${routeLinkHtml}</td>
                <td>${escapeHtml(Number(route.totalRequests ?? 0).toLocaleString())}</td>
                <td class="success">${escapeHtml(Number(route.successfulRequests ?? 0).toLocaleString())}</td>
                <td class="failure">${escapeHtml(Number(route.failedRequests ?? 0).toLocaleString())}</td>
                <td>${escapeHtml(Number(route.averageResponseTimeMs ?? 0).toFixed(2))}</td>
                <td>${escapeHtml(Number(route.errorRatePercent ?? 0).toFixed(2))}%</td>
                <td><span class="health-badge ${badgeClass}">${escapeHtml(status)}</span></td>
            </tr>
        `;
    }).join("");
}
