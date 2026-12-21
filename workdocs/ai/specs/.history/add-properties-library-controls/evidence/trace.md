# Trace evidence — add-properties rebuilt on library controls

Verified by the planner on branch `DECAF-26_control-size-tokens` at base commit
`4733d7b094e52067ce15ac41f0ef6dbbc92ee4ea` (working tree clean; HEAD advanced from `e9181c3f`
by a concurrent skills-only commit `4733d7b0` while planning).

## Current component — gaps

- `src/lib/components/add-properties/add-properties.component.ts:49-57` — selector
  `ngx-decaf-add-properties`, imports `[CommonModule, TranslatePipe, DcfIconComponent]` only; no
  `DcfInputFieldComponent` and no `DcfButtonComponent`.
- `src/lib/components/add-properties/add-properties.component.ts:63-110` — inputs `className`
  (63), `enableDarkMode` (70), `uid` (76), `locale` (82), `refreshing` (88), `inputObject` (95),
  `readonlyProperties` (103), output `objectBuildEvent` (110).
- `src/lib/components/add-properties/add-properties.component.ts:123-130` — `theme` input and
  `resolvedTheme` computed. `theme.ts` is NOT exported from `src/lib/components/index.ts:7`
  (only the component file is exported), but `theme` is a public input typed
  `Partial<IAddPropertiesTheme>`.
- `src/lib/components/add-properties/add-properties.component.ts:136-163` — public state:
  `newKey` (136), `newValue` (142), `builtObject` (149), private `deletedKeys` (156),
  `elementClass` (163) = `resolvedTheme().root + className`.
- Methods: `constructObject` (193-205), `modifyProperty` (215-221), `deleteProperty` (231-240),
  `objectKeys` (247-249), `builtObjectValue` (258-261), `buildObject` (269-272),
  `handleNewKeyInput` (280-282), `handleNewValueInput` (290-292), `resetNewProperty` (299-302),
  private `snapshot` (309-313), `isReadonly` (321-323). Dark palette effect (177-183).
- `add-properties.component.html`:
  - existing-row loop (2-46): raw `<label class=field><span class=label>…</span><input type=text
    class=input …></label>` for name (4-13) and value (14-24); raw icon `<button>` save (26-34)
    and delete (35-43).
  - `#propValue` template ref at line 17; save click reads `propValue.value` at line 31.
  - name input never writes into the object (`modifyProperty(key, propValue.value)` only).
  - `[attr.readonly]="readonlyProperties().includes(key) ? true : null"` on both inputs (11, 22);
    `[disabled]` on both buttons (29, 38).
  - add row (47-88): two raw labelled inputs bound to `newKey()`/`newValue()` signals via
    `(input)` handlers; action buttons (70-85) rendered only `@if (newKey())` (68).
  - `aria-label`s (30, 39, 73, 81) are `component.add_properties.save/delete/add/cancel` —
    identical on every row, no property name.
  - no `aria-live` region, no focus management.
- `src/lib/components/add-properties/theme.ts:25-35` — `IAddPropertiesTheme` slots: `root`,
  `row`, `field`, `label`, `input`, `actions`, `saveButton`, `removeButton`, `addRow`.
  Control-owned class strings at 50-51 (`input`), 53-54 (`saveButton`), 55-56
  (`removeButton`); layout at 46-49, 52, 57-58. Contract `as const satisfies` at 45-59.
- `src/lib/components/add-properties/add-properties.component.spec.ts`:
  - helpers query `.dcf-add-properties-row` / `.dcf-add-properties-add` and raw
    `input`/`button` (20-28);
  - theme slot sweep (122-140) asserts every old slot and `custom-root` on root;
  - defect tests 1-3 (142-204): row edit by key + value input, inherited-key delete tombstone,
    readonly guard; readonly row test asserts `input.hasAttribute('readonly')` and disabled
    buttons (196-197);
  - add/discard tests (206-243) expect aria-labels `'Add property'` (217) and
    `'Discard new property'` (218);
  - a11y test (245-269): every button aria-label truthy; row button labels `'Save property'`
    (255) / `'Delete property'` (256); every input inside a `<label>` with text (260-261); zero
    `style` attrs (267); zero `[id]` elements (268);
  - catalog key test (271-284) scans the template for `component.add_properties.*` keys and
    checks both `src/lib/i18n/data/en.json` and `pt.json`;
  - dark palette (286-302); `expectThemeOverrideRendered(fixture)` (304-306).
- `src/lib/components/add-properties/README.md` — consumer API (13-36), behavior contracts
  (38-59), gotchas (61-74), testing (76-85), theme override (87-98).
- `src/stories/add-properties.stories.ts` — stories Default (52), ReadonlyProperties (55-61),
  Empty (64-70), AddProperty (76-97), DiscardDraft (99-118), DarkMode (121-142), ThemeOverride
  (144-151). Play functions select `.dcf-add-properties-add` / `.dcf-add-properties-row`
  (88-95, 108-114). DarkMode hand-rolls the dark decorator instead of `enterDarkMode()`.

## Caller — unchanged contract expected

