# REPORT — TICKET-15-12-2026-04 (plain `[hidden]` binding is swallowed by the form-field `hidden` model input)

**Base commit:** 6dab94c4e9c09377a862b97d164380aa41b5cf9f

## Playbook

`feature` (`/home/demerson/.claude/skills/skt-teams/references/playbooks/feature.md`) — documentation-only delivery (owner decision: Option B, document the trap and the `[attr.hidden]` host-hiding pattern; keep the `hidden` model input unchanged).

Route: **ticket** — the open artifact `workdocs/ai/artifacts/TICKET-15-12-2026-04-plain-hidden-binding-is-swallowed-by-the.md` is the source (not rewritten). Documentation does not count toward the >10-file spec threshold and no source behavior changes → ticket route.

DECISION FLAGGED FOR REVIEW: `feature` playbook vs `refactoring` — the playbook table has no documentation-only row. `feature`'s steps (named content shape, slice-per-check, live verification scenario) fit a documentation deliverable; `refactoring`'s mandatory behaviour pin and subtraction list have no code behaviour to pin or delete (0 source files change).

Checkout note: this planner started at HEAD `6dab94c4` on branch `task/BUG-15-12-2026-02`. While it ran, sibling tasks committed `ad3973c3`, `4426a948`, `559cec92` on the same shared branch; none touches this task's 18 files. The task diff for review is therefore `git diff 6dab94c4 -- <the 18 paths>` plus any uncommitted changes on those paths (`evidence/git-context.txt`).

## Trace (playbook step 1 — verified facts)

Full evidence in `evidence/TRACE.md`, `evidence/descendants.txt`, `evidence/existing-pattern.txt`.

- `DcfFormFieldDirective` (`src/lib/directives/form-field/form-field.directive.ts:49`) extends `DcfBaseDirective`/`DecafComponent` and declares the Angular model input `override hidden = model<boolean | CrudOperationKeys[]>(false)` at `:366` (artifact says `:367`, one-line drift at base). `DecafComponent` declares `hidden?: unknown` (`src/lib/engine/uidecorators/DecafComponent.ts:221`). `DcfFormSelectorFieldDirective` (`src/lib/directives/form-selector-field/form-selector-field.directive.ts:23`) extends `DcfFormFieldDirective` with no own `hidden`.
- Plain `[hidden]="cond"` on a host with a directive input named `hidden` binds to that input (the model signal), not to the native DOM `hidden` property/attribute, so the host never hides. Existing proof: model builder uses `[attr.hidden]="cond ? '' : null"` on `ngx-decaf-*` hosts (`src/lib/components/builders/model/model-builder.component.html:79-120`) and its M3 spec asserts `b.hidden` true (`src/lib/components/builders/model/model-builder.component.spec.ts:430-452`); README records the trap at `src/lib/components/builders/model/README.md:135-138`. Plain `[hidden]` on native elements (e.g. the `<div>` wrappers at `model-builder.component.html:452,473`) is unaffected.
- Recursive inheritance scan (`evidence/descendants.txt`), excluding specs: **17 concrete descendants**, all with a README:
  - direct `DcfFormFieldDirective`: DcfCrudFieldComponent (`crud-field`), DcfFileUploadComponent (`file-upload`), DcfDatePickerComponent, DcfFileInputComponent, DcfInputFieldComponent, DcfMultiInputComponent, DcfPinComponent, DcfTextAreaComponent, DcfTimePickerComponent; plus abstract `DcfFormSelectorFieldDirective` (no README);
  - via `DcfFormSelectorFieldDirective`: DcfCheckboxComponent, DcfRadioComponent, DcfRangeComponent, DcfSelectComponent;
  - transitive: DcfMultiSelectComponent (extends DcfSelectComponent), DcfPasswordFieldComponent and DcfMathInputComponent (extend DcfInputFieldComponent), DcfCronSelectorFieldComponent (extends DcfCrudFieldComponent).
- Scope confirmed from code adds two descendants beyond the owner's example list: `DcfMathInputComponent` (`src/math`) and `DcfCronSelectorFieldComponent` (`src/cron`). Total: 17 READMEs + `workdocs/ai/skills/decaf-angular-component/SKILL.md` = **18 files**.
- `decaf-angular-component` SKILL.md `## Where a component's gotchas are recorded` says component-usage gotchas go in the component README under "Gotchas" and skills carry only cross-component rules. This trap affects every form-field descendant (cross-component), so the skill carries the rule and each descendant README its component-level gotcha.
- Only `src/lib/components/builders/model/README.md:135-138` documents the trap today; none of the 17 descendant READMEs nor the skill mentions it. README gotchas layout: 14 have `## Gotchas (do not regress)`; `multi-input` has `## Value contract (do not regress)` / `## Behavior contracts` / `## Proof`; `range` has `## Do not regress`; `cron-selector-field` has no gotchas section.

## Data shape (playbook step 2)

One canonical documentation gotcha, applied consistently (no code change):

