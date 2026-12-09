# Form registry removal - checks

Profile: light
Plan: `workdocs/ai/specs/features/form-registry-removal/plan.md`

## Intent

19 checks in 2 slices · 4 one-way doors · 0 open, of which 0 block.

Baseline (HEAD `0be8950`, 2026-10-06): `npx ng test app --no-watch` = 1452 passed, 3 failed. The 3
failures are the pre-existing `src/app/pages/dashboard/dashboard.page.spec.ts` cases (C26, page card
pattern, C27) tracked by TICKET-06-10-2026-03. Any other failure after the change is a regression.

Rule for S1: the characterization tests are written and committed **before** any production edit,
green on HEAD, and they must not reference `formId`, `getOnRegistry`, `createForm`, `addRegistry`,
`removeRegistry`, `formRegistry` or any other symbol S2 removes. They read the tree through
`result.formGroup` / the crud-form instance's `formGroup` / the field instances. S2 must leave
their bodies byte-identical (only S2-mandated edits are allowed in *other* specs that assert the
registry - see Test policy).

## Checks

### S1 - characterize current behavior (tests only, committed first) · 4 files · ~70 KB · ~18k tokens

**C1** - Rendering `DemoModel` for CREATE through the engine yields a root `FormGroup` whose control tree, serialized as `{ key: 'control' | { ...group } | ['array', ...rows] }`, deep-equals a literal frozen from HEAD in the spec; it includes the nested `@uichild` groups (`category`, `user`, `user.category`). Amended 2026-10-06 (orchestrator, before any S1 commit): `DemoModel` has no `FormArray` (`tags` is a single multi-select control) - the `FormArray` shape is proven by C11 (plan AC 1).
Proof: `npx ng test app --no-watch --include='**/DemoModel.spec.ts' --filter='characterizes DemoModel CREATE form tree'`

**C2** - In the same CREATE render, the list of materialized `DcfCrudFieldComponent` lookup paths (`path() || name()`) deep-equals a literal frozen from HEAD, and every field whose lookup path resolves in the root group has `formControl()` `toBe` that `root.get(path)` object, asserted for at least 10 root-level fields. Amended 2026-10-06 (orchestrator, before any S1 commit): nested fieldset fields do not expose a root-relative path on HEAD, so the frozen path list - not a nested identity - characterizes them (plan AC 2, 12).
Proof: `npx ng test app --no-watch --include='**/DemoModel.spec.ts' --filter='binds each crud-field to its root control'`

**C3** - The existing `DemoModel` CREATE payload test still deep-equals its frozen literal (plan AC 3).
Proof: `npx ng test app --no-watch --include='**/DemoModel.spec.ts' --filter='submits DemoModel CREATE with exact payload'`

**C4** - The existing `DemoModel` UPDATE payload test still deep-equals its frozen literal (plan AC 3).
Proof: `npx ng test app --no-watch --include='**/DemoModel.spec.ts' --filter='submits DemoModel UPDATE with exact payload'`

**C5** - Two simultaneous engine renders of `DemoModel` produce root groups that are `not.toBe` each other and share no control object at any path in the C1 tree (plan AC 4).
Proof: `npx ng test app --no-watch --include='**/DemoModel.spec.ts' --filter='keeps simultaneous renders on disjoint form groups'`

**C6** - A `renderRequest` with a caller `parentForm` returns `result.formGroup` `toBe` that `parentForm`, the caller group contains the tree's field controls, and after `result.session.destroy()` the caller group still holds the same control objects and values (plan AC 5).
Proof: `npx ng test app --no-watch --include='**/NgxRenderingEngine.spec.ts' --filter='keeps caller parentForm intact across teardown'`

**C7** - A renderer that re-renders the same model binds the new tree to a root group `not.toBe` the previous one, and none of the previous tree's control objects appears in the new group (plan AC 6).
Proof: `npx ng test app --no-watch --include='**/DemoModel.spec.ts' --filter='re-render binds a fresh form group'`

**C8** - Rendering `DemoModel` for READ and for DELETE leaves the root group with `Object.keys(controls).length === 0` (plan AC 7).
Proof: `npx ng test app --no-watch --include='**/DemoModel.spec.ts' --filter='registers no controls on read and delete'`

**C9** - A wizard rendered through the engine (local paged `@model()` fixture, no app models) blocks advancing on an invalid page and emits the final root payload literal on a valid submit (plan AC 8).
Proof: `npx ng test app --no-watch --include='**/crud-wizard.component.spec.ts' --filter='engine-rendered wizard keeps page validation and payload'`

**C10** - The existing template-mounted wizard contract test still passes (plan AC 8, 13).
Proof: `npx ng test app --no-watch --include='**/crud-wizard.component.spec.ts' --filter='preserves wizard submission contract'`

**C11** - The existing repeatable fieldset contract test still passes (plan AC 9).
Proof: `npx ng test app --no-watch --include='**/fieldset.component.spec.ts' --filter='preserves repeatable fieldset contract'`

**C12** - The existing template-mounted crud-form contract test still passes (plan AC 13).
Proof: `npx ng test app --no-watch --include='**/crud-form.component.spec.ts' --filter='preserves form submission contract'`

### S2 - session-carried group, registry removed · ~14 files · ~260 KB · ~65k tokens

