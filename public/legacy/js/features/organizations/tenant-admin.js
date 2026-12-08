/**
 * Tenant administrator management.
 */
import { api, toast } from '../../core/api.js';
import { setButtonLoading } from '../../core/format.js';
import { elements } from '../../core/state.js';

export async function openTenantAdminDialog(organization) {
        elements.tenantAdminForm.reset();
        elements.tenantAdminOrganizationId.value = organization.id;
        elements.tenantAdminOrganization.textContent = organization.name + " · /" + organization.slug;
        elements.tenantAdminDialogTitle.textContent = "Tenant administrator";
        elements.tenantAdminEnabled.checked = true;
        elements.tenantAdminExists.value = "false";
        elements.deleteTenantAdminButton.classList.add("hidden");
        elements.tenantAdminDialog.showModal();

        try {
            var admin = await api("/api/platform/organizations/" + organization.id + "/tenant-admin", {
                allow404: true
            });
            if(admin) {
                elements.tenantAdminExists.value = "true";
                elements.tenantAdminUsername.value = admin.username;
                elements.tenantAdminEnabled.checked = admin.enabled;
                elements.deleteTenantAdminButton.classList.remove("hidden");
                elements.tenantAdminPassword.placeholder = "Enter a new password";
            }
            else {
                elements.tenantAdminPassword.placeholder = "Minimum 8 characters";
            }
            elements.tenantAdminUsername.focus();
        }
        catch(error) {
            elements.tenantAdminDialog.close();
            toast("Could not load administrator", error.message, true);
        }
    }

export async function saveTenantAdmin(event) {
        event.preventDefault();
        var organizationId = elements.tenantAdminOrganizationId.value;
        var exists = elements.tenantAdminExists.value === "true";
        var submit = event.submitter;
        setButtonLoading(submit, true, "Saving...");
        try {
            await api("/api/platform/organizations/" + organizationId + "/tenant-admin", {
                method: exists ? "PUT" : "POST",
                body: {
                    username: elements.tenantAdminUsername.value.trim(),
                    password: elements.tenantAdminPassword.value,
                    enabled: elements.tenantAdminEnabled.checked
                }
            });
            elements.tenantAdminDialog.close();
            toast(exists ? "Administrator updated" : "Administrator created",
                elements.tenantAdminUsername.value.trim() + " can use the tenant panel.");
        }
        catch(error) {
            toast("Could not save administrator", error.message, true);
        }
        finally {
            setButtonLoading(submit, false, "Save administrator");
        }
    }

export async function deleteTenantAdmin() {
        var organizationId = elements.tenantAdminOrganizationId.value;
        if(!window.confirm("Delete this tenant administrator? This cannot be undone.")) {
            return;
        }
        try {
            await api("/api/platform/organizations/" + organizationId + "/tenant-admin", { method: "DELETE" });
            elements.tenantAdminDialog.close();
            toast("Administrator deleted", "The management account has been removed.");
        }
        catch(error) {
            toast("Could not delete administrator", error.message, true);
        }
    }
