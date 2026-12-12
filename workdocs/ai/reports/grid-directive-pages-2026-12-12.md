# Grid directive on two demo pages — 2026-12-12

Owner request: use `DcfGridDirective` (`src/lib/directives/grid/`) on demo pages — one page with the
static `.dcf-grid` class, another with the `dcf-grid` attribute — to verify the row classes work.

## Pages changed

| Page | Selector form | What changed |
| --- | --- | --- |
| `src/app/pages/feature-flags/feature-flags.page.html` (+ `.ts`) | `.dcf-grid` static class | Toggle grid `mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3` → `dcf-grid dcf-grid-small mt-3 dcf-child-width-1-1 dcf-child-width-1-2@s dcf-child-width-1-3@l`. Section grid `mt-4 grid grid-cols-1 gap-4 md:grid-cols-2` → `dcf-grid dcf-grid-medium mt-4 dcf-child-width-1-1 dcf-child-width-1-2@m`. `DcfGridDirective` added to `imports`. |
| `src/app/pages/form-elements/form-elements.page.html` (+ `.ts`) | `dcf-grid` attribute | The three form sections (title + renderer) were wrapped in `<section class="min-w-0">` inside `<div dcf-grid class="dcf-flex dcf-flex-wrap dcf-grid-medium dcf-child-width-1-1 dcf-child-width-1-2@l">`, so sections sit side by side from 992 px. `DcfGridDirective` added to `imports`. |

`DcfGridDirective` itself was **not** changed: it worked in both selector forms without a fix, so no
root-cause fix or new spec was needed.

## What was observed

Measured in the running app (`npm start`, port 8110 reused) through the Playwright MCP tools; classes
read from the live DOM and compared with the rendered row tops.

| Page | Viewport | Rows found | `dcf-first-column` | `dcf-grid-margin` | Visual match |
| --- | --- | --- | --- | --- | --- |
| form-elements | 1280 | 2 (tops 160 / 2003) | child 0, child 2 | child 2 | yes — 2 sections top row, 1 below |
| form-elements | 390 | 3 | every child | children 1, 2 | yes — one section per row |
| feature-flags (toggle grid) | 1280 | 4 × 3 columns | 0, 3, 6, 9 | 3–11 | yes |
| feature-flags (toggle grid) | 390 | 12 × 1 column | every child | 11 children | yes |
| feature-flags (section grid) | 1280 | 4 × 2 columns | 0, 2, 4, 6 | 2–7 | yes |
| feature-flags (section grid) | 390 | 8 × 1 column | every child | 7 children | yes |

Both selector forms activate the directive: the static class on feature-flags, the attribute on
form-elements. Row classification updates on resize in both cases (1280 ↔ 390 measured on the same
page instance).

Screenshots (not committed; `.gitignore` covers `workdocs/ai/reports/**/*.png`):

- `workdocs/ai/reports/grid-directive-pages-shots/form-elements-1280.png`
- `workdocs/ai/reports/grid-directive-pages-shots/form-elements-390.png`
- `workdocs/ai/reports/grid-directive-pages-shots/feature-flags-1280.png`
- `workdocs/ai/reports/grid-directive-pages-shots/feature-flags-390.png`
- Baseline comparisons: `feature-flags-1280-baseline.png`, `feature-flags-390-baseline.png`

## Deviations and findings

- **Attribute form needs the flex layout from CSS elsewhere.** `grid.scss` defines `display:flex;
  flex-wrap:wrap` only on `.dcf-grid`; there is no `[dcf-grid]` rule. The attribute alone selects the
  directive but produces no layout. The form-elements grid therefore keeps the attribute for the
  directive and gets the flex line from the existing `.dcf-flex .dcf-flex-wrap` utilities. The
  directive README example (`<div dcf-grid class="dcf-grid-small">`) has the same gap.
- **feature-flags page is narrow before this change.** The page container renders as
  `dcf-container dcf-container-expand dcf-flex dcf-flex-center` (flex, nowrap), so its direct
  children shrink; at 390 px the page overflows horizontally. Baseline screenshots taken with the
  change stashed are visually the same squeeze (intro card 186 px wide at 390 px), so this is
  pre-existing page/container behavior, not a regression from the grid swap. The grid items follow
  the narrower container.
