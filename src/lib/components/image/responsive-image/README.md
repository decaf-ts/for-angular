# responsive-image

Component folder `image/responsive-image`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-responsive-image [theme]="{ wrap: 'custom-class' }">…</ngx-decaf-responsive-image>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
