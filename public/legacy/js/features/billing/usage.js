/**
 * Usage and billing reports.
 */
import { api } from '../../core/api.js';
import { escapeHtml, statCard } from '../../core/format.js';
import { elements, state } from '../../core/state.js';
import { loadTenantBillingDetails } from './tenant-billing.js';

export async function loadUsageBilling() {

	    if (state.role === "PLATFORM_ADMIN") {

	        elements.platformUsagePanel.classList.remove("hidden");
	        elements.tenantUsagePanel.classList.add("hidden");

	        var month = elements.platformUsageMonth.value;
	        var path = "/api/platform/usage";

	        if (month) {
	            path += "?month=" + encodeURIComponent(month);
	        }

	        state.usageReports = await api(path);

	        renderPlatformUsage();

	    } else if (state.role === "TENANT_ADMIN") {

	        elements.tenantUsagePanel.classList.remove("hidden");
	        elements.platformUsagePanel.classList.add("hidden");

	        state.tenantUsage = await api("/api/tenant/usage/current");

	        renderTenantUsage();

	        await loadTenantBillingDetails();

	    }
	}

function renderTenantUsage() {

	    var usage = state.tenantUsage;

	    if (!usage) {
	        elements.tenantUsageStats.innerHTML =
	            '<div class="empty-state"><strong>No usage data</strong></div>';
	        elements.tenantUsageDetails.innerHTML = "";
	        return;
	    }

	    var currency = usage.currency || "INR";

	    var estimatedCost = new Intl.NumberFormat("en-IN", {
	        style: "currency",
	        currency: currency
	    }).format(Number(usage.estimatedCost || 0));

	    var percentage = Number(usage.usagePercentage || 0);
	    var progress = Math.max(0, Math.min(100, percentage));

	    elements.tenantUsageStats.innerHTML =
	        statCard("Total requests", usage.totalRequests.toLocaleString("en-IN"), "CURRENT BILLING MONTH") +
	        statCard("Monthly limit", usage.monthlyLimit.toLocaleString("en-IN"), "REQUEST QUOTA") +
	        statCard("Remaining requests", usage.remainingRequests.toLocaleString("en-IN"), "AVAILABLE QUOTA") +
	        statCard("Estimated cost", estimatedCost, currency);

	    var status = usage.quotaExceeded
	        ? "Quota exceeded"
	        : usage.warningThresholdReached
	            ? "Warning threshold reached"
	            : "Within quota";

	    var statusClass = usage.quotaExceeded
	        ? "status-inactive"
	        : usage.warningThresholdReached
	            ? "status-pending"
	            : "status-active";

	    elements.tenantUsageDetails.innerHTML =
	        '<div class="profile-card">' +
	            '<p class="eyebrow">MONTHLY USAGE STATUS</p>' +
	            '<h2>' + percentage.toFixed(2) + '% used</h2>' +
	            '<p><span class="status ' + statusClass + '">' + status + '</span></p>' +
	            '<div class="usage-progress-track">' +
	                '<div class="usage-progress-fill" style="width:' + progress + '%"></div>' +
	            '</div>' +
	            '<p class="muted">Billing month: ' + escapeHtml(String(usage.billingMonth || "N/A")) + '</p>' +
	            '<p class="muted">Quota: ' + (usage.quotaEnabled ? "Enabled" : "Disabled") + '</p>' +
	        '</div>';

	}

function renderPlatformUsage() {

	    var reports = state.usageReports || [];

	    if (!reports.length) {
	        elements.platformUsageStats.innerHTML = "";
	        elements.platformUsageTableBody.innerHTML = "";
	        elements.platformUsageEmpty.classList.remove("hidden");
	        return;
	    }

	    elements.platformUsageEmpty.classList.add("hidden");

	    var totalRequests = reports.reduce(function (sum, report) {
	        return sum + Number(report.totalRequests || 0);
	    }, 0);

	    var totalCost = reports.reduce(function (sum, report) {
	        return sum + Number(report.estimatedCost || 0);
	    }, 0);

	    var quotaExceeded = reports.filter(function (report) {
	        return report.quotaExceeded;
	    }).length;

	    elements.platformUsageStats.innerHTML =
	        statCard(
	            "Organizations",
	            reports.length.toLocaleString("en-IN"),
	            "ACTIVE ORGANIZATIONS"
	        ) +
	        statCard(
	            "Total requests",
	            totalRequests.toLocaleString("en-IN"),
	            "SELECTED BILLING MONTH"
	        ) +
	        statCard(
	            "Estimated cost",
	            new Intl.NumberFormat("en-IN", {
	                style: "currency",
	                currency: "INR"
	            }).format(totalCost),
	            "AGGREGATED ESTIMATE"
	        ) +
	        statCard(
	            "Quota exceeded",
	            quotaExceeded.toLocaleString("en-IN"),
	            "ORGANIZATIONS"
	        );

	    elements.platformUsageTableBody.innerHTML = reports.map(function (report) {

	        var percentage = Number(report.usagePercentage || 0);
	        var progress = Math.max(0, Math.min(100, percentage));

	        var currency = report.currency || "INR";

	        var cost = new Intl.NumberFormat("en-IN", {
	            style: "currency",
	            currency: currency
	        }).format(Number(report.estimatedCost || 0));

	        var status = report.quotaExceeded
	            ? "Quota exceeded"
	            : "Within quota";

	        var statusClass = report.quotaExceeded
	            ? "status-inactive"
	            : "status-active";

	        return '<tr>' +
	            '<td><strong>' + escapeHtml(String(report.organizationName || "N/A")) + '</strong></td>' +
	            '<td>' + Number(report.totalRequests || 0).toLocaleString("en-IN") + '</td>' +
	            '<td>' + Number(report.monthlyLimit || 0).toLocaleString("en-IN") + '</td>' +
	            '<td>' + Number(report.remainingRequests || 0).toLocaleString("en-IN") + '</td>' +
	            '<td>' +
	                '<strong>' + percentage.toFixed(2) + '%</strong>' +
	                '<div class="usage-progress-track">' +
	                    '<div class="usage-progress-fill" style="width:' + progress + '%"></div>' +
	                '</div>' +
	            '</td>' +
	            '<td>' + cost + '</td>' +
	            '<td><span class="status ' + statusClass + '">' + status + '</span></td>' +
	            '<td>' +
	                '<button class="button button-quiet" type="button" ' +
	                    'data-usage-organization="' + encodeURIComponent(String(report.organizationId)) + '">' +
	                    'Manage plan' +
	                '</button>' +
	            '</td>' +
	        '</tr>';

	    }).join("");

	}
