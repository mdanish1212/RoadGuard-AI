# RoadGuard AI — Full Preview Tasks

- [x] Add complete Overview state with regional metrics and trend context.
- [x] Add Risk Map state with selectable corridors and layer controls.
- [x] Add Prediction state with location, time-window, and forecast output controls.
- [x] Add Why This Risk? state with local and global explanation views.
- [x] Add Traffic Vision state with detection summary and flow indicators.
- [x] Add Analytics state with weather, time, road, and incident relationships.
- [x] Add Model Center state with version, metrics, calibration, and drift indicators.
- [x] Add AI Assistant state with grounded question-and-answer examples.
- [x] Verify responsive behavior and navigation across all states.
- [x] Save and deliver an updated checkpoint after visual verification.

## Next implementation milestone

- [x] Refine shared product shell and module transitions under the selected design.
- [x] Improve stateful interactions so module controls update the active preview context.
- [x] Add polished empty/loading/error states for future API-backed data.
- [x] Validate desktop and mobile module layouts after the next revision.
- [x] Save and deliver the next Sentinel Mission Control checkpoint.

## Professional feature upgrade

- [x] Add an operational command bar for search, saved views, and workspace notifications.
- [x] Add a decision workflow for escalating, assigning, and documenting elevated corridors.
- [x] Add a polished incident detail drawer with evidence, confidence, and recommended actions.
- [x] Add professional empty, loading, and error states for future live data connections.
- [x] Improve navigation feedback and keyboard-accessible interaction states.
- [x] Validate build output, TypeScript, desktop, and mobile layouts before delivery.

## Full section functionality audit

- [x] Audit every sidebar section and its page-level controls.
- [x] Replace placeholder-only controls with visible working sample behaviors.
- [x] Ensure Overview, Risk Map, Prediction, Explainability, Traffic Vision, Analytics, Model Center, and AI Assistant have complete interaction states.
- [x] Verify command center, escalation case, and diagnostics actions end to end.
- [x] Validate desktop and mobile navigation, TypeScript, and production build before delivery.

## Final control and workflow audit

- [x] Inventory all button, menu, overlay, and keyboard interactions across the app shell and every roadmap module.
- [x] Make command-center actions, escalation actions, diagnostics tabs, and notification controls visibly complete.
- [x] Repair any action that only produces passive feedback without a clear state change or destination.
- [x] Add a consistent interaction outcome pattern for completed actions, selections, and reset states.
- [x] Test critical controls at desktop and mobile breakpoints and validate TypeScript, runtime, and production build health.

## Live-data application transition

- [x] Confirm pilot geography, approved live-weather source, and refresh expectations for Pakistan-wide coverage.
- [x] Upgrade the preview to a secure full-stack application with user authentication and database support.
- [x] Define persistent models for corridors, observations, forecasts, model runs, and escalation cases.
- [x] Connect verified real-time weather, map, traffic, and model-input integrations, or enforce an explicit unavailable state when a validated model endpoint is user-deferred.
- [x] Replace sample display states with traced live-data states and clear source freshness indicators.
- [x] Validate access control, data failure behavior, and deployment configuration before release.

- [x] Connect source-backed Open-Meteo weather, Google Maps traffic, and map-point selection for Pakistan-wide live context.
- [x] Validate the Google Maps credential and live-weather response through automated smoke tests.

## Pakistan-wide live coverage

- [x] Configure Pakistan as the nationwide geographic extent with province, city, and corridor filters.
- [x] Establish approved national and provincial source pathways for weather, traffic, incident, and road-context data, with each provider’s coverage limits disclosed in-product.
- [x] Add data-coverage and source-freshness disclosures so unavailable areas are never represented as live risk intelligence.
- [x] Establish the documented non-ML risk-index boundary for Pakistan deployment until a validated model endpoint is supplied.

## Live-data model and filtering completion

- [x] Add persistent corridor, forecast, and model-run entities with typed helpers, procedures, and tests.
- [x] Implement dependent Pakistan province, city, and corridor filters in the live operational workspace.
- [x] Verify the new data model and nationwide filters before the live deployment checkpoint.

## First-party incident intake

- [x] Add authenticated, auditable incident reports for Pakistan locations and corridors.
- [x] Surface the internal incident stream separately from unconnected external incident feeds.
- [x] Validate incident-record access controls, input validation, and persistence behavior.

## Live-display integrity

- [x] Remove or qualify remaining static risk-trend, vision, incident, and model outputs until their corresponding verified sources are connected.
- [x] Validate that every displayed live badge is backed by an active source or explicitly marked coverage-dependent/unavailable.

