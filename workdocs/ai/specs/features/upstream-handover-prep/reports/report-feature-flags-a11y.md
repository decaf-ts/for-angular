# Feature Flags WCAG 2.2 AA Accessibility Audit & Remediation Report

Routes audited on `http://localhost:4200` (existing dev server reused) in **dark** (`.dcf-palette-dark` via `ngx-decaf-theme-toggle-button`) and **light** palettes, plus 320px viewport reflow and keyboard `:focus-visible` checks. All contrast ratios were measured on 1x1 canvas-composited sRGB pixels over the full ancestor background chain (including `ion-content` shadow `.inner-scroll`) to handle `oklch()`/`oklab()` computed values accurately (L-267).

## Issues Found

| # | Route | Theme | Element | Measured Ratio / Rule | WCAG 2.2 Criterion | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `/features/feature-flags` | Dark | 13 gated-field boxes (`ff-class-host > div`, `ff-field-*`, `ff-baseline-*`, `ff-operation-*`, `ff-stack-*`, `ff-compose-*`) | `1.05:1` (`#ffffff` on `#f9fafb`, required >= `4.5:1`) — non-standard `dark:bg-white/[0.04]` absent from `HEAD:src/assets/core.css`, overridden by later `.bg-gray-50` in `core.css` | 1.4.3 Contrast (Minimum) (AA) | Fixed (`14.67:1`) |
| 2 | `/features/feature-flags` | Light | 10 `ngx-decaf-badge[color="success"]` (`ff-value-*` "on", `ff-class-render`) | `3.31:1` (`#009984` on `#edf9f6`, required >= `4.5:1`) — default `fill="light"` in `DcfBadgeComponent` | 1.4.3 Contrast (Minimum) (AA) | Fixed (`6.54:1` light / `4.63:1` dark) |
| 3 | `/features/feature-flags` | Light | 2 `ngx-decaf-badge[color="warning"]` (`ff-baseline-skipped`, `ff-operation-skipped`) | `2.86:1` (`#ce8318` on `#fff6ed`, required >= `4.5:1`) — default `fill="light"` in `DcfBadgeComponent` | 1.4.3 Contrast (Minimum) (AA) | Fixed (`5.78:1` light / `5.41:1` dark) |
| 4 | `/features/feature-flags` | Dark & Light | `ngx-decaf-badge[data-testid="ff-class-render"]` when denied | Invalid `BadgeColor` `'danger'` resolved to `undefined` in `badgeTheme.color` (unstyled class `"undefined"`) | 1.4.3 Contrast (Minimum) (AA) | Fixed (`color="error"`, `fill="outline"`: `5.58:1` light / `6.81:1` dark) |
| 5 | `/features/feature-flags` | Dark & Light | `<main data-testid="ff-root">` inside `<ion-content role="main">` | Axe violations: `landmark-main-is-top-level`, `landmark-no-duplicate-main`, `landmark-unique` | 1.3.1 Info and Relationships (A) | Fixed (0 axe violations) |
| 6 | `/features/feature-flags` | Dark & Light | `<table data-testid="ff-eval-details">` + scroll wrapper | Missing `scope="col"` on 4 header `<th>`, no row headers (`scope="row"`), no table accessible name (`aria-labelledby`), scroll container not keyboard-focusable | 1.3.1 Info and Relationships (A), 2.1.1 Keyboard (A) | Fixed |
| 7 | `/features/feature-flags` | Dark & Light | Dynamic status/result outputs (`ff-class-render`, skipped badges, form state & submit payload) | 0 live regions (`aria-live` / `role="status"`) | 4.1.3 Status Messages (AA) | Fixed (5 `aria-live="polite"` regions) |
| 8 | `/features/feature-flags` | Dark & Light | Loading card text `<span>` beside `ngx-decaf-spinner` | Duplicate screen-reader announcement (`DcfSpinnerComponent` already renders `role="status"` + `sr-only` label) | 4.1.2 Name, Role, Value (A) | Fixed (`aria-hidden="true"` on visual duplicate) |
| 9 | `/features/feature-flags` | Dark & Light | `ff-section-form`, `ff-section-evaluation`, `ff-section-backend` (`className="md:col-span-2"`) + `ff-form-values` `<code>` | `md:col-span-2` applied to inner card div instead of grid item host, cramping the evaluation table; long JSON `<code>` lacked `max-w-full break-all` | 1.4.10 Reflow (AA) | Fixed |
| 10 | `/models/feature-flags-model` | Dark & Light | `FeatureFlagsControlsModel` layout rows | Checkboxes and `reset` omitted row numbers in `@uilayoutprop`, defaulting to row 1 and pushing `panelHint` (row 2) below the controls and Reset button | 1.3.2 Meaningful Sequence (A), 2.4.3 Focus Order (A) | Fixed |
| 11 | `/models/feature-flags-model` | Dark | `Reset defaults` outline button (`fill: 'outline'`, default `color: 'primary'`) | Border contrast `2.13:1` (`#5b2ecc` on `#171f2e`, required >= `3.0:1`) | 1.4.11 Non-text Contrast (AA) | Fixed (`color: 'medium'`: `3.41:1` border, `6.35:1` text dark; `4.84:1` both light) |
| 12 | `/models/feature-flags-model` | Dark & Light | 8 dynamic result badges (`dcf-ff-badge-*`) | 0 live regions; clipped horizontally at 320px (`dcf-ff-badge-eval` `scrollW: 246 > clientW: 214`) due to `inline-flex` pill (`shape="circled"`) without wrapping | 4.1.3 Status Messages (AA), 1.4.10 Reflow (AA) | Fixed (`ariaLive: 'polite'`, `shape: 'rounded'`, block wrapping: `0px` badge clipping at 320px) |
| 13 | `/models/feature-flags-model` | Dark & Light | Header provider badges (`providerActive`, `providerDefault`) | Badges rendered without visible labels identifying active vs default provider | 1.3.1 Info and Relationships (A) | Fixed (added translated `featureFlags.provider_active` / `featureFlags.provider_default` labels) |
| 14 | `/models/feature-flags-model` | Dark | `ngx-decaf-card-description` muted demo copy | `6.35:1` (`#99a1af` `dark:text-gray-400` on `#171f2e`) — passed AA, aligned to repo rule L-291 (`dark:text-gray-100!`) | L-291 (repo dark-mode muted text) | Aligned (`15.00:1`) |
| 15 | `/models/feature-flags-model` | Dark & Light | `<main data-testid="decaf-page">` inside `<ion-content role="main">` | Axe violations: `landmark-main-is-top-level`, `landmark-no-duplicate-main`, `landmark-unique` | 1.3.1 Info and Relationships (A) | Library issue (reported below; `src/lib/**` forbidden) |
| 16 | Both routes | Dark & Light | `ngx-decaf-checkbox[switcher="true"]` switch tracks & semantics | Unchecked track `1.34:1` dark / `1.24:1` light; checked track `2.13:1` dark; knob vs unchecked track `1.24:1` light; track compresses to 26–37px at 320px (missing `shrink-0`); missing `role="switch"` | 1.4.11 Non-text Contrast (AA), 1.4.10 Reflow (AA), 4.1.2 Name, Role, Value (A) | Library issue (reported below; `src/lib/**` forbidden) |

