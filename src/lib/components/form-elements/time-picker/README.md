# DcfTimePickerComponent (`ngx-decaf-time-picker`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Time-only picker form element powered by **Flatpickr** (`noCalendar: true`). Extends
`DcfFormFieldDirective` (hence `DcfBaseDirective`), attaches Flatpickr to a native `<input>`
after view init, and emits the formatted `'H:i'` time string on change. Registered with the
Decaf engine via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-time-picker
  name="meeting-time"
  [(value)]="time"                     <!-- model: 'H:i' string (e.g. '14:30') -->
  [defaultTime]="'14:30'"              <!-- initial Flatpickr defaultDate (string | Date) -->
  [placeholder]="'Pick a time'"
  [label]="'models.meetingTime'"
  [required]="true"
  [disabled]="false"
  [hint]="'errors.someHint'"           <!-- or helperText -->
  (timeChangeEvent)="onTime($event)"   <!-- formatted 'H:i' string -->
  (changeEvent)="onChange($event)"     <!-- { value: dateStr } -->
/>
```

Flatpickr config applied by the component (not configurable by the consumer):
`enableTime: true`, `noCalendar: true`, `dateFormat: 'H:i'`, `time_24hr: false`,
`minuteIncrement: 1`.

Decorator registration (hosted by the `@Dynamic()` rendering engine):

```ts
@Dynamic()
@Component({ selector: 'ngx-decaf-time-picker', ... })
export class DcfTimePickerComponent extends DcfFormFieldDirective
  implements AfterViewInit, OnDestroy { ... }
```

### Behavior contracts

- **Required announcement**: `required` renders `aria-required="true"` on the native `<input>` of both branches (form and standalone); no native `required` attribute is emitted.
- **Placeholder palette (owner decision 2026-12-10)**: `placeholder:text-gray-500` /
  `dark:placeholder:text-white/50` — 4.84:1 on white and 5.26:1 on the dark surface,
  measured on canvas-composited pixels. The earlier `gray-400` (2.60:1) and
  `white/30` (2.68:1) fail WCAG 2.2 AA and must not come back; disabled controls
  are exempt and keep their own muted color.
- **Icon roles**: Clock and clear X are 18px; the clear X is centred in the start strip.
- **Clear button position (do not regress): a full-height strip at the START of the control, separated from the value by a 1px divider (field border color, light and dark); width `max(2rem, T*8/9)` with T = `--dcf-control-height`, and the control reserves `pl-[strip + 0.75rem]` only while it shows. The end side (clock icon) carries no clear reservation. `disableClear` (boolean, default `false`, inherited from `DcfFormFieldDirective`) never renders it and wins over `clearInput`, the value and the required state.**

- **Flatpickr init happens in `ngAfterViewInit`**, on the `#timeInput` element; it is
  skipped silently when the element is absent. The initial `defaultDate` is `defaultTime()`
  falling back to `value()`.
- **Selection writes four things at once** (in the Flatpickr `onChange`): `value` model,
  `formControl` (setValue + markAsDirty), `changeEvent` `{ value: dateStr }`, and
  `timeChangeEvent` (the string).
- **Three rendering branches**: READ/DELETE/`readonly` renders plain text (`'-'` when
  empty); with a resolved FormGroup the input binds `[formControlName]="name()"` inside
  `[formGroup]`; standalone it binds `[name]`/`[disabled]`. Both editable branches render
  the clear button (same visibility rule as text-area), the trailing clock icon, and share
  ONE `ng-template` for the message lines.
- **Sprite icons, not font glyphs**: the clock and clear mark are `ngx-decaf-icon`
  elements (`clock` / `x`); the `ti ti-*` webfont is not loaded. Both anchor to
  `theme.inputWrap` (control only), so a hint/error line below never shifts them.
- **Error and helper**: independent blocks. While `error() && !inCrudField` the shared
  `ngx-decaf-field-error` renders the validation message (never a fallback to the hint
  text) and the hint (id `<inputId>-helper`) keeps rendering. `aria-describedby` lists
  caller ids (`ariaDescribedBy`), then `<inputId>-error` while in error, then
  `<inputId>-helper` last.
- **`handleClearValue` is overridden** to also call `flatpickrInstance.clear()` after the
  inherited model/control reset.
- **Cleanup**: `ngOnDestroy` destroys the Flatpickr instance before delegating to
  `super.ngOnDestroy`.

## Gotchas (do not regress)
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

- **The Flatpickr instance must be destroyed on teardown** — it attaches its own DOM
  listeners to the input. Dropping the `ngOnDestroy` override leaks pickers per render
  (the spec explicitly calls `fixture.destroy()` in `afterEach`).
- **`defaultTime` is only read once, at `ngAfterViewInit`** — changing it later has no
  effect on the live picker. There is no reactive re-config path.
- **Emitted value format is 12-hour display, `'H:i'` string** — Flatpickr's `dateFormat:
'H:i'` produces a 24-hour `HH:mm` string regardless of `time_24hr: false` (which only
  affects the picker UI). Consumers comparing times must not assume AM/PM suffixes.
- **The spec does not exercise Flatpickr interaction** (jsdom has no real layout); it
  covers creation, label, input presence, `defaultTime` reflection and the `timePickerTheme`
  slot contract. Changes to the Flatpickr wiring need manual verification (Storybook:
  `src/lib/components/form-elements/time-picker/time-picker.stories.ts`).
- **Readonly is enforced via `[attr.readonly]` only** — Flatpickr can still open the
  panel on a readonly input in some modes; the READ/DELETE template branch is what truly
  removes interactivity.
- **The host fills its column by default** — the shared global rule in
  `src/assets/main.no-core.scss` (`@layer base`) makes the host a `display: block` +
  `width: 100%` box, so it fills a flex cell instead of shrink-wrapping; utilities
  (`hidden`, `w-*`) win by layer order (TICKET-12-12-2026-03, proof:
  `src/lib/components/form-elements/host-width.spec.ts`).

## Testing

Spec: `time-picker.component.spec.ts` — creation, label rendering, input element presence,
`defaultTime` input reflection, and the `timePickerTheme` slot contract (readonly,
standalone and form-group branches with clear button, icons and hint). Run:

```bash
npm test -- --include="**/time-picker.component.spec.ts"
```

Story: `src/lib/components/form-elements/time-picker/time-picker.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-time-picker [theme]="{ readonlyGroup: 'custom-class' }">…</ngx-decaf-time-picker>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
