/**
 * Login and tenant signup forms.
 */
import { api, toast } from '../../core/api.js';
import { setButtonLoading } from '../../core/format.js';
import { elements } from '../../core/state.js';
import { ADMIN_ROLES, establishSession, requestServerLogout, showDashboard } from './session.js';

export async function login(event) {
        event.preventDefault();
        var username = elements.loginUsername.value.trim();
        setButtonLoading(elements.loginButton, true, "Signing in...");
        elements.loginError.classList.add("hidden");

        try {
            var response = await api("/api/auth/login", {
                method: "POST",
                body: {
                    username: username,
                    password: elements.loginPassword.value
                },
                publicRequest: true
            });

            // The backend has set the HttpOnly session cookie. Only identity details reach the page.
            if(ADMIN_ROLES.indexOf(response.role) < 0) {
                await requestServerLogout();
                throw new Error("This panel supports platform and tenant administrators only.");
            }

            establishSession({
                username: username,
                role: response.role,
                organizationId: response.organizationId
            });
            elements.loginForm.reset();
            showDashboard();
        }
        catch(error) {
            elements.loginError.textContent = error.message;
            elements.loginError.classList.remove("hidden");
        }
        finally {
            setButtonLoading(elements.loginButton, false, "Sign in");
        }
    }

export function showAuthForm(which) {
        var signingUp = which === "signup";
        elements.loginForm.classList.toggle("hidden", signingUp);
        elements.signupForm.classList.toggle("hidden", !signingUp);
        elements.loginError.classList.add("hidden");
        elements.signupError.classList.add("hidden");
        elements.signupNotice.classList.add("hidden");
        var first = signingUp ? elements.signupOrganizationName : elements.loginUsername;
        setTimeout(function() { first.focus(); }, 50);
    }

function signupValidationMessage(values) {
        if(values.organizationName.length < 2) {
            return "Enter your organization name.";
        }
        if(!/^[A-Za-z0-9._-]{3,100}$/.test(values.username)) {
            return "Username must be 3-100 characters: letters, numbers, dot, underscore or hyphen.";
        }
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
            return "Enter a valid email address.";
        }
        if(values.password.length < 8 || !/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) {
            return "Password must be at least 8 characters and include a letter and a number.";
        }
        if(values.password !== values.confirmPassword) {
            return "Passwords do not match.";
        }
        return null;
    }

export async function signup(event) {
        event.preventDefault();
        elements.signupError.classList.add("hidden");
        elements.signupNotice.classList.add("hidden");

        var values = {
            organizationName: elements.signupOrganizationName.value.trim(),
            username: elements.signupUsername.value.trim(),
            email: elements.signupEmail.value.trim(),
            contactPhone: elements.signupPhone.value.trim(),
            description: elements.signupDescription.value.trim(),
            password: elements.signupPassword.value,
            confirmPassword: elements.signupConfirmPassword.value
        };

        var problem = signupValidationMessage(values);
        if(problem) {
            elements.signupError.textContent = problem;
            elements.signupError.classList.remove("hidden");
            return;
        }

        setButtonLoading(elements.signupButton, true, "Signing up...");

        try {
            var response = await api("/api/auth/signup", {
                method: "POST",
                body: {
                    organizationName: values.organizationName,
                    username: values.username,
                    email: values.email,
                    contactPhone: values.contactPhone,
                    description: values.description,
                    password: values.password
                },
                publicRequest: true
            });

            // Organization awaiting platform approval: no session is issued, so no role is returned.
            if(!response.role) {
                elements.signupForm.reset();
                elements.signupNotice.textContent =
                    "Account created. Your organization is awaiting approval - you can sign in once it is activated.";
                elements.signupNotice.classList.remove("hidden");
                return;
            }

            establishSession({
                username: values.username,
                role: response.role,
                organizationId: response.organizationId
            });
            elements.signupForm.reset();
            showAuthForm("login");
            showDashboard();
            toast("Welcome to GateKeeper", "Your organization has been created.");
        }
        catch(error) {
            elements.signupError.textContent = error.message;
            elements.signupError.classList.remove("hidden");
        }
        finally {
            setButtonLoading(elements.signupButton, false, "Sign up");
        }
    }
