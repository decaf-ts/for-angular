# Form registry removal verification

**Verdict**: PASS
**Profile**: light
**Diff range**: d0aa1e5..ac6948e (HEAD)
**Round**: 2 - scoped (fix ac6948e; C7 re-verified at ac6948e, DemoModel.spec.ts re-run in full at ac6948e; all other rows carried from cfe9fc2)
**Verifier**: independent sub-agent (author != verifier)

Round 2: the round-1 C7 level gap is closed by ac6948e. `git show --stat ac6948e` shows 1 file,
`src/app/models/DemoModel.spec.ts`, +29 -5: one import of `DcfRendererComponent` (`:16`) plus the
body of `re-render binds a fresh form group`. No other test or source changed. Every check is now
proven with a located assertion.

## Binding sources

Profile `light`: step 1 does not run. The plan marks no binding design source.

## Checks

Round 2 (verified at ac6948e): the C7 proof `--filter='re-render binds a fresh form group'` ran 1 passed and 16 skipped. Full `--include='**/DemoModel.spec.ts'` ran 17 passed (17), exit 0. DemoModel citations were refreshed to their ac6948e line numbers (+1 from the import, +24 after C7). The remaining rows are carried from cfe9fc2.

Test proofs C1-C13 ran as a single invocation:
`npx ng test app --no-watch --include=<5 spec globs> --filter='<13 names alternated>' --reporters=verbose`.
It exited 0 with `Tests 13 passed | 104 skipped (117)`, and each of the 13 named tests appears
individually as passed.

| Check | Claim | Proof run | Evidence | Result |
| --- | --- | --- | --- | --- |
| C1 | DemoModel CREATE tree equals frozen literal incl. nested `@uichild` groups | `characterizes DemoModel CREATE form tree` passed | `src/app/models/DemoModel.spec.ts:337` - `expect(tree(form)).toEqual({ ... category: {...}, user: { ..., category: {...} }, ... })` | PASS |
| C2 | frozen crud-field path list; `formControl()` toBe `root.get(path)` for >= 10 fields | `binds each crud-field to its root control` passed | `src/app/models/DemoModel.spec.ts:357` - `expect(paths).toEqual(['', 'id', ... 'agree'])`; `:363` - `expect(field.formControl()).toBe(form.get(path))`; `:367` - `expect(resolved).toBeGreaterThanOrEqual(10)` | PASS |
| C3 | CREATE payload equals frozen literal | `submits DemoModel CREATE with exact payload` passed | `src/app/models/DemoModel.spec.ts:454` - `expect(data).toEqual({ id: 7, ... })` | PASS |
| C4 | UPDATE payload equals frozen literal | `submits DemoModel UPDATE with exact payload` passed | `src/app/models/DemoModel.spec.ts:505` - `expect(data).toEqual({ id: 7, ... })` | PASS |
| C5 | two simultaneous renders have disjoint groups and controls | `keeps simultaneous renders on disjoint form groups` passed | `src/app/models/DemoModel.spec.ts:374` - `expect(second.form).not.toBe(first.form)`; `:376` - `expect(secondControls.get(path)).not.toBe(control)` | PASS |
| C6 | caller `parentForm` returned and kept intact across destroy | `keeps caller parentForm intact across teardown` passed | `src/lib/engine/NgxRenderingEngine.spec.ts:497` - `expect(result.formGroup).toBe(parentForm)`; `:502-504` - same control objects and value `'still here'` after `session.destroy()` | PASS |
| C7 | a **renderer** re-render binds a fresh group with no previous controls | `re-render binds a fresh form group` passed at ac6948e | `src/app/models/DemoModel.spec.ts:381` - `vcr.createComponent(DcfRendererComponent)`; `:400` - `rendererRef.setInput('globals', {...})` forces the re-render; `:405` - `expect(secondCrudForm).not.toBe(firstCrudForm)`; `:406` - `expect(secondForm).not.toBe(firstForm)`; `:407` - `expect(previous.has(control)).toBe(false)` | PASS |
| C8 | READ and DELETE register zero controls | `registers no controls on read and delete` passed | `src/app/models/DemoModel.spec.ts:413` - `expect(Object.keys(form.controls)).toEqual([])` inside a loop over READ and DELETE | PASS |
| C9 | engine-rendered wizard blocks invalid page and emits root payload | `engine-rendered wizard keeps page validation and payload` passed | `src/lib/components/crud-wizard/crud-wizard.component.spec.ts:143` - `expect(wizard['currentPage']()).toBe(1)`; `:149` - `expect(events[0]?.['data']).toEqual({ 0: { first: 'ready' }, 1: { second: 'done' } })` | PASS |
| C10 | template-mounted wizard contract still passes | `preserves wizard submission contract` passed | `src/lib/components/crud-wizard/crud-wizard.component.spec.ts:108` - `toBe(1)`; `:121` - `expect(events[0]['data']).toEqual({ 0: { a: 'ok' }, 1: { b: 'done' } })` | PASS |
| C11 | repeatable fieldset contract still passes | `C23: preserves repeatable fieldset contract ...` passed | `src/lib/components/fieldset/fieldset.component.spec.ts:965` - `expect(formArray.length).toBe(2)`; `:988` - `expect(data).toEqual({ contacts: { 0: {...}, 1: {...} } })`. The body is unchanged in d0aa1e5..HEAD | PASS |
| C12 | template-mounted crud-form contract still passes | `preserves form submission contract` passed | `src/lib/components/crud-form/crud-form.component.spec.ts:157` - `expect(events[0]['data']).toEqual({ username: 'Ada', attempts: 3, nickname: null })`. The file is untouched in the range | PASS |
| C13 | `session.formGroup` toBe `result.formGroup`; FormGroup by default, FormArray with `pages` | `session carries the tree form group` passed | `src/lib/engine/NgxRenderingEngine.spec.ts:1011-1025` - `toBeInstanceOf(FormGroup)`, `expect(groupResult.session.formGroup).toBe(groupResult.formGroup)`, `toBeInstanceOf(FormArray)` for `pages: 1` | PASS |
| C14 | no removed identifier under `src/` | checks.md C14 negated grep over `src/` exit 0 | empty grep over `src/` (no hits) | PASS |
| C15 | only static form structure is the `controls` WeakMap | python assertion exit 0 | `src/lib/services/NgxFormService/NgxFormService.ts:74` - `private static controls: WeakMap<AbstractControl, FieldProperties>`. The engine statics are `NgxRenderingEngine.ts:381` (`_components` Map of selectors) and `:982` (`hostRefs` WeakMap); neither holds forms | PASS |
| C16 | lib, spec and app `tsc --noEmit` exit 0 | chain exit 0 | `tsconfig.lib.json`, `tsconfig.spec.json`, `tsconfig.app.json`: no errors | PASS |
| C17 | `ng lint lib` exit 0, no warning introduced in touched files | exit 0, 0 errors / 4 warnings | the one warning in a touched file, `src/lib/engine/NgxRenderingEngine.ts:940` (`no-empty-function`), already existed at d0aa1e5 line 968 as `() => {      }`; cfe9fc2 only reformatted it | PASS |
| C18 | `ng build lib` and `storybook:build` exit 0 | both exit 0 | `ng build lib` - "Build at ... Time: 4542ms"; storybook - "Storybook build completed successfully" | PASS |
| C19 | full suite: only the 3 baseline dashboard failures; passed >= 1452 + S1 additions | proof's grep chain exit 0 (runner exit 1 from the baseline failures) | `/tmp/frr-full.log` - `Tests 3 failed, 1460 passed (1463)`. The 3 FAILs are all in `src/app/pages/dashboard/dashboard.page.spec.ts` (C26, page card pattern, C27). 1460 = 1452 + 7 (S1) + 1 (C13) | PASS |