- [x] Replace overview risk-trend and camera placeholders with explicit model and video-source availability boundaries.
- [x] Update diagnostics, briefing, and help states to distinguish connected weather/traffic context from unavailable incident and model feeds.
- [x] Qualify all advanced investigation-module placeholders until a validated prediction, incident, and video source is connected.
- [x] Wire diagnostics loading, exception, freshness, and retry states to the actual live-weather query status.
- [x] Render an owner-scoped first-party incident stream separately from the unconnected external incident feed.
- [x] Add regression coverage for protected first-party incident status updates.
- [x] Verify the production domain is serving the latest release and record the live deployment confirmation.
- [x] Validate the approved TomTom credential with a lightweight server-side incident API request.
- [x] Add a server-side Pakistan incident-context service backed by the TomTom Traffic Incidents API.
- [x] Expose provider-sourced incident availability, freshness, and coverage states without claiming nationwide completeness.
- [x] Add automated integration and source-boundary coverage for the TomTom incident pathway.
- [x] Render the TomTom incident-query freshness timestamp in the visible live-source diagnostics.
- [x] Add a router-level test for the TomTom source, freshness, selected-location scope, and non-nationwide coverage contract.
- [x] Correct the diagnostics coverage-note layout at desktop and mobile widths.
- [x] Record the approved release scope: live weather, traffic, and selected-area incident context; model scores deferred by the user.
- [x] Document the connected provider pathways and the explicit limits of their operational coverage.
- [x] Reconfirm the final scoped production release after the deferred-model disclosure is documented.
- [x] Remove residual model-like and unverified incident language from the case and command-brief guidance.

## Vercel deployment request

- [x] Audit the full-stack runtime, OAuth, database, and server-side source requirements for Vercel compatibility.
- [x] Add a Vercel deployment configuration and environment-variable handoff documentation.
- [x] Run a production-equivalent build and resolve any Vercel-targeted errors.
- [x] Record that the user chose manual Vercel upload rather than an agent-created deployment.
- [ ] Verify the deployed Vercel URL, authentication, live sources, and source-boundary behavior.

## User-deployed Vercel verification

- [ ] Verify public reachability and Vercel SPA/API routing at the user-provided production URL.
- [ ] Verify unauthenticated behavior, public live-context access, and explicit source-boundary states.
- [ ] Report any Vercel configuration or production-runtime blockers with precise remediation steps.
- [x] Add explicit Vercel function entrypoints for tRPC, OAuth, and storage proxy routes to avoid catch-all route detection ambiguity.
- [x] Add explicit Vercel function entrypoints for tRPC, OAuth, and storage proxy routes to avoid catch-all route detection ambiguity.
- [x] Repackage the corrected Vercel archive for user redeployment.
- [x] Wrap the shared Express application in explicit Vercel request handlers and validate direct function invocation.
- [x] Rebuild the manual Vercel ZIP with the explicit handler-wrapper repair.

## Latest Vercel runtime repair

- [x] Inspect the latest Vercel health, tRPC, OAuth, and storage-proxy responses for remaining production errors.
- [x] Isolate and repair the Vercel Express type-declaration and missing shared-handler failures affecting API function compilation and startup.
- [x] Validate the repaired package locally and provide a new clean redeployment archive if required.
- [ ] Verify the user’s updated Vercel deployment end to end.
- [x] Resolve Vercel’s Express type-declaration conflict and reproduce its production TypeScript compilation locally.
- [x] Rebuild the manual Vercel ZIP with the Express type-conflict repair.
- [ ] Record the repaired deployment’s health, tRPC, OAuth, and storage-proxy responses after the user redeploys.
- [x] Serve `/api/trpc/*` through tRPC’s native Node HTTP adapter instead of the shared Express app in Vercel.
- [x] Exercise the native Vercel tRPC handler against the public live-context procedure with a deterministic provider response.
- [x] Validate required Open-Meteo current fields and fail gracefully when an upstream payload is incomplete.
- [x] Serve OAuth and storage routes through direct Vercel handlers rather than the missing shared Express wrapper.
- [x] Rebuild the manual Vercel ZIP with the native tRPC and direct OAuth/storage handler repairs.
- [x] Bundle each Vercel API entrypoint with its local server dependencies so deployed functions have no unresolved `/var/task/server/*` imports.
- [x] Validate the emitted function bundles contain no unresolved project-module imports before redeployment.
- [x] Rebuild the manual Vercel ZIP with the self-contained API function bundles.
- [x] Remove obsolete unreferenced API handler sources so Vercel only discovers the intended generated functions.

## Final Vercel error-remediation pass

- [x] Route original and rewritten `/manus-storage/*` Vercel requests to a deterministic, non-error storage fallback.
- [x] Make an unavailable or unconfigured TomTom incident provider return a typed unavailable context rather than a serverless 500.
- [x] Remove Vercel-unavailable Manus storage image references and replace them with deploy-safe visual treatments.
- [x] Add regression coverage for storage fallback, optional incident-provider failure, and asset-free Vercel rendering.
- [ ] Rebuild and verify the Vercel production package has no observable 4xx/5xx errors on normal public dashboard flows.
- [x] Accept both original and rewritten storage paths in the direct Vercel storage function, with regression coverage for each path.

## Manual Vercel upload package

- [x] Refactor the server entry into a Vercel-compatible serverless handler while preserving the local development server.
- [x] Add portable Vercel routing, static-output, and environment-variable configuration without embedding secrets.
- [x] Produce a validated ZIP package and concise upload guide for the user’s manual Vercel deployment.
- [x] Route the existing `/manus-storage/*` proxy through the Vercel Function without weakening the SPA fallback.
- [x] Add a Vercel-targeted routing test for API, OAuth, storage-proxy, and SPA entry paths.
