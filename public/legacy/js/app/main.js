/**
 * Application entry point.
 */
import { bindEvents, cacheElements } from './bootstrap.js';
import { initializeTheme } from '../core/theme.js';
import { restoreSession } from '../features/auth/session.js';

document.addEventListener("DOMContentLoaded", function() {
	    cacheElements();
	    bindEvents();
	    initializeTheme();
	    restoreSession();
	});
