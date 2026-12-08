/**
 * Client-side route paths served by the React shell.
 * Changing a value here changes what the browser URL looks like; keep
 * these in sync with any links that point at them from backend emails.
 */
export const ROUTES = {
  controlPlane: '/',
  analytics: '/analytics',
};

/**
 * Static pages served from /public. These are the legacy (vanilla JS)
 * screens, loaded in an iframe or opened in a new tab. Their URLs are part
 * of the public contract, so they must not change without coordinating
 * with the backend and the reverse-proxy configuration.
 */
export const STATIC_PAGES = {
  controlPlane: '/legacy/index.html',
    analyticsDashboard: '/analytics/analytics-dashboard.html',
  // Individual route page; opened as route-analytics.html?routeId=<id>
  routeAnalytics: '/analytics/route-analytics.html',
};
