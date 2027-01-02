# Green tests — implementer round 2 report

Ticket: `TICKET-01-01-2027-02` (pre-existing app and graph spec failures)
Branch: `DECAF-26_newForAngular`
Commit: `63d1cf26` — `DECAF-26 fix(tests): align graph, calendar, select and ui-skill suites` (Status: in review)

## Causes, grouped

### 1. Stale unit/spec contracts after the graph UI refactor

- `bin/build-ui-skill.spec.mjs` — stale counts. `entryFiles` now has 19 entries
  (`ascii`, `ascii-core`, `ascii-kit` added) and 155 extracted components/classes.
- `workdocs/ai/reports/component-readme-audit-2026-12-24.md` — 28 post-audit READMEs had no
  audit row (`test:ui-skill` requires every `src/**/README.md` row). Appended an audited
  section with all 28 rows (`ok`).
- `graph-sticky-note.stories.spec.ts` — stale Play source assertion `/add note/i`; the rail
  action is `Add sticky note`.
- `graph-renderer-side-panels.spec.ts` — fit padding expectation updated to the new top
  inset (`[88, 24, 88, 24]`).

### 2. Stale Playwright selectors/flows for the refactored graph chrome

All migrated to the current DOM contract, preserving each test's behavior intent:

- `tests/playwright/graph/helpers.ts` — `gotoGraph` waited `ion-menu.dcf-collapsed`; the graph
  route sets `showMenu: false`, so the shell now settles on
  `ion-split-pane.dcf-fixed, ion-split-pane.dcf-collapsed`. Node face icon selector is
  `svg.tabler-icon use`. Added shared helpers for the floating toolbar (Start/Cancel/Edit/
  Arrange/invalid chip), Save/Save options, palette offcanvas (`openPalette`,
  `choosePaletteNode`, `addPaletteNode`, `paletteSearchInput`), inspector dock (`dockPanel`,
  `openInspectorDock`), run logs widget, edge state classes and resolved
  `--dcf-color-success`; modal selectors use the kit native `button`/`h2`.
- Graph specs migrated to the new selectors/flows: `a11y`, `add-node-empty-canvas`,
  `base-node`, `canvas-run`, `console-dock-layout`, `dock-layout`, `graph-node-inspection`,
  `graph-run`, `graph-run-lifecycle.reported`, `graph.i18n-screenshots`, `mobile-responsive`,
  `node-boundary-input`, `node-foreach`, `node-geometry`, `node-split-code`, `node-switch`,
  `node-until`, `node-while`, `palette-search`.
- `canvas-run`: added `core-flow-log-Flow-Log` for the built-in Flow Log id; inline editor
  field locators use `app-graph-port-field` label text; output viewer assertions use
  `getByTestId('graph-io-json')` and `[role="tab"][data-mode]`.
- `graph-run`: edge state assertions compare the `--edge-stroke` variable class and use a
  probe of `--dcf-color-success` (`rgb(0, 191, 165)`) instead of the old hardcoded green;
  log filters descend to the native button for `aria-pressed`; output viewer uses the new
  testids/table role. R4-5 mock now supplies `withDocument: true` so a skipped run finishes
  with its document and does not leave the Cancel overlay blocking the pin click.
- `dock-layout`: control order follows Save moved to the page header and dock tabs
  Output-before-Docs; height assertion checks the console sits below the canvas and the
  column reaches the renderer bottom.
- `mobile-responsive`: palette is a viewport-contained right offcanvas; the test measures
  the dialog box inside the viewport (and no horizontal scroll). Touch-floor assertions
  allow 0.01px subpixel rounding noise (`41.99999` is a 42px box).
- `palette-search`: rewritten around the multi-step offcanvas palette (category then entry,
  searchbar, clear button, outside-click close).
- `graph-run-lifecycle.reported`: migrated Start/Cancel/Edit, log widget testids, IO viewer
  testids and invalid status chip.
