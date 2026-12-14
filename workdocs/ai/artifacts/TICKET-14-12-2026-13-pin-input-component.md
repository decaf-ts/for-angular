---
author: claude/claude-sonnet-5-5
session: unknown
date: 2026-12-14
---

# TICKET-14-12-2026-13 - add the ngx-decaf-pin component (inline and modal modes)

Last in the queue, on purpose: the owner evaluates it calmly before any work starts.

## Context

Came from TICKET-14-12-2026-06, point 1. A consumer built a numeric PIN screen on `type: 'password'` (`ngx-decaf-password-field`). That brings a show-password toggle, `current-password` autocomplete, the password pattern and no numeric keypad. Owner decision 2026-12-14: create a dedicated PIN component instead of forwarding password attributes to the password field.

Verified absent: `src/lib/components/form-elements/` has `checkbox`, `date-picker`, `error-message`, `file-input`, `input-field`, `label`, `multi-input`, `multi-select`, `password-field`, `radio`, `range`, `select`, `text-area`, `time-picker`. No PIN or one-time-code component exists. The only `one-time-code` use is a plain `ngx-decaf-input` in `src/lib/components/modal/modal-confirm.component.html:52` (a typed confirmation code, not a PIN input).

## References

- **Aeon web-components, `aeon-pin-input`** (Angular, NgModule style, OnPush, `@Input`/`@Output`; ionic + uikit CSS):
  `/home/demerson/development/pdm/aeon/web-components/projects/aeon-web-components/src/lib/components/input-pin/` (`input-pin.component.ts`, `.html`, `.scss`, `.spec.ts`).
  Based on the `angular-code-input` package. Reuse: `length` (default 4), `type` (`tel` default, also `number|text|password`), `inputMode` (`numeric`), `onlyNumbers`, `isCodeHidden` (masking by `-webkit-text-security: disc` plus a fade animation, not a password input), `autocomplete="one-time-code"`, `disabled`, `initialFocusField`, `fill` (`solid|outline`), `code` (initial or controlled value), `mustConfirmCode` (two-step: type, then retype to confirm; mismatch marks boxes with a `has-error` class), `isPrevFocusableAfterClearing`, `isFocusingOnLastByClickIfFilled`, intro and reason texts, optional lock icon. Events: `codeChangeEvent` (partial code), `codeCompleteEvent` (full code), plus a window event named from `eventName`. Methods `reset()` and `focusOnField(i)`. Keyboard: input spreads multi-character input forward, auto-advance, Backspace clears and moves back, Delete clears in place, handles Android keyCode 229. Paste fills all boxes from the focused one and rejects non-allowed characters. CSS custom properties per state (border, has-value, has-error, focused, radius, height). Not to copy: window-event emission, hard-coded texts (translation), a toast on mismatch, `innerHTML` titles, direct DOM class manipulation, no form-control integration (no `ControlValueAccessor`), no ARIA labels per box.
- **saaskit/angular** (`/home/demerson/development/saaskit/angular`): none found. No PIN, OTP or verification-code component, story or doc in `src/`, `workdocs/` or the docs (the only hit is the typed confirmation code input in `src/lib/components/modal/modal-confirm.component.html:52`, same as in this repository). The `graph-node-pin` files in `src/diagrams` are graph node pins, unrelated.
- **Flowbite** (not installed in either `node_modules`; looked up through Context7, `/themesberg/flowbite`, page "Pin code input" in `content/forms/number-input.md`): there is a six-digit "pin code input" example. Markup: a `flex space-x-2 rtl:space-x-reverse` row, one `<div>` per box, each with `<label class="sr-only">` ("First code", ...) and `<input type="text" maxlength="1" required>` with `data-focus-input-init`, `data-focus-input-prev`, `data-focus-input-next`, and a helper `<p class="mt-2.5 text-sm text-body">` below. Box classes (older variant): `block w-9 h-9 py-3 text-sm font-extrabold text-center text-gray-900 bg-white border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white`; newer token variant: `h-10 w-10 bg-neutral-secondary-medium border border-default-medium text-heading rounded-base focus:ring-brand focus:border-brand shadow-xs`. Behavior is a tiny script: keyup moves focus next (value present) or prev (value empty); paste strips non-digits and fills the boxes. Reuse: the visual shape, the sr-only per-box labels, RTL spacing and the dark-mode classes (the library already follows the Flowbite theme pattern through `theme.ts`). Not covered by Flowbite: masking, `inputmode`, `autocomplete`, value API, validation, modal.

