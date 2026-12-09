# Report - cli-module plan

## Complexity

- Score: 4
- Justification: thin wrapper but touches cli-module.ts, build script, root package.json, and has 3 one-way doors (name, export, filename) plus a blocking dependency decision.

## Findings

1. Discovery: `boot()` scans host path (`cliModuleRoot`, crawl 4 levels), then `getScopePackageRoots` (only `node_modules/@decaf-ts/*` under the CLI root and host path), then `getSiblingPackageRoots` (every package in the `node_modules` enclosing the CLI, scoped ones included, crawl 4 levels, regex `cli-module\.[cm]js$`). So `node_modules/@decaf-ts/for-angular/schematics/src/cli/cli-module.cjs` (depth 3) is already found when `@decaf-ts/cli` is installed inside a node_modules; not for a global CLI install. After the rename the `@decaf-ts/*` scope scan also finds it. `.js` is never matched, so a `.cjs` rename step is required.
2. `commander` 12.1.0 is only transitive; `@decaf-ts/cli` 0.13.2 wants ^13.1.0. Recorded as open question 1 (kind `blocks`): declare in peerDependencies with ^13.1.0 (alternative dependencies). Nothing installed. `@inquirer/prompts` has the same gap (open question 2).
3. Spawning: `ng` is on PATH only under npm scripts/npx; plan resolves `@angular/cli/bin/ng.js` from cwd and runs it with `process.execPath`, `stdio: inherit`, propagating the child exit code.
4. Root `package.json` already has `exports` (`./assets/*`), and `dist/lib/package.json` shows ng-packagr merges it and adds `.` and `./package.json`, so `./cli` can be added at the root.

DECISION FLAGGED FOR REVIEW: resolve `ng` via `require.resolve("@angular/cli/bin/ng.js")` + `process.execPath` vs `spawn("ng")` or `npx` - PATH-independent and no shell.
DECISION FLAGGED FOR REVIEW: rename tsc `.js` output to `.cjs` in `bin/build-schematics-assets.mjs` vs a second tsc pass with `.cts` - smallest change.
DECISION FLAGGED FOR REVIEW: read the collection name from own package.json at runtime vs literal `@decaf-ts/for-angular` - survives the rename.
