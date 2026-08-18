# Vercel Runtime Verification

**Checked:** 18 August 2026

| Check | Observed result | Interpretation |
|---|---|---|
| `https://road-guard-ai-three.vercel.app/` | HTTP page renders the RoadGuard client. | Static Vite output is reachable. |
| `/api/trpc/live.context` | Vercel `404 NOT_FOUND`. | The production API Function is not currently deployed or is not being matched by Vercel routing. |
| Weather, TomTom, and map runtime state | Client remains in source-unavailable/loading states. | Expected while the same-origin API route is unavailable; provider credentials cannot be evaluated yet. |

## Updated deployment

| Check | Observed result | Interpretation |
|---|---|---|
| `https://road-guard-ai-sable.vercel.app/` | RoadGuard Vite client renders. | Static frontend is reachable. |
| `https://road-guard-ai-sable.vercel.app/api/health` | `{"service":"roadguard-ai","status":"ok"}`. | The explicit Vercel Function deployment is active. |
| `https://road-guard-ai-sigma.vercel.app/api/health` | `{"service":"roadguard-ai","status":"ok"}`. | The latest Vercel deployment exposes the health function successfully. |
| `https://road-guard-ai-sigma.vercel.app/api/trpc/live.context` | `500 FUNCTION_INVOCATION_FAILED`. | The health function is active, but the shared application function still fails before serving a public tRPC procedure. |

## Log access

The Vercel dashboard redirected to its login page in the available browser session. A user-authenticated Vercel log view is therefore required to obtain the provider’s stack trace for the latest `FUNCTION_INVOCATION_FAILED` response.

The original deployment required explicit function route entries. The updated deployment now exposes a working health function. The remaining checks are tRPC, provider configuration, authentication callback behavior, and source-boundary display.

## Latest deployment: `road-guard-ai-nine`

| Check | Observed result | Interpretation |
|---|---|---|
| `https://road-guard-ai-nine.vercel.app/` | RoadGuard dashboard renders, initially awaiting public source responses. | Static Vite frontend is reachable; live context requires same-origin tRPC confirmation. |
| `https://road-guard-ai-nine.vercel.app/api/health` | `{"service":"roadguard-ai","status":"ok"}`. | The current Vercel health Function is active. |

## User-provided runtime log: `road-guard-ai-nine`

| Check | Observed result | Interpretation |
|---|---|---|
| `/api/trpc/*` and `/manus-storage/*` | `ERR_MODULE_NOT_FOUND: Cannot find module '/var/task/api/_core/roadguardHandler'` from the deployed function bundles. | This deployment still contains the older shared-handler entrypoint and cannot validate the subsequent native tRPC repair. A newly generated package must be deployed before rerunning public API checks. |

## Latest deployment: `road-guard-ai-livid`

| Check | Observed result | Interpretation |
|---|---|---|
| `https://road-guard-ai-livid.vercel.app/` | Static RoadGuard client renders and shows explicit source-unavailable states. | The Vite frontend is reachable and does not fabricate live output. |
| `https://road-guard-ai-livid.vercel.app/api/health` | HTTP 200 health JSON. | Vercel Function routing is active. |
| `/api/trpc/live.context` | HTTP 500 `FUNCTION_INVOCATION_FAILED`; correlation ID `iad1::9k5l5-1787060238164-ddc415d21c48`. | The native tRPC function still fails during production invocation; the Vercel runtime stack trace is required to isolate the remaining module-load or environment issue. |
