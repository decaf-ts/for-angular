# TICKET-14-12-2026-06 — planner report

**Base commit:** be29ebbf

Artifact: `workdocs/ai/artifacts/TICKET-14-12-2026-06-crud-form-gaps-block-a-pure-pin-form-model.md`
(owner decisions of 2026-12-14: scope is ONLY points 3, 5a, 5b; points 1, 2, 4 live in
TICKET-14-12-2026-13, TICKET-14-12-2026-11 and TICKET-14-12-2026-05+10).
Evidence: `evidence/INVESTIGATION.md`.

## Playbook: feature

Ticket route (orchestrated flow classification: 4 production files, no data migration, no broken
public contract — under the 10-file spec threshold). Existing TICKET artifact is the source; no
new artifact written.

## Trace

- Class chain: `DcfCrudFormComponent extends DcfFormDirective extends DcfParentComponentDirective
  … extends DcfBaseDirective`. The base declares the `className` input (`base.directive.ts:138`)
  and an `elementClass` getter (`base.directive.ts:571-578`); crud-form inherits but never binds
  `elementClass` in its template — the caller class is silently dropped.
- Error chain: `DcfCrudFieldComponent extends DcfFormFieldDirective`; the error text is produced
  only by the directive's `getErrors` (`form-field.directive.ts:686-703`, prefix at `:700`) and
  rendered by crud-field's own template (`crud-field.component.html:205`) or by standalone field
  templates through the same inherited method.

## Still applies

YES — all three points open at HEAD `be29ebbf` (re-checked 2026-12-14; proof in
`evidence/INVESTIGATION.md`). The TICKET-14-12-2026-05+10 changes are merged into HEAD and touch
crud-form/crud-field form features, not these points: no `elementClass` exists under
`crud-form/`, the `* ` prefix is unchanged at `form-field.directive.ts:700`, and point 5b stays
upstream-identical.

## Data shape

n/a — presentational contract additions (an always-rendered root class binding; a string input
with a default). No data model or persistence change.

## Throughput

- Blocking first steps: none — the TICKET-14-12-2026-05+10 crud-form work is merged into HEAD
  `be29ebbf` (closed in commit `5dc83ead`), so branch `task/TICKET-14-12-2026-06` can be created
  from HEAD with no ordering wait.
- Independent workstreams: point 3 (crud-form files) and point 5a (`form-field.directive.ts`)
  touch disjoint production files; they could run in parallel, but see the next line.
- Shared mutable state: none introduced. `form-field.directive.ts` is shared read-wise (every
  field component inherits it), which is why the full suite runs once at the end.
- Smallest safe decomposition: ONE implementer, sequential slices — ~4 production files, two
  red/green commit pairs.

## Decision

- **Point 3 (crud-form `className` root).** Shape is owner-mandated (the D5-R analog), one
  obvious shape — the proposals subagent step is skipped. `CrudFormComponentClass =
  'dcf-crud-form-component'` exported const in `crud-form/theme.ts`;
  `override get elementClass()` returning `` `${CrudFormComponentClass} ${this.className()}`.trim() ``
  in `crud-form.component.ts`; a root `<div [class]="elementClass">` wrapping the whole
  `@if (fullscreen())` block in `crud-form.component.html` (insert as line 1, close after the
  `@else` closing brace at line 11 — OUTSIDE the container and the card, so the container's
  `> *` and `> :last-child` selectors keep their meaning; the HEAD template still has exactly
  these lines 1-11, with the TICKET-05+10 button additions inside `#formBody`). Rejected alternative: binding on the existing
  `<form>`/`<section>` — they are branch-exclusive, never always-rendered; binding through the
  card's `className` input would forward a caller class to a child component, against the owner
  decision ("nothing forwarded to child fields").
- **Point 5a (`errorPrefix`).** The input lives on `DcfFormFieldDirective`
  (`src/lib/directives/form-field/form-field.directive.ts`), NOT on crud-field. Reason:
  `getErrors` — the only place the prefix exists — is declared there; crud-field renders its
  error through its own inherited `getErrors`, so a directive-level input covers crud-field AND
  every standalone field with zero forwarding, and the engine's props→inputs materialization
  makes `@uielement('ngx-decaf-crud-field', { errorPrefix: '' })` work as-is. Declaration:
  `` errorPrefix = input<string>('* '); `` matching the neighbouring convention (no `readonly`),
  and `getErrors` composes `` `${this.errorPrefix()}${this.getErrorMessage(errors[0])}` `` —
  default output byte-identical, empty string removes the prefix. Proof lives in
  `form-field.directive.spec.ts` (it already owns the exact-text fixture machinery): default
  case (the existing exact-text tests), plus `errorPrefix: ''` and one custom prefix through
  `setInput`. The decorator→input step is the engine's existing props→inputs contract — no new
  engine proof needed.
