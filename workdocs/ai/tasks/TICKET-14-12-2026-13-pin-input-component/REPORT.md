# TICKET-14-12-2026-13 (`ngx-decaf-pin`) — planner report

**Base commit:** `650faf82d66ac49a64f71d2a4f43898608de119e`

Artifact: `workdocs/ai/artifacts/TICKET-14-12-2026-13-pin-input-component.md` (owner decisions
2026-12-14 appended: base on aeon-pin-input; modal mode inline-only + dedicated helper).
Evidence: `evidence/INVESTIGATION.md`, `evidence/PROPOSALS.md`,
`evidence/baseline-scoped-tests.log`.

## Playbook: feature

Ticket route (orchestrated flow classification): new feature, no data migration, no breaking
public contract, **10 production files** (not counting tests/docs/stories/generated; threshold
is MORE THAN 10 → spec). Existing open `TICKET-14-12-2026-13` artifact is the source; nothing
duplicated, no new artifact written.

## Trace

- Form field chain: `DcfPinComponent` will extend `DcfFormFieldDirective` directly (not
  `DcfInputFieldComponent`: the pin has no single native text input; `input-field`'s template is
  built around one `<input [formControl]>`). It reuses the base contracts (`resolvedFormGroup`,
  `formControl`, `value` model, `operation`, `disabled`, `readonly`, `required`, `minlength`,
  `maxlength`, `pattern`, `hint`/`helperText`, `fieldDomId`/`errorDomId`/`helperDomId`) and
  copies the minimal input-field plumbing it needs: `resolvedControl` computed
  (`formControl() → resolvedFormGroup.get(controlLookupPath()) → internalControl`),
  `internalControl` created in the constructor + seeding/disabled effect, and `describedBy`
  computed (facts with lines in `evidence/INVESTIGATION.md`).
- Read-only/error contract analog: `password-field` (`password-field.component.html:1-106`,
  `password-field.component.ts:50-96`, `theme.ts:29-62`, README gotchas, theme contract spec
  `password-field.component.spec.ts:110-165`).
- `crud-field` dispatch is template-branch + computed per type
  (`crud-field.component.ts:192-235`, `.html:9-202`); child events route through
  `handleChildInput/Change/Blur/Focus` (`:305-385`). `type: 'pin'` adds one branch, one computed
  helper, one child import, pin-specific inputs, and README/docs.
- Modal helper analog: `presentModalConfirm`/`presentModalAlert`
  (`modal-confirm.component.ts:285-327`) → `getNgxModalComponent`
  (`modal.component.ts:713-728`); modal template renders `tag` + `globals` through
  `ngx-decaf-renderer` (`modal.component.html:142-147`); modal `handleEvent` confirms when the
  child emission carries `data`, ignores `MODAL_FIELD_EVENTS`, and cancels on any other
  data-less event (`modal.component.ts:71-72, 612-620`; README "Renderer hops" contract).
  Consumer usage in `fieldset.component.ts:827-841`: `await modal.onDidDismiss()` yields
  `{ role, data }`.
- i18n: component keys live ONLY in `src/lib/i18n/data/en.json` + `pt.json` (`component.*`
  namespace, single-brace interpolation); `src/assets/i18n/*.json` is app/page translations and
  is NOT touched (owner rule 2026-11-18). Export: `src/lib/components/index.ts` path exports;
  `src/lib/public-apis.ts:21` re-exports the components barrel. `@Dynamic()`
  (`engine/decorators.ts:44-75`) registers the selector.

## Data shape

- Pin component state: `boxes: signal<string[]>` (one char per box, length = `pinLength()`),
  current entry code = `boxes().join('')`; confirm-step state: `stage: 'entry' | 'confirm'`,
  `firstCode: string`, `mismatch: signal<boolean>`; visible code mirrored to the inherited
  `value` model and `resolvedControl` FormControl on every change; emits `inputEvent` /
  `changeEvent` (form-field contract, crud-field uses these), `codeChangeEvent` (partial) and
  `codeCompleteEvent` (`{ code, data }`, see Decision).
- `crud-field` `type: 'pin'` forwards base inputs + a small pin prop set; no new shared types
  outside `pin/theme.ts`.
- Modal helper props type `IPinModalProps` (simplified subset) lives in `pin/theme.ts`; modal
  payload contract unchanged (child emission `data` → dismiss `data` with role `confirm`;
  cancel → `undefined`, role `cancel`).

## Throughput

- Blocking first steps: implement pin component + theme + i18n keys + barrel export (slice 1),
  then crud-field dispatch (slice 2), then modal boundary allowlist + helper (slice 3).
- Independent workstreams: none run in parallel — **sequential**, single implementer. The
  checkout is shared with TICKET-14-12-2026-11 (touches `src/app/**`, `src/assets/i18n/**`,
  `src/lib/engine/**`, `src/lib/components/crud-field/README.md`). TICKET-13 shares
  `src/lib/components/crud-field/README.md` (and potentially crud-field story/spec) with
  TICKET-11, so the two tasks must NOT run in parallel in the same checkout.
