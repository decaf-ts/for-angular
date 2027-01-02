# `ngx-decaf-graph-canvas-dock`

Floating bottom-left canvas control group, n8n style, with the kit surface radius
(`rounded-lg`): three icon buttons for Fit, Zoom in and Zoom out. Built on the kit standard:
`ngx-decaf-button`, `ngx-decaf-icon` and
the kit `ngx-decaf-tooltip` directive, with the Tailwind class map in `theme.ts` and
no component stylesheet.

## Consumer API

Rendered by `ngx-decaf-graph-renderer` inside the canvas; consumers normally do not place
it themselves.

```html
<ngx-decaf-graph-canvas-dock />
```

No inputs or outputs. Arrange lives in `ngx-decaf-graph-toolbar` (left history cluster).

## Behaviour contracts

- Fit, Zoom in and Zoom out drive `GraphCanvasControlService` (`fitToContent`,
  `zoomIn`, `zoomOut`); Zoom in/out are disabled at the viewport's zoom bounds.
- No zoom percentage readout is rendered; the buttons are identified by their
  `aria-label` and the kit tooltip.

## Styling

- Class strings live in `theme.ts` (`graphCanvasDockTheme`): `root`, `button`,
  `buttonTheme`, `iconSize`. The dock is a `rounded-lg p-0.5` cluster; its buttons
  override the kit round shape with a concentric `rounded-md` corner (`buttonTheme`,
  same approach as `graph-toolbar`'s `clusterButtonTheme`) so hover/active
  backgrounds follow the inner radius, keeping the button box size.
- Absolute `bottom-4 left-4` inside the canvas: sits above the bottom-docked run
  console (the canvas shrinks and the dock moves up with it) and clear of the
  bottom-right minimap and the top floating toolbar. Light and dark through `dark:`
  utilities (driven by `html.dcf-palette-dark`); no component SCSS.

## Gotchas (do not regress)

- The dock is positioned relative to the canvas, not the viewport: it must stay
  inside `.graph-renderer__canvas` so opening the run console moves it up.
- Keep it bottom-left: the minimap owns bottom-right and the add-node palette and
  validation banners own the top area.
- Icons must exist in `src/assets/icons-sprites.svg` (`arrows-maximize`, `zoom-in`,
  `zoom-out`).
- Keyboard shortcuts are unchanged and live in `GraphKeyboardShortcutsService`.

## Accessibility

Every icon-only button carries an `aria-label` and a kit tooltip (`ngx-decaf-tooltip`
with `limit: 0` so short labels still show the balloon); disabled zoom bounds use the
native `disabled` property; icons are `aria-hidden` (kit icon default); the group is
a `role="group"` named "Canvas controls".

## Story

`graph-canvas-dock.stories.ts` beside this file: `Default`, `zoomAtMin`, `zoomAtMax`
and the closing `DarkMode`.
