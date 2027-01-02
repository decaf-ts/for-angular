# `ngx-decaf-graph-port-field`

Editor for one node port, built on the kit standard: kit buttons and form fields, a Tailwind
class map in `theme.ts` and no component stylesheet. It edits a value through a text input,
textarea or code editor, switches the input mode (literal, template, expression, formula),
evaluates expression/template previews and hosts the structured-output model builder. The
look is the flat n8n field card: a small round port toggle, compact mode chips and a quiet
preview block.

## Consumer API

Mounted by `ngx-decaf-graph-node-edit-modal` and `ngx-decaf-graph-node-inline-editor`; not placed by
screen authors.

```html
<ngx-decaf-graph-port-field
  [field]="config()"
  [previewContext]="sample()"
  (fieldChange)="onFieldChange($event)"
  (fieldModeChangeEvent)="onFieldModeChange($event)"
/>
```

- `field` (`GraphPortFieldConfig`): `port`, `label`, `type`, `value`, `useAsPort`, optional
  `valueMode`, `language` and `valueModes`. Defaults to an empty input text port.
- `previewContext` (`GraphPreviewContext | null`): sample data for expression/template previews.
- `codeEditorHeight` / `codeEditorMinHeight` (`string`, default `''`): CSS heights forwarded to the
  code editor in code mode; empty keeps the `ngx-decaf-code-editor` default (160px).
- `flat` (`boolean`, default `false`): borderless field-row variant used by the node details
  dialog — no card, label above the control, mode chips revealed on hover/focus while staying
  keyboard reachable. Hidden chips ignore pointer events (a tap cannot fire an invisible chip);
  keyboard Tab focus is unaffected. The inspector dock keeps the default field-card look.
- Outputs: `fieldChange` (`{ property, value, useAsPort }`), `fieldModeChangeEvent`
  (`{ property, mode, language? }`).
- Public methods: `modeLabel(key)`, `setValueMode(mode)`, `toggleFx()`, `convertToPort()`,
  `refreshPreview()`, `togglePort(event)`, `toggleBall()`, `onValueChange(value)`,
  `onCodeChange(code)`, `onDefinitionChange(definition)`, `addOutputSplit()`.

## Behaviour contracts

- R3: an input that carries a direct value while not exposed as a port has its round toggle
  disabled (`ballDisabled`); an empty or already-exposed port keeps it enabled.
- R4-9: the round toggle renders selected once the input has a direct value or is exposed as a
  port (`ballSelected`), keeping value-XOR-port exclusivity.
- Value modes: only the port's allowed modes render as chips (`valueModeButtons`); `expression`
  has its own `fx` toggle (`toggleFx` restores the previous mode); `template` previews refresh
  on every change; a code-capable input port keeps its manifest `code-editor` routing.
- `convertToPort()` switches an eligible input to the `port` mode and emits both outputs.
- Model-builder ports (`element.tag === 'ngx-decaf-model-builder'`) store the structured-output
  definition object and emit it as the `fieldChange` value.
- Output ports in port mode show the add-output-split action; the preview block only shows for
  inputs whose mode can be evaluated and that carry a value.

## Styling

- All class strings live in `theme.ts` (`graphPortFieldTheme`): `root`, `rootPort`, `rootFlat`,
  `rootPortFlat`, `rootOutput`, `ball`, `ballIdle`, `ballActive`, `content`, `labelRow`, `label`,
  `controls`, `controlsFlat`,
  `modes`, `modeButton`, `fxButton`, `convertButton`, `modelBuilder`, `preview`,
  `previewHead`, `previewLabel`, `previewValue`, `previewValueOk`, `previewValueError`,
  `previewHint`, `portText`, `portName`, `portHint`, `splitButton` and `chipButtonTheme`.
- Controls are kit components: `ngx-decaf-button` (chips with `size="small"` through
  `chipButtonTheme`, `fill`/`color` carrying the active state), `ngx-decaf-input` and
  `ngx-decaf-text-area` (`(valueChange)` payload). The port toggle and split button use the
  kit button `unstyled` mode with their own class map.
- Light and dark are Tailwind utilities with `dark:` counterparts driven by
  `html.dcf-palette-dark`. Chip height and the split button are `--dcf-control-height`
  fractions with `max(1.5rem, …)` floors; the port toggle keeps its 14px dot and expands its
  hit area through `.dcf-touch-target-hit`.

## Gotchas (do not regress)

- `onValueChange` receives the kit field's `(valueChange)` value (a string) and still tolerates
  a native input event; do not bind Ionic `ionInput` again.
- `ballDisabled` must keep the native `disabled` state on the toggle (not a CSS-only class).
- `valueModeButtons` must never include `port` or `expression` (the toggle and `fx` own them).
- The model-builder value is emitted as the parsed definition object, not its JSON string.

## Stories and spec

- Stories (`graph-port-field.stories.ts`): `literalValue`, `expressionModes`, `delegatedToPort`,
  `outputSplit`, `templateMode`, `formulaMode`, `textareaField`, `ballDisabledWithValue`,
  `exposedAsPort`, `modelBuilderSavedDefinition` and the closing dark-palette `DarkMode`.
- Spec: `graph-port-field.component.spec.ts` (code input routing, toggle state, value modes and
  previews), `graph-port-value.spec.ts` (mode gating). Run with
  `npm run test:fast -- --include='diagrams/components/graph/components/graph-port-field/**'`.
