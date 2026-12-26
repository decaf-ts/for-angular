# Curve Editor (`ngx-decaf-curve-editor`)

## What it is

`DcfCurveEditorComponent` (src/charts/components/echarts/curve-editor/) renders an
Apache ECharts line series over a fixed x/y domain with **draggable control
points**. It supports linear and monotone cubic (Fritsch–Carlson) interpolation
and a **bidirectional formula/points flow**: points regenerate the LaTeX
formula, and setting the formula resamples it into points. It talks to ECharts
directly (`echarts.init` — no `ngx-echarts`) and evaluates LaTeX through
`@cortex-js/compute-engine`. No ECharts or compute-engine types leak through the
public API — only plain `CurvePoint` data.

`echarts` is an optional peer loaded on demand (`await import()`): only users of the ECharts
components install it. The chart is created after the module arrives, with the points, ranges,
interpolation and palette current at that moment. Until then nothing is drawn, `resize()` is a
no-op and `curveChangedEvent` is not emitted. A component destroyed meanwhile creates nothing, and
a failed load leaves the editor inert, as a failed chart init does.

## Consumer API

```html
<ngx-decaf-curve-editor
  [(points)]="pts"
  [(formula)]="latex"
  [(interpolation)]="interpolation"
  [xRange]="[0, 1]"
  [yRange]="[0, 1]"
  [lockEndpoints]="true"
  [height]="320"
  [className]="'...'"
  (pointAddedEvent)="onPointAdded($event)"
  (pointRemovedEvent)="onPointRemoved($event)"
  (pointMovedEvent)="onPointMoved($event)"
  (curveChangedEvent)="onCurveChanged($event)"
  (formulaChangedEvent)="onFormulaChanged($event)"
/>
```

- `points` and `formula` are two-way models; `points` is written back sorted by `x`, and
  `formula` is sampled over `xRange` when written.
- `interpolation` is a writable model (`[interpolation]` also works); `lockEndpoints` pins the
  first and last point to the `xRange` bounds and keeps them from being removed.
- Outputs: `pointAddedEvent` (`CurvePoint`), `pointRemovedEvent` (`CurvePoint`), `pointMovedEvent`
  (`{ index, point, previous }`), `curveChangedEvent` (`CurvePoint[]`, 121 samples, not the control
  points) and `formulaChangedEvent` (regenerated or applied LaTeX string).
- `pointAddedEvent` and `pointRemovedEvent` are emitted by the imperative `addPoint` and
  `removePoint` methods; the only canvas gesture is dragging a handle, which emits `pointMovedEvent`.

`points` is `CurvePoint[]` = `{ x: number; y: number }`. The component also
exposes imperative methods: `setPoints(points, { regenerateFormula })`,
`addPoint(x, y)`, `removePoint(index)`, `movePoint(index, x, y)`,
`await applyFormula(latex, { emit })` (`Promise<void>`), `await formulaToPoints(latex)`
(`Promise<CurvePoint[]>`), `generateFormula()`, `resize()`,
`onPointDragEnd(index, pixelX, pixelY)`.

## Behavior contracts

- **ECharts lifecycle**: the chart is initialized in `ngAfterViewInit` (outside
  the Angular zone), resized by a `ResizeObserver` on the wrapper, and disposed
  in `ngOnDestroy` (idempotent). Each render sets up axes and series before
  converting handle positions, and resize recalculates them against the new plot
  rectangle. A failed init leaves the component inert; all render paths no-op
  while `chart` is `null`.
- **Interpolation** (`curve-interpolation.ts`, pure math, unit-testable without
  ECharts): `monotonic` is Fritsch–Carlson monotone cubic Hermite — no overshoot
  beyond control-point y bounds; `linear` is piecewise linear. `curveChangedEvent`
  emits 121 samples across the full x range (not just control points). The
  generated formula is an evaluable LaTeX `cases` piecewise polynomial;
  `curveToLatex` → `await formulaToPoints` round-trips within tolerance.
- **Clamping**: added/moved points clamp to `xRange`/`yRange`; interior points
  cannot cross their neighbours' `x`. Endpoints keep `y` free but `x` pinned
  when `lockEndpoints` is on.
- **Dark mode**: implements `IDecafComponent`; a constructor effect toggles
  `dcf-palette-dark` on the host and re-renders the chart with the palette for
  the active scheme, read from `NgxMediaService.isDarkModeSignal()` — never
  `matchMedia`. Chart colors live in `theme.ts` (`curveEditorTheme`), keyed by
  `'light' | 'dark'` (canvas colors cannot use `dark:` utilities).