- **Rule**: on any `ngx-decaf-*` form-field host (every descendant of `DcfFormFieldDirective`), never use plain `[hidden]="cond"`: Angular binds it to the inherited `hidden` model input (`form-field.directive.ts:366`), the DOM `hidden` attribute never changes, and the host stays visible. Use `[attr.hidden]="cond ? '' : null"` on the host (the working model-builder pattern). Plain `[hidden]` on native elements is unaffected.
- **Placement**: cross-component rule in `workdocs/ai/skills/decaf-angular-component/SKILL.md` (at the section that records cross-component component rules, e.g. `## Known gaps / workarounds` / `## Where a component's gotchas are recorded`); the component-level gotcha, marked "do not regress", in each of the 17 descendant READMEs — under the existing gotchas/do-not-regress section, or the closest existing do-not-regress/behavior section; for `cron-selector-field` (no gotchas section) add a `## Gotchas (do not regress)` section matching the convention.
- **Keep**: the form-field `hidden` model input is not renamed, aliased or removed. Reference wording already in `src/lib/components/builders/model/README.md:135-138`.

## Throughput

- blocking first steps: none — scope, mechanism and decision are settled; 0 source files change, 18 markdown files.
- independent workstreams: none needed — one implementer, sequential, one topic; the 18 files are disjoint from the checkout's other in-flight task files (see `evidence/git-context.txt`), so no shared mutable state.
- shared mutable state: none — each README is its own file; the skill file is edited once by the one implementer.
- smallest safe decomposition: one implementer, one sequential pass (slices optional: skill then READMEs), one commit; docs-only verification is the grep audit plus unchanged gates.

## Decision

**Option B — document-only** (owner decision: "B me parece melhor, nao faz criar um input para um atributo que ja existe mas pq checkbox precisa do attr. ele nao tem hidden declarado?" and "blz, fica B"). Keep the form-field `hidden` model input unchanged; document the trap and the `[attr.hidden]="cond ? '' : null"` host-hiding pattern in the `decaf-angular-component` skill gotchas and in every form-field descendant README (17 READMEs). Rejected alternative (owner decision): rename/alias the `hidden` input (breaking public contract). No proposals subagent: the owner already chose the one shape.

Scope confirmed from code: 17 concrete descendants (not 15) — includes `DcfMathInputComponent` and `DcfCronSelectorFieldComponent`, each adding one README.

## Live scenario (playbook step 5)

Surface: the 18 repository markdown files (skill + 17 component READMEs) consumed by LLM agents and developers. Docs-only; no UI/browser surface changes.

Scenario and pass predicate:
1. Every one of the 18 files names the trap (plain `[hidden]` on a form-field host is swallowed by the `hidden` model input, not the DOM) and the `[attr.hidden]="cond ? '' : null"` host-hiding pattern. Audit:
   `for f in <18 files>; do grep -q '\[attr\.hidden\]' "$f" && grep -q '\[hidden\]' "$f" || echo "MISSING: $f"; done` → no `MISSING` lines.
2. No source change: `git diff 6dab94c4 -- src ':(exclude)src/**/README.md'` empty, and `git diff 6dab94c4 -- src/lib/directives/form-field/form-field.directive.ts` empty.
3. The changed paths are exactly the 18 markdown files (any other changed path is a flagged decision).
4. Baseline gates still pass at the head.

Implementer saves `evidence/after-docs-audit.txt`; reviewer re-runs at head and saves `evidence/review-head-docs-audit.txt`.

## Already there (playbook step 6)

Not already resolved: only `src/lib/components/builders/model/README.md:135-138` records the trap; the skill and the 17 descendant READMEs do not (grep evidence in `evidence/TRACE.md` and `evidence/descendants.txt`).

## Baseline gates

Measured by the planner at base `6dab94c4e9c09377a862b97d164380aa41b5cf9f` (repo root):

- Scoped tests: `npm run test:fast -- --include='lib/directives/form-field/**/*.spec.ts' --include='lib/directives/form-selector-field/**/*.spec.ts'` → 2 files, 70 tests passed, exit 0 (`evidence/baseline-spec.txt`).
- Typecheck lib: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0 (`evidence/baseline-tsc-lib.txt`).
- Typecheck spec: `npx tsc -p tsconfig.spec.json --noEmit` → exit 0 (`evidence/baseline-tsc-spec.txt`).
- Lint: `rtk proxy npm run lint` → `All files pass linting.`, exit 0 (`evidence/baseline-lint.txt`).

Full suite, builds, Storybook and `npm run docs` not run: docs-only change; not needed.

## Complexity

2/10 — 18 markdown files (1 skill + 17 component READMEs), zero source behavior change, no one-way door, no regression risk; mechanical documentation with a grep audit and unchanged gates. File count: 18.

## Tokens

- planner: not available
- implementer: not available

## Implementer run — what changed and why (TICKET-15-12-2026-04, docs-only, Option B)

One canonical gotcha block applied to all 18 planned files; zero source files touched.

