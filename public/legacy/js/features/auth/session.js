/**
 * Session restore, logout and view switching.
 *
 * The browser holds no credential. On page load the backend is asked who the
 * cookie belongs to (/api/auth/me). Logout asks the backend to clear the
 * HttpOnly cookie, then resets the local view state.
 */
import { api, toast } from '../../core/api.js';
import { humanRole, initials } from '../../core/format.js';
import { elements, state } from '../../core/state.js';
import { buildNavigation, navigate } from '../shell/navigation.js';

export var ADMIN_ROLES = ["PLATFORM_ADMIN", "TENANT_ADMIN"];
var SESSION_PATH = "/api/auth/me";
var LOGOUT_PATH = "/api/auth/logout";

export function establishSession(details) {
        state.authenticated = true;
        state.username = details.username;
        state.role = details.role;
        state.organizationId = details.organizationId;
    }

export function clearLocalSession() {
        state.authenticated = false;
        state.username = null;
        state.role = null;
        state.organizationId = null;
        state.organizations = [];
        state.routes = [];
        state.organization = null;
        state.audits = [];
    }

// Best-effort: the local session is cleared whether or not the server call succeeds.
export async function requestServerLogout() {
        try {
            await api(LOGOUT_PATH, { method: "POST", publicRequest: true });
        }
        catch(error) {
            // Nothing to do here; the cookie will expire on its own if the server is unreachable.
        }
    }

// Used when the server has already rejected the session (401) or the role is not allowed.
export function expireSession() {
        clearLocalSession();
        showLogin();
        requestServerLogout();
    }

export async function restoreSession() {
        var session = null;
        try {
            session = await api(SESSION_PATH, { publicRequest: true });
        }
        catch(error) {
            session = null;
        }

        if(session && ADMIN_ROLES.indexOf(session.role) >= 0) {
            establishSession(session);
            showDashboard();
            return;
        }

        // A valid session for a role this panel does not serve: end it on the server too.
        if(session) {
            await requestServerLogout();
        }
        clearLocalSession();
        showLogin();
    }

export async function logout(showMessage) {
        await requestServerLogout();
        clearLocalSession();
        showLogin();
        if(showMessage !== false) {
            toast("Signed out", "Your browser session has been cleared.");
        }
    }

export function showLogin() {
        elements.dashboardView.classList.add("hidden");
        elements.loginView.classList.remove("hidden");
        elements.loginForm.classList.remove("hidden");
        elements.signupForm.classList.add("hidden");
        setTimeout(function() { elements.loginUsername.focus(); }, 50);
    }

export function showDashboard() {
        elements.loginView.classList.add("hidden");
        elements.dashboardView.classList.remove("hidden");
        elements.sidebarUsername.textContent = state.username;
        elements.sidebarRole.textContent = humanRole(state.role);
        elements.userInitials.textContent = initials(state.username);
        elements.roleBadge.textContent = state.role;
        elements.breadcrumbRole.textContent = state.role === "PLATFORM_ADMIN" ? "PLATFORM" : "TENANT";
        buildNavigation();
        navigate("overview");
    }

export function togglePassword() {
        var showing = elements.loginPassword.type === "text";
        elements.loginPassword.type = showing ? "password" : "text";
        elements.togglePassword.textContent = showing ? "Show" : "Hide";
    }
