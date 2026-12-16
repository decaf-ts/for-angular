# GenuiEchartComponent (`ngx-decaf-genui-echart`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The `echart` renderer of the gen-ui entry (`src/gen-ui`, `@decaf-ts/for-angular/gen-ui`).
It expands a validated `GenuiEChart` node (a named `preset` plus `data`, or a raw
`option`) into an ECharts option and mounts the chart through the lazily loaded
`echarts` engine. The component takes its class hooks from `genuiEchartTheme`
(`theme.ts`), implements `IDecafComponent`, carries `@Dynamic()` and follows the
media service's dark palette; its stylesheet compiles the entry's
`_genui-palette.scss` dark mixin.

The option work itself belongs to `@decaf-ts/for-angular/charts`: `buildEChartPresetOption`
builds the preset option or sanitizes a raw `option`, `resolveEChartThemeColors`,
`buildEChartThemeDefaults` and `withEChartThemeDefaults` resolve and merge the palette,
and `resolveEChartRuntime` types and resolves the engine. This folder keeps only the
Angular shell and holds no local preset switch, sanitizer or token chain.

## Consumer API

```html
<ngx-decaf-genui-echart [node]="node" [state]="state ?? null" />
```

| Member | Default | Contract |
| --- | --- | --- |
| `node` | required | Input `GenuiNode` narrowed to `GenuiEChart` (`title`, `height`, `preset`, `data`, `series`, `links`, `option`). |
| `state` | `null` | Input `GenuiBlockState | null`; re-read so computed data values stay reactive. |
| `title` | Computed | Node `title`; renders the `figcaption` and the host `aria-label` (fallback `chart`). |
| `height` | Computed | Node `height` in pixels; drives `[style.height.px]` on the chart host. The stylesheet keeps a `min-height` floor. |
| `host` | - | Public `viewChild` of the chart host element (`div#host`), where the canvas mounts. |
| `failed` | `false` | Public signal; `true` after a loader or option failure renders the localized paragraph. |
| `failureText` | Localized | `chart.failed` text. |
| `ngOnInit` / `ngOnDestroy` | - | Observes theme attribute mutations; disconnects the observer and disposes the instance. |
| `className` | `''` | Caller classes appended to the root slot. |
| `uid` | `dcf-genui-echart-<generated>` | `IDecafComponent` instance id. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |
| `elementClass` | Computed | Root slot plus caller classes, bound on the chart host. |

## Lazy engine load and the charts option layer

- `GenuiAssetLoaderService.load('echarts')` injects the engine script once and resolves
  its global; the engine asset is never bundled. `resolveEChartRuntime` awaits that
  loader once per component instance and rejects with `EChartRuntimeError` when the
  resolved value has no `init`. A rejected load sets `failed` and renders the localized
  `chart.failed` paragraph.
- A raw `option` passes `sanitizeEChartOption` from `@decaf-ts/for-angular/charts`
  (allowlist sanitizer, forced `tooltip.renderMode: "richText"`); the `GENUI_LIMITS`
  caps apply unchanged. `src/gen-ui/sanitize.ts` re-exports it for existing importers.
- Presets: `bar` (default), `line`, `area`, `bigline`, `pie`, `scatter`, `funnel`,
  `gauge`, `radar`, `sankey`, `graph`, `heatmap`, `treemap`, `wordCloud` — the names
  come from `ECHART_PRESET_NAMES`, which `ECHART_PRESETS` (`schema.ts`) derives from.
- `heatmap` emits category axes, a `visualMap` and `[xIndex, 0, value]` data; `wordCloud`
  emits one axis-less `type: 'wordCloud'` series (BUG-16-12-2026-02). The wordCloud
  series needs the `echarts-wordcloud` extension registered by the consumer; without it
  ECharts logs `Unknown series wordCloud` and draws nothing, but the option no longer
  throws `xAxis "0" not found`.

## Theme defaults and patch contract (do not regress)

- Theme defaults only fill the tokens a preset or the author left unset, so authored
  styles always win (`withEChartThemeDefaults`).
- A theme mutation replays an appearance-only patch with `notMerge: false`: data,
  zoom and legend selection survive.
- The instance is disposed on destroy; nothing is persisted, fetched or seeded.

## Palette token resolution

`resolveEChartThemeColors` resolves three channels by reading the host computed style
through token chains that end in the `--dcf-color-*` vocabulary:

| Channel | Chain |
| --- | --- |
| primary | `--dsl-g-font` → `--dsw-alias-label-primary` → `--decaf-text-color` → `--dcf-color-gray-9` |
| secondary | `--dsl-g-font-meta` → `--dsl-g-font-data` → `--dsw-alias-label-secondary` → `--decaf-muted-color` → `--dcf-color-gray-6` |
| border | `--dsl-g-border-strong` → `--dsl-g-border` → `--decaf-border-color` → `--dcf-color-gray-3` |

Host tokens come first, so a consumer's `--dsl-g-*` / `--dsw-alias-*` overrides still
win. When no chain member resolves (or there is no view), the palette token expression
is returned; no literal hex exists in the component.

## i18n

The only visible chrome string is the failure paragraph, resolved through the existing
`chart.failed` key. No new key; no raw enum on screen.

## Class and data hook contract (do not regress)

| Slot (`theme.ts`) | Hook | Element |
| --- | --- | --- |
| `root` | `genui-echart` | Chart host (`div#host`), joined with `className`. |
| `title` | `genui-echart__title` | Optional `figcaption`. |
| `empty` | `genui-empty` | Localized failure paragraph. |

The hooks are the published selector contract: the story `Default` play queries the
title and the chart host verbatim.

## Gotchas

- **Never rename the published class hooks.** Consumers and specs select on
  `genui-echart*` / `genui-empty`; renaming breaks the wiring, the palette spec and
  the stories.
- **Colors live in the token chains and the stylesheet, not in `theme.ts`.** A literal
  hex is a palette violation.
- **The dark palette comes from the media service.** The `IDecafComponent` effect
  toggles `dcf-palette-dark` on the host; `:host-context(.dcf-palette-dark)` in the
  compiled stylesheet reacts to it.
- **The title and height are computeds over `node`.** The baseline template called
  `title()`/`height()` while the class defined neither; do not drop them, the extracted
  template throws on render without them.
- **No `ChangeDetectionStrategy` is added** (program policy); the component relies on
  signal reads in the template.
- **`[style.height.px]` is behavior, not styling.** It applies the node height; the
  stylesheet only provides the minimum.

## Spec

```bash
npm run test:fast -- --include='**/genui-echart*.spec.ts' --include='**/genui-palette.spec.ts'
```

`genui-echart.component.spec.ts` proves authored-style precedence, the appearance-only
patch, the three token chains (host tokens first, fallback and no-view expressions),
the title/height render, the failure state, every theme slot through the DOM, the
`IDecafComponent` surface, the dark palette reaction and the corrected `heatmap` and
`wordCloud` options reaching `setOption`. `genui-palette.spec.ts` proves this
component's compiled stylesheet defines all 12 dark `--decaf-*` tokens under
`.dcf-palette-dark` and none outside it. The option layer's own specs
(`echarts-presets.spec.ts`, `echarts-sanitize.spec.ts`, `echarts-theme.spec.ts`,
`echarts-runtime.spec.ts`) live in `src/charts/components/echarts/`, and the presets
spec renders the corrected heatmap through the real ECharts SSR renderer.
