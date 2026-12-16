# GenuiPlotComponent (`ngx-decaf-genui-plot`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The `plot` renderer of the gen-ui entry (`src/gen-ui`, `@decaf-ts/for-angular/gen-ui`).
A `plot` node carries math-expression series; the component samples each expression in a
sandboxed evaluator (`sampleExpr`, no engine and no network), projects the samples into an SVG
box and paints line/area paths and scatter circles with an explicit color or the default token
palette. The component takes its class hooks from `genuiPlotTheme` (`theme.ts`), implements
`IDecafComponent`, carries `@Dynamic()` and follows the media service's dark palette; its
stylesheet compiles the entry's `_genui-palette.scss` dark mixin. No template or style is inline.

## Consumer API

```html
<ngx-decaf-genui-plot [node]="node" />
```

| Member | Default | Contract |
| --- | --- | --- |
| `node` | required | Input `GenuiNode`; the `plot` payload (`series`, optional `xMin`/`xMax`/`yMin`/`yMax`, `title`). |
| `fallback` | `plot.failed` | Public field; localized message when no series can be sampled. |
| `title` | Computed | `node.title`, rendered as `figcaption` and as the SVG accessible name. |
| `series` | Computed | Rendered series: `label` (falls back to `expr`), `color`, `kind` (default `'line'`), `path` and projected `points`. |
| `uid` | Generated | `IDecafComponent` instance id, `dcf-genui-plot-<value>`. |
| `className` | `''` | Caller classes appended to the root slot. |
| `elementClass` | Computed | Root slot plus caller classes. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

## Sampling and projection (behavior contract)

- Default x bounds are `-2 * Math.PI` … `2 * Math.PI`; each expression is sampled into **160**
  points (`sampleExpr(expr, xMin, xMax, 160, params)`), with the series `params` bound by name.
- y bounds come from the node (`yMin`/`yMax`) or from the min/max of every sampled point; the
  span falls back to `1` when flat.
- Points project into x `0..100` and y `2..58`:
  `x = ((x - xMin) / (xMax - xMin || 1)) * 100` and `y = 58 - ((y - yMin) / span) * 56`.
- Paths are `M`/`L` commands with two decimals. An expression that does not compile, or a node
  with no sampleable series, renders the localized `plot.failed` fallback.

## Series kinds and colors

- `line` and `area` both render as open `fill="none"` SVG paths with `stroke-width="1.2"` and
  `vector-effect="non-scaling-stroke"`; `scatter` renders one `circle` (`r="0.7"`) per point.
  The area path stays open — do not fill it.
- Series colors paint through style bindings (`[style.stroke]`, `[style.fill]`, and the swatch
  `[style.background]`) so CSS `var()` token expressions resolve.
- An explicit `entry.color` always wins. Otherwise the six-entry default palette cycles by
  series index (index 6 wraps to index 0), each entry a `--dsl-g-chart-N` → `--dsw-alias-chart-N`
  → palette-token chain with these fallbacks: `--dcf-color-secondary` (index 0, also falling
  through `--decaf-accent-color` in dark), `--dcf-color-success-shade` (index 1), 85%
  `--dcf-color-warning-shade` mixed with `--dcf-color-contrast-black` (index 2),
  `--dcf-color-primary` (index 3), `--dcf-color-tertiary` (index 4) and `--dcf-color-danger`
  (index 5).
- Every default ink clears the WCAG 2.2 SC 1.4.11 3:1 non-text floor on the light `#fff`
  surface, the dark card gray-8 `#1e293b` and the dark page gray-9 `#111827`. Index 3 cannot
  pass in dark with the semantic primary, so the stylesheet lifts it under
  `:host-context(.dcf-palette-dark)` through
  `--genui-plot-chart-4: color-mix(in srgb, var(--dcf-color-primary) 55%, var(--dcf-color-contrast-white));`.
  A host `--dsl-g-chart-N`/`--dsw-alias-chart-N` override still wins first.

## Accessibility

The `svg` carries `role="img"` and `[attr.aria-label]="title() ?? 'plot'"`; the visible title is
the `figcaption`. Keep both bindings — the story play asserts the `Waveforms` label.

## Class and data hook contract (do not regress)

| Hook | Element |
| --- | --- |
| `genui-plot` | Figure root, joined with `className`. |
| `genui-empty` | Localized fallback paragraph. |
| `genui-legend` | Legend `ul`. |
| `genui-legend__swatch` | Legend color `span`. |

The hooks are the published selector contract: the palette contract spec and the story `play`
function query them verbatim. `theme.ts` holds class names only — never colours.

The stylesheet owns the presentation inside the component's own view (Angular's view
encapsulation, so the hosting `GenuiNodeComponent` stylesheet cannot reach it): the figure drops
its default margin, the `figcaption` is the 0.85rem/600 title step in `--decaf-text-color`, the
legend is a wrapping flex row of `inline-flex` items at 0.75rem in the muted step with a 0.6rem
rounded swatch, and `genui-empty` is a muted 0.8rem status line at `--dcf-radius-sm`. The muted
step and the status surface fall back to the palette tokens `--dcf-color-gray-6` and
`--dcf-color-gray-1` in light, where `--decaf-muted-color` / `--decaf-surface-alt` are not
defined.

## Gotchas

- **Never rename the published class hooks.** Consumers, the contract gate and the story play
  select on `genui-plot` / `genui-empty` / `genui-legend` / `genui-legend__swatch`.
- **Colors live in the token chains, not in `theme.ts`.** A literal hex outside `#fff`/`#000` is a
  palette violation. The contract gate scans the component `.ts`, `.html`, `.scss` and `theme.ts`
  for one; the component spec scans only the stylesheet (plus the rendered series values, which
  must match the documented chains).
- **The dark palette comes from the media service.** The `IDecafComponent` effect toggles
  `dcf-palette-dark` on the host; the stylesheet must keep
  `@use "../genui-palette"` + `@include genui-palette.dark-palette` so the 12 dark `--decaf-*`
  tokens compile.
- **`GENUI_LIMITS` caps are not applied here.** The current renderer does not clamp `series` or
  `params`; the schema/guard side owns the caps. Adding a clamp is a behavior change, not a port.
- **`genui.module.ts` does not list this component.** The entry export and `GenuiNodeComponent`
  import are its consumers; `@Dynamic()` registers the tag for the engine registry.

## Spec

```bash
npm run test:fast -- --include='**/genui-plot*.spec.ts' --include='**/genui-palette.spec.ts'
```

`genui-plot.component.spec.ts` is deterministic (no engine or network) and proves the empty and
invalid-expression fallbacks, figure/title/aria/legend rendering, default and custom bounds with
params, the 160-point projection box, line/area open paths and scatter circles, color override
precedence and the six-entry token palette cycle with wrap and the exact chains, the stylesheet's
`--genui-plot-chart-4` dark override, the Portuguese locale, the palette-only stylesheet, every
theme slot, the `IDecafComponent` surface, the dark reaction and the `@Dynamic()` registration.
`genui-palette.spec.ts` proves this component's compiled stylesheet carries all 12 dark
`--decaf-*` tokens under `.dcf-palette-dark`.
