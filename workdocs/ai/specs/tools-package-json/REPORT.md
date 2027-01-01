# for-angular: published package loses tools/package.json

Branch: `DECAF-26_newForAngular`. Version untouched (`1.7.3-13`). No push, no tag, no publish; `src/environments/environment.ts` not committed.

## Root cause (confirmed)

ng-packagr writes `dist/lib/.npmignore` with `**/package.json`, so npm dropped every nested `package.json` from the tarball, including `tools/package.json` (`"type": "commonjs"`) copied by `bin/build-tools-assets.mjs`. Without it the root `"type": "module"` applied to `tools/src/cli/*.js`, and loading them (via `import`/ESM, as `decaf` does) failed with:

```
exports is not defined in ES module scope
This file is being treated as an ES module because it has a '.js' file extension and '.../@decaf-ts/for-angular/package.json' contains "type": "module".
```

## Nested package.json audit

Every other `package.json` under `dist/lib` is a secondary entry descriptor (`ascii`, `barcode`, … `lib/feature-flags`) carrying only `module`/`typings`. Consumers resolve all entries through the root `package.json` `exports` map (each entry points straight at `fesm2022/...` and `types/...`), so none of them is needed at runtime. `tools/package.json` is the only one whose metadata changes module resolution. No other file needed by `tools/` is ignored (`tools/.npmignore` is not copied to `dist/lib`).

## Fix (commit `0143297e`)

- `bin/build-tools-assets.mjs`: after copying `tools/package.json`, if `dist/lib/.npmignore` exists, append `!tools/package.json` (newline-aware, idempotent — a rerun adds nothing).
- `tools/tests/build.spec.ts`: new test `npm pack ships tools/package.json so the CLI stays commonjs` runs `npm pack --dry-run --json --ignore-scripts` in `dist/lib` and asserts `package.json`, `tools/package.json`, `tools/src/cli/icons.js` and `tools/src/cli/cli-module.cjs` are listed. `hashDirectoryNonTools` skips `.npmignore`, which `build-tools-assets` now rewrites on purpose.

## Proof

1. Pack list (`cd dist/lib && npm pack --dry-run --json --ignore-scripts`):
   - before fix: 855 files, `package.json` present, `tools/package.json` absent;
   - after fix: 856 files, `package.json` present, `tools/package.json` present; `dist/lib/.npmignore` ends with `!tools/package.json`.
2. Temp install outside the repo (`~/.claude/jobs/.../tmp`, `npm pack --pack-destination`, `npm install <tgz> --legacy-peer-deps --ignore-scripts`):
   - `require('.../tools/src/cli/icons.js')` succeeds (exports `SPRITE_FILE_NAME`, `parseSprite`, `iconId`, `scanDirectories`, `scanLibrary`, `readKeepFile`, `generateIconSprite`);
   - with `@decaf-ts/cli` (optional peer) installed, `require('.../tools/src/cli/cli-module.cjs')` succeeds: default export is a function, command `angular` with subcommands `generate,icons`;
   - `./node_modules/.bin/decaf angular icons --help` prints the usage without error;
   - control: after removing the installed `tools/package.json`, `import()` of `icons.js` fails with `exports is not defined in ES module scope`; restored, it loads 10 exports.
3. Regression test: with `dist/lib/.npmignore` reset to the ng-packagr output, the new test fails (`expected [ 'LICENSE.md', 'NOTICE', …(853) ] to include 'tools/package.json'`); with the fix it passes. `tools/tests/build.spec.ts` 6/6 passed.

## Gates

- `npm run build:prod` -> passed (production lib build, lint, tools, postbuild, prod app build; warnings only).
- `npm run test:fast` -> 402 test files passed, 7362 tests passed, 27 skipped, 1 todo, 0 failed.
- `rtk proxy npm run lint` -> "All files pass linting."

## Notes

- `npm run test:tools` (not a gate; run under vitest, which also picks up `.claude/worktrees/*` copies of `tools/tests`) passes all repo `tools/tests` specs except the pre-existing `tools/tests/cli.spec.ts` `published package declares the optional peers`, which expects `@decaf-ts/cli` `^0.14.1` while `package.json` declares `^0.14.2-0`. Unrelated to this fix; left untouched.

STATUS: DONE
