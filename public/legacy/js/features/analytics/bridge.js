/**
 * Opens the analytics dashboard.
 */
import { toast } from '../../core/api.js';
import { state } from '../../core/state.js';
import { store } from '../../core/store.js';
import { showLogin } from '../auth/session.js';

// The analytics dashboard is same-origin, so it reuses the HttpOnly session cookie.
// No credential is passed to the new window.
export function openAnalyticsDashboard() {
	    if (!state.authenticated || state.role !== "TENANT_ADMIN") {
	        showLogin();
	        return;
	    }

	    store.analyticsWindow = window.open(
	        "/analytics/analytics-dashboard.html",
	        "_blank"
	    );

	    if (!store.analyticsWindow) {
	        toast("Popup blocked", "Allow popups for the API Management dashboard.", true);
	    }
	}
