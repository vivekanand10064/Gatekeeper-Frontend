/**
 * Route configuration CRUD and versions.
 */
import { api, toast } from '../../core/api.js';
import { escapeAttribute, escapeHtml, findById, formatDateTime, loadingBlock, prettyJson, setButtonLoading } from '../../core/format.js';
import { elements, state } from '../../core/state.js';
import { defaultRoutePath } from '../shell/navigation.js';

export async function loadRoutes(render) {
        state.routes = await api("/api/tenant/routes");
        if(render !== false) {
            renderRoutes();
        }
    }

export function renderRoutes() {
        var query = elements.routeSearch.value.trim().toLowerCase();
        var routes = state.routes.filter(function(route) {
            return !query || route.routeId.toLowerCase().indexOf(query) >= 0 ||
                route.name.toLowerCase().indexOf(query) >= 0 || route.pathPattern.toLowerCase().indexOf(query) >= 0;
        });

        elements.routesTableBody.innerHTML = routes.map(function(route) {
            var tags = [];
            if(route.requestsPerMinute) { tags.push(route.requestsPerMinute + "/min"); }
            if(route.idempotencyEnabled) { tags.push("Idempotent"); }
            if(route.headerRules.length) { tags.push(route.headerRules.length + " headers"); }
            if(!tags.length) { tags.push("Base routing"); }
            return '<tr>' +
                '<td><div class="cell-primary"><strong>' + escapeHtml(route.name) + '</strong><small>' + escapeHtml(route.routeId) + ' · ' + escapeHtml(route.allowedMethods.join(", ")) + '</small></div></td>' +
                '<td><span class="path-code" title="' + escapeAttribute(route.pathPattern) + '">' + escapeHtml(route.pathPattern) + '</span></td>' +
                '<td><div class="policy-tags">' + tags.map(function(tag) { return '<span class="policy-tag">' + escapeHtml(tag) + '</span>'; }).join("") + '</div></td>' +
                '<td><span class="status ' + (route.active ? "status-active" : "status-inactive") + '">' + (route.active ? "ACTIVE" : "INACTIVE") + '</span></td>' +
                '<td class="cell-secondary">v' + route.configurationVersion + '</td>' +
                '<td class="align-right"><div class="row-actions">' +
                '<button class="row-action" data-action="versions" data-id="' + route.id + '">Versions</button>' +
                '<button class="row-action" data-action="toggle" data-id="' + route.id + '">' + (route.active ? "Deactivate" : "Activate") + '</button>' +
                '<button class="row-action" data-action="edit" data-id="' + route.id + '">Edit</button>' +
                '<button class="row-action danger" data-action="delete" data-id="' + route.id + '">Delete</button>' +
                '</div></td></tr>';
        }).join("");

        elements.routesEmpty.classList.toggle("hidden", routes.length !== 0);
        elements.routesTableBody.closest(".table-scroll").classList.toggle("hidden", routes.length === 0);
    }

export function handleRouteAction(event) {
        var button = event.target.closest("button[data-action]");
        if(!button) {
            return;
        }
        var route = findById(state.routes, button.dataset.id);
        if(!route) {
            return;
        }
        if(button.dataset.action === "edit") {
            openRouteDialog(route);
        }
        else if(button.dataset.action === "toggle") {
            toggleRoute(route);
        }
        else if(button.dataset.action === "versions") {
            showVersions(route);
        }
        else if(button.dataset.action === "delete") {
            deleteRoute(route);
        }
    }

export function openRouteDialog(route) {
        elements.routeForm.reset();
        elements.headerRulesContainer.replaceChildren();
        elements.routePk.value = route ? route.id : "";
        elements.routeDialogTitle.textContent = route ? "Edit route" : "New route";
        elements.routeId.value = route ? route.routeId : "";
        elements.routeId.disabled = Boolean(route);
        elements.routeName.value = route ? route.name : "";
        elements.routePathPattern.value = route ? route.pathPattern : defaultRoutePath();
        elements.routeTargetBaseUrl.value = route ? route.targetBaseUrl : "";
        elements.routeTargetPathPrefix.value = route ? route.targetPathPrefix : "/";
        elements.routeRequestsPerMinute.value = route && route.requestsPerMinute ? route.requestsPerMinute : "";
        elements.routeResponseTimeout.value = route ? route.responseTimeoutMs : 3000;
        elements.routeAllowedMethods.value = route ? route.allowedMethods.join(", ") : "GET";
        elements.routeIdempotency.checked = route ? route.idempotencyEnabled : false;
        elements.routeActive.checked = route ? route.active : false;
        if(route) {
            route.headerRules.forEach(addHeaderRule);
        }
        elements.routeDialog.showModal();
        setTimeout(function() { (route ? elements.routeName : elements.routeId).focus(); }, 30);
    }

