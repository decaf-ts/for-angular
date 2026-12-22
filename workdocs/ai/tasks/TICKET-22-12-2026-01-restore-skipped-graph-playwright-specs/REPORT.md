# REPORT — TICKET-22-12-2026-01 (Restore the skipped graph Playwright specs)

**Base commit:** 553d9fd6c09c09820aba8cf651107d6bb0017e4d

## Playbook: bug-fix

Route: ticket (`workdocs/ai/artifacts/TICKET-22-12-2026-01-restore-skipped-graph-playwright-specs.md`,
written this run). Classification: no existing spec; no data migration and no public-contract
break; not `tiny-fix` (many files); the task is not a single bug but the lifted skipped specs
expose real product defects (axe violations, missing host feature providers, undersized checkbox
target) that are fixed by their component contract, so the `bug-fix` playbook is the closest fit
(the bootstrapping commit `2214233b` changed the premise and the 108 skips were re-investigated
on the real surface). Non-test files to touch: 7 (below the >10 spec rule) -> ticket route.

Evidence: `evidence/GRAPH-SKIP-INVENTORY.md` (per-test classification of all 108 skips),
`evidence/REPRO.md` (steps, runs, broken/correct states, cross-check), logs
`evidence/lift-run.log`, `evidence/isolated-*.log`, `evidence/workers4-backend-run.log`,
`evidence/baseline-*.log`, `evidence/live-server.txt`; external findings
`workdocs/ai/artifacts/BUG-22-12-2026-04-as-graph-backend-throttles-every-route.md` and
`workdocs/ai/artifacts/BUG-22-12-2026-05-graph-offline-catalogue-snapshot-drift.md`.

## Hypotheses

- **H1 — the skips only lack a backend/path and all pass once `2214233b` starts it.**
  Partly true: 74/108 pass unchanged with the real backend (isolated sequential run:
  `evidence/isolated-backend-label-run.log` 49 passed + 1 skip; storybook/graph runs above).
  Dropped as the whole explanation: 34 fail for other reasons.
- **H2 — the storybook skips need a missing static build.** Dropped: `dist/storybook/for-angular`
  exists and its `index.json` has the current `libraries-diagrams-*` / `libraries-scrum--*`
  entries; the specs used retired ids/title (`graph-canvas-*`, `Components/Scrum`) and old
  story-DOM expectations. Updating them passes all 14 storybook tests (verified).
- **H3 — test defects (stale DOM/expectations/click gesture).** Kept for 27 tests: `ion-content
  main` and `ngx-decaf-model-builder .model-builder` selectors, removed runtime
  "no backend" skips, boundary identity capitalization, sprite file path, `canvas-run.spec.ts:611`
  real double-click after the dock opens, story ids/story expectations. Each candidate fix was
  applied temporarily and passed (`evidence/isolated-fix-verify-run.log` etc.; reverted).
- **H4 — product defects block otherwise-valid tests.** Kept for 7 tests: axe `aria-prohibited-attr`
  on `.dcf-menu-separator-collapsed` (`menu-list.component.html:20-25`), axe `meta-viewport`
  (`index.html:14-16`), dark-mode breadcrumb contrast (`graph-breadcrumbs.component.scss:1-26`),
  missing `GRAPH_CODE_EDITOR_COMPONENT`/`GRAPH_MODEL_BUILDER_COMPONENT` providers in
  `app.config.ts` (merge `089b8ce5`), checkbox label 20 px target (`checkbox/theme.ts`).
- **H5 — intermittent 429s are a test flake.** Dropped: deterministic backend throttling probe
  (60 x 200, request 61 -> 429, `Retry-After-resolve: 60`) caused by the external
  `@decaf-ts/as-graph` applying its `resolve` named limiter to every route; `--workers=4` still
  hit one 429. Filed `BUG-22-12-2026-04`; ticket carries a test-lane workaround.
- **H6 — offline fixture drift explains the palette label/icon differences.** Kept: under a
  degraded live fetch, `GraphNodeManifestSnapshot` serves class-style names
  (`GraphForeachLoopNode`) and canonical per-node icons, not the live `graph.node.*` locale keys
  / category icons. Filed `BUG-22-12-2026-05` (out of this ticket).

## Decision

One obvious shape per defect; the only fork worth recording is the throttle workaround.