- No Tailwind `gap-*` remains on the converted containers; the dcf gutter classes supply spacing.
  The 3rd form-elements section on the second row gets its vertical spacing from `dcf-grid-margin`.

`DECISION FLAGGED FOR REVIEW: form-elements now shows the three form sections two-up from 992 px (dcf-child-width-1-2@l) — the owner allowed this page "if that reads well"; revert to one column by dropping the @l width class if a single column is preferred.`

`DECISION FLAGGED FOR REVIEW: the dcf-grid attribute form relies on dcf-flex/dcf-flex-wrap for display:flex because grid.scss has no [dcf-grid] rule — either document that pairing in the directive README or add a layout rule for the attribute. No code changed in the directive this round.`

`DECISION FLAGGED FOR REVIEW: feature-flags keeps its narrow, horizontally overflowing container at 390 px exactly as before the change (verified against a stashed baseline) — fixing it means changing ngx-decaf-container or the page shell, outside this task.`

## Check results

| Check | Command | Result |
| --- | --- | --- |
| App specs (one call) | `npm run test:app` | PASS — 58 files, 366 tests, exit 0 |
| Lint | `rtk proxy npm run lint` | PASS — "All files pass linting.", exit 0 |
| Browser | Playwright MCP at 1280 px and 390 px per page | PASS — row classes match visual rows (table above) |

Not run: `npm run build:lib`, full library suite, commit/push/install (excluded by the run rules).

STATUS: DONE

## Attribute adds the class

Owner request: "so botar o atributo para atribuir a classe se ela ja nao tiver no elemento".

### Changes

| File | Change |
| --- | --- |
| `src/lib/directives/grid/constants.ts` | New `GRID_CLASS = 'dcf-grid'` with JSDoc; module summary updated. |
| `src/lib/directives/grid/grid.directive.ts` | `ngAfterViewInit` adds `GRID_CLASS` to the host after the skip-host guard and before observing. `classList.add` is idempotent, so a host that already has the class (class selector form, `ngx-decaf-grid` excluded by guard) never duplicates it. Import/re-export and module/summary JSDoc updated. |
| `src/lib/directives/grid/grid.directive.spec.ts` | New `GridClassHostComponent`; two cases: attribute-form host gains `dcf-grid`, class-form host keeps exactly one occurrence; parity assertion for `GRID_CLASS` added to the exports case. |
| `src/lib/directives/grid/README.md` | Documents the base-class addition, the attribute form needing no `dcf-flex dcf-flex-wrap`, and updated spec pointer. |
| `src/app/pages/form-elements/form-elements.page.html` | Dropped `dcf-flex dcf-flex-wrap` from the attribute-form grid container; `dcf-grid` is now supplied by the directive. |

The earlier flagged decision ("attribute form relies on `dcf-flex dcf-flex-wrap`") is resolved: `grid.scss` styles `.dcf-grid` only, and the directive now guarantees that class on the attribute form.

### Checks

| Check | Command | Result |
| --- | --- | --- |
| Grid directive spec | `npm run test:fast -- --include='**/grid.directive.spec.ts'` | PASS — 1 file, 13 tests, exit 0 |
| App specs | `npm run test:app` | PASS — 58 files, 366 tests, exit 0 |
| Lint | `rtk proxy npm run lint` | PASS — "All files pass linting.", exit 0 |
| Browser 1280 px | Playwright MCP, `/features/form-elements`, live DOM | PASS — host class list ends with `dcf-grid`; `display: flex`, `flex-wrap: wrap`; 2 visual rows (children 0/1 top 160, child 2 top 2003); `dcf-first-column` on 0 and 2; `dcf-grid-margin` on 2 |
| Browser 390 px | same page instance after resize | PASS — class still present; 3 rows; `dcf-first-column` on all children; `dcf-grid-margin` on children 1 and 2 |

Not run: `npm run build:lib`, full library suite, commit/push/install (excluded by the run rules).

FIX1: DONE
