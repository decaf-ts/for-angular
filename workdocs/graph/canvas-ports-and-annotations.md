# Canvas Ports, Boundaries & Annotations

The graph editor projects the canonical `GraphWorkflowDocument` onto the
ng-diagram canvas. Document identities never change to satisfy a canvas
constraint: port handles, boundary positions, and sticky notes are translated
at the projection/ingest boundary and stored in their canonical form.

## Canvas port-id disambiguation

A node may declare an input and an output with the same handle id (for example
`core.flow.log` declares `value` in both directions). ng-diagram needs a unique
handle per side, so the projection adds a canvas-only suffix to the **output**
handle:

- `graphCanvasPortIdOfHandle(resolved, handle, side)` maps a document handle to
  the canvas id. Only a `source` endpoint whose handle is declared as an output
  **and** as an input on the same node gets `GRAPH_CANVAS_OUTPUT_PORT_SUFFIX`
  (`__out`). `target` and `connection` endpoints, non-colliding outputs, and
  unresolved/ghost nodes keep the document handle unchanged.
- `graphDocumentHandleOfCanvasPortId(resolved, canvasPortId)` strips the suffix
  back to the canonical handle on ingest; an unrecognized or non-colliding id is
  returned unchanged.
- `graphResolvedNodeManifestOf` treats ghost nodes as unresolved, so a ghost's
  ports always keep their document ids.

Because the suffix is canvas-only, workflow documents, edges, bindings, and
saved snapshots keep the original `property`/`path`; serialization never leaks
the `__out` marker.

## Boundary projection

Workflow inputs and outputs are projected as dedicated boundary nodes rather
than document members:

- Each workflow input port projects as an `input-<portId>` canvas node; each
  output port projects as `output-<portId>` (`graphWorkflowDocumentBoundaryNodeIdsOf`).
- Dragging a boundary commits its position to `document.ui.boundaryPositions`
  on drag-end, so the position survives a re-projection and keeps its
  connection. Unpositioned boundaries fall back to the deterministic layout
  (inputs stacked on the left, the output boundary placed at the member graph's
  right edge).
- Edge endpoints that target a boundary canvas id resolve to a workflow-scoped
  `GraphEndpoint` (`{ scope: "workflow", port }`) in the mutation translator,
  not to a `GraphNodeInstance`.

## Canvas annotations (sticky notes)

Sticky notes are document-carried UI artifacts stored under
`document.ui.annotations` (`GraphCanvasAnnotation`, `type: "sticky-note"`).
They are editable while the editor owns the document and are ignored by the
engine, so they never affect validation, fingerprints, or execution.

- Mutations are ordinary document commands: `annotation.add`,
  `annotation.update`, `annotation.remove`, and `annotation.move`
  (`GraphDocumentCommands`/`GraphWorkflowDocumentStore`). The store exposes
  `addAnnotation`/`updateAnnotation`/`removeAnnotation`/`moveAnnotation`; the
  renderer's overlay projects canvas-space notes into pixels and commits a move
  once, on pointer-up.
- A fresh note uses `GRAPH_CANVAS_ANNOTATION_DEFAULT_SIZE` (240 × 150) and
  `GRAPH_CANVAS_ANNOTATION_DEFAULT_COLOR`; ids are derived from a `sticky-note`
  base with a `-2`, `-3`, … fallback.
- Reading is defensive: malformed entries are dropped so a corrupt document
  cannot break the canvas, and the stored value is cloned before use.

## Floating canvas controls

`GraphCanvasControlService` is the root-scoped bridge between the renderer
(which owns the ng-diagram viewport) and the floating toolbar (which is
projected content and cannot inject the renderer-scoped viewport service). The
renderer registers a `GraphCanvasController`; the toolbar drives `zoomIn`,
`zoomOut`, `fitToContent`, and reads `scale`/`zoomPercent`/`canZoomIn`/
`canZoomOut`. Expand/collapse-all is presentation-only: it toggles contextual
port detail across every node and never changes the document.

## Connection direction disambiguation

When a handle exists in both directions on the same node, the mutation
translator resolves the port on the side the gesture uses: a `source` endpoint
resolves the output declaration, a `target` endpoint resolves the input
declaration, and a `connection` endpoint resolves either. That prevents an edge
drawn from the output face of `core.flow.log:value` from being validated
against the input declaration (and vice versa). Connection validation remains an
optimistic client convenience; the backend gate stays authoritative.
