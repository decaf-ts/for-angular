# DcfThreeColumnImageGridComponent (`ngx-decaf-three-column-image-grid`)

Fixed three-column image grid demo: renders hard-coded `/assets/images/grid-image/*.svg`
assets inside the `threeColumnImageGridTheme` slots (`grid`, `image`). For consumer data
use `ngx-decaf-image-grid` with `columns="3"` instead.

## Consumer API

The only input is `theme` (`Partial<IThreeColumnImageGridTheme>`), merged one level deep
into `threeColumnImageGridTheme`:

```html
<ngx-decaf-three-column-image-grid [theme]="{ grid: 'custom-class' }" />
```

## Testing

Spec: `three-column-image-grid.component.spec.ts` (render check + theme slot contract).