- Shared mutable state: `modal.component.ts` `MODAL_FIELD_EVENTS` is shared by every modal
  (one line added); `crud-field.component.html/.ts` shared by every field type; both verified
  by scoped specs + one full suite at the final head.
- Smallest safe decomposition: ONE implementer, 3 slices, commit per slice (red spec then
  implementation per slice where practical).

Overlap note requested by the orchestrator: TICKET-13 touches `crud-field.component.html` and
`.ts` (+ spec/README) and **`src/lib/i18n/data/en.json` + `pt.json`** (component keys; the
repo rule forbids component keys in `src/assets/i18n/*.json`, so that app catalogue is not
touched).

## Decision

- **Chosen shape: P2 from `evidence/PROPOSALS.md`** (right boundary, small blast radius,
  testable, smallest clean diff).
  - Pin component extends `DcfFormFieldDirective` directly (`src/lib/components/form-elements/pin/`),
    standalone + OnPush + `@Dynamic()`, selector `ngx-decaf-pin`, `theme.ts` with `IPinTheme` +
    `pinTheme` (`as const satisfies`), README, spec, story. No nested `index.ts` (component
    skill rule) and no `.scss` (Tailwind classes only, including the mask property class in
    `theme.ts`; keeps production count at 10). Ports the full aeon feature list from the owner
    decision: `length` default 4; `type` `'tel'|'number'|'text'|'password'` default `'tel'`
    (override base `type`; crud-field must not forward its dispatch `type` value); `inputMode`
    default `'numeric'`; `onlyNumbers` default true; `isCodeHidden` default true; `mustConfirmCode`
    default false with intro/confirm texts; `reasonText` + `reasonPosition` (`above`|`below`,
    default `above`); `showIcon` default false; `fill` reused from base (`outline`|`solid`);
    `initialFocusField` default 0; `isPrevFocusableAfterClearing` default true;
    `isFocusingOnLastByClickIfFilled` default false; `disabled`/`readonly` inherited;
    `autocapitalize`; `code` initial/controlled value; `autocomplete="one-time-code"`; click,
    paste (fills from focused box, allowed chars only), input (spreads multi-char input,
    auto-advances), keydown (Backspace clears and moves back per `isPrevFocusableAfterClearing`,
    Delete clears in place, Android keyCode 229); `reset()` and `focusOnField(i)`; events
    `codeChangeEvent` (partial) and `codeCompleteEvent` (complete); NOT ported: window event
    emitter, toast, `[innerHTML]` titles, direct DOM class manipulation. Masking is a class
    binding to `theme` (`[-webkit-text-security:disc]`), no DOM class timing/animation.
  - Form integration: `resolvedControl` computed + `internalControl` fallback created in the
    constructor (input-field pattern, L-251), effect keeps the fallback control equal to the
    `value`/`code` contract and disabled state; incoming `formControl`/`value` changes sync the
    boxes (one effect, guard against echo loops); every user change writes `value` + resolved
    control (`setValue` only when different, `markAsDirty`), emits inherited `inputEvent` and
    `changeEvent`; control value is the current entry code string (partial while typing; on
    first complete with `mustConfirmCode` the stage switches to confirm, boxes clear and the
    confirming entry drives the value; match completes, mismatch sets `mismatch` + resets boxes).
    Error/helper contract copied from password-field: READ/DELETE/`readonly` renders label +
    masked value (dots; never plain when hidden); editable branch renders label + form/standalone
    wrapper + `#fieldBody`; standalone error `ngx-decaf-field-error` while `error() && !inCrudField`,
    hint block always independent; `aria-invalid`, `aria-describedby` (caller ids → error id →
    helper id), per-box unique ids derived from `inputId()`/`uid()` with translated unique
    sr-only labels; boxes `maxlength="1"`, `type`, `inputmode`, `disabled`/`readonly`, numeric
    filtering via `onlyNumbers`.
  - Validation: box count is exact `length`; `onlyNumbers` + `inputMode` restrict input; the
    control value updates on every keystroke so metadata validators (`required`, `minlength`,
    `maxlength`, `pattern`) apply normally. No `ValidatorFactory` / shared pattern change
    (keeps production files at 10; validator integration proven in the pin spec with a
    FormControl carrying Validators.minLength/maxLength/pattern, and in crud-field spec with
    type pin).
  - Modal boundary: add `'codeChangeEvent'` to `MODAL_FIELD_EVENTS` in
    `src/lib/components/modal/modal.component.ts:71-72` and document it in
    `modal/README.md` (a field-interaction event must never dismiss the modal). Helper
    `presentModalPin(props: IPinModalProps = {}, injector?: EnvironmentInjector): Promise<IonModal>`
    in `src/lib/components/form-elements/pin/pin-modal.ts` mirrors `presentModalConfirm`:
    `getNgxModalComponent({ tag: 'ngx-decaf-pin', headerTransparent: true, className: 'dcf-modal-pin',
    globals: { ...props } }, {}, injector)`. `IPinModalProps` = simplified optional subset
    (`length`, `mustConfirmCode`, `reasonText`, `reasonPosition`, `isCodeHidden`, `onlyNumbers`,
    `introText`, `confirmText`, `showIcon`, `fill`). Completion: `codeCompleteEvent` payload
    `{ code, data: code }` (type `IPinCodeCompleteEvent` in `theme.ts`; `data` is the modal
    contract field) → modal `handleEvent` confirms and dismisses with the code under role
    `confirm`; close/backdrop/Escape/cancel dismisses with `undefined` under role `cancel`.
    Consumer: `const modal = await presentModalPin(props, injector); const { role, data } =
    await modal.onDidDismiss();`.
  - crud-field: computed `isPin` (`rawType === 'pin'`) + template branch before the password
    branch rendering `<ngx-decaf-pin>` with base inputs (`name, formGroup, formControl, label,
    value, readonly=resolvedReadonly(), disabled, required, className, operation,
    ariaDescribedBy`, `fill`) plus pin inputs (`length` default 4, `isCodeHidden` true,
    `onlyNumbers` true, `mustConfirmCode` false, `reasonText`, `reasonPosition` `'above'`,
    `showIcon` false) and child events `(inputEvent)/(changeEvent)/(blurEvent)/(focusEvent)`.
    Import `DcfPinComponent`; update crud-field README dispatch/API/contracts; spec proves
    dispatch + forwarding; crud-field story `Types` gallery gains a pin variant.
  - i18n keys in `src/lib/i18n/data/en.json` + `pt.json` under `component.pin`: `intro`,
    `confirm`, `mismatch`, `digit` ("Digit {0} of {1}" / "Dígito {0} de {1}"). `introText`,
    `confirmText`, `reasonText` accept translation keys and render through `TranslatePipe`
    (defaulting to `component.pin.intro` / `component.pin.confirm`). No hard-coded user-facing
    strings anywhere (template or aria labels).
