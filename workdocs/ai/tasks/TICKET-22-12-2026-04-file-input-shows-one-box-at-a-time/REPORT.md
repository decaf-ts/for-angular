# REPORT - TICKET-22-12-2026-04-file-input-shows-one-box-at-a-time

**Base commit:** ccd2fb9f

**Route:** ticket. New behaviour in one library component, about 6 production files, no data migration.

## Playbook: feature

The planner ran as a subagent and wrote the proposals itself (section "Proposals"). No source file was changed.
`evidence/` and both prompts are local (git-ignored); what matters is repeated here.

## Premise check: read this first

The two boxes in the owner's screenshot do not both come from the library.

- Top box: library `ngx-decaf-file-input`, empty.
- Bottom box: harness markup, `harness-branding-asset-row.component.html:17-36` in the harness repository. It shows the logo
  stored on the server. "Remove logo" exists only in the harness catalogue (`src/frontend/src/assets/i18n/en.json:2800`).

So the two-box state cannot be reproduced on port 8110, and a library switch alone does not fix that screen. If the library
changes and the harness does not, the harness row can show two previews with two Remove buttons. See "Harness companion".
This was read in the harness code; no harness page was opened.

## Which component is which

- `crud-field.component.html:123-173`: `type: 'file'` renders `ngx-decaf-file-input` when single and `ngx-decaf-file-upload` when
  `multiple`.
- `file-upload` already shows one state at a time (drop area, or file grid with Clear). It does not change.
- The upstream library has no file-input. Its only file component, `file-upload` (read only, `eb5ed532`), also swaps the empty
  view for a preview with a clear button when a single file is chosen. The owner's rule matches it.

## Current states of `ngx-decaf-file-input`

| State | Today |
| --- | --- |
| Empty, chosen, cleared | Always the native input. No preview, no remove button. A choice shows the browser's file name |
| Rejected (accept, size) | Error set, native input stays |
| Disabled | Native input disabled, from the input or from the control |
| READ, DELETE, `readonly` | Label and `value()` as text |
| `multiple` | Native input. Only the first file is validated and serialized |
| Drag and drop | No handler in the component |
| Focus, live region | Nothing moves, no live region |

Live results at base (`evidence/base-probes.txt`, `/features/form-elements`):

- Field bound to a `FormGroup`, valid PNG: `InvalidStateError`, no `changeEvent` (1280 and 390, light and dark).
- Value set by code: `InvalidStateError`.
- File too large: the control holds `C:\fakepath\big.png`.
- Blur marks the control touched, and `control.disable()` disables the native input. Both come from the Angular accessor and
  must survive its removal.

A control without a parent takes the other template branch and does not fail. That is why the harness works and why the 20
existing specs do not see the defect.

## Proposals

- **P1, minimal and local:** fix only the harness row. Fixes the screenshot alone; every other single-file field still has no
  preview and no remove action.
- **P2, at the boundary:** the library component owns the empty and chosen states. One behaviour for all; pickers that click the
  native input need an opt-out. **Chosen.**
- **P3, structural:** merge `file-input` into `file-upload`. Rejected: replaces a compact field with a card and a drop zone, and
  changes the control value from a data URL to a JSON string.

## Decision

**P2: the library component owns the states, and only the active box is in the DOM.**

Data shape: one derived state, `empty` or `chosen`, from one value source. No separate boolean.

1. **Remove `formControlName` first.** `handleChange` already writes the control. The two editable branches become equal, so
   merge them into one. Replace what the accessor did: touched on blur, and native disabled from the control.
2. **State source.** With a control, a signal that follows the control's events and starts from its current value. Without a
   control, `value()`. `undefined`, `null`, `''` and an empty `FileList` mean empty. This covers a choice, Remove, a preset, a
   form reset and a value set by code.
3. **DOM removal, not CSS hiding.** Rejected alternative: keep both boxes and hide one with a class. The label would still target
   a hidden input, and the native file selection could disagree with the value. Removing the input also resets the picker, so the
   same file can be chosen again.
4. **Remove** follows the existing empty-selection contract: value and control become `undefined`, `changeEvent` emits
   `undefined`, and the control becomes dirty so `required` shows its error.
5. **Preview content.** Thumbnail only for a strict `data:image/*;base64` value; else an icon. Text: the name of the chosen
   file; for a preset, the last segment of a path or URL, or a translated "Selected file" for a data URL.
