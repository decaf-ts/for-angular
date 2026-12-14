# REPORT — TICKET-14-12-2026-11 (planner sections)

**Base commit:** be29ebbf

## Playbook

`feature` (`/home/demerson/.claude/skills/skt-teams/references/playbooks/feature.md`) — new behaviour.
Route: **ticket** (owner decreed in the dispatch; file count below confirms ≤ 10 production files).

## Trace (playbook step 1 — verified facts)

Full evidence with `file:line` in `evidence/FINDINGS.md` (F1-F7). Summary:

- `visibility` is declared ONCE, on `DcfBaseDirective`
  (`src/lib/directives/base/base.directive.ts:74`), as an `input()`; `DcfCrudFieldComponent.isHidden`
  reads it (`src/lib/components/crud-field/crud-field.component.ts:374-375` at HEAD; was `:288-290`
  before the merged TICKET-05+10 edits added lines) and the template hides via `[hidden]`
  (`crud-field.component.html:3-4`) — the field STAYS in the DOM, so its control persists and
  disable/enable is meaningful. The engine writes it only at build time
  (`NgxRenderingEngine.ts:901`, `:825`) through `componentRef.setInput`
  (`NgxRenderingEngine.hydrate`, `NgxRenderingEngine.ts:1348-1379`) — `setInput` writes model
  signals exactly like inputs, so C1 (input → model) is backward compatible.
- Handler invocation today (F2): `NgxRenderingEngine.bindEvents`
  (`NgxRenderingEngine.ts:1570-1608`, call site `:985`) bubbles EVERY node output to the session
  sink → the root renderable's `handleEvent`
  (`renderable-component.directive.ts:70-82`) → the ROOT's registry. A field change arrives keyed
  `'changeEvent'` (the output property name) and carries NO field name; no declared key matches
  (`ComponentEventNames.Change` is `'ChangeEvent'` — runtime-verified). Field-level registries are
  consulted only for `render` hooks and `handleClick` (`bindRegistries`, `:1518-1558`,
  call site `:986`; click override `:1551-1557`). Conclusion: a change handler on a field cannot
  fire today, and no handler can identify or reach the sibling.
- No handler→sibling access path exists (F3): the root holds its session only as
  `protected ownedSession` (`renderable-component.directive.ts:48`); `findElement`
  (`base.directive.ts:603-616`) returns the DOM element and reads the `session` INPUT, which the
  engine populates on materialized NODES (`NgxRenderingEngine.ts:930`) but not on the root host.
  Node instances carry the populated `session()` (`base.directive.ts:76-85`, declared at `:85`)
  and a public `formControl` model (`form-field.directive.ts:163`).
- Submit payload gap (F4): `NgxFormService.getFormData`
  (`src/lib/services/NgxFormService/NgxFormService.ts:514-627`; submit source
  `form.directive.ts:289`) skips disabled FormGroup/FormArray (`:521-542`) and build-time-hidden
  controls (`:520`), but a disabled SIMPLE FormControl falls through to
  `let value = control.value` (`:596`) and IS submitted. The ticket's premise ("Angular then ...
  leaves it out of the form value") holds for validation only. Safety of the skip: the only
  `.disable()` sites in `src/lib` act on group controls (`fieldset.component.ts:533,649` on a
  FormGroup; `NgxFormService.ts:744,757` on a FormArray child group); `form.directive.ts` has no
  `.disable()` call at HEAD (its `:188-189`/`:199-200` lines are `.enable()` guards). Readonly pk
  controls are not disabled (the reverted 2026-09-23 skip was on readonly props — the
  instructions.md gotcha does not apply).
- Ticket still applies (F5, re-checked at HEAD `be29ebbf`): the merged TICKET-05+10 commits
  (`3d52761d`..`0c188671`, closed in `5dc83ead`) changed crud-form/crud-field/field-options, date
  seed handling and a new `handlerForms` demo; none touches the `visibility` input, the engine
  dispatch (`NgxRenderingEngine.bindEvents` is unchanged) or `getFormData`'s disabled simple
  control arm (`:596` still falls through). TICKET-03 already merged the `switcher` forwarding
  the owner's example relies on.

## Data shape (playbook step 2)

