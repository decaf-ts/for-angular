# Upstream visibility fix (DECAF-895) analysis

Date: 2026-12-09. Scope: analysis only. No repository file changed except this one.

- Upstream: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch `DECAF-26_newForAngular`, HEAD `d82314ac`.
  The relevant commits are `74c693d0` and `3af7b99c` (on top of `ffdec3c4`).
- Ours: `/home/demerson/development/saaskit/angular` at `503b9d09`.
- Evidence method: `git diff ffdec3c4 HEAD` in upstream, and a read of the `@decaf-ts/ui-decorators@1.5.0` dist.
  The 1.5.0 dist was unpacked with `npm pack` in the scratchpad.
  The comparison baseline is the installed `node_modules/@decaf-ts/ui-decorators` (1.4.0).
- Nothing was run against 1.5.0. Every behavior claim about 1.5.0 below comes from reading its dist, not from a test run.

## 0. Headline

1. **1.5.0 silently breaks AD-024.**
   - The 1.5.0 engine deletes authored `props.hidden` from all of its output:
     - element props
     - `@uichild` merged props
     - the class/child decorator branch
     - `globalProps`
   - Our AD-024 branch reads exactly that key.
   - Result: after the bump, a `@hideOn(CREATE)` field on UPDATE becomes an editable control (upstream Variant-B). Nothing throws.
   - This is an owner decision (Q1). It is not an implementation detail.
2. **Removing `tests/visibility-contract/**` is forced, not optional.**
   - 1.5.0 no longer exports `visibility-contract.js`.
   - So `UI_VISIBILITY_CONTRACT_VERSION`, `UI_VISIBILITY_CONTRACT_FIXTURE_PATH` and `UI_VISIBILITY_CONTRACT_FIXTURE_HASH` no longer exist.
   - `contract-fixture.visibility.spec.ts` imports them by name.
   - `npm test` bundles `tests/**` into the one test build. A missing named export can fail the whole bundle, not just C15.
3. **The dependency set is compatible.**
   - The 1.5.0 `dependencies` are byte-identical to 1.4.0: `core ^1.1.0`, `db-decorators ^1.0.0`, `decoration ^1.0.0`, `decorator-validation ^1.26.1`, `logging ^1.0.0`.
   - Our pins and installed versions already match these (1.1.0 / 1.0.0 / 1.0.0 / 1.26.1 / 1.0.0).
   - The other consumers in our tree declare `^1.2.0`, which 1.5.0 satisfies: `as-graph` and `integrations`.
   - L-253 is satisfied: only `ui-decorators` moves, and upstream moved only it too.

## 1. `@decaf-ts/ui-decorators` 1.5.0 vs 1.4.0

| Topic | 1.4.0 (installed) | 1.5.0 | Evidence |
| --- | --- | --- | --- |
| `ResolvedFieldDefinition` export | yes, `props.visibility: UIVisibilityProps` required | yes; adds `children?: ResolvedFieldDefinition<T>[]` (recursive typing) | `lib/types/ui/types.d.mts:60-64` (1.5.0), `:68-70` (1.4.0) |
| Resolved visibility shape | `props.visibility = { hidden: boolean }` | same | `types.d.mts` `UIVisibilityProps` |
| Authored `props.hidden` on output | kept verbatim (array/bool/string/mapper) | **deleted** (`delete props["hidden"]` in 5 places) | `lib/esm/ui/Rendering.js` diff hunks at ~289, ~403, ~453, ~510, ~536 |
| `hideSatisfied` on definition / props | emitted as `!visibility.hidden` | **removed** from output (type remains only on `UIVisibilityResolution`) | Rendering.js diff (lines 297, 406-411, 532, 542 of 1.4.0) |
| `renderSatisfied` | emitted | still emitted (unchanged) | Rendering.js |
| Visibility contract module | `visibility-contract.js` exported (`UI_VISIBILITY_CONTRACT_VERSION = 2`, fixture path/hash) | **file and export removed** | `lib/esm/ui/index.js` (line 10 gone) |
| Contract fixture JSON | not in the tarball (verification F1) | not in the tarball | `find` over both packages |
| Gate guard | throws only for `@hideOn` without `@uielement`: `@uielement no found in "x"...` | throws for **any** visibility gate (`hasHiddenMetadata` or `getVisibilityGates`) without `@uielement` **or** `@uichild`: `No @uielement or @uichild found in "x"...` | Rendering.js ~339 |
| `case UIKeys.RENDER_IF:` in the decorator switch | present, falls through to `break` with the gates key | removed | Rendering.js ~516 (1.4.0) |
| `includeHidden` | documented on `FieldProperties` | same (`types.d.mts:143-147`) | - |
| `@hideOn` metadata | `writeVisibilityMetadata(..., UIKeys.HIDDEN, operations)` | same, still readable via `getUIAttributeKey(prop, UIKeys.HIDDEN)` (exported) | `lib/esm/ui/decorators.js:63-67`, `ui/visibility.js:48-51`, `ui/utils.js:19` |

