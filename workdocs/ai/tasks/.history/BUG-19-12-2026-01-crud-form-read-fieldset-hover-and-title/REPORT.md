# REPORT — BUG-19-12-2026-01 (crud-form read mode wraps the fieldset in an interactive list item and offsets the title)

**Base commit:** b7f6645a06d007fd4a8299f4a3f05b1d19ec0e7a

## Playbook: small-fix

Route: bug — the open artifact
`workdocs/ai/artifacts/BUG-19-12-2026-01-crud-form-read-fieldset-hover-and-title.md` is the
source (not rewritten; the orchestrator archives it after review).

## Decision

Narrowest layer: two component templates own the two symptoms; no shared directive, layout
contract, list-item component or theme constant changes.

1. **Interactive wrapper (`crud-form.component.html`).** `[wrapItems]="true"` at line 146 is the
   only caller of `DcfLayoutComponent.wrapItems` in `src/` (grep `wrapItems`: only
   `crud-form.component.html:146`, `layout.component.ts:71` default `false`,
   `layout.component.html:58-59`, its README `:55,:99-100` and its own spec `:127`). The layout
   contract itself ("wraps each child renderer in `ngx-decaf-list-item`") is tested and
   documented; the defect is the read/delete branch opting into it. Without inputs the wrapper
   list item is interactive by default (`list-item.component.ts:144` `operations` defaults to
   `[READ]`, `:442-444` `clickable()` true, `:175,:182` `button: true`, `lines: 'full'`), which
   adds the Ionic hover overlay (`ionic.scss:355-356`), the click handler
   (`list-item.component.html:11-17`, `list-item.component.ts:504-528`) and the doubled border.
   Removing that one attribute restores the production 1.7.2 read/delete render
   (`git show v1.7.2:src/lib/components/crud-form/crud-form.component.html` and
   `git show v1.7.2:src/lib/components/layout/layout.component.html` carry no `wrapItems` and no
   `ngx-decaf-list-item`). The read-mode row gap is not lost: it comes from `layoutRowGap()` in
   the layout `className` (`crud-form.component.html:137`) that the layout applies to its row
   container (`layout.component.ts:78-80`), independent of `wrapItems`.
   Rejected alternative: change `layout.component.html:58-59` to pass `[button]="false"`
   `[operations]="[]"` `[lines]="'none'"` to the wrapper. That keeps an extra `ion-item` wrapper
   (its padding/typography chrome) and changes the layout's documented `wrapItems` contract and
   its spec for the only caller; not the 1.7.2 behavior.
2. **Title offset (`fieldset.component.html`).** `m-2` appears only at lines 27 and 271 (grep
   `m-2` in `src/lib/components/fieldset`), the edit and read/delete headers. `m-2` is Tailwind
   `margin: 0.5rem` on all sides; `ngx-decaf-card-title` appends `className` to its heading
   (`card.component.ts:117-135`), so the title started 8 px right of the fields. Changed both to
   `mb-2`: keeps the bottom spacing and removes the horizontal/top offset; production 1.7.2
   rendered a plain `.dcf-title` span with no margin
   (`git show v1.7.2:src/lib/components/fieldset/fieldset.component.html`).

No proposals subagent: each symptom has one obvious shape and one mechanism, evident in the
code and the artifact (`small-fix`). No verification-surface run was made at planning time: the
causes are evident in code and the narrow red-first specs below are the proof (`small-fix`
planner rule 1); `evidence/REPRO.md` is absent.

## Files to change

- src/lib/components/crud-form/crud-form.component.html
- src/lib/components/crud-form/crud-form.component.spec.ts
- src/lib/components/fieldset/fieldset.component.html
- src/lib/components/fieldset/fieldset.component.spec.ts

## Baseline gates

Measured by the planner at base `b7f6645a06d007fd4a8299f4a3f05b1d19ec0e7a` (logs in `evidence/`):

- Scoped tests: `npm run test:fast -- --include='lib/components/crud-form/crud-form.component.spec.ts' --include='lib/components/fieldset/fieldset.component.spec.ts'`
  → 2 files, 129/129 tests passed, exit 0 (Vitest duration 4.79 s; `evidence/baseline-spec.txt`).
- Typecheck spec: `npx tsc -p tsconfig.spec.json --noEmit` → exit 0
  (`evidence/baseline-tsc-spec.txt`).
- Typecheck lib: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 2, 5
  **pre-existing** TS2304 `Cannot find name 'expect'` errors in
  `src/lib/shared/theme-testing.ts` lines 35, 49, 120, 121, 123 (`evidence/baseline-tsc-lib.txt`).
  Not caused by this task; owned by the out-of-scope
  `workdocs/ai/artifacts/BUG-19-12-2026-02-theme-testing-helper-breaks-lib-typechec.md`
  filed with this run.
- Lint: `rtk proxy npm run lint` → `All files pass linting.`, exit 0 (`evidence/baseline-lint.txt`).
- Builds, Storybook, docs and dev server not run: template-only change, no barrel/export change.
- Full suite: shared library components; per flow "Gates" item 3 it runs once at the final head
  after the affected gates pass (`npm run test:fast` with no `--include`, detached).

Sequencing: sequential (single planner/implementer run on `small-fix`; one commit).

## Complexity

2/10 — two template edits (one attribute removal, one class change in two places) plus two
narrow spec additions, 4 files total; no public API, data migration or one-way door; low
regression risk, but shared library components consumed outside the repository.

## Regression test