- Per field node: ONE resolved visibility decision (`{ hidden }`) carried by a WRITABLE signal
  (`model()`) — the single show/hide mechanism; build-time writes unchanged.
- Dispatch: ONE guarded rule in `bindEvents` — consult the emitting node's own registries for the
  emitted key; when a callback exists, invoke it bound to the node (the `handleClick` precedent)
  and consume the emission; otherwise bubble exactly as today. Submit-related keys are excluded by
  the root-owned submit contract (2026-10-09).
- Access: ONE instance-returning session walk on `DcfBaseDirective` beside `findElement`
  (returns the `ComponentRef` so a handler can also `setInput` when a DOM state needs it), keyed
  by the engine-written `name` input.

## Proposals and decision (playbook step 4)

Three proposals in `evidence/PROPOSALS.md` (delegated subagent, judged against right boundary /
blast radius / testability / smallest diff). Chosen: **P1 + common substrate C1/C2/C3**:

- **P1 — node-scoped change dispatch, like `handleClick`.** Guarded branch in
  `NgxRenderingEngine.bindEvents` (consult the node's `events`/`handlers` registries at emission
  time; consume when a callback resolves, else bubble unchanged; submit keys never node-dispatch);
  one new base lookup beside `findElement` returning the sibling `ComponentRef`; handler declared
  on the controlling property with `@uion(...)` (ui-decorators ships only `uion`/`uionclick`/
  `uionrender` — no new decorator needed on either side), bound to the field node, which already
  holds the populated `session()`. `crud-field` production lines touched: NONE — README recipe
  only; TICKET-05+10 is merged and added different README sections (field-options registry join,
  gotcha 5), so slice 4's new recipe section + Hidden fields update merges cleanly.
- Rejected: P2 (root-keyed wildcard dispatch) — wrong granularity for "this checkbox controls
  that field", silent consumption of previously-bubbled events as a behavior change for every
  listener, and it still needs a root session accessor, so the access path is not smaller.
  P3 (uniform node-output dispatch rule + session-owned lookup) — the right long-term shape but
  the largest diff in the most owner-decision-covered engine code (2026-10-07 revert data), a
  regression magnet on `handleClick`, while crud-field is concurrently edited. Revisit when a
  fourth node-scoped need lands (same condition as TICKET-05's P3 note). F7c (form-level
  registry) invalid — second visibility mechanism, owner single-mechanism rule.
- Key resolution in the dispatch: consult BOTH the emitted raw key (`'changeEvent'`) and
  `ComponentEventNames.Change` (`'ChangeEvent'`) — two lookups, no mapping table. README
  documents `@uion(ComponentEventNames.Change, Handler)` as the recommended spelling (matches the
  upstream event-name vocabulary used by every `@uihandlers` map); the raw key also works.
  `DECISION FLAGGED FOR REVIEW: dual-key resolution vs a single published key — dual keeps both
  natural spellings working at one line of lookup cost; single key would be a cleaner published
  convention but breaks one of the two natural spellings`.
- Owner decision (2026-12-14): typed value KEPT when the field hides (disable preserves;
  re-enable restores). Not flagged; the recipe documents "kept" and no clearing path is added.
  Owner decisions also fixed: `visibility` becomes a `model()` in every case; automatic
  `showWhen`/`hiddenWhen` binding is out of scope (one README follow-up line only).

## Throughput (playbook step 3)

- Blocking first steps: C1 (`visibility` → `model()`, `base.directive.ts:74`) lands before the
  dispatch slice — the handler recipe writes the sibling's `visibility` and the contract specs
  need it. C2 (`getFormData` skip) is independent and can land second. HEAD `be29ebbf` already
  carries the merged TICKET-05+10 work; no concurrent editor remains.
- Independent workstreams: none in parallel — one implementer runs the slices sequentially (the
  engine dispatch slice consumes C1; the demo consumes the dispatch).
- Shared mutable state: the engine dispatch branch is the only shared state (guarded, additive);
  no split needed.
- Smallest safe decomposition: one implementer — every slice shares `base.directive.ts` or the
  contract specs; this task touches no crud-field production lines or `crud-form/**`.

## Live scenario (playbook step 5 — reviewer reruns at head)

