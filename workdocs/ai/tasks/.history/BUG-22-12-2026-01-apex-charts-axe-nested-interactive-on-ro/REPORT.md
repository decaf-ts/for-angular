# REPORT — BUG-22-12-2026-01 (Apex charts axe `nested-interactive` on the `role="img"` wrapper)

**Base commit:** 9f6956e34a9427e897b1cc11975df57d4bba93fc

Branch `DECAF-26_newForAngular`, worked in place. The working tree is dirty at planner time:
uncommitted `APEX_ACCESSIBILITY = { enabled: false }` edits from a stopped implementer in
`src/charts/components/apex/**` (this task reverts/supersedes them), plus other tickets' edits
in `src/calendar/**`, `tests/playwright/dashboard-builder.spec.ts` and
`tests/playwright/kanban/kanban.board.spec.ts` (leave untouched).

Route: bug. Classification order: no existing spec; no data migration / public-contract break;
not `tiny-fix` (more than 2 files) and not `small-fix` (more than 4 files, triggered by the
i18n catalogs and the wrapper specs); a fix → `BUG-22-12-2026-01-apex-charts-axe-nested-interactive-on-ro.md`
in `workdocs/ai/artifacts/` (written with the `handoff` generator in this run).

## Playbook: bug-fix

Source: `tests/playwright/features/new-pages.a11y.spec.ts:81` (charts page); prior failure
recorded in `workdocs/ai/tasks/TICKET-21-12-2026-07-delete-obsolete-skipped-playwright-specs/REVIEW-21-12-2026.md`
finding 1.

### Reproduction

`evidence/REPRO.md` (steps, correct/broken state, runs, cross-check, attempts). Summary:
`npm run playwright -- tests/playwright/features/new-pages.a11y.spec.ts -g "charts page" --reporter=list`
fails at HEAD source of `apex-options.ts` (the uncommitted workaround temporarily removed, then
restored byte-for-byte, sha256 `0c56cf42…d3381`) with axe `nested-interactive` (serious) on
`div[aria-label="Pie chart"]` and `div[aria-label="Radial chart"]` — the `#canvas` wrapper at
`src/charts/components/apex/apex-chart/apex-chart.component.html:17` (`role="img"`) containing
ApexCharts' focusable descendants. Logs/artifacts: `evidence/before-a11y-charts.log`,
`before-axe-charts.json`, `before-axe-charts.png`; with the stopped implementer's workaround
(Apex accessibility disabled) the same test passes: `evidence/baseline-a11y-charts.log`,
`baseline-a11y-charts-restored.log`.

## Hypotheses

- **H1 (kept) — ApexCharts' accessibility layer injects focusable descendants into our
  `role="img"` wrapper.** Apex 8.9.2 defaults `chart.accessibility.enabled=true`; the SVG gets
  `role="application"` + `tabindex` (`node_modules/apexcharts/src/modules/Core.js:146-158`) and
  legend items get `role="button"` + `tabindex="0"`
  (`node_modules/apexcharts/src/modules/legend/Legend.js:316-317`). `role="img"` forbids
  focusable descendants → axe `nested-interactive`. Evidence: the failing axe JSON node HTML
  (`before-axe-charts.json`) and the masking run passing with
  `APEX_ACCESSIBILITY = { enabled: false }` (`baseline-a11y-charts.log`). Kept.
- **H2 (dropped) — our template itself adds focusables inside the wrapper.** The template has
  only the empty `#canvas` div as the wrapper; the hidden data table and status span are siblings
  (`src/charts/components/apex/apex-chart/apex-chart.component.html:14-45`). The focusables come
  from Apex's renderer inside `#canvas`; the wrapper's own markup has none. Dropped.
- **H3 (dropped) — upgrading ApexCharts fixes it.** Prior comparison recorded in the planner task
  page: ApexCharts installed 8.9.2 already matches latest 8.10.1 for the accessibility layer;
  `Core.js`/`Legend.js` still set those attributes. No version upgrade is needed or proposed.
  Dropped.

