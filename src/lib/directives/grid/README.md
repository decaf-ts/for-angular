# DcfGridDirective (`[dcf-grid], .dcf-grid`)

Port of UIKit's grid `Margin` behaviour (`grid.js`). Groups the host's direct children into visual
rows and toggles the two classes `src/assets/theme/utils/grid.scss` consumes:

- `dcf-grid-margin` on every child not in the first row (vertical gutter on wrapped rows);
- `dcf-first-column` on the first child of each row, the last one when `document.dir` is `rtl`.

On an attribute-form host it also adds the base `dcf-grid` class, which owns the flex layout in
`grid.scss` (`classList.add`, so a host that already carries the class is untouched and the class
never duplicates). The attribute form needs no `dcf-flex dcf-flex-wrap` utilities.

```html
<div dcf-grid class="dcf-grid-small">
  <div>...</div>
  <div>...</div>
</div>
```

## Behavior contracts

- No inputs. Spacing is owned by `grid.scss`; the directive only adds the base class when needed
  and toggles row classes.
- Reactivity is outside the Angular zone: a childList `MutationObserver` on the host plus a
  `ResizeObserver` on the host and its direct children feed one `requestAnimationFrame` batch.
- Every batch re-checks `host.isConnected`; `DestroyRef` disconnects both observers.
- `getRows` is pure and unit-testable with metric stubs (see `helpers.ts`).

## Host guard — do not regress

Hosts listed in `GRID_SKIP_SELECTORS` (`constants.ts`) already own their row classes and get
nothing from this directive: no observer, no class toggling. Currently only `ngx-decaf-grid`
(`DcfGridComponent`) is listed: it binds `dcf-grid` on its own host, and its `ngx-decaf-col`
children set `dcf-first-column` from their `first` input, assigned per row by `ngx-decaf-layout`.
Add an entry only after verifying the host computes the row classes itself.

## Spec

`grid.directive.spec.ts` — `getRows` grouping, base-class addition (attribute and class forms),
row-class toggling (LTR/RTL), observer teardown, and both sides of the guard.
