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

---

# Planner report — round 2 (owner decision: parity with master)

**Base commit:** `f8f6e8b5` (branch `task/c31ee946`, worktree `.agents/worktrees/c31ee946`).

## Decision (round 2, owner)

Owner decision 2026-12-14, superseding the round-1 decision's scope: TICKET-15's first delivery
(commits `6d7e86f8`, `c854d8d0`, `6dd43e2a`) is approved as a base but MUST NOT lose any
functionality compared with `master` (`c7b5fc90`, 1.7.0). Round 2 ports ALL master crud-field
`getOptions` behaviours onto this branch's resolver architecture, keeping this branch's
additions (reactive re-resolution on a NEW function reference, static fallback while
pending/rejected, stale-result guard, crud-form `fieldOptions` registry — name KEPT as
`fieldOptions`, it still wins over declared options).

Full master↔branch mapping in `evidence/PARITY.md` (8 parity rows, 4 owner-approved
divergences, demo conversion). Binding points:

- Port: declared arrays through the same pipeline; sync-or-async resolver called once per new
  reference; function returning a MODEL CLASS → `getModelAndRepository(name)` +
  `repository.select().orderBy(updatedAt|createdAt|pk, OrderDirection.DSC).execute()`;
  new `optionsMapper` input (function or key map via `dataMapper`, default `{value: pk,
  text: pk}` for the repository source when `{}`); interface auto-switch ALREADY covered by the
  select child (`select.component.ts:323-324`, pinned `select.component.spec.ts:826-847`) —
  do NOT duplicate; option-text translation (label→`options` locale key with the
  `'options'`-in-text guard, `stripHTML`, flag normalization) in crud-field's resolution
  (children already translate raw text via `instant` — no visible double translation);
  SELECT-only leading empty option when `!required || (options.length > 1 && startEmpty)` plus
  empty+`!required` → `value = ''`; string options hide the `.dcf-grid-col` container.
- Deliberate divergence (state it in the README): the repository lookup resolves WITHOUT the
  component instance — master passed `this` to `getModelAndRepository(...)` and overwrote the
  field's `repository/model/pk/modelName/pkType`; round 2 never writes those members.
- `CrudFormFieldOptions` (`src/lib/shared/interfaces.ts:908`) widened to admit sync resolvers
  and model-class resolvers; new `optionsMapper` input on crud-field.
- Demo: `EmployeeModel.occupation` becomes the repository-sourced select
  `options: () => CategoryModel` + `optionsMapper: (category) => ({ text: category.name,
  value: String(category.id) })` — `CategoryModel` is RAM-seeded (`src/app/ram/seed.ts:44`),
  so no seed data is added; `EMPLOYEE_OCCUPATIONS` removed.
- Round-1 flagged decisions that remain binding: registry entry > declared options; resolver
  signature stays context-free (the model-class path needs no context argument).

## Throughput (round 2)

- Blocking first steps: Slice 1 red specs per parity-row gap before any implementation; demo
  conversion after the implementation slices.
- Independent workstreams: none — one implementer, three sequential slices.
- Shared mutable state: `crud-field.component.*` + README still SHARED with the parallel
  TICKET-13 (pin) implementer → sequence, never parallel; BUG-05 engine files read-only, never
  staged; `src/assets/core.css` and `graphify-out/**` are foreign dirty files in this worktree —
  never staged/committed by this task.
- Smallest safe decomposition: one implementer, 3 slices (red parity specs → implementation +
  docs → demo + visual), same shape as round 1.

## Live scenario (round 2)

