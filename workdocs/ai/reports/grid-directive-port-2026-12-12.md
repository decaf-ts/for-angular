# Grid directive port (`DcfGridDirective`) — 2026-12-12

Source (read only): `/home/demerson/development/saaskit/cleancrew/src/app/directives/dcf-grid.directive.ts`
(338 lines) and `dcf-grid.directive.spec.ts` (139 lines). Destination: `src/lib/directives/grid/`.

## Files created / changed

| File | Content |
| --- | --- |
| `src/lib/directives/grid/grid.directive.ts` | `DcfGridDirective` class only, plus re-exports of the moved symbols (same pattern as `visible-when.directive.ts`) so the barrel keeps one export line and consumers keep the source import style. |
| `src/lib/directives/grid/constants.ts` | `GRID_MARGIN_CLASS`, `FIRST_COLUMN_CLASS`, `GRID_SKIP_SELECTORS`. |
| `src/lib/directives/grid/interfaces.ts` | `IGridRowItem` (was `DcfGridRowItem`), `IGridOffset` (was `DcfGridOffset`). |
| `src/lib/directives/grid/helpers.ts` | `getRows` (exported) plus the module-local `isVisible`, `getOffset`, `offsetPosition`, `computedStyle`, `cssBorder`, `toFloat`. |
| `src/lib/directives/grid/grid.directive.spec.ts` | Converted spec, every source case kept, plus the guard cases and a direct-import case. |
| `src/lib/directives/grid/README.md` | Directive README (behavior, guard, spec pointer), following the `svg` directive folder precedent. |
| `src/lib/directives/index.ts` | One export line: `export * from './grid/grid.directive';` (alphabetical, between `form-selector-field` and `list`). The module doc comment was left untouched: it names only the base directives and `*visibleWhen`, not every directive in the folder. |

No other file was touched.

## Source split

- Classes and helpers are unchanged, byte for byte, except for the renamed interfaces and the
  `@module` paths.
- `helpers.ts` was chosen because the folder convention already has a pure-helper sibling
  (`src/lib/components/layout/layout.helpers.ts`); the neighbours' `config.ts` holds only theme /
  tokens / types.
- `standalone: true` added to the directive decorator (neighbour convention; Angular 21 default
  anyway).

## Skip guard

`GRID_SKIP_SELECTORS` in `constants.ts`:

```ts
export const GRID_SKIP_SELECTORS: readonly string[] = ['ngx-decaf-grid'];
```

`DcfGridDirective.ngAfterViewInit` returns before registering observers when
`host.matches(selector)` matches one entry: no `MutationObserver`, no `ResizeObserver`, no frame,
no class toggling.

Proof for the single entry (verified at HEAD b5f14749):

| Entry | Proof |
| --- | --- |
| `ngx-decaf-grid` | `src/lib/components/layout/grid/grid.component.ts:19` binds `[class]` on the host and `:31` emits `dcf-grid`; its direct children `ngx-decaf-col` set `dcf-first-column` from their own `first` input (`src/lib/components/layout/col/col.component.ts:44`), assigned per row by the layout (`src/lib/components/layout/layout.component.html:37` title column `[first]="true"`, `:47` `[first]="$first && !row['title']"`). The row classes are therefore owned by the layout/col pair. |

Checked and **not** added (they do not emit `dcf-grid` on a host):
`ngx-decaf-layout` and `ngx-decaf-crud-form` have no host class binding
(`layout.component.ts:34-50`, `crud-form.component.ts:57-58`); `flex.component.ts:36` emits
`dcf-grid-${gap}`, a different class token.

## `dcf-grid` elements not covered by the guard (wiring candidates)

Verified with `grep` over `src/lib/**/*.html`: there is **no static** `class="…dcf-grid…"` and no
`dcf-grid` attribute in any library template. The elements that end up carrying the exact
`dcf-grid` token are:

