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

- **Placeholder palette (owner decision 2026-12-10)**: `placeholder:text-gray-500` /
  `dark:placeholder:text-white/50` — 4.84:1 on white and 5.26:1 on the dark surface,
  measured on canvas-composited pixels. The earlier `gray-400` (2.60:1) and
  `white/30` (2.68:1) fail WCAG 2.2 AA and must not come back; disabled controls
  are exempt and keep their own muted color.
- **Icon roles**: trailing chevron 18px, chip remove X 14px; the chip remove element
  carries `focus-visible:outline-2` (it is a `role="button"` div, not a native button).

- `handleSelect` toggles membership; `removeOption` (chip close button) filters one
  value out. Both update `selectedOptions` + `selected` + `value` signals, set the
  form control and mark it dirty, then emit the new array.
- Dropdown opens via click, Enter or Space on the trigger (`Space` preventDefaults);
  closes via Escape; toggling emits `openEvent`/`dismissEvent`. Disabled/readonly
  triggers never open.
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
  box and the trigger stays `min-h-11` (44px), matching the text input.
- **Accessibility (born compliant, S4/S5)**: trigger is `role="combobox"` with
  `aria-expanded`/`aria-controls`/`aria-labelledby` and `aria-activedescendant`
  pointing at `${inputId()}-option-${activeIndex()}`; the panel is `role="listbox"`
  with `role="option"` rows carrying `aria-selected` and per-instance ids; keyboard
  model is ArrowUp/Down with wrap, Home/End, Enter selecting exactly once through the
  same `handleSelect` path a click uses, and Escape closing and returning focus to
  the trigger. Every user-visible string goes through the i18n catalogs.
- **Error contract**: while `error()` is set the control carries
  `aria-invalid="true"` + `aria-describedby="name()-error"`. The message itself is
  ownership-split like the select: standalone instances render the shared
  `ngx-decaf-field-error` (falling back to the translated hint); instances hosted in
  a crud-field defer to it via the `DCF_CRUD_FIELD_HOST` token — crud-field keeps
  rendering the single message.

## Gotchas (do not regress)

1. **Keep emitting the array on `selectionChangeEvent` only** — crud-field's
   `handleChildSelection` exists because the Ionic-shaped `changeEvent` cannot express
   arrays; widening it back would desync the adapter.
2. The trigger/panel is a custom dropdown (not an Ionic overlay) — keyboard handling
   (Enter/Space/Escape) is part of the contract, spec-covered.
3. **Do not remove the open-state `z-30` on `dropdownWrap`** — without it the panel's
   `z-40` is trapped in its own `z-20` stacking context and the next field paints
   over the open dropdown.
4. **An error state with no message renders nothing** — the shared field-error
   component hides itself on an empty message, so `error: true` without a validation
   message or hint keeps only the error border and the aria attributes. Specs set a
   hint alongside `error` on purpose.

## Testing

Spec: `multi-select.component.spec.ts` — creation, label, `defaultSelected` init,
toggle on select, Enter/Space open, Escape close, Enter select on an option row,
value->text mapping, disabled no-open, chip removal emission, theme contract
(trigger states, chevron rotation, option accents, panel/option classes), option
semantics/keyboard model/select-once (C13–C15), the open-state wrapper z-raise, and
the standalone field-error rendering. Run:

```bash
npm test -- --include="**/multi-select.component.spec.ts"
```

Stories: `src/stories/multi-select.stories.ts`.