`/demos/overrides` create form, Occupation select now resolves through the seeded
`CategoryModel` repository (DSC order, options mapped to `{text: name, value: String(id)}`):
after repository resolution the dropdown lists the seeded categories' names; selecting one
updates the form control; submit still validates. Worktree-state proof: Storybook on port 6016
(never port 8110 — the main checkout's server cannot serve this worktree). Pass predicate:
parity specs green (scoped gate), `npm run test:app` green (real RAM resolution), dropdown
screenshot pair light + dark delivered.

## Baseline gates (round 2)

Measured 2026-12-14 at HEAD `f8f6e8b5` (working tree dirty only with foreign files
`graphify-out/**`, `src/assets/core.css`):

- Scoped gate (`crud-field` + `crud-form` + `form-selector-field` specs) → EXIT 0, **3 files,
  133/133 passed**, vitest 3.27s. Log: `evidence/baseline-scoped-tests-r2.log`.
- `npm run lint` → EXIT 0, "All files pass linting."

The implementer never re-measures this baseline; the reviewer re-runs the scoped gate at the
head. No engine change in this task (engine files forbidden), so the `src/lib/engine/contract/`
rerun rule does not apply.

## Complexity (round 2)

- Score: 4
- Justification: ~5 production files (`crud-field.component.ts`, `interfaces.ts` type widening +
  JSDoc, crud-field `README.md`, demo `EmployeeModel.ts`; template untouched); additive public
  widening, 0 one-way doors; one shared component consumed by every crud form/selector → full
  suite once at the final head; 8 parity rows pinned by red-first specs; async translation
  pipeline folded into an existing effect (double-translation and stale-settlement risks);
  no engine change; fits one implementer.

## File list (round 2, overlap check)

- `src/lib/components/crud-field/crud-field.component.ts` — SHARED with TICKET-13 → sequence.
- `src/lib/components/crud-field/crud-field.component.spec.ts` — SHARED with TICKET-13 → sequence.
- `src/lib/components/crud-field/README.md` — SHARED with TICKET-13 → sequence.
- `src/lib/shared/interfaces.ts` — type widening + JSDoc on `CrudFormFieldOptions`; no other
  parallel task touches it.
- `src/app/models/EmployeeModel.ts` — no overlap with the listed parallel tasks.
- `workdocs/ai/tasks/TICKET-14-12-2026-15-.../REPORT.md` — round-2 reports only.
- Engine files, `src/assets/core.css` and `graphify-out/**` in the working tree are foreign —
  read-only for this task, never staged or committed.

## Tokens

- planner r2: not available

STATUS: DONE

---

# Implementer report — round 2 (options parity with master)

**Base commit:** `f8f6e8b5` (branch `task/c31ee946`, worktree `.agents/worktrees/c31ee946`).
**Head:** `ae5994a6` (code slices) plus this report commit. TICKET-13's fix-round commits
(`046bf833`, `d548e789`, `1ad0bdde`, `9fb2efa8`) interleaved between this task's commits; each
side staged only its own paths. task-observer: not run — the dispatch forbids it for delegates;
observations are recorded here.

## What changed and why

Master's `getOptions` pipeline (region ~832-920 at `master`) folded into the round-1 resolver
architecture (one resolution path in `loadOptions`, no duplicated stale/reject/reference rules).
Every source — declared arrays, sync/async resolvers, model-class resolvers — passes the same
pipeline; the branch additions (new-reference re-resolution, static fallback while
pending/rejected, stale-result guard, crud-form `fieldOptions` registry precedence) are kept.

### Data shape

- `CrudFormFieldOptions` (`src/lib/shared/interfaces.ts`) widened:
  `InputOption[] | (() => InputOption[] | Promise<InputOption[]> | (new (...args: never[]) => Model))`.
- New `optionsMapper` input on crud-field: `KeyValue | ((option: KeyValue) => InputOption)`,
  default `{}` (the repository-source `{value: pk, text: pk}` default).
- `effectiveOptions`: pipelined result wins once settled; raw declared array (or declared static
  array) visible while pending/rejected; string source forwards `[]`.

## Reference Map (frontend gate, all opened this run)

- Target: `crud-field.component.ts` round-1 resolution (`:104-171` inputs/computed, `:348-371`
  seed/loadOptions) — edited in place, no new path.
- ANALOG: master `getOptions` via `git show master:src/lib/components/crud-field/crud-field.component.ts`
  (~832-920): function dispatch, model-class repository query, `optionsMapper`, string-hide,
  translation with label→`options` key, SELECT empty option — mirrored in pipeline order.
- Kit primitives reused: `getModelAndRepository` (`src/lib/engine/helpers.ts:107`),
  `dataMapper` (`src/lib/shared/helpers.ts:523`), `stripHTML` (`:731`),
  `getLocaleContextByKey` (`src/lib/i18n/Loader.ts:63`), async `translate`
  (`src/lib/directives/base/base.directive.ts:759`), `KeyValue` (`src/lib/shared/types.ts:323`);
  import precedent engine-helper-into-component `src/lib/components/searchbar/searchbar.component.ts:57`.
- Inputs consumed: `required` (`form-field.directive.ts:301`), `startEmpty` (`:438`),
  `translatable` (`base.directive.ts:112`), `label` (`:305`).
- Row 5 analog: interface switch already in the select child
  (`select.component.ts` `resolvedInterface`), pinned by `select.component.spec.ts:826-847` —
  cited, not duplicated.
- Styles/tokens: none touched (logic-only; template and stories forbidden).
- Rules applied: repo `AGENTS.md`, `instructions.md` (main checkout, read-only reference),
  `decisions.md`, local skills `decaf-angular-component`, `decaf-angular-testing`,
  `decaf-angular-styling`; global skills `angular`, `typescript`, `vitest`.
- Gaps: none — the analog covers every parity row.

## Parity checklist (row → proving spec → result)

| # | Master behaviour | Proving spec (in `options parity (master getOptions)`) | Result |
| - | ---------------- | ------------------------------------------------------ | ------ |
| 1 | Declared arrays through the SAME pipeline; raw visible while it runs | `passes a declared array through the pipeline and keeps the raw rows visible while it runs` (key-map mapper proof; raw rows asserted pre-settle, mapped `['', 'Alpha', 'Beta']` + values `['', 1, 2]` after) | red → green |
| 2 | Sync-or-async resolver called once per NEW reference | `resolves a SYNC resolver returning the array directly` (+ round-1 `invokes the declared resolver once...` stays green with parity expectations) | red → green |
| 3 | Model-class result → repository query DSC, default `{value: pk, text: pk}` | `resolves a model-class result through its repository with the default {value: pk, text: pk} mapper, DSC order` (`() => ParityOptionsModel` inline arrow; RAM-registered test `@model`, pk-order fallback branch; texts `['', '2', '1']`, values `['', 2, 1]`) | red → green |
| 4 | `optionsMapper` function / key map / repo default | `applies a function optionsMapper to each resolved row` + row 1's key map + row 3's repo default | red → green |
| 5 | Interface auto-switch | NONE — already in the select child; pinned by `select.component.spec.ts:826-847` (cited) | not duplicated |
| 6 | Translation (label→`options` key, `'options'` guard, stripHTML, flags) | `derives the translation key from the label options context and keeps options-keyed texts as-is` + `normalizes the disabled/checked/hidden flags on partially filled options` | red → green |
| 7 | SELECT empty option + empty→`value = ''` | `prepends the leading empty option on a non-required select`; `clears the value to an empty string when a non-required select resolves no options`; `it.each` skip branches (required+`startEmpty` false w/ two options; required+default `startEmpty` w/ one option) | red → green (skip branches green at base — see flagged 6) |
| 8 | String options hide `.dcf-grid-col`; non-string re-shows | `hides the dcf-grid-col container for string options and re-shows it for an array source` (real `.dcf-grid-col` wrapper around the host) | red → green |

Contract kept (round 1): ONE source `registryEntry() ?? options()`; re-invocation only on a NEW
function reference; stale settlement dropped; rejected resolver keeps the fallback and never
throws; removed registry entry falls back; `effectiveOptions` never exposes a function; works
with no crud-form/session; registry specs unchanged apart from parity expectations.

## Changed files

- `src/lib/components/crud-field/crud-field.component.ts` (pipeline folded into `loadOptions`; new `optionsMapper` input, `resolveSourceRows`, `applyOptionsPipeline`, `toggleOptionsContainerHidden`, host `elementRef`; `effectiveOptions` updated)
- `src/lib/components/crud-field/crud-field.component.spec.ts` (new parity describe, 11 specs + fixtures; existing select expectations updated for parity)
- `src/lib/components/crud-field/README.md` (consumer API `[optionsMapper]`, pipeline contract, gotcha 6, Divergences from master section)
- `src/lib/shared/interfaces.ts` (`CrudFormFieldOptions` widening + JSDoc only)
- `src/app/models/EmployeeModel.ts` (occupation → `options: () => CategoryModel` + `optionsMapper`; `EMPLOYEE_OCCUPATIONS` removed)
- this `REPORT.md`

## Commits

- `bc389b48` DECAF-26 test(crud-field): reproduce options parity gaps with master (red; Status: in progress)
- `68fe1576` DECAF-26 fix(crud-field): port master getOptions parity (mapper, translation, model-class source) (Status: in progress)
- `ae5994a6` DECAF-26 chore(demo): declare EmployeeModel occupation repository-sourced options (Status: in progress)

Note: the lefthook graphify hook staged `graphify-out/GRAPH_REPORT.md` + `graphify-out/graph.json`
into `bc389b48` and `68fe1576` (expected churn per brief). The pin/modal files dirty in the
working tree belong to TICKET-13 and were never staged here; `src/assets/core.css` and
`graphify-out/**` foreign dirt untouched.

## Gate results (verbatim summaries + duration)

1. Red, after Slice 1 (scoped `npm run test:fast -- --include='src/lib/components/crud-field/**/*.spec.ts' --include='src/lib/components/crud-form/**/*.spec.ts' --include='src/lib/directives/form-selector-field/**/*.spec.ts'`):
   EXIT 1. First attempts (6 + 27 watcher tries over ~50 min) were blocked by the PARALLEL
   TICKET-13 implementer's mid-edit `src/lib/components/form-elements/pin/pin.component.spec.ts`
   (compile errors `TS2304: Cannot find name 'injector'` x2, `TS1128` x2 — the whole spec
   project compiles before the `--include` filter applies). Once that file compiled (try 27):
   - ` Test Files  1 failed | 2 passed (3)`
   - `      Tests  19 failed | 125 passed (144)`
   - Failures: the 9 new parity specs + the 10 updated round-1/registry exact-array specs
     (missing leading empty option; sync/model-class resolvers crashing
     `void source().then`; no `dcf-hidden` toggle; untranslated plain texts). Baseline 133 specs
     still in the file: the 2 skip-branch it.each cases pass at base by nature (flagged 6).
2. Green, after Slice 2 (same command): EXIT 0, duration 27s wall / 4.6s vitest.
   - ` Test Files  3 passed (3)`
   - `      Tests  144 passed (144)`
3. `npm run test:app`, after Slice 3: EXIT 0, duration 42s (vitest 18.3s).
   - ` Test Files  57 passed (57)`
   - `      Tests  355 passed (355)`
   - Real repository path: RAM-seeded `CategoryModel` resolved through the converted
     Occupation select (DSC order, function `optionsMapper`).
4. `npm run lint`, final head: EXIT 0 — `All files pass linting.` (via `rtk proxy npm run lint`;
   duration ~90s). Two earlier bare `npm run lint` attempts reported ONE fatal finding on
   `.storybook/main.ts` ("not found by the project service") — a wrapper artifact, see flagged 9:
   `eslint.config.mjs`, `.storybook/` and `package.json` are byte-identical between the
   planner's EXIT-0 baseline `f8f6e8b5` and this head (`git diff f8f6e8b5 HEAD` on those paths is
   empty), and the real `ng lint for-angular` (which never lints `.storybook/`) passes.
