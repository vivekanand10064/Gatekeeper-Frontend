/**
 * Confirms the shared same-origin session before loading analytics.
 * A missing organizationId is not treated as an authentication failure:
 * analytics APIs must derive tenant scope from the authenticated session.
 */

import { SESSION_PATH } from '../core/config.js';
import { store } from '../core/store.js';

export function redirectToLogin() {
    window.location.replace('/');
}

function showAccessError(title, message) {
    document.body.innerHTML = '';
    const main = document.createElement('main');
    main.style.cssText = 'min-height:100vh;display:grid;place-items:center;padding:24px;background:#f5f7fb;font-family:system-ui,sans-serif;color:#172033';
    const section = document.createElement('section');
    section.style.cssText = 'max-width:560px;padding:32px;border:1px solid #dbe2ea;border-radius:14px;background:white;box-shadow:0 8px 30px rgba(0,0,0,.06)';
    const heading = document.createElement('h1');
    heading.textContent = title;
    const detail = document.createElement('p');
    detail.textContent = message;
    const link = document.createElement('a');
    link.href = '/';
    link.textContent = 'Return to GateKeeper';
    section.append(heading, detail, link);
    main.append(section);
    document.body.append(main);
}

// onAuthenticated: the page's data loader (loadDashboard or loadRoutePage).
export async function requestAuthentication(onAuthenticated) {
    let response;
    try {
        response = await fetch(SESSION_PATH, {
            method: 'GET',
            headers: { Accept: 'application/json' },
            credentials: 'same-origin',
            cache: 'no-store',
            redirect: 'manual'
        });
    } catch (error) {
        showAccessError('Unable to verify your session', 'The authentication service could not be reached. Check that the API service and reverse-proxy route are running, then try again.');
        return;
    }

    if (response.status === 401) {
        redirectToLogin();
        return;
    }

    if (response.status === 403) {
        showAccessError('Analytics access denied', 'Your session was recognized, but your account is not authorized to access analytics. Contact your administrator if you believe this is incorrect.');
        return;
    }

    if (!response.ok) {
        showAccessError('Session verification failed', `The authentication service returned HTTP ${response.status}. Please try again later.`);
        return;
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('application/json')) {
        showAccessError('Invalid authentication response', 'The session endpoint did not return JSON. Check the /api/auth/me reverse-proxy configuration.');
        return;
    }

    let session;
    try {
        session = await response.json();
    } catch (error) {
        showAccessError('Invalid authentication response', 'The session endpoint returned unreadable JSON.');
        return;
    }

    if (!session || session.role !== 'TENANT_ADMIN') {
        showAccessError('Analytics access denied', 'Analytics is available to tenant administrators only.');
        return;
    }
    store.authenticated = true;
    store.currentOrganizationId = session.organizationId || null;
    store.currentUserRole = session.role;
    onAuthenticated();
}
