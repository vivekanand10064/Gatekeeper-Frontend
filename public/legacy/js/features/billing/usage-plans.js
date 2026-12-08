/**
 * Per-organization usage plan editor.
 */
import { api, toast } from '../../core/api.js';
import { setButtonLoading } from '../../core/format.js';
import { elements, state } from '../../core/state.js';
import { loadUsageBilling } from './usage.js';

export async function openUsagePlanDialog(organizationId) {

	    if (state.role !== "PLATFORM_ADMIN") {
	        toast("Access denied", "Only Platform Admin can manage usage plans.", true);
	        return;
	    }

	    try {
	        var plan = await api(
	            "/api/platform/organizations/" +
	            encodeURIComponent(organizationId) +
	            "/usage-plan"
	        );

	        elements.usagePlanForm.dataset.organizationId = organizationId;

	        elements.usagePlanDialogTitle.textContent =
	            "Manage usage plan · Organization " + organizationId;

	        elements.usagePlanMonthlyLimit.value =
	            plan.monthlyRequestLimit ?? "";

	        elements.usagePlanPricePer1000.value =
	            plan.pricePer1000Requests ?? "0";

	        elements.usagePlanWarningThreshold.value =
	            plan.warningThresholdPercent ?? "80";

	        elements.usagePlanCurrency.value =
	            plan.currency || "INR";

	        elements.usagePlanEnabled.checked =
	            plan.enabled === true;

	        elements.usagePlanMaxLimit.value =
	            plan.maxMonthlyRequestLimit ?? "";

	        elements.usagePlanBillingPlan.value =
	            plan.billingPlan || "STANDARD";

	        elements.usagePlanBillingCycle.value =
	            plan.billingCycle || "MONTHLY";

	        elements.usagePlanSubscriptionPrice.value =
	            plan.monthlySubscriptionPrice ?? "0";

	        elements.usagePlanDialog.showModal();

	    } catch (error) {
	        toast("Could not load usage plan", error.message, true);
	    }

	}

export async function saveUsagePlan(event) {

	    event.preventDefault();

	    var organizationId =
	        elements.usagePlanForm.dataset.organizationId;

	    if (!organizationId) {
	        toast("Missing organization", "Please select an organization again.", true);
	        return;
	    }

	    var submit = event.submitter;

	    setButtonLoading(submit, true, "Saving...");

	    try {

	        var request = {
	            monthlyRequestLimit:
	                Number(elements.usagePlanMonthlyLimit.value),

	            pricePer1000Requests:
	                Number(elements.usagePlanPricePer1000.value),

	            warningThresholdPercent:
	                Number(elements.usagePlanWarningThreshold.value),

	            currency:
	                elements.usagePlanCurrency.value.trim().toUpperCase(),

	            enabled:
	                elements.usagePlanEnabled.checked,

	            maxMonthlyRequestLimit:
	                Number(elements.usagePlanMaxLimit.value),

	            billingPlan:
	                elements.usagePlanBillingPlan.value.trim().toUpperCase(),

	            billingCycle:
	                elements.usagePlanBillingCycle.value,

	            monthlySubscriptionPrice:
	                Number(elements.usagePlanSubscriptionPrice.value)
	        };

	        await api(
	            "/api/platform/organizations/" +
	            encodeURIComponent(organizationId) +
	            "/usage-plan",
	            {
	                method: "PUT",
	                body: request
	            }
	        );

	        elements.usagePlanDialog.close();

	        await loadUsageBilling();

	        toast(
	            "Usage plan updated",
	            "The organization's usage plan has been saved."
	        );

	    } catch (error) {

	        toast("Could not save usage plan", error.message, true);

	    } finally {

	        setButtonLoading(submit, false, "Save usage plan");

	    }

	}
