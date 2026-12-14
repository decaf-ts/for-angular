# REPORT — TICKET-14-12-2026-08 (planner)

**Base commit:** 20baab2a

## Playbook

`bug-fix` (skt-teams `references/playbooks/bug-fix.md`). Route: ticket (open `workdocs/ai/artifacts/TICKET-14-12-2026-08-model-form-date-field-cannot-be-seeded.md` is the source, used, not duplicated). Files read at the working tree: `git show 20baab2a:<path>` was unnecessary — no commit or dirty file since base touches `src/lib/services/NgxFormService/**`, `src/lib/engine/NgxRenderingEngine.ts` or `src/lib/shared/helpers.ts` (implementer's commits 3d52761d/39f04216 touch `src/lib/shared/interfaces.ts` and `crud-form` only).

## Applies (does it still apply?)

Yes, fully. Proof from the code at HEAD+dirty:

- `NgxFormService.fromProps` (`src/lib/services/NgxFormService/NgxFormService.ts:837-840`) still calls `parseDate(props.format, props.value)` unguarded — the no-format throw is live (probe run 2 reproduces the ticket's exact error message).
- `NgxRenderingEngine.toFieldDefinition` (override at `NgxRenderingEngine.ts:1157-1172`) still delegates value conversion to ui-decorators' `formatByType` with no local normalization — the shift is live (probe run 1).
- `git log` since the ticket date (2026-12-12): only the output-side fixes (TICKET-03: `getFormData` blank-date omission, `ValidatorFactory.getFieldValue`), list className, tab focus, crud-form buttons and shared interfaces. Nothing touches date input seeding.

## Hypotheses

| # | Hypothesis | Evidence | Verdict |
| --- | --- | --- | --- |
| H1 | The shift is inside `fromProps` (the dispatch's first candidate) | `fromProps`'s DATE branch passes `props.value` through verbatim when the parse is valid (`NgxFormService.ts:837-840`); the shifted string arrives at fromProps already wrong. Probe run 1 shows the shift happens in formatting done upstream of fromProps. | Ruled out as the shift's source; kept as a required hardening point (crash + no local normalization) |
| H2 | The shift is in the date-picker component (`src/lib/components/form-elements/date-picker/`, Flatpickr) | Model-driven `type: date` fields render `ngx-decaf-input-field` (native `<input type="date">`); no engine mapping routes DATE to the Flatpickr picker (grep: `date-picker` consumed only by `offcanvas` + barrel). The picker is not in the path. | Ruled out |
| H3 (ticket's implied upstream cause) | ui-decorators' `toFieldDefinition` mangles the seed: `formatByType` = `formatDate(new Date(value), format)`; `new Date('yyyy-MM-dd')` parses UTC, `formatDate` formats with local getters → one-day-west shift on UTC-3 | Bundle proof (`o.props.value=q(o.props[F.TYPE],t[e],o.props[F.FORMAT])`, `if(e===F.DATE)`), probe run 1 (`2026-12-06`), ticket's browser observation | **Confirmed** — the shift's source |
| H4 | The no-format crash is `parseDate(undefined, v)` building its token regex from `undefined` | Probe run 2, exact message `Cannot read properties of undefined (reading 'match')`; fromProps has no try/catch and no format guard | **Confirmed** — the crash's source; runs 3/5 extend it to any unrecognized format (throw, or garbage `props.value` strings) |

Full chain and file:line refs: `evidence/REPRO.md`.

## Decision

### Round 1 (record kept; the choice below was superseded by the owner's round-2 ruling)

The planner wrote the three proposals itself (dispatched as the team's subagent-planner; the flow's one optional proposals-subagent was not needed — the upstream constraint leaves one working shape). Judged on: right boundary, blast radius, testability, smallest diff.

- **P1 minimal/local — fromProps only (the dispatch's named start point).** Normalize in `fromProps`'s DATE branch: no-throw without format, local normalization, invalid → undefined. Round-1 note (*voided by the ruling*): "fails the ticket's main scenario" — for plain-string model seeds `props.value` reaches fromProps already shifted; a fromProps-only fix can display it only verbatim.
- **P2 at the boundary (round-1 CHOSEN, now REJECTED in part).** (a) `NgxRenderingEngine.toFieldDefinition` override re-derives date values from the model instance; (b) `fromProps` hardening (P1's semantics).
- **P3 structural.** Replace/fork ui-decorators' value pipeline wholesale. Rejected: over-built for the evidence (round-1 reason stands).

### Round 2 — owner ruling (2026-12-14), supersedes the round-1 choice

The owner ruled the one-day shift is a ui-decorators bug and MUST be fixed there, not worked around in for-angular. Filed upstream as `BUG-14-12-2026-01-format-by-type-date-only-string-shifts-day.md` in `/home/demerson/development/pdm/decaf/decaf-ts/ui-decorators/workdocs/ai/artifacts/` (`formatByType` `new Date(value)` at `src/ui/utils.ts:46`; same pattern in `parseValueByType` at :83-84) — confirming round 1's H3 root cause and answering round 1's DECISION FLAGGED FOR REVIEW: the fix's home is the package that owns the bug.

- **P2(a) — the engine re-derivation in `NgxRenderingEngine.toFieldDefinition` — REJECTED.** Owner's reason: it was exactly the forbidden workaround — re-deriving the value the upstream bug mangles instead of letting upstream own the fix. No `src/lib/engine/**` change in this task.
- **P1's semantics — now the whole task (owner-mandated re-scope).** for-angular-only hardening of `NgxFormService.fromProps`'s DATE branch (`src/lib/services/NgxFormService/NgxFormService.ts:834-842`): (1) no throw without a string `format`; (2) an invalid value stays empty WITHOUT killing the whole form render; (3) a `Date` normalizes in local time. **No day-shift fix here**: for plain-string model seeds the value keeps arriving shifted from ui-decorators until BUG-14-12-2026-01 ships; round 1's "P1 fails the main scenario" note is void — the shift is not this repository's bug to fix.
- **P3 — still rejected** (round-1 reason stands).
- **Follow-up note (NOT in this task's scope, owner-confirmed):** once BUG-14-12-2026-01 ships, replace the direct `parseDate` use at `NgxFormService.ts:838` (imported from `@decaf-ts/decorator-validation`) with ui-decorators' conversion functions and drop that import. Recorded by the implementer as a one-line comment at the call site.
- **Acceptance (owner):** the seeded-date spec proves no-throw + form renders + invalid→empty. It must NOT claim the shift is fixed.

Fix contract handed to the implementer (details in IMPLEMENTER-PROMPT.md):

1. `fromProps` (`NgxFormService.ts:822-853`): same semantics for DATE **and** DATETIME_LOCAL (coverage flagged — see PLANNER-RESULT.md): no string `props.format` → no `parseDate` call (kills the crash); `Date` value → invalid → `undefined`, valid → `formatDate` local (`yyyy-MM-dd` / `yyyy-MM-ddTHH:mm`); string format present → `parseDate` in try/catch (garbage formats like `DATE` throw — probe run 3) → invalid/thrown → `undefined`, valid → normalize local (idempotent). Keep the `hasValue` gate and the CHECKBOX branch untouched. Update `fromProps`'s JSDoc in the same change.
2. Scope guards: NO `NgxRenderingEngine.ts` change (P2a rejected); no `node_modules`/ui-decorators/decorator-validation edits (BUG-14-12-2026-01 owns the shift); no date-picker component change (not in the path); no `getFormData`/`ValidatorFactory` change (TICKET-03 output side; `dateFromString` is already local-safe); nested `@uichild` model date fields keep upstream behaviour ("Not done here is not a gap by itself"); array-valued fieldset children (`_data`) untouched.

## Complexity

- Score: 2
- Justification: 1 production file (+1 spec file), 0 one-way doors (pure input-side value normalization; output side, validation and the engine untouched), <5 spec checks, regression risk concentrated in one shared entry point (`fromProps` feeds every form control) — bounded by the existing `NgxFormService.spec.ts` date cases. Round-1 score 4 covered the engine override, rejected since.

## Baseline gates

NOT run by the planner (dispatch forbids running tests/lint/build — three other planners and the implementer share this checkout; browser shared). Recorded as commands; **to be recorded by the implementer's red-first run** (planner's expectation: the no-format throw case and the garbage-format case fail at base in ANY timezone; the shift case is NOT in the spec — owned by ui-decorators BUG-14-12-2026-01 — see `evidence/REPRO.md` TZ caveat). Round 2: the engine-contract gates are gone — no engine change is in scope anymore.

- Scoped: `npm run test:fast -- --include='**/NgxFormService.spec.ts'`
- Type-check specs: `npx tsc -p tsconfig.spec.json --noEmit`
- Lint: `npm run lint`
- Full suite at the final head (shared-code change): `npm run test:fast` — `src/app` is not touched, so `npm run test:app` is not required (run it if that changes).

## Tokens

- Planner: not available

## Implementer completion

**Actual branch base:** 3eea08ad6a04d53928ebbeb0e2d48d8b871ca91d (branch `task/TICKET-14-12-2026-05`; the prompt's `task/TICKET-14-12-2026-08` branch was not created, per the parallel-work rule)

### Commits

- `8adffd2b` `DECAF-26 test(ngx-form-service): reproduce date seed throws and Date normalization gaps` (red specs, alone)
- `0e742cef` `DECAF-26 fix(ngx-form-service): harden date seed normalization in fromProps` (fix + spec input adjustment, status in review)
- Report commit: this section (status in review).

### What changed

- `src/lib/services/NgxFormService/NgxFormService.ts`:
  - `fromProps` DATE branch replaced by `seedDate(props)` for DATE and DATETIME_LOCAL. CHECKBOX branch and `hasValue` gate untouched.
  - New private static `seedDate`: Date value → local `formatDate` (`yyyy-MM-dd` / `yyyy-MM-ddTHH:mm`); no string format → value verbatim (no parse); string format → `parseDate` in try/catch, thrown or invalid → `undefined`, valid → formatted local.
  - Invalid check is `Number.isNaN(date.getTime())` (see flagged decision 3).
  - `formatDate` added to the `@decaf-ts/decorator-validation` import; `isValidDate` import dropped (no longer used).
  - One-line follow-up comment at the `parseDate` call site (ui-decorators BUG-14-12-2026-01 conversion, import to drop).
  - `fromProps` JSDoc updated.
- `src/lib/services/NgxFormService/NgxFormService.spec.ts`: new describe `date seed hardening (fromProps)` with 6 cases (a, b, c-DATE, c-DATETIME_LOCAL, invalid Date, d). Local `controlFor` helper, no src/app models, no fake timezones.
- Engine, ui-decorators, decorator-validation, getFormData, ValidatorFactory, date-picker: untouched.
- Documented symbols: `NgxFormService.fromProps` (JSDoc), `NgxFormService.seedDate` (new JSDoc).
- New note: `workdocs/ai/artifacts/BUG-14-12-2026-04-is-valid-date-accepts-invalid-date.md` (upstream `isValidDate` defect, staged, not committed in the commits above; see below).

### Spec proof (verbatim summaries)

Before (red, commit 8adffd2b, at base code, scoped run):

```
× does not throw for a DATE seed without format ... (TypeError: Cannot read properties of undefined (reading 'match') in parseDate from fromProps)
× seeds an invalid DATE format as empty instead of throwing ... (TypeError: Cannot read properties of undefined (reading 'substr'))
× normalizes a Date seed without format to the local yyyy-MM-dd string
× normalizes a Date seed on DATETIME_LOCAL ... expected 2026-12-07T12:05:00.000Z to be '2026-12-07T09:05' (TZ America/Sao_Paulo-like run, Date passed through)
× seeds an invalid Date as empty
✓ keeps an already normalized yyyy-MM-dd string unchanged with a matching format
Tests  5 failed | 22 passed (27)
```

After (fix, commit 0e742cef, scoped run):

```
Test Files  1 passed (1)
Tests  27 passed (27)
```

Note: the red→green run for case (b) initially used value `'2026-12-07'`. After the fix that input is a valid parse under `'DATE'` (see flagged decision 1), so the spec input was changed to the REPRO run 3 input (`format 'DATE'`, `value 'DATE'`), which throws at base and yields undefined after the fix. The red run above is from before that change.

Acceptance (owner): the specs prove no-throw, the form control is created, invalid → empty, and local Date normalization. They do NOT claim the one-day shift is fixed. The shift still reproduces for plain string seeds with a `yyyy-MM-dd` format until ui-decorators BUG-14-12-2026-01 ships.

### Gates

- Scoped: `npm run test:fast -- --include='**/NgxFormService.spec.ts'` → 27 passed (27) after the fix.
- Full suite `npm run test:fast`, three runs in a row, all exit 0: `Test Files 477 passed (477)`, `Tests 7517 passed | 1 skipped | 1 todo (7519)` each time (summaries in `evidence/full-suite-run{1,2,3}.summary.txt`).
- `npm run lint` → All files pass linting (exit 0).
- `npx tsc -p tsconfig.spec.json --noEmit`: no errors in NgxFormService files.
- `npx tsc -p tsconfig.lib.json --noEmit`: one error NOT from this change: `src/harness-ui/testing/harness-ui-testing.ts(1310,5): error TS2304: Cannot find name 'expect'.` Not in any file this task touches. Out-of-scope finding, not fixed here; needs its own ticket.
- `npm run docs` not run (no docs output change in this task beyond JSDoc; run it at integration if the team requires it).
- No build run (no barrel or public-api change).

### Decisions flagged for review

DECISION FLAGGED FOR REVIEW: `DATE` format with a value that parses validly (`format 'DATE'`, `value '2026-12-07'`) yields the normalized `'2026-12-06'` (contract literal: valid parse → normalize) vs the planner's case (b) expectation of `undefined` — kept the contract literal; a round-trip or format-sanity check would be stricter but could drop valid seeds with formats that do not round-trip (e.g. seconds omitted). Owner to choose.

DECISION FLAGGED FOR REVIEW: a `Date` value with a string format is handled as a Date first (no `parseDate` call) vs the contract's literal `parseDate(format, Date)` inside try/catch — Date-first avoids losing a valid Date seed to a thrown parse; the format-less and Date cases match the contract exactly.

DECISION FLAGGED FOR REVIEW: `isValidDate` from decorator-validation is buggy (`!Number.isNaN(date)` is always true for a Date object), so an Invalid Date passed as valid and crashed `formatDate`. Workaround: local `Number.isNaN(date.getTime())` check in `seedDate`. Upstream fix tracked in `workdocs/ai/artifacts/BUG-14-12-2026-04-is-valid-date-accepts-invalid-date.md`; alternative was patching `node_modules` (forbidden).

Also noted: the base validators from `ValidatorFactory` already throw for an Invalid Date seed during control construction (base failure 4/5 message `Could not convert date Invalid Date to format`). After the fix the seed is undefined before that path, so the spec passes. Not in this task's scope to change `ValidatorFactory`.

### Deviations

- Spec case (b) input changed after the fix, as above (red commit kept its earlier input; the fix commit carries the spec change).
- Spec file changed on disk during the run (my own edit, reread).
- No `git add -A`, stash, reset or checkout used; other agents' files (`handler-forms.page.ts`, artifacts, other task folders) left untouched and unstaged.

### Tokens

- Implementer: not available

STATUS: DONE
