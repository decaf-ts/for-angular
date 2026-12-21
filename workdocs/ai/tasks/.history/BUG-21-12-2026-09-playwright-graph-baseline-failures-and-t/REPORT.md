# REPORT: BUG-21-12-2026-09 — Playwright graph baseline failures and tests tsconfig errors

**Base commit:** 080fcd3ce2437114fe4d31b99be78bbf228c0f8c

## Pickup

- **Inherited (proof on disk):** `evidence/REPRO.md` (reproduced 2/2: 4 failed, 1 passed, 16 skipped; 7 `TS4111` errors), `before-playwright-run1.log`, `before-playwright-run2.log`, `before-tsc.log`, `baseline-lint.log` (lint pass), `baseline-unit.log` (3 files, 51 tests pass), `before-graph.png`, `probe-themed-collapsed.png`, and the probe cross-checks recorded in `REPRO.md`.
- **Redone:** one focused probe (`evidence/planner-probe-sidebar.log`) to distinguish "sidebar starts expanded (product bug)" from "Playwright pointer at (0,0) hover-opens the collapsed rail"; it confirmed the latter. One probe (`evidence/planner-probe-angular-json-reload.log`) showed the owner dev server does not apply an `angular.json` styles change live (temporary edit reverted; `git diff` clean for `angular.json`).
- **Pending:** classification record (below), root-cause hypotheses and decision, dispatch prompts, `## Complexity`, `## Regression test`, planner report at `workdocs/ai/reports/planner-bug-2112-09.md`.

## Playbook: bug-fix

Classification: an open `BUG-*.md` is the source; this is a fix (no spec, no migration, no public-contract break). Five files are expected to change (one app stylesheet, one test helper, three e2e specs), which exceeds `small-fix`'s 4-file limit, so the playbook is `bug-fix`.

## Hypotheses

- **H1 — a11y `target-size` on `#node-inspection-tab-docs` / `#node-inspection-tab-output` (KEPT).** The demo app build styles omit the graph theme (`angular.json:173-183`), while both Storybook style entries include `src/diagrams/assets/theme/graph-theme.scss` (`angular.json:79-89`, `112-122`). The inspection tabs size themselves with `--gx-space-1/2` (`src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.component.scss:154-175`), defined in `src/diagrams/components/graph/tokens/graph-design.tokens.scss:41-50` and re-exported by `graph-theme.scss`. Evidence: served `styles.css` had no `--gx-space-2`; tabs measured 18px; injecting the compiled theme gave 35px tabs and axe `[]` (`REPRO.md` probe). Root cause is the missing global graph-theme load in the demo app, not the tab component.
- **H2 — add-node empty-canvas specs fail (KEPT; one mechanism).** `gotoGraph` (`tests/playwright/graph/helpers.ts:64-69`) leaves the Playwright pointer at the default (0,0), which sits on the desktop collapsed rail. `mouseenter` on the panel expands it after `IMENU_HOVER_OPEN_DELAY` 200ms (`src/lib/components/imenu/imenu.component.ts:208-225`, `src/lib/components/imenu/theme.ts:16-27`); the expanded unpinned pane is a fixed 290px overlay at z-index 1001 covering the left canvas (`src/assets/theme/overrides/ionic.scss:821-880`). `gotoGraph`'s 3000ms wait leaves it open; the `SplitTextCodeNode` `result` port at x≈179, y≈365 is covered by a sidebar leaf label, so pointerdown starts a sidebar drag and the canvas never receives the drop. Evidence: `planner-probe-sidebar.log` (t0 width 83px mid-expansion; t800 width 290px, `elementFromPoint` = sidebar label; after moving pointer away width 64px, `elementFromPoint` = `NG-DIAGRAM-PORT`); `before-graph.png` shows the expanded pane over the canvas. The hover-expansion itself is intentional and documented (`src/lib/components/imenu/README.md:85-91`); a product-behavior change would touch shared shell UX and break its contract.
- **H3 — lifecycle STEP 1 CORS console errors (KEPT as environment; out of this repository).** Port 3000 is held by container `ew-backend` (`docker ps`), not the as-graph backend; `curl -H 'Origin: http://localhost:8110' http://localhost:3000/graph/engines` returns `500 Origin http://localhost:8110 not allowed`. Playwright's `webServer` reuses whatever answers on `:3000` (`playwright.config.ts`, `reuseExistingServer`). The fix belongs to the backend/deployment, not this repository; no code change and no artifact in this repository, report only.
- **H4 — TS4111 errors in three Playwright specs (KEPT).** Root `tsconfig.json:10` sets `noPropertyAccessFromIndexSignature: true`; the specs access properties on `Record<string, unknown>` with dot notation. Seven errors in `before-tsc.log`: `graph-run-lifecycle.reported.spec.ts:167`, `graph-run.spec.ts:185-186`, `text-pipeline-backend.spec.ts:175,178,195,210`.

