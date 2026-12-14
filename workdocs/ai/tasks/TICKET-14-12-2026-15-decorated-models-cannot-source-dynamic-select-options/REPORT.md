# TICKET-14-12-2026-15 (decorated models cannot source dynamic select options) — planner report

**Base commit:** `fd63c0b4` (branch `task/c31ee946`, worktree
`.agents/worktrees/c31ee946`)

Artifact: `workdocs/ai/artifacts/TICKET-14-12-2026-15-decorated-models-cannot-source-dynamic-select-options.md`
(open ticket is the source; nothing duplicated, no new artifact written).
Evidence: `evidence/INVESTIGATION.md` (trace, confirmed gap, upstream check),
`evidence/PROPOSALS.md` (three fix-proposal lenses).

## Playbook: feature

Ticket route. Feature, no data migration, no breaking public contract (widening an input type
is additive), ~4 production files (below the >10 spec threshold).

## Classification

Feature → ticket route (`workdocs/ai/tasks/TICKET-14-12-2026-15-.../`), playbook `feature.md`.
Not already resolved: at base HEAD `options` is typed `InputOption[] | undefined`
(`src/lib/components/crud-field/crud-field.component.ts:104`) and `effectiveOptions` forwards
`options()` verbatim (`:147-149`); a function-valued `options` prop results in the function
itself being handed to the selector child's `[options]` input (`crud-field.component.html:75`
/`:95`), and engine-rendered crud-fields outside a crud-form have no registry channel.

## Trace

- Model declaration `@uielement('ngx-decaf-crud-field', { type: 'select', options: [...] })`
  (`src/app/models/EmployeeModel.ts:27-37`, `src/app/models/CategoryModel.ts:77-88`,
  `src/app/forms/FormElementsWrappedForm.ts:120-128`). `@uielement` copies props verbatim into
  metadata (`@decaf-ts/ui-decorators` `src/ui/decorators.ts:221-243`).
- `NgxRenderingEngine.getDecorators` → `toFieldDefinition`
  (`src/lib/engine/NgxRenderingEngine.ts:1140-1143`, override `:1158-1175`). Function-valued
  decoration props already survive this path: `valueParserFn` is read as a function from list
  decoration props (`:559-568`).
- Definition props → component inputs: `NgxRenderingEngine.hydrate`
  (`src/lib/engine/NgxRenderingEngine.ts:1369-1416`) passes a function value unchanged to
  `ComponentRef.setInput` (`:1377-1380`): `spread` recurses only into plain objects, so a
  function falls into the `inputNames.has(key)` branch.
- Field side: `options` input (`crud-field.component.ts:104`), `fieldOptionsRegistry` input
  (`:113-115`), `registryEntry` joined by `name()` (`:124-132`), `registryOptions` (`:140`),
  `effectiveOptions = registryOptions() ?? options()` (`:147-149`); registry loader effect
  (`:98`, `:280-298`) handles arrays and `() => Promise<InputOption[]>` resolvers with stale
  guard (`:293`) and rejection fallback (`:297`). Template forwards `effectiveOptions() || []`
  to radio (`crud-field.component.html:54`), multi-select (`:75`), select (`:95`), checkbox
  (`:162`).
- TICKET-14-12-2026-05 registry (reused, unchanged): `crud-form.component.ts:421` `fieldOptions`
  model, published to session globals `:427-434` and definition props `:528`, `:537`;
  `CrudFormFieldOptions = InputOption[] | (() => Promise<InputOption[]>)`
  (`src/lib/shared/interfaces.ts:905`).
- Upstream: `@decaf-ts/ui-decorators` and `@decaf-ts/for-angular` in `node_modules` carry no
  dynamic options contract — static props only. Not a gap here beyond the ticket's ask.

## Data shape

- `DcfCrudFieldComponent.options` becomes
  `input<CrudFormFieldOptions | undefined>(undefined)` — reusing the TICKET-05 type
  `InputOption[] | (() => Promise<InputOption[]>)` (no new type).
