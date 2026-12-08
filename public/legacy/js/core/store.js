/**
 * Shared mutable state.
 */
// Shared mutable state. Top-level variables that are reassigned across modules live here
// because ES module imports cannot be reassigned by other modules.
export const store = {
  analyticsWindow: null,
};
