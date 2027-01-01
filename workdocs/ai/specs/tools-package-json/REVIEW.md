# Review: tools/package.json packaging fix

Reviewer: clean context. Sources not edited. No push, tag or publish.

## Diff (commit `0143297e`)

- `bin/build-tools-assets.mjs`: after copying `tools/package.json`, appends `!tools/package.json` to `dist/lib/.npmignore` when that file exists. Newline-aware and idempotent (checks exact line match; a rerun via `npm run build:tools` left the file unchanged).
- `tools/tests/build.spec.ts`: new test `npm pack ships tools/package.json so the CLI stays commonjs` runs `npm pack --dry-run --json --ignore-scripts` in `dist/lib` and asserts `package.json`, `tools/package.json`, `tools/src/cli/icons.js`, `tools/src/cli/cli-module.cjs` are packed. `hashDirectoryNonTools` now skips `.npmignore`, which `build-tools-assets` intentionally rewrites.
- Two files, 24 insertions, nothing else touched.

## Root cause

Confirmed: ng-packagr writes `dist/lib/.npmignore` containing `# Nested package.json's are only needed for development.` and `**/package.json`. Without `!tools/package.json`, the tarball has 855 files and omits every nested manifest, including `tools/package.json` (`"type": "commonjs"`), so `tools/src/cli/*.js` fell under the root `"type": "module"`.

## Re-proof

1. `npm run build:prod` -> exit 0 (warnings only). `dist/lib/.npmignore` ends with `**/package.json` + `!tools/package.json`.
2. `npm pack --dry-run --json --ignore-scripts` in `dist/lib`: 856 files; packed manifests are exactly `package.json` and `tools/package.json`; `.npmignore` itself is not shipped.
3. Temp project outside the repo (`$CLAUDE_JOB_DIR/tmp/review-*`): `npm pack --pack-destination`, `npm install <tgz> --legacy-peer-deps --ignore-scripts` exit 0.
   - `require('<pkg>/tools/src/cli/icons.js')` exit 0, exports `SPRITE_FILE_NAME, parseSprite, iconId, scanDirectories, scanLibrary, readKeepFile, generateIconSprite`.
   - After installing optional peer `@decaf-ts/cli@^0.14.2-0`, `require('<pkg>/tools/src/cli/cli-module.cjs')` exit 0: single `default` export, typeof function, returns a command instance. Without `@decaf-ts/cli` it fails with `Cannot find module '@decaf-ts/cli'`, expected for an optional peer.
   - `./node_modules/.bin/decaf angular icons --help` prints the usage, exit 0.
4. Regression test negative/positive: with `dist/lib/.npmignore` reset to `**/package.json` only, `npx vitest run tools/tests/build.spec.ts -t "npm pack ships tools/package.json"` fails: `expected [ 'LICENSE.md', 'NOTICE', …(853) ] to include 'tools/package.json'` at line 73. After `npm run build:tools` restores the line, the repo test passes (`npm pack ships tools/package.json so the CLI stays commonjs` 1900ms).

## Gates

- `rtk proxy npm run lint` -> "All files pass linting."
- `npm run test:fast` -> 402 test files passed, 7362 tests passed, 27 skipped, 1 todo, 0 failed.
- `src/environments/environment.ts` not modified; `git status` clean after the build.

## Same ignore rule — nothing else needed is dropped

On-disk vs packed diff in `dist/lib`: 876 files on disk, 856 packed; the 20 unpicked files are `.npmignore` plus the 19 secondary-entry descriptor manifests (`ascii`, `ascii-core`, `ascii-kit`, `barcode`, `builders`, `calendar`, `camera`, `charts`, `code-editor`, `cron`, `diagrams`, `gantt`, `kanban`, `lib/feature-flags`, `math`, `scanner`, `scrum`, `storyboard`, `terminal`). Each of those holds only `module`/`typings`. All 46 root `exports` targets, `module`, `typings`, and all 6 `tools/collection.json` schema paths resolve to packed files. `tools/.npmignore` does not exist in the repo and is not in `dist/lib`.

## Notes (non-blocking, pre-existing)

- `npx vitest run tools/tests/build.spec.ts` also discovers copies under `.claude/worktrees/*` and reports them as failed files at load; the repo test itself passes. Worktree noise, unrelated to this diff and not part of any gate.
- `tools/tests/cli.spec.ts` `published package declares the optional peers` still expects `@decaf-ts/cli` `^0.14.1` while `package.json` declares `^0.14.2-0`; out of scope, pre-existing, already noted in the report.

## Findings

None blocking. Fix is minimal, idempotent, and covered by a regression test that fails without it.

APPROVED

STATUS: DONE
