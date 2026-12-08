/**
 * Platform organization management.
 */
import { api, toast } from '../../core/api.js';
import { escapeAttribute, escapeHtml, findById, formatDate, setButtonLoading, statusOptions } from '../../core/format.js';
import { elements, state } from '../../core/state.js';
import { openTenantAdminDialog } from './tenant-admin.js';

export async function loadOrganizations(render) {
        state.organizations = await api("/api/platform/organizations");
        if(render !== false) {
            renderOrganizations();
        }
    }

export function renderOrganizations() {
        var query = elements.organizationSearch.value.trim().toLowerCase();
        var organizations = state.organizations.filter(function(organization) {
            return !query || organization.name.toLowerCase().indexOf(query) >= 0 ||
                organization.slug.toLowerCase().indexOf(query) >= 0;
        });

        elements.organizationsTableBody.innerHTML = organizations.map(function(organization) {
            return '<tr>' +
                '<td><div class="cell-primary"><strong>' + escapeHtml(organization.name) + '</strong><small>ID ' + organization.id + '</small></div></td>' +
                '<td><span class="path-code">/' + escapeHtml(organization.slug) + '</span></td>' +
                '<td><select class="status-select" data-action="status" data-id="' + organization.id + '" aria-label="Status for ' + escapeAttribute(organization.name) + '">' +
                statusOptions(organization.status) + '</select></td>' +
                '<td class="cell-secondary">' + formatDate(organization.createdAt) + '</td>' +
                '<td class="align-right"><div class="row-actions">' +
                '<button class="row-action" data-action="admin" data-id="' + organization.id + '">Admin</button>' +
                '<button class="row-action" data-action="edit" data-id="' + organization.id + '">Edit</button>' +
                '<button class="row-action danger" data-action="delete" data-id="' + organization.id + '">Delete</button>' +
                '</div></td></tr>';
        }).join("");

        elements.organizationsEmpty.classList.toggle("hidden", organizations.length !== 0);
        elements.organizationsTableBody.closest(".table-scroll").classList.toggle("hidden", organizations.length === 0);
    }

export function handleOrganizationAction(event) {
        var button = event.target.closest("button[data-action]");
        if(!button) {
            return;
        }
        var organization = findById(state.organizations, button.dataset.id);
        if(!organization) {
            return;
        }
        if(button.dataset.action === "edit") {
            openOrganizationDialog(organization);
        }
        else if(button.dataset.action === "admin") {
            openTenantAdminDialog(organization);
        }
        else if(button.dataset.action === "delete") {
            deleteOrganization(organization);
        }
    }

export async function handleOrganizationStatus(event) {
        var select = event.target.closest('select[data-action="status"]');
        if(!select) {
            return;
        }
        var organization = findById(state.organizations, select.dataset.id);
        var oldStatus = organization.status;
        try {
            await api("/api/platform/organizations/" + organization.id + "/status", {
                method: "PATCH",
                body: { status: select.value }
            });
            organization.status = select.value;
            toast("Status updated", organization.name + " is now " + select.value.toLowerCase() + ".");
        }
        catch(error) {
            select.value = oldStatus;
            toast("Could not update status", error.message, true);
        }
    }

export function openOrganizationDialog(organization) {
        elements.organizationForm.reset();
        elements.organizationId.value = organization ? organization.id : "";
        elements.organizationName.value = organization ? organization.name : "";
        elements.organizationSlug.value = organization ? organization.slug : "";
        elements.organizationDialogTitle.textContent = organization ? "Edit organization" : "New organization";
        elements.organizationDialog.showModal();
        setTimeout(function() { elements.organizationName.focus(); }, 30);
    }

export async function saveOrganization(event) {
        event.preventDefault();
        var id = elements.organizationId.value;
        var submit = event.submitter;
        setButtonLoading(submit, true, "Saving...");
        try {
            await api("/api/platform/organizations" + (id ? "/" + id : ""), {
                method: id ? "PUT" : "POST",
                body: {
                    name: elements.organizationName.value.trim(),
                    slug: elements.organizationSlug.value.trim()
                }
            });
            elements.organizationDialog.close();
            await loadOrganizations();
            toast(id ? "Organization updated" : "Organization created",
                elements.organizationName.value.trim() + " has been saved.");
        }
        catch(error) {
            toast("Could not save organization", error.message, true);
        }
        finally {
            setButtonLoading(submit, false, "Save organization");
        }
    }

async function deleteOrganization(organization) {
        if(!window.confirm("Soft-delete " + organization.name + "? Its tenant administrator will no longer be able to log in.")) {
            return;
        }
        try {
            await api("/api/platform/organizations/" + organization.id, { method: "DELETE" });
            await loadOrganizations();
            toast("Organization deleted", organization.name + " was soft-deleted.");
        }
        catch(error) {
            toast("Could not delete organization", error.message, true);
        }
    }