5. Final full `npm run test:fast` (no `--include`), after the wait loop
   `while pgrep -f '[f]or-angular.*([v]itest|ng test|[v]ite-runner)' >/dev/null; do sleep 20; done`
   (one cycle, no foreign run in flight): EXIT 0, total wall 2m29s (vitest 123.4s).
   - ` Test Files  479 passed (479)`
   - `      Tests  7578 passed | 1 skipped | 1 todo (7580)`

## Visual verification

BEFORE (main-checkout dev server port 8110, reused — serves the round-1 state of
`/demos/overrides`):
- `workdocs/ai/reports/TICKET-14-12-2026-15-shots/BEFORE-overrides-occupation-light.png`
- `workdocs/ai/reports/TICKET-14-12-2026-15-shots/BEFORE-overrides-occupation-dark.png`
  (dark verified dark; round-1 resolver dropdown with the five static occupations)

AFTER (worktree Storybook `npm run storybook -- --port 6016`, stopped by PID afterwards;
story `Components/Crud Field – Types`, `gallerySelect` dropdown open, viewport 1600x1000):
- `workdocs/ai/reports/TICKET-14-12-2026-15-shots/AFTER-storybook-crudfield-select-light.png`
- `workdocs/ai/reports/TICKET-14-12-2026-15-shots/AFTER-storybook-crudfield-select-dark.png`
  (dark verified dark; the leading empty option row is visible above the three option rows —
  the pipeline's SELECT step)

NEVER committed (`.gitignore` covers `workdocs/ai/reports/**/*.png`). The story renders raw
locale keys (`priority.option.1`) exactly as before this change (no label on story fields →
translation passthrough), so the only visual delta is the leading empty option row. Owner
eyeball after merge (main checkout only): `/demos/overrides` create form, Occupation select
lists the RAM-seeded category names mapped to `{text: name, value: String(id)}`, DSC order,
light and dark; selecting one updates the control; submit still validates.

Quality checklist (frontend): decoration — none added (logic-only change), verified;
states — pending/rejected fallbacks and the empty-option/value-clear states pinned by specs,
verified; accessibility — selector markup untouched (children unchanged), not checked in
browser beyond the shots; labels never wrap — n/a; localization — no new user-facing string
(the demo field keeps `employee.occupation.label`), verified.

## Deviations and flagged decisions

1. DECISION FLAGGED FOR REVIEW: the SELECT empty-option step applies to the whole `isSelect()`
   dispatch — including `multiple: true` (multi-select child) — mirroring master's
   `type !== SELECT` check (master's multi-select was ion-select with the same type). The
   multi-select child's array semantics make the empty row selectable ('' joins the selection
   array); pinned by the updated `it.each` spec (empty texts filtered there to keep one
   assertion for radio/checkbox/multi-select).
2. DECISION FLAGGED FOR REVIEW: translation guard is
   `typeof option.text === 'string' && option.text.includes('options')`. With the repository
   default mapper, `text` is the pk VALUE (may be a number, e.g. `ParityOptionsModel.id`);
   master's `option.text?.includes(...)` would throw on numbers — the branch stringifies and
   never throws (text rendered as `String(pk)`).
3. Derived translation keys are LOWERCASED — `getLocaleContextByKey` → `cleanSpaces(..., true)`
   (master called the same helper): `employee.occupation.label` + `Software Engineer` →
   `employee.occupation.options.software.engineer`. Pinned by the translation spec.
4. A resolver result that is a model class with NO registered repository (or a non-array,
   non-class result) keeps the fallback and never throws (master silently failed to resolve or
   crashed downstream). Falls under the round-1 rejection contract.
5. The empty+`!required` → `value = ''` clear runs on EVERY resolution change (master ran the
   pipeline once at `ngOnInit`), so a registry swap to `[]` on a non-required select clears the
   current value. Parity-faithful reading; flagged for the reviewer.
6. Row 7's skip-branch specs are green at base by nature (they pin the NEGATIVE branch of the
   new logic; nothing to reproduce). The row's GAP is red-proven by the prepend and
   clear-value specs.
