# Green tests — review round 2 of commit `63d1cf26`

Reviewer: clean context, 2027-01-02. Reviewed commit `63d1cf26`
(`DECAF-26 fix(tests): align graph, calendar, select and ui-skill suites`) against
`workdocs/ai/specs/green-tests/REPORT-2.md` (implementer round 2) and ticket
`workdocs/ai/artifacts/TICKET-01-01-2027-02-pre-existing-app-graph-spec-failures.md`.
Skills applied: `code-reviewer` (universal + typescript rules), `decaf-angular-testing`,
`decaf-angular-component`, `decaf-angular-styling`, `playwright-tests`.
Working tree left clean; no source file, commit or push touched. Only this file was written.

## Verdict

CHANGES REQUESTED — the commit introduces a Tailwind class-candidate leak from a Playwright
selector that emits invalid CSS into the committed `src/assets/core.css`, and the Sass build
of the app now fails. `npm run test:app`, `npm run test:fast` and `npm run playwright` all
abort at compile time (`✘ [ERROR] expected selector.`), so none of the reported unit or e2e
totals can be reproduced on this commit. Parent commit `0489f673` has neither the selector
nor the invalid rule.

## Findings

### High

- `tests/playwright/graph/canvas-run.spec.ts:610` — the selector literal
  `'[role="tabpanel"]:visible'` is scanned by Tailwind as a class candidate
  (`[role="tabpanel"]` variant + `visible`), and Tailwind emits the invalid rule
  `.\[role\=\"tabpanel\"\]\:visible:is(){visibility:visible}`. The rule is committed in
  `src/assets/core.css:2` (offset ~190987), which `src/assets/main.scss:13` `@use`s. Dart
  Sass fails the app build: `✘ [ERROR] expected selector.` at `src/assets/core.css 2:190947`
  (`src/assets/main.scss 13:1 root stylesheet`). It also surfaces as a
  `[css-syntax-error] Unexpected "="` warning for `src/tailwind.css:6833:42`. Confirmed
  absent in the parent commit (`git show 63d1cf26^:src/assets/core.css` has no `tabpanel`;
  `63d1cf26^:tests/playwright/graph/canvas-run.spec.ts` has no `:visible`). Fix: avoid the
  colon-form Playwright pseudo-class in the literal, e.g. `outputsDock.getByRole('tabpanel')`
  or `outputsDock.locator('[role="tabpanel"]').filter({ visible: true })`; then regenerate
  `src/assets/core.css` (the pre-commit hook does it) and confirm no `tabpanel` fragment
  remains in the generated CSS.

### Decision flagged for review — assessed OK

- `tests/playwright/features/select-popover.spec.ts` — dropping the radio-mark assertion and
  asserting no marks (`mark` 0 on every row) plus a distinct highlight surface on the checked
  row matches the owner rule of 2026-12-23 recorded in `decaf-angular-styling`
  (`.dcf-select-popover` shows plain rows; selected row is told apart by its highlight). Text
  contrast `>= 4.5` per row and in hover states is kept. Not a weakening.
- `src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.ts:1115`
  — `canvasFitPadding` top changed `24 -> [88, 24, 88, 24]`. One-line change, constant while
  the console opens/collapses; unit spec (`graph-renderer-side-panels.spec.ts:291-299`) and
  `graph-renderer/README.md` updated in the same change. Justified by the centered floating
  toolbar overlapping top-row action pins. No unit regression; browser proof blocked by the
  build failure above.
- `src/lib/components/button/button.component.html:12-15,54-57` — `aria-label` now falls back
  to the raw input when `translate` yields an empty string, for both `<button>` and `<a>`.
  `resolvedAriaLabel` is `ariaLabel() ?? ariaLabelAttribute()`, so an absent input stays
  `undefined` and the `label` branch/null still apply; an explicit empty string still renders
  `aria-label=""` exactly as before (no regression). Spec case covers both elements.
  `GraphTranslateService.key` (`graph-translate.service.ts:29`) now treats an empty or
  equal-to-key translation as missing; new spec covers absent service, loaded translation and
  empty translation.

### Low / nits (not blocking)

