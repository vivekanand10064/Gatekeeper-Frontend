/**
 * Analytics API client.
 */
import { redirectToLogin } from '../auth/handshake.js';
import { API_BASE_URL } from '../core/config.js';
import { store } from '../core/store.js';

/* API requests */

export async function fetchAnalytics(endpoint, startDate, endDate) {
    if (!store.authenticated) {
        redirectToLogin();
        throw new Error("Authentication required.");
    }

    // No startDate/endDate means "All Time": omit the query string so the
    // backend's no-date-filter branch runs. Sending literal "null" strings
    // instead would fail LocalDateTime parsing and return a 400.
    const hasRange = Boolean(startDate && endDate);
    const query = hasRange
        ? `?${new URLSearchParams({ startDate, endDate }).toString()}`
        : "";

    // The session cookie is sent automatically on same-origin requests.
    const response = await fetch(
        `${API_BASE_URL}/${endpoint}${query}`,
        { credentials: "same-origin" }
    );

    if (response.status === 401) {
        redirectToLogin();
        throw new Error("Your session is invalid or expired. Please sign in again.");
    }

    if (response.status === 403) {
        throw new Error("Access denied. Your session is valid, but your account is not authorized for this analytics resource.");
    }

    if (!response.ok) {
        throw new Error(`Analytics API error: ${response.status}`);
    }

    return response.json();
}