| Template | Line | Class source |
| --- | --- | --- |
| `src/lib/components/filter/filter.component.html` | 9 (`theme.componentWrap`) | `src/lib/components/filter/theme.ts:61` — `dcf-grid dcf-grid-small dcf-grid-match dcf-filter-component` |
| `src/lib/components/filter/filter.component.html` | 217 (`theme.sortGrid`) | `src/lib/components/filter/theme.ts:75` — `dcf-grid dcf-grid-collapse dcf-flex dcf-flex-middle dcf-grid-match` |
| `src/lib/components/crud-form/crud-form.component.html` | 53 (`theme.buttonsGrid`) | `src/lib/components/crud-form/theme.ts:43` — `dcf-buttons-grid dcf-grid dcf-grid-small dcf-flex dcf-flex-right` |
| `src/lib/components/crud-form/crud-form.component.html` | 119 (`theme.buttonsGrid`) | same slot |
| `ngx-decaf-grid` host | `src/lib/components/layout/grid/grid.component.ts:31` | covered by `GRID_SKIP_SELECTORS` |

All four template candidates use dynamic `[class]` bindings. Angular matches a class-selector
directive statically at compile time, so they would not activate the directive as written; they
become wiring candidates if the class becomes static or the element gets the `dcf-grid` attribute.

## Differences from the source

- **Behavior: none.** The row algorithm, observer wiring, rAF batching, RTL rule, destroy teardown
  and class names are unchanged.
- Structural: types/interfaces/constants split into their own files; pure helpers moved to
  `helpers.ts`; interfaces renamed to the library `I` prefix.
- JSDoc: `@module` paths updated; the class `@summary` corrected — it claimed `DcfLayoutComponent`
  and `DcfCrudFormComponent` emit `dcf-grid` on their hosts, which is false (verified above); it
  now documents the implemented guard.

## Gates (one at a time)

| # | Command | Result | Duration |
| --- | --- | --- | --- |
| 1 | `npm run test:fast -- --include='**/grid.directive.spec.ts'` | PASS — 1 file, 11/11 tests; exit 0 | bundle build 19.191 s + tests 0.657 s |
| 2 | `npm run lint` | PASS — "All files pass linting."; exit 0 | not printed by `ng lint` |
| 3 | `npm run build:lib` | PASS — "Built Angular Package", dist/lib; exit 0 | 32.935 s (+ `build:tools`, `postbuild:lib` in the same script) |

Not run (out of this round): full suite, `storybook:build`, `npm start`.

## Documented symbols

- `constants.ts`: `GRID_MARGIN_CLASS`, `FIRST_COLUMN_CLASS`, `GRID_SKIP_SELECTORS`.
- `interfaces.ts`: `IGridRowItem`, `IGridOffset`.
- `helpers.ts`: `getRows` (public); `isVisible`, `getOffset`, `offsetPosition`, `computedStyle`,
  `cssBorder`, `toFloat` (JSDoc, module-local).
- `grid.directive.ts`: `DcfGridDirective`.

All carry `@module` / `@description` / `@summary` / param-return JSDoc; the `@memberOf` paths use the
new module names.

## Story

No story written. The storybook skill's coverage rule is defined for components (inputs, outputs,
variants, states, slots); this directive declares none, and the round's scope allows a story file
only when required. Decision flagged below.

## Flagged decisions

`DECISION FLAGGED FOR REVIEW: interfaces renamed IGridRowItem/IGridOffset vs keeping the source names DcfGridRowItem/DcfGridOffset — the library skill reserves the Dcf prefix for component/directive/service classes and requires the I prefix for interfaces; behavior and structure are unchanged, and the consumer repository is untouched.`

`DECISION FLAGGED FOR REVIEW: pure helpers moved to helpers.ts vs keeping them in grid.directive.ts — the owner named only types, interfaces and constants; the folder convention has a pure-helper sibling (layout.helpers.ts), and "the main file keeps the directive class" reads as the class owning the file.`

`DECISION FLAGGED FOR REVIEW: grid.directive.ts re-exports constants/helpers/interfaces vs exporting only the class to the barrel — mirrors visible-when.directive.ts, keeps the barrel at one export line and preserves the source import style.`

`DECISION FLAGGED FOR REVIEW: no Storybook story vs adding one demonstrating wrapped rows — the coverage rule targets components with inputs/outputs/variants; a layout-driven spacing demo would need a resize harness and is not required by the skill.`

STATUS: DONE
