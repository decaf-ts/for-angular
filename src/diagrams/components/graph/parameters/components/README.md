# Graph parameter renderers (`parameters/components`)

Schema-driven renderers mounted by `ngx-decaf-graph-parameter-field`: each component implements
`GraphParameterRendererContract` (`parameter`, `value`, `disabled`, `context` inputs;
`valueChange`, `errorChangeEvent` outputs) and edits one manifest parameter type. Built on
the kit standard: `ngx-decaf-input`, `ngx-decaf-text-area`, `ngx-decaf-select`,
`ngx-decaf-multi-select`, `ngx-decaf-checkbox`, `ngx-decaf-button`, `ngx-decaf-label` and
`ngx-decaf-field-error`, with the shared Tailwind class map in `theme.ts` and no component
stylesheets (every template is a sibling `.html`).

## Renderers

| Selector | File | Control |
| --- | --- | --- |
| `ngx-decaf-graph-parameter-field` | `graph-parameter-field.component.ts` | Dispatcher: mounts the registered renderer for `parameter.type`, renders the kit label, description and field error; notice-only parameters render their label as a tinted notice banner. |
| `ngx-decaf-graph-text-parameter` | `graph-text-parameter.component.ts` | Kit input, or kit text area when `multiline`. |
| `ngx-decaf-graph-number-parameter` | `graph-number-parameter.component.ts` | Kit input (`type="number"` when `integer`, else text). |
| `ngx-decaf-graph-boolean-parameter` | `graph-boolean-parameter.component.ts` | Kit checkbox bound `[checked]` + `(changeEvent)`. |
| `ngx-decaf-graph-options-parameter` | `graph-options-parameter.component.ts` | Kit single select or kit multi-select; dynamic `loadOptionsMethod` keeps the loading input fallback. |
| `ngx-decaf-graph-collection-parameter` | `graph-collection-parameter.component.ts` | Rows of nested `ngx-decaf-graph-parameter-field` with Remove/Add kit buttons. |
| `ngx-decaf-graph-object-parameter` | `graph-object-parameter.component.ts` | Nested `ngx-decaf-graph-parameter-field` per property. |
| `ngx-decaf-graph-code-parameter` | `graph-code-parameter.component.ts` | `ngx-decaf-graph-code-editor` host (`mode="code"`). |
| `ngx-decaf-graph-expression-parameter` | `graph-expression-parameter.component.ts` | Kit input (trimmed value). |
| `ngx-decaf-graph-resource-locator-parameter` | `graph-resource-locator-parameter.component.ts` | Mode kit select + value kit input in one row. |
| `ngx-decaf-graph-credential-parameter` | `graph-credential-parameter.component.ts` | Kit select over authorized credential references plus an `Unset` option. |
| `ngx-decaf-graph-notice-parameter` | `graph-notice-parameter.component.ts` | Tinted notice banner by `noticeVariant`. |
| `ngx-decaf-graph-generic-parameter` | `graph-generic-parameter.component.ts` | Kit input, or kit text area (6 rows) for structured values. |
| `ngx-decaf-graph-hidden-parameter` | `graph-hidden-parameter.component.ts` | Renders nothing; preserves the stored value. |

## Behaviour contracts

- Legacy event-style methods (`onTextInput`, `onNumberInput`, `onCheckedChanged`,
  `onSelectChange`, `onCredentialChange`, `onModeChange`, `onValuesChanged`,
  `onExpressionInput`, `onCodeChange`) accept either a native-style event
  (`{ target: { value | checked } }`) or the kit control emission, through
  `parameterControlValueOf`; parsing/emission rules are unchanged (empty text → `undefined`,
  number parsing, primitive filtering for multi-select, trimmed/omitted locator values,
  credential reference with only `credentialId`/`credentialType`).
- Options select controls map declared option values to numeric indices
  (`selectOptions`/`selectedIndex`/`selectedIndexes`) so boolean/null primitives round-trip;
  handlers decode the index back to the original option value.
- Multi-select gets a hidden linked label (`selectId`) so its `aria-labelledby` resolves;
  the select controls carry `[disableClear]="true"` to keep the previous no-clear behaviour.
- Renderers forward `[disabled]="disabled"` to their kit control.
- Collection/object error path remapping (`onItemErrors`/`onPropertyErrors`) is unchanged.

## Styling

- Class strings live in `theme.ts` (`graphParameterTheme`): `fieldRoot`, `fieldControl`,
  `fieldDescription`, `notice`, `noticeTone` (`info`/`success`/`warning`/`error`),
  `collection`, `collectionItem`, `collectionFields`, `object`, `resourceLocator`,
  `resourceLocatorMode`, `resourceLocatorValue`.
- Light and dark are Tailwind utilities with `dark:` counterparts; no component SCSS.
- Form look: kit label above a roomy kit control with muted 12px description/error lines;
  notice banners use tinted status surfaces; collection rows are bordered cards.

## Gotchas (do not regress)

- `ngx-decaf-checkbox` is bound `[checked]` + `(changeEvent)` (never `[(checked)]`: it emits
  on first render).
- `GraphOptionsParameterComponent.selectOptions` etc. are getters (`parameter` is a plain
  `@Input`, assigned after field initializers); do not convert them to eager fields.
- `GraphParameterFormControls.spec.ts` asserts the kit `ngx-decaf-select` control and its
  `SelectOption` lists (no `ion-select-option` elements), and the notice text (no class hook).

## Spec and story

`graph-parameter-field.stories.ts` and `graph-parameter-renderers.stories.ts` beside these
files (each has a `darkMode` story). Specs: `GraphParameterFormControls.spec.ts`,
`graph-code-parameter.component.spec.ts`.
