/**
 * Tenant organization profile.
 */
import { api, toast } from '../../core/api.js';
import { escapeAttribute, escapeHtml, formatDate, setButtonLoading } from '../../core/format.js';
import { elements, state } from '../../core/state.js';

export async function loadTenantOrganization(render) {
        state.organization = await api("/api/tenant/organization");
        if(render !== false) {
            renderTenantOrganization();
        }
    }

function renderTenantOrganization() {
        var organization = state.organization;
        elements.tenantOrganizationCard.innerHTML =
            '<article class="profile-card"><p class="eyebrow">TENANT IDENTITY</p><h2>' + escapeHtml(organization.name) + '</h2>' +
            '<p class="muted">/' + escapeHtml(organization.slug) + '</p><div class="profile-details">' +
            '<div><span>ORGANIZATION ID</span><strong>' + organization.id + '</strong></div>' +
            '<div><span>STATUS</span><strong>' + escapeHtml(organization.status) + '</strong></div>' +
            '<div><span>CREATED</span><strong>' + formatDate(organization.createdAt) + '</strong></div>' +
            '<div><span>LAST UPDATED</span><strong>' + formatDate(organization.updatedAt) + '</strong></div>' +
            '</div></article>' +
            '<form id="tenantOrganizationForm" class="profile-card profile-edit"><div><h3>Update organization profile</h3>' +
            '<p>The URL slug and lifecycle status remain platform-controlled.</p></div>' +
            '<label class="field"><span>Organization name</span><input id="tenantOrganizationName" maxlength="150" value="' + escapeAttribute(organization.name) + '" required></label>' +
            '<label class="field"><span>Description</span><textarea id="tenantOrganizationDescription" maxlength="1000" rows="3">' + escapeHtml(organization.description || "") + '</textarea></label>' +
            '<label class="field"><span>Contact email</span><input id="tenantOrganizationEmail" type="email" maxlength="255" value="' + escapeAttribute(organization.contactEmail || "") + '"></label>' +
            '<label class="field"><span>Contact phone</span><input id="tenantOrganizationPhone" maxlength="30" value="' + escapeAttribute(organization.contactPhone || "") + '"></label>' +
            '<button class="button" type="submit">Save profile</button></form>';
        document.getElementById("tenantOrganizationForm").addEventListener("submit", saveTenantOrganization);
    }

async function saveTenantOrganization(event) {
        event.preventDefault();
        var submit = event.submitter;
        var name = document.getElementById("tenantOrganizationName").value.trim();
        var body = {
            name: name,
            description: document.getElementById("tenantOrganizationDescription").value.trim(),
            contactEmail: document.getElementById("tenantOrganizationEmail").value.trim(),
            contactPhone: document.getElementById("tenantOrganizationPhone").value.trim()
        };
        setButtonLoading(submit, true, "Saving...");
        try {
            await api("/api/tenant/organization", { method: "PUT", body: body });
            await loadTenantOrganization();
            toast("Organization updated", "Your organization profile has been saved.");
        }
        catch(error) {
            toast("Could not update organization", error.message, true);
        }
        finally {
            setButtonLoading(submit, false, "Save profile");
        }
    }