6. **Label.** With no input in the DOM, the label has no `for`. The box is a `role="group"` named by the label and carries
   `aria-describedby`. The label must not target Remove, because a click on it would delete the file.
7. **Focus and announcement**, analog `add-properties.component.ts:543-574`: after a user choice focus goes to Remove; after
   Remove it goes to the input. Never on a preset, a reset or a value set by code. One polite live region, always in the DOM.
8. **`valueType: 'files'` in crud-field.** `changeEvent` carries the file name. Today it never fires for a form-bound field.
   Once it fires, `applyValue` (`crud-field.component.ts:605`) would replace the `FileList` in the control with the name. The
   single-file child writes the control itself, so the crud-field must not write it again.

### Flagged decisions

- **DECISION FLAGGED FOR REVIEW: library change plus harness companion vs harness only.** The brief asks for the library. Only the
  companion fixes the screenshot, and it works with today's library, so it can go first.
- **DECISION FLAGGED FOR REVIEW: `multiple` keeps the native input vs one box there too.** The README calls the component
  single-file, and it serializes only the first file; one Remove for many files would mislead. crud-field sends `multiple` to
  `file-upload`, which already shows one state.
- **DECISION FLAGGED FOR REVIEW: new input `selectionPreview` (default `true`) vs no new API.** `chat-attachment-input` uses the
  component as an invisible picker and clicks its native input. With `[multiple]="false"` the input would leave the DOM after the
  first choice and the next one would do nothing. It passes `false`.
- **DECISION FLAGGED FOR REVIEW: focus moves to Remove after a choice vs falling back to the page.** The focused input leaves the
  DOM, so focus must go somewhere.
- **DECISION FLAGGED FOR REVIEW: the visible label is the existing "Remove file" key vs a label per field ("Remove logo").** The
  accessible name adds the file name. A per-field label would need another input; nobody needs it yet.

## Harness companion (not part of this delivery)

The harness files hold uncommitted work of another session, so nothing was edited there. In
`src/ui/harness/settings/harness-branding-asset-row/`:

1. Template: `@if (previewUrl(); as url)` preview row `@else` file input.
2. `theme.ts`, `previewRow`: push the button to the right with `justify-between`.
3. `handleUploadChange`: after a successful upload call `uploadControl.reset()`. It replaces the `picker.value = ''` code. Without
   it, the updated library would show the removed file as chosen when the input comes back.
4. Focus: Remove after an upload, the input after a removal.
5. Spec: with `logoVersion` 0 only the input; with a version only the preview; after removal only the input.
6. When the harness takes the new library: pass `[selectionPreview]="false"` in its own copy of `chat-attachment-input`
   (`src/ui/agent/components/chat-attachment-input/`), which has the same picker.

## Regression net at base

| Gate | Result |
| --- | --- |
| `file-input.component.spec.ts` | 20 passed |
| `file-upload.component.spec.ts` | 39 passed |
| `crud-field.component.spec.ts` | 66 passed |
| `crud-field-multiple-fieldset.spec.ts` | 2 passed |
| `fieldset.component.spec.ts` | 60 passed |
| `NgxFormService.spec.ts` | 34 passed |
| `form-field.directive.spec.ts` | 60 passed |
| `chat-attachment-input.component.spec.ts` | 27 passed |
| `chat-knowledge-base-selector.component.spec.ts` | 42 passed |
| `theme-contract` 3, `tokens` 68, `tooltip-and-escape.probe` 3 | 74 passed |
| **Total, one call** | **12 files, 424 passed** |
| `npm run test:app` (it ran the whole app suite) | 68 files, 398 passed |
| tsc lib, tsc spec, lint, `check:lib-css` | exit 0 |

The full library suite was not run by the planner. Last recorded: 613 files, 8797 passed, 1 skipped, 1 todo, at `011afccb`.

Tests that assert two boxes or the position of Remove: **none found** in unit specs, stories or Playwright. Tests to check because
they touch the changed parts:

- `file-input.component.spec.ts:67-124`: controls without a parent. They stay; new cases use a real `FormGroup`.
- `file-input.component.spec.ts:101,114`: a rejection with a control that already holds `'previous'`. They call `handleChange`
  directly and must keep passing.
- `form-field.directive.spec.ts:95-270,894`: ids, label targets and focus of the empty field. They must pass unchanged.
- `DemoModel.spec.ts:491`: the comment says the DOM does not accept a value on the file input. Update the comment; the test
  itself stays.