## Wanted (owner direction, to be refined in the evaluation)

- `ngx-decaf-pin` in `src/lib/components/form-elements/pin/`, working as a form field like the others (form-control integration, `ngx-decaf-error-message`, label, readonly and disabled).
- `length` one-digit boxes, numeric `inputmode`, `autocomplete="one-time-code"` or `off`, optional masking, auto-advance, Backspace moves back, paste fills all boxes (digits only), per-box accessible label.
- `crud-field` support through `type: 'pin'` (`src/lib/components/crud-field/crud-field.component.html` dispatches by field type; `password` is dispatched at line 10), with length validation (`minlength`/`maxlength` equal to `length`, numeric pattern).
- An inline mode: the boxes render in the form.
- A modal mode. Orchestrator suggestion, owner to confirm: the modal mode opens the same component inside the existing `ngx-decaf-modal` (`NgxRenderingEngine.getModal`, `src/lib/engine/NgxRenderingEngine.ts:440`) and returns the value on confirm, instead of the component owning its own overlay.
- The usual library contract: `theme.ts` with its contract spec, `README.md`, story under `src/stories/`, spec, `decaf-angular-component` skill rules.

## Open questions for the evaluation

1. Merging the two approaches: aeon behavior (confirm step, masking animation, controlled `code`) over the Flowbite shape and classes, or Flowbite shape only with a smaller API?
2. Modal mode API: a `mode: 'inline' | 'modal'` input, or a separate opener (service or `getModal` helper) that returns a promise with the value? What happens on cancel and on a wrong length?
3. Masking default: masked (PIN) or visible (one-time code)? Is a show/hide toggle wanted at all, given the reason for this ticket?
4. Length default: 4 (aeon) or 6 (Flowbite and common OTP)? Is a maximum needed?
5. Confirm step (`mustConfirmCode` in aeon): in scope, or left to the consumer?
6. Digits only, or alphanumeric as an option (aeon `onlyNumbers`)?

## Related

- TICKET-14-12-2026-06 (crud-form gaps that block a pure PIN form model): its point 1 moves here.

## Suggested fix or starting point

- Read first: `src/lib/components/form-elements/password-field/` (field contract, theme, README, spec) and `input-field/`, `src/lib/components/crud-field/crud-field.component.html`, `src/lib/components/modal/`, `NgxRenderingEngine.getModal`, and the aeon component listed above.
- Invoke the `decaf-angular-component`, `decaf-angular-styling`, `decaf-angular-storybook` and `decaf-angular-testing` skills before editing; use `spec-lean` if the owner asks for a plan.

## Owner decision (2026-12-14): base on aeon-pin-input, adapted to this library