export function addHeaderRule(rule) {
        var row = document.createElement("div");
        row.className = "rule-row";
        row.innerHTML =
            '<select class="rule-direction" aria-label="Header direction"><option value="REQUEST">Request</option><option value="RESPONSE">Response</option></select>' +
            '<select class="rule-action" aria-label="Header action"><option value="ADD">Add</option><option value="REMOVE">Remove</option></select>' +
            '<input class="rule-name" placeholder="Header name" maxlength="200" aria-label="Header name" required>' +
            '<input class="rule-value" placeholder="Header value" maxlength="2000" aria-label="Header value">' +
            '<button class="icon-button remove-rule" type="button" aria-label="Remove header rule">×</button>';
        row.querySelector(".rule-direction").value = rule && rule.direction ? rule.direction : "REQUEST";
        row.querySelector(".rule-action").value = rule && rule.action ? rule.action : "ADD";
        row.querySelector(".rule-name").value = rule && rule.headerName ? rule.headerName : "";
        row.querySelector(".rule-value").value = rule && rule.headerValue ? rule.headerValue : "";
        elements.headerRulesContainer.appendChild(row);
    }

export function removeHeaderRule(event) {
        var button = event.target.closest(".remove-rule");
        if(button) {
            button.closest(".rule-row").remove();
        }
    }

export async function saveRoute(event) {
        event.preventDefault();
        var id = elements.routePk.value;
        var methods = elements.routeAllowedMethods.value.split(",").map(function(method) {
            return method.trim().toUpperCase();
        }).filter(Boolean);
        var headerRules = Array.prototype.map.call(elements.headerRulesContainer.querySelectorAll(".rule-row"), function(row) {
            var action = row.querySelector(".rule-action").value;
            return {
                direction: row.querySelector(".rule-direction").value,
                action: action,
                headerName: row.querySelector(".rule-name").value.trim(),
                headerValue: action === "REMOVE" ? null : row.querySelector(".rule-value").value.trim()
            };
        });
        var body = {
            routeId: elements.routeId.value.trim(),
            name: elements.routeName.value.trim(),
            pathPattern: elements.routePathPattern.value.trim(),
            targetBaseUrl: elements.routeTargetBaseUrl.value.trim(),
            targetPathPrefix: elements.routeTargetPathPrefix.value.trim(),
            requestsPerMinute: elements.routeRequestsPerMinute.value ? Number(elements.routeRequestsPerMinute.value) : null,
            responseTimeoutMs: Number(elements.routeResponseTimeout.value),
            idempotencyEnabled: elements.routeIdempotency.checked,
            active: elements.routeActive.checked,
            allowedMethods: methods,
            headerRules: headerRules
        };
        var submit = event.submitter;
        setButtonLoading(submit, true, "Saving...");
        try {
            await api("/api/tenant/routes" + (id ? "/" + id : ""), {
                method: id ? "PUT" : "POST",
                body: body
            });
            elements.routeDialog.close();
            await loadRoutes();
            toast(id ? "Route updated" : "Route created", body.routeId + " was saved as a new configuration version.");
        }
        catch(error) {
            toast("Could not save route", error.message, true);
        }
        finally {
            setButtonLoading(submit, false, "Save route");
        }
    }

async function toggleRoute(route) {
        try {
            await api("/api/tenant/routes/" + route.id + "/status", {
                method: "PATCH",
                body: { active: !route.active }
            });
            await loadRoutes();
            toast(route.active ? "Route deactivated" : "Route activated",
                route.routeId + " received a new configuration version.");
        }
        catch(error) {
            toast("Could not change route status", error.message, true);
        }
    }

async function deleteRoute(route) {
        if(!window.confirm("Delete route " + route.routeId + "? Its configuration history will remain available.")) {
            return;
        }
        try {
            await api("/api/tenant/routes/" + route.id, { method: "DELETE" });
            await loadRoutes();
            toast("Route deleted", route.routeId + " was removed; its version history was retained.");
        }
        catch(error) {
            toast("Could not delete route", error.message, true);
        }
    }

async function showVersions(route) {
        elements.versionsDialogTitle.textContent = route.routeId + " versions";
        elements.versionsTimeline.innerHTML = loadingBlock("Loading route history...");
        elements.versionsDialog.showModal();
        try {
            var versions = await api("/api/tenant/route-versions/" + encodeURIComponent(route.routeId));
            if(!versions.length) {
                elements.versionsTimeline.innerHTML = '<div class="empty-state"><strong>No versions found</strong><span>This route has no history yet.</span></div>';
                return;
            }
            elements.versionsTimeline.innerHTML = versions.map(function(version) {
                return '<article class="timeline-item"><div><h3>Version ' + version.versionNumber + ' · ' + escapeHtml(version.changeType) + '</h3>' +
                    '<p>' + formatDateTime(version.createdAt) + '</p><details><summary>View JSON snapshot</summary><pre>' +
                    escapeHtml(prettyJson(version.configurationSnapshot)) + '</pre></details></div>' +
                    '<span class="status status-active">v' + version.versionNumber + '</span></article>';
            }).join("");
        }
        catch(error) {
            elements.versionsDialog.close();
            toast("Could not load versions", error.message, true);
        }
    }
