/**
 * Sidebar navigation and section routing.
 */
import { handlePageError } from '../../core/api.js';
import { elements, state } from '../../core/state.js';
import { openAnalyticsDashboard } from '../analytics/bridge.js';
import { loadAudits } from '../audit/audit.js';
import { loadUsageBilling } from '../billing/usage.js';
import { loadOrganizations } from '../organizations/organizations.js';
import { loadOverview } from '../overview/overview.js';
import { loadRoutes } from '../routes/routes.js';
import { loadTenantOrganization } from '../tenant/organization-profile.js';

export function buildNavigation() {

	    var items = state.role === "PLATFORM_ADMIN" ? [

	        { id: "overview", label: "Overview" },

	        { id: "organizations", label: "Organizations" },

	        { id: "usageBilling", label: "Usage & Billing" }

	    ] : [

	        { id: "overview", label: "Overview" },

	        { id: "routes", label: "Routes" },

	        { id: "organizationProfile", label: "My organization" },

	        { id: "audit", label: "Audit records" },

	        { id: "analytics", label: "Analytics" },

	        { id: "usageBilling", label: "Usage & Billing" }

	    ];

	    elements.mainNavigation.replaceChildren();

	    items.forEach(function(item) {

	        var button = document.createElement("button");

	        button.type = "button";

	        button.dataset.section = item.id;

	        button.textContent = item.label;

	        button.addEventListener("click", function() {

	            if (item.id === "analytics") {

	                openAnalyticsDashboard();

	                return;

	            }

	            navigate(item.id);

	        });

	        elements.mainNavigation.appendChild(button);

	    });

	}

export async function navigate(section) {

	    state.currentSection = section;

	    var sectionMap = {

	        overview: elements.overviewSection,

	        organizations: elements.organizationsSection,

	        routes: elements.routesSection,

	        organizationProfile: elements.organizationProfileSection,

	        audit: elements.auditSection,

	        usageBilling: elements.usageBillingSection

	    };

	    var titleMap = {

	        overview: "Overview",

	        organizations: "Organizations",

	        routes: "Routes",

	        organizationProfile: "My organization",

	        audit: "Audit records",

	        usageBilling: "Usage & Billing"

	    };

	    Object.keys(sectionMap).forEach(function(key) {

	        sectionMap[key].classList.toggle("hidden", key !== section);

	    });

	    elements.mainNavigation.querySelectorAll("button").forEach(function(button) {

	        button.classList.toggle("active", button.dataset.section === section);

	    });

	    elements.pageTitle.textContent = titleMap[section];

	    document.querySelector(".sidebar").classList.remove("open");

	    try {

	        if (section === "overview") {

	            await loadOverview();

	        }

	        else if (section === "organizations") {

	            await loadOrganizations();

	        }

	        else if (section === "routes") {

	            await Promise.all([loadRoutes(), loadTenantOrganization(false)]);

	        }

	        else if (section === "organizationProfile") {

	            await loadTenantOrganization();

	        }

	        else if (section === "audit") {

	            await loadAudits();

	        }

	        else if (section === "usageBilling") {

	            await loadUsageBilling();

	        }

	    }

	    catch (error) {

	        handlePageError(error);

	    }

	}

export function toggleMobileMenu() {
        document.querySelector(".sidebar").classList.toggle("open");
    }

export function defaultRoutePath() {
        if(state.organization && state.organization.slug) {
            return "/" + state.organization.slug + "/";
        }
        return "/";
    }
