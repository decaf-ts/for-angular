# Release 1.7.3-13 preparation report

Branch: `DECAF-26_newForAngular`. No push, no tag, no npm publish, no version publish script; `src/environments/environment.ts` never committed.

## Commits

- `bfbde3e5` — `DECAF-26 fix(package): ship @decaf-ts/styles as a runtime dependency` (styles task, committed before the merge).
- `b000d9bd` — `DECAF-26 chore(merge): merge origin/DECAF-899_improvements into DECAF-26_newForAngular` (merge, version set to 1.7.3-13, lock regenerated).
- Report commit: `DECAF-26 docs(spec): release 1.7.3-13 preparation report`.

## Claims checked against the remotes

| Claim | Result |
| --- | --- |
| npm prerelease is 1.7.3-12 | Holds (`npm view @decaf-ts/for-angular dist-tags`: latest `1.7.2`, prerelease `1.7.3-12`). |
| 1.7.3-12 published from `origin/DECAF-899_improvements` | Holds: tag `v1.7.3-12` = `5d0a26d4`, contained only in `origin/DECAF-899_improvements`; that head's `package.json` is `1.7.3-12`. |
| 899 lacks 39 commits of DECAF-26 | Holds as stated: before the styles commit DECAF-26 was 39 commits ahead of 899 (40 after `bfbde3e5`). |
| DECAF-26 lacks 6 commits of 899 (`af071cc4..5d0a26d4`, SAA-6145) | Holds: `af071cc4`, `9b8117a7`, `d4001040`, `95efde28`, `fca2da17`, `5d0a26d4`. |
| Merge base `6eca2c39` | Holds: `6eca2c3953f3beb11dbaa71bc7e1a96833b3e1ba`. |
| 899 lacks `DcfVirtualForDirective` and `tools/src/cli/icons.js` | Holds: no `virtual-for` files and no `tools/src/cli/icons.js` on 899; both present on DECAF-26 and in tarball 1.7.3-13. |
| 1.7.3-8 came from DECAF-26 with those files | Holds: tag `v1.7.3-8` is on `DECAF-26_newForAngular`; the branch head before this work declared `1.7.3-8`. |

## What came in from origin/DECAF-899_improvements

- `src/lib/feature-flags/**` (16 files: `adapter`, `contract`, `feature-flag.directive`, `feature-flags.service`, `providers`, `tokens`, loading component with `theme.ts` and spec, `ng-package.json`, `public-api`, specs).
- `tests/feature-flags/visibility-decorators.spec.ts`, `tests/playwright/feature-flags-library/**`, `tests/playwright/feature-flags.i18n-screenshots.spec.ts`, `tsconfig.json` wiring.
- `package.json` `exports["./feature-flags"]`; README/`workdocs/4-Description.md` feature-flags section and table row; `workdocs/5-HowToUse.md`.

## Conflict resolutions

- `package.json` (version only): resolved to `1.7.3-13`. Kept DECAF-26's `@decaf-ts/styles` in `dependencies` (already committed in `bfbde3e5`), `@decaf-ts/ui-decorators` `^1.8.3-2`, and the `./feature-flags` export from 899.
- `package-lock.json`: regenerated from the merged `package.json`, not hand-edited. Started from HEAD's lock, `npm install --package-lock-only`, then `npm update @decaf-ts/integrations @decaf-ts/ui-decorators --package-lock-only`. Result: `@decaf-ts/integrations` `1.8.2-5` -> `1.8.2-8` (899's lock; supplies `FEATURE_FLAG_EXTENSION_KEYS` and `registerFeatureFlagDecoratorExtensions` used by `tests/feature-flags/visibility-decorators.spec.ts`), `@decaf-ts/ui-decorators` `1.8.3-2` -> `1.8.3-3` (899's lock; supplies `UIDecoratorKeys`, `getVisibilityGates`, `resolveTargetVisibility` used by that spec). `@decaf-ts/decorator-validation` stayed at `1.26.3-1` (newer than 899's lock). `node_modules` was reinstalled to match the lock.
- `src/lib/engine/uidecorators/constants.ts` and `constants.spec.ts` (modify/delete): kept deleted. In 899, `fca2da17` reduced `constants.ts` to a re-export of `ActionRoles` from `@decaf-ts/ui-decorators`; DECAF-26 commit `8b2944b7` already deleted the file and re-exports `ActionRoles` from the package through `src/lib/engine/uidecorators/index.ts` and `src/lib/shared/constants.ts`. No file on either side (including the imported feature-flags code) imports `engine/uidecorators/constants`.
- `README.md` and `workdocs/4-Description.md`: kept DECAF-26's package-relative links (`./kanban/README.md` etc.; HEAD had 0 `./src/` links, 899 had replaced 12), adopted 899's `feature-flags` row and the gantt `date-fns` + `@date-fns/tz` note (neither is a declared peer), kept DECAF-26's `camera` and `scanner` rows and its single `calendar` row, and kept the `charts` row with `apexcharts` (`apexcharts@^8.9.1` is still an optional peer in `package.json`).

