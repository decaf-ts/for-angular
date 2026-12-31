# DcfTwoColumnImageGridComponent (`ngx-decaf-two-column-image-grid`)

Fixed two-column image grid demo: renders hard-coded `/assets/images/grid-image/*.svg`
assets inside the `twoColumnImageGridTheme` slots (`grid`, `image`). For consumer data use
`ngx-decaf-image-grid` with `columns="2"` instead.

## Consumer API

The only input is `theme` (`Partial<ITwoColumnImageGridTheme>`), merged one level deep into
`twoColumnImageGridTheme`:

```html
<ngx-decaf-two-column-image-grid [theme]="{ grid: 'custom-class' }" />
```

## Testing

Spec: `two-column-image-grid.component.spec.ts` (render check + theme slot contract).
