# Graph STEP 1 CORS failure — root cause analysis (2026-12-21)

Ticket source: ai-memory `tasks/handoff-21-12-2026-01-planner-cors.md`.
Branch analyzed: `DECAF-26_newForAngular` at `9f6956e3`, repo
`/home/demerson/development/pdm/decaf/decaf-ts/for-angular`.
Master reference (read-only, never modified, server never started):
`/home/demerson/development/_outros/for-angular` at `eb5ed532`.

## Question

Why does the page at `/features/graph` send requests to the graph backend on
`:3000` that get a CORS error and fail
`tests/playwright/graph/graph-run-lifecycle.reported.spec.ts:255` ("STEP 1 -
canvas renders the canonical demo document"), when the same test passes on
master?

## Answer (short)

It is **not a regression introduced by this branch**. The branch and master
issue the exact same five unmocked fetches at page load, with the same
hard-coded backend origin (`http://localhost:3000`) and the same test mocks.
The failure is caused by **the process currently listening on host port 3000
not being the `@decaf-ts/as-graph` backend**: it is an unrelated NestJS
server whose CORS whitelist is empty, so it rejects `Origin:
http://localhost:8110` with HTTP 500 and no `Access-Control-Allow-Origin`
header. Playwright's `webServer` config blindly reuses whatever answers on
port 3000 (`reuseExistingServer: !CI`) without checking server identity.

## Evidence

### 1. Reproduction (one run) and exact failing requests

Command run once from the repository (Playwright started nothing; it reused
the existing servers on 8110 and 3000):

```
npm run playwright -- tests/playwright/graph/graph-run-lifecycle.reported.spec.ts -g "STEP 1" --reporter=list
```

Failure: `Expect(received).toBe("")` on `errors.join('\n')` at
`tests/playwright/graph/graph-run-lifecycle.reported.spec.ts:269`. Captured
console errors (verbatim, only the URLs differ):

- `Access to fetch at 'http://localhost:3000/graph/health/live' from origin 'http://localhost:8110' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.`
- `Access to fetch at 'http://localhost:3000/graph/engines' from origin 'http://localhost:8110' has been blocked by CORS policy: ...` (twice)
- `Access to fetch at 'http://localhost:3000/graph/node-types' from origin 'http://localhost:8110' has been blocked by CORS policy: ...`
- `Access to fetch at 'http://localhost:3000/graph/workflows/text-pipeline-workflow' from origin 'http://localhost:8110' has been blocked by CORS policy: ...`

All other assertions of STEP 1 passed (7 passed, 1 failed): the canvas
rendered.

### 2. The server on port 3000 is not the as-graph backend

`curl` probes (no server was started or stopped):

- `curl -i -H 'Origin: http://localhost:8110' http://localhost:3000/graph/engines`
  → `HTTP/1.1 500 Internal Server Error` and body
  `{"status":500,"error":"[InternalError][500] Origin http://localhost:8110 not allowed",...,"path":"/graph/engines","method":"GET"}`
  with no `Access-Control-Allow-Origin` header. Same response for
  `Origin: http://localhost:3000` and `Origin: http://127.0.0.1:8110`.
- `curl -i http://localhost:3000/graph/engines` (no `Origin`) →
  `HTTP/1.1 406 Not Acceptable`, body
  `{"status":406,"error":"[NotAcceptableError][406] Cannot GET /graph/engines",...,"path":"/v1/graph/engines",...}`
  — the server mounts its API under `/v1`, which the as-graph backend does
  not.
- `ss -ltnp` shows the listener bound on `0.0.0.0:3000` and `[::]:3000` with
  no visible process for user `demerson` (owned by another user/namespace).
  The real as-graph backend binds loopback only:
  `node_modules/@decaf-ts/as-graph/lib/cjs/nest/graph/main.cjs:255`
  (`app.listen(port, "127.0.0.1")`).
- The real as-graph backend allows the browser origin via a regex:
  `node_modules/@decaf-ts/as-graph/lib/cjs/nest/graph/main.cjs:251-252`
  (`app.enableCors({ origin: [/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/], credentials: true })`),
  so `http://localhost:8110` would be admitted. The 500 message instead
  matches `@decaf-ts/for-nest`'s
  `NestBootstraper.enableCors(origins = [])` whitelist with default empty
  list (`node_modules/@decaf-ts/for-nest/lib/cjs/factory/NestBootstraper.cjs:124-141`),
  i.e. another NestJS/Decaf application started through that bootstrapper.

Same package versions on both checkouts: `@decaf-ts/as-graph` 0.13.0.

### 3. Why Playwright does not catch this

`playwright.config.ts:126-135` registers the backend webServer as:

```
command: 'npm run start:backend',
port: 3000,
reuseExistingServer: !process.env['CI'],
```

`port: 3000` succeeds against any open port; `reuseExistingServer` then skips
`npm run start:backend`. Master has the identical block
(`/home/demerson/development/_outros/for-angular/playwright.config.ts:106-114`).

### 4. The five requests are issued identically by master and branch

Default backend origin: `GRAPH_BACKEND_URL` token defaults to
`http://localhost:3000` (`src/diagrams/components/graph/execution/GraphExecutionService.ts:29,65-68`;
master lines 29, 65-68). Neither app config overrides the token
(`src/app/app.config.ts:28-29` / master `src/app/app.config.ts:80-90`); the
branch `src/environments/environment.ts` `api.host` is unrelated — the graph
services never read `Environment`.

Call sites on the branch, all executed on page load at `/features/graph`:

| Request | Trigger (branch) | Fetch (branch) | Master equivalent |
| --- | --- | --- | --- |
| `GET /graph/health/live` | `graph.page.ts:249` `ngOnInit` → `executionService.checkBackend()` | `execution/GraphExecutionService.ts:189` | `graph.page.ts:267`, `GraphExecutionService.ts:190` |
| `GET /graph/node-types` | `graph.page.ts:255` → `catalogService.load()` | `catalog/GraphNodeCatalogApi.ts:54,99` | `graph.page.ts:273`, `GraphNodeCatalogApi.ts:49,95` |
| `GET /graph/engines` (page) | `graph.page.ts:269` → `catalogBackendWorkflowLoad()` → `graph.page.ts:287` `capabilities.load()` | `capabilities/GraphEngineCapabilityApi.ts:95,195` | `graph.page.ts:287,305`, `GraphEngineCapabilityApi.ts:109,239` |
| `GET /graph/engines` (toolbar) | `components/graph-toolbar/graph-toolbar.component.ts:200` `ngOnInit` → `capabilities.load()` | same as above | `graph-toolbar.component.ts:211` |
| `GET /graph/workflows/text-pipeline-workflow` | fallback after capability load fails, `graph.page.ts:278-300` → `saveService.loadDocument()` | `services/GraphSaveService.ts:64` | `graph.page.ts:296-330`, `GraphSaveService.ts:78` |

`mockRunBackend` only routes `**/graph/results/__health__`,
`**/graph/workflows/validate`, `**/graph/runs`, the run events URL, the run
status and the run result
(`tests/playwright/graph/graph-run-lifecycle.reported.spec.ts:126-218`; the
master file has the identical route list at lines 126-218). It never mocks
the five load-time endpoints above. `collectErrors` filters only
`/Failed to load resource/i` (branch spec line 233), not browser
`blocked by CORS policy` messages.

The only branch/master differences in the graph test files are formatting,
`GRAPH_URL` `/graph` → `/features/graph`
(`tests/playwright/graph/helpers.ts:3`), the settled pointer/rail wait in
`gotoGraph`, and the `STEP 2`–`STEP 8` `skip` markers. `src/app/pages/graph/graph.page.ts`
logic (beyond formatting, output-event renames and the `/features/workflows`
breadcrumb route) is unchanged.

### Conclusion on "master passes"

Master would fail STEP 1 identically if run right now against the current
occupant of port 3000, because every request URL, fetch site and mock is the
same. It passes when port 3000 is actually served by `npm run start:backend`
(as-graph), which both admits `http://localhost:8110` and answers the five
routes. That is consistent with the owner's observation on master: the
difference is which binary answered on :3000 at the time of the run, not
branch code.

## Fix proposal (smallest, root-level)

Product code has no regression to fix. Two levels:

1. **Environment (immediate):** free host port 3000 — identify and stop the
   unrelated NestJS server bound on `0.0.0.0/[::]:3000` (not owned by this
   repo; not started by this session) so Playwright's `webServer` starts
   `npm run start:backend`. This alone turns STEP 1 green on branch and
   master.
2. **Test harness (durable, smallest code change):** the spec's own header
   claims every backend call is mocked through `page.route`; make that true
   by registering a catch-all fallback in `mockRunBackend` before the
   specific routes (Playwright resolves routes LIFO, so a first-registered
   catch-all acts as default), e.g.
   `await page.route('**/graph/**', (route) => route.fulfill({ status: 404, body: '' }));`
   as the first line of the mock. A fulfilled 404 removes the dependence on
   :3000 state for `/graph/health/live`, `/graph/engines`, `/graph/node-types`
   and `/graph/workflows/:id` (the page already degrades gracefully on
   non-OK responses / 404) and the browser console records only
   `Failed to load resource`, which `collectErrors` already filters. This is
   a one-line change in
   `tests/playwright/graph/graph-run-lifecycle.reported.spec.ts` (and the
   same guard would help sibling specs that share the same gap).

   Optional hardening in `playwright.config.ts` (not required for the
   green test): the backend `webServer` entry trusts any server on port 3000
   because `reuseExistingServer: !CI`; pointing the reused-server check at
   a graph-specific health route, or `reuseExistingServer: false` so an
   occupied port fails loudly instead of being silently adopted, would
   prevent this class of misdiagnosis.

No commit, no push, no product-code edits were made.
