# GraphLogsWidgetComponent (`app-graph-logs-widget`)

LLM-facing guide for the run console widget. Read this before changing the component.

## What it is

Docked bottom-drawer run log console (DECAF-50 §4.22/D6). It is a pure projection of the
`graphRunLog` singleton signal store (`execution/GraphRunLogStore.ts`): it renders the
streamed `GRAPH_RUN_LOG` entries plus the run-lifecycle lines (created / validated /
validation issues / cancelled) with a header bar of filter presets, a warnings/errors
counter, and collapse / clear / dismiss actions. Built on the kit standard: Tailwind
class map in [`theme.ts`](./theme.ts), `ngx-decaf-button` and `ngx-decaf-icon`; no
component stylesheet.

## Consumer API

Placed by `app-graph-renderer` (`<app-graph-logs-widget />`) inside the
`.graph-renderer__workspace` column below `.graph-renderer__canvas`; it is a flex item, so
raising the console pushes the canvas (and its floating controls) up instead of overlaying
them. Opening, closing or resizing the console never re-frames the canvas: the renderer keeps
its fit padding fixed and does not run `zoomToFit` on console state changes, so the graph
stays where the user left it. The component has no inputs or outputs; the page drives it through `graphRunLog`
(`setOpen`, `setCollapsed`, `setFilter`, `append`, `recordLifecycle`, `clear`, `reset`).

Public members kept for hosts: `theme`, `store`, `raised`, `filterLabels`, `levelOptions`,
`panelHeight`, `setFilter(filter)`, `clearLogs()`, `closeLogs()`, `openLogs()`,
`toggleOpen()`.

## Behavior contracts

- **Open on demand (G3-19)**: closed, the header shows the open handle (`Run log`); it opens
  even with zero entries and shows the empty state (`No run messages yet.`).
- **Collapse**: `raised` is `store.open() && !store.collapsed()`. The drawer is always
  mounted; while lowered it carries `aria-hidden="true"` and `inert`, the toggle has
  `aria-expanded="false"`, the root has no fixed height and the canvas takes the space back.
  Toggling a collapsed-open console raises it without reopening.
- **Resize**: while raised, the top edge carries a focusable `role="separator"` handle
  (`aria-orientation="horizontal"`, `aria-valuenow`/`min`/`max`). Dragging it (pointer
  capture, moving up grows) or the keyboard (ArrowUp grows, ArrowDown shrinks by 16px,
  Home/End jump to bounds) resizes the console between `GRAPH_LOGS_MIN_HEIGHT` (96px) and
  `GRAPH_LOGS_MAX_HEIGHT` (640px); default `GRAPH_LOGS_DEFAULT_HEIGHT` (96px). While the
  handle is hovered, focused or dragged the console top border turns
  `border-t-primary-500 dark:border-t-primary-400` (kit primary; the lighter
  primary-400 step keeps the edge visible on the dark console surface).
- **Filters**: `verbose | info | warn | error` presets call `graphRunLog.setFilter`; the
  active preset is `aria-pressed="true"` and uses the primary light button treatment.
  Filtering hides entries, never drops them.
- **Lifecycle lines**: rendered above the streamed entries even with zero entries; tones
  follow kind (`created`/`validated` info, `validation-issues` warn, `cancelled` error,
  others default).
- **Clear** empties entries and lifecycle lines; **dismiss** closes the console back to
  the handle.
- **Malformed entries**: a missing `level` renders `LOG` and the `debug` tone, a bad
  timestamp renders an empty time; never throws (SAA-767).
- **Accessible names** are the English strings the widget always carried (`Run console`,
  `Collapse run log` / `Open run log`, `Dismiss run console`), bound through the button
  `ariaLabel` input (translated when a key resolves, kept raw otherwise). No
  `graph.editor.*` locale keys were extracted yet.

## Styling

