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

## Implementer report

### What changed and why

Works the six slices of `## Decision` in order; each slice ends green (product fixes use the
red-first pair). Commits on top of `553d9fd6` (no push, no attribution lines):

- `d5ad7af0` — planner files committed first (task `REPORT.md`, ticket, `BUG-22-12-2026-04`,
  `BUG-22-12-2026-05`).
- `b5536cb7` (slice 1) — `tests/playwright/graph/backend-rate-limit.cjs` (new Node preload with
  module header and JSDoc on `patchExports`): wraps the loaded `GraphExecutionModule.cjs`
  module's `GraphExecutionModule.forRoot` and injects `{ windowMs: 60_000, maxRequests: 1_000_000 }`
  into `catalogue.resolveRateLimit`, `catalogue.methodsRateLimit` and `engines.rateLimit`, leaving
  all other options untouched. `playwright.config.ts` `webServer[0]` gets
  `NODE_OPTIONS: --require <abs helper>` merged with any existing `NODE_OPTIONS`; port helper,
  `GRAPH_BACKEND_PORT`, binary-store env and `reuseExistingServer` unchanged. Probe on a
  temporary backend on port 3071 with the preload: `health=200`, `ok=70 bad=0`.
- `a46a7607` (slice 2) — lifts the 52 passing skips in the 13 spec files (removes the stale
  `SKIP(port-map e2e)` comments and `.skip` markers); `node-geometry.spec.ts` keeps its runtime
  `test.skip(!(await catalogueServesAgent(request)))` at `:76`. Scoped run:
  `1 skipped / 102 passed (1.0m)`.
- `f1507f3c` (slice 3) — retargets the 27 test defects and lifts the remaining skips in those
  files: `graph.i18n-screenshots.spec.ts` (`ion-content ngx-decaf-container` in
  `openWorkflowList`/`openExecutions`, runtime no-backend skip removed), `graph-storybook-play.spec.ts`
  (`PLAY_STORIES` -> `libraries-diagrams-*` ids), `canvas-run.spec.ts:611` uses
  `openNodeEditor(page, ADDED)`, boundary identity case (`'result'`/`'count'`), `node-face.spec.ts`
  sprites -> `assets/icons-sprites.svg#tabler-tool|tabler-repeat`, `scrum.storybook.spec.ts`
  (`Libraries/Scrum`, 12 ids, single-backlog story expectations). Scoped run: graph files 49
  passed + i18n rerun 20 passed (the first run exposed a leftover runtime `test(` after the skip
  lift, fixed before the commit).
- `3157ad8b` -> `0a0956f0` (slice 4) — `node-split-code.spec.ts` lifted and committed failing
  (`2 failed 8 passed (34.1s)`), then `src/app/app.config.ts` restores
  `GRAPH_CODE_EDITOR_COMPONENT: DcfCodeEditorComponent` and
  `GRAPH_MODEL_BUILDER_COMPONENT: DcfModelBuilderComponent`; rerun `10 passed (12.5s)`.
- `fbfac8ff` -> `be782e19` (slice 5) — `a11y.spec.ts` lifted with selector fixes and runtime skip
  removed, committed failing (`7 failed 2 passed`); fixes: viewport meta drops zoom locks
  (`src/index.html`), collapsed menu separator drops the prohibited `aria-label` keeping `title`
  (`menu-list.component.html`; `menu.component.spec.ts` asserts absence; `menu/README.md`
  updated), dark-palette breadcrumb colours via `:host-context(.dcf-palette-dark)` tokens
  (`graph-breadcrumbs.component.scss`, gray-400 steps / gray-100 name over gray-900). Rerun
  `9 passed (12.6s)`.
- `723712a0` -> `512e1c12` (slice 6) — `scrum.responsive-a11y.spec.ts:123` lifted and committed
  failing (labels measured 20 px); `checkbox/theme.ts` adds `min-h-6 items-center` to
  `boxLabel.base` (theme JSDoc + `checkbox/README.md` updated). Rerun `5 passed (6.0s)`,
  checkbox unit spec `43 passed`.
- `afc50657` — `scrum.storybook.spec.ts` serialized (`test.describe.configure({ mode: 'serial' })`)
  after the first full parallel run failed 6 storybook tests with
  `ERR_CONNECTION_REFUSED @ http://127.0.0.1:6107` (file-scoped server killed by a finishing
  worker while sibling workers loaded stories); mirrors `graph-storybook-play.spec.ts`.
