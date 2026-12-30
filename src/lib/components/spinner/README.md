# DcfSpinnerComponent (`ngx-decaf-spinner`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

First-party SVG/CSS loading indicator with an **`ion-spinner`-compatible API**: three
designs (`crescent` rotating arc, `dots` hopping circles, `pulse` breathing circle),
semantic palette colors, duration and pause control, plus the Flowbite accessibility
contract (`role="status"` wrapper, decorative svg, `sr-only` announcement). Implements
`IDecafComponent` (no `DcfBaseDirective` chain). Registered via `@Dynamic()`.

Note: the imperative `NgxSpinner` (`getNgxSpinner()`) loading overlay instantiates
`DcfLoadingComponent` via `NgxRenderingEngine.createHostComponent` and attaches its host to
`ngx-decaf-shell`, else `ion-app`, else `document.body` (see `src/lib/components/loading/README.md`).

## Consumer API

```html
<ngx-decaf-spinner
  name="dots"                          <!-- 'crescent' (default) | 'dots' | 'pulse'; unknown falls back to crescent -->
  [color]="'success'"                  <!-- ElementColor applied as text-* classes; svg paints via currentColor -->
  [duration]="2000"                    <!-- animation-duration in ms; unset = design default -->
  [paused]="false"                     <!-- toggles animation-play-state -->
  [size]="'large'"                     <!-- 'small' | 'default' | 'large' preset or a pixel number -->
  [stroke]="2"                         <!-- crescent stroke / dots radius; ignored by pulse -->
  [label]="'Fetching records...'"      <!-- sr-only text; default: component.spinner.loading catalog -->
  [className]="'h-8 w-8'"              <!-- resizes the wrapper box (size.default preset, 24px, when unset) -->
  [enableDarkMode]="true"
/>
```

### Behavior contracts

- **Paint path**: `color` puts the palette's `text-*` classes on the wrapper; the svg
  inherits through `currentColor`, so strokes and fills follow in every variant.
- **Sizing is the wrapper box**: the svg fills it. `size` preset applies theme
  width/height classes and an unset `size` applies the `size.default` preset (`h-6 w-6`);
  the `base` slot carries no fixed box, so a named size never competes with the default
  24px pair; a numeric `size` bypasses the map with explicit pixel styles and no size
  class; `className="h-8 w-8"` also works.
- **Stroke geometry**: the crescent radius shrinks as `stroke` grows so the stroke never
  clips the 24-unit viewBox; the crescent renders a gray track circle behind the accent
  arc.
- **Animation classes live per variant**: crescent's rotation is on the svg; dots and
  pulse animate their inner circles instead of the svg box.
- **A11y**: wrapper is `role="status"` with a visually hidden announcement — the `label`
  input verbatim, else the translated `component.spinner.loading` catalog value.
- **Dark mode**: the constructor effect syncs the dark palette class on the host via
  `NgxMediaService`, gated by `enableDarkMode`.

## Gotchas (do not regress)

- **Unknown `name` values must fall back to `crescent`** (`resolvedName` checks the theme
  variant map) — do not pass unknown names through to the template.
- **`duration` and `paused` bind as styles on the animated elements**, not classes; a set
  `duration` must not leak into the unset state (spec asserts the default is kept).
- **Dots/pulse animation classes must stay off the svg box** — moving them onto the svg
  breaks the animation targets (asserted per variant).
- **`stroke` overflow compensation is intentional**: large values shrink the crescent
  radius; don't clamp the input instead.
- **`resolvedLabel` resolves synchronously via `instant`** — a missing translation backend
  surfaces the raw catalog key by design.

## Testing

Spec: `spinner.component.spec.ts` — status wrapper + aria-hidden svg, default translated
announcement and `label` override, engine/public-API registration, caller classes,
duration/paused style wiring, wrapper base + svg size slots, every `ElementColor` from the
theme map, per-variant animation class placement, crescent track + arc, size presets and
numeric pixel sizes, stroke application, unknown-name fallback, and theme slot contracts.
Run:

```bash
npm test -- --include="**/spinner.component.spec.ts"
```

Story: `src/lib/components/spinner/spinner.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-spinner [theme]="{ base: 'custom-class' }">…</ngx-decaf-spinner>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
