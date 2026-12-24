# DcfColComponent (`ngx-decaf-col`)

Layout column cell for `ngx-decaf-grid` / `ngx-decaf-flex` containers. Extends no base
directive; implements `IDecafComponent` and registers via `@Dynamic()`. Classes bind to the
host element because the grid/flex CSS contracts select direct children.

## Consumer API

```html
<ngx-decaf-col
  [width]="'1-3'"              <!-- raw fraction; 'half' -> 1-2, 'full' -> 1-1 -->
  [breakpoint]="'medium'"      <!-- small | medium | large | xlarge (or raw suffix) -->
  [first]="false"              <!-- adds dcf-first-column -->
  [hidden]="false"             <!-- adds dcf-hidden -->
  [className]="'extra'"
/>
```

- `width` is a passthrough: the layout hands over already-resolved fractions, so only
  `half`/`full` are mapped here (for standalone use).
- `breakpoint` maps `small`/`medium`/`large`/`xlarge` to `s`/`m`/`l`/`xl`; any other value
  is used verbatim, producing `dcf-width-<width>@<suffix>`.
- `hidden` adds `dcf-hidden`; `first` adds `dcf-first-column`.
- `theme` merges one level into `colTheme` (`base` slot; default empty).

## Testing

Spec: `col.component.spec.ts`. Story: `src/lib/components/layout/layout.stories.ts`.
