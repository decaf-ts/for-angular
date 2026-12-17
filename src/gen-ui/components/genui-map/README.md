# GenuiMapComponent (`ngx-decaf-genui-map`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The `map` renderer of the gen-ui entry (`src/gen-ui`, `@decaf-ts/for-angular/gen-ui`).
It draws a validated `GenuiMap` node in one of two modes:

- **Live map** – when `styleUrl` is set, the component loads the MapLibre engine through
  `GenuiAssetLoaderService` (script global, no npm dependency), mounts a real map in a
  fixed-height container and draws one marker per location. Clicking a marker writes the
  selection; selecting a location (marker or list) centers the camera on it.
- **Schematic fallback** – the previous offline renderer, unchanged: locations and routes
  are projected into a fixed `0 0 100 60` SVG view box, markers and the location list stay
  selectable, and the offline note renders below the list. It is the fallback when there is
  no `styleUrl`, no engine, an engine load failure or an engine without the expected global.

The selection is written into the caller-owned `GenuiBlockState`. The component takes its
class hooks from `genuiMapTheme` (`theme.ts`), implements `IDecafComponent`, carries
`@Dynamic()` and follows the media service's dark palette; its stylesheet compiles the
entry's `_genui-palette.scss` dark mixin. The schematic path makes no network request.

## Consumer API

```html
<ngx-decaf-genui-map [node]="node" [state]="state" styleUrl="<style-url>" />
```

| Member | Default | Contract |
| --- | --- | --- |
| `node` | required | Input `GenuiNode` narrowed to `GenuiMap` (`title`, `id`, `locations`, `routes`). |
| `state` | required | Input `GenuiBlockState`; holds the selected location id. |
| `styleUrl` | `''` | Style URL handed to MapLibre. Non-empty activates the live map; empty keeps the offline schematic. A URL string, never markup. |
| `engineUrl` | `''` | Optional absolute MapLibre engine script URL (for example a CDN build). Overrides the configured asset route; empty uses `GenuiAssetLoaderService`'s default. Only read when `styleUrl` is set. |
| `emptyText` | Localized | `map.empty` text rendered when there are no locations. |
| `offlineText` | Localized | `map.offline` note rendered in the schematic fallback and after a failure. |
| `loadingText` | Localized | `map.loading` note rendered while the live map mounts. |
| `canvasLabel` | Localized | `map.canvas` accessible name of the SVG canvas / live map container. |
| `selectLabel` | Localized | `map.select` accessible name of the location list. |
| `title` | Computed | Node `title`; renders the optional `figcaption`. |
| `id` | Computed | Node `id`: the block field that stores the selection. |
| `selected` | Computed | Current value of that field (`''` when unset). |
| `locations` | Computed | Locations clamped to `GENUI_LIMITS.maxMapLocations`, in node order. |
| `points` | Computed | Same locations projected into the schematic view box. |
| `routes` | Computed | Routes clamped to `GENUI_LIMITS.maxMapRoutes` / `maxMapRoutePoints`, as SVG point strings. |
| `mapHost` | Computed | `#mapHost` view child; present only while the live path is active. |
| `mapReady` | `false` | The MapLibre map mounted and received its markers. |
| `failed` | `false` | The last engine attempt failed; the schematic is showing. |
| `showMap` | Computed | `styleUrl` is non-empty and the engine has not failed. |
| `select(id)` | - | Writes `id` into the block field named by the node `id`. |
| `className` | `''` | Caller classes appended to the root slot. |
| `uid` | `dcf-genui-map-<generated>` | `IDecafComponent` instance id. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |
| `elementClass` | Computed | Root slot plus caller classes, bound on the `figure`. |

## Live map and fallback (do not regress)

- The live path is opt-in through `styleUrl`. Without it the component never calls the
  loader and keeps the original offline behaviour (zero network requests).
- The engine comes from `GenuiAssetLoaderService.load('maplibre', engineUrl || undefined)`;
  `GenuiAssetLoaderService` injects the script and resolves the `maplibregl` global.
  `engineUrl` points the same loader at another build (CDN) without adding a dependency.
  The story module is the only place in this repository that uses an external URL.
- MapLibre measures its container, so `theme.map` carries an explicit height; markers are
  native buttons (`theme.pin`) with the location label as accessible name.
- The camera fits every location coordinate after mount (`fitBounds`, `maxZoom` 10) and
  flies to the selected location (`flyTo`, zoom 8).
- Routes render only in the schematic; the live path draws locations.
- Any failure (rejected load, incomplete global, missing container) disposes the partial
  map, sets `failed` and renders the schematic; nothing throws and the render never blocks.

## Offline projection and limits (do not regress)

- Longitude/latitude bounds come from every location and route coordinate; the spans
  fall back to `1` so coincident points never divide by zero.
- X maps into `4..96` and Y into `4..56` of the `0 0 100 60` view box.
- Locations are sliced to `GENUI_LIMITS.maxMapLocations` (50), routes to
  `maxMapRoutes` (8) and each route to `maxMapRoutePoints` (500). An oversized
  payload is clamped, never rejected.