- Stories `file-input`, `form-elements-gallery` and `crud-field`: no test, visual only.

## Throughput

- Blocking first steps: the accessor removal; the state cannot be trusted before it.
- Independent workstreams: n/a, all slices share the component.
- Shared mutable state: the live server on 8110 and the i18n catalogues, both used by other sessions.
- Smallest safe decomposition: one implementer, sequential slices.

## Live scenario

On `/features/form-elements`, second "File input" (the unwrapped form), with the keyboard and the mouse:

1. Empty: only the input box.
2. Choose `logo.png`: only the preview box, with thumbnail, name and Remove at the right edge. Focus is on Remove. No console
   error. `changeEvent` fired once.
3. Press Enter on Remove: only the input box, focused. The control is empty.
4. Choose the same file again: the preview box comes back.

The first "File input" (through crud-field) does the same but also shows "This value has an invalid type.". That is
BUG-22-12-2026-10, present at base.

## Findings outside the scope

- BUG-22-12-2026-10: `type: 'file'` in a crud-field is INVALID as soon as it has a value.
- BUG-22-12-2026-11: size and type errors show a raw key such as `errors.max_size`.
- TICKET-22-12-2026-05: the read view prints the base64 text.

## Complexity
- Score: 6
- Justification: one component, but it replaces the form binding, adds a public input, moves focus and reaches the crud-field
  and the chat picker.

## Regression test

`required`: shared component, changed behaviour, and a live defect that no test sees. Guards: new cases in
`file-input.component.spec.ts`, `crud-field.component.spec.ts` and `chat-attachment-input.component.spec.ts`, and the new
`tests/playwright/features/file-input-single-box.spec.ts` for alignment, focus and the browser errors.

## Implementer

**Built (P2):** `ngx-decaf-file-input` shows one box at a time. State is `chosen` (selectionPreview, not `multiple`, value not empty) from the bound control followed through `control.events`, or `value()` without a control. `formControlName` and the `[formGroup]` wrapper are gone (the cause of `InvalidStateError`); touched on blur, blurEvent and disabled-from-control are replaced in the component. Chosen state: row with thumbnail (data image URL) or icon, name, `ngx-decaf-button` Remove at the right edge; focus to Remove after a user choice and to the input after Remove; polite live region; new theme slots `previewRow/Thumb/Icon/Name/Remove`; new keys `component.file_input.*` (en, pt). `chat-attachment-input` passes `[selectionPreview]="false"`. crud-field no longer writes the control from a single-file child event (keeps the `FileList`). `core.css` regenerated (only the 3 new arbitrary-variant rules).

**Extra defect fixed (coordinator report):** a rejected first file showed no error until blur: `setErrors`/`setValue` ran before `markAsDirty`. Dirty now first, on all paths including Remove. Spec first (5a7c1747), fix 35c36fd4.

**Deviations / flagged:** `DECISION FLAGGED FOR REVIEW:` `src/assets/core.css` changed (generated, required by `check:lib-css`). The `READ` branch still prints `value()` (unchanged). On rejection the native input keeps the rejected file name (not cleared). Stories not run in Storybook (not visually verified); the demo page on 8110 was verified. jsdom reproduces `InvalidStateError`, so no case needed Playwright only. The crud-field `FileList` spec already failed at base (the event never fired).

**Gates:** net 12 files 450 passed (base 424, +26 new); `npm run test:app` 68 files 398 passed; Playwright `file-input-single-box` 16 passed (1280/390, light/dark); tsc lib and spec 0; `rtk proxy npm run lint` clean; `check:lib-css` ok. Not run: full library suite, builds, Storybook (reviewer / not allowed).

**Live scenario (8110):** `/features/form-elements`, second "File input": empty input only; choose PNG -> preview only, focus on Remove, no console error; Enter on Remove -> input only, focused; choose again -> preview. Covered by the Playwright spec.

**Screenshots (git-ignored):** `workdocs/ai/reports/TICKET-22-12-2026-04-shots/after-{empty,chosen,removed,chosen-disabled}-{desktop,narrow}-{light,dark}.png`.

**Commits:** 6665f732 test (binding), 6a5897af fix (binding), 904045f4 test (states), 40356803 feat (states), 5a7c1747 test (dirty order), 35c36fd4 fix (dirty order), plus the docs commit.

## Tokens

not available