- **Point 5b (space-less custom error → `errors.` lookup).** Upstream `master` behaves exactly
  the same (`NgxFormFieldDirective.ts:621-627`, `:664` — see `evidence/INVESTIGATION.md`).
  Per the owner rule "Not done here is not a gap by itself": expected behaviour, NO change.
  Recorded here so the reviewer does not re-open it.

### Instruction-conflict resolution (noted, not flagged)

The batch lesson says screenshots go in the flow folder's `evidence/`; the owner rule
(instructions.md, 2026-12-12) says screenshots are NEVER committed and live under
`workdocs/ai/reports/<task>-shots/` (gitignored there). Resolution: screenshots go to
`workdocs/ai/reports/TICKET-14-12-2026-06-shots/` (never committed, referenced by path from the
evidence notes); non-screenshot evidence stays in this folder's `evidence/`.

## Complexity

- Score: 4
- Justification: 4 production files + 2 spec files + 1 component README, 0 one-way doors
  (additive input with default-preserving behaviour; root div outside every CSS child selector),
  ~7 new checks, regression risk contained (default output byte-identical; shared directive →
  full suite once at the end).

## Tokens

- planner: not available
- planner-recheck: not available

## Implementer

**Base commit:** be29ebbf. **Branch:** task/TICKET-14-12-2026-06.

### Commits (in order on the branch)

- `315cc490` test(crud-form): red className contract specs. Compile-red: `CrudFormComponentClass` missing (`TS2305`).
- `69ef331c` feat(base): neighbour commit (TICKET-14-12-2026-11), not mine.
- `5df70dee` fix(crud-form): `CrudFormComponentClass` const, `elementClass` getter, root `<div [class]="elementClass">` wrapping every branch.
- `4769f787` test(form-field): red errorPrefix specs (NG0303 without the input). **Dropped from history** by a `git reset HEAD^` (reflog HEAD@{2}), not by me.
- `c94e5131` fix(form-field): `errorPrefix` input (default `'* '`) plus `ErrorPrefix` story.
- `b6257a0c` test(form-field): restore the errorPrefix specs after the reset. Order is therefore fix-then-test for 5a. Flagged below.

Graphify files (`graphify-out/**`) were staged into my commits by the lefthook pre-commit hook. Per the global rule this is expected; flagged.

### Changed files

- `src/lib/components/crud-form/theme.ts`: `CrudFormComponentClass = 'dcf-crud-form-component'` with JSDoc.
- `src/lib/components/crud-form/crud-form.component.ts`: `override get elementClass()`, JSDoc; import updated.
- `src/lib/components/crud-form/crud-form.component.html`: root `<div [class]="elementClass">` around lines 1-11, interior re-indented, nothing else changed.
- `src/lib/components/crud-form/crud-form.component.spec.ts`: describe `elementClass / className root contract` (5 specs). Prettier-written (file was prettier-clean at base).
- `src/lib/components/crud-form/README.md`: Consumer API line for `[className]`, gotcha 4 for the root. README was prettier-dirty at base, so not reformatted.
- `src/lib/directives/form-field/form-field.directive.ts`: `errorPrefix = input<string>('* ')` with JSDoc; `getErrors` uses `${this.errorPrefix()}`; getErrors `@summary` updated.
- `src/lib/directives/form-field/form-field.directive.spec.ts`: describe `errorPrefix input` (empty prefix, `'→ '` prefix). File was prettier-dirty at base, not reformatted.
- `src/stories/crud-field.stories.ts`: new `ErrorPrefix` story (default vs `errorPrefix=""`). Applicable because the story file already renders the error state.
- 5b: no code change (owner rule and planner verdict).

### Gate results

1. Scoped specs, baseline red: `npm run test:fast -- --include='**/crud-form...' --include='**/form-field...' --include='**/crud-field...'` failed at compile with `TS2305: Module './theme' has no exported member 'CrudFormComponentClass'` (~22 s). Log: scratchpad `g1-red.log`.
   After slice 1 fix: 3 files passed, 171 tests passed (~EXIT 0).
   After slice 2 fix: 3 files passed, 173 tests passed.