## Selection state contract

- `selected()` reads `state.fields()` at the field named by the node `id`; without an
  `id` it stays `''` and clicks do not persist.
- Clicking a schematic marker (`g`), a live pin or a location-list `<button>` calls
  `select(id)`, which writes `state.setField(node.id, id)`. The selected marker/pin and
  list item carry their state hooks; selecting the same location again writes the same
  value (idempotent).
- The list buttons expose the selection to assistive technology with `aria-pressed`; the
  live pins use the same attribute. The marker, its `<title>` and the list are the
  accessible path, the SVG is `role="img"` and the live container is a labelled `group`.
- The list options are native buttons, not `ngx-decaf-button`: a selection option is not an
  action control, and the component stylesheet styles it with palette tokens (hairline
  border, 8px radius, hover surface, `:focus-visible` accent ring, selected tint plus accent
  border).

## i18n

Every visible string resolves through the existing `map.empty`, `map.offline`,
`map.loading`, `map.canvas` and `map.select` keys. No new key; no raw enum on screen.

## Class and data hook contract (do not regress)

| Slot (`theme.ts`) | Hook | Element |
| --- | --- | --- |
| `root` | `genui-map` | Figure root, joined with `className`. |
| `title` | `genui-map__title` | Optional `figcaption`. |
| `empty` | `genui-empty` | Empty-state paragraph. Every gen-ui node renders `.genui-empty` (entry convention pinned by specs), and the library empty state is card-backed, so this renderer keeps its own bare, token-styled paragraph. |
| `canvas` | `genui-map__canvas` | Schematic SVG canvas (`viewBox="0 0 100 60"`, `role="img"`). |
| `surface` | `genui-map__surface` | Schematic surface rectangle. |
| `route` | `genui-map__route` | Schematic route polyline. |
| `marker` | `genui-map__marker` | Schematic location marker group (carries the `<title>` label). |
| `markerSelected` | `genui-map__marker--selected` | Selected schematic marker state, flipped by `selected()`. |
| `map` | `genui-map__map` | Live MapLibre container (explicit height, framed). |
| `pin` | `genui-map__marker-pin` | Live marker button; label is `aria-label`/`title`. |
| `pinSelected` | `genui-map__marker-pin--selected` | Selected live pin state, flipped by `selected()`. |
| `list` | `genui-map__list` | Location list. |
| `itemSelected` | `genui-map__item--selected` | Selected list button state (tinted surface plus accent hairline), flipped by `selected()` (and mirrored by `aria-pressed`, not by an extra class). |
| `note` | `genui-map__note` | Offline (fallback) or loading (live mount) note. |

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
- **No `maplibre-gl` import.** The engine is a script global loaded by
  `GenuiAssetLoaderService`; only the minimal local interfaces in the component type it.
  Adding the npm package is a dependency decision, not a component fix.
- **The live pins are created imperatively**, so emulated encapsulation never decorates
  them: their stylesheet rules go through `::ng-deep` and MapLibre rewrites the element's
  `aria-label`, which the component restores after `addTo`.
- **The live path must never break the fallback.** All engine work is guarded; a failure
  sets `failed`, which flips `showMap` off and restores the schematic with its note.
- **One class binding per element.** The marker, pin and list-button state classes are
  merged through `[ngClass]` / `classList` with their base slot; never add a second
  full-string `[class]` binding to the same element.
- **The selected schematic rules must outrank the base rules.** The marker rules have equal
  specificity, so source order decides the winning fill; the list state rule carries both
  classes (`button.genui-map__item--selected`) because the base rule is element-anchored
  and would otherwise win.
- **The dark palette comes from the media service.** The `IDecafComponent` effect
  toggles `dcf-palette-dark` on the host; `:host-context(.dcf-palette-dark)` in the
  compiled stylesheet reacts to it.
- **No `ChangeDetectionStrategy` is added** (program policy); the component relies on
  signal reads in the template.
- **The MapLibre stylesheet is the consumer's call.** The engine script renders the map
  without it; a consumer that wants MapLibre's control styling loads `maplibre-gl.css`
  itself (the story does).

## Spec

```bash
npm run test:fast -- --include='**/genui-map*.spec.ts' --include='**/genui-palette.spec.ts'
```

`genui-map.component.spec.ts` proves the title/canvas/list/note render, the schematic
fallback without an engine (loader not called), the coordinate projection, the
location/route limits clamps, the selection from state and by click on markers and list
buttons, the live map with a mocked engine global (container, one pin per location,
selection sync, camera moves, `engineUrl` forwarding), the failure fallback, the empty
state, every theme slot through the DOM, the moved stylesheet's palette mixin and token
chain, the `IDecafComponent` surface and the dark palette reaction.
`genui-palette.spec.ts` proves this component's compiled stylesheet defines all 12 dark
`--decaf-*` tokens under `.dcf-palette-dark` and none outside it.