- Features: `routes.smoke.spec.ts` uses `[data-testid="graph-page"]`;
  `new-pages.browser.spec.ts` ignores non-fetch/xhr resource entries so the lazy chunk name
  `GraphWorkflowLayoutLoader` is not treated as a workflow API request.
- `graph-storybook-play.spec.ts`: pin toggle is `[data-node-pin-toggle] button` (the
  `data-node-pin-toggle` attribute is on the kit host); unsupported story asserts the host
  is absent.
- `select-popover.spec.ts`: rewritten to the owner rule of 2026-12-23 — popover rows are
  plain text rows with no radio marks, and the checked row is distinguished by its
  highlighted surface. Assertions keep legible text/contrast and verify one highlighted
  row; the old radio-mark assertion was stale.

### 3. Real product defects found and fixed

- `CalendarHandler` — clearing the title used `titleInput.value.set('')`, but the engine
  binds fields to reactive form controls; added optional `setValue?(value)` to
  `ICalendarTitleInput` and `clearTitleInput()` uses it when present, falling back to the
  signal. Added spec case.
- Graph canvas fit padding (`graph-renderer.component.ts`) — top padding was 24px, so the
  centered Start/Cancel floating toolbar overlapped top-row node action pins. Changed to
  `[88, 24, 88, 24]`; updated unit spec and component README.
- Touch targets on narrow/touch viewports:
  - `graph-node-template` action buttons lost their 44px touch utility classes during the
    refactor; restored `max-sm:size-11 pointer-coarse:size-11` (README updated).
  - `graph-logs-widget` small text controls, `graph-node-view` `data-node-test-step` and
    `graph-node-inspection` debug footer buttons (kit `small` size = 34px on coarse),
    now carry `max-[640px]:min-h/min-w-(--gx-touch-target)` and `pointer-coarse:` floors so
    they stay >= 42px. Component READMEs updated.
- `DcfButtonComponent` — `aria-label` bindings piped raw/fallback text through
  `TranslatePipe`; while translations were loading, an empty translation rendered
  `aria-label=""` (unlabeled controls in Storybook and initially in the app). The template
  now falls back to the raw value when the translated value is empty; added spec.
- `GraphTranslateService.key()` — treated an empty translation as missing (`''` was
  returned instead of the fallback). Now empty or equal-to-key resolves to the supplied
  fallback; added `graph-translate.service.spec.ts`.
- Storybook Play stories:
  - `graph-sticky-note.stories.ts` — Play waited for the rail control to enter the
    accessibility tree before clicking (the canvas stays `invisible` until its reveal pass)
    and uses `/add sticky note/i`.
  - `graph-node-pin.stories.ts` — pin/unpin accessible names match `/^pin\b/i` and
    `/^unpin\b/i` (translated labels are `Pin node` / `Unpin node`).
  - `graph-node-run-from-node.stories.ts` — Test step matches both the inspector header
    icon and footer button; clicks the first.

## Decision flagged for review

- DECISION FLAGGED FOR REVIEW: `tests/playwright/features/select-popover.spec.ts` no longer
  asserts radio marks; it aligns with the owner rule of 2026-12-23 that `.dcf-select-popover`
  rows are plain text with the checked row highlighted. The test now asserts no marks, one
  highlighted row, and contrast >= 4.5 on every row.
- DECISION FLAGGED FOR REVIEW: product fit padding top changed from 24px to 88px so top-row
  nodes/actions clear the centered Start/Cancel toolbar; reflected in the unit spec and
  `graph-renderer` README.
- DECISION FLAGGED FOR REVIEW: `DcfButtonComponent` `aria-label` expression now falls back
  to the raw input when its translation is empty (prevents empty accessible names during
  translation loading), and `GraphTranslateService` falls back on empty translation.

## Checks (final tree, after formatting)

- `npm run test:app` -> 50 files passed, 333 passed.
- `npm run test:fast` -> 403 files passed, 7368 passed | 27 skipped | 1 todo (7396).
  (Three consecutive clean full runs before formatting, plus one final full run after.)