Notes on the table:

- **RENDER_IF.** In 1.4.0 `renderIf(...)` is only `showFor(...)`, so nothing writes a decorator entry under `RENDER_IF`.
  - The removed `case` was therefore dead. `@renderIf` behaves like `@showFor` in both versions.
  - This is low risk, and inferred from the dist only.
- **Gate guard.**
  - Risk: `@hideFor`, `@showFor`, `@renderIf` or `@hidden` on a property with no `@uielement`/`@uichild` used to render. Under 1.5.0 it throws.
  - The models in `src/app/models` use `@hideOn` only, and 1.4.0 already required `@uielement` there.
  - Spec fixtures were not fully audited. A full `npm test` after the bump is the proof.
  - New capability: `@uichild` plus a gate now works. In 1.4.0 it threw.

Behavior of a field hidden without `includeHidden`:

- The engine still resolves `props.visibility.hidden = true` and lets consumers decide.
- Our skip logic (`resolveDefinitionVisibility` → `shouldSkip`) is ours and does not change.
- Upstream (layout/engine) still creates hidden fields. That divergence stays (Decision row "Resolved `visibility.hidden` and `includeHidden`").

Behavior of `@hideOn(CREATE)` (AD-024):

- 1.5.0 still resolves `visibility.hidden` per operation correctly: `true` on CREATE, `false` on UPDATE.
- It no longer carries the authored array that AD-024 uses to decide "read-only outside CREATE".

## 2. File by file

Our engine and the upstream engine are structurally different:

- Ours: `renderNode`, `materializeDefinition`, `prepareChildren`, and `resolveDefinitionVisibility` in `src/lib/shared/helpers.ts`.
- Upstream: a single `createComponent` path with an inline `inheritedHidden`.

So upstream hunks are ported by intent, never applied as patches.

### 2.1 `src/lib/engine/NgxRenderingEngine.ts`

| Upstream change | Ours today | Bring? |
| --- | --- | --- |
| Import `ResolvedFieldDefinition`, drop `FieldDefinition` | `getDecorators(): FieldDefinition<...>` (~line 1133) | Bring. Return `ResolvedFieldDefinition<AngularFieldDefinition>` from `getDecorators`; keep `this.definitionModel(model)` (ours, array `@uichild`, Decision row). |
| Remove `assertResolvedVisibility` + its call in `getDecorators` (and in the render path) | present at ~1138-1160, called from `getDecorators` | Bring (remove). It is the only dev-only runtime branch; the type now guarantees the boolean. Callers of `getDecorators` with hand-built definitions are unaffected (not asserted). |
| Drop `isDevelopmentMode` import | imported at line 90, used at 1148 and 1355 | Bring after both uses go. |
| Unmapped-props log `warn` + `isDevelopmentMode()` -> `debug` always | line 1355 | Bring. |
| `inputs.visibility.hidden` read directly | we go through `resolveDefinitionVisibility` (`shouldSkip` / `shouldRenderHidden`) | Keep ours. Our helper encodes `includeHidden` inheritance and the skip rule (documented divergence). |
| (implicit) authored `props.hidden` is gone | AD-024 branches at 825-834 (`prepareChildren`) and 904-911 (`renderNode`) read `child.props.hidden` / `inputs['hidden']` | **Owner question Q1.** Under 1.5.0 both branches become dead: `hidden` is always `undefined`. |

Risks:

- Removing the assertion loses the fail-fast on stale builds. This is acceptable because the type now carries the guarantee.
- AD-024 silently regresses unless Q1 is answered first.

### 2.2 `src/lib/components/layout/layout.component.ts` (+ spec)

| Upstream | Ours |
| --- | --- |
| `isHidden(child: { props: ResolvedFieldDefinition<AngularFieldDefinition>['props'] })` returns `child.props.visibility.hidden` (no optional chaining) | `isHidden(child: KeyValue)` returns `isDefinitionVisibilityHidden(child?.props)` (line ~237); `buildRows` filters through `resolveDefinitionVisibility` |