- `d051a247` — `src/lib/components/imenu/imenu.component.spec.ts` aria-label assertion updated
  (same shared separator marker contract, asserted `null`).

### Before / after evidence (verbatim excerpts)

Slice 4 (node-split-code) before:

```text
    Error: expect(locator).toBeVisible() failed
    Error: element(s) not found
    > 54 |     await expect(editor).toBeVisible();
    Error: locator.textContent: Test timeout of 30000ms exceeded.
    > 66 |     expect(value).toContain('$input.text');
  2 failed
  8 passed (34.1s)
```

after: `10 passed (12.5s)`.

Slice 5 (a11y) before:

```text
    +   "aria-prohibited-attr [serious] on 6 node(s): .dcf-menu-separator-collapsed[title=\"Features\"][aria-label=\"Features\"] | ..."
    +   "meta-viewport [moderate] on 1 node(s): meta[name=\"viewport\"]"
    +   "color-contrast [serious] on 2 node(s): .graph-breadcrumbs__step,.breadcrumb-native[part=\"native\"][href$=\"workflows\"] | .graph-breadcrumbs__name"
  7 failed
  2 passed (13.1s)
```

after: `9 passed (12.6s)` (every scan `violations=0`).

Slice 6 (checkbox target) before:

```text
    Error: touch targets under 24 CSS px: [{"selector":"label[for^=\"readOnly-\"][0]","width":94.140625,"height":20},{"selector":"label[for^=\"loading-\"][0]","width":81.75,"height":20},{"selector":"label[for^=\"error-\"][0]","width":61.0625,"height":20}]
  1 failed
  4 passed (6.0s)
```

after: `5 passed (6.0s)`.

First full Playwright run: `6 failed / 1 skipped / 320 passed (2.9m)` — the six storybook failures
(`ERR_CONNECTION_REFUSED` on port 6107) led to the serial fix above. Final full run:
`1 skipped / 326 passed (2.4m)`.

### Deviations and flagged decisions

- `DECISION FLAGGED FOR REVIEW: changing src/lib/components/imenu/imenu.component.spec.ts (outside the Files to change list) vs leaving it` — `imenu` embeds the shared `ngx-decaf-menu-list` separator marker; its `C11` test asserted the removed `aria-label`. Updated the assertion to `null`, same contract as `menu.component.spec.ts`; the full unit suite would otherwise fail.
- `DECISION FLAGGED FOR REVIEW: serializing scrum.storybook.spec.ts vs dynamic per-worker ports` — the fixed port 6107 server raced under `fullyParallel`; serial mode mirrors the existing `graph-storybook-play.spec.ts` pattern and makes all 8 pass (`8 passed (10.1s)`).
- `DECISION FLAGGED FOR REVIEW: updating the second menu aria-label assertion (C29, line 610) in addition to the one named in the plan (lines 1339-1342)` — both assert the same removed attribute on the same marker; leaving C29 would fail the menu unit spec.
- `DECISION FLAGGED FOR REVIEW: BEFORE screenshots not captured before applying the fixes vs capturing full before/after pairs` — the fixes were applied within the same session; the failing Playwright logs above are the before evidence. AFTER screenshots were captured for wide/390 and light/dark (see below).
- Planner's throttle `DECISION FLAGGED FOR REVIEW` stands; implemented the recommended preload shape (no alternative chosen).

### Frontend report

- **Reference Map:** menu separator `src/lib/components/menu/menu-list.component.html:19-26` and theme slot `src/lib/components/menu/theme.ts:100-104`; menu assertions `src/lib/components/menu/menu.component.spec.ts:600-611,1330-1345`; README `src/lib/components/menu/README.md:95`; dark palette tokens `src/assets/theme/variables.scss:218-228,336-381` and `src/assets/theme/overrides/ionic.scss:88-89,255`; feature-host providers `src/diagrams/components/graph/components/feature-host/graph-feature-components.ts:1-34`, `src/diagrams/README.md:64-71`, `src/code-editor/components/code-editor/code-editor.component.ts:151-159`, `src/lib/components/builders/model/model-builder.component.ts:112,151`, `src/app/app.config.ts:42-68`; checkbox theme `src/lib/components/form-elements/checkbox/theme.ts:100-104`, template `src/lib/components/form-elements/checkbox/checkbox.component.html:137-182,192-203`, README `src/lib/components/form-elements/checkbox/README.md:79-80`; viewport `src/index.html:13-17`; breadcrumbs `src/app/pages/graph/graph-breadcrumbs.component.scss`.
- **Deviations from analog:** only the extra dark-mode block in the breadcrumbs SCSS (there was no prior dark variant in that file; pattern follows the styling skill `:host-context(.dcf-palette-dark)`); `min-h-6 items-center` added to the existing `boxLabel.base` slot rather than a new wrapper.
- **Quality checklist:** decoration — verified (no visual redesign, classes/tokens only); states and feedback — verified (Playwright suite 326 passed); accessibility — verified (axe 9/9 scans `violations=0`, scrum responsive a11y 5/5, 24 px targets, no axe rule excluded); visual — AFTER screenshots captured, BEFORE not captured (flagged above).
- **Screenshots (git-ignored, not committed):** `workdocs/ai/reports/graph-skips-shots/after-graph-{wide,390}-{light,dark}.png`, `after-breadcrumbs-{wide,390}-{light,dark}.png`, `after-split-code-{wide-light,wide-dark,390-light}.png`, `after-scrum-{wide-light,wide-dark,390-light}.png`.
- **Kit findings worth a ticket:** none beyond the findings already filed (`BUG-22-12-2026-04`, `BUG-22-12-2026-05`).

