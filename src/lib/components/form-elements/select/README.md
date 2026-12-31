# DcfSelectComponent (`ngx-decaf-select`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Single-selection dropdown form element with TWO render branches, selected by the `native`
input. Since 2026-11-18 it never renders a native `<select>`. Extends `DcfFormSelectorFieldDirective` (hence `DcfFormFieldDirective` /
`DcfBaseDirective`), renders options from `SelectOption[]`, and keeps the model, the reactive
form control and the rendered control in sync. Registered with the Decaf engine via
`@Dynamic()`.

- **`native: true` (default)** — a custom combobox: a trigger (`role="combobox"`) showing the
  selected option text (or the placeholder) with a chevron that rotates while open, and a
  `role="listbox"` panel styled like the multi-select panel. Above 6 options
  (`SELECT_SEARCH_THRESHOLD`) the panel starts with a search box; the option list keeps
  `max-h-60` and scrolls (`overflow-y-auto`). The combobox keyboard, panel and filter logic
  lives in this class and is inherited by `ngx-decaf-multi-select`.
- **`native: false`** — an `ion-select` (the upstream crud-field control surface), skinned to
  the library's field look via the `ionic.scss` overrides. Its chevron and clear action are
  overlay `ngx-decaf-icon` sprite icons, aligned over the select without changing its height.
  This needs no ionicons asset from the consuming app. The `chevronIcon` slot carries `z-10`:
  Ionic paints the `ion-select` host as a positioned element with `z-index: 2`, so without it
  the opaque dark surface covers the chevron (BUG-10-12-2026-03). Focus uses `:focus-within`
  because the real focus lands on a button inside the element's shadow root. Like the
  text field, the ionic trigger shows one indicator: the border colour and the 3 px ring from
  `ionic.scss`, with `focus-within:outline-hidden` (TICKET-22-12-2026-02).

## Consumer API

```html
<ngx-decaf-select
  name="country"
  [(value)]="selected"                 <!-- model: selected option value -->
  [options]="[{ value: 'us', text: 'United States' }]"
  [native]="true"                      <!-- false renders ion-select instead of the combobox -->
  [ariaDescribedBy]="'country-help'"   <!-- extra description id(s), merged with the error id -->
  [controlled]="false"                 <!-- true leaves rendered value under host ownership -->
  [placeholder]="'Choose...'"          <!-- trigger text while empty (falls back to common.select) -->
  [label]="'models.country'"
  [required]="true"
  [disabled]="false"
  [hint]="'errors.someHint'"           <!-- or helperText -->
  [translatable]="true"                <!-- pipes option text through translate -->
  [compareWith]="fn"                   <!-- option equality for getSelectedOptionLabel -->
  [clearInput]="true"                  <!-- force the inline clear button -->
  [disableClear]="true"              <!-- never render the clear button; wins over clearInput -->
  [className]="'w-full min-h-9 rounded-md border px-2'" <!-- caller layout and paint classes -->
  [interface]="'popover'"              <!-- ion branch: 'popover' | 'alert' | 'action-sheet' -->
  (changeEvent)="onChange($event)"     <!-- { value } + native event -->
  (openEvent)="onOpen()"
  (cancelEvent)="onCancel()"
  (dismissEvent)="onDismiss()"
  (blurEvent)="onBlur($event)"
  (focusEvent)="onFocus($event)"
/>
```

Also declared: `interfaceOptions`, `cancelText` (`'Cancel'`), `okText` (`'OK'`),
`selectedText`. Programmatic `open()` / `close()` are available: they delegate to the
ion-select when present, otherwise they open/close the combobox panel (`toggleDropdown`),
emitting `openEvent` / `dismissEvent`. Public shared state: `isOpen`, `activeIndex`,
`searchTerm`, `searchable`, `visibleOptions`.

### Behavior contracts

