# `DcfAsciiBannerComponent` (`ngx-decaf-ascii-banner`)

Renders text as an ascii banner using the ported upstream `banner()`, then delegates drawing to
`DcfAsciiComponent`/`mount()`. Every `BannerOptions` field is accepted as an input and/or through
the `options` input. It registers itself through `@Dynamic()` when the `/ascii` entry is evaluated.

## Consumer API

```html
<ngx-decaf-ascii-banner text="hello" [options]="{ color: '#f97316', shadow: 'rounded' }" />
<ngx-decaf-ascii-banner text="hello" [color]="['#f97316', '#f778ba']" effect="type" />
<ngx-decaf-ascii-banner text="hello" [mono]="true" [fps]="12" />
```

| Input | Default | Meaning |
| --- | --- | --- |
| `text` | `''` | Text drawn in block letters. |
| `options` | `{}` | `BannerOptions` passed to `banner()`. |
| `font`, `pixel`, `gap`, `shadow`, `fill`, `effect`, `speed`, `glint`, `type`, `color`, `shadowColor`, `pad`, `size`, `max`, `name` | unset | Individual `banner()` options; a defined input overrides the same key in `options`. |
| `label` | `undefined` | Accessible name; defaults to the banner `meta.name` (`options.name` or the drawable text). |
| `mono` | `false` | Force a coloured banner into a `<pre>`. |
| `fps` | `undefined` | Frame-rate override passed to the inner ascii component. |
| `theme` | `undefined` | Partial `IAsciiBannerTheme` merged into `asciiBannerTheme`. |
| `className` | `''` | Extra classes appended to the banner root. |
| `uid` | generated | Written to the root `data-uid` attribute. |
| `locale`, `refreshing`, `enableDarkMode`, `handlers`, `events` | | `IDecafComponent` contract. |

## Behavior contracts

- `banner(text, mergedOptions)` builds the piece; coloured banners draw on `<canvas>` unless `mono`
  is true, matching `DcfAsciiComponent`.
- When `banner()` rejects the text or options, the component logs
  `console.warn('<ngx-decaf-ascii-banner> could not draw:', error)` and renders no wrapper or
  surface, matching upstream React `<Banner>`.
- The accessible name lives on the inner `<pre>`/`<canvas>` (`role="img"`, `aria-label`).
- The component reacts to `NgxMediaService.isDarkModeSignal()` when `enableDarkMode` is true.

## Gotchas (do not regress)

- `text` that the selected font cannot draw throws inside `banner()` and therefore warns and renders
  nothing; this is upstream behavior, not a silent blank banner.
- The `options` object is merged shallowly; individual inputs win key by key.
- Keep the component thin: mount lifecycle, surface choice and a11y live in `DcfAsciiComponent`.

## Spec and validation

Component spec: `ascii-banner.component.spec.ts` (valid options render, invalid options warn and
render nothing, canvas/pre + `mono`, accessible name, option changes rebuild, theme contract):

```sh
npm run test:fast -- --include='src/ascii/**/*.spec.ts'
```
