# three-column-image-grid

Component folder `image/three-column-image-grid`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-three-column-image-grid [theme]="{ grid: 'custom-class' }">…</ngx-decaf-three-column-image-grid>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