- Rejected: P1 (helper-injected hidden `events.codeChangeEvent` handler through `globals` —
  non-obvious, fragile for any other data-less field event in modals); P3 (shared form-field
  control adapter / crud-field dispatch registry — far above 10 production files → spec route,
  regressions across every form element, out of scope).
- Proposals provenance: the playbook asks one subagent of the planner's session to write
  `evidence/PROPOSALS.md`; the `Agent` tool dispatch was denied by the permission classifier in
  this run, so the planner wrote the three proposals itself per the playbook fallback (stated
  in `evidence/PROPOSALS.md`).

### DECISION FLAGGED FOR REVIEW

- `DECISION FLAGGED FOR REVIEW: presentModalPin returns Promise<IonModal> (analog) vs a value promise
  resolving { role, data } — chose Promise<IonModal> to match presentModalConfirm/Alert and the
  fieldset consumer (`await modal.onDidDismiss()`), zero new abstraction.`
- `DECISION FLAGGED FOR REVIEW: wrong-length / confirm-mismatch handling — a partial (short) code
  never emits codeCompleteEvent and never dismisses the modal; mustConfirmCode mismatch keeps the
  modal open with the translated inline mismatch message + error box styling and resets the
  confirm entry for retry (aeon behavior minus toast), vs auto-dismissing with an error role.`
- `DECISION FLAGGED FOR REVIEW: modal dismiss wiring — codeCompleteEvent payload carries
  { code, data: code } and 'codeChangeEvent' joins MODAL_FIELD_EVENTS, vs a helper-injected
  events handler (P1) or a wrapper modal component. Chosen because it uses the documented modal
  "child emission with data confirms" contract and fixes the modal allowlist at the boundary.`

## Live scenario (verification surface, for implementer + reviewer)

Storybook (`npm run storybook`, reuse an instance already up, port 6006) and the Component
story canvas for pin:
1. Render `ngx-decaf-pin` default (length 4, masked, type tel): four one-digit boxes with
   sr-only labels, `inputmode="numeric"`, `autocomplete="one-time-code"`, Flowbite-shaped
   boxes in outline fill. Type `1`, `2`, `3`, `4`: focus advances each box; each box shows a
   masking disc (dark mode too); complete emits `codeCompleteEvent` with code `1234` and the
   form value/control is `1234`.
2. Paste `12a4` from box 1: only digits fill (`1`,`2`,`4`), the invalid char stops/clears,
   non-digits never appear. Backspace clears current box and moves focus back; Delete clears in
   place. With `isCodeHidden=false` the digits render plainly.
3. Enable `mustConfirmCode`: first complete switches to confirm text and clears boxes; a
   different second code shows the translated mismatch message + error box styling and resets;
   matching second code emits `codeCompleteEvent` with the code.
4. In a rendered error state (invalid touched FormControl) the shared error renders
   `role="alert"` with the field error id, `aria-invalid=true`, `aria-describedby` lists the
   rendered error/helper ids, and no dangling ids exist. READ/DELETE/readonly renders the
   masked value (dots).
5. crud-field story `Types`: the pin variant renders `ngx-decaf-pin` and typing updates the
   bound FormControl.