- Class strings live in `theme.ts` (`graphLogsWidgetTheme`): `root`, `borderActive`,
  `resizeHandle`, `header`, `title`, `count`, `actions`, `filters`, `drawer`, `drawerOpen`,
  `drawerClosed`, `bodyScroll`, `body`, `list`, `lifecycleList`, `row`, the row cells,
  `badge`, tone records (`badgeTone`, `messageTone`, `lifecycleBadgeTone`,
  `lifecycleMessageTone`), `time`, `node`, `payload`, `empty` and `iconSize`. Height bounds
  and defaults live in the same file (`GRAPH_LOGS_*_HEIGHT`, `GRAPH_LOGS_RESIZE_STEP`).
- The surface follows the kit terminal block (`ngx-decaf-terminal-emulator` `screen`:
  `rounded-sm` (smallest radius the kit ships), 1px gray border, `bg-white` / `dark:bg-gray-900`, `font-mono! text-sm
  leading-5`, `text-gray-900` / `dark:text-gray-100`); the drawer geometry follows the n8n
  log drawer (36px header via `min-h-(--dcf-control-height)`, 1px column borders, row
  hover wash).
- Controls are `ngx-decaf-button` (`shape="round"` icon actions, `size="small"` filters
  and text actions) with `ngx-decaf-icon` glyphs sized at
  `calc(var(--dcf-control-height)*4/9)`.
- Light and dark are Tailwind utilities with `dark:` counterparts (driven by
  `html.dcf-palette-dark`); no component SCSS.

## DOM and selector contract

- `[data-testid="graph-logs-widget"]` root; `graph-logs-toggle`, `graph-logs-count`,
  `graph-logs-drawer`, `graph-logs-resize-handle`, `graph-logs-handle`, `graph-logs-clear`,
  `graph-logs-dismiss`, `graph-logs-filter-<verbose|info|warn|error>`,
  `graph-logs-entry`, `graph-logs-lifecycle-entry`, `graph-logs-badge`,
  `graph-logs-message`, `graph-logs-empty`.
- Drawer id `graph-logs-body`, referenced by the toggle `aria-controls`.

## Gotchas (do not regress)

- Do not gate the drawer on `entries().length`: the console opens with zero entries and
  renders the empty state.
- The console is a layout participant (flex column under the canvas), never
  `position: absolute`: the canvas must shrink when the console opens.
- The drawer animates through `grid-template-rows` `0fr`/`1fr`; keep the
  `bodyScroll` (`min-h-0 overflow-hidden`) wrapper around the scrollable body and the
  `flex-1 min-h-0` drawer slot or the collapse/height layout breaks.
- `font-mono!` is an important utility on purpose: the global unlayered `*` font rule in
  `variables.scss` beats layered utilities.
- The drawer row cells are flex children: `messageCell` needs `min-w-0` to truncate.
- The resize handle sits fully inside the console top edge (`h-2`); an outward offset
  would be clipped by the root `overflow-hidden`.

## Pending spec round

The owner deferred specs; the following still assert the old hook classes/SCSS and were
not touched:

- `graph-logs-widget.component.spec.ts` selects `.graph-logs*` hook classes.
- `tests/playwright/graph/graph-run.spec.ts` and `graph-run-lifecycle.reported.spec.ts`
  and `graph.i18n-screenshots.spec.ts` select `.graph-logs*`.
- `src/theme/entry-tokens.spec.ts` lists the removed
  `graph-logs-widget/graph-logs-widget.component.scss` among its SCSS files.

## Spec and story

`graph-logs-widget.component.spec.ts` and `graph-logs-widget.stories.ts` beside this
README. Stories: `closedHandle`, `openWithStreamedEntries`, `openLifecycleOnly`,
`openEmpty`, `collapsed`, `errorFilter`, `warningFilter`, `infoFilter`, `verboseFilter`,
`filterNoMatches`, `cancelledLifecycle`, `darkMode`.
