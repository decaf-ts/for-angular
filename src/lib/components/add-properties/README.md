# DcfAddPropertiesComponent (`ngx-decaf-add-properties`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Editable key/value properties editor ported from upstream `for-angular`'s
`AddPropertiesComponent`. Renders one row per property (read-only property name view, value
field, save/delete round actions) and a new-property row (name/value fields, add/discard round
actions). Implements `IDecafComponent` and is registered with `@Dynamic()` under its selector.

## Composition

- Four `ngx-decaf-input` positions: existing-row name (always `[readonly]="true"`), existing-row
  value (editable unless the key is in `readonlyProperties`), new-property name and new-property
  value.
- Four `ngx-decaf-button` round clear actions (`shape="round"`, `fill="clear"`): save (`success`),
  delete (`error`), add (`success`) and discard (`error`), each projecting an `ngx-decaf-icon`
  with `aria-hidden="true"`.
- The component template carries zero raw `<input>` or `<button>` tags.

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
  deleted: their fields render the library read-only view, their save/delete actions are
  disabled, and the methods ignore them.
- `objectBuildEvent` (`Record<string, unknown>`) emits the merged object after every edit, add
  or delete.
- `className`, `uid`, `locale`, `refreshing` and `enableDarkMode` follow the shared
  `IDecafComponent` contract. `locale` and `refreshing` are models with
  `localeChange`/`refreshingChange` outputs.
- `newKey`, `newValue`, `builtObject` and `rowDrafts` are public state signals; `rows` is the
  normalized row view model; `constructObject`, `modifyProperty`, `deleteProperty`, `buildObject`,
  `objectKeys`, `builtObjectValue`, `handleNewKeyChange`, `handleNewValueChange` and
  `handleRowValueChange` are public methods for hosts and tests.

## Behavior contracts

- **Boundary row view model**: `rows()` normalizes `inputObject`, `builtObject`, `deletedKeys`,
  `readonlyProperties` (as a Set) and `rowDrafts` into `{ key, value, readonly }` rows. `@for`
  tracks by `key`, so typing never rebuilds row controls or loses focus.
- **Per-row drafts**: the value field binds `rowDrafts[key]` when present, otherwise the committed
  value. Saving calls `modifyProperty(key, draft)`, which commits the value, clears the draft
  entry and emits `objectBuildEvent`; deleting clears the draft entry with the key; entries for
  keys removed from the snapshot are pruned. The row name field is a read-only library view and
  never enters the emitted object.
- **Delete tombstones inherited keys**: deleting a key that came from `inputObject` removes it
  from the rendered rows, `objectKeys()` and the next emitted object; a later
  `constructObject`/`buildObject` does not resurrect it unless the key is added again through
  the new-property row.
- **Readonly is enforced in code**: `modifyProperty` and `deleteProperty` no-op for keys in
  `readonlyProperties`, not only in the template.
- **New-property row**: typing a non-empty name reveals the add and discard actions (named after
  the draft name); add merges the pair and clears the draft, discard clears both signals. Both
  resets also push the cleared value into the two `ngx-decaf-input` models directly, so a typed
  value that change detection never rendered (input event and activation in the same turn under
  event coalescing) cannot stay displayed or leak into the next value. Adding a previously
  deleted key re-enables it.
- **Labels**: editable fields pass `[label]` (translated key) to `ngx-decaf-input`, whose
  `ngx-decaf-label [for]` resolves to the inner input id. Read-only fields render a visible
  translated `ngx-decaf-label` caption without `for` (never pass `[label]` to a `readonly`
  `ngx-decaf-input`: its readonly branch emits a `for` with no matching id). No dangling
  `for`/`aria-describedby`/`aria-labelledby`, no duplicate ids, no static id on a repeatable row.
- **Accessible names**: save/delete are named after the row key (`Save property {name}`,
  `Delete property {name}`); add/discard are named after the draft name (`Add property {name}`,
  `Discard new property {name}`). Every rendered action carries a unique translated name in both
  `en` and `pt`.
- **Focus and live region**: after add, focus moves to the new row's value input; after delete,
  to the next focusable row's delete action, else the previous focusable row's delete action
  (read-only rows have disabled actions and are skipped), else the add-row name input; discarding
  the draft moves focus to the add-row name input. Focus resolves through the
  `data-add-properties-*` markers after change detection and falls back to the add-row name input
  when the requested target is disabled or has no editable field. Add and delete write
  `Property {name} added` / `Property {name} removed` into the single `sr-only`
  `aria-live="polite"` region, cleared then set so a repeated action re-announces.
- **Theme slots** live in `theme.ts` (`addPropertiesTheme`): `root`, `row`, `field`, `actions`,
  `addRow`. The control-owned slots `label`, `input`, `saveButton` and `removeButton` were
  removed; `ngx-decaf-input` and `ngx-decaf-button` themes own the appearance. Every field box is
  `--dcf-control-height` tall and every round action is a `--dcf-control-height` square (36px
  desktop, 42px touch); no `.dcf-touch-target` class is used.
- **i18n**: labels, placeholders, aria-label values and announcements resolve from
  `component.add_properties.*` keys in both `en` and `pt` catalogs. Parameters use single braces
  (`{name}`).

## Gotchas (do not regress)

- Keep the save action bound to the row `key` and its value — never to `$index`.
- Keep `deletedKeys` filtering in `snapshot()` so inherited keys stay deleted across merges.
- Keep the readonly guard inside the methods as well as the disabled buttons.
- Keep the reset of both add-row `ngx-decaf-input` models (`resetDraftInputs`) on add and
  discard; resetting only the signals leaves a value typed in the same change-detection turn
  displayed and pollutes the next add/discard.
- Never pass `[label]` to a `readonly` `ngx-decaf-input` (dangling `for`); render the caption
  separately.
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

Spec: `add-properties.component.spec.ts` — library control composition, five-slot theme sweep
and override, per-row drafts and save, delete tombstone, readonly view and guards, add/discard
flow, labels and ids, row-specific accessible names in both locales, keyboard order and focus
indicators, focus target after add/delete, live-region announcements, token-derived control
boxes and axe in light and dark. Run:

```bash
npm run test:fast -- --include='lib/components/add-properties/add-properties.component.spec.ts'
```

Story: `src/lib/components/add-properties/add-properties.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-add-properties [theme]="{ root: 'custom-class' }">…</ngx-decaf-add-properties>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults. The removed `label`, `input`, `saveButton` and
`removeButton` keys no longer accept overrides; style the composed library controls through
their own contracts.
