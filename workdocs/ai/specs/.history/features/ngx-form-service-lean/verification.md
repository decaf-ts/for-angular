# NgxFormService lean verification

**Verdict**: PASS
**Profile**: light
**Diff range**: 041b70fad40ae69d544f417d957bf993360a0a98..a9d9097 (3 commits: 52a3d69 characterization baseline, 0b135ff refactor, a9d9097 fix of Verifier finding 1)
**Round**: 2 - scoped
**Verifier**: independent sub-agent (author != verifier)

Round 2 scope: the fix's diff (a9d9097, one hunk in `validateFields`) plus the one non-PASS-adjacent finding it resolves. All proofs were re-run in full at the new HEAD (a9d9097, 2026-10-02) — nothing is carried as green; findings and analysis text not touched by the fix is carried from the round-1 report (verified at 0b135ff, unchanged by a9d9097 except where re-cited).

## Steps not run under light

- Binding sources comparison (ui-only step) - not run. The plan's Sources name `workdocs/ai/project/instructions.md` and `workdocs/ai/project/decisions.md` D-001/D-011; they were not opened for a contradiction sweep because this profile does not include step 1.
- Coverage recompute and Test policy verdicts (standard/ui steps) - checks.md carries no Test policy rows; an informational coverage confirmation (all members proven) is included below, but the authoritative recompute was not performed.
- Fault injection (standard/ui step) - NOT injected, per the light profile. The suite proves the named tests run and pass at HEAD; it does not prove they would catch a plausible wrong implementation.
- User flow walk - no user-facing UI surface changed; backend/service work settled by the checks.

## Integrity of the diff (no cheating)

Carried from 0b135ff analysis; a9d9097 adds one hunk (NgxFormService.ts, +3/-1: the `validateFields` tail plus a comment) and no spec file changes, so every statement below remains true of the range through a9d9097. Test count arithmetic at a9d9097 is unchanged: baseline 1384 (inventory.md:5) -> 1395 at HEAD = exactly the 11 new characterization tests; nothing removed.

