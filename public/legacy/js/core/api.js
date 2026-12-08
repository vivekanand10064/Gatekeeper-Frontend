/**
 * HTTP client, CSRF handling, error handling and toast notifications.
 *
 * Authentication is cookie-based. The browser attaches the HttpOnly session
 * cookie to same-origin requests automatically. Unsafe methods (POST, PUT,
 * PATCH, DELETE) also echo the value of the readable XSRF-TOKEN cookie in the
 * X-XSRF-TOKEN header, which is the double-submit pattern Spring Security uses
 * with CookieCsrfTokenRepository.withHttpOnlyFalse().
 */
import { elements } from './state.js';
import { expireSession } from '../features/auth/session.js';

var CSRF_COOKIE_NAME = "XSRF-TOKEN";
var CSRF_HEADER_NAME = "X-XSRF-TOKEN";
// Any GET that the backend answers with the XSRF-TOKEN cookie will do; /me is the one the UI already calls.
var CSRF_PRIMING_PATH = "/api/auth/me";
var UNSAFE_METHODS = ["POST", "PUT", "PATCH", "DELETE"];

export async function api(path, options) {
        options = options || {};
        var method = options.method || "GET";
        var headers = { "Accept": "application/json" };
        if(options.body !== undefined) {
            headers["Content-Type"] = "application/json";
        }
        if(method !== "GET") {
            headers["X-Correlation-ID"] = correlationId();
        }
        if(UNSAFE_METHODS.indexOf(method) >= 0) {
            var csrf = await csrfToken();
            if(csrf) {
                headers[CSRF_HEADER_NAME] = csrf;
            }
        }

        var response = await fetch(path, {
            method: method,
            headers: headers,
            credentials: "same-origin",
            body: options.body === undefined ? undefined : JSON.stringify(options.body)
        });

        if(response.status === 401 && !options.publicRequest) {
            expireSession();
            throw new Error("Your session expired. Please sign in again.");
        }
        if(response.status === 404 && options.allow404) {
            return null;
        }

        var responseBody = null;
        var contentType = response.headers.get("content-type") || "";
        if(contentType.indexOf("application/json") >= 0) {
            responseBody = await response.json();
        }
        if(!response.ok) {
            var message = responseBody && responseBody.message ? responseBody.message : "Request failed with status " + response.status;
            if(responseBody && responseBody.errors) {
                var details = Object.keys(responseBody.errors).map(function(key) {
                    return key + ": " + responseBody.errors[key];
                }).join(" · ");
                if(details) {
                    message += " — " + details;
                }
            }
            throw new Error(message);
        }
        return responseBody;
    }

async function csrfToken() {
        var token = readCookie(CSRF_COOKIE_NAME);
        if(!token) {
            // The cookie is missing before the first GET of a fresh browser profile. One priming request sets it.
            await fetch(CSRF_PRIMING_PATH, {
                headers: { "Accept": "application/json" },
                credentials: "same-origin"
            });
            token = readCookie(CSRF_COOKIE_NAME);
        }
        return token;
    }

function readCookie(name) {
        var prefix = name + "=";
        var parts = document.cookie ? document.cookie.split("; ") : [];
        for(var i = 0; i < parts.length; i++) {
            if(parts[i].indexOf(prefix) === 0) {
                return decodeURIComponent(parts[i].slice(prefix.length));
            }
        }
        return null;
    }

function correlationId() {
        if(window.crypto && window.crypto.randomUUID) {
            return window.crypto.randomUUID();
        }
        return "ui-" + Date.now() + "-" + Math.random().toString(16).slice(2);
    }

export function toast(title, message, error) {
        var element = document.createElement("div");
        element.className = "toast" + (error ? " error" : "");
        var content = document.createElement("div");
        var strong = document.createElement("strong");
        var span = document.createElement("span");
        strong.textContent = title;
        span.textContent = message;
        content.appendChild(strong);
        content.appendChild(span);
        element.appendChild(content);
        elements.toastContainer.appendChild(element);
        setTimeout(function() { element.remove(); }, 4200);
    }

export function handlePageError(error) {
        toast("Could not load this page", error.message, true);
    }