- **Blank empty option gets a generic label**: an option whose value is empty (`''`, `null`,
  `undefined`) and whose `text` is blank (empty, whitespace, missing) is shown as
  `component.select.no_selection` ("No selection" / "Nenhum selecionado"). Done once in
  `resolvedOptions` (`DcfFormSelectorFieldDirective`, never mutates `options`); the trigger, panel rows,
  search filter, ion-select options and modal read `resolvedOptions()`, not `options()`. A consumer label is never
  overridden and the component never adds an empty option to a list that has none.
- **Placeholder palette (owner decision 2026-12-10)**: `placeholder:text-gray-500` /
  `dark:placeholder:text-white/50` — 4.84:1 on white and 5.26:1 on the dark surface,
  measured on canvas-composited pixels. The earlier `gray-400` (2.60:1) and
  `white/30` (2.68:1) fail WCAG 2.2 AA and must not come back; disabled controls use the
  shared `DISABLED_FIELD_CLASSES` palette (`gray-600` on `gray-100` light, `gray-400` on
  `gray-800` dark, no opacity, 4.5:1) and disabled option rows use `optionDisabled`
  (`cursor-not-allowed` + `DISABLED_TEXT_CLASSES`).
- **Icon roles**: trailing chevron and clear X are 18px (`size="small"`); the clear X is centred in the start strip.
- **Clear button position (do not regress): a full-height strip at the START of the control, separated from the value by a 1px divider (field border color, light and dark); width `max(2rem, T*8/9)` with T = `--dcf-control-height`, and the control reserves `pl-[strip + 0.75rem]` only while it shows. The end side (the chevron stays at the end) carries no clear reservation. `disableClear` (boolean, default `false`, inherited from `DcfFormFieldDirective`) never renders it and wins over `clearInput`, the value and the required state. The ion-select branch gets `dcf-select-clearable` (start padding in `ionic.scss`) while it shows; its end padding is the chevron only.**

- **Combobox contract (born compliant, same as multi-select)**: the trigger carries
  `role="combobox"`, `aria-haspopup="listbox"`, `aria-expanded`, `aria-controls` (only while
  open), `aria-labelledby` (the label host `${inputId()}-label`, else an `aria-label` from the
  placeholder), `aria-required`, `aria-disabled` and `aria-activedescendant`
  (`${inputId()}-option-${activeIndex()}`, moved to the search box when it exists). Rows are
  `role="option"` with `aria-selected`, `aria-disabled` and per-instance ids. Keyboard:
  ArrowUp/Down with wrap (a closed trigger opens on ArrowDown), Home/End, Enter selects the
  active option exactly once through `handleSelect` (the path a click takes), Space toggles,
  Escape closes and returns focus to the trigger (it is default-prevented only when it closes an
  open panel, so a hosting `ngx-decaf-dialog` stays open), Tab closes without trapping, and a focus
  move out of the control closes the panel. Disabled/readonly never open (readonly renders the
  plain-text branch). The wrapper raises to `z-30` while open so the panel is not covered by
  following fields.
- **Search (more than 6 options)**: a text input (accessible name `component.select.search`)
  above the list, focused on open. Typing filters `visibleOptions` case-insensitively on the
  RENDERED text (`optionLabel`: translated when `translatable`, raw otherwise) and re-activates
  the first match; ArrowDown/Up move the active option from the search box, Enter selects it.
  An empty result renders a translated `component.select.no_results` status row. The term
  resets when the panel closes. With 6 options or fewer there is no search box. Focus shows ONE
  indicator (TICKET-10-12-2026-02): the `searchInput` slot carries `focus:outline-none` plus the
  strong focus border (`focus:border-primary-500`, `dark:focus:border-primary-300`) and a 3px ring
  glow (`focus:ring-3 focus:ring-primary-500/20`) — the browser default outline is suppressed, so
  no second rectangle is drawn around the border.
