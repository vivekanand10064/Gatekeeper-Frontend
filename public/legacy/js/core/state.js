/**
 * Shared control-plane state and DOM element cache.
 *
 * No credential is held here or anywhere else in the browser. The session JWT
 * lives in an HttpOnly cookie set by the backend. This object only keeps the
 * identity details the UI needs to render.
 */
"use strict";

export var state = {
        authenticated: false,
        username: null,
        role: null,
        organizationId: null,
        organizations: [],
        routes: [],
        organization: null,
        audits: [],
        usageReports: [],
        tenantUsage: null,
        currentSection: "overview"
    };

export var elements = {};
