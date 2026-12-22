# REPORT — BUG-22-12-2026-01 (Playwright graph backend port must not depend on a fixed :3000)

**Base commit:** 9f6956e34a9427e897b1cc11975df57d4bba93fc

**Route:** bug (`workdocs/ai/artifacts/BUG-22-12-2026-01-playwright-graph-backend-port-hardcoded.md`,
written this run through the handoff generator). Classification order: no existing spec; no data
migration and no public-contract break; not a tiny-fix (more than 2 files, and the app bootstrap gains a
provider); it is a defect fix with more than 4 expected files when the doc header is counted, so
`BUG-*.md`. An earlier archived artifact (`BUG-21-12-2026-09`) recorded the same STEP 1 CORS failure as an
environment note; this task is its harness-level recurrence (owner direction 2026-12-21) and opens a new
artifact citing it.

## Playbook: bug-fix

`~/.claude/skills/skt-teams/references/playbooks/bug-fix.md` (something is broken; cause confirmed
below; multiple valid fix shapes, so the fix proposals were written by one subagent of the planner's
session and judged by the planner).

Evidence: `evidence/REPRO.md` (with `evidence/repro-run1.log`), `evidence/PROPOSALS.md`,
`evidence/cross-check.log`, `evidence/cross-check-asgraph.log`,
`evidence/cross-check-backend.log`, `evidence/cross-check-backend-3001.log`,
`evidence/cross-check-backend-3001b.log`, baseline gates `evidence/baseline-tsc.log`,
`evidence/baseline-lint.log`.

## Hypotheses

- **H1 — branch regression in graph code.** Dropped. The source analysis
  (`workdocs/ai/analisys/graph-step1-cors-regression-21-12-2026.md`) shows master and this branch issue
  the same five page-load fetches from the same fixed origin with the same test mocks; the failure is
  produced by the listener on port 3000, not by branch code.
- **H2 — Playwright blindly reuses whatever answers on :3000.** **Confirmed.** `playwright.config.ts:126-135`
  declares the backend `webServer` with fixed `port: 3000` and `reuseExistingServer: !CI`; Playwright
  adopts any listener on 3000. The current occupant is an unrelated NestJS application mounted under
  `/v1`: `GET /graph/health/live` with `Origin: http://localhost:8110` answers `500`
  `Origin http://localhost:8110 not allowed` with no `Access-Control-Allow-Origin` header
  (`evidence/cross-check.log`); `ss -ltnp` shows `0.0.0.0:3000`/`[::]:3000` owned by another process
  namespace. The five browser CORS console errors fail `graph-run-lifecycle.reported.spec.ts:269`
  (`evidence/REPRO.md`, `evidence/repro-run1.log`).
- **H3 — the backend cannot boot on a free port without extra env.** **Confirmed.** Starting
  `node ./node_modules/@decaf-ts/as-graph/lib/cjs/nest/graph/main.cjs` with `GRAPH_BACKEND_PORT=3001`
  and no binary-store env exits with `GraphBinaryStoreNotConfiguredError: The 's3' binary store is not
  configured` (`main.cjs` default provider `s3`). With `GRAPH_BINARY_STORE=memory` +
  `BLOBS__MEMORY__SOURCE_ID=playwright-probe` it boots on `127.0.0.1:3001` and answers
  `GET /graph/health/live` with `200` and `Access-Control-Allow-Origin: http://localhost:8110`
  (`evidence/cross-check-asgraph.log`). `main.cjs:194` reads `GRAPH_BACKEND_PORT` (then `argv[2]`, then
  3000). The Playwright backend `webServer` must pass both the port and a working binary store.
- **H4 — the frontend has no runtime override for the backend origin.** **Confirmed.**
  `GRAPH_BACKEND_URL` defaults to `http://localhost:3000` in `graphBackendUrlFactory`
  (`src/diagrams/components/graph/execution/GraphExecutionService.ts:29,65-68`) and
  `src/app/app.config.ts` never provides the token. All graph clients inject the token. A chosen port
  therefore cannot reach the browser through the owner-run dev server on 8110 without a runtime
  override (the dev server must not be restarted).

