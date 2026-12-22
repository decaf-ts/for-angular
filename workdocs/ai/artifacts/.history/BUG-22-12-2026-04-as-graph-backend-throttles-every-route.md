---
author: claude-code/deepseek-v4.1-flash-2
session: d80acdb3-fc52-4748-9247-37c684c509a0
date: 2026-12-22
---

# BUG-22-12-2026-04: as-graph backend throttles every graph route at 60 req/min

## Found while

Planner investigation of `TICKET-22-12-2026-01` (restoring the skipped graph Playwright
specs), 2026-12-22, base `553d9fd6`. Running the 99 graph specs with skips lifted
(`npm run playwright -- --reporter=list`, evidence in
`workdocs/ai/tasks/TICKET-22-12-2026-01-restore-skipped-graph-playwright-specs/evidence/lift-run.log`)
produced intermittent `429 ThrottlerException: Too Many Requests` on `GET /graph/node-types`
(`node-geometry.spec.ts:76`) and `POST /graph/workflows/validate`
(`text-pipeline-backend.spec.ts:146`). A controlled probe against a temporary backend on port 3060
sent 63 requests to `GET /graph/node-types`; requests 1-60 answered 200, request 61 answered 429.

## Symptom and evidence

- Probe response headers:
  `HTTP/1.1 429 Too Many Requests`,
  `X-RateLimit-Limit: 600`,
  `X-RateLimit-Remaining: 536`,
  `X-RateLimit-Reset: 60`,
  `Retry-After-resolve: 60`.
- The package `@decaf-ts/as-graph` (`node_modules/@decaf-ts/as-graph/lib/cjs/nest/graph/GraphExecutionModule.cjs`)
  registers four named throttlers: `default` 600/60s, `resolve` 60/60s, `methods` 60/60s and
  `engines` 120/60s. `GraphNodeCatalogueController.cjs` applies
  `@SkipThrottle({ default: true, methods: true })` + `@Throttle({ resolve: {} })` only on
  `POST /graph/node-types/:kind/resolve`, and the symmetric pair only on the `methods` route.
  Every other graph route (including `GET /graph/node-types`, `POST /graph/workflows/validate`,
  `GET /graph/engines`) carries no `@SkipThrottle`, so the 60/60s `resolve` named limiter counts
  all of them. The `Retry-After-resolve: 60` header confirms the `resolve` limiter is the one
  rejecting them.
- Effect: a parallel graph Playwright lane (Playwright's default 16 workers on this 32-CPU host)
  exceeds 60 requests/minute across the graph API within the first minute; even `--workers=4`
  still produced one 429 on `POST /graph/workflows/validate`
  (`evidence/workers4-backend-run.log`). Because the frontend falls back to the offline fixture
  snapshot on a failed catalogue fetch, the 429 also silently degrades the palette/labels (see
  `BUG-22-12-2026-05-graph-offline-catalogue-snapshot-drift.md`).
- The current repo workaround is scoped to the Playwright-spawned backend (a preload helper
  raising the named limits, planned in `TICKET-22-12-2026-01`); real consumers of the package
  still hit the 60/min cap on ordinary graph routes.

## Suggested fix / starting point

In `@decaf-ts/as-graph`'s `GraphExecutionModule.forRoot` / `GraphNodeCatalogueController`,
make the named limiters apply only to the routes decorated with them (for example
`@SkipThrottle({ resolve: true, methods: true, engines: true })` on the non-`resolve` and
non-`methods` routes, or use a single throttler plus per-route `@Throttle` overrides), so ordinary
graph routes follow the 600/60s `default` budget and `resolve`/`methods`/`engines` keep their
60/60s (or 120/60s) limits. Add a controller/guard spec asserting request 61 to
`GET /graph/node-types` still answers 200.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.

## Resolution

Not a bug (owner, 2026-12-22): the throttler limits are package defaults configurable through `GraphExecutionModule.forRoot` options (`catalogueOptions.resolveRateLimit`, `catalogueOptions.methodsRateLimit`, `engineOptions.rateLimit`). The Playwright preload `tests/playwright/graph/backend-rate-limit.cjs` supplies that configuration for the test backend. Closed without a package change.
