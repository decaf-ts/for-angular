# REVIEW-VERDICT — BUG-19-12-2026-01 (crud-form read/delete list-item wrapper and fieldset title margin)

Reviewer run at HEAD `7761f40fc74564032b8c2bf4d59c9ed41d7bb04f` on branch `DECAF-26_newForAngular`.
Base commit: `b7f6645a06d007fd4a8299f4a3f05b1d19ec0e7a`.
Read-only on code and docs: only `evidence/` files written. Nothing committed or pushed.

## Refusing findings

None.

## Out-of-scope finding (non-refusing, pre-existing at base)

Full suite at head (`npm run test:fast`, detached, log `evidence/review-head-full-suite.txt`)
→ **exit 1**, `Test Files 1 failed | 606 passed (607)`, `Tests 1 failed | 8650 passed | 1 skipped | 1 todo (8653)`:

```
FAIL   for-angular-app  src/lib/engine/contract/route-access-doc-contract.spec.ts > route access documentation contract > C21: route decorator README matches emitted contract
AssertionError: expected '# UI route decorators\n\nThis folder …' to contain 'a bare function (recorded as `canActivate`)'
```

Proof it is pre-existing at base and unrelated to this task:

```
$ git diff --name-only b7f6645a06d007fd4a8299f4a3f05b1d19ec0e7a..HEAD
src/lib/components/crud-form/crud-form.component.html
src/lib/components/crud-form/crud-form.component.spec.ts
src/lib/components/fieldset/fieldset.component.html
src/lib/components/fieldset/fieldset.component.spec.ts
$ git show b7f6645a06d007fd4a8299f4a3f05b1d19ec0e7a:src/lib/engine/contract/route-access-doc-contract.spec.ts | grep -n "a bare function (recorded as"
83:    expect(readme).toContain('a bare function (recorded as `canActivate`)');
$ git show b7f6645a06d007fd4a8299f4a3f05b1d19ec0e7a:src/lib/engine/uidecorators/README.md | grep -n "bare function"
31:The optional third argument accepts a bare function or guard class (recorded as `canActivate`) or an
$ git log --oneline -3 -- src/lib/engine/uidecorators/README.md
43450dd1 DECAF-26 feat(guards): add optional DcfGuard and accept guard classes in slot decorators
307e59c6 DECAF-26 refactor(types): align shared types with ui-decorators
c116919a chore(merge): sync src/lib with i18n union (harness keys kept)
```

The README at base and HEAD is byte-identical for this line; the mismatch came from `43450dd1`
(before the base commit). Per the refusal rule it does not refuse this delivery. No open owner
ticket for this failure was found in `workdocs/ai/artifacts/`; per the workspace governance rule
("Baseline test failures are owned and fixed, not carried") the orchestrator/planner must file an
out-of-scope `BUG-*.md` (next slot `BUG-19-12-2026-03`) for it.

## Notes (non-refusing)

- `REPORT.md` `## Tokens` records `planner: not available` only; the planner and implementer
  were one agent in one run, so there is no separate implementer line. No estimated counts. Reviewer
  counts: `not available` (harness exposes none).
- The new crud-form spec renders a child with tag `ngx-decaf-fieldset` that is not registered in
  the TestBed, so the renderer logs `InternalError: No Component registered under ngx-decaf-fieldset`
  to stderr. Same fixture shape as the adjacent existing test (`crud-form.component.spec.ts:169-195`);
  the layout/DOM assertions are unaffected. Noise only.
- Verdict written to both `evidence/REVIEW-VERDICT.md` (REVIEWER-PROMPT.md) and
  `REVIEW-VERDICT.md` at the flow root (ai-memory page prompt) with identical content.

## Named proof at head

Command:

```bash
npm run test:fast -- --include='lib/components/crud-form/crud-form.component.spec.ts' --include='lib/components/fieldset/fieldset.component.spec.ts'
```

Output (`evidence/review-head-spec.txt`, duration 4.96 s):

```
 Test Files  2 passed (2)
      Tests  132 passed (132)
   Duration  4.96s (transform 2.81s, setup 390ms, import 4.12s, tests 3.24s, environment 671ms)
EXIT=0
```

Pass predicate (2 files, 132/132, exit 0) met.

New tests present and assert intended behavior with independent literals:

- `crud-form.component.spec.ts:197-211` — `it.each([READ, DELETE])('does not wrap %s children in interactive list items')`
  → test titles `does not wrap read children in interactive list items` and
  `does not wrap delete children in interactive list items`; asserts
  `(layout.componentInstance as DcfLayoutComponent).wrapItems()).toBe(false)` and
  `querySelectorAll('ngx-decaf-list-item')).toHaveLength(0)`.
- `fieldset.component.spec.ts:1590-1602` — `card title heading keeps no horizontal margin in both branches`;
  asserts rendered `ngx-decaf-card-title [role="heading"]` has classList `m-2` false and `mb-2` true
  in CREATE and READ branches.

Red proof (`evidence/red-spec.txt`): `Tests 3 failed | 129 passed (132)`, `Test Files 2 failed (2)`,
exit 1; the three failures are the two crud-form tests (line 208 `wrapItems()` expected false,
received true) and the fieldset test (`m-2` expected false, received true; title had the `C35:`
prefix in the red run, same assertion lines). Never-failing test: none.

## Gates at head (foreground, one at a time)