## Changes Made

- `src/app/pages/feature-flags/feature-flags.page.html:2-5,541` — Replaced nested `<main data-testid="ff-root">` with `<div data-testid="ff-root">` inside `<ion-content role="main">`.
- `src/app/pages/feature-flags/feature-flags.page.html:57-62` — Added `aria-hidden="true"` to visual duplicate loading text beside `ngx-decaf-spinner`.
- `src/app/pages/feature-flags/feature-flags.page.html:92-100,156-167,225-233,257-266` — Set `fill="outline"` on `success`/`warning`/`error`/`light` status badges; fixed invalid `'danger'` badge color to `'error'` on `ff-class-render`; added `ariaLive="polite"` on `ff-class-render`.
- `src/app/pages/feature-flags/feature-flags.page.html:176,200,240,271,295,319` — Replaced `dark:bg-white/[0.04]` with canonical `dark:bg-gray-800` (present in `HEAD:src/assets/core.css`).
- `src/app/pages/feature-flags/feature-flags.page.html:220-235,253-267,343-378,391-413` — Added persistent `aria-live="polite"` regions for skipped-hidden badges, form live state, and submitted payload; added `max-w-full break-all` on `ff-form-values` and `tabindex="0"` + `focus-visible` outline on scrollable `<pre data-testid="ff-form-payload">`.
- `src/app/pages/feature-flags/feature-flags.page.html:331,418-489,523` — Moved `md:col-span-2` to `<ngx-decaf-card class="block md:col-span-2">`; added `id="ff-eval-heading"`, `aria-labelledby="ff-eval-heading"`, keyboard-focusable scroll region (`role="region" tabindex="0"` + `focus-visible` outline), `scope="col"` on all 4 `<thead> <th>`, and `scope="row"` on `<tbody> <th>`.
- `src/app/models/FeatureFlagsPageModel.ts:15-18,32-75` — Added `RESULT_BADGE_CLASSES`, `MUTED_DESCRIPTION_CLASS` (`dark:text-gray-100!`, L-291), and translated `providerActiveLabel` / `providerDefaultLabel` labels on rows 3 and 4.
- `src/app/models/FeatureFlagsPageModel.ts:113-183` — Added explicit `@uilayoutprop('auto', 3)` on all 12 toggles and `@uilayoutprop('full', 4)` on `reset` so `panelHint` (row 2) stays above the controls; set `color: 'medium'` on the `reset` outline button.
- `src/app/models/FeatureFlagsPageModel.ts:209-449` — Configured all 8 dynamic result badges with `shape: 'rounded'`, `ariaLive: 'polite'`, and wrapping classes (`RESULT_BADGE_CLASSES`) so 320px reflow has 0 badge clipping.
- `src/app/pages/feature-flags/feature-flags.page.spec.ts:380-430` — Added `accessibility contract` spec suite (no nested `<main>`, heading order, `dark:bg-gray-800`, `outline` badge classes including denied `'error'`, `aria-live="polite"`, table `aria-labelledby` and `scope="col"`/`scope="row"`).
- `src/app/handlers/FeatureFlagsHandler.spec.ts:129-156` — Added metadata contract test verifying `FeatureFlagsControlsModel` row order (1/2/3/4), `reset` `color: 'medium'`, and `ariaLive: 'polite'` + `shape: 'rounded'` across all 8 dynamic badges in `FeatureFlagsPageModel`.

