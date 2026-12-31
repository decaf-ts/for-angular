# DcfMultiSelectComponent (`ngx-decaf-multi-select`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Multi-value selection dropdown with selected chips (tag removal), a custom open/close
dropdown panel and keyboard support. Extends `DcfSelectComponent` (which extends
`DcfFormSelectorFieldDirective`), so it inherits `options`, `optionMapper`,
`compareWith` and the whole `DcfFormFieldDirective` reactive-forms contract. Registered
for dynamic rendering via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-multi-select
  [name]="'tags'"
  [formGroup]="group" [formControl]="ctrl"
  [label]="'Tags'" [required]="true"
  [options]="[{ text: 'A', value: 'a' }]"   <!-- SelectOption[] -->
  [(selected)]="picked"            <!-- (string | number)[] model; two-way bindable -->
  [placeholder]="'Choose...'"      <!-- translated -->
  [className]="extra"
  [operation]="operation()"        <!-- READ/DELETE or [readonly] -> chips-only view -->
  (selectionChangeEvent)="onChange($event)"  <!-- full selection array -->
  (openEvent)=".." (dismissEvent)=".."/>
```

- Inherited from `DcfSelectComponent`: `interface`, `interfaceOptions`, `cancelText`,
  `okText`, `selectedText`, `cancelEvent` (unused by the custom panel but present).
- One emit contract: `selectionChangeEvent` carries the FULL selection array — the
  component never emits the inherited string-valued `changeEvent` (the crud-field
  adapter relies on this and re-wraps it).

### Behavior contracts

- **Required announcement**: `required` renders `aria-required="true"` on the `role="combobox"` trigger; the search input carries none, and no native `required` attribute is emitted.
- **Generic empty label**: inherited from the select; read `resolvedOptions()` (never `options()`) so a blank-label empty-value
  option renders `component.select.no_selection` in chips and rows.
- **Placeholder palette (owner decision 2026-12-10)**: `placeholder:text-gray-500` /
  `dark:placeholder:text-white/50` — 4.84:1 on white and 5.26:1 on the dark surface,
  measured on canvas-composited pixels. The earlier `gray-400` (2.60:1) and
  `white/30` (2.68:1) fail WCAG 2.2 AA and must not come back; disabled controls use the
  shared `DISABLED_FIELD_CLASSES` palette (`gray-600` on `gray-100` light, `gray-400` on
  `gray-800` dark, no opacity, 4.5:1) and the placeholder gets `placeholderDisabled`
  (`DISABLED_TEXT_CLASSES`) while disabled.
- **Icon roles**: trailing chevron 18px, chip remove X 14px; the chip remove element
  carries `focus-visible:outline-2` (it is a `role="button"` div, not a native button).

- `handleSelect` toggles membership; `removeOption` (chip close button) filters one
  value out. Both update `selectedOptions` + `selected` + `value` signals, set the
  form control and mark it dirty, then emit the new array.
- Dropdown opens via click, Enter or Space on the trigger (`Space` preventDefaults);
  closes via Escape (trigger, search box and panel rows; default-prevented when it closes an
  open panel, so a hosting `ngx-decaf-dialog` stays open), by focusout to an element
  outside the wrapper (`handleFocusOut` on `dropdownWrap`, the same inherited mechanism
  the single select uses) and emits `openEvent`/`dismissEvent`. Selecting or deselecting
  an option NEVER closes it — multi selection stays open. Disabled/readonly triggers
  never open.
- **Search box (same rule as the single select)**: rendered only above
  `SELECT_SEARCH_THRESHOLD` options (`searchable()`, inherited); filters by rendered
  text case-insensitively (`visibleOptions()`); the box receives focus on open;
  arrows/Home/End/Enter/Space/Escape and `aria-activedescendant` run over the FILTERED
  list (while searchable, the search box carries `aria-activedescendant` and the trigger
  drops it — mirror of the single select markup); the term clears on close; a
  no-match search renders the `component.select.no_results` row. Already-selected
  options stay in the list with their selected accent — never hide them.
- **Chips carry the badge light primary palette** (`bg-primary-50 text-primary-500
  dark:bg-primary-500/15 dark:text-primary-300`, owner direction 2026-12-11): the
  `chip` and `chipStatic` slots duplicate the badge tokens (never import the badge
  theme). The chip remove affordance uses the same palette's text steps
  (`text-primary-500 hover:text-primary-600 dark:text-primary-300
  dark:hover:text-primary-200`) so the icon keeps the chip text's proven 4.5:1
  contrast (WCAG math locked in `src/lib/tokens.spec.ts` for this exact pairing).
  FLAGGED for owner review: `chipStatic` (read-only chips) was gray before and now
  reads like a selected badge.
- **Focus** — the trigger keeps ONE focus indicator (text-field pattern,
  TICKET-10-12-2026-01): `focus:outline-hidden`, strong border
  `focus:border-primary-500` / `dark:focus:border-primary-300`, `focus:ring-3` glow
  (`focus:ring-primary-500/20`). The `role="combobox"` element IS the bordered trigger
  box, so the `focus:` classes paint on the element that receives focus; do not wrap it
  in a second focusable div (a ring on a child never matches while its parent holds
  focus). Do not reintroduce a `focus-visible` outline on the bordered trigger (double
  indicator), and keep `tabindex` at `-1` while disabled.
- `selectedValuesText` uses the dropdown's option labels for editable and read-only
  chips. With `translatable` enabled, chips update when the language changes. With
  it disabled, chips show literal option text. Unknown values render no chip text.
- READ/DELETE operations and `readonly` render the translated label plus read-only
  chips (or `-` when empty) — no dropdown.
- **Stacking**: the dropdown wrapper is `relative z-20`; while open it additionally
  carries `z-30`, so the open panel paints above the FOLLOWING sibling fields (same
  `z-20` contexts later in the DOM would otherwise cover it — 2026-10-27 fix, proved
  with `elementFromPoint` in the live story).
- **Shared code**: the combobox state and keyboard model (`isOpen`, `activeIndex`,
  `comboboxEl`, `toggleDropdown`, `moveActive`, `setActive`, `handleTriggerEnter`,
  `handleEscape`) and the panel/option/hint theme slots live in `DcfSelectComponent` /
  `select/theme.ts` and are inherited here; this component only overrides
  `initialActiveIndex` (keeps the last active index on open), `handleSelect` (toggle) and
  `chevronClasses`. See the select README.
- **Icons are sprite icons, never font glyphs**: the chevron and the chip remove mark are
  `ngx-decaf-icon` elements (`chevron-down` / `x`); the `ti ti-*` webfont is not loaded by
  this app, so a font-glyph span renders as an invisible zero-size box (the panel and
  option slots that still name font classes are unused). The chevron toggle keeps a 24x24
  box and the trigger stays at least `--dcf-control-height`, matching the text input.
- **Accessibility (born compliant, S4/S5)**: trigger is `role="combobox"` with
  `aria-expanded`/`aria-controls`/`aria-labelledby` and `aria-activedescendant`
  pointing at `${inputId()}-option-${activeIndex()}`; the panel is `role="listbox"`
  with `aria-multiselectable="true"` and `role="option"` rows carrying `aria-selected`
  and per-instance ids; keyboard
  model is ArrowUp/Down with wrap, Home/End, Enter selecting exactly once through the
  same `handleSelect` path a click uses, and Escape closing and returning focus to
  the trigger. Every chip remove button is named by `component.multi_select.remove_option`
  interpolated with that chip's visible label (`{option}` param), so two chips never share
  an accessible name. Every user-visible string goes through the i18n catalogs.
- **Error and helper contract**: while `error()` is set the control carries
  `aria-invalid="true"`; `aria-describedby` lists caller ids, then `<inputId>-error` while
  in error, then `<inputId>-helper` last. The error and the helper are INDEPENDENT blocks:
  the shared `ngx-decaf-field-error` renders the validation message (never a fallback to
  the hint text) and the `<p id="<inputId>-helper">` keeps rendering next to it. Instances
  hosted in a crud-field defer the message to it via the `DCF_CRUD_FIELD_HOST` token,
  referencing the wrapper's helper id through `ariaDescribedBy`.
- **One control surface for form and standalone**: the combobox is not a native
  ControlValueAccessor, so the template never needs a `[formGroup]`/`formControlName`
  context; it writes the bound control directly in `handleSelect`/`removeOption`.

## Gotchas (do not regress)
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

1. **Keep emitting the array on `selectionChangeEvent` only** — crud-field's
   `handleChildSelection` exists because the Ionic-shaped `changeEvent` cannot express
   arrays; widening it back would desync the adapter.
2. The trigger/panel is a custom dropdown (not an Ionic overlay) — keyboard handling
   (Enter/Space/Escape) is part of the contract, spec-covered. The open panel is shown in the
   browser top layer through `[dcfOverlayPanel]` anchored to the combobox trigger (same width,
   flips above when short of room), so ancestor `overflow`/`ion-card` cannot clip it; its
   `absolute` classes stay as the no-Popover-API fallback. Spec: "top-layer panel".
3. **Do not remove the open-state `z-30` on `dropdownWrap`** — without it the panel's
   `z-40` is trapped in its own `z-20` stacking context and the next field paints
   over the open dropdown.
4. **Do not remove the `(focusout)` binding on `dropdownWrap`** — it is the only
   close-on-outside-interaction path the custom panel has; without it the dropdown
   stays open when the user clicks elsewhere on the page.
5. **The panel's `role="listbox"` sits on the inner list, not on the absolute panel
   `div`** — the search box (a text input) must never live inside `role="listbox"`;
   the panel div is a plain container and `theme.dropdownInner` is the listbox.
6. **An error state with no validation message renders nothing** — the shared
   field-error component hides itself on an empty message, so `error()` without a
   control error keeps only the error border and the aria attributes. The helper text is
   NOT a fallback for the error anymore; specs drive the error through a real invalid
   `FormControl`.
7. **The host fills its column by default** (ONE global rule in `src/assets/main.no-core.scss`,
   shared by every text-like control): inside `@layer base` the host is a block with
   `width: 100%`, so in a flex container (`dcf-grid`) it fills the cell instead of
   shrink-wrapping. Utilities win by layer order, so `hidden` still hides and an explicit
   `w-*` width on the host still applies (BUG-12-12-2026-01, TICKET-12-12-2026-03).

## Testing

Spec: `multi-select.component.spec.ts` — creation, label, `defaultSelected` init,
toggle on select, Enter/Space open, Escape close, Enter select on an option row,
value->text mapping, disabled no-open, chip removal emission, theme contract
(trigger states, chevron rotation, option accents, panel/option classes), option
semantics/keyboard model/select-once (C13–C15), the open-state wrapper z-raise, the
standalone field-error rendering, close on focusout (open for focus inside), open-on
select, the badge light primary chip palette, and the search-box suite (threshold,
focus on open, filtered rendering/keyboard/selection, term cleared on close,
no-results row, selected options kept). The host width contract lives in the shared
global rule spec, `src/lib/components/form-elements/host-width.spec.ts`. Run:

```bash
npm test -- --include="**/multi-select.component.spec.ts"
```

Stories: `src/lib/components/form-elements/multi-select/multi-select.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-multi-select [theme]="{ trigger: 'custom-class' }">…</ngx-decaf-multi-select>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
