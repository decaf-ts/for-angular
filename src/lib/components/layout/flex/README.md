# DcfFlexComponent (`ngx-decaf-flex`)

UIKit-style flex container. Implements `IDecafComponent`, registers via `@Dynamic()`, and
binds classes to its host so projected columns stay direct children of the flex box.

## Consumer API

```html
<ngx-decaf-flex
  justify="between"        <!-- left | center | right | between | around -->
  align="middle"           <!-- stretch | top | middle | bottom -->
  direction="row"          <!-- row | row-reverse | column | column-reverse -->
  wrap="wrap"              <!-- wrap | nowrap | wrap-reverse -->
  gap="small"              <!-- LayoutGridGap | string -> dcf-grid-<gap> -->
  className="extra"
/>
```

- `hostClass` composes `flexTheme.base` (`dcf-flex`), one `dcf-flex-*` modifier per set
  input and `dcf-grid-<gap>` when `gap` is set.
- `theme` merges one level into `flexTheme` (`base` slot).

## Testing

Spec: `flex.component.spec.ts`. Story: `src/lib/components/layout/flex/flex.stories.ts`.
