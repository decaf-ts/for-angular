---
author: claude-code/deepseek-v4.1-flash-2
session: 712687cd-05f2-4b21-a5a5-cf945e2fb3b1
date: 2026-12-21
---

# BUG-22-12-2026-01: Playwright graph backend hardcoded to :3000 and blindly reuses any listener

## Found while

Preparing the planner task for the graph STEP 1 CORS failure (source analysis
`workdocs/ai/analisys/graph-step1-cors-regression-21-12-2026.md`), on branch `DECAF-26_newForAngular` at
`9f6956e34a9427e897b1cc11975df57d4bba93fc`, 2026-12-21. Reproduced with:

```
npm run playwright -- tests/playwright/graph/graph-run-lifecycle.reported.spec.ts -g "STEP 1" --reporter=list
```

## Symptom and evidence

`tests/playwright/graph/graph-run-lifecycle.reported.spec.ts:255` (STEP 1) fails at line 269
(`expectReport(errors.join('\n')).toBe('')`, 7 passed / 1 failed assertions) with five browser console
errors blocked by CORS:

- `Access to fetch at 'http://localhost:3000/graph/health/live' from origin 'http://localhost:8110' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.`
- same for `GET /graph/engines` (twice), `GET /graph/node-types`, `GET /graph/workflows/text-pipeline-workflow`.

Root-cause facts:

- `playwright.config.ts:126-135` declares the graph backend `webServer` with `command: 'npm run start:backend'`,
  fixed `port: 3000` and `reuseExistingServer: !CI`; Playwright adopts any listener on 3000 without checking
  server identity.
- On the reproduction host, port 3000 is owned by an unrelated NestJS application (mounted under `/v1`,
  empty CORS allowlist): `GET /graph/health/live` with `Origin: http://localhost:8110` returns
  `HTTP/1.1 500` and `{"status":500,"error":"[InternalError][500] Origin http://localhost:8110 not allowed"}`
  with no `Access-Control-Allow-Origin`; `GET /graph/engines` without Origin returns `406` reporting
  `path":"/v1/graph/engines"`.
- The frontend's `GRAPH_BACKEND_URL` token defaults to `http://localhost:3000`
  (`src/diagrams/components/graph/execution/GraphExecutionService.ts:29,65-68`); `src/app/app.config.ts`
  does not override it, so the page always talks to fixed port 3000.
- `npm run start:backend` (`node ./node_modules/@decaf-ts/as-graph/lib/cjs/nest/graph/main.cjs`) takes the
  port from `GRAPH_BACKEND_PORT` (or `argv[2]`, default 3000; `main.cjs:194`), binds `127.0.0.1` and allows
  `http://localhost:*/http://127.0.0.1:*` origins (`main.cjs:251-255`). With no binary-store environment it
  fails with `GraphBinaryStoreNotConfiguredError` (default provider `s3`); with
  `GRAPH_BINARY_STORE=memory` + `BLOBS__MEMORY__SOURCE_ID=<id>` it boots and answers
  `GET /graph/health/live` with `200` and `Access-Control-Allow-Origin: http://localhost:8110`.

## Suggested fix / starting point

Make the Playwright run choose the first free (or verified as-graph) port starting from 3000, pass it to
the backend (`GRAPH_BACKEND_PORT`, plus the memory binary-store env) and to the app/tests (runtime
override the app reads, e.g. localStorage set through Playwright `use.storageState`, and
`process.env.GRAPH_BACKEND_URL` for Node-side specs); never reuse a listener that fails the identity
probe (`/graph/health/live` with `Origin: http://localhost:8110` must answer 2xx with a CORS allow header).
Full plan and evidence: `workdocs/ai/tasks/BUG-22-12-2026-01-playwright-graph-backend-port-hardcoded/REPORT.md`.

The agent that resolves this MUST move this file to
`workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the
orchestrator's closing commit does it, after the reviewer approves.