Demo route under `/handlers` (child route, like `/handlers/property`; the route mounts the lazy
model directly through the default page, no custom page component needed): a crud-form model with
a `switcher` checkbox (`hasAddress`) and sibling fields (e.g. `street`, `city`).

1. Open the demo page. Both sibling fields visible and editable.
2. Type into `street`, toggle `hasAddress` ON → `street` and `city` disappear from the layout,
   their inputs are disabled (proof: DOM disabled state — see the open fact below).
3. Submit → the payload excludes the hidden siblings (add a probe/listener proving
   `getFormData` omits them); toggle OFF → fields return, the typed value in `street` is
   restored and enabled (kept-value decision), submit includes it again.

Pass predicate: both toggle directions live, hidden sibling absent from the submit payload,
value preserved across a cycle. Evidence: `after-*` screenshots + submit-payload proof in the
implementer's report; `review-head-*` from the reviewer.

Open fact for the implementer (from PROPOSALS.md): whether `control.disable()` syncs the DOM
disabled state through the child binding (`input-field.component.html:66`) was NOT verified. The
sibling lookup returns the `ComponentRef` precisely so the recipe can also `setInput` the
sibling's `disabled` input (`form-field.directive.ts:270`) and the wrapper class gap
(`form-field.directive.ts:113` reads the `disabled()` input) is covered if needed. The contract
spec must ASSERT the visible disabled state; if the control flip alone does not render disabled,
the README recipe includes the `setInput` line and the spec pins it.

## Complexity

- Score: 5
- Justification: 8 production files (3 shared lib: `base.directive.ts`, `NgxRenderingEngine.ts`,
  `NgxFormService.ts`; app demo: model+handler, `AppRoutes.ts`, `en.json`, `pt.json`) plus 1
  README doc (`crud-field/README.md`), 2 guarded one-way doors (engine dispatch branch,
  getFormData skip), contract-spec obligation after an engine change, full-suite gate (shared
  code) — fits one builder comfortably.

## Tokens

- Planner (this run): not available (harness exposes no token counts to this run).
- Fix-proposals subagent: 98312 tokens, 45 tool uses (harness-reported).
- planner-recheck: not available

## Merge cleanliness (TICKET-05+10 merged at HEAD)

