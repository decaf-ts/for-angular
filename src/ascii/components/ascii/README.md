# `DcfAsciiComponent` (`ngx-decaf-ascii`)

Renders an ascii piece through the ported upstream `mount()`: `<pre>` for text pieces and
`<canvas>` for coloured pieces (`meta.palette`), unless `mono` forces text. It registers itself
through `@Dynamic()` when the `/ascii` entry is evaluated; import the entry where the component is
used.

## Consumer API

```html
<ngx-decaf-ascii piece="donut" />
<ngx-decaf-ascii [piece]="rust" [options]="{ text: 'hello' }" label="Rust logo" />
<ngx-decaf-ascii piece="night-coast" [mono]="true" [fps]="12" />
```

| Input | Default | Meaning |
| --- | --- | --- |
| `piece` | `undefined` | Piece object/module (`{ meta, default }`) or piece name. A string name loads lazily through `load[name]()`; stale loads after a change or destroy are ignored. |
| `options` | `undefined` | `MountOptions` (piece options plus optional `fps`/`motion`). Only a real serialized change restarts the piece. |
| `label` | `undefined` | Accessible name; defaults to the loaded piece `meta.name`, or the requested name while loading. |
| `mono` | `false` | Force a coloured piece into a `<pre>` in one ink. |
| `fps` | `undefined` | Frame-rate override; wins over `options.fps`. |
| `theme` | `undefined` | Partial `IAsciiTheme` merged into `asciiTheme` via `mergeTheme`. |
| `className` | `''` | Extra classes appended to the surface theme classes. |
| `uid` | generated | Written to the surface `data-uid` attribute. |
| `locale`, `refreshing`, `enableDarkMode`, `handlers`, `events` | | `IDecafComponent` contract. |

`elementClass()` is the theme root plus `className`; the rendered `<pre>`/`<canvas>` gets
`surfaceClass()` (root + `pre` or `canvas` slot + `className`), `role="img"` and `aria-label`.

## Behavior contracts

- Surface choice is synchronous for names through `canvas.has(name)` and for objects through
  `meta.palette`, so a coloured piece gets its `<canvas>` from the first render.
- The effect that mounts calls the unchanged upstream `mount()` on the resolved element and stops
  it through `onCleanup` whenever the piece, options, frame rate or surface element changes, and on
  destroy.
- No DOM access happens at import time. `isPlatformBrowser(PLATFORM_ID)` guards mounting so SSR is
  safe.
- The component reacts to `NgxMediaService.isDarkModeSignal()` when `enableDarkMode` is true,
  toggling `AngularEngineKeys.DARK_PALETTE_CLASS` on the host inside `untracked`.
- Invalid or missing pieces render nothing; a failed dynamic import logs a warning and leaves the
  component idle.

## Gotchas (do not regress)

- `mount()` uses `ResizeObserver`, `IntersectionObserver`, `matchMedia`, `requestAnimationFrame`
  and `document` listeners. jsdom specs must stub those globals (the upstream `src/mount.test.ts`
  trace harness is the reference); missing globals are caught and warned, not turned into silent
  empty renders.
- Do not reimplement the renderer in the component; it stays a thin signal/lifecycle wrapper over
  `mount()`.
- The `options` key is `JSON.stringify`-based, like upstream React `<Ascii>`; values that do not
  survive JSON serialization are not forwarded. Circular options fall back to empty options.

## Spec and validation

Component spec: `ascii.component.spec.ts` (surface selection for text/canvas, `mono`, text parity
for a deterministic frame, option/fps restart, destroy cleanup, a11y name, async name load and
theme contract). Run it with the other ascii specs:

```sh
npm run test:fast -- --include='src/ascii/**/*.spec.ts'
```