## Before / After Contrast Ratios (Canvas-Composited)

| Element / State | Theme | Before | After | Threshold |
| --- | --- | --- | --- | --- |
| 13 gated-field boxes (`feature-flags.page.html`) | Dark | `1.05:1` (`#ffffff` / `#f9fafb`) | `14.67:1` (`#ffffff` / `#1e2939`) | >= `4.5:1` |
| 13 gated-field boxes (`feature-flags.page.html`) | Light | `17.07:1` (`#101828` / `#f9fafb`) | `17.07:1` (`#101828` / `#f9fafb`) | >= `4.5:1` |
| `ngx-decaf-badge` `success` (`ff-value-*` on, `ff-class-render`) | Light | `3.31:1` (`#009984` / `#edf9f6`) | `6.54:1` (`#006a5a` / `#ffffff`) | >= `4.5:1` |
| `ngx-decaf-badge` `success` (`ff-value-*` on, `ff-class-render`) | Dark | `5.52:1` (`#00bfa5` / `#133640`) | `4.63:1` (`#009984` / `#171f2e`) | >= `4.5:1` |
| `ngx-decaf-badge` `warning` (`ff-baseline-skipped`, `ff-operation-skipped`) | Light | `2.86:1` (`#ce8318` / `#fff6ed`) | `5.78:1` (`#8f5a0d` / `#ffffff`) | >= `4.5:1` |
| `ngx-decaf-badge` `warning` (`ff-baseline-skipped`, `ff-operation-skipped`) | Dark | `5.23:1` (`#ff8904` / `#3a332c`) | `5.41:1` (`#ce8318` / `#171f2e`) | >= `4.5:1` |
| `ngx-decaf-badge` `ff-value-*` off (`color="light"`) | Light / Dark | `9.36:1` / `9.71:1` | `10.30:1` / `11.21:1` | >= `4.5:1` |
| `ngx-decaf-badge` `ff-class-render` denied (`'danger'` -> `'error'`, `outline`) | Light / Dark | Invalid (`undefined`) | `5.58:1` / `6.81:1` | >= `4.5:1` |
| `Reset defaults` button border (`FeatureFlagsPageModel`) | Dark | `2.13:1` (`#5b2ecc` / `#171f2e`) | `3.41:1` (`#6a7282` / `#171f2e`) | >= `3.0:1` |
| `Reset defaults` button text / border (`FeatureFlagsPageModel`) | Light | `7.76:1` / `7.76:1` | `4.84:1` / `4.84:1` | >= `4.5:1` / `3.0:1` |
| `Reset defaults` button text (`FeatureFlagsPageModel`) | Dark | `6.76:1` (`#a49deb` / `#171f2e`) | `6.35:1` (`#99a1af` / `#171f2e`) | >= `4.5:1` |
| `ngx-decaf-card-description` (`FeatureFlagsPageModel`, L-291) | Dark | `6.35:1` (`#99a1af` / `#171f2e`) | `15.00:1` (`#f3f4f6` / `#171f2e`) | >= `4.5:1` |
| Lowest text ratio across entire route | `/features` Dark / Light | `1.05:1` / `2.86:1` | `4.63:1` / `4.84:1` | >= `4.5:1` |
| Lowest text ratio across entire route | `/models` Dark / Light | `6.29:1` / `4.84:1` | `6.29:1` / `4.84:1` | >= `4.5:1` |

