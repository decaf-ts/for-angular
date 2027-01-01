# Review — user-request wizard fix (`b7f757c2`)

Bug: `workdocs/ai/artifacts/BUG-01-01-2027-01-user-request-wizard-throws-on-first-next.md`
Commit reviewed: `b7f757c2` (parent `c450566f`). Skills: `code-reviewer` (universal +
typescript), `decaf-angular-component`, `decaf-angular-testing`.

## Root cause check

Confirmed. `NgxRenderingEngine` subscribes every node output; `pageEvent` has no node handler, so
`DcfRenderableComponentDirective.subscribeEvents` (`src/lib/directives/renderable-component/renderable-component.directive.ts:70`)
forwards it through `DcfModelDirective.handleEvent` (`src/lib/directives/model/model.directive.ts:232`)
to `listenEvent`, which the modal binds to `handleEvent`. The modal's generic rule
("payload carries `data` → confirm") then matched `pageEvent.data` (the page values, emitted by
`DcfCrudWizardComponent.handleNext`, `src/lib/components/crud-wizard/crud-wizard.component.ts:349-356`,
and again as `completed: false` by `emitShownPage`, `:431-439`) and confirmed on the first Next.
The fix (`MODAL_NON_DISMISS_EVENTS` including `pageEvent`, `src/lib/components/modal/modal.component.ts:78-85`,
routed by name at `:655`) is the root-cause layer; the demo handler stays untouched.

## Findings

### Blocking

None.

### Low

1. `src/lib/components/form-elements/pin/README.md:81` — still names the removed constant
   `MODAL_FIELD_EVENTS` ("`codeChangeEvent` is in `MODAL_FIELD_EVENTS`"). The commit renamed it
   to `MODAL_NON_DISMISS_EVENTS`; the sentence is now stale. Non-blocking: fix the name in the
   closing commit.
2. `src/lib/components/modal/README.md:77` — heading "Modal field events" now lists the wizard's
   `pageEvent` too; body text is correct ("child notification emissions"). Cosmetic.

### Nit

3. `workdocs/ai/specs/user-request-wizard/REPORT.md:59` — says failures are in "graph/`AppRoutes`
   specs"; the 4 failing files are all under `src/app/pages/graph/`, `src/app/AppRoutes.spec.ts`
   passes.

### Observations (no change requested)

- Other dismiss paths / wizard outputs: checked every wizard output. `submitEvent` reaches the
  modal as the Submit contract (`src/lib/directives/model/model.directive.ts:239-245`): with a
  handler it is owned (`src/app/user-requests/user-request-rendering-context.ts:107-118`), and it
  is the intended final confirm. `ValidationError` carries the error as `data`, confirms the
  modal, and the user-request façade rethrows it (`:152`). No other `pageEvent`-like output with
  the same collision exists in `src/lib`.
- Residual generic rule: any future child output whose payload carries a `data` key still
  confirms the modal (`modal.component.ts:656`). That is the documented C6/C16 contract; the
  allowlist follows the existing `codeChangeEvent` precedent and keeps that contract intact.
  Accepting the flagged trade-off (allowlist vs narrowing the bubbling contract).
- `pageEvent` allowlisting by name means a consumer component emitting its own output named
  `pageEvent` with data would no longer confirm a modal by that data. Accepted; name is library-owned.
- Modal contract still holds: C6 (`modal.component.spec.ts:349`), C6b/C6c (`:362`, `:375`) and
  C16 (`:702`) unchanged and green; C16a submit outcomes unchanged.

## Specs can fail without the fix

Verified independently, without touching the repo source: temporary worktree `/tmp/urw-review-fix`
at `b7f757c2` with the `'pageEvent',` line removed from `MODAL_NON_DISMISS_EVENTS`, running
`npm run test:fast -- --include='**/modal/modal.component.spec.ts' --filter 'C6d:|C6e:'`:

```
FAIL C6d: a wizard pageEvent carrying page data neither confirms nor cancels the modal
  AssertionError: expected "confirm" to not be called at all, but actually been called 1 times
FAIL C6e: a modal-hosted wizard Next emits pageEvent and advances instead of confirming the modal
  AssertionError: expected "confirm" to not be called at all, but actually been called 2 times
Test Files  1 failed (1)   Tests  2 failed | 36 skipped (38)
```

(the 2 calls are the `completed: true` emit and the `completed: false` shown-page emit). Worktree
removed afterwards.

## Checks run

| Check | Result |
| --- | --- |
| `npm run test:fast -- --include='**/modal/modal.component.spec.ts'` (at `b7f757c2`) | 1 file, **38 passed** |
| Same, fix line removed (temp worktree) | C6d + C6e **fail** (above) |
| `npm run test:app` (at `b7f757c2`) | 4 files failed / 11 tests failed, 46 files / 321 tests passed |
| `npm run test:app` (at `b7f757c2~1`, temp worktree `/tmp/urw-review-base`) | **identical** 4 files / 11 tests failed — pre-existing |
| `rtk proxy npm run lint` | All files pass linting |
| `npx tsc -p tsconfig.spec.json --noEmit` | no errors |

### The 11 app failures

Pre-existing, reproduced at the parent commit in a worktree (same `node_modules` symlink):
`src/app/pages/graph/graph-breadcrumbs.component.spec.ts` (2),
`src/app/pages/graph/executions/graph-run-item.component.spec.ts` (1),
`src/app/pages/graph/list/graph-workflow-item.component.spec.ts` (5),
`src/app/pages/graph/list/workflow-list.page.spec.ts` (3). None imports or touches the modal.
No open artifact covered them (only `BUG-01-01-2027-01` was open), so ticket
`workdocs/ai/artifacts/TICKET-01-01-2027-02-pre-existing-app-graph-spec-failures.md` was written
with the reproduction evidence.

## Documentation

- Committed: `src/lib/components/modal/README.md` (rule + gotcha line) and
  `src/lib/components/crud-wizard/README.md` (gotcha 7) — consistent with the code.
- Skills guides (untracked `/skills/` is gitignored, local): `skills/decaf-angular-ui/components/modal.md:57`
  lists `pageEvent`; `skills/decaf-angular-ui/components/crud-wizard.md:41` says the event never
  dismisses a modal. Consistent.
- No public API change; generated API tables untouched.

## Verdict

**APPROVED** — minor doc item 1 to fix in the closing commit.

STATUS: DONE
