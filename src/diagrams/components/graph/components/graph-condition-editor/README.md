# `ngx-decaf-graph-condition-editor`

Condition editor shared by the node edit modal, the switch edit modal and the node inline
editor: an underline tab strip switches between the graphical property/operator/value form
and raw JavaScript code; composite (`and`/`or`/`not`) conditions show their JSON and convert
to code; an optional port toggle delegates the condition to an upstream port. Built on the
kit standard: `ngx-decaf-input`, `ngx-decaf-select` and `ngx-decaf-button`, with the
Tailwind class map in `theme.ts` and no component stylesheet.

## Consumer API

```html
<ngx-decaf-graph-condition-editor
  [inputProperties]="['value', 'status']"
  [condition]="condition()"
  [previewContext]="previewContext()"
  [portAvailable]="true"
  [portDelegated]="delegated()"
  (conditionChange)="onConditionChange($event)"
  (portDelegatedChange)="onDelegatedChange($event)"
/>
```

Inputs: `inputProperties` (property choices), `condition` (`SwitchCaseCondition | null`),
`previewContext`, `portAvailable`, `portDelegated` (getter/setter around a signal).
Outputs: `conditionChange` (`{ condition, valid }`) and `portDelegatedChange`.
Public state signals: `mode`, `leftPath`, `op`, `rightValue`, `code`, `composite`,
`preview`, `modeError`; helpers `isValid`, `isComposite`, `isExists`,
`hasPropertyChoices`, `graphicalPreview`, `compositeJson`, `setMode`, `togglePortDelegated`,
`refreshPreview`, `convertCompositeToCode`.

## Behaviour contracts

- Graphical parsing/building of `ConditionExpression`, code building/parsing of
  `CodeCondition` (`language: 'javascript'`), composite detection and conversion, preview
  evaluation against `previewContext`, and `valid` gating are unchanged.
- Mode tabs are `role="tablist"`/`role="tab"` with roving `tabindex` and ArrowLeft/ArrowRight
  (plus Home/End) keyboard switching that moves focus to the selected tab; the body is the
  controlled `role="tabpanel"`.
- `onLeftPathChange`, `onOpChange`, `onRightValueChange` accept either a native-style event
  (`target.value`) or the kit control value, so existing specs call them directly.
- The property control switches between a kit select (choices supplied) and a kit input
  (free text); the operator is a labelled kit select; the right operand hides for `exists`.
- Kit selects carry `[disableClear]="true"` to keep the previous no-clear behaviour.

## Styling

- Class strings live in `theme.ts` (`graphConditionEditorTheme`): `root`, `toolbar`, `tabs`,
  `tab`, `tabActive`, `tabInactive`, `graphical`, `field`, `propertyField`, `opField`,
  `valueField`, `summary`, `code`, `formula`, `composite`, `compositeTitle`,
  `compositeBody`, `compositeHint`, `portText`, `preview`, `previewHead`, `previewLabel`,
  `previewValue`, `previewValueError`, `previewHint`, `error`.
- Light and dark are Tailwind utilities with `dark:` counterparts; no component SCSS. The
  mode switch is an underline tab strip; graphical fields are labelled kit controls that wrap
  on narrow widths.

## Gotchas (do not regress)

- The graphical controls take their accessible names from the kit `label` input (property,
  operator, value); the labels are visible and small in the n8n form style.
- Mode switching keeps the existing parse guard: switching Code → Graphical on unparseable
  code sets `modeError` (`parse_failed`) and stays in code mode.
- Deferred to the pending spec round: `graph-condition-editor.component.spec.ts` still
  selects the removed `.condition-editor__*` hook classes; `src/theme/entry-tokens.spec.ts`
  still lists the removed SCSS file.

## Spec and story

`graph-condition-editor.stories.ts` beside this file: `graphicalEmpty`,
`graphicalEquals`, `graphicalGreaterThan`, `graphicalExists`, `graphicalNotEquals`,
`graphicalGreaterOrEqual`, `graphicalLessThan`, `graphicalLessOrEqual`,
`graphicalIncomplete`, `codeMode`, `codeModeInvalid`, `darkMode`. Spec:
`graph-condition-editor.component.spec.ts`.
