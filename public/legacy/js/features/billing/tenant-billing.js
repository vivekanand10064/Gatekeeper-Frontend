/**
 * Tenant quota and billing details.
 */
import { api, toast } from '../../core/api.js';
import { escapeAttribute, escapeHtml, formatDate, setButtonLoading } from '../../core/format.js';
import { elements } from '../../core/state.js';
import { loadUsageBilling } from './usage.js';

export async function loadTenantBillingDetails() {

	    var results = await Promise.all([
	        api("/api/tenant/usage-plan"),
	        api("/api/tenant/billing/history"),
	        api("/api/tenant/billing/invoices")
	    ]);

	    renderTenantQuotaForm(results[0]);
	    renderTenantBilling(results[1], results[2], results[0].currency);
	}

function renderTenantQuotaForm(plan) {

	    var maximum = Number(plan.maxMonthlyRequestLimit);

	    elements.tenantQuotaPanel.innerHTML =
	        '<form id="tenantQuotaForm" class="profile-card profile-edit">' +
	            '<div><h3>Quota settings</h3>' +
	            '<p>You can set your monthly request limit up to ' +
	            maximum.toLocaleString("en-IN") +
	            ' requests. Pricing, billing plan and this maximum are controlled by the platform administrator.</p></div>' +
	            '<label class="field"><span>Monthly request limit</span>' +
	            '<input id="tenantQuotaLimit" type="number" min="1" max="' + escapeAttribute(String(maximum)) + '" value="' +
	            escapeAttribute(String(plan.monthlyRequestLimit)) + '" required></label>' +
	            '<label class="field"><span>Warning threshold (%)</span>' +
	            '<input id="tenantQuotaThreshold" type="number" min="1" max="100" value="' +
	            escapeAttribute(String(plan.warningThresholdPercent)) + '" required></label>' +
	            '<button class="button" type="submit">Save quota settings</button>' +
	        '</form>';

	    document.getElementById("tenantQuotaForm")
	        .addEventListener("submit", saveTenantQuota);
	}

async function saveTenantQuota(event) {

	    event.preventDefault();

	    var submit = event.submitter;

	    setButtonLoading(submit, true, "Saving...");

	    try {

	        await api("/api/tenant/usage-plan", {
	            method: "PUT",
	            body: {
	                monthlyRequestLimit:
	                    Number(document.getElementById("tenantQuotaLimit").value),
	                warningThresholdPercent:
	                    Number(document.getElementById("tenantQuotaThreshold").value)
	            }
	        });

	        await loadUsageBilling();

	        toast("Quota updated", "Your quota settings have been saved.");

	    } catch (error) {

	        toast("Could not update quota", error.message, true);

	    } finally {

	        setButtonLoading(submit, false, "Save quota settings");

	    }
	}

function renderTenantBilling(history, invoices, currency) {

	    var money = function (value, code) {
	        return new Intl.NumberFormat("en-IN", {
	            style: "currency",
	            currency: code || currency || "INR"
	        }).format(Number(value || 0));
	    };

	    var historyRows = history.map(function (report) {
	        return "<tr>" +
	            "<td>" + escapeHtml(String(report.billingMonth)) + "</td>" +
	            "<td>" + Number(report.totalRequests).toLocaleString("en-IN") + "</td>" +
	            "<td>" + Number(report.usagePercentage).toFixed(2) + "%</td>" +
	            "<td>" + money(report.estimatedCost, report.currency) + "</td>" +
	            "</tr>";
	    }).join("");

	    var invoiceRows = invoices.map(function (invoice) {
	        return "<tr>" +
	            "<td>" + escapeHtml(invoice.invoiceNumber) + "</td>" +
	            "<td>" + escapeHtml(String(invoice.billingMonth)) + "</td>" +
	            "<td>" + money(invoice.amount, invoice.currency) + "</td>" +
	            "<td>" + escapeHtml(invoice.status) + "</td>" +
	            "<td>" + escapeHtml(invoice.paymentStatus) + "</td>" +
	            "<td>" + formatDate(invoice.issuedAt) + "</td>" +
	            "</tr>";
	    }).join("");

	    elements.tenantBillingPanel.innerHTML =
	        '<div class="table-card"><div class="section-heading"><div>' +
	        '<p class="eyebrow">BILLING HISTORY</p>' +
	        '<p class="muted">Monthly usage with estimated cost. View only.</p></div></div>' +
	        '<div class="table-scroll"><table><thead><tr>' +
	        "<th>Billing month</th><th>Requests</th><th>Quota used</th><th>Estimated cost</th>" +
	        "</tr></thead><tbody>" + (historyRows ||
	        '<tr><td colspan="4">No billing history yet.</td></tr>') +
	        "</tbody></table></div></div>" +
	        '<div class="table-card"><div class="section-heading"><div>' +
	        '<p class="eyebrow">INVOICES</p>' +
	        '<p class="muted">Invoices are issued by the billing system. View only.</p></div></div>' +
	        '<div class="table-scroll"><table><thead><tr>' +
	        "<th>Invoice</th><th>Billing month</th><th>Amount</th><th>Status</th><th>Payment</th><th>Issued</th>" +
	        "</tr></thead><tbody>" + (invoiceRows ||
	        '<tr><td colspan="6">No invoices yet.</td></tr>') +
	        "</tbody></table></div></div>";
	}
