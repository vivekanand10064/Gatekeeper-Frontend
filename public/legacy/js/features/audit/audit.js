/**
 * Audit log view.
 */
import { api } from '../../core/api.js';
import { escapeHtml, formatDateTime } from '../../core/format.js';
import { elements, state } from '../../core/state.js';

export async function loadAudits(render) {
        state.audits = await api("/api/tenant/audit-records");
        if(render !== false) {
            renderAudits();
        }
    }

function renderAudits() {
        elements.auditTableBody.innerHTML = state.audits.map(function(audit) {
            return '<tr><td><div class="cell-primary"><strong>' + escapeHtml(audit.action) + '</strong><small>' + audit.durationMs + ' ms</small></div></td>' +
                '<td><div class="cell-primary"><strong>' + escapeHtml(audit.resourceType) + '</strong><small>' + escapeHtml(audit.resourceId) + '</small></div></td>' +
                '<td>' + escapeHtml(audit.actor) + '</td><td><span class="status status-active">' + escapeHtml(audit.result) + '</span></td>' +
                '<td class="cell-secondary">' + escapeHtml(audit.correlationId || "—") + '</td>' +
                '<td class="cell-secondary">' + formatDateTime(audit.createdAt) + '</td></tr>';
        }).join("");
        elements.auditEmpty.classList.toggle("hidden", state.audits.length !== 0);
        elements.auditTableBody.closest(".table-scroll").classList.toggle("hidden", state.audits.length === 0);
    }