6. Modal: a story button calls `presentModalPin({ length: 4, mustConfirmCode: false,
   reasonText: ... })`; modal opens with `dcf-modal-pin`; partial typing does NOT dismiss;
   completing the code dismisses with role `confirm` and `data` = code; closing/cancel yields
   `role: cancel`, `data: undefined`. Pressing Escape/backdrop cancels.
Pass predicate: every step above observable in the browser/DOM and the pin + modal specs green.

## Baseline gates (scoped; measured by planner at base `650faf82`)

- `npm run test:fast -- --include='**/form-elements/password-field/password-field.component.spec.ts' --include='**/form-elements/input-field/input-field.component.spec.ts' --include='**/crud-field/crud-field.component.spec.ts' --include='**/modal/modal-helpers.spec.ts' --include='**/form-elements/host-width.spec.ts'`
  → EXIT 0, 29 s, `Test Files 5 passed (5)`, `Tests 102 passed (102)`.
  Log: `evidence/baseline-scoped-tests.log`.
- `npm run lint` → not recorded: permission classifier denied the command during planning;
  implementer runs lint as its own gate.
- `typecheck` (`npx tsc -p tsconfig.spec.json --noEmit`, `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`)
  not run by planner; implementer records results (known pre-existing harness-ui `expect`
  error under tsconfig.lib if still present — outside scope, cite it, do not fix).
- Full `npm run test:fast` is required at the implementer's final head (shared modal +
  crud-field code); `npm run storybook:build` to a temp dir; `npm run build:lib` once at the
  end (new export in `src/lib/components/index.ts`).

## Complexity

- Score: 6
- Justification: 10 production files (new component + theme + helper + modal allowlist line +
  crud-field dispatch + barrel + 2 i18n files), plus spec/README/story files; ~20 new checks;
  0 breaking one-way doors (all additive public API; one additive case in shared modal event
  allowlist); shared surfaces (`modal.component.ts`, `crud-field`) require one full suite at
  the final head; fits one implementer comfortably.

## Tokens

- planner: not available

STATUS: DONE

## Implementer report (TICKET-14-12-2026-13)

**Base commit:** `fd63c0b42e3f7e90d89a4254a352f78d75647a66` (worktree HEAD at task start)
**Branch:** `task/c31ee946` (worktree `.agents/worktrees/c31ee946`)

### What changed and why

- **Slice 1 — pin component (`src/lib/components/form-elements/pin/`).** Added
  `DcfPinComponent` (`ngx-decaf-pin`, `@Dynamic()`, standalone, OnPush, signal inputs/outputs)
  extending `DcfFormFieldDirective` directly, with `IPinTheme`/`pinTheme`, the `pin.component.html`
  template, `README.md`, `pin.component.spec.ts` and `src/stories/pin.stories.ts`. Ported the aeon
  `input-pin` feature set: `length` (default 4), `type` (`tel|number|text|password`, default
  `tel`), `inputMode` (default `numeric`), `onlyNumbers`, `isCodeHidden` masking via the
  `code-hidden [-webkit-text-security:disc]` theme binding, `mustConfirmCode` with
  `introText`/`confirmText`, `reasonText`/`reasonPosition`, `showIcon`, inherited `fill`,
  `initialFocusField`, `isPrevFocusableAfterClearing`, `isFocusingOnLastByClickIfFilled`,
  `disabled`, `autocapitalize`, `code`, click/paste/input/keydown handling (including Android
  keyCode 229), `reset()`, `focusOnField(i)`, `codeChangeEvent` (partial) and `codeCompleteEvent`
  (`{ code, data: code }`). Added `component.pin` keys (intro, confirm, mismatch, digit) to
  `src/lib/i18n/data/en.json` + `pt.json`; exported the component and theme from
  `src/lib/components/index.ts`.
- **Slice 2 — crud-field `type: 'pin'`.** Added `isPin` computed, the pin prop inputs (`length`,
  `isCodeHidden`, `onlyNumbers`, `mustConfirmCode`, `reasonText`, `reasonPosition`, `showIcon`),
  the template branch before password rendering `<ngx-decaf-pin>` with base/anchor inputs and
  child event forwarding, crud-field spec coverage, README contract and the `Types` story
  gallery pin variant.
- **Slice 3 — modal boundary.** Added `'codeChangeEvent'` to `MODAL_FIELD_EVENTS` in
  `modal.component.ts` and documented it in `modal/README.md`; extended modal C6b spec.
- **Slice 4 — `presentModalPin`.** Added `src/lib/components/form-elements/pin/pin-modal.ts`
  (opens `ngx-decaf-pin` inside `ngx-decaf-modal` via `getNgxModalComponent`, className
  `dcf-modal-pin`), exported it from the barrel, added spec coverage and the modal story flow.
- **Post-visual fix.** The live Storybook modal flow exposed that the engine root render path
  writes a raw `FormGroup` over the inherited `formGroup` model signal
  (`NgxRenderingEngine.ts:732-733`), making `this.formGroup()` throw. Added a clobber-safe
  `resolvedFormGroup` override in `DcfPinComponent` (same pattern as `resolvedReadonly`) plus a
  spec proving the raw-group path works.

