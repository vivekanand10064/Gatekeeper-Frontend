# GateKeeper Frontend

The GateKeeper web UI: a React (Vite) shell that hosts the control-plane and analytics screens.

## Project layout

```
.
├── index.html                  Vite entry for the React shell
├── vite.config.js              Dev/preview proxy to backend services
├── .env.example                Environment variables (copy to .env.local)
├── src/                        React shell (built by Vite)
│   ├── main.jsx                React bootstrap (router, strict mode, global styles)
│   ├── app/
│   │   └── App.jsx             Route table: path -> feature screen
│   ├── config/
│   │   └── paths.js            Route paths and static-page URLs
│   ├── features/               One folder per screen
│   │   ├── control-plane/      Hosts the control-plane page
│   │   └── analytics/          Analytics access notice page
│   ├── shared/
│   │   └── components/         Components used by more than one feature
│   └── styles/                 Global CSS: base, layout, notice pages
└── public/                     Served as-is (not bundled)
    ├── reset-password.html     Password-reset page (linked from sign-in)
    ├── legacy/                 Control-plane UI (vanilla JS, ES modules)
    │   ├── index.html
    │   ├── css/styles.css
    │   └── js/
    │       ├── app/            Entry point and DOM wiring
    │       ├── core/           State, API client, formatting, theme
    │       └── features/       auth, shell, overview, organizations, routes,
    │                           tenant, audit, billing, analytics bridge
    └── analytics/              Analytics dashboard (vanilla JS, ES modules)
        ├── analytics-dashboard.html   Main dashboard (entry: js/app/main.js)
        ├── route-analytics.html       Single-route page, ?routeId=<id> (entry: js/app/route-main.js)
        ├── css/dashboard.css
        └── js/
            ├── app/            Entry point and event wiring
            ├── core/           Config, shared state, theme
            ├── api/            Analytics API client
            ├── auth/           Token handshake with the control plane
            ├── controller/     Data loading
            ├── ui/             Sidebar and layout
            ├── utils/          Dates, HTML/CSV escaping
            └── views/          Overview, routes, health, requests, traffic
```

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local   # adjust backend ports if needed
npm run dev
```

Open http://localhost:5173. Do not open the HTML files directly, and do not open the UI through the backend port.

The backend services must already be running:

| Service               | Default port | Dev proxy path      |
|-----------------------|--------------|---------------------|
| API Management        | 8081         | `/api/**`           |
| Analytics             | 8082         | `/api/analytics/**` |
| Smart Gateway (tenant traffic) | 8080 | not proxied by the UI |

## Scripts

| Command           | What it does                              |
|-------------------|-------------------------------------------|
| `npm run dev`     | Vite dev server with hot reload and proxy |
| `npm run build`   | Production build into `dist/`             |
| `npm run preview` | Serve `dist/` locally with the same proxy |

## Production deployment

Serve the contents of `dist/` as static files. `public/` is copied into `dist/` unchanged, so the legacy and analytics pages ship with it.

The web server or reverse proxy must:

- send `/api/analytics/**` to the Analytics service (8082)
- send `/api/**` to the API Management service (8081)
- fall back to `index.html` for unknown paths, so deep links such as `/analytics` load the React shell

Never put backend secrets in frontend code or in `VITE_*` variables. Anything prefixed `VITE_` is visible in the built JavaScript.

## Authentication

Sessions are carried by cookies. The browser never stores or reads the JWT.

- **Session cookie.** The backend sets the JWT in an `HttpOnly` cookie on login and signup, and clears it on logout. It must be `Secure`, `SameSite=Strict` (or `Lax`), `Path=/`, and must not set a `Domain` attribute, so that the Vite dev proxy works.
- **CSRF.** Unsafe requests (`POST`, `PUT`, `PATCH`, `DELETE`) send the value of the readable `XSRF-TOKEN` cookie in the `X-XSRF-TOKEN` header. This matches Spring Security's `CookieCsrfTokenRepository.withHttpOnlyFalse()`. The client makes one priming `GET /api/auth/me` if the cookie is missing.
- **Identity.** On page load the UI calls `GET /api/auth/me` and renders from the response: `username`, `role`, `organizationId`.
- **Logout.** The UI calls `POST /api/auth/logout`, which must expire the cookie, and then clears its local state.
- **Analytics.** The dashboard is same-origin, so it sends the same cookie to `/api/analytics/**`. The control plane and the dashboard no longer pass a token between windows with `postMessage`.

Backend contract the UI depends on:

| Endpoint | Expected response |
|----------|-------------------|
| `POST /api/auth/login` | Sets the session cookie. Body includes `role` and `organizationId`. The body does not include a token. |
| `POST /api/auth/signup` | If the organization is active: sets the cookie and returns `role` and `organizationId`. If awaiting approval: returns no `role`. |
| `GET /api/auth/me` | `200` with `username`, `role`, `organizationId`, or `401` when there is no valid session. |
| `POST /api/auth/logout` | Expires the session cookie. |
| `/api/**`, `/api/analytics/**` | Accept the cookie. Unsafe requests must carry a valid `X-XSRF-TOKEN`. |

Nothing in the browser holds a credential, so a page refresh re-confirms the session through `/api/auth/me`. The session lasts as long as the cookie does.

## Conventions

- **URLs are a contract.** `/legacy/index.html`, `/analytics/analytics-dashboard.html` and `/reset-password.html` are linked from backend emails and other pages. Change them only together with the backend.
- **React screens** go in `src/features/<name>/`. Register the route in `src/app/App.jsx` and add the path to `src/config/paths.js`.
- **Shared React code** goes in `src/shared/`. Put code in there only when two or more features use it.
- **Legacy pages** are ES modules under `public/*/js/`, grouped by feature. Each file has a single responsibility. Keep module imports explicit: a module should not rely on another module's globals.
- **No credentials in JavaScript.** Do not store tokens in `sessionStorage`, `localStorage`, or query strings, and do not pass them through `postMessage`. Keep sessions in the cookie.
- **Shared mutable state** in the legacy pages lives on the `store` object in `core/store.js` (dashboard and control plane). Assigning to an imported binding is not allowed in ES modules, so use `store.x = ...` for values that change across modules.

## Migration path

The legacy pages still contain most of the business UI. They can move into React one feature at a time, for example `billing` or `routes`. When a feature is migrated, add its React folder, switch its route to the new component, and delete the matching files under `public/legacy/js/features/`.
