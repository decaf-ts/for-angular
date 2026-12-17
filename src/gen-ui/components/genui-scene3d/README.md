# GenuiScene3dComponent (`ngx-decaf-genui-scene3d`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The `scene3d` renderer of the gen-ui entry (`src/gen-ui`, `@decaf-ts/for-angular/gen-ui`).
A `scene3d` node carries a scene title, up to `GENUI_LIMITS.maxMeshes` meshes
(`box`/`sphere`/`cone`/`cylinder`/`torus`, each with optional size, position, rotation and
scale), an optional `background` color and an optional `ambient` light intensity. The
component loads the Three.js engine lazily through `GenuiAssetLoaderService`, builds one
scene with an ambient and a directional light plus a fixed-perspective camera, renders a
single frame and replaces the host children with the renderer canvas. The component takes
its class hooks from `genuiScene3dTheme` (`theme.ts`), implements `IDecafComponent`, carries
`@Dynamic()` and follows the media service's dark palette; its stylesheet compiles the
entry's `_genui-palette.scss` dark mixin.

## Consumer API

```html
<ngx-decaf-genui-scene3d [node]="node" />
```

| Member | Default | Contract |
| --- | --- | --- |
| `node` | required | Input `GenuiNode` carrying the validated `GenuiScene3D` payload. |
| `host` | - | Public `viewChild` of the `div#host` that receives the renderer canvas. |
| `failed` | `false` | Signal; `true` when the engine load or the render threw. |
| `failureText` | `scene3d.failed` | Localized failure paragraph resolved at construction. |
| `title` | - | Callable reader of `node.title`; feeds the caption and the `aria-label`. |
| `ngOnDestroy` | - | Disposes the renderer and clears it. |
| `uid` | Generated | `IDecafComponent` instance id (`dcf-genui-scene3d-<random>`). |
| `className` | `''` | Caller classes appended to the root slot. |
| `elementClass` | Computed | Root slot plus caller classes, bound on the host div. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

## Render contract (do not regress)

- **Lazy engine.** `render` awaits `assets.load('three')`; no engine code is bundled and no
  asset is fetched by the spec (the spec and the story inject a stub loader).
- **Geometry.** The mesh list is sliced to `GENUI_LIMITS.maxMeshes` (5). The five shape
  branches keep their constructor arguments: box `(sx, sy, sz)`, sphere `(s, 24, 16)`,
  cone `(sx, sy, 24)`, cylinder `(sx, sx, sy, 24)`, torus `(sx, max(0.1, sy / 4), 16, 48)`.
- **Transforms.** Default position is `[index * 1.6 - (count - 1) * 0.8, 0, 0]`, default
  rotation `[0, 0, 0]`, default scale `[1, 1, 1]`; a numeric `size`/`scale` expands to a
  tuple and an explicit tuple is used as given.
- **Frame.** A `Scene`, a `Color` background when `background` is a string, a
  `PerspectiveCamera(45, width / height, 0.1, 1000)` at z 6 looking at the origin, a
  `WebGLRenderer({ antialias: true, alpha: true })`, an ambient light clamped to `0..2`
  (default `0.8`), a directional light `1.1` at `(3, 4, 6)`, one `renderer.render` and
  `failed` cleared. Dimensions fall back to 320 by 280 and are clamped to at least 1.
- **Failure.** A rejected load or a render error sets `failed` and the template swaps to
  the localized `scene3d.failed` paragraph with no canvas.
- **Disposal.** `ngOnDestroy` calls `renderer.dispose()` and nulls the field; the spec
  proves it.
- **Numeric colors.** `0xffffff` (lights) and `0x6c8cff` (material) are Three engine data,
  not CSS color literals; they stay in the component.

## Class and data hook contract (do not regress)

| Hook | Element |
| --- | --- |
| `genui-scene` | Canvas host div, joined with `className`, `role="img"` and the title `aria-label` fallback `'3D scene'`. |
| `genui-scene__title` | Optional title `figcaption`. |
| `genui-empty` | Localized failure paragraph. |

The hooks are the published selector contract: the component spec and the story `play`
functions query them verbatim.

## Gotchas

- **Never rename the published class hooks.** Consumers, the component spec and the story
  plays select on `genui-scene*`/`genui-empty`; renaming breaks them.
- **The stylesheet owns layout plus the title, stage and failure steps.** It resets the host
  to a block, sets the caption at 0.85rem/600 from the text token, keeps the 280px stage on
  `--dcf-radius-md` with `overflow: hidden` and a surface-alt fill (the canvas is
  alpha-rendered, so the stage carries its own surface step in dark mode), and gives
  `.genui-empty` the muted/surface tokens at 0.8rem on `--dcf-radius-sm`. Every color resolves
  through the `--dsl-g-*`/`--decaf-*` chains (dark palette from the `_genui-palette.scss`
  mixin), so a literal hex is a palette violation, and the Three numeric colors above are
  engine data.
- **The dark palette comes from the media service.** The `IDecafComponent` effect toggles
  `dcf-palette-dark` on the host; `:host-context(.dcf-palette-dark)` in the compiled
  stylesheet reacts to it (asserted by the spec and the gen-ui palette contract spec).
- **`host` is public.** The injected `ElementRef` used by the dark toggle is a separate
  member; do not replace the `viewChild` with it.
- **A node change re-renders into the same host.** The effect reads `node()`; the previous
  canvas is replaced, and the previous renderer is not disposed until destroy.

## Spec

```bash
npm run test:fast -- --include='**/genui-scene3d*.spec.ts' --include='**/genui-palette.spec.ts'
```

`genui-scene3d.component.spec.ts` proves the canvas render and engine calls, the
background/ambient values, the `maxMeshes` cap, the five geometry branches and the default
transforms, the localized failure state with no canvas, disposal on destroy, the node-change
re-render, the title/aria fallback, the Portuguese failure, the three theme slots, the
`IDecafComponent` surface and dark reaction, and the renderable registration.
`genui-palette.spec.ts` proves this component's compiled stylesheet defines all 12 dark
`--decaf-*` tokens under `.dcf-palette-dark`.