1. **Backend rate-limit workaround (test lane only).** Add
   `tests/playwright/graph/backend-rate-limit.cjs`, a Node preload that wraps the loaded
   `GraphExecutionModule.forRoot` (module-load hook) and passes wide `catalogue.resolveRateLimit`,
   `catalogue.methodsRateLimit` and `engines.rateLimit` (`{ windowMs: 60000, maxRequests: 1000000 }`)
   to the Playwright-spawned backend; wire it in `playwright.config.ts` `webServer[0]` (env
   `NODE_OPTIONS: --require <abs path>` or command `node -r <helper> ...`, keeping
   `GRAPH_BACKEND_PORT` and the reuse logic). Verified on port 3062: 70/70 x 200. File
   `BUG-22-12-2026-04` for the package fix; never edit `node_modules`.
   DECISION FLAGGED FOR REVIEW: preload hook raising limits vs capping Playwright workers (or a
   custom backend launcher) — 4 workers still hit one 429 because the limiter is global at
   60 req/min; 1-2 workers would make the suite exceed the 15-minute ceiling; a wrapper
   bootstrapping `@decaf-ts/as-graph/nest` directly duplicates ~70 lines of `main.cjs`
   telemetry/binary-store/infrastructure setup.
2. **Slices (each ends green except the documented red-first pair for product fixes):**
   1. throttle workaround (above);
   2. lift the 52 skips whose files pass unchanged on their own (`test(graph): ...`):
      base-node, boundary-drag, console-dock-layout, graph-run, graph-run-lifecycle.reported,
      mobile-responsive, node-foreach, node-geometry (its runtime conditional skip stays),
      node-until, node-while, palette-search, port-visibility, text-pipeline-backend
      (`describe.skip` lifted). The remaining 22 pass-unchanged tests live in files that also
      carry test defects (`a11y:211`, `canvas-run:633`, `graph-node-inspection` 4,
      `graph.i18n` 16) and are lifted with their slice's retarget commit;
   3. retarget the test defects (27 tests) and lift the files that carry them together, green at
      the slice end: `graph.i18n` `openWorkflowList`/`openExecutions` `ion-content
      ngx-decaf-container` + runtime "no backend" skip removed (20 tests);
      `graph-storybook-play` current ids (6); `canvas-run:611` `openNodeEditor` (2);
      boundary identity `count`/`result` (`node-boundary-input` 1, `graph-node-inspection` 5);
      `node-face` sprites (3); `scrum.storybook` ids/title/story expectations (8);
   4. `node-split-code` (2): commit the lifted tests failing first, then restore
      `GRAPH_CODE_EDITOR_COMPONENT`/`GRAPH_MODEL_BUILDER_COMPONENT` in `app.config.ts` with
      `DcfCodeEditorComponent`/`DcfModelBuilderComponent`;
   5. `a11y` (8): lift tests + selector/runtime fixes, then fix `menu-list.component.html`
      separator aria-label, `index.html` viewport meta, and dark breadcrumb colours; update
      `menu.component.spec.ts` aria-label assertion;
   6. checkbox target (1): lift test, then make the library checkbox single-box label hit area
      >=24 px in `checkbox/theme.ts` (`min-h-6 items-center` or equivalent), keeping the theme
      contract spec green.
3. **Flags:**
   DECISION FLAGGED FOR REVIEW: node-face expects live category icons
   (`assets/icons-sprites.svg#tabler-tool` for Split/ResultLog, `#tabler-repeat` for Foreach)
   vs snapshot canonical icons (`#tabler-code`/`#tabler-terminal`) — the Playwright lane always
   starts the live backend; fallback drift is `BUG-22-12-2026-05`.
   DECISION FLAGGED FOR REVIEW: `scrum.storybook.spec.ts` Empty/ReadOnly/Loading/ErrorState
   assertions updated to the current single-backlog story render (0 cards/backlog empty; 3
   cards/no handles; 1 loading board; 1 alert; index 12 `Libraries/Scrum` entries) vs restoring
   the old combined stories — current story meta component is `DcfScrumBacklogComponent`;
   sprint board has its own stories/tests.
   DECISION FLAGGED FOR REVIEW: fix the menu separator ARIA and checkbox target at the library
   component (template/theme + component spec) vs wrapping in the graph/scrum page — component
   contract applies to all consumers.
4. **Out of scope but filed:** `BUG-22-12-2026-04` (external throttle) and
   `BUG-22-12-2026-05` (snapshot drift); `node-geometry.spec.ts:76` keeps its existing runtime
   conditional skip on the local engine (no `core.agent*` kinds).

## Throughput / order