| Gate | Command | Result | Log |
| --- | --- | --- | --- |
| Scoped specs | `npm run test:fast -- --include='lib/components/crud-form/crud-form.component.spec.ts' --include='lib/components/fieldset/fieldset.component.spec.ts'` | 2 files, 132/132 passed, exit 0, 4.96 s | `evidence/review-head-spec.txt` |
| Typecheck spec | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, 11 s | `evidence/review-head-tsc-spec.txt` |
| Typecheck lib | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 2, 4 s, exactly the 5 pre-existing TS2304 `expect` errors in `src/lib/shared/theme-testing.ts` (35, 49, 120, 121, 123), no new error | `evidence/review-head-tsc-lib.txt` |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0, 12 s | `evidence/review-head-lint.txt` |
| Full suite | `npm run test:fast` (detached) | exit 1: 1 failed (pre-existing out-of-scope C21, above); 8650 passed, 1 skipped, 1 todo; 143.22 s | `evidence/review-head-full-suite.txt` |

Planner baseline records present and verbatim: `baseline-spec.txt` 129/129 (4.79 s), `baseline-tsc-spec.txt`
empty/exit 0, `baseline-tsc-lib.txt` same 5 errors, `baseline-lint.txt` `All files pass linting.`,
`after-*` matching `## Resolution`. `git diff --check` exit 0.

## Playbook small-fix checks

1. Named proof run at head: pass (above).
2. Changed files vs base: 4 (crud-form html/spec, fieldset html/spec); no one-way door; score 2/10. Not "not a small-fix".
3. Diff touches only the named layer (two templates + their specs, 32 insertions / 3 deletions); no unrelated changes. Tests assert intended DOM/class behavior with independent literals (`false`, `0`, `'m-2'`, `'mb-2'`), not values recomputed from the implementation.
4. `## Regression test` is `required` and present; red evidence matches; planner gates recorded; commit matches.

## Diff review (code-reviewer skill applied to the 4-file diff)

- `crud-form.component.html:146`: removed `[wrapItems]="true"` from the read/delete layout. `wrapItems`
  has no other `src/` caller (`grep -rn wrapItems src/lib src/app src/stories` → layout input/default,
  layout template, layout spec/README, new spec line). Row gap preserved: `layoutRowGap()` still flows
  through `className` (`crud-form.component.html:137`) into `rowClassName()` (`layout.component.ts:78-80`).
  Matches v1.7.2 (no `wrapItems`, no `ngx-decaf-list-item` in `crud-form.component.html` / `layout.component.html`).
- `fieldset.component.html:27,271`: `m-2` → `mb-2`; only occurrences in the template. `ngx-decaf-card-title`
  appends `className()` to the heading (`card.component.ts:117-135`). Matches v1.7.2 plain `.dcf-title`.
  Utility-first rule respected: Tailwind utility in template, no ported CSS, no new BEM hook, no hard-coded value.
- `layout` `wrapItems` input, contract, README and spec untouched; `list-item`, `theme.ts`, public API untouched;
  READMEs remain accurate (`crud-form/README.md:124`, `fieldset/README.md:96-100`); no story change needed
  (no input/output/variant changed).
- No security, async, resource, exception or performance findings in the diff. No doc comment/public symbol changed.
- Skills loaded: `code-reviewer` (repo-local SKILL.md + `rules/universal.md` + `languages/typescript.md`),
  `decaf-angular-component`, `decaf-angular-testing`, `decaf-angular-styling`; ai-memory gotcha lookup done
  (top hit `gotchas/ngx-decaf-crud-form-as-a-root-uilayout-tag-embeds-a-layout-and.md`, not conflicting).

## Frontend reference map (verified against ANALOG)

- Target: `src/lib/components/crud-form/crud-form.component.html:136-153`, `src/lib/components/fieldset/fieldset.component.html:25-29,269-273`.
- ANALOG: `git show v1.7.2:src/lib/components/crud-form/crud-form.component.html` (two `ngx-decaf-layout` branches, no `wrapItems`),
  `git show v1.7.2:src/lib/components/layout/layout.component.html` (no `wrapItems`/`ngx-decaf-list-item`),
  `git show v1.7.2:src/lib/components/fieldset/fieldset.component.html:19,320` (plain `.dcf-title`, no margin);
  in-tree form branch `crud-form.component.html:31-48` (layout without `wrapItems`);
  bottom-only margin pattern `page.component.html:23-27` (`className="mb-6"`).
- Kit primitives used: `ngx-decaf-layout`, `ngx-decaf-card-title` (unchanged; only attribute/class changed).
- Inherited styles/tokens: Tailwind `mb-2`; no token/colour introduced.
- Gaps: no reachable route in this repo renders the read-mode crud-form/fieldset pair; `NOT visually verified`
  (planner recorded the owner checklist: open EW Products `/products/read/<productCode>`, hover the fieldset
  (no gray overlay/pointer, no extra border), click inside (no `READ` action emission), title left edge aligned
  with field labels). No screenshot claim made; none committed.
- No DECISION FLAGGED FOR REVIEW.

## Commit check

`7761f40fc74564032b8c2bf4d59c9ed41d7bb04f`:
title `DECAF-26 fix(crud-form): drop read/delete list wrapper and align fieldset title`; body first line
`BUG-19-12-2026-01 - drop read/delete list-item wrapper and fieldset title margin`; last body line
`Status: in review`; no co-author/tool attribution; `--name-status` lists exactly the four task files
(no evidence, screenshots, artifact move or `BUG-19-12-2026-02` file). Uncommitted task changes on the
four paths: none.

## Tokens

- reviewer: not available

APPROVED
STATUS: DONE