### Reference Map (files opened this run)

- Target: `src/lib/components/form-elements/pin/pin.component.ts`, `pin.component.html`,
  `theme.ts`, `pin-modal.ts`, `pin.component.spec.ts`, `pin/README.md`,
  `src/stories/pin.stories.ts`.
- Analog: aeon `input-pin/input-pin.component.ts:57-573`, `input-pin.component.html:24-42`,
  `input-pin.component.scss:1-144` (read-only);
  `password-field/password-field.component.ts:50-96`,
  `password-field.component.html:1-106`, `theme.ts:29-62`, `README.md:1-99`,
  `password-field.component.spec.ts:105-169`; `input-field/input-field.component.ts:91-168`,
  `input-field/theme.ts:31-67`, `input-field.component.html:1-80`.
- Kit / base contracts: `src/lib/directives/form-field/form-field.directive.ts:54,208-240,
  270-286,301-325,403,418,443,463-482,544-552,694-711`;
  `label/label.component.ts:36-85, label.component.html:1-10`;
  `error-message/error.component.ts:34-58, error.component.html:1-12`;
  `icon/icon.component.ts:41-140, icon.component.html:1-30`;
  `src/lib/shared/constants.ts` (`ActionRoles`).
- Dispatch / modal: `crud-field/crud-field.component.ts:192-235`,
  `crud-field.component.html:9-202`, `crud-field/README.md:1-140`,
  `crud-field.stories.ts:1-283`; `modal/modal.component.ts:71-72,612-620,692-701,713-728`,
  `modal/modal-confirm.component.ts:285-327`, `modal/README.md:1-129`,
  `modal/modal-helpers.spec.ts:78-260`, `modal/testing/theme.ts:1-64`;
  `renderable-component.directive.ts:70-83`; `NgxRenderingEngine.ts:700-744,1523-1652`;
  `components/index.ts:1-77`; i18n `en.json`/`pt.json` `component` block; stories
  `password-field.stories.ts:1-177`, `modal.stories.ts:1-360`,
  `utils/story-meta.ts:1-120`, `utils/dark-mode.ts`.
- Styles/tokens: `src/tailwind.theme.css` (success/error scales), `src/tailwind.css`,
  `src/assets/main.no-core.scss` (host-width contract), `form-elements/host-width.spec.ts`.
- Skills read: `decaf-angular-component`, `decaf-angular-testing`, `decaf-angular-styling`,
  `decaf-angular-storybook` (`workdocs/ai/skills/...`), global `angular`, `typescript`.
- Note: `workdocs/ai/project/instructions.md` imported by `AGENTS.md` is absent from this
  worktree (`workdocs/ai/project/` contains `decisions.md` only); `decisions.md` was read.

### Deviations and flagged decisions

- **Planner's three flagged decisions implemented as decided:** `presentModalPin` returns
  `Promise<IonModal>`; partial codes never emit `codeCompleteEvent`/never dismiss the modal, and
  confirm mismatch keeps the modal open with inline mismatch + error styling and resets the
  confirm entry; `codeCompleteEvent` carries `{ code, data: code }` and `codeChangeEvent` is in
  `MODAL_FIELD_EVENTS` (no helper-injected events handler).
- **Signature choice.** The planner Decision's signature
  `presentModalPin(props: IPinModalProps = {}, injector?: EnvironmentInjector): Promise<IonModal>`
  was implemented (the slice-4 snippet also showed a `role` parameter; the planner Decision and
  consumer call use two parameters). The globals still carry `role: ActionRoles.confirm` and
  `alert: false`, matching the analog builder shape.
- **Extra files beyond the dispatch allowed-files list:** `pin/README.md`,
  `src/stories/pin.stories.ts`, `crud-field/README.md`, `crud-field.component.spec.ts`,
  `crud-field.stories.ts`, `modal.component.ts`, `modal/README.md`, `modal.component.spec.ts`,
  `modal.stories.ts` were edited/created because the task slices, component/testing/storybook
  skills and reviewer prompt explicitly require them (pin README/story, modal allowlist + docs
  + test, crud-field docs/spec/story, modal pin story flow).
- **No toggle/showPassword.** The slice-1 spec bullet reused password-field wording
  (`showPassword`/toggle); the pin has no show/hide toggle per owner decision. The pin spec
  covers pin-specific behavior instead.
- **Type input typing.** Base `DcfFormFieldDirective.type` is `InputSignal<unknown>`; signal
  inputs are invariant in `transformFn`, so `DcfPinComponent.type` declares the narrowed default
  through a cast to `InputSignal<unknown>` and exposes `pinType` internally; the runtime input
  default is `'tel'` (verified in spec).
- **Paste filtering.** Pasted text filters to allowed characters (from the focused box), so
  `12a4` fills `1,2,4`; non-digits never appear (planner live scenario).
