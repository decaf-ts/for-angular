# Diagrams: internal components that can be replaced by native lib components

Date: 2026-11-15. Read-only analysis of `src/diagrams` (37 components). Method: element counts per
template plus reading the key templates; not every template was opened in full.

## Finding

The diagrams entry point barely uses the lib. Only `graph-switch-edit-modal` uses `ngx-decaf-icon`,
`home` uses `ngx-decaf-card`, and two hosts use `ngx-decaf-model-builder`. Everything else is raw
Ionic (`ion-input`, `ion-select`, `ion-button`), raw `<button>` or inline SVG.

All paths below are under `src/diagrams/components/graph/`.

## 1. Direct swap, low risk

| Today | Where | Replace with |
| --- | --- | --- |
| `<button>` / `ion-button` | `graph-headerbar` (14), `graph-toolbar` (7), `sidebar-menu` (5), `graph-logs-widget` (5), `graph-node-inspection`, `graph-io-viewer`, `graph-node-edit-modal`, `graph-engine-workflow-picker`, collection parameter | `ngx-decaf-button` (`startIcon`, `ariaLabel`, `ariaPressed`, `unstyled`) |
| inline `<svg>` and `<i class="ti">` | `graph-headerbar` (8), `graph-renderer` (5), `graph-logs-widget` (2), `sidebar-menu` (4) | `ngx-decaf-icon` |
| `ion-toggle` | `graph-switch-edit-modal`, `graph-toolbar` | `ngx-decaf-checkbox [switcher]` |
| `ion-checkbox` | `graph-node-inline-editor`, `graph-node-edit-modal`, boolean parameter | `ngx-decaf-checkbox` |
| hand-written `role="tab"` | `home` | `ngx-decaf-tab` (low value: `home` is a placeholder) |
| `.dcf-actions-dropdown` menu | `graph-headerbar` | `ngx-decaf-dropdown` |
| `ion-note` error and description | `parameters/components/graph-parameter-field.component.ts` | `error-message` from `form-elements` |

Caveats:
- `ion-spinner` (3 files): swap to `ngx-decaf-spinner` only if it works inline; the lib `NgxSpinner` is an overlay. Not verified.
- The floating canvas buttons have their own style and need `className` or `unstyled`.

## 2. Needs an adapter, medium risk

- `ion-input` (11 files), `ion-textarea` (7), `ion-select` (5) -> `ngx-decaf-input`, `ngx-decaf-text-area`, `ngx-decaf-select`.
- Why not direct: lib fields are `FormControl`-bound (they extend `DcfFormFieldDirective`; a plain `value` input was not found, only the `changeEvent` output). Parameter renderers use the `value` / `valueChange` contract with `[value]` and `(ionInput)`.
- Helper that can supply the control: `parameters/GraphParameterFormBuilder.ts`. Standalone mode of lib fields was only read in READMEs, not tested.
- Watch: integration with `GraphParameterValidationMapper` and `valueChange`.
- Safety net: `parameters/GraphParameterFormControls.spec.ts`.

## 3. Changes the flow, medium to high risk

- Modals `graph-node-edit-modal`, `graph-switch-edit-modal` and `graph-node-template` open through Ionic `ModalController` with `ion-header` / `ion-content`.
- Lib equivalent: `ngx-decaf-modal` (controlled by `[isOpen]`, renders by `tag` + `globals`; helpers `presentNgxInlineModal`, `presentNgxLightBoxModal`, `getNgxModalComponent`).
- Risk: mounting and result return change, and these modals host the model builder. Do last.

## 4. Keep, no lib equivalent

- Canvas and templates (ng-diagram): `graph-renderer`, node, ghost-node, edge-node and edge templates.
- Domain components: `graph-io-viewer`, `graph-logs-widget`, `graph-condition-editor`, `graph-port-field`, chat.
- Node icons: `<svg><use>` from the Tabler sprite catalogue (`assets/icons-sprites.svg`, L-248); dynamic by sprite.

## Suggested order

1 (buttons, icons, checkbox/toggle, tab, dropdown), then 2 (fields), then 3. Each step through a
spec; stories for diagrams are missing today (only `graph-chat`), so add them alongside.
