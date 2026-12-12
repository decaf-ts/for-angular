# Input field helper and error rendering (k1) — completion report

Date: 2026-12-12 · Delegate session · Branch `DECAF-26_newForAngular` (edits in place, no commit — orchestrator commits).

## Reference Map (every line from a file opened this run)

| Role | Reference |
| --- | --- |
| Target (unwrapped error/hint, both branches) | `src/lib/components/form-elements/input-field/input-field.component.html:85-97` (form branch), `:163-175` (standalone branch) |
| Target (theme slot that caused the row layout) | `src/lib/components/form-elements/input-field/theme.ts:51-54` (`group.form`), `:64` (`hint`) |
| Target (aria describedBy) | `src/lib/components/form-elements/input-field/input-field.component.ts:82-86` |
| Analog (binding, wrapped field) | `src/lib/components/crud-field/crud-field.component.html:194-204`; wrapper is a block: `src/lib/components/crud-field/crud-field.component.scss:1-5` (`.dcf-crud-field`), `src/lib/components/crud-field/theme.ts:29-31` |
| Kit primitive reused (no new component) | `DcfFieldErrorComponent` — `src/lib/components/form-elements/error-message/error.component.ts:26-58`, template `error.component.html:1-11`, theme `error-message/theme.ts:30-33` |
| Styles/tokens inherited | `text-error-600 dark:text-error-400` (`error-message/theme.ts:32`); `--dcf-color-danger` defined at `src/assets/theme/variables.scss:166`; hint slot `inputFieldTheme.hint` (`input-field/theme.ts:64`) |
| Repo rules applied | `decaf-angular-component` (theme.ts contract, a11y error contract), `decaf-angular-styling` (slots, tokens), `decaf-angular-testing` (theme contract spec, validation chain), lessons L-278 (classes in theme.ts), L-048 (single spaces), L-251 (checked, ruled out — see below) |
| Gaps | The analog has no helper-id scheme → the helper renders without an id and is not referenced by `aria-describedby` (flagged decision below) |

## Root cause of item 3 (unwrapped error "unstyled")

Not the error component. Verified by reading, then by a scoped spec run:

- The shared `DcfFieldErrorComponent` renders its classes in both contexts: its own spec asserts `wrapper` and `text` slots through the DOM and passes (`error.component.spec.ts:60-64`).
- The utilities exist globally: Tailwind `@source` globs scan all of `src/**/*.{html,ts}` (`src/tailwind.css:10-12`), and the prebuilt `src/assets/core.css` also ships `text-error-600` (loaded after the live compile, L-257 — nothing competes with it here).
- The token resolves: `--dcf-color-danger: #dc2626` is defined in the app's loaded styles (`src/assets/theme/variables.scss:166`).
- No encapsulation difference: both contexts mount the same component the same way; there is no context-dependent CSS.

The real difference is the LAYOUT CONTEXT:

- Wrapped: the error is a direct child of `.dcf-crud-field` — a `display:block; width:100%` wrapper (`crud-field.component.scss:1-5`) → full-width red line below the control.
- Unwrapped: the error sits INSIDE `theme.group.form = 'relative flex'` — a row flex container whose first child (`theme.inputWrap`) is `w-full`. The error host (`:host { display:block; max-width:100%; min-width:0 }`, `error.component.scss:3-7`) becomes a squeezed side-by-side flex item next to the input and collapses to a narrow sliver (`min-width:0` + `break-words`) → visually reads as an unstyled fragment beside the input.

Items 2 and 3 share this ONE cause. Fixing the container (block stacking, like the analog) restores the wrapped field's presentation: message below the input, at full width, with its error classes visible.

Side finding (unmasked by removing the helper fallback): when `error()` is set with NO available message, the field-error host renders empty — its own `@if (error())` renders no inner alert, so no `id`/`role="alert"` and the input's `aria-describedby="<name>-error"` would dangle. Real flows never hit this (`error()` is set from control errors, which always yield a message through `getErrors()`); the specs now drive error state through a real `FormControl`.

## Files changed and how