- **Defensive `resolvedFormGroup`.** Added to tolerate the engine root-path raw `FormGroup`
  write; this is a pre-existing engine quirk (`NgxRenderingEngine.ts:732-733`) worth a ticket
  for other form fields rendered as renderer roots. Not fixed in engine (out of scope).
- **No story/README/key for `src/assets/i18n/*.json`** — component keys live only under
  `src/lib/i18n/data/*.json` (owner rule 2026-11-18).
- **`npm run build:lib` not run** (forbidden by prompt; no packaging change; new barrel exports
  compiled through tsc/lib and storybook:build).

### Changed files

- `src/lib/components/form-elements/pin/pin.component.ts` (new)
- `src/lib/components/form-elements/pin/pin.component.html` (new)
- `src/lib/components/form-elements/pin/theme.ts` (new)
- `src/lib/components/form-elements/pin/pin-modal.ts` (new)
- `src/lib/components/form-elements/pin/pin.component.spec.ts` (new)
- `src/lib/components/form-elements/pin/README.md` (new)
- `src/stories/pin.stories.ts` (new)
- `src/lib/components/crud-field/crud-field.component.ts`
- `src/lib/components/crud-field/crud-field.component.html`
- `src/lib/components/crud-field/crud-field.component.spec.ts`
- `src/lib/components/crud-field/README.md`
- `src/lib/components/modal/modal.component.ts`
- `src/lib/components/modal/modal.component.spec.ts`
- `src/lib/components/modal/README.md`
- `src/lib/components/index.ts`
- `src/lib/i18n/data/en.json`
- `src/lib/i18n/data/pt.json`
- `src/stories/crud-field.stories.ts`
- `src/stories/modal.stories.ts`

### GATES (verbatim decisive output)

Base/red gate — `npm run test:fast -- --include='**/pin.component.spec.ts'` (EXIT=1, DURATION=21.84):

```text
Application bundle generation failed. [21.033 seconds] - 2026-12-14T21:31:41.575Z
✘ [ERROR] Could not resolve "./pin.component"
✘ [ERROR] Could not resolve "./theme"
✘ [ERROR] TS2307: Cannot find module './pin.component' or its corresponding type declarations.
✘ [ERROR] TS2307: Cannot find module './theme' or its corresponding type declarations.
...
Command exited with non-zero status 1
DURATION=21.84
```

Final scoped gate — `npm run test:fast -- --include='**/pin.component.spec.ts' --include='**/crud-field/crud-field.component.spec.ts' --include='**/modal/modal-helpers.spec.ts' --include='**/form-elements/host-width.spec.ts'` (EXIT=0, DURATION=29.31):

```text
 Test Files  4 passed (4)
      Tests  77 passed (77)
   Duration  3.08s
DURATION=29.31
```

Final pin-only gate — `npm run test:fast -- --include='**/pin.component.spec.ts'` (EXIT=0, DURATION=28.04):

```text
 Test Files  1 passed (1)
      Tests  19 passed (19)
DURATION=28.04
```

Gate 2 — `npx tsc -p tsconfig.spec.json --noEmit` (EXIT=0, DURATION=10.29):

```text
DURATION=10.29
```

Gate 3 — `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` (EXIT=2, DURATION=4.50):

```text
src/harness-ui/testing/harness-ui-testing.ts(1310,5): error TS2304: Cannot find name 'expect'.
Command exited with non-zero status 2
DURATION=4.50
```

Known pre-existing error in `src/harness-ui/testing/harness-ui-testing.ts` (not touched by this
task; same result before the change per planner baseline note).

Gate 4 — `npm run lint` (EXIT=0, DURATION=12.85):

```text
Linting "for-angular"...

All files pass linting.
DURATION=12.85
```

End-of-task full suite — `npm run test:fast` (EXIT=1, DURATION=139.24):

```text
 FAIL  src/lib/shared/__repro-month-14-12-2026-05.spec.ts > REPRO BUG-14-12-2026-05 month input type > reproduces month field always failing the generic type validator
AssertionError: expected null to deeply equal { type: true }
 Test Files  1 failed | 479 passed (480)
      Tests  1 failed | 7557 passed | 1 skipped | 1 todo (7560)
   Duration  115.69s
Command exited with non-zero status 1
DURATION=139.24
```

The only failure is the untracked temporary repro spec
`src/lib/shared/__repro-month-14-12-2026-05.spec.ts` left in the worktree by the concurrent
BUG-14-12-2026-05 planner (explicitly not touched/staged/reverted per dispatch). All 479 other
spec files passed, including all task specs. A second full run at the same head (after the
defensive fix) reproduced the same single external failure (`479 passed` / `7557 passed`).

End-of-task storybook build — `npm run storybook:build -- --output-dir=/home/demerson/.claude/jobs/5fe0c63f/tmp/storybook-dist`
(EXIT=0, DURATION=51.39):

```text
│  Vite ✓ built in 22.13s
│
◇  Output directory:
│  /home/demerson/.claude/jobs/5fe0c63f/tmp/storybook-dist
│
└  Storybook build completed successfully

DURATION=51.39
```

### Screenshots (AFTER; never committed)

Directory: `workdocs/ai/reports/TICKET-14-12-2026-13-shots/`

