/**
 * Summary cards and status/performance charts.
 */
import { store } from '../core/store.js';
import { getThemeColors } from '../core/theme.js';

/* Summary cards */

export function updateSummary(data) {
    document.getElementById("totalRequests").textContent =
        data.totalRequests ?? 0;

    document.getElementById("successfulRequests").textContent =
        data.successfulRequests ?? 0;

    document.getElementById("failedRequests").textContent =
        data.failedRequests ?? 0;
}

export function updatePerformance(data) {
    document.getElementById("averageResponseTime").textContent =
        `${Number(data.averageResponseTimeMs ?? 0).toFixed(2)} ms`;
}

/* Request status chart */

export function renderStatusChart(summary) {
    const context = document.getElementById("statusChart");

    if (store.statusChart) store.statusChart.destroy();

    const colors = getThemeColors();

    store.statusChart = new Chart(context, {
        type: "doughnut",

        data: {
            labels: [
                "Successful",
                "Client Errors",
                "Server Errors"
            ],

            datasets: [{
                data: [
                    summary.successfulRequests ?? 0,
                    summary.clientErrors ?? 0,
                    summary.serverErrors ?? 0
                ],

                backgroundColor: [
                    colors.success,
                    colors.client,
                    colors.server
                ],

                borderColor: getComputedStyle(
                    document.documentElement
                ).getPropertyValue("--surface").trim(),

                borderWidth: 3,
                hoverOffset: 5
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
                        padding: 18,
                        usePointStyle: true
                    }
                }
            }
        }
    });
}

/* Performance chart */

export function renderPerformanceChart(metrics) {
    const context = document.getElementById("performanceChart");

    if (store.performanceChart) store.performanceChart.destroy();

    const colors = getThemeColors();

    store.performanceChart = new Chart(context, {
        type: "bar",

        data: {
            labels: [
                "Minimum",
                "Average",
                "Maximum"
            ],

            datasets: [{
                label: "Response Time (ms)",

                data: [
                    metrics.minimumResponseTimeMs ?? 0,
                    metrics.averageResponseTimeMs ?? 0,
                    metrics.maximumResponseTimeMs ?? 0
                ],

                backgroundColor: [
                    colors.min,
                    colors.average,
                    colors.max
                ],

                borderRadius: 5,
                maxBarThickness: 90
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
                    ticks: { color: colors.text },
                    grid: { color: colors.grid }
                },

                y: {
                    beginAtZero: true,
                    ticks: { color: colors.text },
                    grid: { color: colors.grid }
                }
            }
        }
    });
}