required: `src/lib/components/crud-form/crud-form.component.spec.ts` — `does not wrap read
children in interactive list items` and `does not wrap delete children in interactive list
items` assert the READ/DELETE `ngx-decaf-layout` instance has `wrapItems() === false` and no
`ngx-decaf-list-item` renders in the DOM; these guard the no-hover/no-click/no-border wrapper.
`src/lib/components/fieldset/fieldset.component.spec.ts` — `card title heading keeps no
horizontal margin in both branches` asserts the rendered heading lacks `m-2` and carries `mb-2`
in the CREATE (edit) and READ (read) branches; this guards the title alignment. Signal: shared
components with consumers outside the task and changed behavior that no test guarded today.

## Tokens

- planner: not available

## Resolution

**What was changed, at which layer, why that layer.** `src/lib/components/crud-form/crud-form.component.html`
line 146: removed `[wrapItems]="true"` from the read/delete layout, so READ/DELETE children
render directly through `ngx-decaf-renderer` as in v1.7.2; the layout `wrapItems` input, its
contract and its spec stay untouched. `src/lib/components/fieldset/fieldset.component.html`
lines 27 and 271: `className="text-base! font-semibold! m-2"` → `mb-2` in both branches,
keeping vertical bottom spacing and removing the 8 px horizontal/top offset so the title aligns
with the field content edge. Both layers match `## Decision`; no public API, theme constant,
README contract or other component changed.

**Proof — before (red).** New specs written first and run against base templates (log
`evidence/red-spec.txt`), verbatim:

```
 FAIL  for-angular-app  src/lib/components/crud-form/crud-form.component.spec.ts > DcfCrudFormComponent > does not wrap read children in interactive list items
 FAIL  for-angular-app  src/lib/components/crud-form/crud-form.component.spec.ts > DcfCrudFormComponent > does not wrap delete children in interactive list items
 FAIL  for-angular-app  src/lib/components/fieldset/fieldset.component.spec.ts > DcfFieldsetComponent (fieldset checks) > C35: the card title heading keeps no horizontal margin in both branches
AssertionError: expected true to be false // Object.is equality
 Test Files  2 failed (2)
      Tests  3 failed | 129 passed (132)
exit=1
```

(The fieldset test title carried a `C35:` prefix in the red run; it was shortened to
`card title heading keeps no horizontal margin in both branches` before the fix commit so the
README's "C1–C34" range stays accurate — same assertions.)

**Proof — after (green).** Same command at the head (`evidence/after-spec.txt`):

```
 Test Files  2 passed (2)
      Tests  132 passed (132)
   Duration  4.61s (transform 2.38s, setup 297ms, import 3.52s, tests 3.37s, environment 521ms)
exit=0
```

Post-fix gates, one at a time:

- Scoped tests: above, **2 files, 132/132 passed**, duration 4.61 s, exit 0
  (`evidence/after-spec.txt`).
- `npx tsc -p tsconfig.spec.json --noEmit` → exit 0 (`evidence/after-tsc-spec.txt`).
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 2, the same 5 pre-existing
  `theme-testing.ts` errors as the baseline, no new error (`evidence/after-tsc-lib.txt`).
- `rtk proxy npm run lint` → `All files pass linting.`, exit 0 (`evidence/after-lint.txt`).
- `git diff --check` → exit 0 (no whitespace errors).

**Visual check.** NOT visually verified: the dev server answered `200` on
`http://localhost:8110/` (reused, not started), but the EW Products read screen lives in
another repository and this repo's demo app has no route exercising the read-mode crud-form
fieldset pair. The DOM contract is asserted by the new specs. Owner must check: open a
read/delete page (EW Products `/products/read/<productCode>`), hover the Product fieldset (no
gray overlay/pointer, no extra border), click inside it (no `READ` action emission) and confirm
the title left edge aligns with the field labels. No screenshots taken or committed.

**Commit:** `7761f40fc74564032b8c2bf4d59c9ed41d7bb04f` —
`DECAF-26 fix(crud-form): drop read/delete list wrapper and align fieldset title`; body first
line `BUG-19-12-2026-01 - drop read/delete list-item wrapper and fieldset title margin`, last
body line `Status: in review`, no attribution lines; only the four task files staged with
explicit pathspec; lefthook pre-commit hooks ran; artifact not moved; not pushed.

**Changed files:**

- `src/lib/components/crud-form/crud-form.component.html` — removed `[wrapItems]="true"` from the read/delete layout (committed).
- `src/lib/components/crud-form/crud-form.component.spec.ts` — added the READ/DELETE wrapper regression tests (committed).
- `src/lib/components/fieldset/fieldset.component.html` — `m-2` → `mb-2` in both title headers (committed).
- `src/lib/components/fieldset/fieldset.component.spec.ts` — added the title-margin regression test in both branches (committed).
- `workdocs/ai/tasks/BUG-19-12-2026-01-crud-form-read-fieldset-hover-and-title/` — `REPORT.md`, `REVIEWER-PROMPT.md`, `PLANNER-DONE.md`, `evidence/` (flow folder, uncommitted).
- `workdocs/ai/artifacts/BUG-19-12-2026-02-theme-testing-helper-breaks-lib-typechec.md` — out-of-scope pre-existing lib typecheck failure filed (untracked, not part of this task's commit).

**Deviations:** fieldset test title shortened (see red note). Component READMEs not changed:
no public API or documented contract changed — `crud-form/README.md:123-124` already states
READ/DELETE render a section with only the layout and a back button, and `fieldset/README.md:96-100`
documents the heading role/presentation without a margin claim.

**Flagged decisions:** none.

**Documented symbols touched:** none (template markup and spec titles only; no public symbol
or JSDoc changed).
