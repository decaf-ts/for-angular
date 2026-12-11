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

- **Placeholder palette (owner decision 2026-12-10)**: `placeholder:text-gray-500` /
  `dark:placeholder:text-white/50` — 4.84:1 on white and 5.26:1 on the dark surface,
  measured on canvas-composited pixels. The earlier `gray-400` (2.60:1) and
  `white/30` (2.68:1) fail WCAG 2.2 AA and must not come back; disabled controls
  are exempt and keep their own muted color.
- **Icon roles**: clock and clear X are 18px; the clear button is a 28px square.

- **Flatpickr init happens in `ngAfterViewInit`**, on the `#timeInput` element; it is
  skipped silently when the element is absent. The initial `defaultDate` is `defaultTime()`
  falling back to `value()`.
- **Selection writes four things at once** (in the Flatpickr `onChange`): `value` model,
  `formControl` (setValue + markAsDirty), `changeEvent` `{ value: dateStr }`, and
  `timeChangeEvent` (the string).
- **Three rendering branches**: READ/DELETE/`readonly` renders plain text (`'-'` when
  empty); with a resolved FormGroup the input binds `[formControlName]="name()"` inside
  `[formGroup]`; standalone it binds `[name]`/`[disabled]`. Both editable branches render
  the clear button (same visibility rule as text-area), the trailing clock icon, and the
  hint.
- **Sprite icons, not font glyphs**: the clock and clear mark are `ngx-decaf-icon`
  elements (`clock` / `x`); the `ti ti-*` webfont is not loaded. Both anchor to
  `theme.inputWrap` (control only), so a hint/error line below never shifts them.
- **Error message**: No error message is rendered by this element: inside a CRUD field
  `ngx-decaf-crud-field` shows it, standalone nothing is shown. The hint stays visible
  while `error()` is set. Standalone in error the control carries no
  `aria-describedby="<name>-error"` reference: the id exists only while the crud-field
  renders the error element (`inCrudField`), so a standalone reference would dangle
  (BUG-11-12-2026-06).
- **`handleClearValue` is overridden** to also call `flatpickrInstance.clear()` after the
  inherited model/control reset.
- **Cleanup**: `ngOnDestroy` destroys the Flatpickr instance before delegating to
  `super.ngOnDestroy`.

## Gotchas (do not regress)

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
  `src/stories/time-picker.stories.ts`).
- **Readonly is enforced via `[attr.readonly]` only** — Flatpickr can still open the
  panel on a readonly input in some modes; the READ/DELETE template branch is what truly
  removes interactivity.

## Testing

Spec: `time-picker.component.spec.ts` — creation, label rendering, input element presence,
`defaultTime` input reflection, and the `timePickerTheme` slot contract (readonly,
standalone and form-group branches with clear button, icons and hint). Run:

```bash
npm test -- --include="**/time-picker.component.spec.ts"
```

Story: `src/stories/time-picker.stories.ts`.
