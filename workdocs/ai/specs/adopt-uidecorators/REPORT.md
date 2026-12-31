# Report: for-angular adopts the code moved into @decaf-ts/ui-decorators

**Repository:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular` (branch `DECAF-26_newForAngular`)
**Prompt:** ai-memory page `prompts/fa-adopt-uidecorators-s1.md` (page_id `01a2ccd5-7fee-7237-9421-3b1dbf1376e4`, not truncated)
**Installed package:** `@decaf-ts/ui-decorators@1.8.3-2` (range raised to `^1.8.3-2` in `package.json` `devDependencies` and `peerDependencies`; root `package-lock.json` spec entries synced, and the npm-updated `package-lock.json` committed).

## Removed (local duplicates)

- `src/lib/engine/uidecorators/utils.ts` — `parseValueByType` now imported from `@decaf-ts/ui-decorators`.
- `src/lib/engine/uidecorators/DecafComponent.ts` — base class and callback helpers now imported from `@decaf-ts/ui-decorators`.
- `src/lib/engine/uidecorators/constants.ts` — `ActionRoles`, `RouteKeys`, `RouteActivationHandlerKeys`, `DEFAULT_INHERIT_KEYS` now come from `@decaf-ts/ui-decorators`.
- `src/lib/engine/uidecorators/constants.spec.ts` — tested the deleted local `ActionRoles` copy alone.
- `src/lib/engine/uidecorators/DecafComponent.spec.ts` — tested the deleted local base class alone; the package's `tests/unit/decaf-component.test.ts` owns that coverage.

## What stayed in `src/lib/engine/uidecorators/` and why

The folder is kept as the thin Angular-narrowing layer over the package (it is not empty; the
Angular-specific typing needs a home):

- `decorators.ts` — thin wrappers delegating to the package `uiroutes`, `uipage`, `uiguard`,
  `uicanactivate`, `uicanactivatechild`, `uicanmatch`, `uicandeactivate`; narrows the handler to
  Angular `CanActivateFn`/`CanActivateChildFn`/`CanMatchFn`/`CanDeactivateFn<T>` and
  `Type<Pick<DcfGuard, slot>>`, and `uipage` to the local `IUiPageConfig`.
- `interfaces.ts` — Angular-narrowed `IUiPageConfig` (local `IDcfUiRouteView`, component-typed
  `UiPageProps`) and `IUiGuardSlots` (Angular callbacks / `DcfGuard` classes); re-exports
  `IUiRoutesMetadata` and `IUiPageEntry` from the package.
- `readers.ts` — re-exports the package route readers (`uiRoutesOf`, `uiRoutePropertiesOf`,
  `uiRouteDecorationOf`, `uiPageOf`, `uiPagesOf`, `uiGuardOf`); narrows the four guard slot readers
  (`uiCanActivateOf`, `uiCanActivateChildOf`, `uiCanMatchOf`, `uiCanDeactivateOf`) to Angular
  types; keeps the typed model readers (`uiModelOf`, `uiListModelOf`, `uiPropertiesOf`,
  `uiDecorationOf`) delegating to the package `Model.uiModelOf`, `Model.uiListModelOf`,
  `Model.uiPropertiesOf`, `Model.uiDecorationOf` statics (single readers, no duplicated
  `Metadata` access).
- `types.ts` — keeps the component-typed `UiPageProps<P>` (`ComponentProp<P>`) and re-exports
  `ModelLoader`, `UiGuardHandler`, `UiGuardInheritance`, `UiGuardMetadata` from the package.
- `index.ts` — re-exports the package constants, `ActionRoles`, `parseValueByType`,
  `DecafComponent`, callback helpers and `CallbackRegistry`/`CallbackRegistrySource`, plus the
  local files above.
- `README.md` — updated to describe the package ownership and the remaining Angular layer; the
  `route-access-doc-contract.spec.ts` C21 contract still passes.
- `decorators.spec.ts`, `decoration-extensions.spec.ts` — kept (Angular route transformation /
  engine behavior over the package decorators); no assertion loosened.

`src/lib/engine/routes.ts`, `DcfGuard` and `provideDecafRoutes` stay (Angular-specific).

## Import / symbol mapping

| Former local source | Now |
| --- | --- |
| `uidecorators/utils.ts` `parseValueByType` | `@decaf-ts/ui-decorators` (`ValidatorFactory.ts` imports it directly; local barrel re-exports it) |
| `uidecorators/DecafComponent.ts` (`DecafComponent`, `CallbackRegistry`, `CallbackRegistrySource`, `resolveEvent`, `resolveHandler`, `writeRegistry`, `runRenderHooks`) | `@decaf-ts/ui-decorators` (`base.directive.ts`, `NgxRenderingEngine.ts`, `table.component.spec.ts` import directly; local barrel re-exports all) |
| `uidecorators/constants.ts` (`ActionRoles`, `RouteKeys`, `RouteActivationHandlerKeys`, `DEFAULT_INHERIT_KEYS`) | `@decaf-ts/ui-decorators` (local barrel re-exports; `shared/constants.ts` re-exports `ActionRoles` through `../engine/uidecorators`) |
| `uidecorators/decorators.ts` | Thin local wrappers over the package decorators (same export names, narrowed Angular types) |
| `uidecorators/readers.ts` route readers | Package readers via local re-export; guard slot readers narrowed locally |
| `uidecorators/readers.ts` model readers | Wrappers over package `Model.ui*Of` statics |
| `uidecorators/interfaces.ts` | Local Angular-narrowed `IUiPageConfig`/`IUiGuardSlots`; package `IUiRoutesMetadata`/`IUiPageEntry` |
| `uidecorators/types.ts` | Local `UiPageProps`; package `ModelLoader`/`UiGuardHandler`/`UiGuardInheritance`/`UiGuardMetadata` |

## Public surface

No public symbol left `public-apis.ts` / `engine/index.ts`: every former export keeps its name
through the local `uidecorators` barrel or the package re-export (`ActionRoles` and
`parseValueByType` included). Added: `UiGuardHandler` (package type re-export).
`IUiRoutesMetadata` and `IUiPageEntry` are now the package's interface types; `IUiPageConfig`,
`IUiGuardSlots`, `UiPageProps`, the guard decorators and the four guard slot readers keep the
Angular-narrowed signatures. Built root typings (`dist/lib/types/decaf-ts-for-angular.d.ts`)
expose `ActionRoles`, `DecafComponent`, `parseValueByType`, `uiModelOf` wrappers, route readers
and decorators.

## Adaptations forced by the package base class (`DecafComponent`)

The package base now owns `location` (public), `repository` (accessor), `OperationKeys`
(property) and `preview()` (method), which collided with local subclasses:

- `DcfBaseDirective`: `OperationKeys` getter became `protected override readonly OperationKeys = OperationKeys`.
- `DcfFormDirective` / `DcfModelDirective`: `location` is now a public `override` (`inject(Location)`).
- `DcfRepositoryDirective`: `get`/`set repository` are `override`.
- `DcfFieldsetComponent`: its `repository` model signal was renamed `boundRepository` with
  `{ alias: 'repository' }` (template `[repository]` and `setInput('repository', ...)` unchanged;
  internal reads use `this.boundRepository()`).
- `DcfModelBuilderComponent`: its `preview` input was renamed `previewEnabled` with
  `{ alias: 'preview' }` (template/story/setInput binding `preview` unchanged; template and
  internal reads use `previewEnabled()`), with a justified `no-input-rename` disable comment.
- `src/app/components/card-title/card-title.component.ts`: `OperationKeys` getter became the
  same property override.

## Tests and documentation

- Added `src/lib/engine/contract/uidecorators-package-adoption-contract.spec.ts`: exercises
  decorators imported directly from `@decaf-ts/ui-decorators` and read through the local readers
  and `toAngularRoutes` (key-compatibility proof), the reverse direction (local decorators read
  by package readers), the model readers over package `Model.ui*Of` statics with
  `NgxRenderingEngine.modelSupport`, the re-exported constants/reference equality, and
  `parseValueByType` month/week/time.
- `src/lib/engine/uidecorators/README.md`, `workdocs/ai/skills/decaf-angular-testing/SKILL.md`
  (deleted spec reference), `workdocs/ai/skills/decaf-angular-renderer/SKILL.md`,
  `workdocs/ai/skills/decaf-angular-route-access/SKILL.md`,
  `workdocs/ai/skills/decaf-angular-consumer-migration/SKILL.md` updated for the new package
  ownership.

## Decisions flagged for review

- DECISION FLAGGED FOR REVIEW: keep `src/lib/engine/uidecorators/` as a thin Angular-narrowing
  folder vs removing the folder and moving the narrow types/wrappers into `engine/*.ts` — the
  folder is the documented home read by the route-access doc contract (`README.md`, `interfaces.ts`)
  and keeps the Angular wrappers out of `routes.ts`/`NgxRenderingEngine.ts`.
- DECISION FLAGGED FOR REVIEW: `DcfModelBuilderComponent.preview` TS member renamed
  `previewEnabled` with alias `preview` + lint disable vs keeping a local base method-shaped
  duplicate — the package base keeps `preview` a method (plan note) and the public binding stays
  `preview`; the TS member `.preview()` (only used internally) changes.
- DECISION FLAGGED FOR REVIEW: `DcfFieldsetComponent.repository` TS member renamed
  `boundRepository` with alias `repository` vs keeping a property override — the package base
  declares a `repository` accessor, so a signal property cannot override it; the public binding
  `[repository]` stays and internal reads use `boundRepository()`.
- DECISION FLAGGED FOR REVIEW: `parseValueByType` now uses the package implementation (also
  escapes `"` and `'` in addition to `&`, `<`, `>`, and parses date-only `yyyy-MM-dd` as local
  midnight) vs keeping the stricter old local `escapeHtml` — local tests (`ValidatorFactory.spec.ts`)
  pass with the package parser; the old local parser is deleted per the task.
- DECISION FLAGGED FOR REVIEW: `shared/constants.ts` re-exports `ActionRoles` through
  `../engine/uidecorators` instead of directly from `@decaf-ts/ui-decorators` — the direct package
  re-export caused esbuild "Ambiguous import ActionRoles has multiple matching exports" in the
  root barrel (engine and shared star exports); routing through the local barrel resolves it.

## Gates (package scripts only, exact results)

- `rtk proxy npm run lint` -> PASS (`Linting "for-angular"... All files pass linting.`)
- `npm run test:fast` -> PASS (`Test Files 394 passed (394); Tests 7252 passed | 27 skipped | 1 todo (7280)`). First run before `build:lib` failed only the two package specs that need `dist/lib` (`tests/package/bundle-isolation.spec.ts`, `tests/package/bare-host-install-hygiene.spec.ts`, both `dist/lib/package.json` ENOENT); both passed after `build:lib` and the final full run passed.
- `npm run build:lib` -> PASS (`Built Angular Package ... dist/lib`; exit 0).
- `npm run build:prod` -> PASS (exit 0; warnings only: `isolatedModules` notice, NG8113 unused `TranslatePipe`/`IonRouterOutlet`, gantt SCSS budget, CommonJS deps. `patch-env:prod` modified `src/environments/environment.ts`; reverted and not part of the change).
- `npm run docs` -> PASS (`Scripts built successfully.`, exit 0).
- No push, no release, no npm install/update, no `.npmrc`/token access.

## Tokens

- implementer: not available (harness exposes no token counters for this run)

STATUS: DONE

## Fix round 1 (REVIEW.md)

Review: `workdocs/ai/specs/adopt-uidecorators/REVIEW.md` (CHANGES REQUESTED).

### Release notes

- **Breaking — `DcfFieldsetComponent.repository` (H1)**: the bound repository signal member was
  renamed `boundRepository`. The template input binding `[repository]` (alias) and
  `setInput('repository', repo)` are unchanged. Programmatic reads must use
  `boundRepository()`. The `repository` member now resolves to the `DecafComponent` base
  accessor (`undefined` unless set through the base setter); `fieldset.repository()` throws
  `TypeError: fieldset.repository is not a function`. Documented in
  `src/lib/components/fieldset/README.md`.
- **Breaking — `DcfModelBuilderComponent.preview` (H1)**: the live preview input signal member
  was renamed `previewEnabled`. The template input binding `[preview]` (alias) and
  `setInput('preview', false)` are unchanged. Programmatic reads must use `previewEnabled()`.
  `builder.preview()` now resolves to the `DecafComponent.preview(...args)` method, which
  returns `Promise<void>` — a truthy value — so `if (builder.preview())` always takes the true
  branch instead of returning the boolean signal. No compatibility shim is possible: an `async`
  override can never return a falsy boolean. Documented in `src/builders/model/README.md`.
- **Behavior — `parseValueByType` / string validation (L2)**: the package parser now escapes `"`
  and `'` as well as `&`, `<`, `>` (`&quot;`, `&#39;`), so `minlength`, `maxlength` and pattern
  validators count the escaped length for strings holding quotes (`it's` validates as
  `it&#39;s`, 8 characters). Stricter output encoding; no injection path introduced. Improvement:
  a date-only `yyyy-MM-dd` without `format` now parses as local midnight
  (`parseLocalDateValue`), fixing the UTC day shift of `new Date(value)`.

### Issues fixed

- **M1**: removed the duplicated `@decaf-ts/for-angular/camera` / `@decaf-ts/for-angular/scanner`
  rows carrying `@zxing/browser@^0.1.4` from `workdocs/4-Description.md`, keeping the `^0.1.5`
  pair; regenerated `README.md` with `npm run docs` (diff: the same 2 removed rows).
- **H1**: both component READMEs (`src/lib/components/fieldset/README.md`,
  `src/builders/model/README.md`) now document the renamed programmatic members, the unchanged
  `[repository]`/`[preview]` bindings and the base-member resolution (`repository` accessor;
  `preview()` method returning a truthy `Promise<void>` / no shim); this report carries the
  release notes above.
- **L1**: `src/lib/shared/helpers.ts` `escapeHtml` now delegates to the package `escapeHtml`
  after `${value}` coercion, keeping the former `null`/`undefined` behavior
  (`'null'`/`'undefined'`); the `DcfFileUploadComponent` private `escapeHtml` wrapper was
  removed and its call site uses the imported helper.
- **L2**: release note above only.

### Gates re-run (fix round 1)

- `rtk proxy npm run lint` -> PASS (`All files pass linting.`)
- `npm run test:fast` -> PASS (`Test Files 394 passed (394); Tests 7252 passed | 27 skipped | 1 todo (7280)`)
- `npm run docs` -> PASS (`Scripts built successfully.`; regenerated `README.md`)
- `npm run build:lib` -> PASS
- `npm run build:prod` -> PASS (the generated `src/environments/environment.ts` change was reverted, not committed)

FIX1: DONE