1. `src/lib/components/form-elements/input-field/input-field.component.html` — in BOTH branches the error block and the hint block became two independent `@if` blocks (the helper no longer swaps for the error); the error binding is now `getErrors() || errorMessage || ''` — the helper-text fallback is gone and `getErrors()` runs first (stale-cache contract, see Deviations).
2. `src/lib/components/form-elements/input-field/theme.ts` — `group.form: 'relative flex'` → `'relative'` (stacks under the control like the standalone branch and the analog); `group` property JSDoc rewritten with the "never a row flex" contract.
3. `src/lib/components/crud-field/crud-field.component.html` (item 1 only) — `} @else if (helperText()) {` → separate `@if` block: helper stays visible while the error shows.
4. `src/lib/components/form-elements/input-field/input-field.component.spec.ts` — imports `Validators` + `errorMessageTheme`; `standalone in error ...` rewritten to drive a real required `FormControl` (asserts one error element with the `email-error` id, real message, helper still visible, aria-invalid/describedby); the `swaps the hint slot ...` test replaced by `renders the error and the hint together when invalid, stacked below the input`, asserting: error AND hint visible together, real message (no fallback), the error element carries `errorMessageTheme.text` classes, document order places error and hint BELOW the input, the group wrapper is not a row flex, and the `group.form` slot renders.
5. `src/lib/components/crud-field/crud-field.component.spec.ts` — `shows one message at a time ...` replaced by `shows the error and the helper together while invalid, only the helper once valid` (helper present and intact while the error shows; error gone once valid, helper alone).
6. `src/lib/components/form-elements/input-field/README.md` — error+helper contract, block-stacking "do not regress" note, helper-has-no-id note.
7. `src/lib/components/crud-field/README.md` — `helperText` paragraph, `Errors` bullet and gotcha 4 rewritten for the independent-blocks contract.

## Gates

