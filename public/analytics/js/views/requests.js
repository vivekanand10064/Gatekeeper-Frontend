/**
 * Request event table and CSV export.
 */
import { store } from '../core/store.js';
import { escapeCsvValue, escapeHtml } from '../utils/html.js';

/* Recent API requests */

export function renderRequestTable(events) {
    const table = document.getElementById("requestTable");

    if (!events.length) {
        table.innerHTML =
            '<tr><td colspan="5" class="empty">No requests found for this date range</td></tr>';
        return;
    }

    const sortedEvents = [...events].sort(
        (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
    );

    table.innerHTML = sortedEvents.map(event => {
        const statusNum = Number(event.responseStatus);
        const statusClass =
            statusNum >= 500
                ? "failure"
                : statusNum >= 400
                    ? "warning"
                    : "success";
        const displayStatus = Number.isFinite(statusNum) ? String(statusNum) : "--";

        return `
            <tr>
                <td>${escapeHtml(event.requestMethod)}</td>
                <td>${escapeHtml(event.requestPath)}</td>
                <td class="${statusClass}">
                    ${escapeHtml(displayStatus)}
                </td>
                <td>${escapeHtml(Number(event.responseTimeMs ?? 0).toFixed(2))} ms</td>
                <td>${escapeHtml(
                    event.timestamp
                        ? new Date(event.timestamp).toLocaleString()
                        : "--"
                )}</td>
            </tr>
        `;
    }).join("");
}

export function exportRequestEvents(events = store.currentEvents, fileLabel = "analytics") {
    if (!events.length) {
        alert("No request records available for the selected date range.");
        return;
    }

    const headers = [
        "Timestamp",
        "Route ID",
        "Method",
        "Request Path",
        "Response Status",
        "Response Time (ms)",
        "Client IP",
        "User Agent"
    ];

    const rows = events.map(event => [
        event.timestamp,
        event.routeId,
        event.requestMethod,
        event.requestPath,
        event.responseStatus,
        event.responseTimeMs,
        event.clientIp,
        event.userAgent
    ]);

    const csvContent = [
        headers.map(escapeCsvValue).join(","),
        ...rows.map(row => row.map(escapeCsvValue).join(","))
    ].join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    const date = new Date().toISOString().slice(0, 10);

    link.href = url;
    link.download = `gatekeeper-${fileLabel}-${date}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}