- **Recommendation: keep ours.**
  - Our layout children can be hand-authored. They come from `crud-form`/`fieldset` publication, `props.children` passthrough, and stories, and they may lack `visibility`.
  - Upstream's non-optional read throws there.
  - Optional: tighten the parameter type to `{ props?: ... }` for documentation only.
- Spec: upstream removed the "missing/undefined visibility is visible" cases.
  - Our C14 and our layout cases deliberately keep them.
  - Bring only the renamed titles (drop "contract v2").

### 2.3 `src/lib/utils/helpers.ts` -> ours `src/lib/shared/helpers.ts`

- Upstream: `isDevelopmentMode(_context?) { return isDevMode(); }` plus `@deprecated`.
- Ours, at line ~124: the window `ENV`/hostname heuristic, plus a local fix for a missing `CONTEXT`.
- **Bring**: delegate to `isDevMode()` and keep the signature.
- Before changing it, grep for callers outside the engine. The grep found only the engine. After 2.1 it has no callers in `src/lib`, but it is public API, so keep the export.

Also in `helpers.ts` (ours only):

- `resolveDefinitionVisibility` has the fallback `!hasResolvedVisibility && definition.hideSatisfied === false`.
- 1.5.0 never emits `hideSatisfied`, so this fallback is dead for engine output.
- It is still reachable for hand-authored definitions, as in verification example E3.
- **Owner question Q3**: keep it for hand-authored input, or drop it with its JSDoc and the `IDefinitionVisibility.isBooleanHidden` wording.

### 2.4 `src/lib/engine/visibility.spec.ts`

- The upstream file (760 lines, Jest) and ours (637 lines, Vitest, C12-C14 titles) are different suites. Do not copy the upstream file.
- Upstream changes to mirror:
  - Assertions on `props.hidden` arrays become `toBeUndefined()`.
  - Every `hideSatisfied` assertion is dropped.
- Ours:
  - **C12** UPDATE half (`fieldOf(...,'hiddenField').readonly() === true`, `type TEXT`) depends on AD-024. It fails after the bump unless Q1 = keep, with a metadata read.
  - **C13** is unaffected.
  - **C14** uses a hand-built definition with `hidden: true`. It still passes, and it still proves the reader ignores authored `hidden`.

### 2.5 Other specs that break under 1.5.0 (ours)

- `src/lib/engine/contract/ui-decorators-contract.spec.ts:314-331`: `props.hidden` equal to `[CREATE]` on CREATE/UPDATE/guest. After the bump it becomes `toBeUndefined()`, as upstream did.
- `src/app/pages/feature-flags/feature-flags.page.spec.ts`:
  - `:26`: drop `hideSatisfied?` from the local `ChildDefinition` (upstream did).
  - `:316`: `expect(deleteField.props.hidden).toEqual(['delete'])` becomes `toBeUndefined()`.
  - `:315`: the comment becomes "@hideOn resolves into visibility.hidden; authored `hidden` is never emitted" (upstream wording).
- `src/app/handlers/FeatureFlagsHandler.spec.ts:90`: the test title mentions "boolean props.hidden". Read its body after the bump. It was not inspected line by line here.
- `src/lib/engine/contract/operation-visibility-contract.spec.ts`: imports `hideOn, uielement, uihandlers, uilayout, uilayoutprop` only, and not the contract constants. Its AD-024-sensitive assertions must be re-run after the bump.
- `tests/visibility-contract/*`: see section 3.

### 2.6 `package.json`

| Item | Upstream | Ours | Action |
| --- | --- | --- | --- |
| `@decaf-ts/ui-decorators` | `^1.5.0` in peer (line 391), deps override `$@decaf-ts/ui-decorators` | `^1.4.0` at lines 131, 326 (+ override 246) | Bump both to `^1.5.0`; `npm install` regenerates `package-lock.json` (owner-run). |
| `test:visibility-contract`, `test:visibility-contract:compat`, `contract:parity`, `contract:compat` | removed | lines 78-81 | Remove (section 3). |
| `scripts/ui-decorators-parity.mjs`, `scripts/ui-visibility-contract-compat.mjs` | removed | present | Remove. `scripts/build-icons-sprites.mjs` stays. |
| `@decaf-ts/for-testing`, `@decaf-ts/utils` | moved inside devDependencies (sort only) | already at lines 139, 142 | Nothing. |
| `version` 1.2.2 -> 1.3.0 | upstream release bump | - | Not ours to bump (owner, Q5). |
| `jest.config.ts` ignore of `/tests/visibility-contract` | removed | n/a (Vitest) | Nothing. |
| `.github/workflows/visibility-contract-compat.yaml`, `publish-on-release.yaml` contract job | removed | none here | Nothing. |

