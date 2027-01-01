# DcfPinComponent (`ngx-decaf-pin`)

Guide for LLM agents using this component. Read this before writing consumer code or touching the
component internals.

## What it is

One-digit-per-box PIN/OTP form field. Extends `DcfFormFieldDirective` directly (the field has no
single native text input), registers with the form through the directive chain
(`resolvedControl` + fallback `internalControl`), and is registered for dynamic rendering via
`@Dynamic()` under the `ngx-decaf-pin` tag. Inline only: the modal mode is the dedicated
`presentModalPin` helper in `pin-modal.ts`.

## Consumer API

```html
<ngx-decaf-pin
  [name]="'pin'"
  [formGroup]="group" [formControl]="ctrl"
  [label]="'PIN'"
  [length]="4"                        <!-- box count; default 4 -->
  [type]="'tel'"                      <!-- tel | number | text | password; default tel -->
  [inputMode]="'numeric'"             <!-- inputmode attribute; default numeric -->
  [onlyNumbers]="true"                <!-- digits only; default true -->
  [isCodeHidden]="true"               <!-- masks filled boxes; default true -->
  [mustConfirmCode]="false"           <!-- two-step entry/confirm flow -->
  [resetOnMismatch]="false"           <!-- clear the confirm entry on mismatch; default false keeps it for editing -->
  [introText]="'component.pin.intro'" <!-- translation key; defaults to component.pin.intro -->
  [confirmText]="'component.pin.confirm'"
  [reasonText]="'Enter the code'"     <!-- translation key, optional -->
  [reasonPosition]="'above'"          <!-- above | below; default above -->
  [showIcon]="false"                  <!-- optional lock icon -->
  [fill]="'outline'"                  <!-- outline | solid; inherited default outline -->
  [code]="'1234'"                     <!-- initial or controlled value -->
  [initialFocusField]="0"             <!-- box focused on mount; default 0 -->
  [isPrevFocusableAfterClearing]="true"
  [isFocusingOnLastByClickIfFilled]="false"
  [disabled]="false" [readonly]="false" [required]="true"
  [autocapitalize]="'off'"
  [hint]="'Some hint'"
  (inputEvent)=".." (changeEvent)=".." (blurEvent)=".." (focusEvent)=".."
  (codeChangeEvent)=".."              <!-- partial code while typing -->
  (codeCompleteEvent)=".."            <!-- { code, data: code } on completion -->
/>
```

Modal helper (`pin-modal.ts`) — `presentModalPin(props?, awaitDismiss?, injector?)`:

```ts
// Default (awaitDismiss=false): the helper returns the presented modal, the consumer dismisses it
const modal = await presentModalPin({ length: 4, mustConfirmCode: false, reasonText: '...' }, false, injector);
await modal.present();
const { role, data } = await modal.onDidDismiss(); // confirm -> data = code; cancel -> undefined

// awaitDismiss=true: the helper presents, awaits the dismiss and resolves the final data —
// the confirmed code, or undefined when the modal is dismissed without a code (cancel)
const code = await presentModalPin({ length: 4, mustConfirmCode: false }, true, injector);
```

## Behavior contracts

- **Required announcement**: `required` renders `aria-required="true"` on every box input; no native `required` attribute is emitted.
- Boxes are held in the `boxes` signal (one character per box); the control value is the current
  entry code string on every user change (`inputEvent` and `changeEvent` emitted), marking the
  control dirty so metadata validators (`required`, `minlength`, `maxlength`, `pattern`) apply.
- `onlyNumbers` restricts input to digits; `isCodeHidden` masks filled boxes through the theme
  class (`code-hidden [-webkit-text-security:disc]`). The boxes are masked by default for every
  type — including `type: 'password'`, which also renders native password inputs.
- Input spreads multi-character values from the focused box and advances focus; paste fills from
  the focused box, keeping allowed characters only; Backspace clears and moves back (per
  `isPrevFocusableAfterClearing`), Delete clears in place, Android keyCode 229 is handled; clicking
  a filled pin focuses the last box when `isFocusingOnLastByClickIfFilled` is true.
- `mustConfirmCode`: first complete switches to the confirm stage, clears the boxes and holds the
  first code. A matching second entry emits `codeCompleteEvent` with `{ code, data: code }`; a
  mismatch keeps the stage open, sets `mismatch` and renders the translated inline message with
  error box styling. By default (`resetOnMismatch=false`) the confirming entry stays in the boxes
  for editing and the value mirrors it until a corrected entry matches; with
  `resetOnMismatch=true` the boxes are cleared and the first box is focused for a fresh retry. A
  partial (short) code never emits `codeCompleteEvent`.
- `codeCompleteEvent` carries `data: code` so a pin rendered inside `ngx-decaf-modal` confirms and
  dismisses with the code; `codeChangeEvent` is in `MODAL_NON_DISMISS_EVENTS` so partial typing never
  dismisses the modal.
- Disabled boxes use the shared `DISABLED_FIELD_CLASSES` palette (`gray-600` text on
  `gray-100` light, `gray-400` on `gray-800` dark, no opacity, 4.5:1).
- READ/DELETE operations and `readonly` render the label plus a masked value (dots; never plain
  when `isCodeHidden`).
- Per-box `<label class="sr-only">` labels use `component.pin.digit` ("Digit {0} of {1}"); titles
  and reasons render through `TranslatePipe`. All user-facing keys live under `component.pin` in
  `src/lib/i18n/data/en.json` and `pt.json`.

## Gotchas (do not regress)
- **Never plain `[hidden]` on this host**: a plain `[hidden]="cond"` binding is swallowed by the inherited form-field `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`), so it never reaches the DOM `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"`. Plain `[hidden]` on native elements (e.g. a `<div>`) is unaffected. (TICKET-15-12-2026-04)

1. **Read-only rendering must stay masked** when `isCodeHidden` is true (spec: "renders a masked
   value (never plain) in read-only mode"). Showing the stored pin is a security regression.
2. **Control value updates on every keystroke** — the confirm stage drives the value with the
   confirming entry, clearing it while the first code is held.
3. **Partial codes never emit `codeCompleteEvent`** and never dismiss a modal. `codeCompleteEvent`
   must keep `data` equal to the code for the modal confirm contract. A confirm mismatch keeps the
   modal open in both `resetOnMismatch` modes (the receiver tells confirm from cancel by the
   `{ name, data }` event payload, never by a reset).
4. **Do not bind crud-field dispatch `type: 'pin'` into the pin `type` input** — the pin `type`
   defaults to `'tel'`; crud-field forwards its own pin inputs instead.
5. **No direct DOM class edits**: state and masking classes come from `theme.ts` through
   `[ngClass]`; classes that change in dark mode carry their `dark:` counterpart.

## Testing

Spec: `pin.component.spec.ts` — rendering, masking, keyboard/paste, confirm step, form integration,
error contract, locale keys and the full `pinTheme` slot contract through the DOM. Run:

```bash
npm run test:fast -- --include='**/pin/pin.component.spec.ts'
```

Stories: `src/lib/components/form-elements/pin/pin.stories.ts` and the `presentModalPin` flow in `src/lib/components/modal/modal.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-pin [theme]="{ readonlyGroup: 'custom-class' }">…</ngx-decaf-pin>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