- `npm run test:tools` -> 7 files passed, 98 passed.
- `npm run test:ui-skill` -> 1 file passed, 23 passed.
- `npm run test:patch-env` -> 1 file passed, 6 passed.
- `npm run test:precommit-lib-css` -> 1 file passed, 5 passed.
- `npm run playwright` -> 361 passed, 1 skipped (362 total; Storybook static rebuilt with
  `npm run storybook:build` first).
- `rtk proxy npm run lint` -> `All files pass linting.`
- `npx tsc -p tsconfig.spec.json --noEmit` -> no errors.
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> no errors.
- `npm run docs` -> exit 0.
- `npx prettier --check` on changed files -> formatted after `--write`; lint rerun passed.
- Dev server started with `npm start` on port 8110 was stopped; `src/environments/environment.ts`
  was left unmodified/uncommitted.

Notes: graph component READMEs were updated in the same change; the umbrella technical
doc `workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` lives
outside this repository and was not edited per the task scope restriction.

STATUS: DONE

## Review round 2 — High finding fix (commit `65877d28`)

- High fixed: `tests/playwright/graph/canvas-run.spec.ts` now uses
  `outputsDock.getByRole('tabpanel')` instead of the colon-form Playwright selector
  `[role="tabpanel"]:visible`. Also removed the remaining colon pseudo from
  `tests/playwright/graph/graph.i18n-screenshots.spec.ts`
  (`locator('ion-spinner, ion-skeleton-text').filter({ visible: true })`).
- Root cause: Tailwind 4 automatic source detection scans the whole repository and
  `tests/` was not excluded, so Playwright selector literals were treated as class
  candidates and the invalid rule `.\[role=\"tabpanel\"\]\:visible:is(){...}` was written
  to `src/assets/core.css`. Fixed at the scan boundary:
  - `src/lib/tailwind.lib.css`: added `@source not "../../tests";` with rationale.
  - `src/tailwind.css`: added `@source not "../tests";` with rationale.
  - `bin/pre-commit-lib-css.mjs`: added `tests/` to the non-scanned prefixes so
    test-only commits no longer regenerate library CSS.
  - `bin/pre-commit-lib-css.spec.mjs`: updated the relevance expectations and
    skipping behavior for `tests/` paths.
  - `src/assets/core-css.spec.ts`: added a compile guard rejecting `:is(){` and leaked
    role-variant class candidates.
- Restored `type Page` imports in `node-switch.spec.ts`, `node-until.spec.ts` and
  `node-while.spec.ts` (review nit).
- Regenerated `src/assets/core.css` and `src/assets/tailwind.consumer.css` through
  `npm run build:lib-css` and the pre-commit hook; committed `src/assets/core.css` has
  zero `tabpanel` and zero `:is(){` occurrences.

### Final checks on committed tree `65877d28` (after commit and hook-generated CSS)

- `src/assets/core.css` committed content: `grep -c ':is(){'` = 0; `tabpanel` = 0.
- `npm run test:app` -> 50 files passed, 333 passed.
- `npm run test:fast` -> 403 files passed, 7369 passed | 27 skipped | 1 todo (7397).
- `npm run test:tools` -> 7 files passed, 98 passed.
- `npm run test:ui-skill` -> 1 file passed, 23 passed.
- `npm run test:patch-env` -> 1 file passed, 6 passed.
- `npm run test:precommit-lib-css` -> 1 file passed, 5 passed.
- `npm run storybook:build` -> completed successfully (fresh static build).
- `npm run playwright` -> 361 passed, 1 skipped (362 total).
- `rtk proxy npm run lint` -> `All files pass linting.`
- Working tree clean after restoring `src/environments/environment.ts` modified locally by
  Playwright's `npm run start`; no source file changed after the commit, so no rerun was
  needed. No push, tags, installs or attribution lines.

STATUS: DONE
