# REPORT — BUG-15-12-2026-02

**Base commit:** 6dab94c4e9c09377a862b97d164380aa41b5cf9f

## Playbook: bug-fix

Route: existing open bug artifact `workdocs/ai/artifacts/BUG-15-12-2026-02-component-class-names-get-numeric-suffix.md` (no new artifact written). The failure spans more than 4 files and the artifact's own hypothesis was disproved, so `bug-fix` applies rather than `small-fix`.

## Hypotheses

- **H1 (artifact): duplicate same-name registration produces the `2` suffix.**
  **Dropped.** The failing assertion is not an identity mismatch between two registrations: `expect(model.ngxProviders).toEqual(list)` passes, and `boot.has(component)` is `true` for the entries the contract requires to be outside the boot barrel. The numeric suffix is esbuild's class-expression name inside lazy `__esm` chunk wrappers (`DcfSectionComponent = class DcfSectionComponent2`, while its Angular debug metadata still says `className: "DcfSectionComponent"`); the bundle contains only one copy of the module and the boot barrel imports the same chunk. Evidence: `evidence/suffix-analysis.txt`, `evidence/before-test-app.log`.
- **H2: `f73ce139` exported `DcfSectionComponent` and `DcfCrudWizardComponent` from the boot barrel, while route models still list them in `ngxProviders`.**
  **Confirmed.** `src/lib/components/index.ts:15,70` exports both (added by `f73ce139`, resolution of BUG-15-12-2026-01). The contract `src/app/models/ngx-providers.spec.ts` requires `ngxProviders` to contain only components outside that barrel. Exactly the 12 files listing `DcfSectionComponent` and/or `DcfCrudWizardComponent` fail; the models that list only non-barrel components pass. `dynamic-components.ts` imports from `../components`, so the boot barrel is evaluated at boot and both `@Dynamic()` registrations run.
- **H3: the renderer failure in the artifact (`RendererSpecItemComponent2`) is part of the same defect.**
  **Dropped at head.** The artifact's repro command passes 17/17 at head (`evidence/head-renderer-spec.log`); the spec file is unchanged since `26f0d9e0`. The handoff records the full library suite passed at head. Only the app suite (`ngx-providers.spec.ts`) still reproduces.
- **H4: `26f0d9e0` (add-properties) introduced the issue.**
  **Dropped.** The add-properties component is unrelated to the two boot-barrel exports; the modeled lists only fail after the barrel membership changed in `f73ce139`.

## Decision

Choose **P2 — at the boundary**: update the 12 route model/form declarations to drop the now boot-served `DcfSectionComponent`/`DcfCrudWizardComponent` entries (removing the property and imports where the list becomes empty), update `ngx-providers.spec.ts` expectations, and correct the stale documentation that still says `section`/`crud-wizard` are outside the boot barrel. Proposals are in `evidence/PROPOSALS.md`; the planner ran on a subagent entry, so it wrote the three proposals itself.

