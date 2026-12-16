# GenuiMapComponent (`ngx-decaf-genui-map`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The `map` renderer of the gen-ui entry (`src/gen-ui`, `@decaf-ts/for-angular/gen-ui`).
It draws a validated `GenuiMap` node as an offline coordinate map: locations and
routes are projected into a fixed `0 0 100 60` SVG view box, markers and a location
list stay selectable, and the selection is written into the caller-owned
`GenuiBlockState`. The component takes its class hooks from `genuiMapTheme`
(`theme.ts`), implements `IDecafComponent`, carries `@Dynamic()` and follows the
media service's dark palette; its stylesheet compiles the entry's
`_genui-palette.scss` dark mixin. It makes no network request.

## Consumer API

```html
<ngx-decaf-genui-map [node]="node" [state]="state" />
```

| Member | Default | Contract |
| --- | --- | --- |
| `node` | required | Input `GenuiNode` narrowed to `GenuiMap` (`title`, `id`, `locations`, `routes`). |
| `state` | required | Input `GenuiBlockState`; holds the selected location id. |
| `emptyText` | Localized | `map.empty` text rendered when there are no locations. |
| `offlineText` | Localized | `map.offline` note below the list. |
| `canvasLabel` | Localized | `map.canvas` accessible name of the SVG canvas. |
| `selectLabel` | Localized | `map.select` accessible name of the location list. |
| `title` | Computed | Node `title`; renders the optional `figcaption`. |
| `id` | Computed | Node `id`: the block field that stores the selection. |
| `selected` | Computed | Current value of that field (`''` when unset). |
| `points` | Computed | Locations clamped to `GENUI_LIMITS.maxMapLocations`, projected into the view box. |
| `routes` | Computed | Routes clamped to `GENUI_LIMITS.maxMapRoutes` / `maxMapRoutePoints`, as SVG point strings. |
| `select(id)` | - | Writes `id` into the block field named by the node `id`. |
| `className` | `''` | Caller classes appended to the root slot. |
| `uid` | `dcf-genui-map-<generated>` | `IDecafComponent` instance id. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |
| `elementClass` | Computed | Root slot plus caller classes, bound on the `figure`. |

## Offline projection and limits (do not regress)

- Longitude/latitude bounds come from every location and route coordinate; the spans
  fall back to `1` so coincident points never divide by zero.
- X maps into `4..96` and Y into `4..56` of the `0 0 100 60` view box.
- Locations are sliced to `GENUI_LIMITS.maxMapLocations` (50), routes to
  `maxMapRoutes` (8) and each route to `maxMapRoutePoints` (500). An oversized
  payload is clamped, never rejected.
- No style, source, worker or credential field is read; the renderer is offline-only.

## Selection state contract

- `selected()` reads `state.fields()` at the field named by the node `id`; without an
  `id` it stays `''` and clicks do not persist.
- Clicking a marker (`g`) or a location-list `<button>` calls `select(id)`, which writes
  `state.setField(node.id, id)`. The selected marker and list item carry their state
  hooks; selecting the same location again writes the same value (idempotent).
- The list buttons also expose the selection to assistive technology with
  `aria-pressed`; the marker, its `<title>` and the list are the accessible path, the SVG
  is `role="img"`.
- The list options are native buttons, not `ngx-decaf-button`: a selection option is not an
  action control, and the component stylesheet styles it with palette tokens (hairline
  border, 8px radius, hover surface, `:focus-visible` accent ring, selected tint plus accent
  border).

## i18n

Every visible string resolves through the existing `map.empty`, `map.offline`,
`map.canvas` and `map.select` keys. No new key; no raw enum on screen.

## Class and data hook contract (do not regress)

| Slot (`theme.ts`) | Hook | Element |
| --- | --- | --- |
| `root` | `genui-map` | Figure root, joined with `className`. |
| `title` | `genui-map__title` | Optional `figcaption`. |
| `empty` | `genui-empty` | Empty-state paragraph, styled by this component's stylesheet. |
| `canvas` | `genui-map__canvas` | SVG canvas (`viewBox="0 0 100 60"`, `role="img"`). |
| `surface` | `genui-map__surface` | Surface rectangle. |
| `route` | `genui-map__route` | Route polyline. |
| `marker` | `genui-map__marker` | Location marker group (carries the `<title>` label). |
| `markerSelected` | `genui-map__marker--selected` | Selected marker state, flipped by `selected()`. |
| `list` | `genui-map__list` | Location list. |
| `itemSelected` | `genui-map__item--selected` | Selected list button state (tinted surface plus accent hairline), flipped by `selected()`. |
| `note` | `genui-map__note` | Offline note. |

The hooks are the published selector contract: the story `Default` play and the
palette spec query them verbatim.

## Gotchas

- **Never rename the published class hooks.** Consumers and specs select on
  `genui-map*` / `genui-empty`; renaming breaks the wiring, the palette spec and the
  stories.
- **Colors live in the stylesheet, not in `theme.ts`.** The slot values are hook class
  names; the `.scss` resolves colors through `--dsl-g-*` → `--dsw-alias-*` →
  `--decaf-*` → `--dcf-color-*` and compiles `_genui-palette.scss`. A literal hex is a
  palette violation.
- **One class binding per element.** The marker and list-button state classes are
  merged through `[ngClass]` with their base slot; never add a second full-string
  `[class]` binding to the same element.
- **The selected rules must outrank the base rules.** The marker rules have equal
  specificity, so source order decides the winning fill; the list state rule carries both
  classes (`button.genui-map__item--selected`) because the base rule is element-anchored
  and would otherwise win.
- **The dark palette comes from the media service.** The `IDecafComponent` effect
  toggles `dcf-palette-dark` on the host; `:host-context(.dcf-palette-dark)` in the
  compiled stylesheet reacts to it.
- **No `ChangeDetectionStrategy` is added** (program policy); the component relies on
  signal reads in the template.

## Spec

```bash
npm run test:fast -- --include='**/genui-map*.spec.ts' --include='**/genui-palette.spec.ts'
```

`genui-map.component.spec.ts` proves the title/canvas/list/note render, the coordinate
projection, the location/route limits clamps, the selection from state and by click on
markers and list buttons, the empty state, every theme slot through the DOM, the
moved stylesheet's palette mixin and token chain, the `IDecafComponent` surface and
the dark palette reaction. `genui-palette.spec.ts` proves this component's compiled
stylesheet defines all 12 dark `--decaf-*` tokens under `.dcf-palette-dark` and none
outside it.