- **Palette token chains**: each colour channel (`curveColor`, `handleFill`,
  `handleStroke`) is an ordered token chain (`CurveEditorColorChain`), never a
  hex literal. Every render resolves the three chains once from the host
  computed style through the entry's shared `resolveEChartColorToken`
  (`../echarts-theme.ts`, the same strict resolver the chart base uses): the
  first chain member that resolves wins, `var(--*)` values are dereferenced and
  `oklch(...)` is converted to hex for the canvas. When nothing resolves, the
  terminal palette token renders as a `var(--dcf-color-…)` expression — never
  an unapproved literal colour.
- **Formula model sync (async, lazy compute-engine)**: `@cortex-js/compute-engine`
  is loaded via `import()` on first non-empty `formulaToPoints`/`applyFormula` call
  with the load promise cached (and cleared on failure so retries work). Internal
  writes carry `pointsSource`/`formulaSource` sentinels so the model effects do
  not loop. `applyFormula` updates `formulaSource`, `formulaGenerated`, and
  `formula` synchronously before awaiting the engine, wraps the async work in
  Angular `PendingTasks` (so `fixture.whenStable()` waits for it), and drops the
  result if superseded (`formulaSource !== latex` or a newer call) or if the
  component is destroyed. `await formulaToPoints` samples 21 points and returns
  `[]` for invalid/empty formulas or failed loads (points stay untouched).
- **Formula follows the interpolation** (BUG-23-11-2026-11, deliberate
  divergence from upstream): when `interpolation`, `xRange` or `yRange` changes,
  a formula the component generated from the points is regenerated and emitted
  through `formulaChangedEvent`, so the formula keeps describing the drawn curve. A
  formula the caller supplied through the `formula` model or `applyFormula` is
  kept as it is; the curve is still re-rendered with the new interpolation over
  the sampled points. Upstream only re-renders and keeps a stale formula. The
  flag flips back to "generated" with the next point edit, which regenerates.
- **Model routes**: `interpolation` is a writable `model()` so a render handler
  can update it. `handlers` and `events` are writable registries so the engine
  can run `@uionrender` hooks on this hosted component.
- **Accessibility**: the chart host is `role="img"` with the translated
  `component.curve_editor.chart_label`. The draggable handles are pointer-only;
  a host that must be keyboard-operable provides its own keyboard path (for
  example a formula input bound to `formula`).

## Gotchas (do not regress)

- **Do not bind a ternary through `[class]`** — the wrapper joins
  `curveEditorTheme.root` + `className()` in the `elementClass` getter and binds
  once. Two `[class]` bindings on one element overwrite each other.
- **The chart canvas ignores CSS classes**: palette changes must go through a
  full `setOption(..., { notMerge: true })` re-render, driven by the dark-mode
  effect.
- **Do not put a hex literal back into `theme.ts`**: the three colour channels
  are token chains and `theme.ts` must carry zero hex values; an unapproved
  colour on the canvas is exactly the defect the chains removed. Resolve
  through `resolveEChartColorToken`, never by reading `curveEditorTheme` values
  directly into the option.
- **`renderCurve` runs outside the zone**; never rely on zone-driven CD after
  chart work — template-read signals only (there are none today; state lives in
  models).
- **The interpolation effect regenerates only a generated formula, and only when
  the LaTeX would change**: without the `formulaGenerated` guard a typed formula
  is overwritten, and without the value comparison the first change detection
  emits `formulaChangedEvent` a second time with the same formula.
- `echarts` is aliased to `tools/tests/echarts-mock.ts` by `vitest.config.ts`; the mock
  chart is returned by `vi.mocked(echarts.init)`.

## Tests and story

- Spec: `curve-editor.component.spec.ts` (component, outputs, locking, drag,
  palette token-chain resolution and terminal fallback, dark palette, formula
  regeneration on interpolation change for a generated and for a typed formula)
  and `curve-interpolation.spec.ts` (pure math + LaTeX round-trip).
  Run the scoped charts suite from the repository root:

  ```bash
  npm run test:fast -- --include='**/charts/**/*.spec.ts'
  ```
- Story: `src/charts/components/echarts/curve-editor/curve-editor.stories.ts` — Default, Linear, Formula
  driven, Unlocked endpoints, Custom ranges, Empty, Dark mode.
