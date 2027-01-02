# `ngx-decaf-graph-canvas-rail`

Floating right-side vertical control bar for the graph canvas, n8n style, with the kit
surface radius (`rounded-lg`): five round icon buttons in order — add node, search, sticky
note, inspector panel and AI assistant.
It is the canvas's entry surface for add node, search and sticky note (the former
top-centre palette action pill was removed). Built on the kit standard:
`ngx-decaf-button`, `ngx-decaf-icon` and the kit `ngx-decaf-tooltip` directive, with
the Tailwind class map in `theme.ts` and no component stylesheet.

## Consumer API

Rendered by `ngx-decaf-graph-renderer` inside the canvas; consumers normally do not place
it themselves.

```html
<ngx-decaf-graph-canvas-rail
  [canEdit]="canEditWorkflow()"
  [panelOpen]="dockOpen()"
  [paletteOpen]="paletteOpen()"
  (addNodeEvent)="togglePalette()"
  (searchEvent)="openPalette('commands')"
  (addNoteEvent)="addStickyNote()"
  (panelToggleEvent)="handleDockPanelToggle()"
/>
```

Inputs: `canEdit` (default `true`; disables add-node and sticky-note in read-only
mode), `panelOpen` (default `false`; reflects the inspector dock state),
`paletteOpen` (default `false`; reflects the add-node palette state). Outputs:
`addNodeEvent`, `searchEvent`, `addNoteEvent`, `panelToggleEvent`. The assistant
button is rendered disabled and emits nothing.

## Behaviour contracts

- Presentational only: the host owns the palette, sticky-note and dock state; the
  rail only emits intents.
- Add node and sticky note are disabled when `canEdit` is false; the host still
  guards its own handlers.
- The assistant button is disabled until a chat surface is wired; it carries a
  tooltip explaining that it is unavailable.
- The panel button is a disclosure control: `aria-expanded` mirrors `panelOpen`.
- Dock state: the inspector dock starts collapsed and opens automatically when a node is opened
  for dock inspection (`graphInspection.open`, e.g. retry from failed). Closing it from the rail
  keeps the node selected (`graphInspection.openNodeId()` stays set); opening the same node again
  reopens the dock, and the rail button still toggles it manually. Double-click opens the node
  details dialog instead and never opens the dock.

## Styling

- Class strings live in `theme.ts` (`graphCanvasRailTheme`): `root`, `button`,
  `iconSize`.
- Absolute `right-4` inside the canvas, with its top read from the
  `--graph-rail-top` custom property (default `5rem`); the host no longer sets
  the property, so the rail keeps the `5rem` default clear of the top-right
  controls.
- Light and dark through `dark:` utilities (driven by `html.dcf-palette-dark`); no
  component SCSS.

## Gotchas (do not regress)

- The rail must stay inside `.graph-renderer__canvas` so its positioning follows the
  canvas rather than the viewport.
- The add-node palette is a kit offcanvas with outside-click close (`bgClose`), and
  the rail sits outside it. The add-node button still toggles the palette because
  its click handler flips the state before the document click confirms the outside
  close.
- Icons must exist in `src/assets/icons-sprites.svg` (`plus`, `search`, `note`,
  `layout-sidebar-right`, `sparkles`).
- The rail is the entry surface for add node, search and sticky note; there is no
  top-centre palette action pill any more, so these actions must stay reachable here.

## Accessibility

Every icon-only button carries a translated `aria-label` and a kit tooltip
(`ngx-decaf-tooltip` with `limit: 0`); the add-node and panel buttons expose
`aria-expanded`; disabled controls use the native `disabled` property; icons are
`aria-hidden` (kit icon default); the rail is a `role="group"` named "Canvas tools".

## Story

`graph-canvas-rail.stories.ts` beside this file: `Default`, `readOnly`, `panelOpen`,
`paletteOpen` and the closing `DarkMode`.