7. Three existing specs (`keeps the static options when the registry has no entry`, `falls back
   to the static options when no session publishes a registry`, `keeps a declared static array
   working unchanged`) moved from `await fixture.whenStable()` to `vi.waitFor(...)` — the
   pipeline is now async and `whenStable` does not await untracked translation promises.
8. `effectiveOptions` prefers the settled pipeline result over the raw array source (raw stays
   visible only while the pipeline runs) — the round-1 direct-return contract updated for row 1.
9. Gate 4: bare `npm run lint` runs through the rtk lint wrapper reported a fatal
   `.storybook/main.ts` project-service finding; `rtk proxy npm run lint` (the real
   `ng lint for-angular`) passes with EXIT 0, and the lint inputs are unchanged since the
   planner's EXIT-0 baseline. Wrapper artifact, not a regression; nothing in this task's scope
   could or did touch it.
10. Planner round-2 decisions implemented as binding: registry entry > declared options kept;
    resolver signature stays context-free; `fieldOptions` registry name kept.

## Documented symbols

- `DcfCrudFieldComponent.options` (JSDoc rewritten: sync/async/model-class contract)
- `DcfCrudFieldComponent.optionsMapper` (new, JSDoc)
- `DcfCrudFieldComponent.elementRef` (new, JSDoc)
- `DcfCrudFieldComponent.effectiveOptions` (JSDoc rewritten)
- `DcfCrudFieldComponent.loadOptions` (JSDoc rewritten: pipeline order, string source)
- `DcfCrudFieldComponent.resolveSourceRows` (new, JSDoc)
- `DcfCrudFieldComponent.applyOptionsPipeline` (new, JSDoc)
- `DcfCrudFieldComponent.toggleOptionsContainerHidden` (new, JSDoc)
- `CrudFormFieldOptions` (widened union, JSDoc rewritten in `src/lib/shared/interfaces.ts`)
- `ParityOptionsModel` (spec fixture, JSDoc)
- `EMPLOYEE_OCCUPATIONS` (removed; no JSDoc existed)

## Tokens

- implementer (round 2): not available

STATUS: DONE
