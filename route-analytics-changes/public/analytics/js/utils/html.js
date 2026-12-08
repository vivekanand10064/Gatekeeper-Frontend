/**
 * HTML, attribute, URL parameter and CSV escaping helpers.
 */
const ROUTE_ID_PATTERN = /^[A-Za-z0-9._:-]{1,100}$/;

export function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

export function escapeAttribute(value) {
    return escapeHtml(value).replace(/`/g, "&#96;");
}

export function sanitizeRouteId(value) {
    if (typeof value !== "string") {
        return null;
    }
    const trimmed = value.trim();
    if (!ROUTE_ID_PATTERN.test(trimmed)) {
        return null;
    }
    return trimmed;
}

export function buildRouteDetailUrl(routeId) {
    const cleanId = sanitizeRouteId(routeId);
    if (!cleanId) {
        return null;
    }
    return `/analytics/route-analytics.html?routeId=${encodeURIComponent(cleanId)}`;
}

export function escapeCsvValue(value) {
    let text = String(value ?? "");

    // Protect spreadsheet users from CSV formula injection.
    if (/^[=+\-@\t\r]/.test(text)) {
        text = "'" + text;
    }

    return `"${text.replace(/"/g, '""')}"`;
}