- **Behavioural base:** `aeon-pin-input` (`/home/demerson/development/pdm/aeon/web-components/projects/aeon-web-components/src/lib/components/input-pin/input-pin.component.ts`, read-only) is the base. Port its feature set:
  - `length`, default 4 (`input-pin.component.ts:57-58`).
  - `type`: `tel` | `number` | `text` | `password`, default `tel` (`:63-64`).
  - `inputMode`, default `numeric` (`:85-86`; bound as `[attr.inputmode]` in `input-pin.component.html:33`).
  - `onlyNumbers` (`:75-76`; `canInputValue` at `:539-546`).
  - `isCodeHidden`, masking by `code-hidden` class, default true (`:128-129`; `setInputValue` at `:516-537`).
  - `mustConfirmCode`, the confirm step with `introText` / `confirmText` (`:152-153`, `:103-104`, `:98`; `setInitalCode` at `:436-445`, `validateCode` at `:447-453`).
  - `reasonText` + `reasonPosition`, `above` | `below`, default `above` (`:110-117`; template `html:18-22` and `:38-42`).
  - `showIcon`, optional lock icon (`:79-80`; template `html:5-14`).
  - `fill`, `solid` | `outline`, default `outline` (`:69-70`; `html:26`).
  - `initialFocusField`, default 0 (`:122-123`; `focusOnField` at `:253-258`, `focusOnInputAfterAppearing` at `:423-430`).
  - `isPrevFocusableAfterClearing`, default true (`:134-135`; used in `onKeydown` at `:364-365`).
  - `isFocusingOnLastByClickIfFilled`, default false (`:140-141`; `onClick` at `:260-275`).
  - `disabled` (`:155-156`; `html:32`).
  - `autocapitalize` (`:158-159`; `html:34`).
  - `code`, initial or controlled value (`:146-147`; `onInputCodeChanges` at `:368-392`, `ngOnChanges` at `:219-226`).
  - Keyboard and paste handling:
    - click (`:260-275`);
    - paste, fills from the focused box, digits only (`onPaste` at `:310-343`);
    - input, spreads multi-character input and auto-advances (`onInput` at `:277-308`, advance at `:301-307`);
    - keydown, Backspace clears and moves back, Delete clears in place (`onKeydown` at `:345-366`);
    - Android keyCode 229 (`isBackspaceKey` at `:491-510`, `:497`).
  - `autocomplete="one-time-code"` (`html:35`).
  - Complete and change events: `codeChangeEvent` with the partial code (`:168-169`, `setCode` at `:455-466`) and `codeCompleteEvent` with the full code (`:171-172`, `emitCompleteCode` at `:468-478`).
  - Not ported: the window event emission (`:470-473`), the toast (`:569`), `[innerHTML]` titles (`html:16`, `:20`, `:40`), direct DOM class edits (`:451`, `:524-533`, `:568`).
- **Adapt to this library's standards** (`decaf-angular-component`, `decaf-angular-styling` skills):
  - Standalone component with signal inputs and outputs, `ChangeDetectionStrategy.OnPush`, in `src/lib/components/form-elements/pin/`.
  - Form field that registers with the form like the other form-elements, through the directive chain (ControlValueAccessor-equivalent). Add `type: 'pin'` to `crud-field`.
  - `theme.ts` with Tailwind classes. Use Flowbite's "Pin code input" markup as the visual reference: per-box `sr-only` label, `maxlength="1"`, the rounded border boxes and focus classes recorded above. Add a theme contract spec, a `README.md` and a story under `src/stories/`.
  - Translation through the `TranslatePipe` only, never `[innerHTML]`.
  - No UIkit classes and no `*ngFor`; use the new control flow (`@for`, `@if`).
  - No hard-coded user-facing strings; use locale keys instead.
  - No toast and no window-event emitter.
  - No direct DOM class edits; drive state classes through bindings.
  - `@Dynamic()` registration, like the other components.
- **Modal mode:** still to be decided in the evaluation. The orchestrator's suggestion is to open the same component inside the existing `ngx-decaf-modal` through `NgxRenderingEngine.getModal` (`src/lib/engine/NgxRenderingEngine.ts:440`).
- **Queue:** this ticket stays LAST in the queue, for the owner's evaluation of the open questions above.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.

## Owner decision (2026-12-14): modal mode

- **Inline only.** The component itself is inline only: no `mode` input and no own overlay.
- **Modal mode is a dedicated helper function** with simplified props, following the existing
  analog `presentModalConfirm` / `presentModalAlert`
  (`src/lib/components/modal/modal-confirm.component.ts:285-330`, built on
  `getNgxModalComponent`, `src/lib/components/modal/modal.component.ts:713`): for example
  `presentModalPin(props, injector?)` opening `ngx-decaf-pin` inside `ngx-decaf-modal` via
  `getNgxModalComponent` (tag `ngx-decaf-pin`, a `dcf-modal-pin` className, simplified props
  such as `length`, `mustConfirmCode`, `reasonText`, `isCodeHidden` through `globals`).
- **Result contract.** On complete code it dismisses with the code (role confirm); on cancel
  the result is `undefined`.
- **Decisions left to the evaluation:** exact name, signature, return type
  (`Promise<IonModal>` like the analog vs a value promise) and wrong-length handling —
  decide, and flag with `DECISION FLAGGED FOR REVIEW` if not obvious from the analog.
