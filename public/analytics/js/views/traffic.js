/**
 * Traffic trend and route traffic views.
 */
import { store } from '../core/store.js';
import { getThemeColors } from '../core/theme.js';
import { escapeHtml } from '../utils/html.js';

function updateTrafficSummary(data) {

    document.getElementById("trafficTotalRequests").textContent =
        data.totalRequests ?? 0;

    document.getElementById("requestsPerMinute").textContent =
        data.requestsPerMinute ?? 0;

    document.getElementById("requestsPerHour").textContent =
        data.requestsPerHour ?? 0;

    document.getElementById("peakRequestCount").textContent =
        data.peakRequestCount ?? 0;

    document.getElementById("peakTrafficTime").textContent =
        data.peakTrafficTime && data.peakTrafficTime !== "No traffic"
            ? String(data.peakTrafficTime).replace("T", " ")
            : "No traffic recorded";
}

function renderTrafficTrendChart(points) {

    const context = document.getElementById("trafficTrendChart");

    if (store.trafficTrendChart) {
        store.trafficTrendChart.destroy();
    }

    const colors = getThemeColors();

    const labels = points.map(point =>
        String(point.time ?? "").replace("T", " ").slice(5, 16)
    );

    const values = points.map(point =>
        point.requestCount ?? 0
    );

    store.trafficTrendChart = new Chart(context, {

        type: "line",

        data: {
            labels,

            datasets: [{
                label: "API Requests",

                data: values,

                borderColor: colors.average,

                backgroundColor:
                    getComputedStyle(document.documentElement)
                        .getPropertyValue("--accent-soft").trim(),

                fill: true,

                tension: 0.35,

                pointRadius: 5,

                pointHoverRadius: 7,

                borderWidth: 3
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    labels: {
                        color: colors.text,
                        usePointStyle: true
                    }
                }
            },

            scales: {
                x: {
                    ticks: {
                        color: colors.text
                    },
                    grid: {
                        color: colors.grid
                    }
                },

                y: {
                    beginAtZero: true,

                    ticks: {
                        precision: 0,
                        color: colors.text
                    },

                    grid: {
                        color: colors.grid
                    }
                }
            }
        }
    });
}

function renderRouteTrafficChart(routes) {

    const context = document.getElementById("routeTrafficChart");

    if (store.routeTrafficChart) {
        store.routeTrafficChart.destroy();
    }

    const colors = getThemeColors();

    store.routeTrafficChart = new Chart(context, {

        type: "doughnut",

        data: {
            labels: routes.map(route => route.routeId),

            datasets: [{
                label: "Requests",

                data: routes.map(route => route.totalRequests ?? 0),

                backgroundColor: [
                    colors.average,
                    colors.success,
                    colors.client,
                    colors.server,
                    colors.max
                ],

                borderWidth: 3,

                borderColor: getComputedStyle(
                    document.documentElement
                ).getPropertyValue("--surface").trim(),

                hoverOffset: 6
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom",

                    labels: {
                        color: colors.text,
                        padding: 16,
                        usePointStyle: true
                    }
                }
            }
        }
    });
}

function renderRouteTrafficTable(routes) {

    const table = document.getElementById("routeTrafficTable");

    if (!routes.length) {
        table.innerHTML = `
            <tr>
                <td colspan="3" class="empty">
                    No route traffic data available.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = routes.map(route => {
        const total = Number.isFinite(Number(route.totalRequests)) ? Number(route.totalRequests) : 0;
        return `
        <tr>
            <td>${escapeHtml(route.routeId)}</td>

            <td>${escapeHtml(String(total))}</td>

            <td>
                ${escapeHtml(Number(route.trafficPercentage ?? 0).toFixed(2))}%
            </td>
        </tr>
    `;
    }).join("");
}

function renderTrafficAlerts(alerts) {

    const alertsList = document.getElementById("trafficAlertsList");

    const alertCount = document.getElementById("trafficAlertCount");

    alertCount.textContent =
        `${alerts.length} ${alerts.length === 1 ? "Alert" : "Alerts"}`;

    if (!alerts.length) {

        alertsList.innerHTML = `
            <div class="health-alert-empty">
                No unusual traffic spikes detected.
            </div>
        `;

        return;
    }

    alertsList.innerHTML = alerts.map(alert => {

        const severity =
            String(alert.severity ?? "WARNING").toLowerCase() === "critical"
                ? "critical"
                : "warning";
        const requestCount = Number.isFinite(Number(alert.requestCount)) ? Number(alert.requestCount) : 0;

        return `
            <div class="health-alert-item ${severity}">

                <div class="health-alert-content">

                    <strong>Unusual Traffic Spike</strong>

                    <span>Route: ${escapeHtml(alert.routeId)}</span>

                    <p>${escapeHtml(alert.message)}</p>

                    <p>Requests detected: ${escapeHtml(String(requestCount))}</p>

                </div>

                <span class="health-alert-badge ${severity}">
                    ${escapeHtml(severity.toUpperCase())}
                </span>

            </div>
        `;
    }).join("");
}

export function renderTrafficAnalytics(data) {

    updateTrafficSummary(data);

    renderTrafficTrendChart(data.trafficTrend ?? []);

    renderRouteTrafficChart(data.routeTraffic ?? []);

    renderRouteTrafficTable(data.routeTraffic ?? []);

    renderTrafficAlerts(data.trafficAlerts ?? []);
}