### 2.7 Docs sources

- `workdocs/5-HowToUse.md:37`: remove `test:visibility-contract` from the scoped-suites list. `README.md` is generated, so do not edit it.
- Upstream's long "contract v2" section in its `workdocs/5-HowToUse.md` does not exist in our short file.
  - Optional: add a 3-line "Visibility" note: the engine resolves `props.visibility.hidden`, authored `hidden` is input only, and `includeHidden` opts in.
- `workdocs/tutorials/For Developers.md` does not exist here. N/a.
- Docs outside `workdocs/` that mention contract v2 or `hideSatisfied`. Owner-facing; propose wording only:
  - `workdocs/ai/project/instructions.md`: the Decision row "Resolved `visibility.hidden` and `includeHidden`" cites `ui-decorators 1.4.0`, the class `hideSatisfied` fallback, AD-024 and `tests/visibility-contract/*.spec.ts`.
  - Skills (`decaf-angular-renderer` references) and component READMEs. Grep `contract v2|hideSatisfied|visibility-contract` under `workdocs/ai/skills` and `src/lib/**/README.md`.
  - JSDoc in `helpers.ts` (`IDefinitionVisibility`, `resolveDefinitionVisibility`) still says "contract-v2".

## 3. `tests/visibility-contract/**`, the script, and spec checks

Following upstream means removing the folder. This is forced by 1.5.0, as stated in section 0 point 2.

| Our file | Fate under 1.5.0 |
| --- | --- |
| `contract-fixture.visibility.spec.ts` | Imports removed constants; already `describe.skip` (F1). Delete. |
| `dependency-proof.spec.ts` | Asserts `UI_VISIBILITY_CONTRACT_VERSION === 2` and fixture hash. Delete. |
| `packed-package-proof.spec.ts` | Packed-tarball proof for the removed compat gate. Delete. |
| `layout-template.visibility.spec.ts` | The only live assertion C15 relies on (hidden column absent without `includeHidden`, present with `dcf-hidden` with it). **Move** its cases into `src/lib/components/layout/layout.component.spec.ts` (or `visibility.spec.ts`) before deleting the folder, so the AC 15 layout claim keeps a proof. Check it does not import the removed constants (grep found none). |

Proposed edits for the spec files. These are proposals only; nothing has been edited.

`workdocs/ai/specs/features/upstream-handover-prep/plan.md`:

- Line 18-19 (context): append "Upstream then moved to `^1.5.0` (DECAF-895, `74c693d0`), which also strips authored `props.hidden` and `hideSatisfied` from engine output and drops the visibility contract module."
- Line 45-46 (wave 1 item 3): drop "and `tests/visibility-contract` (new) under Vitest with our behaviour".
- Mermaid line 55: `N3[3. src/lib]`.
- Line 83 (Door 2 row): `ui-decorators ^1.5.0`; remove "(and the class `hideSatisfied`)" if Q3 = drop. Rewrite the AD-024 exception per Q1. Either:
  - "read from `@hideOn` metadata, not props", or
  - "removed: Variant-B, fields declare `readonly: true`".
- Line 118 (S3 title): `ui-decorators 1.5.0`.
- AC 11: `^1.5.0`.
- AC 12 sub-bullet: replace "`props.hidden = ['create']`, `visibility.hidden = false`" with "`@hideOn(CREATE)` metadata, `visibility.hidden = false`" (Q1 = keep), or rewrite to the Variant-B outcome (Q1 = drop).
- AC 15: replace with "The layout SHALL omit a hidden column without `includeHidden` and render it with `dcf-hidden` with it (proved in `src/lib`)". Alternative: delete AC 15 and fold that claim into AC 12/13.
- Line 162 (fixture packaging bug row): delete. The fixture and contract no longer exist upstream.

`workdocs/ai/specs/features/upstream-handover-prep/checks.md`:

- C11: change the regex `^\^1\.4\.` to `^\^1\.5\.`, and the title to `^1.5.0`.
- C12: keep the proof command. Retitle per Q1.
  - The spec body changes only if Q1 = drop. Then the UPDATE half asserts an editable control, and the model declares `readonly: true` where wanted.
- C15: the proof becomes `npm run test:all -- --include='src/lib/components/layout/layout.component.spec.ts' --filter='C15'`. Use whichever file receives the moved cases. Titles start with `C15`.
- Line 88-89 coverage table: `visibility-contract` C15 moves to "layout spec C15".
- Line 114 (owner/paths row): drop `tests/visibility-contract/**`.

`workdocs/ai/specs/features/upstream-handover-prep/verification.md`:

- This file is the Verifier's output. Do not hand-edit its verdict.
- Close F1 as "obsolete: upstream removed the contract suite in 1.5.0 (`74c693d0`)" in the Closed column on the next verify round, after C15 is re-proved.

## 4. Recommendation (ordered)

The gates use package scripts only. Run one heavy job at a time (L-304).

1. **Owner answers Q1-Q5 below.** Nothing else starts before Q1.
2. **Dependency bump.**
   - Files: `package.json`. Set `@decaf-ts/ui-decorators` to `^1.5.0` at lines 131 and 326, and drop the scripts at lines 78-81. Then run `npm install` (lock).
   - Delete `scripts/ui-decorators-parity.mjs` and `scripts/ui-visibility-contract-compat.mjs`.
   - Gate: C11 (updated regex) and `npm ls @decaf-ts/ui-decorators` resolves to one version.
3. **Tests folder.**
   - Move the `layout-template.visibility.spec.ts` cases into the layout spec as `C15 ...`, then delete `tests/visibility-contract/`.
   - Gate: `npm run test:all -- --include='src/lib/components/layout/layout.component.spec.ts'`.
4. **Engine and helpers.**
   - In `NgxRenderingEngine.ts`: `getDecorators` returns `ResolvedFieldDefinition`; remove `assertResolvedVisibility`; the unmapped log becomes `debug` with no dev check; remove the `isDevelopmentMode` import.
   - In `shared/helpers.ts`: `isDevelopmentMode` returns `isDevMode()`, with `@deprecated`. Remove the `hideSatisfied` fallback per Q3. Fix the "contract-v2" JSDoc wording.
   - Handle AD-024 per Q1:
     - Keep: replace the `props.hidden` reads at 825-834 and 904-911 with a read of the `@hideOn` metadata through the session model class: `Metadata.get(owner, getUIAttributeKey(name, UIKeys.HIDDEN))`.
     - Drop: delete both branches and add `readonly: true` to the `@uielement` of `CategoryModel:47`, `Account:49`, `NoOperationDemoModel:22` and `HandlersDemoModel:46`, if they must stay read-only.
   - Gates: `npm run build:lib`, then `npm run test:all -- --include='src/lib/engine/**/*.spec.ts'`.
5. **Specs.**
   - Update `ui-decorators-contract.spec.ts:314-331`, `feature-flags.page.spec.ts:26,315-316`, and `visibility.spec.ts` C12 (per Q1).
   - Re-check `FeatureFlagsHandler.spec.ts` and `operation-visibility-contract.spec.ts`.
   - Gate: `npm test` (full).
6. **Docs.**
   - `workdocs/5-HowToUse.md:37`.
   - Owner-approved wording for `instructions.md` Decision row and AD-024 text.
   - Skill references, and JSDoc grep for "contract v2".
   - Gates: `npm run lint`, `npm run storybook:build`, and `npm run docs` (owner/CI only, per instructions).
7. **Spec files.**
   - Apply the plan.md and checks.md edits in section 3.
   - Then run a new spec-lean verify round, which closes F1 as obsolete.
8. **Upstream-like checks.**
   - `npm run build:prod`.
   - Browser check of an UPDATE page with a `@hideOn(CREATE)` field (for example `/Categories`, `createdAt`), done by the owner (L-118).

## Owner questions

- **Q1 (blocking).** AD-024 under 1.5.0. Which path?
  - (a) Keep AD-024 by having the engine read the `@hideOn` operations from model metadata (`getUIAttributeKey(prop, UIKeys.HIDDEN)`), not from props. This is a local divergence that upstream does not have.
  - (b) Adopt upstream Variant-B. Delete both AD-024 branches and declare `readonly: true` explicitly on the 4 `@hideOn(CREATE)` models.
  - This was "pending discussion with Tiago" (`INCLUDE-HIDDEN.md`). Upstream's 1.5.0 now makes (b) the native behavior.
- **Q2.** C15 / AC 15.
  - (a) Keep the layout claim and move its proof into `src/lib`.
  - (b) Delete AC 15 entirely. The layout skip is already covered by C12/C13.
- **Q3.** `resolveDefinitionVisibility`'s class `hideSatisfied: false` fallback. 1.5.0 never emits it. Keep it for hand-authored definitions, or drop it?
- **Q4.** Layout `isHidden`. Keep our tolerant reader, which is the recommendation, or align with upstream's non-optional read, which throws on hand-authored children without `visibility`?
- **Q5.** The upstream package `version` 1.2.2 -> 1.3.0. Mirror it now, or leave the version to the final upstream-overwrite step?