## Styles dependency

- `@decaf-ts/styles` `^1.1.1-0`: moved from `peerDependencies` and `devDependencies` to `dependencies`; lock updated at the same installed version `1.1.1-0` (`dev: true` dropped).
- `src/ng-package.json` already listed `@decaf-ts/styles` in `allowedNonPeerDependencies`; the build accepted it and copied it to `dist/lib/package.json` under `dependencies`.
- `src/lib/directives/animation/README.md` updated to "runtime dependency"; `workdocs/tutorials/For Developers.md` table updated. Historical report `workdocs/ai/reports/dcf-animation-styles/REPORT.md` left as written (past record).

## Proof results

- Type-check: `npx tsc -p tsconfig.lib.json --noEmit`, `-p tsconfig.app.json --noEmit`, `-p tsconfig.spec.json --noEmit` -> exit 0.
- Lint: `rtk proxy npm run lint` -> "All files pass linting."
- Full tests: `npm run test:fast` -> 402 test files passed, 7362 tests passed, 27 skipped, 1 todo, 0 failed.
- Library build: `npm run build:lib` -> exit 0; built root and `@decaf-ts/for-angular/lib/feature-flags`.
- `dist/lib/package.json`: version `1.7.3-13`; `dependencies["@decaf-ts/styles"] = "^1.1.1-0"`; absent from `peerDependencies` and `devDependencies`; `exports["./feature-flags"]` points at files that exist.
- Packed tarball (`npm pack` from `dist/lib`, `decaf-ts-for-angular-1.7.3-13.tgz`, 875 files):
  - `types/decaf-ts-for-angular.d.ts` has `DcfVirtualForDirective`, `DcfFolderInputComponent` and `handlerError` (`WritableSignal<string | null>`).
  - `tools/src/cli/icons.js` present.
  - `fesm2022/decaf-ts-for-angular-lib-feature-flags.mjs` and `types/decaf-ts-for-angular-lib-feature-flags.d.ts` present.
  - `assets/main.no-core.scss` present; manifest has `@decaf-ts/styles` only under `dependencies`.
- Scratch consumer (outside the repo, `npm install --legacy-peer-deps --ignore-scripts` of the tarball): 18 packages added, `@decaf-ts/styles@1.1.1-0` installed as a transitive dependency; `sass --load-path=<consumer>/node_modules` compiling `@use "@decaf-ts/for-angular/assets/main.no-core.scss";` exited 0 (69959 bytes, 127 `dcf-animation` occurrences).

## Skipped

- Optional folder-input file-type icon/text input: skipped, not small (963-line component, 1245-line spec, theme, story, README, UI guide).

## Missing to publish

- Push `DECAF-26_newForAngular`, tag `v1.7.3-13` (prerelease) and publish `dist/lib` (the owner's release flow; `npm run build:prod` / `prepare-release` not run here, only `build:lib`).
- Nothing else in code or manifest is known to block the prerelease.

STATUS: DONE