- One options source at the field boundary: `registryEntry() ?? options()`. A single
  resolution effect resolves the source to `InputOption[]`: array applies immediately;
  a function is invoked and re-invoked only when a NEW function reference arrives (same rule
  as the registry today); a stale async settlement is dropped; a rejected resolver keeps the
  fallback and never throws; a destroyed field ignores settlements.
- `effectiveOptions` exposes the resolved array (undefined while a resolver with no static
  fallback is pending); selector children keep receiving arrays only.
- Precedence when both channels exist: crud-form registry entry wins (runtime handler
  override), model-declared options apply when the registry has no entry for the field name;
  removing the registry entry falls back to the declared options.

## Throughput

- Blocking first steps: crud-field resolution contract (Slice 2) before the demo model
  resolver (Slice 3); Slice 1 red spec first.
- Independent workstreams: none in parallel — one implementer, three sequential slices.
- Shared mutable state: `crud-field.component.ts` / `.spec.ts` / `README.md` are SHARED with
  the parallel TICKET-14-12-2026-13 implementer (pin) working in this same worktree → the two
  tasks must NOT run in parallel; sequence them. BUG-05 works in `ValidatorFactory*`,
  `NgxRenderingEngine.ts`, `src/lib/engine/uidecorators/**` — zero file overlap (this task
  never edits the engine); its working-tree changes belong to BUG-05 and must never be
  staged/committed here. TICKET-16 planner writes only its task folder — no overlap.
- Smallest safe decomposition: one implementer, 3 slices (red spec, implementation + docs,
  demo model + visual evidence).

## Decision

