/**
 * Formatting, lookup and HTML-escaping helpers.
 */
export function statusOptions(current) {
        return ["PENDING", "ACTIVE", "SUSPENDED"].map(function(status) {
            return '<option value="' + status + '"' + (status === current ? " selected" : "") + '>' + status + '</option>';
        }).join("");
    }

export function statCard(label, value, detail) {
        return '<article class="stat-card"><span>' + escapeHtml(label) + '</span><strong>' + value + '</strong><small>' + escapeHtml(detail) + '</small></article>';
    }

export function loadingBlock(message) {
        return '<div class="empty-state"><strong>Loading</strong><span>' + escapeHtml(message) + '</span></div>';
    }

export function setButtonLoading(button, loading, text) {
        if(!button) {
            return;
        }
        if(!button.dataset.originalHtml) {
            button.dataset.originalHtml = button.innerHTML;
        }
        button.disabled = loading;
        button.textContent = loading ? text : "";
        if(!loading) {
            button.innerHTML = button.dataset.originalHtml;
        }
    }

export function findById(list, id) {
        return list.find(function(item) { return String(item.id) === String(id); });
    }

export function countBy(list, property, value) {
        return list.filter(function(item) { return item[property] === value; }).length;
    }

export function initials(value) {
        return (value || "GK").split(/[-_.\s]+/).map(function(part) { return part.charAt(0); }).join("").slice(0, 2).toUpperCase();
    }

export function humanRole(role) {
        return role === "PLATFORM_ADMIN" ? "Platform admin" : "Tenant admin";
    }

export function formatDate(value) {
        if(!value) { return "—"; }
        return new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric" }).format(new Date(value));
    }

export function formatDateTime(value) {
        if(!value) { return "—"; }
        return new Intl.DateTimeFormat(undefined, {
            year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
        }).format(new Date(value));
    }

export function prettyJson(value) {
        try {
            return JSON.stringify(JSON.parse(value), null, 2);
        }
        catch(error) {
            return value;
        }
    }

export function escapeHtml(value) {
        return String(value === null || value === undefined ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

export function escapeAttribute(value) {
        return escapeHtml(value).replace(/`/g, "&#096;");
    }
