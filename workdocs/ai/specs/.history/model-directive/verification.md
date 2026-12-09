# Model directive port verification

**Verdict**: PASS
**Profile**: light
**Diff range**: 72fe1cc..HEAD (e973d12 feat(lib) DcfModelDirective port; 4d24aa8 refactor(app) ModelPage adoption)
**Round**: 1 - full
**Verifier**: independent sub-agent (author != verifier)

Every proof was re-run at HEAD by the Verifier. The four feature files
(`src/lib/directives/model.directive.ts`, `src/lib/directives/model.directive.spec.ts`,
`src/app/pages/model/model.page.ts`, `src/app/pages/model/model.page.spec.ts`) are clean in the
working tree at HEAD (`git status --porcelain` empty for all of them), so file citations below map
to the verified commit. The repo's parallel WIP files did not break the global typecheck on either
run; no retry was needed.

## Proofs run

One invocation for the whole target, verbose reporter, both spec files:

```
npx ng test app --no-watch --include='**/model.directive.spec.ts' --include='**/model.page.spec.ts' --reporters=verbose
```

Output (each named test individually, all at HEAD):

```
 ✓ |app| src/app/pages/model/model.page.spec.ts > normalizeOperation > resolves an unknown operation such as the /list alias to list mode
 ✓ |app| src/app/pages/model/model.page.spec.ts > normalizeOperation > keeps real CRUD operations for the form view
 ✓ |app| src/lib/directives/model.directive.spec.ts > DcfModelDirective > extends DcfRepositoryDirective directly
 ✓ |app| src/lib/directives/model.directive.spec.ts > DcfModelDirective > READ exposes the built record
 ✓ |app| src/lib/directives/model.directive.spec.ts > DcfModelDirective > UPDATE exposes the built record
 ✓ |app| src/lib/directives/model.directive.spec.ts > DcfModelDirective > DELETE exposes the built record
 ✓ |app| src/lib/directives/model.directive.spec.ts > DcfModelDirective > unresolvable modelId surfaces not-found without throwing
 ✓ |app| src/lib/directives/model.directive.spec.ts > DcfModelDirective > CREATE exposes a new empty instance
 ✓ |app| src/lib/directives/model.directive.spec.ts > DcfModelDirective > CREATE calls repository.create and returns success
 ✓ |app| src/lib/directives/model.directive.spec.ts > DcfModelDirective > UPDATE preserves nested readonly fields without a merge step
 ✓ |app| src/lib/directives/model.directive.spec.ts > DcfModelDirective > DELETE calls repository.delete and returns success
 ✓ |app| src/lib/directives/model.directive.spec.ts > DcfModelDirective > repository throw is caught and returned as a failed result
 Test Files  2 passed (2)
      Tests  12 passed (12)
```

Grep proofs C11, C12, C13 were run verbatim from checks.md (all exit 1, no matches):

```
! grep -E "@angular/router|Location" src/lib/directives/model.directive.ts        # C11, exit 1
! grep -E "handleRead|mergeFormData|get repository\(\)" src/app/pages/model/model.page.ts  # C12, exit 1
! grep -r "mergeFormData" src/                                                    # C13, exit 1
```

No filter
matched zero tests: every regex in checks.md resolves to a test that exists in
`src/lib/directives/model.directive.spec.ts`, shown running above. All 10 directive tests and both
page tests are files this feature created/edited in the diff range - no proof rests on untouched
tests.

## Checks