2. `npx tsc -p tsconfig.spec.json --noEmit`: EXIT 0 (11 s).
3. `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`: EXIT 2 (4 s). Output verbatim: `src/harness-ui/testing/harness-ui-testing.ts(1310,5): error TS2304: Cannot find name 'expect'.` File is not in my scope and not modified by me. Pre-existing at HEAD. Already tracked by commit `4fe787f8` (chore(tasks): open owner ticket for the harness-ui tsc expect error). Not fixed here.
4. `npm run lint`: EXIT 0 ("All files pass linting", 13 s).
5. Full `npm run test:fast`, first run: EXIT 1, `Test Files 1 failed | 476 passed (477)`. Only failure was `src/lib/services/NgxFormService/NgxFormService.spec.ts` (neighbour's in-progress work, not my scope). Not fixed.
   Full `npm run test:fast`, rerun after neighbour's commit `4090d786`: **`Test Files 477 passed (477)`**, EXIT 0.
6. `npm run storybook:build -- --output-dir <scratchpad>/sb-out`: EXIT 0 (28 s). Temp dir only.

Dev server: not started. Port 8110 answered 200 before I began (reused, not touched). Storybook dev server not started.

### Visual verification

**not visually verified.** No BEFORE/AFTER screenshots were taken; I did not run the storybook dev server or a browser pass. To check: `crud-form` story (default card, fullscreen, read/delete) light and dark, wide and 390 px, for class `dcf-crud-form-component` on the root and no layout change; `crud-field` story `ErrorPrefix` and `ValidationError` (default `* ` kept, empty prefix removes it). Screenshot folder `workdocs/ai/reports/TICKET-14-12-2026-06-shots/` not created.

### Quality checklist (frontend)

- Decoration: n/a (no new control). verified by reading the diff.
- States: error contract unchanged by default (`* ` prefix). verified by spec.
- Accessibility (WCAG 2.2 AA): `role="alert"` and ids untouched. checked by reading the diff only; not checked in a browser.
- Labels never wrap: n/a.
- Localization: no new strings; no catalog keys added.

### Reference Map (summary)

- Target: `crud-form.component.html` root.
- Analog: `src/lib/components/list/theme.ts:34` (`ListComponentClass`), `src/lib/components/list/list.component.ts:298-307` (`elementClass`), `src/lib/components/list/list.component.html:1` (root div), `list.component.spec.ts:749-843` (contract pattern).
- Kit primitives: none new.
- Repository rules applied: theme.ts slot, `elementClass` getter, README gotcha, spec describe per list pattern.

### Flagged decisions

- DECISION FLAGGED FOR REVIEW: crud-form root wrapper placed OUTSIDE the `@if (fullscreen())` branches (one `<div>` around both), vs binding the class on the branch elements — chosen for one always-rendered root, matching the list analog and keeping container child selectors (`> *`) intact.
- DECISION FLAGGED FOR REVIEW: 5a commit order is fix-then-test (red spec lost to a branch reset by another actor, re-applied in `b6257a0c`). The red reproduction (NG0303) was observed in the run before the fix.
- DECISION FLAGGED FOR REVIEW: lefthook pre-commit staged `graphify-out/**` into my commits (per the global graphify rule). Not reverted.
- DECISION FLAGGED FOR REVIEW: `ErrorPrefix` story added (the story file already renders error states; the storybook rule on input changes).
- 5b: no change, per the planner verdict.

### Deviations / difficulties

- Compile-red baseline rather than assertion-red for slice 1 (the missing export fails the spec build). Recorded.
- Two spec files were prettier-dirty at base (form-field spec, crud-form README); I did not reformat whole files.
- Working-tree REPORT.md already had uncommitted planner edits before my start. My section was appended with `cat >>`; it is NOT committed (the file also holds unrelated uncommitted orchestrator edits).

### Tokens

not available

### Visual check (fix round)

Storybook dev server (`npm run storybook`, port 6006, started by this run; live reload, no build). Shots are under `workdocs/ai/reports/TICKET-14-12-2026-06-shots/` and are NOT committed.

- AFTER, `crud-form` default story, light: `workdocs/ai/reports/TICKET-14-12-2026-06-shots/after-crud-form-default-light.jpg`. Shows the card with the wrapped form and buttons unchanged. DOM check: root `.dcf-crud-form-component` present. Consumer `className` NOT shown: the story does not pass `className` (URL `args` did not reach the component). `className` application is proven by the spec, not by this shot.
- AFTER, `crud-field` `Error prefix` story, light: `workdocs/ai/reports/TICKET-14-12-2026-06-shots/after-crud-field-error-prefix-light.jpg`. Left field renders `* This field must be a valid email address.`; right field (`errorPrefix=""`) renders `This field must be a valid email address.`. DOM text confirmed the same.
- BEFORE shots: no before shot: the pre-change code has no `errorPrefix` input and no root class, and the working tree cannot show both states at once without reverting shared commits. The default-prefix field in the same story is the unchanged pre-change output.
- Dark mode: not captured. Not checked.
- Not verified: the consumer `className` on the root in a rendered browser view (spec-only).

STATUS: DONE