## S1 characterization integrity

`git diff ab84c64 cfe9fc2` does not touch `src/app/models/DemoModel.spec.ts` or
`src/lib/components/crud-wizard/crud-wizard.component.spec.ts`. In
`src/lib/engine/NgxRenderingEngine.spec.ts`, the S1 test `keeps caller parentForm intact across
teardown` changed only in formatting: the one-line `for` loop was expanded at `:491-494`. The
other edits to that file are the Test-policy-mandated rewrites of registry assertions. Each one
still asserts a concrete identity or value, for example `:775`, `:942-948` and `:1000-1008`.

## Swept existing

No `Swept` row resolves to an existing constraint. Every row maps to a check (C3, C4, C5, C6, C7,
C8, C9, C15) or is `n/a` by approved policy.

## Findings

1. Resolved in round 2: the round-1 C7 level gap. The proof now mounts `DcfRendererComponent`
   (`src/app/models/DemoModel.spec.ts:381`) and re-renders it through an input change (`:400`).
   It asserts a new crud-form instance and a new group with no carried control (`:405-407`).
2. Note, not failing (precision): the loop at `src/app/models/DemoModel.spec.ts:407` would pass
   vacuously if either tree were empty, because nothing asserts that `previous` or the second
   tree has controls. The C1 tree at `:337` shows that CREATE renders controls, so a vacuous
   pass is unlikely. A `expect(previous.size).toBeGreaterThan(0)` would close it.
3. Note, not failing: cfe9fc2 added a "Correction to door 4" line to
   `workdocs/ai/specs/features/form-registry-removal/plan.md`. It is additive, which rule 4
   allows.

## Gate

Round 2 (ac6948e): `npx ng test app --no-watch --include='**/DemoModel.spec.ts'` - 17 passed, 0 failed. The full-suite numbers below are carried from cfe9fc2, and ac6948e changes only the one test body.


`npx ng test app --no-watch` - 1460 passed, 3 failed. The 3 failures are the pre-existing
TICKET-06-10-2026-03 baseline.