## Screenshots (8 PNGs)

- `/tmp/claude-1000/s/104483227981/scratchpad/ff-a11y/before-features-dark.png`
- `/tmp/claude-1000/s/104483227981/scratchpad/ff-a11y/before-features-light.png`
- `/tmp/claude-1000/s/104483227981/scratchpad/ff-a11y/before-model-dark.png`
- `/tmp/claude-1000/s/104483227981/scratchpad/ff-a11y/before-model-light.png`
- `/tmp/claude-1000/s/104483227981/scratchpad/ff-a11y/after-features-dark.png`
- `/tmp/claude-1000/s/104483227981/scratchpad/ff-a11y/after-features-light.png`
- `/tmp/claude-1000/s/104483227981/scratchpad/ff-a11y/after-model-dark.png`
- `/tmp/claude-1000/s/104483227981/scratchpad/ff-a11y/after-model-light.png`

## Verification Results

- **Unit tests:** `npx ng test app --no-watch --include='src/app/pages/feature-flags/**/*.spec.ts' --include='src/app/handlers/FeatureFlagsHandler.spec.ts'` — **PASS** (`2 passed`, `30 passed`, 0 failed).
- **Prettier:** `npx prettier --check src/app/pages/feature-flags/feature-flags.page.html src/app/pages/feature-flags/feature-flags.page.spec.ts src/app/models/FeatureFlagsPageModel.ts src/app/handlers/FeatureFlagsHandler.spec.ts` — **PASS** ("All matched files use Prettier code style!").
- **Playwright + axe-core (post-fix):**
  - `/features/feature-flags` dark & light: **0 console errors**, **0 axe violations**, **0 canvas text contrast failures**, **5 live regions**, **0 duplicate IDs / dangling `for`**, **0 small targets (<24px)**, **0 unlabeled controls**, **0 horizontal overflow at 320px** (`320/320`), verified keyboard `:focus-visible` outlines (`2px solid` on switch tracks at `11.21:1` dark / `10.30:1` light; `2px` offset ring on buttons at `14.37:1` dark / `7.76:1` light).
  - `/models/feature-flags-model` dark & light: **0 console errors**, **0 canvas text contrast failures**, **8 live regions**, **0 duplicate IDs / dangling `for`**, **0 small targets (<24px)**, **0 unlabeled controls**, **0 badge clipping at 320px**, **3 remaining axe landmark violations** caused solely by `DcfPageComponent` (`src/lib/components/page/page.component.html:1-2`).

## Library & Build Issues Found (Not Modified — Out of Scope)