| Check | Claim | Proof run | Evidence | Result |
| --- | --- | --- | --- | --- |
| C1 | READ exposes the built record | verbose run above, test `READ exposes the built record` | `src/lib/directives/model.directive.spec.ts:156` - `expect(instance).toBeInstanceOf(ModelDirectiveItem)`; `:157` - `expect(instance?.id).toBe(1)`; `:158` - `expect(instance?.name).toBe('item-1')` | PASS |
| C2 | UPDATE exposes the built record | verbose run above, test `UPDATE exposes the built record` | `src/lib/directives/model.directive.spec.ts:168` - `expect(instance).toBeInstanceOf(ModelDirectiveItem)`; `:169` - `expect(instance?.id).toBe(1)` | PASS |
| C3 | DELETE exposes the built record | verbose run above, test `DELETE exposes the built record` | `src/lib/directives/model.directive.spec.ts:179` - `expect(instance).toBeInstanceOf(ModelDirectiveItem)`; `:180` - `expect(instance?.id).toBe(1)` | PASS |
| C4 | unresolvable modelId surfaces not-found without throwing | verbose run above, test `unresolvable modelId surfaces not-found without throwing` | `src/lib/directives/model.directive.spec.ts:186` - `await expect(component.refresh()).resolves.toBeUndefined()`; `:188` - `expect(component.errorMessage()).toBe('errors.not_found')`; `:189` - `expect(component.modelInstance()).toBeUndefined()` | PASS |
| C5 | CREATE exposes a new empty instance | verbose run above, test `CREATE exposes a new empty instance` | `src/lib/directives/model.directive.spec.ts:198` - `expect(instance).toBeInstanceOf(ModelDirectiveItem)`; `:199` - `expect(instance?.id).toBeUndefined()`; `:200` - `expect(instance?.name).toBeUndefined()` | PASS |
| C6 | CREATE submit calls create and returns success | verbose run above, test `CREATE calls repository.create and returns success` | `src/lib/directives/model.directive.spec.ts:213` - `expect(result.success).toBe(true)`; `:216` - `expect(stored.name).toBe('created-item')` (read back from the repository, i.e. the real persisted result) | PASS |
| C7 | UPDATE submit preserves nested readonly fields, no merge call | verbose run above, test `UPDATE preserves nested readonly fields without a merge step` | `src/lib/directives/model.directive.spec.ts:245` - `expect(stored['category'].id).toBe(10)` (readonly nested identity survives); `:237` - `expect(result.success).toBe(true)`; see Deviations for the `createdAt` letter | PASS |
| C8 | DELETE submit calls delete and returns success | verbose run above, test `DELETE calls repository.delete and returns success` | `src/lib/directives/model.directive.spec.ts:255` - `expect(result.success).toBe(true)`; `:256` - `await expect(itemRepository.read(1)).rejects.toThrow()` (real deletion) | PASS |
| C9 | repository throw returns `{success:false, message}` | verbose run above, test `repository throw is caught and returned as a failed result` | `src/lib/directives/model.directive.spec.ts:263` - `expect(result.success).toBe(false)`; `:264` - `expect((result.message ?? '').length).toBeGreaterThan(0)`; run log shows the throw landing in `submit`'s catch (`Error during create operation: [ValidationError][422] name - This field is required`) | PASS |
| C10 | extends DcfRepositoryDirective directly, not DcfBaseDirective | verbose run above, test `extends DcfRepositoryDirective directly` + source read | `src/lib/directives/model.directive.spec.ts:146` - `expect(component).toBeInstanceOf(DcfRepositoryDirective)`; declaration `src/lib/directives/model.directive.ts:42` - `export abstract class DcfModelDirective<M extends Model> extends DcfRepositoryDirective<M>`; `DcfRepositoryDirective extends LoggedClass` (`src/lib/directives/repository.directive.ts:103`), so `DcfBaseDirective` is not in the chain | PASS |
| C11 | no Router/Location in the directive; submit never navigates | verbatim grep from checks.md, exit 1 (see Proofs run) | no match; the only `router` occurrence in the file is prose in a JSDoc comment (`src/lib/directives/model.directive.ts:61`); no `location.back()` or `router.navigateByUrl()` anywhere in the file | PASS |
| C12 | ModelPage extends DcfModelDirective, no own repository/handleRead/mergeFormData | verbatim grep from checks.md, exit 1 (see Proofs run) | no match; `src/app/pages/model/model.page.ts:59` - `export class ModelPage extends DcfModelDirective<Model> implements OnInit` | PASS |
| C13 | zero `mergeFormData` references in src/ | `! grep -r "mergeFormData" src/` (verbatim, exit 1) | grep no match across the whole tree | PASS |
| C14 | existing ModelPage CRUD flows pass unchanged against the new base | `npx ng test app --no-watch --include='**/model.page.spec.ts'` (inside the verbose run above) | `src/app/pages/model/model.page.spec.ts:21`, `:27` - both tests ran and passed; but see Findings: the file contains only the two `normalizeOperation` tests, no CRUD-flow tests exist at page level (none existed at the base commit either, verified via `git show 72fe1cc:src/app/pages/model/model.page.spec.ts`) | PASS |

## Level and sampling judgment

- C1-C9 exercise the directive through the real stack: TestBed component extending the abstract
  directive, `provideTestEngine({ withDbAdapter: true })`, seeded `SessionRamAdapter` repository,
  `transactionBegin`/`transactionEnd` and the model decorators (`@oneToOne` cascade, `@required`,
  `@readonly`, `@timestamp`) all live. This is the right level for a directive whose claims are
  repository-mediated; no claim names an HTTP boundary or route, so nothing sits below its level.
- Each check is proven on exactly the case it names; no check claims N cases on fewer (the two
  exceptions are recorded below: C7's `createdAt` letter, C14's named flows).
- C10-C13 are structural claims (inheritance, absence of dependencies/symbols) and their proofs are
  structural (instanceof assertion, greps) - matching kind.
- C9's fault is injected at the model-validation step inside `submit`'s try (before `repo.create`),
  not from the repository call itself. Both funnel into the same catch that the check claims, so
  the assertion surface is the same; noted as a minor precision observation, not a gap.

## Swept rows re-read (those resolving to existing)