- **Selection (`handleSelect`)**: skips disabled options; uncontrolled it writes `value`, the
  bound control (found through `formControl()` or the form group; marked dirty) and emits
  `changeEvent`; controlled it only emits (the host keeps the rendered value). Then it closes
  the panel and refocuses the trigger. `changeEvent` and `value` carry the option's ORIGINAL
  value (numbers, objects, ...), because there is no native `<select>` stringification.
- **Rendered value (`shownValue`)**: the host value while `controlled`, else the bound control
  value (tracked through `valueChanges`) when a control exists, else `value()`. The trigger
  text is the option matching it through `compareWith` / `compareValues`.
- **Form binding**: the combobox branch has no `formControlName`; both the FormGroup-bound and
  the standalone copies render the same `customSelect` template. `blur` marks the control
  touched. The ion branch keeps `[formControlName]` / `[name]`.
- **Interface resolution (ion branch, `resolvedInterface`)** — upstream crud-field scheme:
  more than 10 options upgrade a `popover` request to the `modal` pseudo-interface, at most
  one option forces `popover`, any other requested interface (`alert`, `action-sheet`) passes
  through untouched. `modal` is NOT an Ionic interface: the click is intercepted
  (`handleSelectClick` cancels the native presentation) and the options are presented through
  `getNgxSelectOptionsModal` instead; a confirmed dismissal with a different value is applied
  via `setValue` and re-emitted as `changeEvent`. On the modal branch the ion-select renders
  only the currently selected option (non-selected ones are hidden).
- **READ/DELETE/readonly branch**: plain text of the selected option label
  (`getSelectedOptionLabel(value()) || value() || '-'`) — no control rendered, regardless of
  `native`. A matched option label is translated when `translatable`; a raw value with no
  matching option is not.
- **Value display**: the trigger is derived from `shownValue`, so one-way `[value]` bindings,
  `setValue()` and control writes update the displayed selection with no DOM sync. User
  changes flow through `handleSelect` (combobox) / `handleIonChange` (ion), which set `value`,
  sync `formControl` (marking it dirty) and emit `changeEvent`.
- **Clear button (both branches)**: rendered when a value is present, the control is editable,
  and either `clearInput` is true or the field is not required, and `disableClear` is false. Calls `handleClearValue` (value →
  `undefined`, bound standalone or group control → `null`, marked dirty). The ion branch emits
  `changeEvent` with an empty value after clearing so controlled hosts can accept the clear.
  `handleClearValue` stops the click before it can open the select or trigger modal interception.
- **Caller description**: `ariaDescribedBy` is forwarded to both select branches.
  `resolvedAriaDescribedBy` lists caller ids, then `<inputId>-error` while in error, then
  `<inputId>-helper` last (a helper id arriving through `ariaDescribedBy` from the crud-field
  pass-through is moved to the end); the attribute is omitted when empty.
- **Error and helper are independent**: both `@if` blocks render together — the shared
  `ngx-decaf-field-error` shows the validation message (never a fallback to the hint
  text) and the `<p id="<inputId>-helper">` keeps rendering below it. The two wrappers share
  one `ng-template` for those message lines.
- **Controlled mode**: with `controlled="true"`, change events emit the requested value while
  the control continues to display the host's `value` until the host updates it. The default
  `false` keeps the existing user-driven value update behavior.
- **Error/success styling**: the combobox trigger carries `elementClass`, which composes the
  shared `formFieldTheme` base plus default/disabled/error state from control status events;
  the `success` state paints the default palette (no colour change). The ion branch carries
  the `dcf-select` hook class plus `dcf-select-error` / `dcf-select-success` /
  `dcf-select-disabled` state classes bound from the same signals; the visual skin lives in
  `src/assets/theme/overrides/ionic.scss` (trigger + `.dcf-select-popover` panel), keyed on
  the error and disabled classes (`dcf-select-success` has no skin and paints the default
  trigger).