- Every spec file in the range is purely additive except two deleted import lines in [NgxFormService.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.spec.ts) that were merged into combined imports (`FieldProperties`, `ModelKeys` are still used at NgxFormService.spec.ts:82,138). `git diff --numstat`: 0 deletions in DemoModel.spec.ts, crud-form, crud-wizard, fieldset and form.directive specs. No pre-existing assertion was weakened or removed.
- Service mocks in consumer tests: the only `spyOn(NgxFormService, ...)` occurrences live in the PRE-EXISTING crud-wizard tests C2-C4 (crud-wizard.component.spec.ts:38,44,45,51), which predate this feature (diff hunk `@@ -54,6 +55,49` starts after them). The new C11 test calls `vi.restoreAllMocks()` first (crud-wizard.component.spec.ts:63) and asserts a payload (`{ 0: { a: 'ok' }, 1: { b: 'done' } }`, crud-wizard.component.spec.ts:98) that only the real `getFormData` can produce (C3's mock would have returned `{ value: 'ok' }`). No spy in DemoModel.spec.ts, crud-form.component.spec.ts or fieldset.component.spec.ts; C12 calls the real `NgxFormService.getFormData` (fieldset.component.spec.ts:991).

## Checks

| Check | Claim | Proof run | Evidence | Result |
| --- | --- | --- | --- | --- |
| C1 | Inventory lists 25 methods + 2 maps with decisions; every removal points at it | embedded python one-liner, exit 0 (re-run at a9d9097) | [inventory.md](file:///home/demerson/development/saaskit/angular/.specs/features/ngx-form-service-lean/inventory.md) rows 13-56: 27 unique rows; both maps still at [NgxFormService.ts:74](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.ts#L74), [NgxFormService.ts:84](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.ts#L84); all 25 statics present, no method outside the inventory; nothing removed, so no removal pointer is owed; validateFields row (inventory.md:38) now documents the disabled-root semantics as intentional baseline (see Finding-resolution below) | PASS |
| C2 | Complex construction: control types, initial value, disabled, updateOn, literal errors | one `ng test app` invocation, `--include='**/NgxFormService.spec.ts'` with a 4-name regex filter -> 4 passed, 0 failed | NgxFormService.spec.ts:194-197 (`FormControl` instance, value 7, `updateOn` 'blur'), :202-204 (literal `{ required: true, minlength: true }` / `{ minlength: true }`), :208-217 (nested `FormGroup` + frozen group metadata literal incl. `isMultiple: false`), :220-223 (disabled control keeps value 'locked'), :226-229 (`FormArray` root, one `FormGroup` per page), :232-238 (missing page throws) | PASS |
| C3 | Invalid submit returns false, no success event, touched/dirty marked | one `ng test app` invocation on form.directive.spec.ts, 2-name filter -> 2 passed | form.directive.spec.ts:80-86: `result` false, `emissions` 0, `control.touched` true, `control.dirty` true, errors `{ required: true }`, tree re-enabled | PASS |
| C4 | Valid submit emits exactly one event with frozen literal data | same invocation -> 2 passed | form.directive.spec.ts:106-109: `events.length` 1, `events[0].data` toEqual `{ name: 'Ada Lovelace', count: 42, website: '', notes: null }`, plus event name/role literals | PASS |
| C5 | Local `@model()` fixture submits exact typed payload (number, text, date, checkbox Boolean and String, group, collection) | 4-test batch -> 4 passed | NgxFormService.spec.ts:277-286: full literal `toEqual` (count 42, escaped HTML, two Dates, `agree: true`, `legacy: 'false'`, nested group, `tags: { 0: ..., 1: ... }`); :287-290 type asserts (`number`, `Date`, `string`, not Array) | PASS |
| C6 | Empty/disabled/invalid group and array cases keep baseline omissions, array format and end states | 4-test batch -> 4 passed | NgxFormService.spec.ts:303 (disabled empty group omitted), :315-318 (disabled group with value included, tree re-enabled after), :331 (root disabled control still submitted), :341/:351-353 (disabled array -> index-keyed `{ 0: { tag: 'a' } }`, re-enabled), :367-370 (invalid child reset, cleared, pristine, untouched), :379 (multiple parent -> raw array) | PASS |
| C7 | DemoModel CREATE emits exact payload with types and hidden/file field handling | one `ng test app` invocation on DemoModel.spec.ts, 2-name filter -> 2 passed | DemoModel.spec.ts:343-364: one event, full literal (id 7, `birthdate` as Date, `tags: 'urgent,review'` joined string, `agree: true`, `category`/`user` groups), `avatar`/`document` keys present with undefined values, `'createdAt' in data` false | PASS |
| C8 | DemoModel UPDATE preserves readonly PK, omits `agree` per `@hideOn`, exact payload | same invocation -> 2 passed | DemoModel.spec.ts:385-390 (`agree` control absent, category keys `[name, sets, description]`), :395-410 (full literal with `id: 7` preserved, `'agree' in data` false, `'createdAt' in data` false) | PASS |
| C9 | Data/file/text-with-spaces-HTML/null/checkbox conversions in nested model follow baseline | 4-test batch -> 4 passed | NgxFormService.spec.ts:425-436: numeric string stays string, `a&amp;b&lt;c&gt;"d` (quotes unescaped, trimmed), ''/null/undefined passthroughs, file data URL, Invalid Date, checkbox untyped branch (`true`, 'yes', false, array passthrough), nested `agree` false; :440-441 typed branch | PASS |
| C10 | CRUD form preserves invalid blocking, single valid emission, handler payload | `--filter='preserves form submission contract'` -> 1 passed | crud-form.component.spec.ts:146-148 (invalid blocks, 0 events, touched), :155-162 (1 event, literal `{ username: 'Ada', attempts: 3, nickname: null }`, handler receives same object, frozen eventName/componentName quirk) | PASS |
| C11 | Wizard preserves per-page validation and root payload without mocking the service | `--filter='preserves wizard submission contract'` -> 1 passed | crud-wizard.component.spec.ts:63 (`vi.restoreAllMocks()`), :85-86 (page 1 blocks, group not disabled), :91 (advances when valid), :97-98 (1 event, literal `{ 0: { a: 'ok' }, 1: { b: 'done' } }`) | PASS |
| C12 | Repeatable fieldset preserves add, PK uniqueness, clear, collection extraction | `--filter='preserves repeatable fieldset contract'` -> 1 passed | fieldset.component.spec.ts:969-970 (row added, value), :978-979 (duplicate pk rejected, nothing added), :984-985 (clear disables array, items emptied), :991-992 (real `getFormData`, literal index-keyed `{ contacts: { 0: ..., 1: ... } }`) | PASS |
| C13 | Spec type check exits 0 | `npx tsc -p tsconfig.spec.json --noEmit` exit 0 | re-run at a9d9097, 2026-10-02 | PASS |
| C14 | Library type check exits 0 | `npx tsc -p tsconfig.lib.json --noEmit` exit 0 | re-run at a9d9097, 2026-10-02 | PASS |
| C15 | Library lint exits 0, zero warnings | `npx ng lint lib` exit 0, "All files pass linting.", 0 warning lines | re-run at a9d9097, 2026-10-02 | PASS |
| C16 | Full app suite exits 0 and executes C2-C12 tests | `npx ng test app --no-watch` -> 103 files passed, 1395 tests passed, 0 failed | re-run at a9d9097, 2026-10-02; the 11 named tests are inside this count (1384 baseline + 11 new) | PASS |
| C17 | Docs generation exits 0 | `npm run docs` exit 0, "Finished running in 3.13 seconds" | re-run at a9d9097, 2026-10-02 | PASS |

All proofs were re-executed at HEAD (a9d9097) for this round: every filtered invocation above returned its round-1 count (4+2+2+1+1+1 named tests passed, no filter selecting zero) and each name was located in the tree by grep before running (e.g. NgxFormService.spec.ts:148,241,295,383; form.directive.spec.ts:68,89; DemoModel.spec.ts:311,367).

## One-way doors

### 1. `submitEvent.data` equivalence

The refactor touches exactly 7 hunks, all inside method bodies ([NgxFormService.ts diff](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.ts)):

- Two `|| false` removals (resolveParentGroup, addFormControl): `x || y || false` is value-identical to `x || y` for every input, including `parentProps` undefined. Verified, not just asserted.
- `enableAllGroupControls` keys+get -> Object.values: differs only if a top-level control name contained a dot (old `formGroup.get(key)` would path-traverse). The engine walks dot paths by creating nested groups (resolveParentGroup), so no reachable state registers a dotted top-level name. Equivalent over reachable states.
- `reset` for-in + dead `continue` -> Object.values.forEach: identical iteration over plain control hashes.
- `fromProps` value ternary `Array.isArray(v) ? v : v` -> `v`: tautological, D-001 debt.
- `getFormData` FormArray branch: old `reduce((acc, curr, i) => acc[i] = curr, {})` guarded by `Array.isArray(value)` + `length > 0`; new `{ ...value }` guarded by `length > 0`. `getFormArrayControlsValue` is `.map().filter()` ([NgxFormService.ts:687-693](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.ts#L687)) so the array guard was always true and the non-array fallback was dead. Spread of an array into an object yields the same index-keyed object as the reduce; empty array still omitted. The frozen literals pin exactly this branch at HEAD: NgxFormService.spec.ts:285, :351; crud-wizard.component.spec.ts:98; fieldset.component.spec.ts:992.
- `validateFields` tail: RESOLVED in a9d9097. Round 1 flagged that `!control.disabled && control.valid` (0b135ff) returned `false` for a disabled root where the baseline `control?.disabled ? true : control.valid` returned `true`. The fix restores `return control.disabled ? true : control.valid;` with an explanatory comment ([NgxFormService.ts:803-805](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.ts#L803)). Truth table vs baseline is EXACT: the guards at [NgxFormService.ts:744](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.ts#L744) (`if (!control) throw`) and [:746-747](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.ts#L746) (unknown-type throw) run before the tail and `markAsTouched/markAsDirty/updateValueAndValidity` cannot null it, so `control` is provably non-null there — which makes the dropped `?.` the only tautological part, and `control.disabled ? true : control.valid` identical to the baseline expression for every input (disabled -> true; enabled -> `control.valid`). The commit touches nothing else (1 file, +3/-1).

All conversion code (number parse, date parse, escapeHtml+trim, checkbox design-type coercion, disabled-group skip/recursion, multiple-parent reset branch) is byte-identical to baseline - the frozen literals in C5/C7/C8/C9 are computed by unchanged code.

### 2. Consumed public API

All 25 static methods and both static maps exist at HEAD with unchanged signatures (full signature dump compared against the inventory rows; the diff touches no signature line). The two published no-repo-caller methods (`getGroupFromParent`, `getControlFromForm`) required by the Landing door to stay are present. `public-apis.ts` is not in the diff. The unread-but-published `_operation` (isUniqueOnGroup) and `pk` (validateFields) params are retained.

## Swept existing (re-read against the diff)

- validation -> C2, C3, C6, C10-C12: constraint present - literal validator errors (NgxFormService.spec.ts:202), submit blocking (form.directive.spec.ts:80, crud-form.component.spec.ts:146, crud-wizard.component.spec.ts:85), pk uniqueness (fieldset.component.spec.ts:978). Verified in the diff that no validator/blocked-submit code changed semantics.
- failure modes -> C3, C6: invalid/empty/disabled literals present (C6 cases a-e).
- idempotency -> C4: single-emission pinned (form.directive.spec.ts:106, crud-form.component.spec.ts:156, DemoModel.spec.ts:343). External retries out of scope - policy, nothing in code contradicts.
- authorization / concurrency / dependency failure -> n/a: policy rows; the diff adds no queue, no boundary, no async dependency.
- data lifecycle -> C1, C16: registry write/clear preserved (NgxFormService.spec.ts:123-129); no persisted migration in the diff.
- state transitions -> C2, C3, C6, C10-C12: disabled (NgxFormService.spec.ts:315-318,353), touched/dirty (form.directive.spec.ts:82-83), reset (fieldset.component.spec.ts:984-985), group addition (:969).
- observability -> C1, C13-C17: all commands executed at HEAD with output recorded in this report; the diff introduces no telemetry.

## Coverage (informational, light)

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| Landing (2) | `submitEvent.data` C4/C5/C7/C8 · API consumed C1/C13/C14 | - |
| control types (4) | FormControl C2 · FormGroup C2 · FormArray C2 · page C2 | - |
| payload types (9) | number C5 · text C5/C9 · date C5/C9 · checkbox Boolean C5 · checkbox String C5 · group C5 · collection C5/C6 · file C7/C9 · null/empty C9 | - |
| structure and state (6) | empty group C6 · disabled group C6 · empty array C6 · disabled array C6 · invalid item C6 · post-extraction state C6 | - |
| DemoModel operations (2) | CREATE C7 · UPDATE C8 | - |
| consumers (4) | directive C3/C4 · crud-form C10 · wizard C11 · fieldset C12 | - |
| quality (5) | spec types C13 · lib types C14 · lint C15 · full suite C16 · docs C17 | - |

Inventory payload claims cross-checked against the frozen tests: disabled-array `{index: value}` object shape (inventory.md:50) = NgxFormService.spec.ts:351, crud-wizard.component.spec.ts:98, fieldset.component.spec.ts:992. Multi-select comma-join = DemoModel.spec.ts:354 (`tags: 'urgent,review'`, baseline comment), produced by the untouched escapeHtml/trim default branch. Both match.

## Findings

1. **RESOLVED (round 2) - inventory wording and semantics of the `validateFields` tail.** Round 1 finding: the 0b135ff tail `!control.disabled && control.valid` returned `false` for a disabled root control where the baseline returned `true`, while the inventory legend called the change "behavior-identical slimming" and the row called the old tail "tautological". Fix a9d9097 restored the baseline truth table (`control.disabled ? true : control.valid`, exact equivalence proven above via the non-null guards) and the inventory validateFields row (inventory.md:38, working tree) now reads: only the `?.` dropped (provably tautological), with `disabled -> true` documented as INTENTIONAL baseline and the Verifier finding cited. No test changes were needed (no characterization test froze a disabled-root submit; C3's frozen enabled-tree assertions still hold and passed at a9d9097).
2. **Minor, carried (no action) - `enableAllGroupControls` iteration rewrite** (NgxFormService.ts:381-383) would additionally differ for dotted top-level control names (old code path-traversed via `get(key)`). No reachable state registers such names; recorded for completeness.
3. **NEW, open housekeeping - the inventory.md update is UNCOMMITTED.** a9d9097 touches only NgxFormService.ts; the updated validateFields row (inventory.md:38) exists in the working tree but the copy committed at a9d9097 still carries the round-1 wording ("tautological ... becomes `!control.disabled && control.valid`"). The tree is internally consistent (the C1 proof reads the working tree and passes), but the fix commit's own message references inventory documentation that is not in the commit. Land the inventory.md change with the next commit; no code action needed.

## Remaining risks

- Light profile: no fault was injected, so the report cannot claim the new tests would catch a subtle payload regression - only that they pin full literal payloads at HEAD and pass.
- Finding 3 above: commit the inventory.md row update so the committed history matches the tree.
- The `dump()` console.log calls left in DemoModel.spec.ts:307-309,315 produce characterization output on every suite run (deliberate, labeled "characterization console dump"; no impact on results).

## Gate

`npx ng test app --no-watch` - 103 files passed, 1395 tests passed, 0 failed (at a9d9097). `tsc` spec/lib exit 0, `ng lint lib` exit 0 with 0 warnings, `npm run docs` exit 0 (all re-run at a9d9097).
