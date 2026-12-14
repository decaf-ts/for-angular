# REPORT — TICKET-14-12-2026-11 (planner sections)

**Base commit:** 20baab2a

## Playbook

`feature` (`/home/demerson/.claude/skills/skt-teams/references/playbooks/feature.md`) — new behaviour.
Route: **ticket** (owner decreed in the dispatch; file count below confirms ≤ 10 production files).

## Trace (playbook step 1 — verified facts)

Full evidence with `file:line` in `evidence/FINDINGS.md` (F1-F7). Summary:

- `visibility` is declared ONCE, on `DcfBaseDirective`
  (`src/lib/directives/base/base.directive.ts:74`), as an `input()`; `DcfCrudFieldComponent.isHidden`
  reads it (`src/lib/components/crud-field/crud-field.component.ts:288-290` at base; drifted to
  `:361-362` live by the concurrent TICKET-05+10 edits) and the template hides via `[hidden]`
  (`crud-field.component.html:3-4`) — the field STAYS in the DOM, so its control persists and
  disable/enable is meaningful. The engine writes it only at build time
  (`NgxRenderingEngine.ts:901`, `:825`) through `componentRef.setInput`
  (`NgxRenderingEngine.hydrate`, `NgxRenderingEngine.ts:1348-1373`) — `setInput` writes model
  signals exactly like inputs, so C1 (input → model) is backward compatible.
- Handler invocation today (F2): `NgxRenderingEngine.bindEvents`
  (`NgxRenderingEngine.ts:1570-1608`, call site `:985`) bubbles EVERY node output to the session
  sink → the root renderable's `handleEvent`
  (`renderable-component.directive.ts:70-82`) → the ROOT's registry. A field change arrives keyed
  `'changeEvent'` (the output property name) and carries NO field name; no declared key matches
  (`ComponentEventNames.Change` is `'ChangeEvent'` — runtime-verified). Field-level registries are
  consulted only for `render` hooks and `handleClick` (`bindRegistries`, `:1518-1539`,
  click override `:1551-1557`). Conclusion: a change handler on a field cannot fire today, and no
  handler can identify or reach the sibling.
- No handler→sibling access path exists (F3): the root holds its session only as
  `protected ownedSession` (`renderable-component.directive.ts:48`); `findElement`
  (`base.directive.ts:603-616`) returns the DOM element and reads the `session` INPUT, which the
  engine populates on materialized NODES (`NgxRenderingEngine.ts:930`) but not on the root host.
  Node instances carry the populated `session()` (`base.directive.ts:79-88`) and a public
  `formControl` model (`form-field.directive.ts:163`).
- Submit payload gap (F4): `NgxFormService.getFormData`
  (`src/lib/services/NgxFormService/NgxFormService.ts:505-600`; submit source
  `form.directive.ts:289`) skips disabled FormGroup/FormArray and build-time-hidden controls, but
  a disabled SIMPLE FormControl falls through to `let value = control.value` (`:589`) and IS
  submitted. The ticket's premise ("Angular then ... leaves it out of the form value") holds for
  validation only. Safety of the skip: existing `.disable()` uses target GROUPS only
  (`form.directive.ts:189,200`, `fieldset.component.ts:533,649`, `NgxFormService.ts:737,750`);
  readonly pk controls are not disabled (the reverted 2026-09-23 skip was on readonly props —
  the instructions.md gotcha does not apply).
- Ticket still applies (F5): git log since 2026-12-14 shows only `3d52761d` + `39f04216`
  (TICKET-05+10 slices 1-2, interfaces + crud-form buttons). Nothing here is resolved; TICKET-03
  already merged the `switcher` forwarding the owner's example relies on.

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
  only, so the merge with the in-flight TICKET-05+10 slices 4-5 is clean.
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
- `DECISION FLAGGED FOR REVIEW: typed value KEPT when the field hides (disable preserves it;
  re-enable restores) vs cleared on hide — keeping is the Angular default, reversible on toggle
  cycles, and leaves reset as the explicit clearing action; clearing loses user input on an
  accidental toggle. Owner question filed; recipe documents "kept" until the owner rules.`

## Throughput (playbook step 3)

- Blocking first steps: C1 (`visibility` → `model()`, `base.directive.ts:74`) lands before the
  dispatch slice — the handler recipe writes the sibling's `visibility` and the contract specs
  need it. C2 (`getFormData` skip) is independent and can land second.
- Independent workstreams: none in parallel — one implementer runs the slices sequentially (the
  engine dispatch slice consumes C1; the demo consumes the dispatch).
- Shared mutable state: the engine dispatch branch is the only shared state (guarded, additive);
  no split needed.
- Smallest safe decomposition: one implementer — every slice shares `base.directive.ts` or the
  contract specs, and the concurrency constraint (TICKET-05+10 implementer owns crud-field
  production lines) is honored by this task touching none.

## Live scenario (playbook step 5 — reviewer reruns at head)

Demo route under `/handlers` (child route, like `/handlers/property`): a crud-form model with a
`switcher` checkbox (`hasAddress`) and sibling fields (e.g. `street`, `city`).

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
- Justification: ~9 production files (3 shared lib: `base.directive.ts`, `NgxRenderingEngine.ts`,
  `NgxFormService.ts`; docs: crud-field README; app demo: model+handler, page, `AppRoutes.ts`,
  `en.json`, `pt.json`), 2 guarded one-way doors (engine dispatch branch, getFormData skip),
  contract-spec obligation after an engine change, full-suite gate (shared code) — fits one
  builder comfortably.

## Tokens

- Planner (this run): not available (harness exposes no token counts to this run).
- Fix-proposals subagent: 98312 tokens, 45 tool uses (harness-reported).

## Merge cleanliness with the in-flight TICKET-05+10 task

This task touches NO `crud-field.component.ts`/`.html` production lines (P1's design avoids them)
and NO `crud-form/**`. Their slices 4-5 will edit `crud-field.component.ts`/`.html` (options join)
and `src/lib/components/crud-form/README.md`; this task's docs go to
`src/lib/components/crud-field/README.md` — different files. Spec files: disjoint (engine
contract + NgxFormService + base directive here; crud-field component spec cases there, on
different claims).

## Absorbed ticket note

TICKET-14-12-2026-06 point 2 (handler toggling a field's visibility) is resolved by this task;
`TICKET-14-12-2026-06` stays open until this one lands (orchestrator closes it at close).
