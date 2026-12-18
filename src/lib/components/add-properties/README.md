# DcfAddPropertiesComponent (`ngx-decaf-add-properties`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Editable key/value properties editor ported from upstream `for-angular`'s
`AddPropertiesComponent`. Renders one row per property (name and value inputs plus
save/delete icon buttons) and a new-property row with add/discard icon buttons.
Implements `IDecafComponent` and is registered with `@Dynamic()` under its selector.

## Consumer API

```html
<ngx-decaf-add-properties
  [inputObject]="{ name: 'Alice', role: 'admin' }"
  [readonlyProperties]="['name']"
  [className]="'extra'"
  [enableDarkMode]="true"
  (objectBuildEvent)="handleBuiltObject($event)"
/>
```

- `inputObject` (`Record<string, unknown>`, default `{}`) supplies the base keys and values.
- `readonlyProperties` (`readonly string[]`, default `[]`) lists keys that cannot be edited or
  deleted: their inputs are read-only and their buttons are disabled, and the methods ignore
  them.
- `objectBuildEvent` (`Record<string, unknown>`) emits the merged object after every edit, add
  or delete.
- `className`, `uid`, `locale`, `refreshing` and `enableDarkMode` follow the shared
  `IDecafComponent` contract. `locale` and `refreshing` are models with
  `localeChange`/`refreshingChange` outputs.
- `newKey`, `newValue` and `builtObject` are public state signals; `constructObject`,
  `modifyProperty`, `deleteProperty`, `buildObject`, `objectKeys` and `builtObjectValue`
  remain public methods for hosts and tests.

## Behavior contracts

- **Row edit uses the row key and value input only**: the save button calls
  `modifyProperty(key, valueInput.value)`; the name input is never written into the object.
  Editing row index 0 is not swallowed by the empty-name guard (upstream defect 1).
- **Delete tombstones inherited keys**: deleting a key that came from `inputObject` removes it
  from the rendered rows, `objectKeys()` and the next emitted object; a later
  `constructObject`/`buildObject` does not resurrect it unless the key is added again through
  the new-property row (upstream defect 2).
- **Readonly is enforced in code**: `modifyProperty` and `deleteProperty` no-op for keys in
  `readonlyProperties`, not only in the template (upstream defect 3).
- **New-property row**: typing a non-empty name reveals the add and discard buttons; add
  merges the pair and clears the draft, discard clears both signals. Adding a previously
  deleted key re-enables it.
- **Theme slots** live in `theme.ts` (`addPropertiesTheme`): `root`, `row`, `field`, `label`,
  `input`, `actions`, `saveButton`, `removeButton`, `addRow`. All visual styling is Tailwind;
  the upstream stylesheet was not ported.
- **A11y**: every input is wrapped in its translated label; icon-only buttons carry translated
  `aria-label`s (`component.add_properties.save/delete/add/cancel`); no inline `style`
  attributes or static `id`s are rendered.
- **i18n**: labels, placeholders and aria labels resolve from `component.add_properties.*`
  keys in both `en` and `pt` catalogs.

## Gotchas (do not regress)

- Keep the save button bound to `key` and the value input — never to `$index`.
- Keep `deletedKeys` filtering in `snapshot()` so inherited keys stay deleted across merges.
- Keep the readonly guard inside the methods as well as the disabled buttons.
- `DcfModelBuilderComponent` embeds this component for its two property-editing surfaces
  (`src/lib/components/builders/model/model-builder.component.ts` — import at line 52,
  standalone `imports` at line 119; `src/lib/components/builders/model/model-builder.component.html`
  — rendered at lines 462 and 602): child-model extra props (`[inputObject]="prop.uiChild?.props ?? {}"`,
  `[readonlyProperties]="['name', 'multiple']"`,
  `(objectBuildEvent)="updateUiChildProperties(i, $event)"`) and `uilistprop` extra props when
  `prop.ui.uilistpropOn === true` (`[inputObject]="prop.ui.uilistpropProps ?? {}"`,
  `(objectBuildEvent)="handleUiListPropProps(i, $event)"`). The builder delegates these two
  surfaces here; it has none of its own.

## Testing

Spec: `add-properties.component.spec.ts` — one spec per upstream defect, add/discard flow,
theme slot sweep, a11y and catalog checks, dark-palette reaction and barrel exports. Run:

```bash
npm run test:fast -- --include='**/add-properties.component.spec.ts'
```

Story: `src/stories/add-properties.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-add-properties [theme]="{ root: 'custom-class' }">…</ngx-decaf-add-properties>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
