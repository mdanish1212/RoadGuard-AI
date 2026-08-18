# Vercel Environment Variable Template

Create these entries in **Vercel Project Settings → Environment Variables**. Leave actual values out of this repository and out of the uploaded ZIP.

| Variable | Scope | Required purpose |
|---|---|---|
| `DATABASE_URL` | Server-only | MySQL/TiDB persistence for authenticated cases and reports. |
| `JWT_SECRET` | Server-only | Session signing. |
| `OAUTH_SERVER_URL` | Server-only | Manus OAuth token exchange. |
| `BUILT_IN_FORGE_API_URL` | Server-only, optional | Manus Forge storage/API base URL only when a storage-backed feature is retained. |
| `BUILT_IN_FORGE_API_KEY` | Server-only, optional | Manus Forge server credential only when a storage-backed feature is retained. |
| `TOMTOM_API_KEY` | Server-only, optional | Enables selected-area traffic-incident queries; when absent, RoadGuard returns an explicit unavailable state rather than a server error. |
| `OWNER_OPEN_ID` | Server-only | Existing owner context, if required by the configured OAuth flow. |
| `OWNER_NAME` | Server-only | Existing owner display context, if required by the configured OAuth flow. |
| `VITE_APP_ID` | Client build-time | Manus OAuth application identifier. |
| `VITE_OAUTH_PORTAL_URL` | Client build-time | Manus OAuth portal origin. |
| `VITE_GOOGLE_MAPS_API_KEY` | Client build-time | Browser map and traffic layer; restrict it to the Vercel domain. |
| `VITE_FRONTEND_FORGE_API_URL` | Client build-time | Frontend-safe Forge API base URL, if retained. |
| `VITE_FRONTEND_FORGE_API_KEY` | Client build-time | Only a provider-approved frontend-safe Forge token. |
| `VITE_ANALYTICS_ENDPOINT` | Client build-time | Analytics script endpoint, if retained. |
| `VITE_ANALYTICS_WEBSITE_ID` | Client build-time | Analytics website identifier, if retained. |
| `VITE_APP_TITLE` | Client build-time | `RoadGuard AI — Sentinel Mission Control`. |
| `VITE_APP_LOGO` | Client build-time | Optional public logo URL. |

> Vite embeds every `VITE_` variable in browser assets at build time. Never place server credentials in a `VITE_` variable.
