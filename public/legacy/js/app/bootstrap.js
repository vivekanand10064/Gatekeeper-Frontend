/**
 * DOM element lookup and event wiring.
 */
import { elements } from '../core/state.js';
import { toggleTheme } from '../core/theme.js';
import { loadAudits } from '../features/audit/audit.js';
import { login, showAuthForm, signup } from '../features/auth/auth-forms.js';
import { logout, togglePassword } from '../features/auth/session.js';
import { openUsagePlanDialog, saveUsagePlan } from '../features/billing/usage-plans.js';
import { loadUsageBilling } from '../features/billing/usage.js';
import { handleOrganizationAction, handleOrganizationStatus, loadOrganizations, openOrganizationDialog, renderOrganizations, saveOrganization } from '../features/organizations/organizations.js';
import { deleteTenantAdmin, saveTenantAdmin } from '../features/organizations/tenant-admin.js';
import { addHeaderRule, handleRouteAction, loadRoutes, openRouteDialog, removeHeaderRule, renderRoutes, saveRoute } from '../features/routes/routes.js';
import { toggleMobileMenu } from '../features/shell/navigation.js';

export function cacheElements() {
        var ids = [
            "loginView", "dashboardView", "loginForm", "loginUsername", "loginPassword", "loginButton",
            "loginError", "togglePassword",
            "signupForm", "signupOrganizationName", "signupUsername", "signupEmail", "signupPhone",
            "signupDescription", "signupPassword", "signupConfirmPassword", "signupError", "signupNotice",
            "signupButton", "showSignupButton", "showLoginButton", "mainNavigation", "sidebarUsername", "sidebarRole", "userInitials",
            "logoutButton", "mobileMenuButton", "breadcrumbRole", "pageTitle", "roleBadge", "overviewSection",
			"organizationsSection", "routesSection", "organizationProfileSection", "auditSection",
			"usageBillingSection", "refreshUsageButton",
			"platformUsagePanel", "platformUsageMonth", "platformUsageStats",
			"platformUsageTableBody", "platformUsageEmpty",
			"tenantUsagePanel", "tenantUsageStats", "tenantUsageDetails",
			"usagePlanDialog", "usagePlanForm", "usagePlanDialogTitle",
			"usagePlanMonthlyLimit", "usagePlanPricePer1000",
			"usagePlanWarningThreshold", "usagePlanCurrency", "usagePlanEnabled",
			"usagePlanMaxLimit", "usagePlanBillingPlan", "usagePlanBillingCycle",
			"usagePlanSubscriptionPrice", "tenantQuotaPanel", "tenantBillingPanel",
            "createOrganizationButton", "refreshOrganizationsButton", "organizationSearch", "organizationsTableBody",
            "organizationsEmpty", "createRouteButton", "refreshRoutesButton", "routeSearch", "routesTableBody",
            "routesEmpty", "tenantOrganizationCard", "refreshAuditButton", "auditTableBody", "auditEmpty",
            "organizationDialog", "organizationForm", "organizationDialogTitle", "organizationId", "organizationName",
            "organizationSlug", "tenantAdminDialog", "tenantAdminForm", "tenantAdminDialogTitle",
            "tenantAdminOrganization", "tenantAdminOrganizationId", "tenantAdminExists", "tenantAdminUsername",
            "tenantAdminPassword", "tenantAdminEnabled", "deleteTenantAdminButton", "routeDialog", "routeForm",
            "routeDialogTitle", "routePk", "routeId", "routeName", "routePathPattern", "routeTargetBaseUrl",
            "routeTargetPathPrefix", "routeRequestsPerMinute", "routeResponseTimeout", "routeAllowedMethods",
            "routeIdempotency", "routeActive", "addHeaderRuleButton", "headerRulesContainer", "versionsDialog",
            "versionsDialogTitle", "versionsTimeline", "toastContainer",			"themeToggleButton",
			"themeToggleIcon",
			"themeToggleText"
        ];

        ids.forEach(function(id) {
            elements[id] = document.getElementById(id);
        });
    }

export function bindEvents() {
		elements.themeToggleButton.addEventListener("click", toggleTheme);
        elements.loginForm.addEventListener("submit", login);
        elements.signupForm.addEventListener("submit", signup);
        elements.showSignupButton.addEventListener("click", function() { showAuthForm("signup"); });
        elements.showLoginButton.addEventListener("click", function() { showAuthForm("login"); });
        elements.togglePassword.addEventListener("click", togglePassword);
        elements.logoutButton.addEventListener("click", logout);
        elements.mobileMenuButton.addEventListener("click", toggleMobileMenu);
        elements.createOrganizationButton.addEventListener("click", function() { openOrganizationDialog(); });
        elements.refreshOrganizationsButton.addEventListener("click", loadOrganizations);
        elements.organizationSearch.addEventListener("input", renderOrganizations);
        elements.organizationsTableBody.addEventListener("click", handleOrganizationAction);
        elements.organizationsTableBody.addEventListener("change", handleOrganizationStatus);
        elements.organizationForm.addEventListener("submit", saveOrganization);
        elements.tenantAdminForm.addEventListener("submit", saveTenantAdmin);
        elements.deleteTenantAdminButton.addEventListener("click", deleteTenantAdmin);
        elements.createRouteButton.addEventListener("click", function() { openRouteDialog(); });
        elements.refreshRoutesButton.addEventListener("click", loadRoutes);
        elements.routeSearch.addEventListener("input", renderRoutes);
        elements.routesTableBody.addEventListener("click", handleRouteAction);
        elements.routeForm.addEventListener("submit", saveRoute);
		elements.usagePlanForm.addEventListener("submit", saveUsagePlan);
        elements.addHeaderRuleButton.addEventListener("click", function() { addHeaderRule(); });
        elements.headerRulesContainer.addEventListener("click", removeHeaderRule);
        elements.refreshAuditButton.addEventListener("click", loadAudits);
		elements.refreshUsageButton.addEventListener("click", loadUsageBilling);
		elements.platformUsageMonth.addEventListener("change", loadUsageBilling);
		elements.platformUsageTableBody.addEventListener("click", function(event) {

		    var button = event.target.closest("[data-usage-organization]");

		    if (!button) {
		        return;
		    }

		    var organizationId = button.dataset.usageOrganization;

		    openUsagePlanDialog(organizationId);

		});
        document.querySelectorAll(".close-dialog").forEach(function(button) {
            button.addEventListener("click", function() {
                button.closest("dialog").close();
            });
        });

        document.querySelectorAll("dialog").forEach(function(dialog) {
            dialog.addEventListener("click", function(event) {
                if(event.target === dialog) {
                    dialog.close();
                }
            });
        });

        document.querySelectorAll(".demo-login").forEach(function(button) {
            button.addEventListener("click", function() {
                elements.loginUsername.value = button.dataset.username;
                elements.loginPassword.value = button.dataset.password;
                elements.loginPassword.focus();
            });
        });
    }