- `workdocs/ai/skills/decaf-angular-component/SKILL.md` — new bullet at the end of `## Known gaps / workarounds` (the skill's cross-component rules area): the trap, the `[attr.hidden]="cond ? '' : null"` pattern, the form-field.directive.ts:366 reference, the model-builder README cross-reference, and the owner decision that the `hidden` model input stays untouched.
- 14 descendant READMEs with `## Gotchas (do not regress)` (crud-field, file-upload, checkbox, date-picker, file-input, input-field, multi-select, password-field, pin, radio, select, text-area, time-picker, math-input): the gotcha inserted as the first bullet of that section.
- `src/lib/components/form-elements/multi-input/README.md`: the gotcha inserted as the first bullet of `## Value contract (do not regress)`.
- `src/lib/components/form-elements/range/README.md`: the gotcha inserted as the first bullet of `## Do not regress`.
- `src/cron/components/cron-selector-field/README.md` (had no gotchas section): new `## Gotchas (do not regress)` section added before `## Testing`, in the same style as the sibling READMEs.
- Canonical bullet wording is byte-identical in all 17 READMEs (skill wording expands it with the kit-wide context), consistent with `src/lib/components/builders/model/README.md:135-138`.

### Changed files (exactly the 18 planned; none outside the list)

1. workdocs/ai/skills/decaf-angular-component/SKILL.md
2. src/lib/components/crud-field/README.md
3. src/lib/components/file-upload/README.md
4. src/lib/components/form-elements/checkbox/README.md
5. src/lib/components/form-elements/date-picker/README.md
6. src/lib/components/form-elements/file-input/README.md
7. src/lib/components/form-elements/input-field/README.md
8. src/lib/components/form-elements/multi-input/README.md
9. src/lib/components/form-elements/multi-select/README.md
10. src/lib/components/form-elements/password-field/README.md
11. src/lib/components/form-elements/pin/README.md
12. src/lib/components/form-elements/radio/README.md
13. src/lib/components/form-elements/range/README.md
14. src/lib/components/form-elements/select/README.md
15. src/lib/components/form-elements/text-area/README.md
16. src/lib/components/form-elements/time-picker/README.md
17. src/math/components/math-input/README.md
18. src/cron/components/cron-selector-field/README.md

Documented symbols: none in code (documentation-only change; `src/lib/directives/form-field/form-field.directive.ts` untouched, as required).

### Deviations and flagged decisions

- None. No file outside the 18 planned paths was created or modified by this run (sibling-task changes visible in the shared checkout — `src/app/**`, `src/lib/i18n/data/*.json`, `src/harness-ui/**`, other `workdocs/ai/**` — were left untouched, per the dispatch). The raw audit diff vs base therefore contains sibling paths; this task's own diff is the 18 files only, confirmed by the commit (`18 files changed, 21 insertions(+)`).
- Note: the planner pass predicate "`git diff 6dab94c4 -- src ':(exclude)src/**/README.md'` is empty" cannot hold in the shared checkout because sibling tasks changed `src` paths (app models, i18n data, harness-ui). Verified instead that none of those paths belongs to this task and that `src/lib/directives/form-field/form-field.directive.ts` is unchanged in both the working tree and the commit.

### Docs audit (verbatim)

`evidence/after-docs-audit.txt`:

```
# after-docs-audit — TICKET-15-12-2026-04 implementer, 2026-12-15T22:09:56-03:00, HEAD 1b70d62b
command: for f in <18 files>; do grep -q '\[attr\.hidden\]' "$f" && grep -q '\[hidden\]' "$f" || echo "MISSING: $f"; done
result: no MISSING lines (pass)
```

### Gates (verbatim)

- `npm run test:fast -- --include='lib/directives/form-field/**/*.spec.ts' --include='lib/directives/form-selector-field/**/*.spec.ts'` → `Test Files  2 passed (2)` / `Tests  70 passed (70)`, exit 0 (baseline: 2 files / 70 tests).
- `rtk proxy npm run lint` → `All files pass linting.`, exit 0 (baseline: exit 0).
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → `TypeScript: No errors found`, exit 0 (baseline: exit 0).
- `npx tsc -p tsconfig.spec.json --noEmit` → `TypeScript: No errors found`, exit 0 (baseline: exit 0).

### Commits

- `dd3c0d35` on `task/BUG-15-12-2026-02` — `DECAF-26 docs(components): document the [hidden] trap and the [attr.hidden] host pattern`, body first line `TICKET-15-12-2026-04 - plain [hidden] binding is swallowed by the form-field hidden model input`, last body line `Status: in review`; only the 18 documentation paths; no co-author or attribution lines. Not pushed (per dispatch). Lefthook pre-commit updated `graphify-out/` as expected; unrelated files not staged.

### Scenario result

Pass. All 18 files name the `[hidden]` trap and the `[attr.hidden]` pattern (audit with no `MISSING` lines, saved in `evidence/after-docs-audit.txt`); no source change; gates identical to baseline.

Summary: 18 documentation files updated with the canonical `[hidden]`/`[attr.hidden]` gotcha (1 skill + 17 descendant READMEs), commit `dd3c0d35`, all four gates green at baseline values, no deviations.

STATUS: DONE
