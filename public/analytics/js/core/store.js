/**
 * Shared mutable state.
 */
// Shared mutable state. Top-level variables that are reassigned across modules live here
// because ES module imports cannot be reassigned by other modules.
export const store = {
  authenticated: false,
  currentOrganizationId: null,
  currentUserRole: null,
  performanceChart: null,
  statusChart: null,
  trafficTrendChart: null,
  routeTrafficChart: null,
  routeDetailChart: null,
  currentEvents: [],
  routeAnalyticsData: [],
  routeTrafficData: [],
    // Individual route page (route-analytics.html)
  selectedRouteId: null,
  selectedRouteEvents: [],
};