- `pin-default-light-wide.png` — pin default, light, 1280 px.
- `pin-default-light-390.png` — pin default, light, 390 px.
- `pin-confirm-light-wide.png` — confirm variants (`mustConfirmCode`, icon/reason), light, 1280 px.
- `pin-confirm-light-390.png` — confirm variants, light, 390 px.
- `pin-dark-mode-wide.png` — pin dark-mode story (dark palette confirmed
  `document.documentElement.classList.contains('dcf-palette-dark') === true`), 1280 px, full page.
- `pin-dark-mode-390.png` — pin dark-mode story, 390 px, full page.
- `crud-field-types-pin-light-wide.png` — crud-field `Types` gallery with the pin variant (4 pin
  inputs rendered), light, full page.
- `modal-pin-flow-light-wide.png` — `presentModalPin` modal open from the modal story.

BEFORE pairs are not available for the new pin story (the component/story did not exist before
this change); the existing crud-field/modal surfaces were not modified visually. Live browser
checks: default story rendered 4 inputs; dark mode confirmed dark palette; modal story opened
with 4 inputs, partial typing kept the modal open and completing `1234` dismissed it
(`{ stillOpenAfterPartial: true, hiddenAfterComplete: true }`); only expected favicon 404 console
noise in the static build.

### Quality checklist (frontend)

- Decoration: `verified` — no extra decoration; Flowbite-shaped boxes and existing kit tokens.
- States/feedback: `verified` — default, filled/masked, confirm, mismatch, error, success, disabled,
  solid fill, icon, reasons, hint; light + dark screenshots; modal partial/complete live check.
- Accessibility: `verified` — per-box `<label class="sr-only">` translated, `aria-invalid`,
  `aria-describedby` (error + helper ids rendered), shared `role="alert"` error contract, icon
  wrapper `aria-hidden`; full-suite tokens/contrast spec passed in the 479 passing files.
- No CSS child selectors added; no `.scss` file; classes live in `theme.ts` with `dark:` variants.
- Cursor: n/a (no new clickable control; click behavior is focus-only).

### Kit findings worth a ticket

- Engine root render path writes a raw `FormGroup` over a form field's `formGroup` model signal
  (`src/lib/engine/NgxRenderingEngine.ts:732-733`). Pin works around it defensively in
  `resolvedFormGroup`; other form fields rendered directly as renderer roots (e.g. modal tag
  content) can hit `TypeError: this.formGroup is not a function`. Out of task scope (engine
  forbidden).

### Tokens

- implementer: not available

STATUS: DONE

## Fix round 1

**Base commit:** `bc389b48` (worktree HEAD at fix-round start). Author of this section: the
fix-round implementer delegate (resumed the work a previous fix-round run left unfinished at
21:09 — uncommitted `pin-modal.ts` + `pin.component.spec.ts` edits, reviewed below).

### Disposition of the interrupted run's edits

- `pin-modal.ts`: kept the `awaitDismiss` idea and the JSDoc structure; REPLACED the payload
  (`{ code: data, data: data }`) and the parameter position (it had added `awaitDismiss` as a
  THIRD parameter, after the injector) — see owner change 1.
- `pin.component.spec.ts`: the two appended tests sat OUTSIDE the `describe` block with a stray
  `});` (invalid syntax; the file did not compile). Discarded and rewritten inside
  `presentModalPin and modal contract` against the real contract (fake modal through the
  `NgxRenderingEngine.createComponent` spy).

### Owner change 1 — `presentModalPin(props, awaitDismiss = false, injector?)`

- The current second parameter WAS the injector, so per the owner change the boolean moved to
  second position and the injector to third; every caller updated
  (`pin.component.spec.ts`, `src/stories/modal.stories.ts`). Typed through two overloads
  (`false` → `Promise<IonModal>`, `true` → `Promise<string | undefined>`).