## Decision

One obvious shape per group; no fix-proposals subagent was needed (no competing valid designs at the chosen layer).

1. **H1 — load the graph theme from `src/app.scss` (watched app stylesheet), not `angular.json`.** Add `@use "./diagrams/assets/theme/graph-theme";` at the top of `src/app.scss` with a short comment. `src/app.scss` is the demo app's global stylesheet already in the app styles array (`angular.json:179`, watched by the dev server), so the fix is live for the owner's running server and applies to production builds; `angular.json` edits are not reloaded live by the running `ng run for-angular-app:serve` (probe log). This restores the pre-restructure behavior documented in `graph-theme.scss:22-24` / `graph-design.tokens.scss:34-36` (graph theme loaded globally by the demo app) without touching the library core `src/assets/theme/variables.scss` (kept shared and free of graph tokens). Storybook already loads `graph-theme.scss` explicitly; an extra identical `:root` declaration from `app.scss` is harmless because only `--gx-*`/`--ngd-*` are defined there and their `var()` aliases resolve at computed-value time.
   `DECISION FLAGGED FOR REVIEW: src/app.scss @use vs adding src/diagrams/assets/theme/graph-theme.scss to for-angular-app build styles in angular.json — angular.json mirrors the Storybook config and is the config-authoritative place, but the owner-run dev server never reloads angular.json (probe log), so Playwright could not verify it without a forbidden restart; app.scss is watched, applies to production builds, and only duplicates an identical :root block in Storybook.`
2. **H2 — fix `gotoGraph` in `tests/playwright/graph/helpers.ts`.** After navigation, move the pointer away from the collapsed rail (viewport centre) and, for desktop viewports (`>= 1200`), wait until `ion-menu.dcf-collapsed` is present before continuing; keep the existing mobile behaviour (<1200 is a drawer with no collapsed class). No product code change: the overlay hover-expansion is intentional and its unit contract lives in the imenu/menu specs.
3. **H4 — bracket access for index-signature properties** in the three spec files: `wire.runCreateBodies[0]?.['workflow']`, `recorder.runCreateBodies[0]?.['workflow']` (both lines in `graph-run.spec.ts`), and `['result']` / `['value']` on `outputs` in `text-pipeline-backend.spec.ts` (four lines). Targeted, minimal, preserves `noPropertyAccessFromIndexSignature`.
4. **H3 — no code change.** Environment/backend issue; reported to the owner in the planner report. The lifecycle spec remains the baseline failure under the wrong backend on `:3000`.
5. **Graph docs:** no graph component/workflow code changes, so `workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` (umbrella repo root, outside this repository) needs no edit.

## Files to change

- src/app.scss
- tests/playwright/graph/helpers.ts
- tests/playwright/graph/graph-run-lifecycle.reported.spec.ts
- tests/playwright/graph/graph-run.spec.ts
- tests/playwright/graph/text-pipeline-backend.spec.ts

## Throughput

Sequential, one implementer, one batch: the three groups are independent but small; one fix commit (or per-group commits) only on these paths. No parallel dispatch.

## Baseline gates (planner, base `080fcd3c`, owner dev server on :8110)

