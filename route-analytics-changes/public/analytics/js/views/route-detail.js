/**
 * Rendering for the individual route analytics page (route-analytics.html).
 */
import { store } from '../core/store.js';
import { getThemeColors } from '../core/theme.js';
import { escapeHtml } from '../utils/html.js';

const HEALTH_BADGE_CLASSES = {
    HEALTHY: "health-healthy",
    WARNING: "health-warning",
    CRITICAL: "health-critical"
};

// How many recent requests to list in the table.
const RECENT_REQUEST_LIMIT = 10;

/**
 * @param route         one item from /api/analytics/routes (or null)
 * @param routeTraffic  this route's item from traffic.routeTraffic (or null)
 * @param events        this route's request events, newest first
 */
export function renderRouteDetail(route, routeTraffic, events) {
    renderSummary(route, routeTraffic);
    renderRouteDetailChart(route ? events : []);
    renderRecentRequests(route ? events.slice(0, RECENT_REQUEST_LIMIT) : []);
}

function renderSummary(route, routeTraffic) {
    const fields = {
        total: document.getElementById("selectedRouteTotal"),
        success: document.getElementById("selectedRouteSuccess"),
        failed: document.getElementById("selectedRouteFailed"),
        latency: document.getElementById("selectedRouteLatency"),
        errorRate: document.getElementById("selectedRouteErrorRate"),
        trafficShare: document.getElementById("selectedRouteTrafficShare"),
        health: document.getElementById("selectedRouteHealth"),
        healthMessage: document.getElementById("selectedRouteHealthMessage")
    };

    if (!route) {
        ["total", "success", "failed", "latency", "errorRate", "trafficShare", "health"]
            .forEach(key => { fields[key].textContent = "--"; });
        fields.health.className = "health-badge";
        fields.healthMessage.textContent = "No route data available.";
        return;
    }

    fields.total.textContent = Number(route.totalRequests ?? 0).toLocaleString();
    fields.success.textContent = Number(route.successfulRequests ?? 0).toLocaleString();
    fields.failed.textContent = Number(route.failedRequests ?? 0).toLocaleString();
    fields.latency.textContent = `${Number(route.averageResponseTimeMs ?? 0).toFixed(2)} ms`;
    fields.errorRate.textContent = `${Number(route.errorRatePercent ?? 0).toFixed(2)}%`;
    fields.trafficShare.textContent =
        `${Number(routeTraffic?.trafficPercentage ?? 0).toFixed(2)}%`;

    const health = String(route.healthStatus ?? "UNKNOWN");
    const healthClass = Object.prototype.hasOwnProperty.call(HEALTH_BADGE_CLASSES, health)
        ? HEALTH_BADGE_CLASSES[health]
        : "";

    fields.health.textContent = health;
    fields.health.className = `health-badge ${healthClass}`;
    fields.healthMessage.textContent = route.healthMessage ?? "No health details available.";
}

function renderRecentRequests(events) {
    const table = document.getElementById("selectedRouteRequestTable");

    if (!events.length) {
        table.innerHTML =
            '<tr><td colspan="5" class="empty">No requests found for this route in the selected date range.</td></tr>';
        return;
    }

    table.innerHTML = events.map(event => {
        const statusNum = Number(event.responseStatus);
        const statusClass = statusNum >= 500
            ? "failure"
            : statusNum >= 400 ? "warning" : "success";
        const displayStatus = Number.isFinite(statusNum) ? String(statusNum) : "--";

        return `
            <tr>
                <td>${escapeHtml(event.requestMethod)}</td>
                <td>${escapeHtml(event.requestPath)}</td>
                <td class="${statusClass}">${escapeHtml(displayStatus)}</td>
                <td>${escapeHtml(Number(event.responseTimeMs ?? 0).toFixed(2))} ms</td>
                <td>${escapeHtml(event.timestamp ? new Date(event.timestamp).toLocaleString() : "--")}</td>
            </tr>
        `;
    }).join("");
}

function renderRouteDetailChart(events) {
    const canvas = document.getElementById("routeDetailChart");
    if (!canvas) return;

    if (store.routeDetailChart) {
        store.routeDetailChart.destroy();
        store.routeDetailChart = null;
    }

    const colors = getThemeColors();
    const dailyCounts = new Map();

    events.forEach(event => {
        if (!event.timestamp) return;
        const date = new Date(event.timestamp);
        if (Number.isNaN(date.getTime())) return;
        const key = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");
        dailyCounts.set(key, (dailyCounts.get(key) || 0) + 1);
    });

    const labels = [...dailyCounts.keys()].sort();
    const values = labels.map(label => dailyCounts.get(label));

    store.routeDetailChart = new Chart(canvas, {
        type: "line",
        data: {
            labels: labels.length ? labels : ["No request data"],
            datasets: [{
                label: "Requests",
                data: labels.length ? values : [0],
                borderColor: colors.average,
                backgroundColor: getComputedStyle(document.documentElement)
                    .getPropertyValue("--accent-soft").trim(),
                fill: true,
                tension: 0.3,
                pointRadius: 4,
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: colors.text, usePointStyle: true } },
                tooltip: { enabled: labels.length > 0 }
            },
            scales: {
                x: { ticks: { color: colors.text }, grid: { color: colors.grid } },
                y: {
                    beginAtZero: true,
                    ticks: { precision: 0, color: colors.text },
                    grid: { color: colors.grid }
                }
            }
        }
    });
}