The TICKET-14-12-2026-05+10 work is merged at HEAD `be29ebbf` (commits `3d52761d`..`0c188671`,
closed in `5dc83ead`). It changed `crud-field.component.ts`/`.html`/`.spec.ts`/README,
`crud-form/**`, `shared/interfaces.ts`, date-seed code in `NgxFormService.ts` (not
`getFormData`) and added the `demos/handlerForms` page (`src/app/pages/handler-forms/`). This
task touches NO `crud-field.component.ts`/`.html` production lines (P1's design avoids them)
and NO `crud-form/**`; its docs go to `src/lib/components/crud-field/README.md` (new recipe
section + Hidden fields update, additive to the merged registry/gotcha-5 sections); its demo is
a new `/handlers` child route + model/handler, different files from `demos/handlerForms`; spec
files are disjoint (engine contract + NgxFormService + base directive here; crud-field component
spec cases there, on different claims).

## Absorbed ticket note

TICKET-14-12-2026-06 point 2 (handler toggling a field's visibility) is resolved by this task;
`TICKET-14-12-2026-06` stays open until this one lands (orchestrator closes it at close).

---

# IMPLEMENTER REPORT — TICKET-14-12-2026-11

Worked in place on branch `task/TICKET-14-12-2026-06` (the branch checked out per the dispatch;
never switched). No other harness/CLI/subagent was used. Commits (lefthook pre-commit also stages
its own `graphify-out` regeneration):

- `69ef331c` DECAF-26 feat(base): make field visibility a writable model signal (C1)
- `4090d786` DECAF-26 fix(form): omit disabled simple controls from submit payload (C2)
- `d9bfb272` DECAF-26 feat(engine): dispatch change outputs to node-scoped handlers (P1)
- `ffd775ca` DECAF-26 fix(engine): limit change-key fallback to the change output (P1 correction)
- `650faf82` DECAF-26 docs(crud-field): document switch-driven sibling visibility and add demo (C3)

## What was built

- **C1** — `DcfBaseDirective.visibility` is now `model<UIVisibilityProps | undefined>(undefined)`
  (`base.directive.ts`), writable after render; the engine still writes it at build time via
  `componentRef.setInput`; existing readers (`isHidden`, popstate effect, templates) unchanged.
- **C2** — `NgxFormService.getFormData` omits a runtime-disabled simple `FormControl`
  (`if (control.disabled && !formGroup.disabled) continue;`). Disabled `FormGroup` recurses
  unchanged and disabled `FormArray` keeps its own arm (preserves the existing baseline test);
  retyped the `getFormData` TSDoc and mermaid.
- **P1** — `NgxRenderingEngine.bindEvents` consults the emitting node's own resolved
  `events`/`handlers` registries at emission time: raw output key first; ONLY the `'changeEvent'`
  output also tries `ComponentEventNames.Change` (`'ChangeEvent'`). A resolved callback runs bound
  to the node as `(node, event, name)` and consumes the emission; submit keys
  (`ComponentEventNames.Submit`, raw `'submitEvent'`) are never node-dispatched; otherwise the
  emission bubbles to `session.sink` unchanged. `DcfBaseDirective.findComponent(name)` returns the
  sibling's `ComponentRef` from `session.componentRefs` by node `name()`.
- **C3** — `src/lib/components/crud-field/README.md` gained the runtime-visibility note in
  "Hidden fields" and the "Recipe — switch-driven sibling field visibility" section (both toggle
  directions, typed value kept, disable/enable, DOM sync, optional `setInput('disabled')` for the
  wrapper class, key spelling, follow-up line for ui-decorators TICKET-14-12-2026-01).
- **Demo** — lazy route `/handlers/visibility` (`SiblingVisibilityDemoModel` + handler) under
  `/handlers`: `hasAddress` switcher toggles `street`/`city` visibility and control
  enabled/disabled; a model submit probe shows `Submit payload: {...}` as a toast; menu/field
  labels added to both `en.json` and `pt.json`.

Documented symbols updated: `DcfBaseDirective.visibility`, `DcfBaseDirective.findComponent`,
`NgxRenderingEngine` module header + `bindEvents` + private helpers notes, `NgxFormService.getFormData`,
`SiblingVisibilityDemoHandler` (`ChangeEvent`, `handle`), `SiblingVisibilityDemoModel`.

## Data shape

- Per field node: one writable `visibility` signal (`{ hidden: boolean }`), the single show/hide
  mechanism; build-time writes unchanged.
- Dispatch: one guarded branch in `bindEvents`; candidate key resolution raw-then-change (only for
  the change output); submit excluded by key check; bound callback consumes emission.
- Sibling access: `findComponent(name)` returns `ComponentRef<unknown> | undefined`.
- Submit payload: disabled simple controls skipped; disabled groups/arrays unchanged.

## Deviations / flagged decisions

- **Decorator typing** — `DECISION FLAGGED FOR REVIEW: @uion({ [ComponentEventNames.Change]: () => Handler }) (object overload) vs @uion(ComponentEventNames.Change, Handler) (single-key spelling) — installed ui-decorators types the single-key `uion(event, handler)` parameter as the lifecycle-only `UIEventName` union, so the literal single-key call fails TS2345 in spec/app compilation; the object overload accepts any string key, writes the identical `events` metadata, and is type-safe. Used in the spec, demo and README; runtime resolution still proves both `'ChangeEvent'` and raw `'changeEvent'`.`
- **Dual-key resolution** — implemented as decided in REPORT.md (raw output key first, then
  `ComponentEventNames.Change`); the flagged decision remains in the planner section unchanged.
- **Scoped test glob note** — `crud-form/**` as an `--include` glob matched `.md`/`.scss`/`.html`
  and failed the builder before tests; reran with `**/*.spec.ts` globs (L-101).
- **`src/app/AppRoutes.spec.ts`** — updated the hard-coded lazy route loader count `28 → 29` with
  a comment for the new `/handlers/visibility` route; this path was outside the listed allowed set
  but the `test:app` gate failed without it (not in the forbidden list; no other file edited).
- **Engine bug found live and fixed** — first dispatch implementation fell back to `ChangeEvent`
  for every output key; clicking/focusing the checkbox emitted `focusEvent`/`blurEvent`, which
  matched the change handler and un-hid the siblings on submit. Fixed to apply the
  `ComponentEventNames.Change` fallback ONLY to the `'changeEvent'` output; contract spec now pins
  that a focus event does not fire the change handler.
- **Demo submit handler** — removed a `SubmitEvent` member that delegated through `this.handle`:
  handlers are bound to the model directive (not the handler instance), so it threw `this.handle is
  not a function`; the `handle` fallback alone shows the payload toast without persisting.
- **No custom page component** — the lazy route model mounts through the default `DcfPageComponent`
  as specified; no new page file.
- **Open fact resolved** — `control.disable()` syncs the native input `disabled` state through
  `[formControl]` (`input-field.component.html:66`); contract spec asserts `input.disabled === true`
  and the live DOM showed `disabled === true`. The README notes the optional
  `setInput('disabled', hidden)` only for the wrapper's `disabled()` class input.

## Reference Map (frontend)

- Target: `src/lib/components/crud-field/README.md` (docs only; no `crud-field.component.*`
  production lines touched).
- Analog: `src/app/models/PropertyEventsDemoModel.ts:6-31` (`@uimodel('ngx-decaf-crud-form')` +
  `@uielement` fields + property-level `@uion*`), `src/app/AppRoutes.ts:408-441` (handlers child
  routes/menu entries), `src/app/handlers/RouteHandlersDemoHandler.ts:25-52` (handler class shape),
  `src/app/handlers/RenderProbeHandler.ts:32-39` (toast helper `RenderProbeHandler.show`).
- Kit primitives: `ngx-decaf-crud-form`, `ngx-decaf-crud-field` (checkbox `switcher: true`, text),
  `ngx-decaf-toast` via `RenderProbeHandler.show`, default `DcfPageComponent`/`DcfShellComponent`
  route shell and menu builder.
- Styles/tokens inherited: default kit form/card/header styling, `dcf-hidden`/`[hidden]` field
  host classes from `crud-field.component.html:3-4`, no new CSS/SCSS.
- Repository rules applied: `decaf-angular-component` (README contract), `decaf-angular-renderer`
  (engine dispatch + contract spec table update), `decaf-angular-testing` (scoped/full gates,
  real DOM assertions), `decaf-angular-pages` (lazy route model, i18n menu/field keys in both
  catalogs, no custom page).
- Gaps: the recipe is docs-only; automatic `showWhen`/`hiddenWhen` binding is out of scope
  (follow-up line in README).

## Live scenario result (dev server reused on port 8110)

Full evidence: `evidence/LIVE-SCENARIO.md`.

- Initial: switcher + `Street` + `City` visible/enabled.
- Toggle ON with typed values (`Main St`, `Lisbon`): both sibling hosts `hidden === true` +
  `dcf-hidden`, inputs `disabled === true`, values kept.
- Submit while hidden: toast `Submit payload: {"hasAddress":true}` — hidden siblings absent from
  payload; visibility stays hidden and controls disabled.
- Toggle OFF: siblings visible, inputs enabled, typed values restored (`Main St` / `Lisbon`).
- Submit after restore: toast `Submit payload: {"hasAddress":false,"street":"Main St","city":"Lisbon"}`
  — siblings included again.
- Keyboard walk: `Space` toggles ON, `Tab` skips disabled hidden inputs to `Back`, `Shift+Tab`
  returns to the switch, `Space` toggles OFF, `Tab` reaches `Street`.
- Dark screenshots verified dark by opening the images. New screen has no BEFORE (did not exist);
  analog `/handlers/property` captured BEFORE the demo edit.

## Screenshots (gitignored, under `workdocs/ai/reports/TICKET-14-12-2026-11-shots/`)

- Before/analog: `analog-property-before-wide-light.png`, `analog-property-before-narrow-light.png`,
  `analog-property-before-wide-dark.png`, `analog-property-before-narrow-dark.png`.
- After initial: `after-initial-wide-light.png`, `after-initial-narrow-light.png`,
  `after-initial-wide-dark.png`, `after-initial-narrow-dark.png`.
- After hidden: `after-hidden-wide-light.png`, `after-hidden-narrow-light.png`,
  `after-hidden-wide-dark.png`, `after-hidden-narrow-dark.png`.
- After submit hidden payload: `after-submit-hidden-payload-wide-light.png`,
  `after-submit-hidden-payload-narrow-light.png`, `after-submit-hidden-payload-wide-dark.png`.
- After restored: `after-restored-wide-light.png`, `after-restored-narrow-light.png`,
  `after-restored-wide-dark.png`, `after-restored-narrow-dark.png`.
- After submit restored payload: `after-submit-restored-payload-wide-light.png`.

## Quality checklist

- Decoration: no decorative additions (`verified`).
- States/feedback: toast reports the submit payload; validation/disabled state visible (`verified`).
- Accessibility: switcher is a native checkbox `role="switch"` with label; disabled hidden inputs
  skipped by Tab; focus visible; contrast uses kit tokens (`verified` in light/dark screenshots).
- Localization: menu label and demo field labels present in `en.json` + `pt.json`; toast uses the
  same English demo-convention text as neighbours (`verified`).
- Cursor: enabled interactive controls inherit kit pointer cursor (`verified` in screenshots).
- Kit findings worth a ticket: none.

## Changed files

- `src/lib/directives/base/base.directive.ts` (C1 + `findComponent`)
- `src/lib/engine/NgxRenderingEngine.ts` (P1 dispatch + docs)
- `src/lib/engine/contract/node-change-dispatch-contract.spec.ts` (new contract spec)
- `src/lib/services/NgxFormService/NgxFormService.ts` (C2 + TSDoc)
- `src/lib/services/NgxFormService/NgxFormService.spec.ts` (C2 specs)
- `src/lib/components/crud-field/README.md` (recipe + Hidden fields note)
- `src/app/models/SiblingVisibilityDemoModel.ts` (new)
- `src/app/handlers/SiblingVisibilityDemoHandler.ts` (new)
- `src/app/AppRoutes.ts` (new `/handlers/visibility` route/menu entry)
- `src/app/AppRoutes.spec.ts` (lazy route loader count 28 → 29)
- `src/assets/i18n/en.json`, `src/assets/i18n/pt.json` (menu + demo labels)
- `workdocs/ai/skills/decaf-angular-renderer/references/decorators-engine-contract.md` (rule-to-proof rows)
- `workdocs/ai/tasks/TICKET-14-12-2026-11-switch-driven-sibling-field-visibility/evidence/LIVE-SCENARIO.md`
- `workdocs/ai/tasks/TICKET-14-12-2026-11-switch-driven-sibling-field-visibility/REPORT.md`

## Gates (verbatim results + durations)

1. Slice 1 scoped:
   `Test Files 25 passed (25) / Tests 237 passed | 1 todo (238)` — Duration 7.15s (wall real 31.042s).
2. Slice 2 scoped:
   `Test Files 3 passed (3) / Tests 156 passed (156)` — Duration 7.38s (wall real 37.176s).
3. Slice 3 scoped:
   `Test Files 44 passed (44) / Tests 575 passed | 1 todo (576)` — Duration 10.52s (wall real 32.629s).
   New contract spec rerun: `Test Files 1 passed (1) / Tests 4 passed (4)` — Duration 2.49s (wall real 25.205s).
4. Slice 4 `npm run test:app`: first run failed only
   `src/app/AppRoutes.spec.ts > resolves every lazy route model ... expected 29 to be 28`
   (new route); after the count update:
   `Test Files 57 passed (57) / Tests 355 passed (355)` — Duration 16.46s (wall real 38.522s).
5. Final head gates:
   - `npm run test:fast` (full, no `--include`):
     `Test Files 478 passed (478) / Tests 7530 passed | 1 skipped | 1 todo (7532)` — Duration 110.61s (wall real 2m13.013s).
   - `npm run lint` (run as `rtk proxy npm run lint` to bypass the rtk lint-output wrapper):
     `Linting "for-angular"... All files pass linting.` — real 12.124s.
   - `npm run test:app`:
     `Test Files 57 passed (57) / Tests 355 passed (355)` — Duration 17.41s (wall real 44.000s).

## Tokens

- Implementer (this run): not available (harness exposes no token counts).

STATUS: DONE