P1 was rejected because it weakens the contract instead of fixing stale declarations; P3 is optional tooling beyond this fix. P2 preserves BUG-15-12-2026-01's approved public exports and the owner rule "never list what is already served by the boot barrel". `DECISION FLAGGED FOR REVIEW: update the route models' ngxProviders vs revert the section/crud-wizard boot-barrel exports — BUG-15-12-2026-01 deliberately exposed both components to consumers, so the boot barrel is the source of truth and the app lists/docs are the stale side.`

## Baseline gates

- `npm run test:app` — **EXIT 1** (reproduction): 1 failed file, 74 passed; 12 failed tests, 427 passed (75 files, 439 tests). Failures are exactly the 12 boot-barrel contract cases in `src/app/models/ngx-providers.spec.ts:97`. Output: `evidence/before-test-app.log`.
- `npm run test:fast -- --include='src/lib/components/renderer/renderer.component.spec.ts'` — **EXIT 0**: 17 passed (`evidence/head-renderer-spec.log`). This is the artifact's first repro command and it passes at head.
- `rtk proxy npm run lint` — **EXIT 0**: "All files pass linting." (`evidence/baseline-lint.log`).
- Typecheck: no `typecheck` script exists in `package.json`; the Angular Vitest builder compiles the touched app spec graph, and `npm run lint` type-aware lint passes.
- Full library suite: not rerun in parallel with the other planners; the handoff records `npm run test:fast` 547/547 test files passed at head. The touched surface is app models/spec and docs.

## Throughput

Sequential, single implementer; no parallel batch (the model files and shared spec/docs overlap the same contract). No worktree/branch action by the planner.

## Files to change

- src/app/models/ngx-providers.spec.ts
- src/app/models/BarcodePageModel.ts
- src/app/models/ChartsPageModel.ts
- src/app/models/CodeEditorPageModel.ts
- src/app/models/CronSelectorPageModel.ts
- src/app/models/FeatureFlagsPageModel.ts
- src/app/models/GanttPageModel.ts
- src/app/models/KanbanPageModel.ts
- src/app/models/MathPageModel.ts
- src/app/models/ScrumPageModel.ts
- src/app/models/StoryboardPageModel.ts
- src/app/models/UserRequestPageModel.ts
- src/app/forms/SteppedForm.ts
- src/lib/components/section/README.md
- workdocs/ai/skills/decaf-angular-pages/SKILL.md
- workdocs/ai/skills/decaf-angular-pages/references/route-declaration-variants.md
- workdocs/ai/LESSONS.md

## Complexity
- Score: 4
- Justification: mechanically updates 12 route model declarations, one contract spec and four stale docs (17 files), zero one-way doors, isolated to app registration lists with a deterministic failing contract suite as proof.

## Tokens

- planner: not available

## Implementer — what changed and why (P2)

Removed `DcfSectionComponent` and `DcfCrudWizardComponent` from every route model/form
`static ngxProviders` list, because `f73ce139` exported both from the boot barrel
`src/lib/components/index.ts`, which `dynamic-components.ts` evaluates at boot. Implementing the
chosen proposal only; no re-investigation.

- Models keeping a list (9): `BarcodePageModel`, `ChartsPageModel`, `CodeEditorPageModel`,
  `CronSelectorPageModel`, `GanttPageModel`, `KanbanPageModel`, `MathPageModel`,
  `ScrumPageModel`, `StoryboardPageModel` — dropped the `DcfSectionComponent` entry, its
  now-unused import and the now-false "`section` ... outside the boot barrel" JSDoc claims.
- Models/forms left with no list (3): `FeatureFlagsPageModel`, `UserRequestPageModel`,
  `SteppedForm` — deleted `static ngxProviders`, its JSDoc and both component imports.
- `src/app/models/ngx-providers.spec.ts`: removed the two components from the affected
  `EXPECTED` lists; removed `FeatureFlagsPageModel`, `SteppedForm` and `UserRequestPageModel`
  from `EXPECTED` and added an `it.each` asserting those three carry neither `providers` nor
  `ngxProviders` (extending the `CalendarPageModel` no-list assertion).
- Docs updated so they no longer say `section`/`crud-wizard` are outside the boot barrel:
  `src/lib/components/section/README.md` (gotcha), `workdocs/ai/skills/decaf-angular-pages/SKILL.md`
  (two mentions), `workdocs/ai/skills/decaf-angular-pages/references/route-declaration-variants.md`,
  and a `Superseded (2026-12-15, BUG-15-12-2026-02)` note appended to L-305 in
  `workdocs/ai/LESSONS.md` (history intact).
- Library barrel exports and the boot-barrel contract assertion untouched.

Documented symbols updated (JSDoc only, no behavior): the `static ngxProviders` doc comments of
`ChartsPageModel`, `CodeEditorPageModel`, `CronSelectorPageModel`, `GanttPageModel`,
`KanbanPageModel`, `MathPageModel`, `StoryboardPageModel`.

### Deviations

- No separate `test(...)` reproduce commit: the existing spec `src/app/models/ngx-providers.spec.ts`
  already fails for the intended reason at the base commit (planner baseline,
  `evidence/before-test-app.log`), per the prompt's existing-test note. Its expectations were
  updated inside the fix commit.
- First `npm run test:app` attempt failed to compile: I had removed the spec's `SteppedForm`
  import while the new no-list assertion still uses it. Re-added the import; second run green.
  The failed run was overwritten in `evidence/after-test-app.log` by the passing one.

### DECISION FLAGGED FOR REVIEW

None new. Files changed are exactly the 17 in the prompt's list. Unrelated uncommitted changes
from another live session (`.github/scripts/check-graph-storybook-coverage.mjs`,
`src/harness-ui/ai/i18n.spec.ts`) were left untouched and are NOT part of this task's commits.

## REPRO before/after (verbatim)

Before (`npm run test:app`, base `6dab94c4`, `evidence/before-test-app.log` tail):

```
 Test Files  1 failed | 74 passed (75)
      Tests  12 failed | 427 passed (439)
```

After (`npm run test:app`, `evidence/after-test-app.log` tail):

```
 Test Files  75 passed (75)
      Tests  439 passed (439)
```

After (`npm run test:fast -- --include='src/lib/components/renderer/renderer.component.spec.ts'`,
`evidence/after-renderer-spec.log`): exit 0, `1 passed (1)` file, `17 passed (17)` tests.
After lint (`rtk proxy npm run lint`, `evidence/after-lint.log`): exit 0, "All files pass linting."

## Gates (after fix)

- `npm run test:app` — EXIT 0: 75 files passed, 439 tests passed. (`evidence/after-test-app.log`)
- `rtk proxy npm run lint` — EXIT 0. (`evidence/after-lint.log`)
- `npm run test:fast -- --include='src/lib/components/renderer/renderer.component.spec.ts'` —
  EXIT 0, 17 passed. (`evidence/after-renderer-spec.log`)
- Typecheck: no `typecheck` script exists; the Vitest builder compiled the touched spec graph and
  lint (type-aware) passes.

## Tokens

- planner: not available
- implementer: not available