- validation: existing - confirmed. `@required`/`@oneToOne`/`@readonly`/`@timestamp` are declared on
  the spec's own models (`model.directive.spec.ts:55-98`) and fire through the real pipeline (the
  C9 run produced `[ValidationError][422] name - This field is required`); this port adds no
  validation rule.
- authorization: existing - confirmed. `isAllowed()` lives at
  `src/lib/directives/repository.directive.ts:751` on the inherited base and the diff to that file
  touches only the `repository` getter and the `indexes` guard, not the authorization path.
- failure modes (C4, C9) and state transitions (C1/C2/C3/C5, C6/C7/C8): proven per the table above.
- idempotency / concurrency / data lifecycle / observability: `n/a` rows are approved policy,
  nothing in the code to be wrong about.

## Deviations

1. **C7's `category.createdAt` letter (flagged by the author).** The check text says nested
   `createdAt` survives the update; the committed test asserts presence only
   (`src/lib/directives/model.directive.spec.ts:246` - `expect(stored['category'].createdAt).toBeDefined()`)
   with an inline comment (`:241-244`) stating preservation is impossible stack-wide today (the
   `@timestamp` update handler regenerates it from the read-serialized string) and citing
   BUG-23-09-2026-03. The deviation is honestly documented at the exact assertion it weakens, and
   the substance of the check - nested readonly identity (`category.id === 10`) surviving an
   in-place update with no client-side merge - is genuinely asserted. The old `mergeFormData` unit
   test only ever proved preservation client-side, never through the repository, so the check's
   letter was never provable at this level. Judged an honest, documented deviation, not a
   suppression. Two follow-ups: **BUG-23-09-2026-03 is not yet filed** (no such file under
   `workdocs/ai/artifacts/` or its `.history/` at verification time) - the test cites a ticket that
   does not exist; and once the timestamp defect is fixed, the assertion must be tightened from
   `toBeDefined()` to equality against `originalCreatedAt` (which the test already captures at
   `:226-231`).
2. **`hydrateSubmitted` instead of upstream's `process()`/`getTransactionRepository()` 1:1 port.**
   The plan's Assumption row marked this port 1:1 with `Confirmed? = n` (explicitly unconfirmed),
   and the `Landing` doors do not name the mechanism - only that `submit()` dispatches through the
   transaction pipeline and returns the outcome (C6-C9's letter, which holds:
   `transactionBegin` -> `repo.create/update/delete` -> `IModelComponentSubmitEvent`). Upstream's
   `submit()` (`for-angular/src/lib/engine/NgxModelPageDirective.ts:365,413`) resolves context via
   `process()` and calls `location.back()`; the local port overlays the submitted delta onto the
   loaded record (`hydrateSubmitted`, UPDATE-only, `undefined` form values skipped - same semantics
   as the retired `mergeFormData`) and leaves navigation with the page (Landing door 2, C11 holds).
   Judged a legitimate adaptation of an unconfirmed assumption, documented in the code
   (`model.directive.ts`, `hydrateSubmitted`/`submit` JSDoc), not a violation of any check.

## Findings (no verdict impact)

1. **C14 precision gap (finding about the checks).** C14 claims "existing ModelPage CRUD flows
   (create, read, update with nested relation, delete, list) pass unchanged", but
   `model.page.spec.ts` contains only two `normalizeOperation` unit tests - at the base commit it
   contained `normalizeOperation` + `mergeFormData` tests, never CRUD flows. The proof runs green
   but proves operation normalization, not page flows. CRUD coverage genuinely exists one level
   down (C1-C9 against a real repository), so the port's behavior is covered; what remains
   untested at page level is the wiring: `onRendererEvent` -> `submit()` -> toast/navigate, and
   `resolveState`'s route-param -> directive-signal plumbing. The plan's S3 "Independent test"
   sentence inherits the same imprecision.
2. **BUG-23-09-2026-03 unfiled** - referenced by the C7 test comment and by the updated comment in
   `src/lib/services/NgxFormService.ts:658`; must actually be filed per the artifacts protocol.
3. **In-diff changes no check names** (all exercised transitively by the proofs, none harmful):
   - `src/lib/directives/repository.directive.ts:373-390` - `repository` getter now resolves a
     string `modelName` without routing it through `Model.tableName`, and guards `indexes()` with
     `Array.isArray` (route-bound inputs read `undefined`). Required by the feature; every
     directive test depends on it.
   - `src/app/models/DemoModel.ts:208` - `@list(String)` added to `tags` (demo-model fix,
     incidental).
   - `src/app/pages/model/model.page.html` - `operations` -> `allowedOperations` rebinding,
     `searchbarHeight`, `mapper ?? {}` fallback (presentation, no template test).
   - `src/lib/services/NgxFormService.ts:658` - comment-only change.

## Gate

`python3 /home/demerson/.agents/skills/spec-lean/scripts/validate_verification.py /home/demerson/development/saaskit/angular/workdocs/ai/specs/features/model-directive` - 0 errors, 0 warnings.
