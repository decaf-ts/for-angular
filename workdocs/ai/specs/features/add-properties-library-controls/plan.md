# Add-properties rebuilt on library controls

**Approved**: 2026-12-21 - user: "o componente add properties para não estar seguindo os padrões ddeterminados de estilo da lib, ou não estar usando nossos inputs. / usa o time pdm, ajustar para nosso padrão, usar os componentes de lib, usar as skills para o componente ficar dentro do padrão. / time pdm para refazer / e nao vi vc falar em acessibilidade" (team mode: plan review waived; verification is the team reviewer's)

## Problem

`DcfAddPropertiesComponent` (`ngx-decaf-add-properties`, `src/lib/components/add-properties/`)
renders four raw `<input>` fields and four raw icon `<button>` actions whose class strings live in
`theme.ts` (`label`, `input`, `saveButton`, `removeButton`), so it bypasses the library's control
contract: its fields and actions do not inherit `--dcf-control-height`, the font scale, focus,
disabled or error contracts, and a consumer overriding the sizing tokens cannot reach them. Every
row repeats the same bare accessible names (`Save property`, `Delete property`, `Add property`,
`Discard new property`), the row value is read through the `#propValue` template ref, the name
input looks editable but its edits are discarded, readonly keys render a raw readonly input, and
adding or deleting a row neither moves focus nor announces the change. The evidence file
`evidence/trace.md` records the current lines and the verified contracts of `ngx-decaf-input` and
`ngx-decaf-button`.

When this ships, the component composes the library controls (`ngx-decaf-input`,
`ngx-decaf-button` round clear actions), each field and action follows the library focus, sizing
and contrast contracts, every action names the property it acts on in both locales, readonly
rows render as the library read-only view, and adding or deleting a row moves focus to a
predictable control and announces the change through a polite live region.

## Shape

This reuses `ngx-decaf-input` (standalone `[value]`/`(valueChange)`, `[label]`,
`[placeholder]`, `[readonly]`, `[disabled]`) and `ngx-decaf-button` (`shape="round"`,
`fill="clear"`, translated `[ariaLabel]`, projected `ngx-decaf-icon` with `aria-hidden`), the
existing `theme` input merge helper and the `NgxMediaService` dark-palette effect; no new
component, primitive or library edit. The behaviour that changes what a user sees and hears
(per-row drafts, focus target after add/delete, live-region text, accessible names) runs in the
component class and template, reachable by the component spec and the live browser surface.

1. `inputObject` and `readonlyProperties` inputs enter `DcfAddPropertiesComponent` (exists) -
   `snapshot()` merges `inputObject` with local `builtObject` and drops `deletedKeys`; `objectKeys()`
   lists the visible keys.
2. Each existing row renders a read-only name `ngx-decaf-input` (exists) and a value
   `ngx-decaf-input` (exists) bound to the per-row draft map (`rowDrafts[key]` else
   `builtObjectValue(key)`), plus save and delete `ngx-decaf-button` (exists) round clear actions
   whose translated `ariaLabel` includes the row key.
3. The add row's two `ngx-decaf-input` (exists) bind `newKey`/`newValue`, its add/discard
   `ngx-decaf-button` (exists) pair calls `buildObject()`/`resetNewProperty()`, and the row save
   action calls `modifyProperty(key, draft)` while delete tombstones the key.
4. After change detection the component moves focus to the resolved target and writes the
   translated announcement into the sr-only `aria-live="polite"` region; the `NgxMediaService`
   dark-palette effect stays unchanged.
5. out: `objectBuildEvent` (merged `Record<string, unknown>`) is consumed unchanged by
   `DcfModelBuilderComponent` (exists) through `updateUiChildProperties` and
   `handleUiListPropProps`.

```mermaid
sequenceDiagram
    participant IN as inputObject / readonlyProperties
    participant CMP as DcfAddPropertiesComponent (exists)
    participant FIELD as ngx-decaf-input (exists)
    participant BTN as ngx-decaf-button (exists)
    participant OUT as DcfModelBuilderComponent (exists)
    IN->>CMP: 1. base keys and readonly keys
    CMP->>FIELD: 2. row name (readonly) and row value (draft binding)
    CMP->>BTN: 2. save and delete round clear actions
    FIELD->>CMP: 3. valueChange updates rowDrafts[key]
    BTN->>CMP: 3. save calls modifyProperty(key, draft); delete tombstones key
    CMP->>CMP: 4. focus target and polite live-region announcement
    CMP->>OUT: 5. objectBuildEvent with the merged object
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `IAddPropertiesTheme` keeps `root`, `row`, `field`, `actions`, `addRow` and loses `label`, `input`, `saveButton`, `removeButton` (one-way door in Landing). Control styling comes from `ngx-decaf-input` and `ngx-decaf-button` themes. An existing row's name field and a readonly key's value field render through the library read-only text view instead of a raw readonly input. Icon actions carry row-identifying translated names; add/delete move focus and announce in a polite live region. |
| stored data | nothing to migrate - local signals only; `inputObject`, `readonlyProperties`, `className` and `objectBuildEvent` keep their names and shapes |
| readers | `DcfModelBuilderComponent` (two call sites) consumes the same `objectBuildEvent`; `src/stories/add-properties.stories.ts` and `add-properties.component.spec.ts` assert the new DOM; `src/lib/i18n/data/en.json` and `pt.json` carry the parameterized action names and announcement keys; the component README documents the new contract |

Data: none - the component reads its inputs and emits a merged `Record<string, unknown>`; nothing is stored or persisted.

## Surface

None - nothing consumed outside through a route or API: the component inputs `inputObject`,
`readonlyProperties`, `className` and output `objectBuildEvent` keep their names and types; the
`theme` input keeps its signal type with the slot removal recorded in Landing.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| `IAddPropertiesTheme` drops the control-owned slots | `export interface IAddPropertiesTheme { readonly root: string; readonly row: string; readonly field: string; readonly actions: string; readonly addRow: string; }` — `label`, `input`, `saveButton`, `removeButton` removed from the interface, `addPropertiesTheme` and the template; component `theme` input stays `input<Partial<IAddPropertiesTheme>>()`; `ngx-decaf-input` and `ngx-decaf-button` themes own control styling | Keeping `label`, `input`, `saveButton`, `removeButton` as deprecated or no-op keys — dead class strings stay in the public contract and consumers style controls that no longer exist; forwarding them into the nested library controls' `theme` inputs — duplicates each control's own `theme` contract with a second styling path |

- Nothing else in this change is hard to reverse: inputs/outputs and public methods listed in the
  component README stay (`constructObject`, `modifyProperty`, `deleteProperty`, `buildObject`,
  `objectKeys`, `builtObjectValue`, `newKey`, `newValue`, `builtObject`); i18n additions are
  additive keys and a parameter added to existing values.

## Criteria

### S1: Library controls replace raw controls and the theme contract shrinks (P1)

The component renders its four field positions and four action positions through the library controls, reads row values from per-row drafts instead of a template ref, and exposes only layout theme slots.

**Acceptance Criteria**

1. The component template SHALL compose `ngx-decaf-input` for the existing-row name, existing-row value, new-property name and new-property value positions and `ngx-decaf-button` with `shape="round"` and `fill="clear"` for the save, delete, add and discard positions, with zero raw `<input>` or `<button>` tags in `add-properties.component.html`.
2. The `IAddPropertiesTheme` interface and `addPropertiesTheme` object SHALL declare only `root`, `row`, `field`, `actions` and `addRow`, and SHALL NOT declare `label`, `input`, `saveButton` or `removeButton`.
3. WHEN an existing row renders THEN its value input SHALL bind to a per-row draft entry keyed by the property name and the save action SHALL commit that draft through `modifyProperty(key, draft)`; the template SHALL contain no `#propValue` reference and the row name field SHALL never enter the emitted object.
4. WHEN an existing row renders THEN its name field SHALL render as a read-only `ngx-decaf-input` with `readonly` true; IF a key is listed in `readonlyProperties` THEN its value field SHALL render the read-only view, its save and delete buttons SHALL be disabled, and `modifyProperty`/`deleteProperty` SHALL not change state or emit `objectBuildEvent`.
5. The component SHALL keep the input names and types `inputObject`, `readonlyProperties`, `className` and the output `objectBuildEvent`; WHEN the user saves, adds or deletes THEN `objectBuildEvent` SHALL emit the merged object without locally deleted keys, a deleted key from `inputObject` SHALL stay deleted across later merges until re-added, and the `@Dynamic` registration, barrel exports, dark-palette class reaction and `theme` override with restore-on-undefined SHALL hold.

### S2: Accessibility — labels, row-specific names, keyboard, focus, live region, axe (P1)

Every control carries an associated label and a row-identifying translated accessible name, the full flow works from the keyboard, focus lands predictably after add/delete, the change is announced, and the rendered host passes axe in both palettes.

**Acceptance Criteria**

6. WHEN the component renders THEN every editable field (non-readonly row value, new-property name, new-property value) SHALL have a translated label whose `for` attribute resolves to the rendered native input id, every read-only field SHALL have a visible translated caption, and the host SHALL contain no dangling `for`, `aria-describedby` or `aria-labelledby` reference and no duplicate id.
7. Every icon-only action button SHALL carry a translated `aria-label` containing the property it acts on — the row key for save and delete, the draft name for add and discard — SHALL project an `ngx-decaf-icon` with `aria-hidden="true"`, and when all rows and a typed draft render THEN no two buttons SHALL share the same accessible name; the names SHALL resolve as non-empty strings in both `src/lib/i18n/data/en.json` and `src/lib/i18n/data/pt.json`.
8. WHEN a keyboard user tabs through the rendered component THEN every interactive control SHALL be reachable in DOM order with a visible focus indicator from the library control, and pressing Enter or Space on a focused add, save, delete or discard button SHALL produce the same state change and `objectBuildEvent` emission as a pointer click.
9. WHEN a property is added THEN after the new row is rendered focus SHALL move to the new row's value input and the `aria-live="polite"` `sr-only` region SHALL contain the translated announcement naming the added property; WHEN a property is deleted THEN after the change focus SHALL move to the next row's delete button, else the previous row's delete button, else the add-row name input, and the live region SHALL contain the translated announcement naming the removed property.
10. WHEN the component renders THEN every `ngx-decaf-input` box and every `ngx-decaf-button` round action SHALL derive its height from `--dcf-control-height` (36px on fine pointer wider than 767.98px, 44px under `@media (max-width: 767.98px), (pointer: coarse)`), at least 24px, with no `.dcf-touch-target` class on these controls.
11. WHEN axe-core runs on the rendered host in light and dark palettes with editable and readonly rows, a typed new-property draft and the live region present THEN the result SHALL contain zero serious or critical WCAG 2.0, 2.1 and 2.2 A/AA violations.

### S3: Story, documentation, i18n and live proof (P1)

The story, README, JSDoc and catalogs describe the new contract and the live surface proves the behaviour in both widths and palettes.

**Acceptance Criteria**

12. The story file `src/stories/add-properties.stories.ts` SHALL keep the stories `Default`, `Readonly properties`, `Empty`, `Add property`, `Discard draft`, `Dark mode` and `Theme override` in the `getStoryMeta` meta pattern with `enterDarkMode()` and the in-canvas toggle in `Dark mode`, and its `play` functions SHALL locate inputs, buttons and rows by component tag, ARIA role or accessible name or a data attribute, not by a removed BEM class hook.
13. The component README `src/lib/components/add-properties/README.md`, the component class JSDoc and the `theme.ts` JSDoc SHALL describe the four `ngx-decaf-input` and four `ngx-decaf-button` compositions, the surviving theme slots `root`, `row`, `field`, `actions`, `addRow` and the removed slots, the per-row draft and readonly contract, the row-specific accessible names, the focus targets and the live-region announcement, and the updated spec run command.
14. WHEN the component renders on the live surface at 1280px and 390px in light and dark THEN every field and round action SHALL measure 36px at 1280px and 44px at 390px, every row action SHALL expose a unique accessible name in the accessibility tree, the keyboard walk SHALL move focus to the new row's value input after an add and to the next or previous delete button or the add-row name input after a delete with the live-region text changing, the page SHALL have no horizontal overflow, and AFTER measurements SHALL be saved under `workdocs/ai/specs/features/add-properties-library-controls/evidence/` with screenshots under `workdocs/ai/reports/add-properties-shots/` (never committed).

## Out of scope

| Excluded | Why |
| --- | --- |
| Other raw controls in `table`, `editable-table`, `builders/model` toggle and `card` | Explicitly out of scope in the owner task page |
| Editing `ngx-decaf-input`, `ngx-decaf-button`, `DcfFormFieldDirective` or other library internals | Only composed; a library gap found while building is filed as a ticket |
| `DcfModelBuilderComponent` changes | It binds only the kept inputs/output; verified at `model-builder.component.html:462-468` and `:602-608` |
| Renaming or retyping `inputObject`, `readonlyProperties`, `className`, `objectBuildEvent` or the public methods listed in the README | Kept per the owner accepted shape and existing consumers |
| Editable name fields for existing properties | The name field is read-only by the accepted shape; keys change through delete and add |
| Committed screenshots | Repository policy: screenshots are never committed |
| `workdocs/ai/skills/**` and `.claude/skills/**` | Another agent edits the project skills concurrently |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Read-only rendering with the library control | `ngx-decaf-input [readonly]="true"` renders the library read-only text view; read-only fields get a visible `ngx-decaf-label` caption without `for` while editable fields use `ngx-decaf-input [label]` (`for` resolves to the inner input id) | `ngx-decaf-input` has no native readonly-input branch; its readonly branch renders `ngx-decaf-label [for]` with no matching id in its own template, so passing `[label]` there would create a dangling association the component cannot fix without editing the out-of-scope library control | n |
| Surviving theme slots | Keep `root`, `row`, `field`, `actions`, `addRow`; remove `label`, `input`, `saveButton`, `removeButton` | Layout slots stay overridable; control-owned class strings leave for the library control themes | n |
| Per-row draft state | One `rowDrafts` signal map keyed by the property key (`Record<string, string>`), falling back to `builtObjectValue(key)`; the entry clears on save or delete | Simple serializable state keyed the same way as rows and the emitted object; replaces the `#propValue` template ref | n |
| Focus after adding a row | The new row's value `ngx-decaf-input` inner input, because the name field is a read-only text view | The skill rule says focus the new row's first control; the read-only name field is not focusable, so the value input is the first control | n |
| Focus after deleting the last row | The add-row name `ngx-decaf-input` inner input | The add and discard buttons remain gated by a non-empty `newKey` draft, so the always-present add-row name input is the add entry; keeping the gate preserves the existing add/discard contract | n |
| Accessible name keys and announcement keys | Existing `component.add_properties.save`, `delete`, `add`, `cancel` values take a `{name}` parameter in both locales; new `property_added` and `property_removed` keys use `{name}` | Single-brace named interpolation is the repository convention (`remove_option`); the parameterized keys are used only by this component | n |
| Visible field labels | Keep `prop_name`, `prop_value`, `new_prop_name`, `new_prop_value` as the visible labels of the four field positions | Existing translations stay valid; label text is not the row identity, the action names carry the property | n |

**Open questions:** none - all resolved or logged above.

## Sources

- Owner task request (planner task page `prompts/add-properties-planner.md`, 2026-12-21; owner words quoted in the Approved line) - authoritative - settles the scope, the accepted shape (four `ngx-decaf-input`, four round clear `ngx-decaf-button`, theme slots removed, per-row drafts, read-only name field, kept inputs/output) and the mandatory accessibility acceptance list.
- `workdocs/ai/skills/decaf-angular-component/SKILL.md:45,128-145` (commit `4733d7b0`) - library controls rule, repeated-row accessible names, add/remove focus and polite live region, unique ids and labels.
- `workdocs/ai/skills/decaf-angular-styling/SKILL.md:105-111` - round `ngx-decaf-button` as the standalone icon action on `--dcf-control-height`.
- `workdocs/ai/skills/decaf-angular-testing/SKILL.md:62-72` - theme contract proofs, axe gate in light and dark, repeated-row assertions.
- `workdocs/ai/specs/features/add-properties-library-controls/evidence/trace.md` - planner trace with `file:line` references for the component, caller, library controls and i18n catalogs.
- `workdocs/ai/specs/features/add-properties-library-controls/evidence/PROPOSALS.md` - the three shapes judged in `REPORT.md` `## Decision`.
