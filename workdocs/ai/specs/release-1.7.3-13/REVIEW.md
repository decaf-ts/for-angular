# Review: release 1.7.3-13 preparation

Reviewer: clean context. Sources not edited. No push, tag or publish.

## Merge integrity

- Merge commit `b000d9bd` parents: `bfbde3e5` (DECAF-26) and `5d0a26d4` (origin/DECAF-899_improvements). Merge base `6eca2c39`.
- Files in first parent missing from merge: none.
- Files in second parent missing from merge: 5, all already absent in first parent (DECAF-26 deleted them in `8b2944b7`): `engine/uidecorators/constants.ts`, `constants.spec.ts`, `DecafComponent.ts`, `DecafComponent.spec.ts`, `utils.ts`.
- Files in merge absent from both parents: none.
- Two-sided changed files: `package.json`, `package-lock.json`, `README.md`, `workdocs/4-Description.md`, `workdocs/5-HowToUse.md`, `engine/uidecorators/constants(.spec).ts`. All resolutions match the report.
- `src/lib/feature-flags/**` and its tests (`tests/feature-flags/**`, `tests/playwright/feature-flags-library/**`, `feature-flags.i18n-screenshots.spec.ts`) are byte-identical to `5d0a26d4`.
- No reference to `engine/uidecorators/constants` anywhere in `src`, `tests`, `tools`.

## package.json / lock

- Version `1.7.3-13`; `exports["./feature-flags"]` added from 899 (types + fesm2022).
- Scripts identical to both parents.
- `@decaf-ts/styles` `^1.1.1-0` in `dependencies` only; absent from `peerDependencies` and `devDependencies`. `allowedNonPeerDependencies` in `src/ng-package.json` includes it.
- `@decaf-ts/ui-decorators` `^1.8.3-2` kept (899 had `^1.8.3-0`; `1.8.3-3` is newer and satisfies both).
- Lock: `integrations` `1.8.2-8`, `ui-decorators` `1.8.3-3` (899's lock), `decorator-validation` `1.26.3-1` (DECAF-26, newer than 899's `1.26.3-0`), `styles` `1.1.1-0` non-dev. Installed `node_modules` matches. Required exports present: `FEATURE_FLAG_EXTENSION_KEYS`, `registerFeatureFlagDecoratorExtensions`, `UIDecoratorKeys`, `getVisibilityGates`, `resolveTargetVisibility`, `ActionRoles`.
- `ActionRoles` exported by `src/lib/engine/uidecorators/index.ts` and re-exported by `src/lib/shared/constants.ts`; all consumers import from those, none from the deleted file.

## Docs

- README / `4-Description.md`: 0 `./src/` links; entry-point row sets identical between both parents and merge (`feature-flags`, `camera`, `scanner` present, single `calendar` row). `charts` row matches `apexcharts@^8.9.1` optional peer (`peerDependenciesMeta.apexcharts.optional = true`). `gantt` `date-fns`/`@date-fns/tz` note present; neither declared.
- `5-HowToUse.md` feature-flags section present; DECAF-26's newer content kept where 899 was older.
- `animation/README.md` and `For Developers` table say runtime dependency.

## Tarball claims (re-proven)

- Repacked `dist/lib` after a fresh `build:lib`: `decaf-ts-for-angular-1.7.3-13.tgz`, 875 files.
- Packaged manifest: version `1.7.3-13`, `dependencies["@decaf-ts/styles"]="^1.1.1-0"`, no styles peer/dev, `exports["./feature-flags"]` points at packed files.
- Tarball contains `tools/src/cli/icons.js`, `fesm2022/decaf-ts-for-angular-lib-feature-flags.mjs`, `types/decaf-ts-for-angular-lib-feature-flags.d.ts`, `assets/main.no-core.scss`; `types/decaf-ts-for-angular.d.ts` has `DcfVirtualForDirective`, `DcfFolderInputComponent`, `readonly handlerError: _angular_core.WritableSignal<string | null>`.
- Scratch consumer `npm install --legacy-peer-deps --ignore-scripts` of the tarball: 18 packages in the lock, `@decaf-ts/styles@1.1.1-0` installed transitively. `sass --load-path=<consumer>/node_modules` compiling `@use "@decaf-ts/for-angular/assets/main.no-core.scss";` exits 0, 127 `dcf-animation` occurrences (69957 bytes here vs 69959 reported; only difference is the sass binary/build used, not content).

## Gates (re-run)

- Type-check: `tsc -p tsconfig.lib.json`, `tsconfig.app.json`, `tsconfig.spec.json` `--noEmit` -> 0 errors each.
- Lint: `rtk proxy npm run lint` -> "All files pass linting."
- Tests: `npm run test:fast` -> 402 files passed, 7362 tests passed, 27 skipped, 1 todo, 0 failed; feature-flags specs and `tests/feature-flags/visibility-decorators.spec.ts` included in the junit report.
- Build: `npm run build:lib` -> exit 0, root + `@decaf-ts/for-angular/lib/feature-flags`.

## Other checks

- Optional folder-input file-type icon/text change: not present; report states it was skipped, consistent with the tree.
- `src/environments/environment.ts` modified in the working tree only; not in any of the three commits (`bfbde3e5`, `b000d9bd`, `9e0c5e37`).
- No tag `v1.7.3-13`; branch ahead of `origin/DECAF-26_newForAngular` by 9 commits; merge commit not on origin. No `dist/` or `.tgz` committed.

## Findings

None blocking. Note only: the SCSS byte count differs by 2 from the report due to the local sass version, output equivalent (127 `dcf-animation` occurrences).

APPROVED

STATUS: DONE
