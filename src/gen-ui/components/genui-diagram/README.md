# GenuiDiagramComponent (`ngx-decaf-genui-diagram`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The `diagram` renderer of the gen-ui entry (`src/gen-ui`, `@decaf-ts/for-angular/gen-ui`).
It draws a validated `GenuiDiagram` node as an SVG architecture diagram: background zones,
routed connectors with optional labels, and node boxes with fitted label lines, sub lines and a
corner tag. Geometry is delegated to `layoutDiagram` (`src/gen-ui/diagram-layout.ts`). The
component takes its class hooks from `genuiDiagramTheme` (`theme.ts`), implements
`IDecafComponent`, carries `@Dynamic()` and follows the media service's dark palette; its
stylesheet compiles the entry's `_genui-palette.scss` dark mixin.

## Consumer API

```html
<ngx-decaf-genui-diagram [node]="node" />
```

| Member | Default | Contract |
| --- | --- | --- |
| `node` | required | Input `GenuiNode`; the `diagram` payload. |
| `emptyText` | Localized `diagram.empty` | Public field rendered when there are no nodes. |
| `title` | `undefined` | Computed; the optional heading (figcaption) and the svg accessible name. |
| `variant` | `'light'` | Computed; the `data-variant` attribute value. |
| `layout`, `boxes`, `edges`, `viewBox`, `zones` | Computed | The `layoutDiagram` result, its boxes and routed edges, the viewBox string and the positioned zones. |
| `styleFor(type)` | - | Public method; resolves `{ fill, stroke }` palette token expressions for a category, defaulting unknown types to `backend`. |
| `className` | `''` | Caller classes appended to the root slot. |
| `uid` | `dcf-genui-diagram-<generated>` | `IDecafComponent` instance id. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |
| `elementClass` | Computed | Root slot plus caller classes. |

## Layout delegation

`layoutDiagram(nodes, edges)` owns every geometric decision: it fits each node to its text
(CJK/full-width aware), keeps explicit `x`/`y`/`w`/`h`, auto-places coordinate-less nodes without
overlap, and routes each connector around occupied boxes (straight or orthogonal with rounded
corners) with a label anchor on the longest segment. The component never computes a coordinate;
it only slices the payload, styles categories and renders the result.

## Category types and `styleFor`

Seven categories: `focal` (accent), `backend` (tint + accent), `store` (success), `external`
(warning), `input` (primary), `optional` (neutral) and `security` (danger). Every `styleFor`
entry is a palette token expression (`--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` →
`--dcf-color-*`); a type outside the map resolves exactly like `backend`. The focal label ink
is the contrast-white token so it stays readable on the accent fill.

## Variant, limits and i18n

- `variant` is a free-form model string rendered as `data-variant`; it defaults to `light` and
  does not change the palette by itself (the dark palette follows the media service).
- Nodes are sliced to `GENUI_LIMITS.maxDiagramNodes` (9), edges to `maxDiagramEdges` (12) and
  zones to `maxDiagramZones` (3); an oversized payload is clamped, never rejected.
- Zones render only when they declare explicit `x` and `y`; `w`/`h` default to 100/60.
- The only visible chrome string is the empty state, `diagram.empty`; the svg accessible name is
  the node title or the literal `diagram`.

## Class and data hook contract (do not regress)

| Slot (`theme.ts`) | Hook | Element |
| --- | --- | --- |
| `root` | `genui-diagram` | Figure root, joined with `className`; carries `data-variant`. |
| `title` | `genui-diagram__title` | Optional `figcaption`. |
| `empty` | `genui-empty` | Localized empty-state paragraph. |
| `zone` | `genui-diagram__zone` | Background zone group (`rect` + `text`). |
| `edge` / `edgeLabel` | `genui-diagram__edge` / `__edge-label` | Routed connector (`data-kind`) and its label. |
| `node` | `genui-diagram__node` | Node group (`data-type`). |
| `label` / `sub` / `tag` | `genui-diagram__label` / `__sub` / `__tag` | Fitted label lines, sub lines and corner tag. |

Data hooks: `data-variant` (figure), `data-kind` (edge), `data-type` (node). The svg carries
`role="img"` with the title-based `aria-label`.

## Gotchas

- **Never rename the published class hooks or the data attributes.** The component spec and the
  story plays select on `genui-diagram*` / `genui-empty` / `data-variant` / `data-kind` /
  `data-type` verbatim.
- **Colors live in the stylesheet and in the `styleFor` token map, not in `theme.ts`.** `theme.ts`
  carries class slots only; a literal hex in either place is a palette violation.
- **The template keeps the literal hook class next to the theme binding.** The mechanical
  contract gate greps the literal hook in the template; the theme binding is the runtime source.
  Do not drop either one.
- **`styleFor` stays public.** The template and the spec call it; `TYPE_STYLE` stays local.
- **The diagram is not part of `GenuiModule`.** It is exported by the entry point and imported
  directly by `GenuiNodeComponent`; adding it to the NgModule is an unrequested public API change.
- **No `ChangeDetectionStrategy` is added** (program policy). The renderer does not fetch,
  persist or seed anything; `node` is caller supplied.

## Spec

```bash
npm run test:fast -- --include='**/genui-diagram*.spec.ts' --include='**/genui-palette.spec.ts'
```

`genui-diagram.component.spec.ts` proves the empty state and variant attribute, the svg accessible
name, zones, edges with their kinds and labels, every node category with label/sub/tag lines, the
`styleFor` palette expressions and `backend` fallback, the render caps, every theme slot through
the DOM, the `IDecafComponent` surface, the dark palette reaction and the palette-only stylesheet.
`genui-palette.spec.ts` proves this component's compiled stylesheet defines all 12 dark
`--decaf-*` tokens under `.dcf-palette-dark` and none outside it.
