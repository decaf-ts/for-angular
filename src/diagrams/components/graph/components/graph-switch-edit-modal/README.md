# `ngx-decaf-graph-switch-edit-modal`

Modal editor for `core.flow.switch` nodes: add/remove/reorder cases, per-case label and
output-port derivation, per-case condition editor (`ngx-decaf-graph-condition-editor`) and the
default-port switch. Built on the kit standard: `ngx-decaf-button`, `ngx-decaf-icon`,
`ngx-decaf-checkbox` (switch appearance) and `ngx-decaf-input`, with the Tailwind class map
in `theme.ts` and no component stylesheet.

## Consumer API

Opened by `ngx-decaf-graph-node-template` through `ModalController` with component props.

Inputs: `nodeTitle`, `nodeId`, `inputProperties`, `initialSwitchMetadata` (`cases`,
`defaultPort`, `hasDefault`). Dismiss: `confirm` with `GraphSwitchEditResult`
(`nodeId`, `values`, `portModes`, `outputSplits`, `switchMetadata`,
`autoCreateDefaultNode`), or `cancel` with `null`.

## Behaviour contracts

- `addCase()` appends a case with an empty graphical condition and `case_<n>` port;
  `removeCase(id)` drops it; label edits re-derive the port with `sanitizePortName`.
- Cases reorder by drag and drop (card is `draggable="true"`, dragging case fades and a
  dashed drop marker shows before/after the target row) and by keyboard: focus the grip
  button and use ArrowUp/ArrowDown (`onCaseKeydown`).
- The grip and remove actions are round kit buttons (`grip-vertical`, `trash`); the grip
  carries `aria-label`/`title` `drag_to_reorder`, remove `remove_condition`.
- The default switch is `ngx-decaf-checkbox [switcher]="true"` bound one-way with
  `(changeEvent)`; toggling it on sets `autoCreateDefaultNode` once.
- `onCaseLabelChange` and `onHasDefaultChange` accept both native-style events and kit
  control emissions so existing specs keep working.

## Styling

- Class strings live in `theme.ts` (`graphSwitchEditModalTheme`): `content`, `header`,
  `title`, `body`, `section`, `sectionHeader`, `heading`, `case`, `caseDragging`,
  `caseControls`, `caseMain`, `caseLabelRow`, `caseLabel`, `portBadge`,
  `portBadgeDefault`, `dropPlaceholder`, `empty`, `defaultSection`, `defaultLabel`,
  `iconSize`.
- Light and dark are Tailwind utilities with `dark:` counterparts; no component SCSS. The
  dashed drop marker (`border-dashed`) matches the n8n rule-reorder affordance.
- Port badges are monospace chips (primary tint for cases, warning tint for the default
  port). Host carries `block h-full` for the `ion-content` height.

## Gotchas (do not regress)

- Each case label input sets `[for]="'graph-case-label-' + caseItem.id"` and a `sr-only`
  label uses the same id, giving the kit input an accessible name without a visible caption.
- The condition editor inside each case renders its own labelled kit fields; do not remove
  the labels (they are the only accessible names of those controls).
- Deferred to the pending spec round: `graph-switch-edit-modal.component.spec.ts` still
  asserts the removed hook classes and `tests/playwright/graph/node-switch.spec.ts` queries
  `ion-toggle`/`ion-button` inside the modal; `src/theme/entry-tokens.spec.ts` still lists
  the removed SCSS file.

## Spec and story

`graph-switch-edit-modal.stories.ts` beside this file: `emptyCases`, `populatedCases`,
`noDefaultPort`, `singleCase`, `manyCases`, `darkMode`. Spec:
`graph-switch-edit-modal.component.spec.ts`.
