# Skills update 4 — library changes (camera/scanner, page fullscreen, dynamic components, storage)

Date: 2026-12-09. Scope: `workdocs/ai/skills/**` only. `decaf-angular-pages`, `decaf-angular-renderer` and
`decaf-angular-consumer-migration` were not touched (already updated for lazy route models, `ngxProviders`, single
registration; pages already documents `page: { fullscreen }`).

Sources checked: `git log --stat -15`, commits `379cf878`, `e9e332f9`, `a20bde36`, `b9d5c057`, `96495d89`, and the
files `src/lib/shared/dynamic-components.ts`, `src/lib/engine/index.ts`, `src/lib/shared/SessionRamAdapter.ts` (+ spec),
`src/lib/components/page/page.component.{ts,html,spec.ts}`, `src/lib/components/crud-field/crud-field.component.{ts,html}`,
`src/lib/directives/form-field/form-field.directive.ts`, `src/lib/shared/ValidatorFactory.ts`,
`src/camera/**`, `src/scanner/**`, `src/stories/{camera,scanner,page}.stories.ts`, `package.json`, `tsconfig.json`,
`tsconfig.lib.json`, `workdocs/jsdocs.json`.

## Files changed

| File | Change |
| --- | --- |
| `workdocs/ai/skills/decaf-angular-component/SKILL.md` | Added (no removal): "Adding a secondary entry point" (`ng-package.json`, `public-api.ts`, `tsconfig.lib.json`, `workdocs/jsdocs.json`, alias, primary-barrel imports; camera/scanner as worked example); "Wrapping an optional third-party library" (devDependencies only, consumer installs, no reference in sibling entries, `vi.mock` stub, static vs lazy distinction); barrel rule against shared/core → component import cycles with `provideDecafDynamicComponents` in `shared/dynamic-components.ts` (base four merged, exported from `engine/index.ts`); new "Known gaps / workarounds" section (crud-field `inputmode`/`autocomplete`, password pattern + `subType: 'text'` PIN, camera error paragraph). |
| `workdocs/ai/skills/decaf-angular-testing/SKILL.md` | Subset command corrected to `npm run test:all -- --include='<spec glob relative to src>'` with the spec-only glob rule (L-101); Ionic property row extended with the `ion-content.fullscreen` property read; new rows: camera media-stack fakes, optional third-party `vi.mock` stub, `SessionRamAdapter.storage` reset in `finally`. |
| `workdocs/ai/skills/decaf-angular-storybook/SKILL.md` | Import convention corrected (secondary entries import from `@decaf-ts/for-angular/<entry>`); hardware stories (camera/scanner) document their needs and treat the error state as covered; `SessionRamAdapter` persistence now names `SessionRamAdapter.storage`; page stories: `fullscreen` default `false` meaning. |
| `workdocs/ai/skills/decaf-angular-storybook/references/meta-pattern.md` | `SessionRamAdapter` backing store named (`SessionRamAdapter.storage`, `localStorage` by default). |
| `workdocs/ai/reports/skills-update-4-lib.md` | This report. |

## Skills left unchanged

- `decaf-angular-styling`: none of the six listed facts is a styling rule. (Commit `b9d5c057` replaced `bg-black`/`rgba()` mask with `gray-950` + `ring-[9999px] ring-gray-950/45` in camera/scanner themes; that is already covered by the existing token rules, so nothing new was added.)
- `decaf-angular-route-access`: no guard, `*visibleWhen` or access-rule change in the range.
- `decaf-code-smells`: scoped to templates and `theme.ts` smells; nothing new was seen and agreed (its own rule forbids adding unagreed smells).
- `decaf-angular-component/references/theme-example.md`, `decaf-angular-storybook/references/template.md`, `decaf-angular-styling/references/menu-theming.md`, `decaf-angular-route-access/references/examples.md`, `decaf-code-smells/references/card-surfaces.md`: nothing affected.

## Facts not verified (dropped or kept with a note)

- **`npm run lint` running out of memory / `NODE_OPTIONS=--max-old-space-size=8192`**: no evidence in the repository (no script, config or report mentions it) and lint was not run (heavy job, L-304). DROPPED from the skills. Also conflicts with the AGENTS.md owner rule against "extra env limits or wrappers" (see flag below).
- **Error text `Class extends value undefined is not a constructor or null` for the `providers.ts` cycle**: the cycle itself is verified (`dynamic-components.ts` `@summary`, the import chain), but no log of this exact message for this cycle was found (the only repository hit is the unrelated BUG-22-09-2026-02). Kept as the generic symptom of such cycles, as stated in the task.
- **zxing as "optional peers"**: commits `f44ca664` and `fc7c443a` describe them as optional peers; the current `package.json` has them in `devDependencies` only (no `dependencies`, `peerDependencies`, `peerDependenciesMeta`). The skills document the current state only.

## Findings outside the documentation scope

- **Camera/scanner i18n keys live in the app catalogs** (`src/assets/i18n/en.json`/`pt.json`, `camera.*`, `scanner.*`; both READMEs say so), while the owner rule (component skill, pages skill) puts component keys ONLY in `src/lib/i18n/data/*.json` (e.g. `component.calendar.*` is there). A consumer of `/camera` or `/scanner` gets raw keys unless it copies them. A TICKET is owed under `workdocs/ai/artifacts/`; not created here because this task allows writes only to skills and this report. The skills were not changed to endorse the assets placement.
- The three "Known gaps" (crud-field `inputmode`/`autocomplete`, password pattern, camera error paragraph) belong in `src/lib/components/crud-field/README.md` and `src/camera/README.md` "Gotchas" per the component skill rule; those files are under `src/**` and were not touched.

## Decisions

- DECISION FLAGGED FOR REVIEW: subset command documented as `npm run test:all -- --include='<glob relative to src>'` vs the task's `npx ng test for-angular-app --watch=false --include='<glob>'` — AGENTS.md (owner rule 2026-12-08) requires running checks through `package.json` scripts; both run the same target.
- DECISION FLAGGED FOR REVIEW: only the Subset row was converted vs converting the whole Commands table and the end-of-task chain (`npx tsc`, `npx ng lint`, `npx ng test`) to `npm` scripts — the rest of the chain predates this task and `tsc` has no script; converting it is a broader owner call.
- DECISION FLAGGED FOR REVIEW: lint OOM workaround omitted vs documenting `NODE_OPTIONS=--max-old-space-size=8192` — unverified here and it is the env wrapper AGENTS.md forbids.
- DECISION FLAGGED FOR REVIEW: known gaps recorded in a new "Known gaps / workarounds" section of `decaf-angular-component/SKILL.md` vs only in component READMEs — the task asked for the skill; the owner rule asks for READMEs, which are out of the allowed paths.
- DECISION FLAGGED FOR REVIEW: the optional third-party pattern is described as "separate entry + devDependency only + consumer installs, static import" vs folding it into the existing "load lazily" rule — the scanner imports `ZXingScannerModule` statically; the two patterns are different and both stay.
- DECISION FLAGGED FOR REVIEW: `decaf-angular-component` rows "a component that materializes other components declares them in its own providers" / "the host page declares the hosted dynamic component in the page providers" left as they are vs aligning them with the pages skill rule "Library components are never listed" — registration was declared out of scope ("do not redo that") and the owner's wording in that file may only be added to.
- DECISION FLAGGED FOR REVIEW: the `Class extends value undefined` message kept in the cycle rule vs dropped — task states it; cycle verified, exact message not reproduced.