- `tests/playwright/graph/node-switch.spec.ts:17`, `node-until.spec.ts:17`,
  `node-while.spec.ts:17` — helper parameter typed inline as `import('@playwright/test').Page`
  after the top-level `type Page` import was dropped. Cosmetic; restore `type Page` in the
  import.
- `tests/playwright/graph/mobile-responsive.spec.ts:101-102,296` — touch minimum allows
  `0.01px` subpixel rounding (`TOUCH_MIN - 0.01`). Acceptable tolerance; keep the message
  explicit as it is now.

## Verified correct

- No test deleted, skipped or emptied: no new `.skip`/`.only`/`todo`; every removed `test(`/
  `it(` line is a Prettier reflow or a title update. Removed selectors are all replaced with
  current DOM contracts that exist in the templates: `[data-testid="graph-logs-widget"]`,
  `graph-logs-toggle/handle/dismiss/clear/filter-*`, `graph-logs-entry/count`, `graph-io-json`,
  `[role="tab"][data-mode]`, `[data-testid="graph-dock"]`, `[data-node-pin-toggle] button`
  (attribute on the `ngx-decaf-button` host), `ion-modal button` / `ion-modal h2`
  (kit button/modal), `svg.tabler-icon use`, `.graph-float-controls button`,
  `app-graph-canvas-rail button`, `.graph-renderer__palette-searchbar input`.
- Edge state assertions in `graph-run.spec.ts` and `canvas-run.spec.ts` now match the
  `--edge-stroke:var(--dcf-color-success|warning)` class contract instead of removed
  `graph-edge--*` classes; node success colour is derived from `--dcf-color-success` via a
  DOM probe instead of a hardcoded rgb.
- Rewritten specs kept their behavior intent line by line: `palette-search` still proves
  search filtering, single no-results row, clear restoring the full catalogue, initial focus
  and outside-click close (now two-step category -> node offcanvas); `dock-layout` keeps
  standalone dock count, >=70% canvas width, full-height dock, sorted control order (Save
  moved first in the page header, Output before Docs), narrow bottom sheet and the removed
  Publish/version-history guard; `mobile-responsive` keeps the viewport-contained palette
  check (new offcanvas) with horizontal-scroll guard and the touch-target sweeps;
  `graph-run-lifecycle.reported` keeps every STEP assertion (aria-label replaces title on
  the disabled Run control, invalid chip is now the `role="status"` chip);
  `graph-node-inspection` / `node-boundary-input` strengthened the read-only output boundary
  check from `not.toBeEditable()` (vacuous when no input exists) to `toHaveCount(0)` plus
  `'No value yet'`; `node-split-code` asserts the native disabled kit button ball with its
  `bg-primary-500` value-selected style and aria-label.
- `features/new-pages.browser.spec.ts:302-303` — restricting the `/graph` document-store
  mutation guard to `fetch`/`xhr` excludes the lazy chunk `GraphWorkflowLayoutLoader` script
  load only; API requests are still recorded.
- `routes.smoke.spec.ts:16` uses the current `[data-testid="graph-page"]` readiness selector.
- Product touch-target floors in `graph-node-template/theme.ts`, `graph-logs-widget`,
  `graph-node-view` and `graph-node-inspection` templates use the `--gx-touch-target` token
  or the node-template 44px utility; READMEs updated in the same change; `core.css` diff
  carries only the expected new utilities besides the broken `tabpanel` rule. The generated
  `core.css` is the only generated asset touched.
- `CalendarHandler.clearTitleInput` uses the optional field `setValue` when present and keeps
  the value-signal fallback; new spec proves the `setValue` path.
- `bin/build-ui-skill.spec.mjs` count updates (`19` entries, `155` components) match the
  current export surface and `test:ui-skill` passes (23/23); no assertion removed — the rest
  of the 467-line diff is Prettier formatting.

## Checks (this tree, commit `63d1cf26`, 2027-01-02)