- `npx tsc --noEmit -p tests/playwright/tsconfig.json`: **fails** with 7 `TS4111` errors (`evidence/before-tsc.log`).
- `npm run playwright -- --reporter=list tests/playwright/graph/a11y.spec.ts tests/playwright/graph/add-node-empty-canvas.spec.ts tests/playwright/graph/graph-run-lifecycle.reported.spec.ts`: **4 failed, 1 passed, 16 skipped** (runs 1 and 2 identical; `evidence/before-playwright-run1.log`, `before-playwright-run2.log`). Failures: a11y target-size; two add-node palette specs; lifecycle STEP 1 CORS (environment).
- `rtk proxy npm run lint`: **pass**, "All files pass linting." (`evidence/baseline-lint.log`).
- `npm run test:fast -- --include='theme/**/*.spec.ts' --include='diagrams/components/graph/tokens/**/*.spec.ts'`: **pass**, 3 files / 51 tests (`evidence/baseline-unit.log`).
- Environment: `http://localhost:8110/` = 200 (owner-owned `npm start`; never start/restart/stop); `http://localhost:3000/graph/health/live` answers from `ew-backend` container (406), not the as-graph backend.

## Complexity

Score: 3 — five files, all config/test edits (one global stylesheet import, one e2e helper pointer fix, seven bracket accesses); no product logic, public contract, or one-way door; blast radius limited to graph e2e setup and the demo app's global stylesheet.

## Regression test

not needed: the existing Playwright specs (`a11y.spec.ts`, `add-node-empty-canvas.spec.ts`) and the `tests/playwright/tsconfig.json` typecheck already fail for the bug's reasons and are the proof; the fix adds no new product behaviour beyond what those existing tests guard.

## Tokens

- planner: not available

## Resolution

### What changed

1. **H1 — demo app loads the graph theme globally.** Added `@use "./diagrams/assets/theme/graph-theme";` at the top of `src/app.scss` with a comment explaining that host apps rendering the graph editor must load it globally. Layer: the demo app's watched global stylesheet (`angular.json:179`), so the owner's running dev server picks it up without an `angular.json` restart; `src/diagrams/assets/theme/graph-theme.scss` defines only `--gx-*`/`--ngd-*` in `:root`, so the duplicate declaration in Storybook is harmless. Restores `--gx-space-*` (`--gx-space-2: 8px`), giving the inspection dock tabs their 35px height (was 18px, failing axe `target-size`).
2. **H2 — `gotoGraph` keeps the Playwright pointer off the collapsed desktop rail.** After navigation waits, moves the pointer to the viewport centre and, on desktop viewports (`>= 1200`, the imenu breakpoint), waits for `ion-menu.dcf-collapsed` before the existing 3000ms settle. Mobile (`< 1200`) drawer behaviour untouched (no collapsed class exists there). No product code change; hover expansion stays intentional.
3. **H4 — `TS4111` bracket access** for the seven index-signature reads: `graph-run-lifecycle.reported.spec.ts:167` (`['workflow']`), `graph-run.spec.ts:185-186` (`['workflow']`), `text-pipeline-backend.spec.ts:175,178,195,210` (`['result']`/`['value']`). `noPropertyAccessFromIndexSignature` preserved.
4. **H3 — no code change** (environment: `:3000` is served by the `ew-backend` container, not the as-graph backend; lifecycle STEP 1 remains the baseline CORS failure).

### Proof before and after

Before (`evidence/before-tsc.log`):
```
tests/playwright/graph/graph-run-lifecycle.reported.spec.ts(167,48): error TS4111: Property 'workflow' comes from an index signature, so it must be accessed with ['workflow'].
tests/playwright/graph/graph-run.spec.ts(185,68): error TS4111: Property 'workflow' comes from an index signature, so it must be accessed with ['workflow'].
tests/playwright/graph/graph-run.spec.ts(186,55): error TS4111: Property 'workflow' comes from an index signature, so it must be accessed with ['workflow'].
tests/playwright/graph/text-pipeline-backend.spec.ts(175,56): error TS4111: Property 'result' comes from an index signature, so it must be accessed with ['result'].
tests/playwright/graph/text-pipeline-backend.spec.ts(178,58): error TS4111: Property 'value' comes from an index signature, so it must be accessed with ['value'].
tests/playwright/graph/text-pipeline-backend.spec.ts(195,33): error TS4111: Property 'result' comes from an index signature, so it must be accessed with ['result'].
tests/playwright/graph/text-pipeline-backend.spec.ts(210,79): error TS4111: Property 'value' comes from an index signature, so it must be accessed with ['value'].
```
After (`npx tsc --noEmit -p tests/playwright/tsconfig.json`, `evidence/after-tsc.log`): exit 0, empty output (1.3s).

