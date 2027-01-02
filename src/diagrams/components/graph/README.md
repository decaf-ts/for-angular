# Graph internal parts

Parent-rendered components of the graph editor. None of these selectors is placed by a
screen author: each one is mounted by `ngx-decaf-graph-renderer`, its node templates, its edit
surfaces or the parameter renderer registry. For the placed components see the folder
READMEs for `ngx-decaf-graph-renderer` (entry README), `ngx-decaf-graph-toolbar`,
`ngx-decaf-graph-headerbar`, `ngx-decaf-graph-home`, `ngx-decaf-graph-sidebar-menu`,
`ngx-decaf-graph-templates-gallery` and `ngx-decaf-graph-engine-workflow-picker`.

## Canvas templates and overlays

| Selector | Rendered by | Role |
| --- | --- | --- |
| `ngx-decaf-graph-node-template` | `ngx-decaf-graph-renderer` node template map | Member node tile in the kit standard (flat n8n look): brand/kit icon centred, name below, status mark, flat borderless icon action row (disable, pin, delete, "..." actions menu) outside above the tile, port dots with chip labels, D-shaped entry nodes (triggers); double-click or Enter opens the node details dialog (`ngx-decaf-dialog` with `ngx-decaf-graph-node-view`; the switch node keeps its dedicated cases modal before it has run) without opening the inspector dock. Right click on the node opens the same actions as an `ngx-decaf-context-menu` (disable/enable, pin/unpin, delete in danger style). See [its README](./components/graph-node-template/README.md). |
| `ngx-decaf-graph-boundary-node-template` | `ngx-decaf-graph-renderer` node template map | Workflow input/output boundary badge with ports, delete and open-editor activation. |
| `ngx-decaf-graph-ghost-node-template` | `ngx-decaf-graph-renderer` node template map | Placeholder for loop/switch expansion; requests the node palette with Enter or Space. |
| `ngx-decaf-graph-edge-template` | `ngx-decaf-graph-renderer` edge template map | Edge line with run-state modifier classes and optional label; editing is out of scope. |
| `ngx-decaf-graph-logs-widget` | `ngx-decaf-graph-renderer` template | Docked, filterable run console over the `graphRunLog` store. |
| `ngx-decaf-graph-canvas-rail` | `ngx-decaf-graph-renderer` template | Floating right-side vertical control bar (add node, search, sticky note, inspector panel, assistant); the canvas's entry surface for those actions. Emits intents to the renderer. See [its README](./components/graph-canvas-rail/README.md). |
| Sticky-note annotation overlay | `ngx-decaf-graph-renderer` template | Canvas annotations from `document.ui.annotations`, each in a positioned shell: drag header, transparent textarea (native browser menu kept via `data-dcf-native-context-menu`; the stored `annotation.color` tints the note surface, ink and hairline edge, with light ink on dark fills and a deepened fill in the dark palette), and — on editable documents only — a flat borderless icon toolbar (delete, palette and "..." actions menu) opening a kit dropdown swatch popover (7 colour presets plus a custom native colour input) and eight resize handles (edges and corners, pointer and arrow keys, zoom-aware deltas, 150×80 canvas-unit minimum). Right click on a note and its "..." button open the same `ngx-decaf-context-menu` (colour presets submenu with radio check plus custom colour, delete in danger style). Every label is a `graph.editor.annotations.*` locale key; the stored shape stays `GraphCanvasAnnotation` (size optional on read, defaulting to 240×150). |
| `ngx-decaf-offcanvas` | `ngx-decaf-graph-renderer` template | Add-node palette host: non-fullscreen right slide panel (`width="22rem"`, `overlay=false`, `escClose`, `bgClose`) from the kit, so the offcanvas owns the dialog chrome, close button, Escape, outside click and focus restore. Its projected content renders the n8n-style views from the typed navigation model in `graph-node-picker.ts` — `trigger` (first-run triggers plus "Other ways…"), `next` ("What happens next?" categories plus "Add another trigger"), `category` (back + category entries), `other-ways` (all categories) and `commands` (Cmd/Ctrl+K command palette). The header carries the back button before the title only when the view has history (including a command that advanced to the node view, so back returns to the command list) and the keyboard button beside the close button; the keyboard button sizes like the close button and toggles the kit `ngx-decaf-dropdown` anchored to it with the keyboard shortcut rows (semantic `<kbd>` key caps) instead of an inline box; the button and dropdown share a `relative` header wrapper so the dropdown's `right-0 mt-2` CSS places it below and right-aligned to the button (declare the dropdown beside its trigger, never elsewhere in the renderer: the overlay helper reads the panel's CSS position to derive the auto placement and gap). Escape closes the shortcuts dropdown first (returning focus to the keyboard button) and only closes the offcanvas on the next press; `?` opens the dropdown once the offcanvas slide has settled so it anchors to the final header button position. The search is the kit `ngx-decaf-searchbar` (own icon and clear; controlled through the inherited `value` model) and returns its own `searchEvent`; catalogue notices use `ngx-decaf-alert`, empty steps and empty searches use `ngx-decaf-empty-state`, group captions and the subtitle use `ngx-decaf-card-meta`/`ngx-decaf-card-subtitle`, and every row, back, favourite and retry control is `ngx-decaf-button`/`ngx-decaf-icon`. Every row (including command rows, with a leading Tabler icon and a description) stays a custom button composition because the kit list (`ngx-decaf-list`) is repository-bound and `ngx-decaf-list-item` is an Ionic CRUD item without a trailing action or drill-down slot; the trailing hairline is an `<hr>`. Category rows only appear when non-empty; favourites stay as the per-row star. Every label is a `graph.editor.palette.*` locale key. |
| `ngx-decaf-graph-canvas-dock` | `ngx-decaf-graph-renderer` template | Floating bottom-left canvas control group (Fit, Zoom in, Zoom out). See [its README](./components/graph-canvas-dock/README.md). |
| Empty-canvas context menu | `ngx-decaf-graph-renderer` template | Right click on the empty canvas wraps `ng-diagram` in `ngx-decaf-context-menu` with the editor's existing actions: Add node, Add sticky note, Search commands, Fit view, Auto-arrange graph, Expand all nodes and Collapse all nodes (editing rows disabled when the document is read-only; Auto-arrange disabled while a run is in flight). The canvas fills `--gx-canvas-bg`, the kit gray-100 in light mode so the dots background stays visible; dark keeps the deeper mix. |
| `ngx-decaf-graph-node-inspection` | `ngx-decaf-graph-renderer` template | Node split view with parameters, settings, docs and output tabs, shown in the inspector dock for `graphInspection.openNodeId()` (opened by the dock's own intent, no longer by double-click); emits `retryEvent`. |
| `ngx-decaf-graph-node-view` | `ngx-decaf-graph-renderer` template, inside `ngx-decaf-dialog` | n8n-style three-column node details view (input · node settings · output) shown when `graphInspection.dialogNodeId()` is set (double-click / Enter on a member node or boundary badge); resizable/movable center column, keyboard separators, per-pane-type `localStorage` widths and stacked layout below 900px; shared run-view state lives in `components/graph-node-shared/graph-node-inspection-state.ts`. See [its README](./components/graph-node-view/README.md). |
| `ngx-decaf-graph-io-viewer` | `ngx-decaf-graph-node-inspection` and `ngx-decaf-graph-node-view` panes | Read-only JSON, table, schema, raw and binary viewer with cap, search and download. |

## Node editing

| Selector | Rendered by | Role |
| --- | --- | --- |
| `ngx-decaf-graph-node-inline-editor` | `ngx-decaf-graph-node-inspection` and `ngx-decaf-graph-node-view` | Inline CRUD center pane; emits `savedEvent` with a `GraphNodeEditResult` patch. Its port fields and condition editor are created anew for each node (tracked by node id), and the condition editor exists only for `core.flow.if`, `core.loop.while` and `core.loop.until` nodes: both follow the open node's kind on screen and in what `savedEvent` carries, so changing node in the split view never shows or saves the previous node's state. |
| `ngx-decaf-graph-workflow-input-editor` | `ngx-decaf-graph-node-inspection` and `ngx-decaf-graph-node-view` | Boundary CRUD control bound to the renderer's workflow-input `FormGroup`. |
| `ngx-decaf-graph-node-edit-modal` | node template via `ModalController` | Modal node editor; dismiss data is the `GraphNodeEditResult`. |
| `ngx-decaf-graph-switch-edit-modal` | node template via `ModalController` | Switch case editor; dismiss data is the `GraphSwitchEditResult`. |
| `ngx-decaf-graph-condition-editor` | edit modal, switch modal, inline editor | Graphical or code condition editor; emits `conditionChange` and `portDelegatedChange`. |
| `ngx-decaf-graph-port-field` | edit modal and inline editor | Port value/mode editor, preview and output split; hosts `ngx-decaf-graph-code-editor` and `ngx-decaf-model-builder`. |

## Canvas load behavior

`ngx-decaf-graph-renderer` auto-arranges a document when it opens it (initial seed and
loaded workflow documents): once `ng-diagram` is initialized and every projected
node plus at least one port is measured, it calls the same `arrangeWorkflow` path
as the toolbar Arrange button, then fits the viewport. The layout is forced even
when the document carries saved positions; the automatic run does not mark the
document store dirty and records no history/undo step. A newer load, a document
version change (user edit) or teardown cancels a pending run, so it never loops
or fights later drags. The arrange is skipped while a run is in flight or its
results are active (`isRunning` / `executionActive`), checked when
scheduling, right before arranging and through the arrange abort predicate
after the layout computes: a run started while the layout is in flight makes
`GraphWorkflowDocumentStore.arrange` drop the stale moves (no `node.moves`
dispatched, routes cleared) and the renderer apply no routes, node updates or
fit. An `?autorun` load awaits
`whenLoadArrangeSettled()` before starting the run, so the graph still opens
arranged when the canvas measures in time. The canvas stays visually hidden (still
measurable) until that load-time arrange settles, whatever its outcome, or until a
10 s watchdog reveals it when the arrange promise never settles; the toolbar Arrange
action never hides it. Undo/redo and replay restores keep
their positions, and the arranged manual edge routes survive the load-time
reconciles until the next user edit clears them.

## Schema-driven parameter renderers

`ngx-decaf-graph-parameter-field` dispatches by parameter type through
`GraphParameterRendererRegistry` and renders the label, description and first error.
The renderers it mounts are `ngx-decaf-graph-boolean-parameter`, `ngx-decaf-graph-code-parameter`,
`ngx-decaf-graph-collection-parameter`, `ngx-decaf-graph-credential-parameter`,
`ngx-decaf-graph-expression-parameter`, `ngx-decaf-graph-generic-parameter`,
`ngx-decaf-graph-hidden-parameter`, `ngx-decaf-graph-notice-parameter`, `ngx-decaf-graph-number-parameter`,
`ngx-decaf-graph-object-parameter`, `ngx-decaf-graph-options-parameter`,
`ngx-decaf-graph-resource-locator-parameter` and `ngx-decaf-graph-text-parameter`. They share
`parameter` (required), `value`, `disabled`, `context` inputs and `valueChange`,
`errorChangeEvent` outputs. `ngx-decaf-graph-hidden-parameter` renders nothing; notices render
read-only text; collection and object rows recurse through `ngx-decaf-graph-parameter-field`.

## Unused shell

`ngx-decaf-graph-chat` is a stubbed shell: its template is empty and its state members
are commented out, so it renders nothing. The library ships no chat UI component.

## Specs

Each folder carries its component spec (`*.component.spec.ts`) and story beside the
component; run the affected specs with `npm run test:fast -- --include='<spec path>'`.