**C13** - After `renderRequest`, `result.session.formGroup` is `toBe` `result.formGroup`, and with no `parentForm` it is a `FormGroup` (a `FormArray` when the root props carry `pages >= 1` or `multiple: true`) (plan AC 10).
Proof: `npx ng test app --no-watch --include='**/NgxRenderingEngine.spec.ts' --filter='session carries the tree form group'`

**C14** - No removed identifier remains under `src/` (plan AC 11).
Proof: `! grep -rnE "formRegistry|\bcreateForm\b|addRegistry|getOnRegistry|removeRegistry|getControlFromForm|newFormId|formIdCounter|\bformId\b|parentFormId" src/`

**C15** - `NgxFormService` and `NgxRenderingEngine` declare no static `Map`/`Set`/array holding form parents; the only static form structure left is the `controls` `WeakMap` (plan AC 14).
Proof: `python3 -c "import re,pathlib; s=pathlib.Path('src/lib/services/NgxFormService/NgxFormService.ts').read_text(); e=pathlib.Path('src/lib/engine/NgxRenderingEngine.ts').read_text(); st=re.findall(r'static\s+(?:readonly\s+)?\w+\s*:\s*([A-Za-z]+)<', s); assert st==['WeakMap'], st; assert not re.search(r'static[^\n]*(FormGroup|FormParent|FormArray)', e)"`

**C16** - Library and spec type checks exit 0 (plan AC 15).
Proof: `npx tsc -p tsconfig.lib.json --noEmit && npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.app.json --noEmit`

**C17** - Library lint exits 0 with zero warnings introduced in touched files (plan AC 15).
Proof: `npx ng lint lib`

**C18** - Library build and Storybook build exit 0 (plan AC 15; stories are excluded from tsconfig.app).
Proof: `npx ng build lib && npm run storybook:build`

**C19** - The full suite has exactly the 3 baseline dashboard failures and no other failure; total passed >= 1452 + the S1 additions (plan AC 16).
Proof: `npx ng test app --no-watch 2>&1 | tee /tmp/frr-full.log; grep -E "Tests .*3 failed" /tmp/frr-full.log && [ "$(grep -cE 'FAIL .*dashboard.page.spec.ts' /tmp/frr-full.log)" = "$(grep -cE ' FAIL ' /tmp/frr-full.log)" ]`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| registry roles removed (4) | bridge renderRequest→prepareChildren C13 · late discovery by components C2, C12 · alias of caller parentForm C6 · teardown ledger C15 | - |
| form consumers (6) | crud-field C2 · crud-form C3, C4, C12 · crud-wizard C9, C10 · fieldset C11 · layout C1 (nested tree) · renderer C7 | - |
| form tree shapes (3) | scalar root controls C1 · nested `@uichild` group C1, C2 · multiple `FormArray` C1, C11 | - |
| operations (4) | create C1, C3 · update C4 · read C8 · delete C8 | - |

- Claims naming an exact payload: C3, C4, C9 - each deep-equals a literal frozen from HEAD
- No other check claims more than the single case its proof exercises

## Test policy

| Code | Required proofs | Coverage expectation |
| --- | --- | --- |
| Engine form wiring (`renderRequest`, `prepareChildren`) - decides, reached through the renderer | one through a real engine render (C1, C5-C8, C13) | each tree shape and each operation in Coverage |
| Component group resolution (crud-field, crud-form, wizard) - decides precedence | one through the engine (C2, C9) and one template-mounted (C10, C12) | engine path and `parentForm` path each asserted |
| `NgxFormService.addControlFromProps` signature change - pass-through | none of its own beyond updating existing service specs | covered by C1, C11 |

Existing specs that assert the registry are **rewritten to the new contract, never deleted**:
`NgxRenderingEngine.spec.ts` (around lines 461, 734, 897-960: `formId` uniqueness becomes group
disjointness; registry-drop-on-destroy becomes C15/C13; parentForm alias becomes C6),
`login.page.spec.ts` (214-228: assert `session.formGroup` instead of the registry entry),
`crud-field.component.spec.ts` (84-93: provide the group through `session` or `parentForm`),
`fieldset.component.spec.ts` (363: drop the `formId` forwarding assertion, assert `session` forwarding),
`NgxFormService.spec.ts` setup (`createForm`/`removeRegistry` become a local `new FormGroup({})`).
Assertions in these may change target, never weaken: each rewritten case still asserts a concrete
object identity or value.

## Swept

- validation: C3, C4, C9 - validators come from the same props; payloads frozen
- failure modes: C6 - destroy leaves the caller group intact
- idempotency: C7 - re-render does not reuse or duplicate controls
- authorization: n/a - no access decision in the form pipeline
- concurrency: C5 - simultaneous renders stay disjoint
- data lifecycle: C15 - no static structure retains a group after teardown
- dependency failure: n/a - no external dependency
- state transitions: C8 - read/delete register nothing
- observability: n/a - the pipeline logs nothing today and this change adds no event

## Handoff

- S1 ~18k (DemoModel.spec, NgxRenderingEngine.spec, crud-wizard.spec + fixture) + S2 ~65k (NgxFormService, NgxRenderingEngine, interfaces, 6 components + 3 templates, form directive, 5 specs, READMEs/skills) = ~83k, under the 150k budget - one builder.
- Mechanism: one builder, Codex CLI (`gpt-6-luna`) via the runner skill; S1 committed before any S2 edit.