- `src/lib/components/badge/theme.ts:102,104,111-115` — `DcfBadgeComponent` `light.success` (`3.31:1` light), `light.warning` (`2.86:1` light), `solid.success` (`2.33:1`), `solid.error` (`3.81:1`), `solid.warning` (`1.98:1`), and `solid.light` (`2.60:1` light) fail WCAG 1.4.3 (`4.5:1`).
- `src/lib/components/button/theme.ts:134,136,193,215` — `DcfButtonComponent` `primary.outline` (`border-primary-500`, `2.13:1` in dark), `default.outline`/`light.outline` (`dark:border-gray-700`, `1.60:1` in dark), and `primary.solid` fill boundary (`2.13:1` vs `#171f2e` dark card) fail WCAG 1.4.11 (`3.0:1`).
- `src/lib/components/form-elements/checkbox/theme.ts:122,127-140` — `DcfCheckboxComponent` switch track lacks `shrink-0` (clips knob at 320px down to 26–37px wide), unchecked track contrast is `1.34:1` dark / `1.24:1` light (`knob` vs unchecked track `1.24:1` light), and checked blue track is `2.13:1` vs dark card (WCAG 1.4.10 & 1.4.11).
- `src/lib/components/form-elements/checkbox/checkbox.component.html:32-46,77-90` — Switcher `<input type="checkbox">` omits `role="switch"` (WCAG 4.1.2).
- `src/lib/components/page/page.component.html:1-2` — `DcfPageComponent` nests `<main data-testid="decaf-page">` inside `<ion-content>` (which Ionic 9 gives `role="main"`), causing `landmark-main-is-top-level`, `landmark-no-duplicate-main`, and `landmark-unique` on every model route.
- `angular.json:168-169` & `src/assets/main.scss:13` — `src/tailwind.css` loads before `src/assets/main.scss` (which `@use`s prebuilt `src/assets/core.css`). Any Tailwind `dark:*` utility absent from `core.css` (`:where(.dcf-palette-dark, ...)` has zero extra specificity) is silently overridden by any base utility (like `.bg-gray-50`) present in `core.css` — the exact root cause of the `1.05:1` white-on-white dark-mode regression on `/features/feature-flags`.
- `src/lib/components/badge/badge.component.ts:80` — `DcfBadgeComponent` has no `translatable` input (unlike `DcfCardTitleComponent`/`DcfCardDescriptionComponent`), preventing model-route badges from passing i18n keys declaratively.
- Runtime observation (out of a11y scope): on `/features/feature-flags` in the live browser bundle, toggling `demo.class` / `demo.field` updates `FeatureFlagDemoService` (`ff-eval-demo.class` turns `false`) while `NgxRenderingEngine.instance().getDecorators(...)` still evaluates `renderSatisfied: true` (likely split runtime singleton in dev bundle; unit tests pass).

## Missing Translations (`src/assets/i18n/**` Forbidden to Edit)

- `featureFlags.form.not_submitted` **already exists** in `en.json:929` and `pt.json:929`, but `src/app/models/FeatureFlagsPageModel.ts:386` and `src/app/handlers/FeatureFlagsHandler.ts:223` hardcode `'Not submitted yet.'` (pinned by `FeatureFlagsHandler.spec.ts:119`; `DcfBadgeComponent` also lacks `translatable`).
- Hardcoded English readout strings in `src/app/handlers/FeatureFlagsHandler.ts:81,85,176,181,199,204,210,218,222,233` have no i18n keys in `en.json`/`pt.json`: `allowed`, `denied`, `none`, `(hidden)`, `fields`, `baseline`, `op`, `skipped`, `controls`, `valid`, `value`, `payload`, `enabled`, `unknown`, `notReady`.

## Decisions Flagged for Review

- `DECISION FLAGGED FOR REVIEW: Use fill="outline" on success/warning/error badges in feature-flags.page.html vs keeping default fill="light" — src/lib/** is forbidden, and DcfBadgeComponent's outline variants already pass WCAG 1.4.3 in both themes (6.54:1/4.63:1 success, 5.78:1/5.41:1 warning, 5.58:1/6.81:1 error) whereas light.success (3.31:1) and light.warning (2.86:1) fail in light mode.`
- `DECISION FLAGGED FOR REVIEW: Replace <main> with <div> inside <ion-content> in feature-flags.page.html vs keeping <main> like sibling pages (cron-selector, charts) — Ionic 9 sets role="main" on ion-content itself, so <main> inside it triggers 3 axe landmark violations; replacing it brings /features/feature-flags to 0 axe violations while DcfPageComponent (page.component.html:1-2) is reported for a library-level fix.`
- `DECISION FLAGGED FOR REVIEW: Use color="medium" on the outline Reset defaults button in FeatureFlagsPageModel.ts vs color="dark" — color="medium" keeps secondary-button visual restraint while passing both WCAG 1.4.11 border contrast (3.41:1 dark / 4.84:1 light) and 1.4.3 text contrast (6.35:1 dark / 4.84:1 light), whereas default primary.outline failed dark border contrast at 2.13:1.`
- `DECISION FLAGGED FOR REVIEW: Apply dark:text-gray-100! on ngx-decaf-card-description in FeatureFlagsPageModel.ts vs keeping default dark:text-gray-400 — aligns /models/feature-flags-model with L-291 (15.00:1 vs 6.35:1 in dark) and visually matches /features/feature-flags; trailing ! is needed because compiled .dark:text-gray-400 sorts after .dark:text-gray-100.`
