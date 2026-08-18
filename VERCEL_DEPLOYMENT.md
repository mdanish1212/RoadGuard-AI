# RoadGuard AI — Manual Vercel Upload

This package deploys the **Vite client** as static output and produces self-contained JavaScript Vercel Functions for the RoadGuard APIs. `pnpm run build:vercel` bundles each API entry with its project-local server dependencies before Vercel packages it, preventing runtime imports of untraced `server/*` modules. The functions preserve relative `/api/trpc/*` and `/api/oauth/callback` routes and expose `/api/health` for a credential-free routing check. The included rewrite maps browser-facing `/manus-storage/*` to `/api/manus-storage/*` without allowing the Vite SPA fallback to intercept it.[1][2]

## Upload procedure

Unzip this package, then either push the unpacked folder to a Git repository and import that repository into Vercel, or deploy the unpacked folder with the Vercel CLI. Vercel will read `vercel.json`, run `pnpm run build:vercel`, publish `dist/public`, and deploy the generated bundled `.js` files under `api/` as same-origin API Functions. Do **not** use `pnpm start` as the Vercel production command.

Before the first deployment, create the required variables listed in `VERCEL_ENVIRONMENT_TEMPLATE.md` under **Project Settings → Environment Variables** for the Production environment. Keep `DATABASE_URL`, `JWT_SECRET`, `BUILT_IN_FORGE_API_KEY`, and `TOMTOM_API_KEY` server-only. Variables prefixed `VITE_` are embedded in the browser at build time, so only enter values that are approved for client exposure.

| Requirement | Vercel action | Why it matters |
|---|---|---|
| Database | Set `DATABASE_URL` to the existing MySQL/TiDB connection string with remote access enabled. | Authenticated cases and first-party reports are persisted through Drizzle. |
| OAuth | Set the OAuth variables and register `https://YOUR-VERCEL-DOMAIN/api/oauth/callback` as an allowed callback URL in the Manus OAuth application. | Sign-in begins from the deployed origin and returns to the same `/api/oauth/callback` route. |
| Live maps | Set `VITE_GOOGLE_MAPS_API_KEY` and allow the final Vercel domain in the key’s HTTP-referrer restrictions. | The traffic map runs in the browser. |
| TomTom incidents | Optionally set `TOMTOM_API_KEY` as a server-side variable. | This enables the private selected-area query. If it is omitted, the dashboard remains healthy and reports the provider as unavailable. |
| Forge services | Set `BUILT_IN_FORGE_API_URL` and `BUILT_IN_FORGE_API_KEY` only if you retain a Forge storage-backed feature. | The storage route returns a typed `503` unavailable response when these optional values are absent; no public dashboard visual depends on it. |

## Validation after deployment

First open `https://YOUR-VERCEL-DOMAIN/api/health`; it must return `{"service":"roadguard-ai","status":"ok"}`. Then open the deployed URL and confirm that the map loads, the weather drawer shows an Open-Meteo timestamp, and the diagnostics panel either displays selected-area TomTom context or a clear provider-unavailable state. Sign in and create a first-party report to confirm the OAuth callback and database connection. The application intentionally keeps model scores, CCTV analytics, and nationwide incident completeness **unavailable** until independently validated sources are configured.

> A successful ZIP build does not grant third-party credentials or OAuth callback authorization. A Vercel deployment is expected to be healthy only after every required environment value and the Vercel callback domain are configured.

## References

[1]: https://vercel.com/docs/frameworks/backend/express "Express on Vercel"
[2]: https://vercel.com/docs/frameworks/frontend/vite "Vite on Vercel"
