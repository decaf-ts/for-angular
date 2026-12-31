# DcfDatePickerComponent (`ngx-decaf-date-picker`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Flatpickr-powered date selection input. Extends `DcfFormFieldDirective`; attaches a
Flatpickr instance after view init, supports single, multiple, range and time modes, and
keeps the form control + `value` signal in sync on selection. An editable field shows a
localized, typeable alternate input; its hidden Flatpickr input and all form/output values
remain ISO `Y-m-d`.
Registered for dynamic rendering via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-date-picker
  [name]="'startsAt'"
  [formGroup]="group" [formControl]="ctrl"   <!-- form branch when a group resolves -->
  [label]="'Start date'" [required]="true"
  [placeholder]="'Pick a date'"              <!-- translated -->
  [mode]="'single'"          <!-- 'single' | 'multiple' | 'range' | 'time' -->
  [defaultDate]="date"       <!-- string | Date | array; falls back to value() -->
  [hint]="'ISO format'"      <!-- or helperText -->
  [clearInput]="true"        <!-- force the clear button even when required -->
  [disableClear]="true"              <!-- never render the clear button; wins over clearInput -->
  [operation]="operation()"  <!-- READ/DELETE or [readonly] -> plain text view -->
  (dateChangeEvent)="onDate($event)"   <!-- { selectedDates, dateStr, instance } -->
  (changeEvent)="onChange($event)"/>    <!-- standard field contract -->
```

- Selected dates serialize as `Y-m-d` (`dateFormat: 'Y-m-d'`); `value`, form control,
  `changeEvent.value` and `dateChangeEvent.dateStr` receive that ISO value, and the form
  control is marked dirty.
- The visible alternate input uses `m/d/Y` for English and `d/m/Y` for Portuguese. Its
  Flatpickr calendar locale follows `TranslateService.currentLang` and updates on
  `onLangChange`; only the Portuguese locale chunk is loaded because English is Flatpickr's
  built-in default and these are the library's shipped translation catalogs.
- Typing commits a valid date on Enter or blur. Invalid text stays visible and leaves the
  form control, `value`, and outputs unchanged.
- Flatpickr's generated visible input receives the component input's id (so its label stays
  associated), its placeholder, `aria-invalid`, and `aria-describedby` state. The
  placeholder is resolved from the `placeholder` input, never read back from the hidden
  original: Flatpickr creates the alt input before the first binding pass settles, so a
  DOM read copies the initial empty placeholder and never repairs it (BUG item 6).
- The trailing calendar icon and the clear mark are `ngx-decaf-icon` sprite icons
  (`calendar` / `x`), not `ti ti-*` font glyphs (the webfont is not loaded). They live
  inside `theme.inputWrap`, the wrapper that contains ONLY the control, so the overlay
  stays centred when an error/hint line below grows the field.
- The calendar is created with `static: true` and `monthSelectorType: 'static'`.
- Clear button shows only when a value exists, the field is not disabled/readonly, and
  (`clearInput` or not required) and `disableClear` is false; it runs the inherited `handleClearValue` plus
  `flatpickr.clear()`.

### Behavior contracts

- **Required announcement**: `required` renders `aria-required="true"` on the native `<input>` of both branches (form and standalone); no native `required` attribute is emitted.
- **Placeholder palette (owner decision 2026-12-10)**: `placeholder:text-gray-500` /
  `dark:placeholder:text-white/50` — 4.84:1 on white and 5.26:1 on the dark surface,
  measured on canvas-composited pixels. The earlier `gray-400` (2.60:1) and
  `white/30` (2.68:1) fail WCAG 2.2 AA and must not come back; disabled controls
  are exempt and keep their own muted color.
- **Icon roles**: Calendar and clear X are 18px; the clear X is centred in the start strip.
- **Clear button position (do not regress): a full-height strip at the START of the control, separated from the value by a 1px divider (field border color, light and dark); width `max(2rem, T*8/9)` with T = `--dcf-control-height`, and the control reserves `pl-[strip + 0.75rem]` only while it shows. The end side (calendar icon) carries no clear reservation. `disableClear` (boolean, default `false`, inherited from `DcfFormFieldDirective`) never renders it and wins over `clearInput`, the value and the required state.**

- READ/DELETE operations and `readonly` render label + `value() || '-'` text — no
  input, no Flatpickr.
- Two template branches: with `resolvedFormGroup` the input binds `formControlName`;
  standalone uses a plain disabled-aware input. Both share ONE `ng-template` for the
  message lines. Flatpickr attaches in both, with `allowInput: true` for editable fields.
  The readonly branch has no Flatpickr input.
- Error and helper are INDEPENDENT blocks: the shared `ngx-decaf-field-error` renders the
  validation message (never a fallback to the hint text) and the hint (id
  `<inputId>-helper`) keeps rendering below it. `aria-describedby` lists caller ids
  (`ariaDescribedBy`), then `<inputId>-error` while in error, then `<inputId>-helper` last.
- `ngOnDestroy` destroys the Flatpickr instance before the base teardown.

## Gotchas (do not regress)
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

1. **Flatpickr init is view-driven** (`ngAfterViewInit`, `@ViewChild('dateInput')`):
   it silently no-ops if the input is not rendered (e.g. READ branch) — that is the
   intended read-only path, not a bug to "fix".
2. The clear button condition duplicates the `readonly()` guard even though readonly
   renders the other branch — keep the guards aligned if either changes.
3. The calendar icon and clear button anchor to `theme.inputWrap`, never to the outer
   `group`: the group also holds the hint, so `top-1/2` there shifts the icons down as
   soon as the error message renders.
4. **The host fills its column by default** — the shared global rule in
   `src/assets/main.no-core.scss` (`@layer base`) makes the host a `display: block` +
   `width: 100%` box, so it fills a flex cell instead of shrink-wrapping; utilities
   (`hidden`, `w-*`) win by layer order (TICKET-12-12-2026-03, proof:
   `src/lib/components/form-elements/host-width.spec.ts`).

## Testing

Spec: `date-picker.component.spec.ts` — creation, label rendering, editable/readonly DOM,
ISO typed commits, invalid typed text, live locale switching, clear behavior, range/defaultDate
stories parity, and the theme contract (readonly branch, standalone and form-group branch
slots). Run:

```bash
npm test -- --include="**/date-picker.component.spec.ts"
```

Stories: `src/lib/components/form-elements/date-picker/date-picker.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-date-picker [theme]="{ readonlyGroup: 'custom-class' }">…</ngx-decaf-date-picker>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