Playwright targeted run before (`evidence/before-playwright-run1.log` / `run2.log`): 4 failed, 1 passed, 16 skipped.
After (`evidence/after-playwright.log`): 4 passed, 1 failed, 16 skipped. Failures: only `graph-run-lifecycle.reported.spec.ts:255` STEP 1, `Expected: "" / Received: "Access to fetch at 'http://localhost:3000/graph/health/live' ... blocked by CORS policy ..."` — the documented environment issue on `:3000`. `a11y.spec.ts:237` passes, both `add-node-empty-canvas.spec.ts` tests pass.

Served tokens (`evidence/after-styles-tokens.log`): `curl -s http://localhost:8110/styles.css | grep -c -- '--gx-space-2'` → `3`.

Gates:
- `npx tsc --noEmit -p tests/playwright/tsconfig.json`: pass, exit 0 (1.3s).
- `npm run playwright -- --reporter=list tests/playwright/graph/a11y.spec.ts tests/playwright/graph/add-node-empty-canvas.spec.ts tests/playwright/graph/graph-run-lifecycle.reported.spec.ts`: 4 passed, 1 failed (environment CORS), 16 skipped (9.5s).
- `rtk proxy npm run lint`: pass, "All files pass linting." (12.7s).
- `npm run test:fast -- --include='theme/**/*.spec.ts' --include='diagrams/components/graph/tokens/**/*.spec.ts'`: pass, 3 files / 51 tests (28.9s).

### Changed files

- `src/app.scss`
- `tests/playwright/graph/helpers.ts`
- `tests/playwright/graph/graph-run-lifecycle.reported.spec.ts`
- `tests/playwright/graph/graph-run.spec.ts`
- `tests/playwright/graph/text-pipeline-backend.spec.ts`

### Deviations and flagged decisions

- No deviation from the plan. Temporary probe spec `tests/playwright/graph/__probe-shots.spec.ts` was used for BEFORE/AFTER screenshots and removed before committing.
- Inherited planner decision (already flagged): `src/app.scss` `@use` vs `angular.json` styles entry.

### Reference Map

- Target: `src/app.scss:1` (demo app global stylesheet).
- Analog: `src/theme/variables.scss:1-2` (`@forward "../assets/theme/variables.scss"; @use "../diagrams/assets/theme/graph-theme";`) and `angular.json:84-86` (Storybook styles load `graph-theme.scss` after `variables.scss`).
- Kit primitives: none (stylesheet import only).
- Styles/tokens inherited: `src/diagrams/assets/theme/graph-theme.scss:22-24` host-app rule, `:root` `--gx-*`; `--gx-space-0..9` from `src/diagrams/components/graph/tokens/graph-design.tokens.scss:41-50`; dark palette triggers in `graph-theme.scss` header (`html.dcf-palette-dark` + `prefers-color-scheme: dark`).
- Repository rules applied: AGENTS.md style/read-only rules; `decaf-angular-styling` (tokens only, no hard-coded values); `accessibility-audit` (WCAG 2.2 target-size 24×24); `playwright-tests`.
- Gaps: none.

### Quality checklist

- Decoration: not checked (no visual design change; theme tokens only).
- States: not checked (no new states).
- Accessibility: target-size — verified by `a11y.spec.ts:237` axe pass (`after-playwright.log`); dark palette — verified by `after-dock-wide-dark.png` (dark background, tabs readable).

### Screenshots

- BEFORE: `evidence/before-dock-wide-light.png`, `evidence/before-dock-wide-dark.png`, `evidence/before-dock-narrow-light.png`
- AFTER: `evidence/after-dock-wide-light.png`, `evidence/after-dock-wide-dark.png`, `evidence/after-dock-narrow-light.png`
  (git-ignored, never committed; 1280×720 light/dark and 390×844 light; the 390px shot shows the graph page's responsive layout; inspection dock visible at wide.)

### Referenced symbols documented

- `gotoGraph` (`tests/playwright/graph/helpers.ts`): added TSDoc describing navigation, pointer reposition and desktop `dcf-collapsed` wait.

### Tokens

- implementer: not available