### Changed files

- New: `tests/playwright/graph/backend-rate-limit.cjs`.
- Modified (config/app): `playwright.config.ts`, `src/app/app.config.ts`, `src/index.html`,
  `src/app/pages/graph/graph-breadcrumbs.component.scss`.
- Modified (library): `src/lib/components/menu/menu-list.component.html`,
  `src/lib/components/menu/menu.component.spec.ts`, `src/lib/components/menu/README.md`,
  `src/lib/components/form-elements/checkbox/theme.ts`,
  `src/lib/components/form-elements/checkbox/README.md`,
  `src/lib/components/imenu/imenu.component.spec.ts`.
- Modified (Playwright specs): `tests/playwright/graph/a11y.spec.ts`, `base-node.spec.ts`,
  `boundary-drag.spec.ts`, `canvas-run.spec.ts`, `console-dock-layout.spec.ts`,
  `graph-node-inspection.spec.ts`, `graph-run-lifecycle.reported.spec.ts`, `graph-run.spec.ts`,
  `graph-storybook-play.spec.ts`, `graph.i18n-screenshots.spec.ts`, `mobile-responsive.spec.ts`,
  `node-boundary-input.spec.ts`, `node-face.spec.ts`, `node-foreach.spec.ts`,
  `node-geometry.spec.ts`, `node-split-code.spec.ts`, `node-until.spec.ts`, `node-while.spec.ts`,
  `palette-search.spec.ts`, `port-visibility.spec.ts`, `text-pipeline-backend.spec.ts`,
  `tests/playwright/scrum/scrum.storybook.spec.ts`, `tests/playwright/scrum/scrum.responsive-a11y.spec.ts`.
- Documentation comments updated: `backend-rate-limit.cjs` module header and `patchExports` JSDoc;
  `ICheckboxTheme.boxLabel` JSDoc (`checkbox/theme.ts`); `checkbox/README.md` behavior contract;
  `menu/README.md` behavior contract; `graph-breadcrumbs.component.scss` comments; `playwright.config.ts`
  `webServer[0]` env comment.

### Gates (implementer, at final head)

- `npm run playwright -- --reporter=list` (full, 2m27s): `1 skipped / 326 passed (2.4m)`,
  0 failed — the skip is the runtime `node-geometry` agent catalogue prerequisite.
- `npm run test:fast` (full, 3m01s): `611 passed (611)` files, `8789 passed | 1 skipped | 1 todo`.
- `npm run test:app`: `68 passed (68)` files, `398 passed` (46s wall).
- `rtk proxy npx tsc --noEmit -p tests/playwright/tsconfig.json`: exit 0 (`TSC_PW_OK`).
- `rtk proxy npx tsc -p tsconfig.app.json --noEmit`: exit 0 (`TSC_APP_OK`).
- `rtk proxy npm run lint`: exit 0, `All files pass linting.` (12s).
- Scoped runs during slices: slice 2 `1 skipped / 102 passed (1.0m)`; slice 3 26.4s + i18n
  `20 passed (1.7m)`; slice 4 `10 passed (12.5s)`; slice 5 a11y `9 passed (12.6s)`, menu unit
  `78 passed`, breadcrumbs app spec in `test:app`; slice 6 scrum a11y `5 passed (6.0s)`, checkbox
  unit `43 passed`, imenu unit `22 passed`, scrum storybook `8 passed (10.1s)`.

## Tokens

- planner: not available
- implementer: not available
