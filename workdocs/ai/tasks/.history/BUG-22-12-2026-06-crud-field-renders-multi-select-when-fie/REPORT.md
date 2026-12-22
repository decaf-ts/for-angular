# REPORT — BUG-22-12-2026-06 crud-field renders a multi-select when the field is an array item

**Base commit:** 55d0d4a7344dc63246f229702498ab40e807f8bb

**Route:** bug (`workdocs/ai/artifacts/BUG-22-12-2026-06-crud-field-renders-multi-select-when-fie.md`, new artifact written by the planner). Classification order: no existing spec; no data migration and no public-contract break; it is a defect fix (something is broken) whose fix shape touches the shared `DcfFormFieldDirective` and docs beyond the 4-file `small-fix` ceiling, with more than one valid shape judged below; it is a `BUG-*.md` task with the `bug-fix` playbook. The artifact stays in `workdocs/ai/artifacts/`; planner evidence lives here.

## Playbook: bug-fix

`~/.claude/skills/skt-teams/references/playbooks/bug-fix.md` (defect reproduced on a failing unit spec, root cause confirmed, fix proposals written by the planner's one proposals subagent and judged here).

Evidence: `evidence/REPRO.md`, `evidence/before-repro.log`, `evidence/repro-spec.reference.txt`, `evidence/PROPOSALS.md`.

## Hypotheses

- **H1 — `DcfFieldsetComponent.activatePage()` overwrites each child's declared `multiple` with the fieldset's array-item flag. Confirmed.** `src/lib/components/fieldset/fieldset.component.ts:1110-1126` spreads `...((child as KeyValue)['props'] || {})` and then `multiple: this.multiple()` at line 1124. Reproduced in `evidence/REPRO.md`: an array fieldset (`multiple: true, required: true`) renders a child select declared `multiple: false` as `ngx-decaf-multi-select` and a child file field (default single) as `ngx-decaf-file-upload` (`REPRO_FIELDS ["market=ngx-decaf-multi-select","tags=ngx-decaf-multi-select","doc=ngx-decaf-file-upload","docs=ngx-decaf-file-upload"]`), while a probe of `NgxRenderingEngine.getDecorators` before rendering gave the fieldset `multiple: true` and `market` `multiple: false`.
- **H2 — `@uichild` / ui-decorators `Rendering.js` injects `multiple: true` into grandchild field definitions. Dropped.** The engine probe (`getDecorators` on an array fieldset fixture) shows child field definitions keep their declared `multiple` (`market: false`, `tags: true`, absent for `doc`); ui-decorators line 346 sets `multiple: true` only on the array child definition (the fieldset), and `Rendering.js:446` builds grandchild props from their own `@uielement` props + parent `globalProps`, which carry no `multiple`. The `true` arrives at render time from the fieldset template/activation layer, not from the engine definition.
- **H3 — `DcfCrudFieldComponent` treats `multiple` as the wrong concept. Dropped as root cause (confirmed as the consumer side of the collision).** `crud-field.component.html:98` dispatches `ngx-decaf-multi-select` and `:140` dispatches `ngx-decaf-file-upload` from `multiple()`, which is the documented contract of the component (`crud-field/README.md`, `multiple` input: "select -> multi-select, file -> file-upload"). `DcfFormFieldDirective.multiple` (`form-field.directive.ts:372`) is simultaneously used as the FormArray array-item marker (`:129`, `:514`, `:560`). The fieldset overwriting `multiple` is the wrong behaviour; the crud-field template reads the declared intent.

Regression history: master's fieldset propagates `multiple` the same way (`/home/demerson/development/_outros/for-angular/src/lib/components/fieldset/fieldset.component.ts:786-795`), but master's crud-field select branch (`crud-field.component.html:239-313`) does not branch on `multiple`; the local crud-field introduced the multi-select/file-upload dispatch on `multiple()`.

## Decision

**P2 — at the boundary (dedicated `arrayItem` marker, child-declared `multiple` untouched)** — chosen from `evidence/PROPOSALS.md`.

- **Boundary:** `src/lib/directives/form-field/form-field.directive.ts` gets a dedicated array-item context input, e.g. `readonly arrayItem = input<boolean | undefined>(undefined)` with the effective marker `arrayItem() ?? multiple()` (so direct callers passing `multiple: true` on the base field directive keep their existing FormArray active-group behaviour). The three array-item paths use that effective marker: `resolvedFormGroup` (`:128-133`), the constructor effect (`:512-519`), and `activeFormGroup` (`:557-567`). `multiple` stays the field's own value-multiplicity input (multi-select/multi-upload) and legacy marker fallback.
- **Fieldset side:** `DcfFieldsetComponent.activatePage()` (`fieldset.component.ts:1110-1126`) stops writing `multiple: this.multiple()` into child props and passes the parent collection context as `arrayItem: this.multiple()` instead. Child definitions keep their declared `multiple` untouched in both directions (array fieldset `multiple: true` with a declared `multiple: false` child; single-mode fieldset `multiple: false` with a declared `multiple: true` child).
- **Crud-field side:** `crud-field.component.html` lines 98 and 140 stay unchanged and read the declared `multiple()`: single select/file by default, multi-select/file-upload only with explicit `multiple: true`. This fixes both the select and the file branch with the same mechanism.
- **Tests:** new integration spec `src/lib/components/crud-field/crud-field-multiple-fieldset.spec.ts` with local `@model()` fixtures (no app models): array fieldset (`multiple: true, required: true`) containing `market` select `multiple: false`, `tags` select `multiple: true`, `doc` file (no `multiple`), `docs` file `multiple: true`; assert `market=ngx-decaf-select`, `tags=ngx-decaf-multi-select`, `doc=ngx-decaf-file-input`, `docs=ngx-decaf-file-upload`, plus the converse single-mode fieldset (`multiple: false`) with a child select `multiple: true` rendering `ngx-decaf-multi-select`. Update `fieldset.component.spec.ts` C4 (`:400`) to assert the child's declared props are not clobbered and `arrayItem` carries the fieldset mode (`false` for the single-mode case; add/confirm the multiple-mode child props expectation). Keep `src/lib/engine/contract/multiple-fieldset-nesting-contract.spec.ts` and `form-field.directive.spec.ts` green (active-group resolution must still work through `arrayItem` and through legacy direct `multiple: true`).
- **Docs:** update `DcfFormFieldDirective` JSDoc for `arrayItem` and the reworded `multiple`; the fieldset `activatePage`/module header comment naming its activation bindings; `src/lib/components/fieldset/README.md` behavior contract (activation bindings include `arrayItem`; declared child `multiple` preserved); `src/lib/components/crud-field/README.md` gotcha 2 (`multiple` is value multiplicity; the fieldset array-item marker travels as `arrayItem`).
- **Rejected P1 (minimal/local: child `multiple` wins over fieldset `multiple` in the spread):** still injects the fieldset's `multiple: true` into children that omit `multiple` (e.g. a default single file field becomes `ngx-decaf-file-upload`), and leaves the overloaded marker contract in place.
- **Rejected P3 (structural typed render-session/DI context and engine definition schema change):** removes the class but touches the engine definition boundary, every form field component and the whole contract suite; disproportionate risk for one boolean collision.
- No `DECISION FLAGGED FOR REVIEW` raised: P2 is additive (new optional input with legacy fallback) and fixes both directions without breaking the existing `multiple: true` callers.

## Files to change

- src/lib/components/fieldset/fieldset.component.ts
- src/lib/directives/form-field/form-field.directive.ts
- src/lib/components/crud-field/crud-field-multiple-fieldset.spec.ts
- src/lib/components/fieldset/fieldset.component.spec.ts
- src/lib/components/fieldset/README.md
- src/lib/components/crud-field/README.md

## Order / batching

Sequential, one implementer, no parallel batches. Two commits: (1) `test(crud-field): reproduce multi-select in array fieldset` — the new integration spec alone, run at base and seen failing for the intended reason; (2) `fix(fieldset): separate array-item marker from field multiple` — form-field directive + fieldset + fieldset spec update + READMEs. Run scoped gates after the fix.

## Baseline gates (planner, at base `55d0d4a7`)

- Reproduced (failing spec, temporary probe path, log kept in `evidence/before-repro.log`): `npm run test:fast -- --include='lib/components/crud-field/__probe_repro.spec.ts'` → 1 failed, `REPRO_FIELDS ["market=ngx-decaf-multi-select","tags=ngx-decaf-multi-select","doc=ngx-decaf-file-upload","docs=ngx-decaf-file-upload"]`, expected `ngx-decaf-select`/`ngx-decaf-file-input`.
- Scoped affected specs: `npm run test:fast -- --include='lib/components/crud-field/**/*.spec.ts' --include='lib/components/fieldset/**/*.spec.ts' --include='lib/directives/form-field/**/*.spec.ts' --include='lib/engine/contract/multiple-fieldset-nesting-contract.spec.ts'` → 5 files, 187 tests passed (5.15s).
- `rtk proxy npx tsc --noEmit -p tsconfig.lib.json` → exit 0; `rtk proxy npx tsc --noEmit -p tsconfig.spec.json` → exit 0.
- `rtk proxy npm run lint` → exit 0, `All files pass linting.`
- Full suite, library build, Storybook build, Playwright and dev-server live check not run at baseline: scoped gates only; dev server on 8110 is STOPPED by owner rule and must not be started.
- No `@decaf-ts/for-angular`, `node_modules`, `dist`, `www`, `.angular` or consumer-repo edits.
- Token report: planner — `not available` (no token counts exposed by this harness).

## Complexity

- Score: 6
- Justification: 6 files expected (2 source files: fieldset component + shared form-field directive; 1 new integration spec; 1 existing fieldset spec update; 2 READMEs), 0 one-way doors (new optional `arrayItem` input, additive; fieldset stops writing `multiple`), shared base directive with many form-field consumers and a contract spec (`multiple-fieldset-nesting-contract.spec.ts`) to keep green, regression risk in FormArray active-group resolution for nested fieldsets and legacy `multiple: true` callers, 1 scoped Vitest gate + 2 tsc gates + lint.

## Regression test

required: new `src/lib/components/crud-field/crud-field-multiple-fieldset.spec.ts` guards select and file single/multi dispatch inside an array fieldset and the converse single-mode fieldset case (declared `multiple: false` renders single select/file; declared `multiple: true` or default renders as declared; explicit multi-select/multi-upload still render multi). It must be committed alone first, fail at base on `market=ngx-decaf-multi-select`/`doc=ngx-decaf-file-upload`, then pass at the fix head. Updated `src/lib/components/fieldset/fieldset.component.spec.ts` guards that the fieldset no longer overwrites child `multiple` and passes `arrayItem`.

## Tokens

- planner: not available
- implementer: not available (no token counts exposed by this harness)

## Implementer report

### What changed and why

Implemented P2 from `## Decision`:

- `src/lib/directives/form-field/form-field.directive.ts` — added the dedicated
  `arrayItem = input<boolean | undefined>(undefined)` context input and the effective marker
  `resolvedArrayItem = computed(() => this.arrayItem() ?? this.multiple())`. The three
  array-item paths (`resolvedFormGroup`, the constructor effect and `activeFormGroup`) now
  read `resolvedArrayItem()`, so legacy direct callers passing `multiple: true` keep the
  FormArray active-group behaviour. `multiple` remains the field's value-multiplicity input.
- `src/lib/components/fieldset/fieldset.component.ts` — `activatePage()` now writes
  `arrayItem: this.multiple()` instead of `multiple: this.multiple()` into child props; child
  declared `multiple` is preserved in both directions. JSDoc of `activatePage()` and the
  module header MIGRATION NOTES item 2 updated.
- `src/lib/components/crud-field/crud-field.component.html` — unchanged (lines 98 and 140
  keep reading the declared `multiple()`), as decided.
- `src/lib/components/crud-field/crud-field-multiple-fieldset.spec.ts` — new regression spec
  (local `@model()` fixtures, referenced by `.name`): array fieldset with `market` (select
  `multiple: false`), `tags` (select `multiple: true`), `doc` (file, no `multiple`), `docs`
  (file `multiple: true`); plus the converse single-mode fieldset with a declared
  `multiple: true` select. Asserted tags are literal element tags.
- `src/lib/components/fieldset/fieldset.component.spec.ts` — C4 now asserts `arrayItem === false`
  and that declared child props (`multiple: true`) are preserved / absent otherwise; new C4b
  asserts multiple mode passes `arrayItem === true` and preserves declared `multiple`.
- `src/lib/components/fieldset/README.md` — behavior contract and gotcha 4 updated
  (`arrayItem` activation binding; declared child `multiple` never overwritten).
- `src/lib/components/crud-field/README.md` — consumer API `[multiple]` note and gotcha 2
  updated (`multiple` is value multiplicity; array-item marker travels as `arrayItem`).

### Commits

1. `746c7fe` `DECAF-26 test(crud-field): reproduce multi-select in array fieldset` — failing spec alone.
2. `540ab44` `DECAF-26 fix(fieldset): separate array-item marker from field multiple` — fix, fieldset spec update, READMEs.

### Repro proof (before/after, verbatim; ANSI colour escapes stripped)

Before (base + new spec, `evidence/before-implementer-repro.log`):

```text
 FAIL  for-angular-app  src/lib/components/crud-field/crud-field-multiple-fieldset.spec.ts > crud-field inside a fieldset keeps its declared multiple intent > renders single select/file when declared single and multi when declared multiple inside an array fieldset
AssertionError: expected 'ngx-decaf-multi-select' to be 'ngx-decaf-select' // Object.is equality

Expected: "ngx-decaf-select"
Received: "ngx-decaf-multi-select"

 FAIL  for-angular-app  src/lib/components/crud-field/crud-field-multiple-fieldset.spec.ts > crud-field inside a fieldset keeps its declared multiple intent > keeps a declared multiple: true select as multi-select inside a single-mode fieldset
AssertionError: expected 'ngx-decaf-select' to be 'ngx-decaf-multi-select' // Object.is equality

Expected: "ngx-decaf-multi-select"
Received: "ngx-decaf-select"
```

After (fix head, scoped gate, `evidence/after-repro.log`):

```text
 ✓  for-angular-app  src/lib/components/crud-field/crud-field-multiple-fieldset.spec.ts (2 tests) 223ms
 ✓  for-angular-app  src/lib/components/fieldset/fieldset.component.spec.ts (60 tests) 2388ms
 Test Files  6 passed (6)
      Tests  190 passed (190)
```

### Gates

- `npm run test:fast -- --include='lib/components/crud-field/**/*.spec.ts' --include='lib/components/fieldset/**/*.spec.ts' --include='lib/directives/form-field/**/*.spec.ts' --include='lib/engine/contract/multiple-fieldset-nesting-contract.spec.ts'` → 6 files, 190 tests passed (5.25s); output saved to `evidence/after-repro.log`.
- `rtk proxy npx tsc --noEmit -p tsconfig.lib.json` → exit 0.
- `rtk proxy npx tsc --noEmit -p tsconfig.spec.json` → exit 0.
- `rtk proxy npm run lint` → exit 0, `All files pass linting.`
- `git status --short` → only the task paths (plus ignored evidence logs).

### Documented symbols

- `DcfFormFieldDirective.arrayItem` (new input, JSDoc added)
- `DcfFormFieldDirective.resolvedArrayItem` (new protected computed, JSDoc added)
- `DcfFormFieldDirective.multiple` (JSDoc reworded to value multiplicity + legacy fallback)
- `DcfFormFieldDirective.resolvedFormGroup`, `activeFormGroupIndex`, `activeFormGroup` (JSDoc updated)
- `DcfFieldsetComponent.activatePage` (JSDoc updated) and module header MIGRATION NOTES item 2

### Deviations / flagged decisions

- None in implementation. Process note: `graphify update .` before commit (global AGENTS rule) was skipped because the task hard rules limit writes/commits to the task paths; `graphify-out/` is untouched.

### Frontend report

- **Reference Map:** target `src/lib/components/fieldset/fieldset.component.ts:1088-1127` (`activatePage` props spread), `src/lib/directives/form-field/form-field.directive.ts:128-133,512-519,557-567` (array-item paths); analog single-select branch `src/lib/components/crud-field/crud-field.component.html:119-137` and single-file branch `:163-183`; existing spec analog `src/lib/components/fieldset/fieldset.component.spec.ts:384-479`; repository skills applied: `decaf-angular-component`, `decaf-angular-testing`; no visual/styling change.
- **Deviations from the analog:** none (no template/UI change; crud-field template untouched).
- **Quality checklist:** decoration `verified` (no visual change); states `verified` (no UI state change; render dispatch proven by spec); accessibility `not checked` (no DOM/markup/ARIA change; rendered control tags unchanged in kind, only correct single/multi variant restored).
- **Visual verification:** `not visually verified - check` owner live-check (dev server 8110 is stopped by owner rule): markets fieldset `marketId` renders single select (`ngx-decaf-select`); a field declared `multiple: true` still renders `ngx-decaf-multi-select`; single-file vs multi-file fields inside a fieldset render `ngx-decaf-file-input` vs `ngx-decaf-file-upload`; and the converse declared `multiple: true` child inside a single-mode fieldset renders multi-select. No screenshots committed.
- **Kit findings:** none.
- **Flagged decisions:** none.
