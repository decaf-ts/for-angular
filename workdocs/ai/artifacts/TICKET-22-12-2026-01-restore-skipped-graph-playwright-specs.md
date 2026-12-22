---
author: claude-code/deepseek-v4.1-flash-2
session: d80acdb3-fc52-4748-9247-37c684c509a0
date: 2026-12-22
---

# TICKET-22-12-2026-01: Restore the skipped graph Playwright specs

## Found while

Owner decision step (c) after `TICKET-21-12-2026-07` (which left 108 skips:
`workdocs/ai/tasks/.history/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/`);
planner investigation on 2026-12-22 at base `553d9fd6`. Commit `2214233b` changed the premise:
`playwright.config.ts` now picks a free graph backend port from 3000 (skipping the foreign
CORS-rejecting `ew-backend` on :3000), starts the as-graph backend itself, publishes
`GRAPH_BACKEND_URL` and seeds `dcf.graph-backend-url` in localStorage, so the graph STEP 1 spec
passes. `npm run playwright -- --reporter=list` at base reports 327 tests / 219 passed /
108 skipped / 0 failed. The 108 skipped tests are: the 99 graph `SKIP(port-map e2e)` tests
(21 files), the 8 `scrum.storybook.spec.ts` tests and the 1 checkbox-size test in
`scrum.responsive-a11y.spec.ts:123`.

## What is missing

The skipped tests were never sorted after the graph editor rework, the Storybook story
reorganisation and the backend-port change. Investigation (`evidence/GRAPH-SKIP-INVENTORY.md`
in the task folder) lifted every skip in the working tree and ran the suite against the real dev
server (port 8110, reused) and the Playwright-started backend:

- **74 pass unchanged** once the backend is available (graph-run 9, lifecycle STEP 2-9 8,
  action logs, node-until/while 18, node-foreach 4, palette-search, port-visibility, console-dock,
  mobile-responsive, base-node 2, boundary-drag, text-pipeline-backend 3, graph.i18n 16, ...;
  `text-pipeline-backend` `describe.skip` lifted). `node-geometry.spec.ts:76` becomes active
  with its existing runtime conditional skip (the local engine catalogue serves no `core.agent*`
  kinds).
- **27 fail because of test defects** (verified fixes in isolated runs): stale selectors
  `ion-content main` -> `ion-content ngx-decaf-container` (a11y workflow list/executions and
  graph.i18n workflows/executions scenarios), `ngx-decaf-model-builder .model-builder` ->
  `ngx-decaf-model-builder` (a11y model-builder), hardcoded "no graph backend" runtime skips
  removed (a11y:317 and the graph.i18n executions scenario), single real-Pixel double-click on
  the palette-added node changed to the `openNodeEditor` helper (`canvas-run.spec.ts:611`),
  capitalization of boundary identity expectations (`'Count'` -> `'count'`,
  `'Results'` -> `'result'`), icon sprite path `assets/tabler-sprite.svg` ->
  `assets/icons-sprites.svg` (`node-face.spec.ts`), Storybook story ids/title updated to the
  current ids (`libraries-diagrams-*`, `Libraries/Scrum`) and in `scrum.storybook.spec.ts` the
  Empty/ReadOnly/Loading/ErrorState assertions retargeted to the current single-backlog story
  render (0 cards + backlog empty message; 3 cards + no handles; 1 loading board; 1 alert; index
  contains the 12 current `Libraries/Scrum` stories).
- **7 fail because of product defects** (tests are valid; never exclude an axe rule, weaken an
  assertion or skip):
  1. `src/lib/components/menu/menu-list.component.html:20-25`: `aria-label` on the
     `.dcf-menu-separator-collapsed` generic `div` -> axe `aria-prohibited-attr [serious]` on 6
     menu separators in every full-page graph a11y scan (`a11y.spec.ts:199,255,285,300,316,356`).
  2. `src/index.html:14-16`: viewport meta has `maximum-scale=1.0, user-scalable=no` ->
     axe `meta-viewport [moderate]` in all graph a11y scans.
  3. `src/app/pages/graph/graph-breadcrumbs.component.scss:1-26`: fixed light-only `#5d6470`
     and `--ion-color-dark` under dark mode -> axe `color-contrast [serious]` on
     `.graph-breadcrumbs__step` and `.graph-breadcrumbs__name` (`a11y.spec.ts:356`).
  4. `src/app/app.config.ts` lost the host feature providers in merge `089b8ce5`:
     `GRAPH_CODE_EDITOR_COMPONENT` and `GRAPH_MODEL_BUILDER_COMPONENT` are not provided, so
     `GraphCodeEditorHostComponent` always renders its `ion-textarea` fallback and the split-view
     code field has no CodeMirror (`node-split-code.spec.ts:46,62`). Restoring the providers with
     `DcfCodeEditorComponent` and `DcfModelBuilderComponent` (as on master) makes both pass
     (verified). `src/diagrams/README.md:64-71` documents this host-registration contract.
  5. `src/lib/components/form-elements/checkbox/theme.ts`: single-box label height is 20 CSS px
     (`.dcf-kanban` box `h-5`), failing WCAG 2.5.8 target size in
     `scrum.responsive-a11y.spec.ts:123` (labels measured 20 px; need >=24 px hit area, e.g.
     `min-h-6 items-center` on `boxLabel.base` or an equivalent library-level fix, updating the
     theme contract spec/README as needed).
- **Environment/prerequisite:** raising the graph backend named rate limits is needed for a
  parallel suite: the external `@decaf-ts/as-graph` applies its 60 req/min `resolve` limiter to
  every graph route (`BUG-22-12-2026-04`), producing 429s on `/graph/node-types` and
  `/graph/workflows/validate` with 4+ workers. The ticket adds a Playwright-only preload helper
  raising those named limits for the test-spawned backend and files the upstream bug. Offline
  fallback snapshot drift is filed as `BUG-22-12-2026-05` (not fixed here). `node-geometry`'s
  agent test stays a runtime skip until an engine serving `core.agent*` works in this lane.

## Suggested starting point

Read `workdocs/ai/tasks/TICKET-22-12-2026-01-restore-skipped-graph-playwright-specs/REPORT.md`,
`evidence/GRAPH-SKIP-INVENTORY.md` and `evidence/REPRO.md`, then follow `IMPLEMENTER-PROMPT.md`.
Work the slices in `REPORT.md` `## Decision`: lift the passing skips, retarget the test defects,
fix the five product defects by their component contract, add the Playwright backend rate-limit
workaround, commit per slice with `DECAF-26 ...` messages and body first line
`TICKET-22-12-2026-01 - ...`. Dev server 8110 is owner-run and up; reuse it, never restart it.
Never commit screenshots.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