- **Chosen: P2 — at the boundary**, from `evidence/PROPOSALS.md` (right boundary, small
  blast radius, testable, smallest clean diff).
  - Widen `DcfCrudFieldComponent.options` to `CrudFormFieldOptions | undefined`; treat the
    crud-form registry entry and the field-declared `options` prop as ONE `CrudFormFieldOptions`
    source at the field input boundary (`registryEntry() ?? options()`), resolved by ONE
    effect/method extracted from today's `loadRegistryOptions`. No duplicated resolver logic,
    no new DI token, no session store, no engine change.
  - Contract: array immediate; resolver invoked on run and re-invoked only when a NEW function
    reference arrives; stale settlement dropped (`untracked` source comparison); rejection
    keeps fallback (static array if any, else undefined) and never throws; removed entry clears
    resolution and falls back to declared options; while a registry resolver is pending, the
    declared static array stays visible (preserve today's fallback spec); field outside a
    crud-form works with no session/registry because `hydrate` passes the function prop
    unchanged.
  - `CrudFormFieldOptions` JSDoc updated in `src/lib/shared/interfaces.ts` (no type change) to
    record that the same value shape is accepted directly by `ngx-decaf-crud-field`'s
    `options` input (decorated model `@uielement` prop or template binding).
  - `src/lib/components/crud-field/README.md` updated: consumer API shows
    `[options]` accepting array or resolver; behavior contract section adds model-declared
    options + precedence + resolver rules; gotcha entry extends the registry gotcha.
  - Live-scenario demo: `src/app/models/EmployeeModel.ts` `occupation` options becomes a
    resolver `() => Promise.resolve(EMPLOYEE_OCCUPATIONS)` returning the same five options,
    proving declaration on a decorated model on the real `/demos/overrides` route (unit specs
    prove the no-crud-form case with a direct crud-field render).
  - Tests in `crud-field.component.spec.ts`: declared resolver resolves outside any crud-form
    (no session, no registry); declared array unchanged; new function reference re-triggers;
    rejection keeps fallback and does not throw; registry entry overrides declared resolver and
    removing the entry falls back to the declared resolver; select and one other selector
    (e.g. radio/multi-select) receive resolved arrays (never the function).
- Rejected: **P1** (same user contract but duplicates resolver invocation across two effects
  and a 3-way fallback chain); **P3** (engine/session field-options store — larger blast
  radius, touches `NgxRenderingEngine.ts` shared with BUG-05, duplicates the channel model
  props already use through `hydrate`, one-way-door public session API risk, over-engineered
  for the reported gap).
- Proposals provenance: playbook asks ONE subagent for `evidence/PROPOSALS.md`; the `Agent`
  tool dispatch was denied by the permission classifier in this run ("Nemotron-3.5-Lightning-S4[1m]
  is temporarily unavailable (timed out)"), so per the playbook fallback the planner wrote
  the three proposals itself (stated in `evidence/PROPOSALS.md`).

### DECISION FLAGGED FOR REVIEW

- `DECISION FLAGGED FOR REVIEW: precedence registry entry over model-declared options (chosen)
  vs model-declared options over registry entry. Chosen because the crud-form registry is a
  runtime handler override written after render (TICKET-05 behavior) and must win when present;
  removing the entry restores the model declaration.`
- `DECISION FLAGGED FOR REVIEW: resolver signature stays () => Promise<InputOption[]> (reuse
  CrudFormFieldOptions, no context argument) (chosen) vs (ctx) => Promise<InputOption[]>
  carrying model/operation/formGroup for context-aware loads. Chosen to reuse the existing
  TICKET-05 type unchanged and keep model declarations self-contained; revisit only if a
  context-dependent resolver is asked for.`

## Live scenario (verification surface, for implementer + reviewer)

Demo app dev server on port 8110 is already running (planner verified HTTP 200; reuse it,
NEVER start another server or `ng serve`). Route `/demos/overrides` renders `EmployeeModel`
(`src/app/AppRoutes.ts:347-355`); in the create form its `occupation` field is a crud-field
select.

1. BEFORE the first edit (base tree): open `/demos/overrides` create form, open the
   Occupation select, screenshot light + dark under
   `workdocs/ai/reports/TICKET-14-12-2026-15-shots/` (never committed).
2. AFTER the demo model resolves `options` via a function on `@uielement`: same walk. The
   Occupation dropdown shows all five occupations after async resolution; selecting one
   updates the form control; submit still validates.
3. Unit spec surface (head): a directly rendered `<ngx-decaf-crud-field>` with
   `type: 'select'`, `options: () => Promise.resolve([...])`, and NO session /
   `fieldOptionsRegistry` resolves and renders those options; a registry entry for the field
   name overrides it; removing the entry falls back to the declared resolver; a new resolver
   reference re-invokes; a rejected resolver leaves the fallback and throws nothing.

Pass predicate: dropdown shows all 5 options on `/demos/overrides` create form in light and
dark (dark shot verifiably dark), and every listed contract spec is green.

## Baseline gates

Measured 2026-12-14 at HEAD `fd63c0b4` (working tree carries other tasks' uncommitted work):

- `npm run test:fast -- --include='src/lib/components/crud-field/**/*.spec.ts' --include='src/lib/components/crud-form/**/*.spec.ts' --include='src/lib/directives/form-selector-field/**/*.spec.ts'`
  → EXIT 0, **3 files, 125/125 passed** (crud-field 45, crud-form 70), vitest 3.23s, wall
  25.4s. Log: `evidence/baseline-scoped-tests.log`.
- `npm run lint` → not measured by the planner (about 6 min per the TICKET-05 record); the
  implementer runs it once at its final head.
- No dedicated typecheck script in `package.json`; type errors surface through the spec
  compile and the final full suite.
- Full suite: not a baseline; it is the implementer's FINAL gate (shared component).

The implementer never re-measures this baseline; the reviewer re-runs the scoped gate at the
head. No engine change in this task (engine files
are forbidden), so the `src/lib/engine/contract/` rerun rule does not apply.

## Complexity

- Score: 3
- Justification: ~4 production files (`crud-field.component.ts`, `interfaces.ts` JSDoc-only,
  demo `EmployeeModel.ts`; `crud-field.component.html` untouched), additive input widening,
  0 one-way doors, one shared component with consumers outside the task (`crud-form`,
  `form-elements` demo) → one full suite at the final head; contract pinned by specs; no
  engine change; fits one implementer cheaply.

## File list (overlap check for parallel tasks)

- `src/lib/components/crud-field/crud-field.component.ts` — SHARED with TICKET-13
  (pin implementer edits it) → sequence, never parallel.
- `src/lib/components/crud-field/crud-field.component.spec.ts` — SHARED with TICKET-13 →
  sequence.
- `src/lib/components/crud-field/README.md` — SHARED with TICKET-13 → sequence.
- `src/lib/components/crud-field/crud-field.component.html` — TICKET-15 does NOT edit
  (TICKET-13 edits it).
- `src/lib/shared/interfaces.ts` — JSDoc-only edit on `CrudFormFieldOptions`; no other task
  named touches this file in the parallel list (BUG-05: ValidatorFactory/NgxRenderingEngine/
  engine uidecorators; TICKET-13: pin/crud-field/modal/i18n).
- `src/app/models/EmployeeModel.ts` — no overlap with listed parallel tasks.
- `workdocs/ai/tasks/TICKET-14-12-2026-15-.../REPORT.md` — completion report only.
- Engine files modified in the working tree (`NgxRenderingEngine.ts`, etc.) belong to BUG-05:
  read-only for this task, never staged or committed.

## Tokens

- planner: not available

STATUS: DONE

---

# Implementer report — TICKET-14-12-2026-15 (model-declared dynamic select options)

**Base commit:** `418dbfb6` (branch `task/c31ee946`). **Head:** `6dd43e2a` (code slices) plus this report commit.

## What changed and why

- `DcfCrudFieldComponent.options` widened to `CrudFormFieldOptions | undefined` (no new type; reuses the TICKET-05 union).
- One options source: `optionsSource = registryEntry() ?? options()`. One resolution effect `loadOptions()` replaces `loadRegistryOptions()` (same stale guard, rejection fallback, destroyed guard). Resolver is invoked on each new source and re-invoked only for a NEW function reference.
- `effectiveOptions`: an array source is returned directly (no extra tick). A resolver source uses `resolvedOptions` when settled; while pending or rejected, the declared static array (if any) stays visible. Selectors never receive a function.
- Engine untouched. Template untouched. No DI token, no session channel, no new helper.
- Demo: `EmployeeModel.occupation` declares `options: () => Promise.resolve(EMPLOYEE_OCCUPATIONS)`, same five options.

### Data shape

- Declared on `@uielement` props: `options: CrudFormFieldOptions` (array or `() => Promise<InputOption[]>`).
- Precedence: crud-form registry entry (joined by `name()`) > declared `options`. Removing the entry re-resolves the declared options.

## Changed files

- `src/lib/components/crud-field/crud-field.component.ts` (edit)
- `src/lib/components/crud-field/crud-field.component.spec.ts` (edit, 7 new specs in `model-declared options contract`)
- `src/lib/components/crud-field/README.md` (edit: consumer API, precedence contract, gotcha 5)
- `src/lib/shared/interfaces.ts` (JSDoc on `CrudFormFieldOptions` only, no type change)
- `src/app/models/EmployeeModel.ts` (edit: resolver for `occupation`)
- this `REPORT.md`

## Commits

- `6d7e86f8` DECAF-26 test(crud-field): reproduce model-declared dynamic options gap (red; Status: in progress)
- `c854d8d0` DECAF-26 fix(crud-field): resolve model-declared dynamic select options (Status: in progress)
- `6dd43e2a` DECAF-26 chore(demo): declare EmployeeModel occupation options resolver (Status: in progress)

Note: the lefthook graphify hook staged `graphify-out/GRAPH_REPORT.md` and `graphify-out/graph.json` into commits `6d7e86f8` and `c854d8d0`/`6dd43e2a`. Expected churn per brief, not a source change; flagged for the reviewer to know these two files ride along.

## Gate results (verbatim summaries)

1. Red, after Slice 1 (`npm run test:fast -- --include='src/lib/components/crud-field/**/*.spec.ts' --include='src/lib/components/crud-form/**/*.spec.ts' --include='src/lib/directives/form-selector-field/**/*.spec.ts'`), duration 31s, EXIT 1 (expected):
   - ` Test Files  1 failed | 2 passed (3)`
   - `      Tests  7 failed | 126 passed (133)`
   - Failures: the 7 new specs. Messages: `TypeError: (this.options(...) ?? []).find is not a function` (x5), `AssertionError: expected false to be true` (x1, Array.isArray on the forwarded function), `Error: handler failed` (rejected-resolver spec, from the un-resolved function path). The existing 125 specs, including the static-array spec, pass.
2. Green, after Slice 2 (same command), duration 29s, EXIT 0:
   - ` Test Files  3 passed (3)`
   - `      Tests  133 passed (133)`
3. `npm run test:app`, after Slice 3, duration 40s, EXIT 0:
   - ` Test Files  57 passed (57)`
   - `      Tests  355 passed (355)`
4. `npm run lint`, final head, duration 12s, EXIT 0:
   - `All files pass linting.`
5. Final `npm run test:fast` (full, no `--include`), after the foreign-run wait loop, duration 141s, EXIT 0:
   - ` Test Files  479 passed (479)`
   - `      Tests  7561 passed | 1 skipped | 1 todo (7563)`

## Visual verification

**not visually verified.** Reason: the only running dev server (port 8110) serves the MAIN checkout, not this worktree, so the AFTER state (dropdown resolved from the model resolver) cannot be shown without starting another server, which the brief forbids. No BEFORE/AFTER screenshots were written; nothing under `workdocs/ai/reports/TICKET-14-12-2026-15-shots/`. Owner check list:
- `/demos/overrides` create form, Occupation select: all five options appear after async resolution, light and dark.
- Selecting one updates the control; submit still validates (required).

Quality checklist (frontend): decoration not applicable (no visual change), states: pending falls back to the static array or empty, rejected keeps fallback, accessibility: unchanged selector markup (not checked in browser).

## Deviations and flagged decisions

- DECISION FLAGGED FOR REVIEW: effectiveOptions returns an array source directly (synchronously, no effect tick) vs routing arrays through `resolvedOptions` like resolvers — chosen direct, because the existing static-array path rendered immediately and the planner's no-regression contract depends on it.
- DECISION FLAGGED FOR REVIEW: `resolvedOptions` is cleared on every source change (new resolver shows static fallback while pending) vs keeping the previous resolution until the new one settles — chosen clearing, so a removed/replaced source never shows stale options; matches "removed entry clears resolution" in the decision.
- Planner's two DECISION FLAGGED items implemented as decided: registry entry > declared options; resolver signature `() => Promise<InputOption[]>` (no context argument).
- Decision: the 7th/8th `it.each` spec uses the checkbox selector with a plain function option (the checkbox forwards `effectiveOptions`); passes green.

## Documented symbols

- `DcfCrudFieldComponent.options` (input JSDoc rewritten: declared resolver contract)
- `DcfCrudFieldComponent.optionsSource` (new, JSDoc)
- `DcfCrudFieldComponent.resolvedOptions` (new, JSDoc)
- `DcfCrudFieldComponent.effectiveOptions` (JSDoc rewritten)
- `DcfCrudFieldComponent.loadOptions` (renamed from `loadRegistryOptions`, JSDoc rewritten)
- `DcfCrudFieldComponent.registryEntry` (unchanged, JSDoc still accurate)
- `CrudFormFieldOptions` (JSDoc in `src/lib/shared/interfaces.ts`)
- `EMPLOYEE_OCCUPATIONS` (module const, not exported, no JSDoc added: file-local, like neighbouring constants)

## Tokens

- implementer: not available

STATUS: DONE