Sequential, one implementer, no parallel batches: the slices touch shared helpers and the same
Playwright suite/dev server; disjoint files would not justify parallel writers to the same
lockfile-free test config. Slice 1 first (unblocks parallel full-suite runs); then slices 2-6 in
order, committing only the slice's files with `git commit -- <paths>`, never push.

## Files to change

- `playwright.config.ts`
- `tests/playwright/graph/backend-rate-limit.cjs` (new)
- `tests/playwright/graph/a11y.spec.ts`
- `tests/playwright/graph/base-node.spec.ts`
- `tests/playwright/graph/boundary-drag.spec.ts`
- `tests/playwright/graph/canvas-run.spec.ts`
- `tests/playwright/graph/console-dock-layout.spec.ts`
- `tests/playwright/graph/graph-node-inspection.spec.ts`
- `tests/playwright/graph/graph-run-lifecycle.reported.spec.ts`
- `tests/playwright/graph/graph-run.spec.ts`
- `tests/playwright/graph/graph-storybook-play.spec.ts`
- `tests/playwright/graph/graph.i18n-screenshots.spec.ts`
- `tests/playwright/graph/mobile-responsive.spec.ts`
- `tests/playwright/graph/node-boundary-input.spec.ts`
- `tests/playwright/graph/node-face.spec.ts`
- `tests/playwright/graph/node-foreach.spec.ts`
- `tests/playwright/graph/node-geometry.spec.ts`
- `tests/playwright/graph/node-split-code.spec.ts`
- `tests/playwright/graph/node-until.spec.ts`
- `tests/playwright/graph/node-while.spec.ts`
- `tests/playwright/graph/palette-search.spec.ts`
- `tests/playwright/graph/port-visibility.spec.ts`
- `tests/playwright/graph/text-pipeline-backend.spec.ts`
- `tests/playwright/scrum/scrum.storybook.spec.ts`
- `tests/playwright/scrum/scrum.responsive-a11y.spec.ts`
- `src/app/app.config.ts`
- `src/index.html`
- `src/lib/components/menu/menu-list.component.html`
- `src/lib/components/menu/menu.component.spec.ts`
- `src/app/pages/graph/graph-breadcrumbs.component.scss`
- `src/lib/components/form-elements/checkbox/theme.ts`

## Baseline gates (planner, at clean base `553d9fd6`)

- `npm run playwright -- --reporter=list` -> 327 tests, 219 passed, 108 skipped, 0 failed
  (1.4m; `evidence/baseline-playwright.log`).
- `rtk proxy npx tsc --noEmit -p tests/playwright/tsconfig.json` -> exit 0, no output
  (`evidence/baseline-tsc.log`).
- `rtk proxy npm run lint` -> exit 0, `All files pass linting.` (`evidence/baseline-lint.log`).
- `npm run test:fast -- --include='lib/components/menu/**/*.spec.ts' --include='lib/components/form-elements/checkbox/**/*.spec.ts' --include='app/pages/graph/graph-breadcrumbs.component.spec.ts'`
  -> 7 files, 122 passed (`evidence/baseline-unit.log`).
- Dev server `http://localhost:8110/`: HTTP 200, owner-run; reuse only, never start/stop/restart
  or run `ng serve`; `ew-backend` on :3000 untouched (answers 500 to the app origin; Playwright
  starts its backend on the first free port). Full unit suite/build/docs/Storybook build are not
  baseline gates (deferred to the reviewer only where the flow says so).

## Complexity

7/10 — mixed ticket: 23 Playwright spec files retargeted/lifted plus 5 product/config files
(library menu/checkbox shared by consumers, app config/HTML/breadcrumbs), external backend
throttle workaround, no data migration or public contract break; regression risk is the shared
library a11y/theme changes and the test assertions, not production data.

## Regression test

required: the restored Playwright specs are the guard — `npm run playwright -- --reporter=list`
at the head must show 327 tests with 0 skipped statically (326 passed + 1 runtime skip for
`node-geometry`'s missing `core.agent*` catalogue prerequisite), 0 failed, no axe rule excluded
and no assertion weakened; the 219 base active tests stay green. For the product fixes, each
lifted failing test (a11y page scans, `node-split-code`, checkbox target) is committed failing
before its fix commit; the library component specs (`menu.component.spec.ts`, checkbox theme
contract spec) plus the scoped/full unit suite, `rtk proxy npx tsc --noEmit -p
tests/playwright/tsconfig.json`, `rtk proxy npx tsc -p tsconfig.app.json --noEmit` and
`rtk proxy npm run lint` stay green.

## Tokens

- planner: not available
- implementer: not available
