# `app-graph-node-edit-modal`

Modal node editor for the graph canvas: Cancel/Save top bar, Settings (disable switch),
optional `if`/`while`/`until` condition section (`app-graph-condition-editor`), input port
rows (`app-graph-port-field`), code validation and timeout for code nodes, manifest
parameter rows and output port rows. Built on the kit standard: `ngx-decaf-button`,
`ngx-decaf-checkbox`, `ngx-decaf-input` and `ngx-decaf-text-area`, with the Tailwind class
map in `theme.ts` and no component stylesheet.

## Consumer API

Opened by `app-graph-node-template` through `ModalController` with component props; the
dismiss role/data carries the `GraphNodeEditResult` patch.

Inputs: `nodeTitle`, `nodeId`, `nodeData` (`GraphDemoNodeData | GraphRendererNodeData`),
`nodeInstance`, `parameterDefs` (manifest non-port parameters), `degraded`,
`degradedReason`. Dismiss: `confirm` with `{ nodeId, inputBindings, outputBindings,
parameters, disabled, metadata? }`, or `cancel` with `null`.

## Behaviour contracts

- `save()` validates code nodes (`validateCode`) and non-empty invalid conditions before
  dismissing; port value modes (`port` / `literal` / `expression` / `template` / `formula`)
  keep the existing value-input-mode contract. Emptying a literal port with a stored binding or
  parameter copy emits `{ mode: 'literal', value: '' }` and the `null` delete sentinel in
  `parameters[portId]` (consumed by `node.update`), so the cleared value survives the save;
  an unset port stays unset.
- Seeding prefers the input binding over a plain `parameters[code]` copy; the code node's
  `metadata.defaultCode` prefill applies only when the instance carries neither a binding nor a
  parameter copy, so a cleared code field stays empty on reopen.
- Model-builder ports (`@uielement("ngx-decaf-model-builder")`) persist their
  structured-output definition on both `inputBindings` and `parameters`.
- Parameter rows apply manifest `visibility` through
  `GraphParameterVisibilityEvaluator`; the boolean/text/textarea control mapping is
  unchanged (`boolean` → checkbox, `textinput` → input, else text area).
- The settings switch is `data-node-disable-toggle="true"` and `[for]="'graph-node-disabled'"`
  (native input id) so existing specs find it; `onDisabledChange` writes the optional
  `disabled` field on the result.
- The degraded notice (`role="status"`) renders when `degraded` is true with
  `degradedReason || label('catalogue_degraded_fallback')`.

## Styling

- Class strings live in `theme.ts` (`graphNodeEditModalTheme`): `content`, `header`,
  `title`, `body`, `section`, `heading`, `hint`, `degraded`, `degradedTitle`,
  `degradedBody`, `settingsRow`, `fields`, `timeoutField`, `errors`, `error`, `warnings`,
  `warning`.
- Light and dark are Tailwind utilities with `dark:` counterparts (driven by
  `html.dcf-palette-dark`); no component SCSS.
- The modal keeps `ion-header`/`ion-content` as the Ionic shell and adds
  `host: { class: 'block h-full' }` so the content fills the modal/story host (the old
  `:host { height: 100% }` rule). The top bar is a Tailwind row inside the header; Cancel is
  a clear kit button, Save the filled primary.
- Form look (n8n NDV): small uppercase section captions, muted 12px hints, roomy kit fields
  with their built-in captions and a 640px centered column.

## Gotchas (do not regress)

- `ion-content` needs the host to carry a height (`block h-full`), otherwise the modal body
  collapses to zero height in a plain host such as Storybook.
- Kit controls are bound one-way (`[checked]` + `(changeEvent)` on checkbox, `[value]` +
  `(valueChange)` on inputs/text areas); never `[(checked)]` on the checkbox (it emits on
  first render).
- The kit select is used with `[disableClear]="true"` where the original Ionic select had
  no clear affordance (condition editor, options, credential, resource locator, page size).
- Deferred to the pending spec round: specs beside this file still select the removed
  `graph-node-edit-modal__*` hook classes and the removed `graph-node-edit-modal.component.scss`
  entry in `src/theme/entry-tokens.spec.ts`.

## Spec and story

`graph-node-edit-modal.stories.ts` beside this file: `conditionNode`,
`codeNodeValueModes`, `genericNode`, `degradedCatalogue`, `booleanAndTextParameters`,
`withOutputPorts`, `literalValueMode`, `darkMode`. Specs:
`graph-node-edit-modal.component.spec.ts`, `graph-node-edit-modal-disable.spec.ts`,
`graph-node-edit-modal-value-modes.spec.ts`, `builder-ui-equivalence.spec.ts`.