## Decision

**P2 — at the boundary, with `role="figure"` on the `#canvas` wrapper.** Proposals (one
subagent, three lenses) are in `evidence/PROPOSALS.md`; judged on right boundary, blast radius,
testability and smallest diff.

- **Wrapper role:** `src/charts/components/apex/apex-chart/apex-chart.component.html:17` changes
  `role="img"` to `role="figure"` (owner allows `group` or `figure`; if the axe run proves
  `figure` incompatible with `aria-details`, use `role="group"` and record the switch). Keep
  `[attr.aria-label]="ariaLabel()"` and `[attr.aria-details]`.
- **Apex accessibility stays ON:** delete `APEX_ACCESSIBILITY` and the five
  `accessibility: APEX_ACCESSIBILITY` entries from `src/charts/components/apex/apex-options.ts`
  (the stopped implementer's uncommitted approach is reverted/superseded). Do not set
  `accessibility.enabled=false` anywhere; no axe rule/target exclusion in any test. The SVG
  keeps `role="application"` + tabindex and legend items keep `role="button"` + tabindex.
- **Typed localization seam at the options boundary:** add ONE optional typed accessibility
  localization input to the Apex options builders (`IApexAccessibilityLabels` or equivalent,
  declared in `apex-options.ts`, carrying the chart accessible description plus the Apex locale
  name and `a11y` strings: legend item template, visible, hidden, zoomedIn, zoomedOut,
  zoomReset, pannedLeft, pannedRight). All five family builders and `buildApexOptions` consume
  it; keep the parameter optional so existing direct callers (exported from
  `src/charts/public-api.ts`; e.g. `src/theme/entry-tokens.spec.ts`) stay source-compatible.
  In the builders configure `chart.accessibility.description` (translated SVG label/desc;
  Apex's default is hardcoded English in `Core.js:1311-1356`) and, when a non-empty locale is
  supplied, `chart.locales` + `chart.defaultLocale` matching the locale's `name` (Apex merges
  partial locale options over its bundled `en`, `Localization.js:33-47`, and only ships `en` by
  default, `Options.js:479-480`; partial `chart.accessibility` objects deep-merge with Apex
  defaults per `Config.js:152` + `Utils.extend`, so `enabled`/keyboard/announcements stay on).
- **Component is the single producer:** `src/charts/components/apex/apex-chart/apex-chart.component.ts`
  resolves the labels with `TranslateService.instant` (same call site as
  `component.chart.total` in `renderChart`): description from the existing `ariaLabel()`
  computed (title or translated `component.chart.aria_label` + `component.chart.type.<family>`);
  locale name from the active app language (`appLanguage()` / `TranslateService`), with the
  existing fallback to English when a language has no catalog entry. Re-render/update options
  when the active language changes after the first render (guard against loops; existing
  effects must stay behavior-identical). Keep Apex's keyboard navigation and legend focus on.
- **Translatable labels — catalogs:** add the new keys under `component.chart.a11y` in BOTH
  shipped library catalogs `src/lib/i18n/data/en.json` and `src/lib/i18n/data/pt.json` only
  (never `src/assets/i18n/*.json`, app-owned; `I18nLoader` uses the library catalog and merges
  app resources; `I18nParser` uses single-brace placeholders `{name}`, `{state}`, never
  `{{…}}`). Keys: `legend_item`, `visible`, `hidden`, `zoomed_in`, `zoomed_out`, `zoom_reset`,
  `panned_left`, `panned_right` (mapped to Apex's `legendItem`, `visible`, `hidden`, `zoomedIn`,
  `zoomedOut`, `zoomReset`, `pannedLeft`, `pannedRight`). Keep every existing `component.chart.*`
  key; Apex's bundled `en`/`pt` locale strings (`node_modules/apexcharts/src/locales/`) are the
  wording reference. `legendItem` keeps the `{name}`/`{state}` placeholders intact for Apex's
  replacement (`Legend.js:328-335`).
- **Rejected P1:** same files and blast radius, but ad-hoc per-builder parameters instead of one
  typed seam; P2 is unit-testable on all five builders and keeps the component the only
  translation consumer. **Rejected P3:** changes the stable ECharts `role="img"` contract with no
  reported defect, couples two deliberately independent rendering engines, and touches many
  unrelated specs/READMEs — out of proportion to this bug.

DECISION FLAGGED FOR REVIEW: P2 (typed localization input at the options boundary) vs P1 (ad-hoc
per-builder label parameters) — same files and blast radius; P2 chosen for one typed seam and
unit-testable coverage of every Apex-emitted label; P1 is the smaller surface if the owner
prefers no new builder type.

## Files to change

- src/charts/components/apex/apex-chart/apex-chart.component.html
- src/charts/components/apex/apex-chart/apex-chart.component.ts
- src/charts/components/apex/apex-options.ts
- src/lib/i18n/data/en.json
- src/lib/i18n/data/pt.json
- src/charts/components/apex/apex-chart/README.md
- src/charts/components/apex/apex-chart/apex-chart.component.spec.ts
- src/charts/components/apex/apex-options.spec.ts
- src/charts/components/apex/bar/apex-bar-chart.component.spec.ts
- src/charts/components/apex/line/apex-line-chart.component.spec.ts
- src/charts/components/apex/pie/apex-pie-chart.component.spec.ts
- src/charts/components/apex/radar/apex-radar-chart.component.spec.ts
- src/charts/components/apex/radial/apex-radial-chart.component.spec.ts
- tests/playwright/features/new-pages.a11y.spec.ts

The list guides, it does not restrict: any other changed path is recorded in `REPORT.md` as
`DECISION FLAGGED FOR REVIEW` with the path and why.

## Throughput / order

Sequential, one implementer, no parallel batches: the change crosses the chart component,
options builders and shared locale catalogs, and the wrapper specs share the role selector
update. Red-first order: (1) test commit updating/adding the contract tests, seen failing for
the intended reason (`test(charts): reproduce apex axe nested-interactive`); (2) fix commit with
the implementation, catalog keys, README and remaining spec updates
(`fix(charts): keep apex accessibility enabled under a figure wrapper`).

## Baseline gates (planner, at 9f6956e3 + dirty tree)

- Charts Vitest (`npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'`):
  10 files / 73 tests passed, exit 0 (`evidence/baseline-charts-vitest.log`). Consumer
  `src/theme/entry-tokens.spec.ts`: 24 tests passed, exit 0
  (`evidence/baseline-entry-tokens-vitest.log`).
- `npx tsc -p tsconfig.spec.json --noEmit`: exit 0 (`evidence/baseline-tsc-spec.log`).
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`: exit 0 (`evidence/baseline-tsc-lib.log`).
- `npx tsc --noEmit -p tests/playwright/tsconfig.json`: exit 0
  (`evidence/baseline-tsc-playwright.log`).
- `rtk proxy npm run lint`: exit 0, `All files pass linting.` (`evidence/baseline-lint.log`).
- Playwright charts a11y test in the current dirty tree: 1 passed, exit 0
  (`evidence/baseline-a11y-charts.log`) — masked by the stopped implementer's accessibility
  disable; at HEAD source of `apex-options.ts`: 1 failed with axe `nested-interactive` on
  `Pie chart` + `Radial chart`, exit 1 (`evidence/before-a11y-charts.log`).
- Dev server `http://localhost:8110/` answers 200 at planner time; owner-run — never start,
  restart or stop it, never `ng serve`. No full unit suite, build, Storybook or docs at
  baseline (scoped gates only per the task page).

## Complexity

6/10 — Apex chart template, component and pure option builders (public API extended only by
optional parameters), both shared library i18n catalogs (consumers outside the task), README
and seven specs plus the Playwright a11y gate; no data migration or one-way door, moderate
regression risk around keyboard navigation, legend focus, translation fallback and language
switching.

## Regression test

required: the charts Playwright a11y test (`tests/playwright/features/new-pages.a11y.spec.ts:81`,
updated to the figure/group role contract with the axe audit unchanged and no exclusions) plus
Vitest contract coverage: `apex-chart.component.spec.ts` (wrapper role `figure`/`group` with
translated accessible name, Apex accessibility stays enabled — SVG `role="application"` +
tabindex and legend `role="button"` + tabindex present, no focusable descendant under
`role="img"`, translated SVG/legend labels in `en` and `pt`, language switch updates labels);
`apex-options.spec.ts` (all five builders leave accessibility enabled and consume the
translation input; descriptions/locales reach the options); the five wrapper specs' role/label
assertions updated. Guards the axe nested-interactive defect and the translatable-labels
requirement.

## Tokens

- planner: not available (harness exposes none)

## Implementer completion report

### Reference Map

- **Target:** `src/charts/components/apex/apex-chart/apex-chart.component.html:14-20` (`#canvas` wrapper `role="figure"` at line 17, `[attr.aria-label]="ariaLabel()"` line 18, `[attr.aria-details]` line 19); `src/charts/components/apex/apex-chart/apex-chart.component.ts:369-427` (`accessibilityLabels()` and `renderChart()`); `src/charts/components/apex/apex-options.ts:80-143` (`IApexAccessibilityStrings`, `IApexAccessibilityLabels`, `apexChartLocalization`) and the five family builders at lines 225, 307, 384, 464, 530 plus `buildApexOptions` at 608; `src/lib/i18n/data/en.json:661` and `pt.json:661` (`component.chart.a11y`).
- **Analog:** `src/charts/components/echarts/chart/chart.component.html:14-25` (named canvas wrapper + hidden data table sibling) and `decaf-angular-component` accessibility contract table. ECharts' `role="img"` stays untouched (no reported defect, P3 rejected).
- **Kit primitives used:** `DcfTranslatePipe` (already in the template), `TranslateService.instant` (existing call site for `component.chart.total`), `DcfEmptyStateComponent` and the hidden data table unchanged. No new component, no new primitive.
- **Styles/tokens inherited:** none changed — ARIA role, accessible names and i18n keys only; `apexChartTheme` slots untouched.
- **Repository rules applied:** `AGENTS.md` + `workdocs/ai/project/instructions.md` (local `decaf-angular-component` theme/README/a11y contracts, `decaf-angular-testing` scoped gates, i18n keys only in `src/lib/i18n/data/{en,pt}.json`, single-brace placeholders); `decaf-angular-component`, `decaf-angular-testing`, `accessibility-audit`, `playwright-tests` skills loaded.
- **Gaps:** no in-repo analog chart wrapper hosting an interactive renderer; owner direction + `## Decision` are the binding shape. `src/charts/README.md:285-290` "The canvas is a named image" was left as is because that section describes the ECharts instance.

### What changed and why

- `apex-chart.component.html`: `#canvas` wrapper `role="img"` → `role="figure"` (keeps `aria-label`, `aria-details`, theme class). Removes the axe `nested-interactive` condition (a `figure` may contain interactive descendants).
- `apex-options.ts`: deleted the stopped implementer's `APEX_ACCESSIBILITY = { enabled: false }` and its five entries. Added `IApexAccessibilityStrings` + `IApexAccessibilityLabels` (description, optional Apex `localeName`, `a11y` strings) and `apexChartLocalization`, which sets `chart.accessibility.description` and, when `localeName` is non-empty, `chart.locales` + `chart.defaultLocale`. All five family builders and `buildApexOptions` accept the optional label input as their last parameter (existing callers stay source-compatible). Apex defaults keep `enabled`, announcements and keyboard navigation on.
- `apex-chart.component.ts`: `accessibilityLabels()` resolves the description from `ariaLabel()` and the `component.chart.a11y.*` strings through `TranslateService.instant` (English fallback via the translate service); `renderChart` passes the bundle to `buildApexOptions`. A new effect on `appLanguage()` re-renders after the first render; when the locale changed the chart instance is destroyed and recreated because ApexCharts loads the locale once on `render()` (`Globals.js:636`, `setCurrentLocaleValues` called from `render()`/`setLocale()`), so an `updateOptions` would leave stale legend labels. `ngOnDestroy` clears `renderedLocale`.
- `src/lib/i18n/data/en.json` + `pt.json`: added `component.chart.a11y` (`legend_item` keeping `{name}`/`{state}`, `visible`, `hidden`, `zoomed_in`, `zoomed_out`, `zoom_reset`, `panned_left`, `panned_right`); existing `component.chart.*` keys untouched.
- Tests (first commit): Playwright charts test uses `getByRole('figure', { name: /chart/i })` with the axe audit unchanged; five family wrapper specs select `[role="figure"]`; `apex-options.spec.ts` replaces the disable test with enabled-defaults + localization assertions; `apex-chart.component.spec.ts` replaces the disable test with the figure wrapper, enabled Apex accessibility (SVG `role="application"` + `tabindex="0"`, legend `role="button"` + `tabindex="0"`), no focusable descendant under any `role="img"`, translated SVG `desc`/label and legend labels in `en` and `pt` and the language switch (real catalogs with `I18nParser`).
- `README.md`: updated the options and accessible-data contracts; removed the disabled-layer paragraph; documented the accessibility contract tests.

### Red phase proof (before the fix)

Playwright (`evidence/after-red-a11y-charts.log`):

```text
    Error: expect(locator).toBeVisible() failed

    Locator: getByRole('figure', { name: /chart/i }).first()
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
```

Vitest (`evidence/after-red-charts-vitest.log`), the test commit references the new localization seam before it exists:

```text
Application bundle generation failed. [31.197 seconds]
✘ [ERROR] TS2724: '"./apex-options"' has no exported member named 'IApexAccessibilityLabels'. Did you mean 'APEX_ACCESSIBILITY'?
✘ [ERROR] TS2554: Expected 4-5 arguments, but got 6.
... (same TS2554 on every builder and buildApexOptions)
```

### REPRO output before and after (verbatim)

Before (from `evidence/before-a11y-charts.log`, HEAD source of `apex-options.ts`, planner capture):

```text
  ✘  1 [chromium] › tests/playwright/features/new-pages.a11y.spec.ts:81:1 › charts page: table headers, named inputs, and chart role (2.3s)

  1) [chromium] › tests/playwright/features/new-pages.a11y.spec.ts:81:1 › charts page: table headers, named inputs, and chart role

    Error: serious/critical axe violations on charts: [{"target":["div[aria-label=\"Pie chart\"]"],"summary":"Fix any of the following:\n  Element has focusable descendants. Move them outside of the element, or remove them."},{"target":["div[aria-label=\"Radial chart\"]"],"summary":"Fix any of the following:\n  Element has focusable descendants. Move them outside of the element, or remove them."}]

    - Array []
    + Array [
    +   "nested-interactive",
    + ]
  1 failed
  EXIT:1
```

After (`evidence/after-a11y-charts.log`):

```text
Running 1 test using 1 worker

  ✓  1 [chromium] › tests/playwright/features/new-pages.a11y.spec.ts:81:1 › charts page: table headers, named inputs, and chart role (2.3s)

  1 passed (5.7s)
```

Axe artifact `evidence/after-axe-charts.json`: `violations: 0`, `passes: 36`.

### Commits

- `0e6b4e20` — `DECAF-26 test(charts): reproduce apex axe nested-interactive` (8 test files only).
- `2ec6dfdb` — `DECAF-26 fix(charts): keep apex accessibility enabled under figure wrapper` (template, component, options, both catalogs, README; plus formatting-only adjustments of the new spec lines). No push.

### Gates (final head, one at a time, foreground)

| Gate | Result | Duration |
| --- | --- | --- |
| `npm run playwright -- tests/playwright/features/new-pages.a11y.spec.ts -g "charts page" --reporter=list` | exit 0, 1 passed, axe `violations: 0` / `passes: 36` (`evidence/after-a11y-charts.log`, `after-axe-charts.json`) | 7s |
| `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts' --include='**/theme/entry-tokens.spec.ts'` | exit 0, 11 files / 102 tests (`evidence/after-charts-vitest.log`, copy at `after-entry-tokens-vitest.log` — the combined scoped call includes `entry-tokens.spec.ts`) | 37s |
| `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 (`evidence/after-tsc-spec.log`) | 14s |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 (`evidence/after-tsc-lib.log`) | 5s |
| `npx tsc --noEmit -p tests/playwright/tsconfig.json` | exit 0 (`evidence/after-tsc-playwright.log`) | 1s |
| `rtk proxy npm run lint` | exit 0, `All files pass linting.` (`evidence/after-lint.log`) | 16s |

No full unit suite, full Playwright suite, build, Storybook or docs run (scoped gates only, owner task page).

### Deviations and flagged decisions

- DECISION FLAGGED FOR REVIEW: language switch rebuilds the ApexCharts instance (destroy + create) vs `updateOptions` in place — ApexCharts loads `w.globals.locale` once on `render()`, so `updateOptions` would keep the old locale's legend labels; the tests prove the `en` → `pt` labels update on the rendered DOM.
- DECISION FLAGGED FOR REVIEW: the localization input is appended as the last optional parameter of each builder (`buildApexPieOptions`/`buildApexRadialOptions` after `totalLabel`, `buildApexOptions` after `totalLabel`) vs inserting before `containerWidth` — appending keeps every existing direct caller source-compatible.
- No path outside the planner's "Files to change" list was modified. `src/charts/README.md` was left untouched (its named-image sentence is about the ECharts canvas).
- `src/lib/i18n/data/{en,pt}.json` are shared library catalogs: new `component.chart.a11y` namespace only; every existing `component.chart.*` key preserved.

### Documented symbols

- `IApexAccessibilityStrings`, `IApexAccessibilityLabels` (new public interfaces in `apex-options.ts`, JSDoc with `@interface`/`@memberOf`), `apexChartLocalization` (private helper, JSDoc).
- Updated `@param accessibility` JSDoc on `buildApexBarOptions`, `buildApexLineOptions`, `buildApexPieOptions`, `buildApexRadarOptions`, `buildApexRadialOptions`, `buildApexOptions`.
- `DcfApexChartComponent.accessibilityLabels()` and `renderChart()` JSDoc; `renderedLocale` field doc; README options and accessible-data contracts.

### Frontend report

- **Quality checklist:** decoration — not applicable (none added, verified); states/feedback — unchanged, verified by the existing scoped specs; accessibility — verified (Vitest contract tests for role/names/labels/keyboard attributes + Playwright Chromium axe audit with `violations: 0`, `passes: 36`; no rule/target exclusion, Apex accessibility enabled).
- **Visual verification:** not visually verified — no visual/CSS change is expected (ARIA role, accessible names and locale strings only); the Playwright test in real Chromium exercises `/features/charts` on the owner dev server `http://localhost:8110/` and the axe JSON/screenshot are written by the audit. No screenshot committed.
- **Kit findings:** none.
- **Flagged decisions:** the two items above.

### Tokens

- implementer: not available (harness exposes none)

STATUS: DONE
