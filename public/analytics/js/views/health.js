/**
 * Route health table and alerts.
 */
import { buildRouteDetailUrl, escapeAttribute, escapeHtml } from '../utils/html.js';

/* API Health Monitoring */

const HEALTH_BADGE_CLASSES = {
    HEALTHY: "health-healthy",
    WARNING: "health-warning",
    CRITICAL: "health-critical"
};

export function renderHealthTable(routes) {
    const table = document.getElementById("healthTable");
    const list = Array.isArray(routes) ? routes : [];

    const healthyCount = list.filter(
        route => route.healthStatus === "HEALTHY"
    ).length;

    const warningCount = list.filter(
        route => route.healthStatus === "WARNING"
    ).length;

    const criticalCount = list.filter(
        route => route.healthStatus === "CRITICAL"
    ).length;

    document.getElementById("healthyRouteCount").textContent = healthyCount;
    document.getElementById("warningRouteCount").textContent = warningCount;
    document.getElementById("criticalRouteCount").textContent = criticalCount;

    if (!list.length) {
        table.innerHTML =
            '<tr><td colspan="5" class="empty">No API health data available</td></tr>';
        return;
    }

    table.innerHTML = list.map(route => {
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

                <td>
                    <span class="health-badge ${badgeClass}">
                        ${escapeHtml(status)}
                    </span>
                </td>

                <td>
                    ${escapeHtml(Number(route.errorRatePercent ?? 0).toFixed(2))}%
                </td>

                <td>
                    ${escapeHtml(Number(route.averageResponseTimeMs ?? 0).toFixed(2))}
                </td>

                <td class="health-details">
                    ${escapeHtml(route.healthMessage ?? "No health details available")}
                </td>
            </tr>
        `;
    }).join("");
}

/* Render API Health Alerts */

export function renderHealthAlerts(routes) {
    const alertsList = document.getElementById("healthAlertsList");
    const alertCount = document.getElementById("healthAlertCount");
    const list = Array.isArray(routes) ? routes : [];

    const alerts = [];

    list.forEach(route => {
        const errorRate = Number(route.errorRatePercent ?? 0);
        const responseTime = Number(route.averageResponseTimeMs ?? 0);

        if (errorRate >= 20) {
            alerts.push({
                routeId: route.routeId,
                severity: "critical",
                title: "Critical error rate",
                message: `Error rate is ${errorRate.toFixed(2)}%`
            });
        } else if (errorRate >= 5) {
            alerts.push({
                routeId: route.routeId,
                severity: "warning",
                title: "Elevated error rate",
                message: `Error rate is ${errorRate.toFixed(2)}%`
            });
        }

        if (responseTime > 2000) {
            alerts.push({
                routeId: route.routeId,
                severity: "warning",
                title: "High response time",
                message: `Average response time is ${responseTime.toFixed(2)} ms`
            });
        }
    });

    alertCount.textContent =
        `${alerts.length} ${alerts.length === 1 ? "Alert" : "Alerts"}`;

    if (!alerts.length) {
        alertsList.innerHTML = `
            <div class="health-alert-empty">
                No health alerts detected. All monitored routes are within thresholds.
            </div>
        `;
        return;
    }

    alertsList.innerHTML = alerts.map(alert => {
        const safeSeverity = alert.severity === "critical" ? "critical" : "warning";
        return `
        <div class="health-alert-item ${safeSeverity}">
            <div class="health-alert-content">
                <strong>${escapeHtml(alert.title)}</strong>
                <span>Route: ${escapeHtml(alert.routeId)}</span>
                <p>${escapeHtml(alert.message)}</p>
            </div>
            <span class="health-alert-badge ${safeSeverity}">
                ${escapeHtml(safeSeverity.toUpperCase())}
            </span>
        </div>
    `;
    }).join("");
}
