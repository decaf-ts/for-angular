# Graph feature hosts

Dependency-free hosts for components that belong to other entry points. The `/diagrams`
entry point must not import `/code-editor`, so hosts render the concrete component the
application registers through an injection token, or degrade to an Ionic fallback.

| Selector | Token | Fallback |
| --- | --- | --- |
| `ngx-decaf-model-builder` | `GRAPH_MODEL_BUILDER_COMPONENT` | `ion-textarea` with JSON definition text |
| `ngx-decaf-graph-code-editor` | `GRAPH_CODE_EDITOR_COMPONENT` | labelled `ion-textarea` |

## `ngx-decaf-model-builder` (public)

Hosts the graph editor's model-builder component. The selector is shared with the
`/builders` entry's `DcfModelBuilderComponent` (`src/builders/model/README.md`): a template that
imports both classes gets two components for the same tag, so import only one. This host's
`definition` / `structuredOutputMode` inputs apply to the host itself.

```html
<ngx-decaf-model-builder
  [structuredOutputMode]="true"
  [definition]="definition()"
  (structuredOutputChangeEvent)="onDefinitionChange($event)"
/>
```

Inputs: `structuredOutputMode` (default `false`), `definition` (default `null`).
Output: `structuredOutputChangeEvent` (`Record<string, unknown>`).

Behaviour: when `GRAPH_MODEL_BUILDER_COMPONENT` is provided, its component renders and
its `structuredOutputChangeEvent` is forwarded; without it, the fallback textarea shows the
saved `definition` JSON and emits parsed JSON objects on input, or `{ model: raw }` when the
text is not a valid JSON object. Empty text emits nothing.

The host forwards only inputs the registered component declares. `structuredOutputMode` and
`definition` are forwarded to a registered component that declares them; the `/builders`
model builder now declares both, so it receives the saved definition and structured-output
mode and its `structuredOutputChangeEvent` (carrying the rebuilt definition) is forwarded.
Builder inputs such as `preview` and `flavour` are not forwarded.

## `ngx-decaf-graph-code-editor` (internal)

Rendered by `ngx-decaf-graph-code-parameter`, `ngx-decaf-graph-condition-editor` and
`ngx-decaf-graph-port-field`; not placed by screen authors. Inputs: `mode` (`'code'` default,
or `'formula'`), `code`, `placeholder`, `ariaLabel` (default `'Code editor'`), `height` and
`minHeight` (optional CSS heights forwarded to the registered editor in code mode; empty keeps
its 160px default). Output:
`codeChange`. The fallback textarea is one row and auto-growing in formula mode, eight
rows in code mode, and always carries the `ariaLabel`.

Behaviour: when `GRAPH_CODE_EDITOR_COMPONENT` is provided, its component renders and its
edits are forwarded through `codeChange`. The host forwards only inputs the registered
component declares (`mode`, `code`, `placeholder`, `ariaLabel`, and `height`/`minHeight` when
set, go to `DcfCodeEditorComponent`, which declares them all). It subscribes to a `codeChange` output
when the component exposes one, or to the `code` model signal when `code` is a `model()`
whose instance has no `codeChange` property. Typing reaches the host, the value returns
through `[code]` without another emission, and loading or replacing `code` from outside
shows the new value without emitting.

## Gotchas (do not regress)

- Register the concrete components at bootstrap (`provide: GRAPH_MODEL_BUILDER_COMPONENT`
  and `provide: GRAPH_CODE_EDITOR_COMPONENT`, as the demo `app.config.ts` does); the
  hosts fall back silently when the token is unset.
- The model-builder fallback has a fixed `aria-label`; the registered component owns
  its own accessibility.
- Both hosts subscribe to the registered component through the `NgComponentOutlet`
  directive's `componentInstance` after the first render: Angular 21's `NgComponentOutlet` has
  no activation output, and a `(ngComponentOutletActivate)` template binding never fires. The
  model-builder host listens for `structuredOutputChangeEvent`; the code-editor host listens
  for the `codeChange` output or the `code` model signal. Both forward only inputs the
  registered component declares (helpers in `graph-feature-host-helpers.ts`).
- The host element shares the `ngx-decaf-model-builder` tag with the registered builder; the
  builder detects nesting through DI (`MODEL_BUILDER_PARENT`, `skipSelf`), never an ancestor tag
  walk.

## Spec

No unit spec for the model-builder host in this folder; its forwarding, definition round trip and
textarea fallback are proven in `src/builders/public-api.spec.ts`. The code-editor host
subscription, declared-input filtering, cursor/no-loop contract and port-field round trip are
proven in `graph-code-editor-host.component.spec.ts`.