- `src/lib/components/builders/model/model-builder.component.html:462-468` (child-model extra
  props): `[inputObject]="prop.uiChild?.props ?? {}"`, `[className]="resolvedTheme().grid3"`,
  `[readonlyProperties]="['name', 'multiple']"`, `(objectBuildEvent)="updateUiChildProperties(i, $event)"`.
- `src/lib/components/builders/model/model-builder.component.html:602-608` (`uilistprop` extra
  props): `[inputObject]="prop.ui.uilistpropProps ?? {}"`, `[className]="resolvedTheme().grid3"`,
  `(objectBuildEvent)="handleUiListPropProps(i, $event)"`.
- Import/registration: `model-builder.component.ts:52` and `:119`; handlers at `:512` and `:898`.
- Consumer is not expected to change; it binds only the kept inputs/output.

## Library controls to compose (facts verified this run)

- `ngx-decaf-input` = `DcfInputFieldComponent`, `src/lib/components/form-elements/input-field/input-field.component.ts:40-52`,
  extends `DcfFormFieldDirective`.
  - inputs: `value` model (`base.directive.ts:313`, so `[value]` + `(valueChange)`), `label`,
    `placeholder`, `disabled` (`form-field.directive.ts:259`), `readonly` (`:275`),
    `ariaDescribedBy` (`input-field.component.ts:125`), `size` (`:122`, `small|default|large`),
    `name`, `for`, `uid` (random per instance, `base.directive.ts:243`).
  - template `input-field.component.html:1-21`: when `operation()` is READ/DELETE **or
    `readonly()` is true**, renders `ngx-decaf-label` (only `@if (label())`) + read-only text
    `{{ value() || '-' }}` — there is NO native readonly `<input>` branch. Inside the editable
    branch (23-73) the `<input>` carries `[id]="inputId()"` and `[attr.readonly]` is always null
    (the branch is only reached when `readonly()` is false).
  - `inputId()` = `for() || (name() ? name-uid : uid-control)` (`form-field.directive.ts:207-209`).
  - editable branch renders `<ngx-decaf-label [for]="inputId()" [label]="label()">` (24-29) and
    the input with `[value]="value() ?? ''"`, `[formControl]="resolvedControl()"`,
    `(input)="handleInput($event)"` (49-73); `handleInput` sets `this.value.set(val)` and emits
    `inputEvent` (`input-field.component.ts:189-195`), so the `value` model emits `valueChange`.
  - host gets `id` = `uid()` via `DcfBaseDirective` host binding (`base.directive.ts:66`), unique
    per instance (random uid), so no static/duplicate id.
  - readonly branch still renders only a label when `label()` set (`input-field.component.html:7-13`).
  - theme sizes `input-field/theme.ts:58-62`: default `h-(--dcf-control-height) text-sm leading-5`,
    small `calc(...) - 0.5rem`, large `+ 0.75rem`.
  - standalone usage analog: `src/lib/components/builders/model/model-builder.component.html:52-58`
    (`[label]="key"`, `[placeholder]="key"`, `[value]="expr"`, `(valueChange)="…"`);
    translated label + `ariaDescribedBy` analog `modal-confirm.component.html:46-54`.
- `ngx-decaf-button` = `DcfButtonComponent`, `src/lib/components/button/button.component.ts:35-44`.
  - inputs: `color` (58), `fill` (63: `solid|light|outline|clear`), `size` (70), `shape` (76:
    `round` ignores size), `disabled` model (96), `label` (143), `ariaLabel` (168; translated:
    key resolves, raw text kept) + `aria-label` alias (170), `ariaControls`/`ariaHasPopup` etc.,
    output `clickEvent` (216).
  - `button.component.html:46-90` renders native `<button>` (or `<a>` when `href`), binds
    `[attr.aria-label]="(resolvedAriaLabel() | translate) ?? (label() | translate) ?? null"`,
    `[disabled]="disabled()"`, projects `<ng-content>` and `(click)="handleClick($event)"`.
  - `button/theme.ts:120` — `shape.round`: `rounded-full w-(--dcf-control-height)
    h-(--dcf-control-height) p-0 text-sm` (36px desktop / 44px coarse-narrow via token).
  - `button/theme.ts:142-243` — `fill: 'clear'` variants per color: `success` (178),
    `error` (100), `primary` (149), `default` (233), etc.; focus ring and disabled interaction
    at 113, 139-140.
  - icon-only pattern analog: `model-builder.component.html:9-22` and `:288-323` show
    `ngx-decaf-button` with projected `ngx-decaf-icon aria-hidden="true"`.
  - `button/README.md:47-58` — aria-label aliased input contract; `:92-96` gotcha.

## i18n

- `src/lib/i18n/data/en.json:208-219` and `src/lib/i18n/data/pt.json:208-219` hold
  `component.add_properties.*` (`prop_name`, `prop_value`, `new_prop_name`, `new_prop_value`,
  `property_name_placeholder`, `property_value_placeholder`, `save`, `delete`, `add`, `cancel`).
  Only add-properties uses these keys (grep across `src/`, `tests/`).