- **Keyboard focus (ion branch)**: the `ion-select` host takes its classes from the `ionicTrigger`
  theme slot — the `dcf-select` hook plus `focus-within:outline-hidden` (a transparent outline
  that stays visible in forced-colors mode). The indicator is one border colour (primary or
  danger; lighter primary in dark) and a 3px ring, both in `ionic.scss`. Keyboard focus
  lands on a button inside the element's shadow root, so `:focus-visible` and
  `:has(:focus-visible)` on the host never match: the indicator shows whenever the control holds
  focus.
- **Error message contract**: while `error()` is set, the message renders through the shared
  `ngx-decaf-field-error` (`role="alert"`, `id="name()-error"`, same as crud-field) and the
  control binds `aria-invalid="true"` + `aria-describedby="name()-error"` on BOTH branches;
  when the error clears, the error element and both attributes disappear and the
  hint/helperText `<p>` renders again. Inside a crud-field the field DEFERS to it via the
  `DCF_CRUD_FIELD_HOST` token (crud-field provides itself under it): no duplicate message —
  crud-field renders the single shared block while this component keeps the state classes and
  the aria attributes. An error with no message (no validation message, no hint) renders
  nothing — only the border and the aria attributes.
- **Popover skin opt-out**: `resolvedInterfaceOptions` injects `cssClass:
'dcf-select-popover'` under the caller's `interfaceOptions`; a caller-provided `cssClass`
  replaces it and opts out of the panel skin.
  The skin marks the checked row (tinted background plus the mark: md shows the radio on every
  row, iOS shows the check) and outlines the row that has the keyboard focus (2px, primary;
  lighter step in dark), because Ionic removes the native focus outline of `ion-radio`.
- **Dark palette**: the custom combobox root carries `#component`, where the base
  directive adds `dcf-palette-dark`. `dark:` utilities inside the panel only apply
  below an element with that class; keep the reference on the custom-select root.
  The selected option text uses `dark:text-primary-300`, the lowest primary step that keeps
  4.5:1 on the hovered and keyboard-active gray-800 row (`dark:text-primary-400` measured 3.95:1,
  BUG-22-12-2026-15). The selected option icon uses `dark:text-primary-400`.
- **Modal-child/label sanitation**: `parseSelectLabel` rewrites the Ionic shadow-DOM
  `.select-text` from the button `aria-label` after `setValue` or
  `handleModalChildChanges`, only when `type` is SELECT and `translatable` is false.

The Ionic select exposes the `required` input through `aria-required` without adding Angular required validation.

## Gotchas (do not regress)
- **`className` reaches both the wrapper and the trigger** (BUG-22-12-2026-09): the wrapper keeps the
  caller's layout classes (width, margin, responsive classes) because it anchors the panel and the
  clear button, while the trigger takes the paint classes (border, background, padding, text). The
  `combo` wrapper slot neutralizes border, padding, background, shadow and ring, so a bordered
  `className` draws ONE box on the trigger. Do not drop those neutralizers or move `className` to
  the trigger only: the panel would open wider than the field and the clear button would leave it.
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

- **The host fills its column by default** (ONE global rule in `src/assets/main.no-core.scss`,
  shared by every text-like control): inside `@layer base` the host is a block with
  `width: 100%`, so in a flex container (the `dcf-grid`) it fills the cell instead of
  shrink-wrapping to its trigger content. Utilities win by layer order, so `hidden` still hides
  and toolbars that pin a width (`class="w-44"` in charts/gantt) keep it (BUG-12-12-2026-01,
  TICKET-12-12-2026-03).
- **Handler-driven writes must go through `handleSelect(value)`, not `value.set()` alone** (found
  on the barcode model route, 2026-11-20): when the field is form-bound, `shownValue` (and so the
  trigger label) follows the `controlledFormValue` mirror of the form control, which only
  `handleSelect` (or the user) updates together with the model. A raw `value.set()` changes the
  model but leaves the trigger text stale. The same applies to a host that writes the model
  directly while a form group is attached.