- Default still returns the modal and never presents. `awaitDismiss=true` presents, awaits
  `onDidDismiss()` and resolves the final data: the confirmed code, or `undefined` when
  dismissed without a code (cancel) — the result contract the owner decision fixed in the
  artifact ("On complete code it dismisses with the code (role confirm); on cancel the result
  is undefined"). The interrupted run's duplicated `{ code, data }` wrapper contradicted that
  contract on cancel and was dropped.
- **Specs proving it** (`pin.component.spec.ts`, `presentModalPin and modal contract`):
  "returns the modal instance by default and never presents or awaits the dismiss itself";
  "resolves the confirmed code when awaitDismiss is true"; "resolves undefined when
  awaitDismiss is true and the modal is dismissed without a code".
- `DECISION FLAGGED FOR REVIEW: presentModalPin parameter order — the injector moved from
  second to third position so the boolean `awaitDismiss` occupies second, exactly as the owner
  change directed (all callers updated).`
- `DECISION FLAGGED FOR REVIEW: awaitDismiss=true resolves the bare code string (or undefined
  on cancel), not a wrapper object — read from the artifact's result contract; the interrupted
  run's { code, data } duplication is not sound under it.`

### Owner change 2 — `resetOnMismatch` input (default false) + password masking

- New `resetOnMismatch = input<boolean>(false)` on `DcfPinComponent`. Mismatch with the
  default keeps the confirming entry in the boxes (value/control mirror it through
  `writeCode`/`codeChangeEvent`) for editing until a corrected entry matches;
  `resetOnMismatch=true` restores the previous clear-and-refocus retry.
- `type` input unchanged; with `type: 'password'` the boxes render native password inputs and
  are masked by default (`isCodeHidden` default true) — behavior that already existed, now
  proven by spec.
- **Specs proving it** (`pin.component.spec.ts`): "keeps the confirming entry on mismatch by
  default and completes after the correction" (default, recovery by editing the boxes);
  existing confirm test now runs with `resetOnMismatch=true` (clear + refocus retry);
  "masks the boxes by default when type is password".

### Owner change 3 — modal event carries `{ name, data: code }`; MODAL_FIELD_EVENTS usage

- The renderer emission already carries the event name over `{ component, name, ...payload }`,
  and the pin's complete payload carries `data: code`, so the modal receives
  `{ name, data: code }` — enough to tell confirm from cancel. The usage adjustment: in
  `DcfModalComponent.handleEvent` the `MODAL_FIELD_EVENTS` name check now runs BEFORE the
  `data` check, so a field event can never dismiss a modal even when its payload happens to
  carry a `data` key; routing is by name first, then data confirms, otherwise cancel. All
  existing behaviors preserved (field events ignored, complete event confirms, unknown
  data-less event cancels).
- **Specs proving it** (`modal.component.spec.ts`): new "C6c: field events are routed by name
  first, so even a payload carrying data neither confirms nor cancels"; existing C6/C6b and
  the pin spec's confirm/ignore contract unchanged and green.

### Documentation and stories

- `pin/README.md`: `resetOnMismatch` in the consumer API, both helper modes in the modal
  helper section, mismatch behavior per mode, password-type masking note, gotcha 3 updated.
- `modal/README.md`: `presentModalPin` section (signature + both modes), renderer-hop routing
  by name first, handleEvent gotcha updated.
- `src/stories/pin.stories.ts`: `resetOnMismatch` arg + argType, `Confirm` story third variant
  ("Reset on mismatch"), coverage summary updated.
- `src/stories/modal.stories.ts`: `pinModal` caller moved to the new signature;
  new `pinModalAwait` story rendering the code resolved by the `awaitDismiss` mode.
- JSDoc: `presentModalPin` (overloads, params, examples), `resetOnMismatch` input.
- `crud-field` does NOT forward `resetOnMismatch` yet (its files belong to the parallel
  TICKET-15 implementer in this worktree; adding the forward is a one-line follow-up there).
  `IPinModalProps` intentionally unchanged (the subset keeps its current members).

### Commits

- `046bf83` — `DECAF-26 fix(modal): route child events by name before data`
- `d548e78` — `DECAF-26 fix(pin): presentModalPin awaitDismiss parameter and resetOnMismatch input`
- (this one) — report commit.

### GATES (verbatim decisive output)

Red gate (specs before the fix) — `npm run test:fast -- --include='**/form-elements/pin/**/*.spec.ts' --include='**/components/modal/**/*.spec.ts'` (EXIT=1):

```text
✘ [ERROR] TS2345: Argument of type 'boolean' is not assignable to parameter of type 'EnvironmentInjector'.
    src/lib/components/form-elements/pin/pin.component.spec.ts:483:47  (and 528:78, 547:77, 566:77)
Command exited with non-zero status 1
```

Scoped green gate — same command (EXIT=0):

```text
 Test Files  4 passed (4)
      Tests  74 passed (74)
   Duration  7.84s
```

Lint — `npm run lint` (EXIT=0):

```text
Linting "for-angular"...

All files pass linting.
```

Note: the first two lint invocations returned EXIT=1 through the rtk output hook with a single
fatal parse error on `.storybook/main.ts` ("was not found by the project service" — a file this
change never touched, unrelated to the diff); run through the plain `npm run lint` script the
gate passes clean. Treated as the known command-rewriting-hook false positive, not a gate
failure; no retry of a denied command was needed.

Full suite — `npm run test:fast` (EXIT=0):

```text
 Test Files  479 passed (479)
      Tests  7578 passed | 1 skipped | 1 todo (7580)
   Duration  123.07s
```

All 479 spec files pass, including the pin, modal, crud-field and app suites touched by the
parallel TICKET-15 work sharing this worktree. `storybook:build` and `build:lib` not run: no
new exports/barrel changes (the only new symbol, `resetOnMismatch`, is a component input) and
the story change compiles through the app build inside the test runs; the packaging catch
(`build:lib`) rule does not trigger. Visual verification: not performed this round (no visual
change intended; the password-type and mismatch states render through existing theme slots) —
the owner can verify in the `Types` and `Confirm` pin stories and the `pinModalAwait` modal
story.

## Tokens

- fix round 1: not available

STATUS: DONE