## Decision

**P1 — minimal and local, at the test-harness boundary plus the app bootstrap override** (judged from
`evidence/PROPOSALS.md`, written by the planner's one proposals subagent).

- **Port selection in `playwright.config.ts`** via one new Node-only helper
  (`tests/playwright/graph/backend-port.cjs`, executed synchronously from the config because
  Playwright 1.63 rejects an async config factory: "Configuration file must export a single object").
  The helper scans ports from 3000 upward: if a port is free (connection refused) it is selected;
  if a listener answers, it probes `GET http://127.0.0.1:<port>/graph/health/live` with
  `Origin: http://localhost:8110` and accepts it as an existing as-graph backend only when the response
  is 2xx **and** carries an `Access-Control-Allow-Origin` header (verified on a throwaway backend in
  `evidence/cross-check-asgraph.log`); any other listener (500, 406, no CORS header, timeout) is skipped
  and the scan continues. Returns `{ port, reuse }`. The dev server on 8110 is never touched — no
  restart is needed.
- **Backend `webServer` entry:** `command` stays `npm run start:backend`; `env` supplies
  `GRAPH_BACKEND_PORT` and, when `GRAPH_BINARY_STORE` is unset, the memory store defaults
  (`GRAPH_BINARY_STORE=memory`, `BLOBS__MEMORY__SOURCE_ID=playwright-graph-backend`); `url` is the
  health endpoint on the selected port; `reuseExistingServer` is `reuse` from the probe (true only for
  an identity-verified existing as-graph backend; false on a free port so Playwright starts its own).
  The frontend `webServer` entry (8110, reuse existing) is unchanged.
- **Handback to the browser:** `use.storageState` inline object seeds one `localStorage` key
  (`dcf.graph-backend-url`) for origin `http://localhost:8110` with `http://127.0.0.1:<port>`;
  `src/app/app.config.ts` provides `GRAPH_BACKEND_URL` with a `useFactory` that reads that key and falls
  back to the library's development default `http://localhost:3000`. The library token factory and its
  published contract stay untouched; the override lives in the demo app bootstrap (the documented place
  to provide tokens, `decaf-angular-providers`).
- **Handback to Node-side specs:** the config sets `process.env.GRAPH_BACKEND_URL =
  'http://127.0.0.1:<port>'` (workers inherit it and guard against re-scanning by reusing the value
  already present), so the existing specs that read `process.env['GRAPH_BACKEND_URL']` (`a11y.spec.ts`,
  `graph.i18n-screenshots.spec.ts`, `node-geometry.spec.ts`, `text-pipeline-backend.spec.ts`) use the
  selected port without code changes. `mockRunBackend` route globs (`**/graph/...`) are port-agnostic.
- **Comment-only header updates** in `playwright.config.ts` and
  `tests/playwright/graph/graph-run-lifecycle.reported.spec.ts` (RUN REQUIREMENTS stop naming a fixed
  `:3000`).
- **Rejected: P2 (library token factory reads runtime config).** It changes the published
  `@decaf-ts/for-angular/diagrams` token behavior, its docs and warning path, and duplicates a runtime
  configuration convention into the library; larger blast radius and a public-contract change. **Rejected:
  P3 (shared fixture/global setup + normalizing every origin in envs, stories, per-engine runner).** It
  fixes more than the task and touches many unrelated surfaces; out of the smallest root-level change the
  owner asked for.
- **No owner decision is required about restarting the 8110 dev server:** the runtime override works with
  the owner-run server already up.

DECISION FLAGGED FOR REVIEW: P1 app-bootstrap override via localStorage (`src/app/app.config.ts`) vs P2
runtime configuration resolved inside the library `GRAPH_BACKEND_URL` factory — P1 was chosen because it
keeps the library's published default and warning contract intact and confines the test seam to the demo
app; P2 would also serve manual dev/production overrides without a rebuild but widens the public contract.

## Throughput / order

Sequential, one implementer, no parallel batches: the four files are one config/helper/app-bootstrap slice
sharing one mechanism; one implementer is the smallest safe decomposition.

## Baseline gates (planner, at base `9f6956e3`)

- STEP 1 test: `npm run playwright -- tests/playwright/graph/graph-run-lifecycle.reported.spec.ts -g "STEP 1" --reporter=list`
  → `1 failed` (7 passed / 1 failed assertions; 5 CORS console errors on `http://localhost:3000`) —
  `evidence/repro-run1.log`; precondition: foreign listener on port 3000, dev server `http://localhost:8110`
  HTTP 200 (owner-run).
- `npx tsc --noEmit -p tests/playwright/tsconfig.json` → exit 0, no output — `evidence/baseline-tsc.log`.
- `rtk proxy npm run lint` → exit 0, `All files pass linting.` — `evidence/baseline-lint.log`.
- No full suite, unit suite, build, Storybook or docs at baseline (scoped gates only; test harness +
  demo app bootstrap change).
- Dev server `http://localhost:8110/` responds 200 and is owner-run: never start, restart or stop it.
  The foreign listener on :3000 is not ours and must not be touched.

## Complexity

- Score: 4
- Justification: 4 files expected (`playwright.config.ts`, new `tests/playwright/graph/backend-port.cjs`,
  `src/app/app.config.ts`, comment-only header in `graph-run-lifecycle.reported.spec.ts`), 0 one-way
  doors (no public library contract change, no dependency, no data/migration), 3 scoped gates (STEP 1
  test, tests tsc, lint); regression risk is confined to port-selection edge cases and the test-time
  bootstrap seam.

## Regression test

not needed: `tests/playwright/graph/graph-run-lifecycle.reported.spec.ts:255` (STEP 1) already fails at
base for this exact bug (`evidence/repro-run1.log`) and is the guard; at head it must pass with the same
assertions (no skip, no weakened assertion) while the foreign listener still holds :3000. The port
selection path has no cheaper local test than that scoped Playwright run.

## Tokens

- planner: not available

## Implementer completion report (2026-12-21)

### What changed and why

- NEW `tests/playwright/graph/backend-port.cjs`: plain Node stdlib child-process helper
  (`isPortFree`, `isVerifiedGraphBackend`, `selectPort`). Scans `127.0.0.1:3000..3099`: a TCP
  connection refused means the port is free (`{ port, reuse: false }`); a listener is reused
  (`reuse: true`) only when `GET /graph/health/live` with `Origin: http://localhost:8110` returns
  2xx and an `Access-Control-Allow-Origin` header; any other listener (500/406, no CORS header,
  timeout) is skipped. Prints `{"port":<n>,"reuse":<bool>}` and exits 0, or exits 1 with a stderr
  message when no port in the range is usable. Never starts or stops a process.
- `playwright.config.ts`: synchronous `selectGraphBackend()` at config load (child process via
  `execFileSync`, no top-level await). When `GRAPH_BACKEND_URL` is already present (workers inherit
  it) it parses the port and skips the scan; otherwise it runs the helper and publishes
  `GRAPH_BACKEND_URL = http://127.0.0.1:<port>` in `process.env`. Backend `webServer` keeps
  `npm run start:backend`, passes `GRAPH_BACKEND_PORT` and, only when `GRAPH_BINARY_STORE` is unset,
  `GRAPH_BINARY_STORE=memory` + `BLOBS__MEMORY__SOURCE_ID=playwright-graph-backend`; readiness
  `url` is `http://127.0.0.1:<port>/graph/health/live`; `reuseExistingServer` is the probe's `reuse`;
  timeout/stdout/stderr unchanged. `use.storageState` seeds
  `dcf.graph-backend-url = http://127.0.0.1:<port>` for origin `http://localhost:8110`. Frontend
  `webServer` entry unchanged. Header comment updated.
- `src/app/app.config.ts`: provider `{ provide: GRAPH_BACKEND_URL, useFactory: graphBackendUrlFromStorage }`.
  The factory reads `localStorage.getItem('dcf.graph-backend-url')` inside a try/catch (unavailable
  storage / SSR safe) and falls back to `http://localhost:3000`. Imports `GRAPH_BACKEND_URL` from
  `../diagrams/components/graph/execution/GraphExecutionService`; the library file and its token
  factory were not modified.
- `tests/playwright/graph/graph-run-lifecycle.reported.spec.ts`: `RUN REQUIREMENTS` header comment
  updated to the first-free-port backend; assertions and `test.skip` markers untouched.

### REPRO.md before and after (verbatim)

Before (`evidence/repro-run1.log`, baseline, foreign listener on :3000):

```
Expected: ""
Received: "Access to fetch at 'http://localhost:3000/graph/health/live' from origin 'http://localhost:8110' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
... (5 CORS errors)
1 failed — 7 passed, 1 failed assertions
```

After (`evidence/after-step1.log`, foreign listener still on `0.0.0.0:3000` and `[::]:3000`;
helper output `{"port":3001,"reuse":false}`; backend started by Playwright on
`http://127.0.0.1:3001`, port confirmed released afterwards):

```
  ✓  1 [chromium] › tests/playwright/graph/graph-run-lifecycle.reported.spec.ts:258:3 › SAA-2893 - Graph run lifecycle (UI E2E) › STEP 1 - canvas renders the canonical demo document (6.8s)

  1 passed (12.7s)
```

### Gates

- `npm run playwright -- tests/playwright/graph/graph-run-lifecycle.reported.spec.ts -g "STEP 1" --reporter=list`
  → `1 passed (12.7s)` (log `evidence/after-step1.log`). Dev server on 8110 untouched.
- `npx tsc --noEmit -p tests/playwright/tsconfig.json` → exit 0 when run as
  `rtk proxy npx tsc --noEmit -p tests/playwright/tsconfig.json` (log `evidence/after-tsc.log`).
  Plain `npx` without `rtk proxy` failed with
  `tests/playwright/tsconfig.json(3,3): error TS5103: Invalid value for '--ignoreDeprecations'` —
  the rtk npx shim resolved the global TS 5.8.3, which rejects the root tsconfig's
  `ignoreDeprecations: "6.0"`; the repo's TS 6.0.3 passes. Same rtk shim workaround as lint.
- `rtk proxy npm run lint` → exit 0, `All files pass linting.` (log `evidence/after-lint.log`).

### Commits

- `DECAF-26 fix(playwright): select the first free graph backend port`
  (one commit: `playwright.config.ts`, `tests/playwright/graph/backend-port.cjs`,
  `src/app/app.config.ts`, `tests/playwright/graph/graph-run-lifecycle.reported.spec.ts`).
  `Regression test` was `not needed`; no test commit.

### Deviations / flagged decisions

- DECISION FLAGGED FOR REVIEW: tests tsc gate run through `rtk proxy npx tsc ...` (local TS 6.0.3,
  exit 0) vs the literal `npx tsc ...` (rtk shim picks global TS 5.8.3, TS5103 unrelated to this
  change) — same rtk shim workaround the project already mandates for lint.
- No file outside `## Files to change` was modified.
- No throwaway backend was started manually; Playwright started/stopped the backend on 3001.

### Documented symbols

- `tests/playwright/graph/backend-port.cjs`: `isPortFree`, `isVerifiedGraphBackend`, `selectPort`.
- `playwright.config.ts`: `selectGraphBackend`.
- `src/app/app.config.ts`: `graphBackendUrlFromStorage`.
- `tests/playwright/graph/graph-run-lifecycle.reported.spec.ts`: `RUN REQUIREMENTS` module header.

### Tokens

- implementer: not available