1. `npm run test:fast` — first run FAILED with 1 test (my own new spec asserted the `email-error` id while the error message was empty, so the error component's inner `@if` rendered nothing; fixed by driving a real `FormControl` — no product code change), second run PASSED: 428 test files, 6648 passed / 1 skipped / 1 todo, duration 102.64 s.
2. `npm run build:lib` — PASSED, exit 0.

Both logs were written once, read once, and deleted.

## Documented symbols

- `IInputFieldTheme.group` — `@property` JSDoc rewritten (`theme.ts`): block stacking contract and the row-flex regression warning. No new public symbols; no other touched symbol's doc went stale (`describedBy` doc still matches its behavior).

## Deviations

- Error binding order `getErrors() || errorMessage || ''` (the task sketched `errorMessage || getErrors()`): matches the crud-field stale-cache contract — cached-first showed "required" after the value started violating `max` (documented in the crud-field README gotcha 4 and pinned by its spec).
- The pre-round `[class.dcf-invalid]` on the crud-field helper was NOT restored: grep over `src/` found no CSS rule for it anywhere, so restoring it changes nothing.
- One diagnostic scoped spec run (`error.component.spec.ts`) BEFORE any edit, to find item 3's cause empirically (~2 s of tests). Not a per-edit gate loop.

## Flagged decisions

1. DECISION FLAGGED FOR REVIEW: an `error()` state with no available message renders the field-error host EMPTY (no inner alert/id) vs not rendering the element. Kept `getErrors() || errorMessage || ''` and drive specs through real controls: whenever `error()` comes from the control pipeline a message exists, and dropping the element while the input references `<name>-error` would leave `aria-describedby` dangling. If the owner prefers no empty shell, gate `describedBy`'s error id on message availability instead.
2. DECISION FLAGGED FOR REVIEW: the helper/hint is visible but NOT referenced by `aria-describedby` (only the error id is). A helper reference needs a new id scheme (`${inputId}-hint`); per the task instruction ("if it needs a new id scheme, do not build it") it was not built.

## What the owner must check in the browser (NOT visually verified here — browser use forbidden by the task)

`http://localhost:8110/features/form-elements` — Wrapped AND Unwrapped sections, light AND dark palettes:

1. Unwrapped input in error (submit the empty required text/number/email): error message AND hint both visible, stacked BELOW the input (never beside it), message red/error-styled exactly like the wrapped section.
2. Wrapped section: error and helper render together.
3. Fix the value: error disappears, helper remains.

## Token usage

`caveman-stats` was not run (delegate context, skill not invoked).

STATUS: DONE

## k2 - single input template

Follow-up: made the owner's hand-edited single-input template compile and work, keeping their idea (label once outside; two small wrappers chosen by `resolvedFormGroup`; ONE shared ng-template holding the input wrap and the messages, inserted in both wrappers with ngTemplateOutlet). Scope: text input only; no public API change; no browser; no commit.

### Defects fixed (as numbered in the task)

1. Wrapper choice: `*ngIf="resolvedFormGroup; then ...; else ..."` replaced by `@if/@else` (allowed by the task, cleaner, matches the file's control flow) naming wrappers that actually exist.
2. No template ref shadows a component member: refs are `#formWrapper`, `#standaloneWrapper`, `#fieldBody`; the outlet context variable is `let-wrapper` — none matches a component member (L-047).
3. The form wrapper div now carries the shared-template outlet (`theme.group.form`, `[formGroup]` narrowed by `@if`, `#formWrapper` passed through the outlet context).
4. Stray closing tags at the end are gone (the whole file is rewritten; only the readonly branch is preserved byte-for-byte).
5. `getErrors(container)` now receives the wrapper element through the outlet context: `context: { wrapper: <wrapper element> }`, read as `let-wrapper` and passed to `getErrors(wrapper)`.
6. `formControlName` is gone from the shared template. The single input binds the standalone `[formControl]` directive to the component-resolved `resolvedControl()`: forwarded `formControl` → group control by `path() || name()` → internal fallback `FormControl`. The no-form case keeps today's behaviour exactly: `[value]` prefill (synced into the fallback control), disabled through the control (no native attribute — no reactive-forms warning), same events, same error state, same clear button.

### Files changed

1. `src/lib/components/form-elements/input-field/input-field.component.html` — rewritten per the owner's idea (above); removed a stray `m` byte at the end of the file (hand-edit artifact, disclosed — nothing else of the owner's edit was reverted).
2. `src/lib/components/form-elements/input-field/input-field.component.ts` — new `internalControl` (created in the constructor, never a field initializer, L-251-safe), new `resolvedControl` computed (resolution above; a nested non-`FormControl` lookup result is still forwarded, matching the `formControlName` behaviour it replaces), constructor effect syncing `value()` and `disabled()` into the fallback control only (real controls stay caller-owned).
3. `src/lib/components/form-elements/input-field/input-field.component.spec.ts` — new tests: the same single input renders in both branches; the form branch drives the GROUP control through `[formControl]` (typing writes into `formGroup.get(name)`); the no-form branch applies `disabled()` through the internal control with no native `disabled` attribute ever present.
4. `src/lib/components/form-elements/input-field/README.md` — single-template contract replacing the "two template branches" bullet.

`src/lib/directives/form-field/form-field.directive.ts` was NOT touched: the control resolution is specific to this element (the other form elements still render through `formControlName`), so it lives in the component; nothing in the directive chain needed it.

### Gates

- `npm run test:fast` — run 1: 164 failed (my own defect: the template bound `[formControl]="resolvedControl"` without the call parens, so the directive received the computed object, not the control). Run 2: 4 failed (`[value]` prefill blank in consumers that render the input standalone with a props value — editable-table and gantt specs: the FormControlDirective's initial `writeValue(control.value)` clobbered the `[value]` write; fixed by syncing `value()` into the fallback control in the effect). Run 3: PASSED — 428 test files, 6652 passed / 1 skipped / 1 todo, 98.75 s.
- `npm run build:lib` — PASSED, exit 0.
- Logs written once, read once, deleted. One extra scoped diagnostic run (`input-field.component.spec.ts`) between runs, as in k1.

### Documented symbols

`internalControl`, `resolvedControl` (JSDoc), the constructor effect (inline contract comment), README "shared input template" bullet.

### Flagged decisions

1. DECISION FLAGGED FOR REVIEW: in the no-form branch user typing now also lands in the private `internalControl` (invisible to consumers). Chose the sync-in-effect design over conditionally applying the directive because a falsy `[formControl]` binding cannot switch the directive off safely. Observable DOM behaviour is unchanged.
2. DECISION FLAGGED FOR REVIEW: `disabled()` applies through the internal fallback control ONLY. Real controls stay caller-owned exactly as the old form branch did — so the one corner whose mechanism changed is a forwarded `formControl()` WITHOUT a group: it no longer receives a native disabled attribute from this input (disable the control instead). DOM result identical whenever the caller disables the control.
3. DECISION FLAGGED FOR REVIEW: the `group.get(...)` result is forwarded as `as FormControl` even when it is not one (nested group lookup), matching the replaced `formControlName` behaviour; a nested model child rendered through this element was never a real path.

### Owner browser check

Same page/states as the k1 list (`http://localhost:8110/features/form-elements`, Wrapped and Unwrapped, light and dark), plus: typing in a no-form field, the clear button on a prefilled no-form field, and a disabled no-form field.

STATUS-K2: DONE

## k3 - remove redundant getErrors block

Removed the empty side-effect block `@if (getErrors(wrapper)) { ... }` from the shared input template. Redundancy confirmed before removing: `error()`/`success()` are kept fresh outside the template by the `DcfFormFieldDirective` effect (`src/lib/directives/form-field/form-field.directive.ts:470-480`, subscribes `ctrl.events` and calls `syncErrorState` on `StatusChangeEvent`/`TouchedChangeEvent`); `validateControl` (`:584-589`) is read-only; `ngx-decaf-crud-field` has no such block and relies on that effect alone; the message text comes from the `getErrors()` call inside the `[error]` binding of `ngx-decaf-field-error`, which stays. The block was also a no-op whenever `formControl()` is unset (`getErrors` returns before touching any signal), i.e. exactly the cases the directive effect cannot cover never benefited from it.

What only fed the block was removed with it: the `ngTemplateOutlet` context (`{ wrapper: ... }`), the `let-wrapper` context variable and the `#formWrapper` / `#standaloneWrapper` template reference variables — nothing else used them (grep over the component folder). The explanatory comment above the shared template lost the wrapper sentence accordingly. `getErrors(_parent?)` was NOT changed — other components still pass an argument (text-area, multi-select, multi-input, file-upload, math-input; out of scope). No spec proved the block was needed: the full suite passes unchanged, including the error-border and aria-invalid flows.

### Files changed

1. `src/lib/components/form-elements/input-field/input-field.component.html` — block, context plumbing, template refs and comment sentence removed. Spec and README needed no edit (neither mentions the block; verified by grep).

### Gates

- `npm run test:fast` — PASSED: 428 test files, 6652 passed / 1 skipped / 1 todo.
- `npm run build:lib` — PASSED, exit 0.
- Logs written once, read once, deleted.

### Owner browser check

Same page/states as the k1/k2 list: error border, error message and `aria-invalid`/`aria-describedby` must still update while typing through validator changes (`http://localhost:8110/features/form-elements`, Wrapped and Unwrapped, light and dark).

STATUS-K3: DONE

## k4 - helper in aria-describedby

Owner decision on the k1 flagged item implemented for the text input only: the helper/hint text is now referenced by the input's `aria-describedby` in BOTH cases, with the `<name>-helper` id scheme (same pattern as `<name>-error`; the known duplicate-id limit of `name()`-derived ids across two forms on one page stays tracked elsewhere).

- Unwrapped: the hint `<p>` in the shared `#fieldBody` template carries `[attr.id]="name() + '-helper'"`; `describedBy` pushes `<name>-helper` whenever the helper renders (`hint() || helperText()` — the same condition that renders the `<p>`, so the id never dangles), error or not.
- Wrapped: the crud-field helper `<p>` carries `[attr.id]="name() + '-helper'"`, and — on the `ngx-decaf-input` branch only (other element branches out of scope) — the crud-field passes that id to the inner input through the input's EXISTING `ariaDescribedBy` input: `[ariaDescribedBy]="helperText() ? name() + '-helper' : undefined"`. The input is available on the element, so no alternative was needed.
- Resulting attribute: deduped, no id absent from the DOM, omitted when empty. Unwrapped order: caller ids, `<name>-error` (when in error), `<name>-helper` (when rendered). No public API change (existing inputs only).

### Files changed

1. `src/lib/components/form-elements/input-field/input-field.component.html` — hint `<p>` id.
2. `src/lib/components/form-elements/input-field/input-field.component.ts` — `describedBy` pushes the helper id (JSDoc updated with the order and the wrapped pass-through).
3. `src/lib/components/form-elements/input-field/input-field.component.spec.ts` — new DOM tests: helper only (`aria-describedby` = `email-helper`, element with that id exists), error + helper (`email-error email-helper`, both elements exist, order pinned), no helper and no error (attribute absent); the k1 standalone-error test tightened to the exact attribute string.
4. `src/lib/components/crud-field/crud-field.component.html` — helper `<p>` id; `ariaDescribedBy` pass-through on the input branch.
5. `src/lib/components/crud-field/crud-field.component.spec.ts` — new test through a real crud-field: inner input references `username-helper username-error` while invalid (both ids exist in the DOM) and `username-helper` alone once valid.
6. READMEs of both components updated (helper id contract, pass-through mechanism).

### Gates

- `npm run test:fast` — PASSED first run: 428 test files, 6655 passed / 1 skipped / 1 todo.
- `npm run build:lib` — PASSED, exit 0.
- Logs written once, read once, deleted.

### Flagged decisions

1. DECISION FLAGGED FOR REVIEW: the task's order rule ("caller ids, then error, then helper") and the preferred pass-through mechanism conflict in the WRAPPED case: routed through `ariaDescribedBy`, the helper id arrives in the caller-ids position, so the wrapped attribute reads `username-helper username-error` while the unwrapped one reads `email-error email-helper`. Chose the owner's preferred mechanism (existing input, no new public API) over rewriting `describedBy` to reorder; enforcing error-before-helper there would need a new input on the inner element.
2. Known corner, same tracked limit: a consumer that binds `hint` directly on an input hosted inside a crud-field would render a second `<name>-helper` (the crud-field does not forward `hint`, so this requires deliberate direct binding). Not solved here, mirroring the tracked `<name>-error` duplicate-id limitation.

### Owner browser check

`http://localhost:8110/features/form-elements` (Wrapped and Unwrapped, light and dark): inspect an input with a helper — `aria-describedby` must reference `<name>-helper`; add an error — both ids referenced, both elements present; clear the error — only the helper id remains.

STATUS-K4: DONE

## k5 - describedby order and wrapped helper style

Both owner decisions implemented for the text input scope.

1. Same `aria-describedby` order wrapped and unwrapped (`caller ids` → `<name>-error` → `<name>-helper`): the input's `describedBy` computed now extracts `<name>-helper` from the caller ids coming through `ariaDescribedBy()` and appends it LAST whenever it was there or the own hint/helper renders. Deduped, no id absent from the DOM, attribute omitted when empty. The crud-field pass-through mechanism (k4) stays as is — the input reorders on its side.
2. The wrapped helper looks like the unwrapped one: new `helper` slot in `crudFieldTheme` (interface + const + JSDoc) with the SAME class string as `inputFieldTheme.hint`, deliberately duplicated (grep found no shared constant in `src/lib/shared` for it; importing the input theme into the crud-field was forbidden). The helper `<p>` renders through the slot (`[class]="theme.helper"`), keeping the `dcf-input-helper` hook class — grep found it used by two `src/global.scss` adjacent-sibling rules (padding after radio groups/checkbox groups) and four `p.dcf-input-helper` selectors in the crud-field spec, so it must stay. `getErrors(_parent?)` untouched.

### Files changed

1. `src/lib/components/form-elements/input-field/input-field.component.ts` — `describedBy` reorder (helper id extracted from caller position, appended last); JSDoc updated.
2. `src/lib/components/crud-field/theme.ts` — `helper` slot added to `ICrudFieldTheme` + `crudFieldTheme` with JSDoc.
3. `src/lib/components/crud-field/crud-field.component.html` — helper `<p>` renders the slot (class out of the template, L-278).
4. `src/lib/components/crud-field/crud-field.component.ts` — theme getter `@summary` mentions the helper slot.
5. `src/lib/components/crud-field/crud-field.component.spec.ts` — k4 order assertion updated to `username-error username-helper`; theme contract extended: `expectSlotRendered(crudFieldTheme.helper)` through the rendered DOM.
6. `src/lib/components/form-elements/input-field/input-field.component.spec.ts` — new test `keeps the helper id last whatever its source` (caller passes the helper id in the caller position; result `extra email-error email-helper`, element with the id exists).
7. READMEs of both components updated (order rule now true in both cases; helper slot documented).

### Gates

- `npm run test:fast` — run 1: build FAILED with TS2416 BEFORE any test ran (out of scope, pre-existing structure: `DcfCronSelectorFieldComponent` in `src/cron` extends `DcfCrudFieldComponent` and overrides `theme` with `ICronSelectorFieldTheme`, which the new required slot broke). Fixed within scope by making `helper` OPTIONAL in `ICrudFieldTheme` (the const keeps the value; only the cron subclass omits it). Run 2: PASSED — 428 test files, 6657 passed / 1 skipped / 1 todo. The logged `ERROR ... ValidationError/conflict/boom` lines are expected fixtures of error-path specs, not failures.
- `npm run build:lib` — PASSED, exit 0.
- Logs written once, read once, deleted.

### Flagged decisions

1. DECISION FLAGGED FOR REVIEW: `ICrudFieldTheme.helper` is OPTIONAL (`helper?: string`) because the out-of-scope `DcfCronSelectorFieldComponent` (src/cron) overrides `theme` with its own interface; adding a required slot there would have violated the allowed-files list. The `crudFieldTheme` const always carries the slot, so the crud-field template always renders styled. If the owner prefers a required slot, add `helper` to `ICronSelectorFieldTheme` in a later, cron-scoped task.
2. A caller passing `<name>-helper` manually through `ariaDescribedBy` WITHOUT rendering a helper element would produce a dangling id — caller-owned ids were always the caller's responsibility (pre-existing contract); the wrapped pass-through never does this because the crud-field renders the `<p>` it references.

### Owner browser check

`http://localhost:8110/features/form-elements` (Wrapped and Unwrapped, light and dark): a wrapped field's helper must now look exactly like an unwrapped input's hint (small, gray, `mt-1` spacing); `aria-describedby` order `error` then `helper` on both sections.

STATUS-K5: DONE
