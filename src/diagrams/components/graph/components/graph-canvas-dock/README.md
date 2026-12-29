# `app-graph-canvas-dock`

Floating bottom-left canvas control pill, n8n style: four icon buttons for Fit, Zoom
in, Zoom out and Arrange. Built on the kit standard: `ngx-decaf-button`,
`ngx-decaf-icon` and the kit `ngx-decaf-tooltip` directive, with the Tailwind class
map in `theme.ts` and no component stylesheet.

## Consumer API

Rendered by `app-graph-renderer` inside the canvas; consumers normally do not place
it themselves.

```html
<app-graph-canvas-dock
  [isRunning]="isRunning()"
  (arrangeWorkflowEvent)="onArrangeWorkflow()"
/>
```

Inputs: `isRunning` (disables Arrange while a run is in flight). Outputs:
`arrangeWorkflowEvent` (auto-arrange intent; the host page owns history/autosave).

## Behaviour contracts

- Fit, Zoom in and Zoom out drive `GraphCanvasControlService` (`fitToContent`,
  `zoomIn`, `zoomOut`); Zoom in/out are disabled at the viewport's zoom bounds.
- Arrange emits `arrangeWorkflowEvent`; the renderer forwards it to its host page
  (`GraphRendererComponent.arrangeWorkflowEvent`), and the page commits the layout
  as one history/autosave entry. Arrange is guarded while `isRunning` is true.
- No zoom percentage readout is rendered; the buttons are identified by their
  `aria-label` and the kit tooltip.

## Styling

- Class strings live in `theme.ts` (`graphCanvasDockTheme`): `root`, `divider`,
  `button`, `iconSize`.
- Absolute `bottom-4 left-4` inside the canvas: sits above the bottom-docked run
  console (the canvas shrinks and the pill moves up with it) and clear of the
  bottom-right minimap and the top floating toolbar. Light and dark through `dark:`
  utilities (driven by `html.dcf-palette-dark`); no component SCSS.

## Gotchas (do not regress)

- The pill is positioned relative to the canvas, not the viewport: it must stay
  inside `.graph-renderer__canvas` so opening the run console moves it up.
- Keep it bottom-left: the minimap owns bottom-right and the add-node palette and
  validation banners own the top area.
- Icons must exist in `src/assets/icons-sprites.svg` (`arrows-maximize`, `zoom-in`,
  `zoom-out`, `arrow-autofit-content`).
- Keyboard shortcuts are unchanged and live in `GraphKeyboardShortcutsService`.

## Accessibility

Every icon-only button carries an `aria-label` and a kit tooltip (`ngx-decaf-tooltip`
with `limit: 0` so short labels still show the balloon); disabled zoom bounds use the
native `disabled` property; icons are `aria-hidden` (kit icon default); the group is
a `role="group"` named "Canvas controls".

## Story

`graph-canvas-dock.stories.ts` beside this file: `Default`, `zoomAtMin`,
`zoomAtMax`, `running` and the closing `DarkMode`.
