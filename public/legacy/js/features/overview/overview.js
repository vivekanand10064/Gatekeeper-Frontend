/**
 * Overview dashboards for platform and tenant.
 */
import { countBy, escapeHtml, loadingBlock, statCard } from '../../core/format.js';
import { elements, state } from '../../core/state.js';
import { loadAudits } from '../audit/audit.js';
import { loadOrganizations } from '../organizations/organizations.js';
import { loadRoutes } from '../routes/routes.js';
import { navigate } from '../shell/navigation.js';
import { loadTenantOrganization } from '../tenant/organization-profile.js';

export async function loadOverview() {
        elements.overviewSection.innerHTML = loadingBlock("Loading control-plane summary...");
        if(state.role === "PLATFORM_ADMIN") {
            await loadOrganizations(false);
            renderPlatformOverview();
        }
        else {
            await Promise.all([loadRoutes(false), loadTenantOrganization(false), loadAudits(false)]);
            renderTenantOverview();
        }
    }

function renderPlatformOverview() {
        var active = countBy(state.organizations, "status", "ACTIVE");
        var pending = countBy(state.organizations, "status", "PENDING");
        var suspended = countBy(state.organizations, "status", "SUSPENDED");
        elements.overviewSection.innerHTML =
            '<div class="section-heading"><div><p class="eyebrow">PLATFORM OPERATIONS</p><h1>Control plane overview</h1>' +
            '<p class="muted">Tenant provisioning and platform-level access at a glance.</p></div></div>' +
            '<div class="stats-grid">' +
            statCard("Organizations", state.organizations.length, "TOTAL TENANTS") +
            statCard("Active", active, "READY TO CONFIGURE") +
            statCard("Awaiting action", pending + suspended, pending + " PENDING · " + suspended + " SUSPENDED") +
            '</div>' +
            '<div class="spotlight-card"><div><p class="eyebrow" style="color:var(--lime)">NEXT PLATFORM ACTION</p>' +
            '<h2>Provision a tenant without crossing its boundary.</h2>' +
            '<p>Create an organization, assign exactly one tenant administrator, then activate it. The tenant receives its own JWT-scoped workspace.</p></div>' +
            '<button class="button" type="button" id="overviewPlatformAction">Manage organizations →</button></div>';
        document.getElementById("overviewPlatformAction").addEventListener("click", function() { navigate("organizations"); });
    }

function renderTenantOverview() {
        var active = state.routes.filter(function(route) { return route.active; }).length;
        var policies = state.routes.filter(function(route) {
            return route.requestsPerMinute || route.idempotencyEnabled || route.headerRules.length;
        }).length;
        var name = state.organization ? state.organization.name : "Your tenant";
        elements.overviewSection.innerHTML =
            '<div class="section-heading"><div><p class="eyebrow">TENANT CONTROL PLANE</p><h1>' + escapeHtml(name) + '</h1>' +
            '<p class="muted">Your organization\'s gateway configuration, isolated by the JWT tenant claim.</p></div></div>' +
            '<div class="stats-grid">' +
            statCard("Routes", state.routes.length, "TOTAL CONFIGURED") +
            statCard("Active", active, "AVAILABLE TO GATEWAY") +
            statCard("Policy-enabled", policies, state.audits.length + " AUDIT RECORDS") +
            '</div>' +
            '<div class="spotlight-card"><div><p class="eyebrow" style="color:var(--lime)">GATEWAY CONFIGURATION</p>' +
            '<h2>Shape traffic before it reaches your services.</h2>' +
            '<p>Define paths, destinations, methods, rate limits, idempotency and header transformations. Every mutation receives a durable version.</p></div>' +
            '<button class="button" type="button" id="overviewTenantAction">Manage routes →</button></div>';
        document.getElementById("overviewTenantAction").addEventListener("click", function() { navigate("routes"); });
    }