| Command | Result |
| --- | --- |
| `npm run test:app` | FAILED at build — `✘ [ERROR] expected selector.` (`src/assets/core.css 2:190947`, `src/assets/main.scss 13:1`), exit 1 |
| `npm run test:fast` | FAILED at build — same `expected selector.` error, exit 1 |
| `npm run test:tools` | 7 files passed, 98 passed |
| `npm run test:ui-skill` | 1 file passed, 23 passed |
| `npm run test:patch-env` | 1 file passed, 6 passed |
| `npm run test:precommit-lib-css` | 1 file passed, 5 passed |
| `npm run playwright` | FAILED — webServer (`npm run start`) build failed with the same CSS error; `Timed out waiting 240000ms from config.webServer`, exit 1 |
| `rtk proxy npm run lint` | `All files pass linting.` |

Notes: no server was left running; Playwright's `npm run start` modified
`src/environments/environment.ts`, restored with `git checkout --`. No installs. Because the
app build fails, the implementer's reported totals for `test:app` (50 files / 333),
`test:fast` (403 / 7368) and `playwright` (361 passed / 1 skipped) are not reproducible on
this commit. `test:graph`, `test:components`, `test:services`, `coverage` and `docs` are not
in the requested list and were not run.

STATUS: DONE

## Round 3 — review of the High fix (commit `65877d28`)

Reviewer: clean context, 2027-01-02. Reviewed only the incremental diff
`63d1cf26..65877d28` (`DECAF-26 fix(css): keep Playwright tests out of Tailwind scan`).
Working tree left clean; `src/environments/environment.ts` restored after Playwright.

### Verdict

APPROVED — the High finding is fixed at the root (Tailwind scan boundary), the invalid rule
is gone from the committed CSS, no class the library or app needs was dropped, and every
requested suite passes on HEAD with the totals the implementer reported.

### Findings

None blocking.

### Verified correct

- `tests/playwright/graph/canvas-run.spec.ts:610` — `getByRole('tabpanel')` replaces the
  colon-form selector; `graph.i18n-screenshots.spec.ts:502` — `locator(...).filter({ visible:
  true })` replaces `:visible`; `node-switch/until/while.spec.ts` restore the top-level
  `type Page` import (review nit fixed).
- Scan boundary: `@source not "../../tests"` in `src/lib/tailwind.lib.css:35`, `@source not
  "../tests"` in `src/tailwind.css:14`, mirrored in `src/assets/tailwind.consumer.css:35`.
  Paths resolve to the repo-root `tests/` from each entry, matching the existing
  `bin/`/`workdocs/` exclusions. `bin/pre-commit-lib-css.mjs` adds `tests/` to
  `SCAN_EXCLUDED_PREFIXES` and its spec flips `tests/foo.stories.ts` to skipped.
- No needed class dropped: rule-level diff of `src/assets/core.css` between `63d1cf26` and
  `65877d28` shows exactly one removal (the invalid
  `.\[role\=\"tabpanel\"\]\:visible:is(){visibility:visible}` rule) and no other change;
  `src/assets/tailwind.consumer.css` only gains the `@source not` comment/rule. `tests/` holds
  Playwright specs and fixtures, no app/library templates; no `src/` file imports from it, and
  the explicit `src` globs (`./**/*.{html,ts}`, `../src/**/*.{html,ts}`) still cover every library
  and app template. Committed `core.css` has zero `tabpanel` and zero `:is(){` occurrences.
- Guard: `src/assets/core-css.spec.ts` rejects `:is(){` and leaked `\[role=` class candidates
  in the compiled asset.
- The flagged decisions, product changes and rewritten specs reviewed in round 1 are
  unchanged by this commit.

### Checks (HEAD `65877d28`, 2027-01-02)

| Command | Result |
| --- | --- |
| `npm run test:app` | 50 files passed, 333 passed |
| `npm run test:fast` | 403 files passed, 7369 passed \| 27 skipped \| 1 todo (7397) |
| `npm run test:tools` | 7 files passed, 98 passed |
| `npm run test:ui-skill` | 1 file passed, 23 passed |
| `npm run test:patch-env` | 1 file passed, 6 passed |
| `npm run test:precommit-lib-css` | 1 file passed, 5 passed |
| `npm run playwright` | 361 passed, 1 skipped (362) |
| `rtk proxy npm run lint` | `All files pass linting.` |

Notes: Playwright used the existing static Storybook build at `dist/storybook/for-angular`
and its own `npm run start` webServer; the server was stopped afterwards and
`src/environments/environment.ts` restored with `git checkout --`. No installs, commits or
pushes.

STATUS: DONE
