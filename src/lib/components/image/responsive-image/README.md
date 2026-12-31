# DcfResponsiveImageComponent (`ngx-decaf-responsive-image`)

Fixed-layout responsive image demo: renders hard-coded `/assets/images/grid-image/*.svg`
assets inside the `responsiveImageTheme` slots (`wrap`, `frame`, `image`). For consumer
data use `ngx-decaf-image` or `ngx-decaf-image-grid` instead.

## Consumer API

The only input is `theme` (`Partial<IResponsiveImageTheme>`), merged one level deep into
`responsiveImageTheme`:

```html
<ngx-decaf-responsive-image [theme]="{ frame: 'custom-class' }" />
```

## Testing

Spec: `responsive-image.component.spec.ts` (render check + theme slot contract).