- **Do not reintroduce a native `<select>`** in the default branch: the trigger, panel and
  keyboard model are one contract with the multi-select. Option values are no longer
  stringified; consumers that coerced `changeEvent.value` can drop the coercion.
- **A placeholder cannot be re-picked**: an empty `value()` only comes from the clear button /
  `handleClearValue` (or the host), because the placeholder is trigger text, not an option.
- **Shared with the multi-select**: `isOpen`, `activeIndex`, `comboboxEl`, `toggleDropdown`,
  `moveActive`, `setActive`, `handleTriggerEnter`, `handleEscape`, `visibleOptions` and the
  panel/option/chevron theme slots are declared here and inherited by
  `DcfMultiSelectComponent` (its only override is `initialActiveIndex`). Change them with the
  multi-select spec running.
- **The panel is in the browser top layer** (`[dcfOverlayPanel]`, anchored to the combobox
  trigger, same width, flips above when it does not fit): ancestor `overflow`, `ion-card` and
  `ion-content` no longer clip it. It keeps its `absolute` classes as the no-Popover-API
  fallback; do not remove them. Outside click / Escape stay with this component.
- **Option rows track by `$index`**, not by value — replacing the options array re-renders
  the whole list.
- **`open()`/`close()`** delegate to the ion-select when the `#component` host element exposes
  `open`/`close`; on the combobox branch they toggle the panel.
- **`native` defaults to `true`** — consumers get the custom combobox unless they opt into
  `ion-select` explicitly.
- **`boundInterface` casts the `modal` pseudo-interface to Ionic's `SelectInterface`** — safe
  only because `handleSelectClick` intercepts the click on the modal branch; do not remove the
  interception or ion-select will try to present an invalid interface.
- **Ionic 9 ion-select shadow layout**: the overlay controls are siblings of the `ion-select`
  inside a `relative` wrapper. Ionic's own icon is hidden with `::part(icon)`; the wrapper's
  right padding keeps text clear of the absolutely positioned sprite icons. Ionic's
  `toggleIcon` / `expandedIcon` pattern is not used because consumers do not guarantee the
  `/svg/` ionicons assets that pattern loads. The sibling clear button bypasses the select host.
- **Ionic's own focused highlight is killed** in `ionic.scss`
  (`--highlight-color*` all `transparent`): focus feedback is exclusively the library's
  `:focus-within` ring. Never re-enable the Ionic highlight for this control.
- **The ion-select host is `display: block`** in the override (the inline-block default
  ignores `width: 100%` inside the form-row flex container and shrinks the control to its
  text).

## Testing

Spec: `select.component.spec.ts` — creation, label rendering, click/keyboard selection →
value + `changeEvent` (original, non-string values), panel rows, preselected value in the
trigger, placeholder, disabled options, form control write/dirty/external update, clear
button rules, open/close/cancel/dismiss events, the accessibility contract (combobox/listbox
attributes, per-instance ids, ArrowUp/Down wrap, Home/End, Enter once, Escape refocus, Tab and
focus-out close, disabled/readonly never open), the search block (threshold 6, filter,
translatable vs raw text, no-results row, ArrowDown from the search, reset on close, scroll
classes), controlled mode on both branches, the interface-resolution scheme, the error
contract, and the full `selectTheme` contract (every slot rendered through the component).
The host width contract lives in the shared global rule spec,
`src/lib/components/form-elements/host-width.spec.ts` (block + full width, suppressed by a
`w-*` utility).
Run:

```bash
npm run test:fast -- --include='**/select.component.spec.ts' --include='**/multi-select.component.spec.ts'
```

Story: `src/lib/components/form-elements/select/select.stories.ts` — `Default` (args-driven), `Open`, `Searchable`,
`Scroll`, `States`, `Controlled select`, `Edge cases`, `Ionic (native=false)`, `Ionic
interfaces`, `Dark mode` and `Dark mode (open)`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-select [theme]="{ readonlyGroup: 'custom-class' }">…</ngx-decaf-select>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
