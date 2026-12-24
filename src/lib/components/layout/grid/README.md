# DcfGridComponent (`ngx-decaf-grid`)

UIKit-style grid container. Implements `IDecafComponent`, registers via `@Dynamic()`, and
binds classes to its host so projected columns stay direct children of the grid.

## Consumer API

```html
<ngx-decaf-grid
  gap="small"               <!-- LayoutGridGap | string -> dcf-grid-<gap>; default small -->
  [match]="false"           <!-- dcf-grid-match: equal-height columns -->
  [divider]="false"         <!-- dcf-grid-divider -->
  [bordered]="false"        <!-- dcf-grid-bordered -->
  [childWidth]="'1-2'"      <!-- dcf-child-width-<childWidth> -->
  className="extra"
/>
```

- `hostClass` composes `gridTheme.base` (`dcf-grid`), `dcf-grid-<gap>`, the `match`,
  `divider` and `bordered` flags, `dcf-child-width-<childWidth>` and `className`.
- `theme` merges one level into `gridTheme` (`base` slot).

## Testing

Spec: `grid.component.spec.ts`. Story: `src/lib/components/layout/grid/grid.stories.ts`.