- Named interpolation works with single braces: `component.multi_select.remove_option` =
  `"Remove option {option}"` (`en.json:1135`) used at
  `src/lib/components/form-elements/multi-select/multi-select.component.html:89` with
  `| translate: { option: text }`. Positional `{0}` used at `en.json:978`/`:1405`.
- `ngx-decaf-label` translates `label` (`label.component.ts` displayLabel; template
  `label.component.html:1-10` renders `<label [attr.for]="for() || null">`).

## Skill rules in force (commit `4733d7b0`)

- `workdocs/ai/skills/decaf-angular-component/SKILL.md:45` — Library controls, never raw controls:
  compose `form-elements/*` (`ngx-decaf-input` standalone `[value]`/`(valueChange)`, analog
  `builders/model`) and `ngx-decaf-button` (icon-only: `shape="round"`, `[ariaLabel]`, projected
  `ngx-decaf-icon`) instead of raw `<input>`/`<button>` with own classes; exceptions (i)-(iv) do
  not cover add-properties rows.
- `decaf-angular-component/SKILL.md:140` — Repeated rows: each repeated action names its row;
  translated `aria-label` with the row's label/index (`Remove property {name}`), never the same
  bare name on every row.
- `decaf-angular-component/SKILL.md:141` — Add/remove focus: after add focus the new row's first
  control; after remove focus next row's equivalent action, else previous, else the add button;
  resolve after change detection (analog `fieldset.component.ts:1000-1024`); announce through a
  polite live region (`aria-live="polite"`, sr-only, translated text; analog
  `toast.component.html:15-20`).
- `decaf-angular-testing/SKILL.md:70` — every UI change proves WCAG 2.2 AA, no serious/critical
  axe finding on the rendered host in light and dark; repeated-row components assert
  row-specific names, focus target after add/remove and live-region text.
- `decaf-angular-styling/SKILL.md:105-111` — touch targets: a standalone icon action is
  `ngx-decaf-button shape="round"` (square of `--dcf-control-height`, 44px coarse pointer) and
  takes no touch-target class.
- `decaf-angular-component/SKILL.md:69-90` — `theme.ts` contract (`theme` input, `resolvedTheme`,
  `mergeTheme`, exported `<x>Theme` const, every slot DOM-asserted, JSDoc); OOCSS/utility-first:
  no new BEM hooks, drop dead hooks in a class string being changed.
- `decaf-angular-component/SKILL.md:128-145` — accessibility contract (label association,
  translated names, unique ids from `uid()`, no dangling ids, error contract).
- `decaf-angular-testing/SKILL.md:62` — theme contract in specs (`expectSlotRendered` + override
  through `fixture.componentRef.setInput('theme', ...)`); `:71` no dangling associations; `:70`
  axe.

## Baseline gates measured by the planner

- Scoped unit:
  `npm run test:fast -- --include='lib/components/add-properties/add-properties.component.spec.ts' --include='lib/components/builders/model/model-builder.component.spec.ts'`
  → `Test Files 2 passed (2)`, `Tests 47 passed (47)` (add-properties 14, model-builder 33),
  vitest 5.34 s, wall 30 s.
- Typecheck (local TS 6.0.3; `npx tsc` resolves 5.8.3):
  `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` and
  `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0, 17.3 s.
- Lint: `rtk proxy npm run lint` → `All files pass linting.`, exit 0, 12.5 s.
- Generated CSS freshness: `npm run check:lib-css` → `All committed generated CSS matches its
  sources.`, exit 0, 4.2 s.
- Full suite not run in baseline (testing skill measures ~6 min, ~440 spec files); per flow
  "Gates" item 3 it runs once detached at the final head (change to shared library code).

## Open design forks (for PROPOSALS.md)

1. Readonly rendering with `ngx-decaf-input`: `[readonly]="true"` yields the library's read-only
   text view (label + `value() || '-'`, no focusable control) vs `[disabled]="true"` (disabled
   input) vs a raw readonly input (non-conforming under the skill).
2. Which `IAddPropertiesTheme` slots survive ("own input/button classes leave theme.ts"): e.g.
   keep layout `root`, `row`, `actions`, `addRow` (+ maybe `field` wrapper for layout) and drop
   `field`/`label`/`input`/`saveButton`/`removeButton`; consumer override contract changes.
3. Per-row draft state shape (`Record<string, string>` signal map keyed by property key vs one
   signal per row) and clearing behaviour when a row is deleted/re-added.
4. Focus target after add (new row's first control: value input if the name field is a read-only
   text view) and after delete of the last row (no rendered "add button" unless `newKey()` is
   non-empty; candidates: add-row name input vs making the add action always rendered).
5. Accessible-name i18n key shape (reuse `save`/`delete`/`add`/`cancel` with `{name}` params vs
   new key names) and the live-region announcement keys/copy.
6. Whether the `ngx-decaf-input` labels stay "Prop name"/"Prop value"/"New Prop name"/"New Prop
   value" per row (visible labels) and whether row-specific names are needed on fields too.
