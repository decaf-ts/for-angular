# Editor Side Panels & Typed Workflow Inputs

The workflow inputs and the run result live in the inspector dock on the right of
the canvas, in its **Parameters** and **Output** tabs, when no node is open for
dock inspection. The inputs form is the source of typed, drag-to-canvas input
boundaries.

## Inspector dock

The dock is a flex sibling of the canvas, so it never overlays the diagram. It
starts collapsed, is toggled by the canvas rail and can be resized or expanded:

- The canvas re-fits when the dock opens, closes, resizes or changes tab. Re-fits
  are debounced (300 ms) so the layout settles before the canvas zooms.
- The `zoomToFit` padding is fixed (24 px, 88 px at the bottom). The run console
  never re-frames the canvas.
- At 1100 px and below the dock width is no longer measured from the layout.

The loaded canonical document is authoritative for both tabs: the inputs form
is built from the document's declared input ports — even when it declares zero
inputs, the decorated demo root's fields never leak in — and the Run result
labels come from the document's declared output ports (e.g. `collected`)
instead of the demo root's ports. Port fields merge their validators with the
decorated workflow model's fields (a required port adds the required validator).

## Typed drag-to-canvas inputs

Every input field header is both a **drag handle** and a **place button**:

- Dragging a field onto the canvas moves that input's boundary node to the drop
  point. The drag carries the field path as
  `application/x-graph-workflow-input` (with a `text/plain` fallback), the
  canvas shows a drop highlight and a `copy` drop effect while eligible, and the
  drop converts client coordinates to flow coordinates through the diagram
  viewport service (with a canvas-relative fallback).
- The `+` button places the boundary node at a default position inside the fit
  padding.

The control each field renders is derived from the port's declared value schema,
so the form always matches the engine's expected input type:

| Schema | Control |
| --- | --- |
| `number`, or a model named `number`/`integer`/`float`/`double`/`bigint` | number input |
| `boolean` (type or model name) | checkbox |
| string with a date/time `format`, or a `date` model | date input |
| `array`, `object`, `any`, or a model named `array`/`object`/`any`/`map`/`set`/`collection` | textarea (JSON) |
| anything else | text input |

Expression/template values (`GraphValueTemplate`) keep their dedicated editor —
see [Graph Value Parameters](./value-parameters.md).
