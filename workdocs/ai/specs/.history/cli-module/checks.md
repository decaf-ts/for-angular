# CLI Module checks

Profile: light
Plan: `.specs/features/cli-module/plan.md`

12 criteria in the plan map to 12 checks in 2 slices · 4 one-way doors · 0 open questions.

Real commands found: `npm run test:schematics` = `npm run build:schematics && vitest run tools/tests` (Vitest in node over the **built** output in `dist/lib/schematics/`); extra arguments go after `--` and reach Vitest, so `-t "<name>"` selects one test by name. `ng build lib` (`npx ng build lib`) produces `dist/lib/package.json`, the file the existing `tools/tests/build.spec.ts` already reads. New test file this feature adds, named by every check below: `tools/tests/cli.spec.ts`. The CLI is exercised in a child process (`node -e "require(<dist cli-module.cjs>).default().parseAsync([...])"`) whose `cwd` is a temp workspace holding a fake `node_modules/@angular/cli/bin/ng.js` that prints its `argv` as JSON and exits with the code in `FAKE_NG_EXIT`, so the wrapper runs for real and the observed values are the child's stdout and exit code.

## Checks

### S1 - `decaf angular generate` forwards to `ng generate` · 4 files · 12 KB · ~5k

**C1** - With `generate component some/feature --project lib --path src/lib/components` the fake `ng` receives exactly `generate`, `<name>:component`, `some/feature`, `--project`, `lib`, `--path`, `src/lib/components`, where `<name>` is the `name` field of `dist/lib/package.json` (AC 1)
Proof: `npm run test:schematics -- -t "generate forwards type, name, project and path to ng generate"`

**C2** - With `generate component x` and no `--project` and no `--path` the fake `ng` receives exactly `generate`, `<name>:component`, `x` (no other argument) (AC 2)
Proof: `npm run test:schematics -- -t "generate omits the options that were not given"`

**C3** - When the fake `ng` exits with 0 the wrapper exits with 0, and when it exits with 7 the wrapper exits with 7 (AC 3)
Proof: `npm run test:schematics -- -t "generate exits with the exit code of ng"`

**C4** - For `<type>` equal to `component`, `page` and `storybook` the fake `ng` receives `<name>:<type>` with `<name>` equal to the `name` of `dist/lib/package.json`, and never the literal `schematics` that `dist/lib/schematics/package.json` carries (AC 4)
Proof: `npm run test:schematics -- -t "generate builds the collection name from the package name for every type"`

**C5** - With `<type>` equal to `directive` the wrapper exits with 1, its stderr contains `component`, `page` and `storybook`, and the fake `ng` was never started (its marker file does not exist) (AC 5)
Proof: `npm run test:schematics -- -t "generate rejects an unknown type without running ng"`

**C6** - In a workspace with no `node_modules/@angular/cli` the wrapper exits with 1, its stderr contains `@angular/cli`, and nothing was executed (AC 6)
Proof: `npm run test:schematics -- -t "generate fails naming @angular/cli when it cannot be resolved"`

**C7** - `tools/src/cli/cli-module.ts` contains none of `resolveTarget`, `parseName`, `buildDefaultPath`, `@inquirer/prompts` and `already exists`, and imports nothing from `../util` (AC 7)
Proof: `npm run test:schematics -- -t "the wrapper does not reimplement path, project or overwrite rules"`

### S2 - Module built, exported and discovered · 5 files · 14 KB · ~6k

**C8** - `dist/lib/schematics/src/cli/cli-module.cjs` exists, its default export is a function whose `name` is `angular`, and calling it returns a `Command` whose `name()` is `angular` with a subcommand named `generate` (AC 8)
Proof: `npm run test:schematics -- -t "built cli-module exports a function named angular with a generate subcommand"`

**C9** - After `npx ng build lib`, `dist/lib/package.json` has `exports["./cli"]` whose `default` is `./schematics/src/cli/cli-module.cjs`, and that file exists relative to `dist/lib/` (AC 9)
Proof: `npx ng build lib && npm run test:schematics -- -t "published package exports the cli entry"`

**C10** - In a temp project holding a copy of `dist/lib` as `node_modules/@decaf-ts/for-angular/` next to `node_modules/@decaf-ts/cli/`, `decaf list` prints `angular` (AC 10)
Proof: `npx ng build lib && npm run test:schematics -- -t "decaf discovers the angular module in a consumer install"`

**C11** - The built `cli-module.cjs` contains `require("@decaf-ts/cli")` and does not contain `require("commander")` (AC 11)
Proof: `npm run test:schematics -- -t "cli-module takes Command from @decaf-ts/cli and not from commander"`

**C12** - After `npx ng build lib`, `dist/lib/package.json` has `peerDependencies` `@decaf-ts/cli` = `^0.13.2` and `@inquirer/prompts` = `^7.10.1`, and `peerDependenciesMeta` marks both `optional: true` (AC 12)
Proof: `npx ng build lib && npm run test:schematics -- -t "published package declares the optional peers"`

## Coverage

| Set (size)                            | Member -> proof                                                      | Unproven |
| ------------------------------------- | -------------------------------------------------------------------- | -------- |
| accepted types (3)                    | `component` C4 · `page` C4 · `storybook` C4                          | -        |
| forwarded options (2)                 | `--project` C1 · `--path` C1                                         | -        |
| omitted options (2)                   | no `--project` C2 · no `--path` C2                                   | -        |
| exit codes of the child (2)           | 0 C3 · 7 C3                                                          | -        |
| `decaf angular generate` statuses (4) | 200 C1 · 400 C5 · 424 C6 · 500 C3                                    | -        |
| one-way doors (4)                     | 1 C8 · 2 C9 · 3 C10 · 4 C12                                          | -        |
| published files (3)                   | `cli-module.cjs` C9 · `exports["./cli"]` C9 · `peerDependencies` C12 | -        |

- Claims naming a status code, route or response shape: C1, C3, C5, C6 - each has a proof that crosses the boundary (a real child process running the built wrapper)
- No other check claims more than the single case its proof exercises

## Swept

- validation: C5 (unknown type), C6 (missing `@angular/cli`)
- failure modes: C3 (the child fails with 7), C6
- idempotency: n/a - the wrapper keeps no state; a second run is a second `ng generate`, whose overwrite refusal belongs to the schematics
- authorization: n/a - a local command with no callers to authorise
- concurrency: n/a - one child per run, no shared state
- data lifecycle: n/a - the wrapper stores nothing
- dependency failure: C6 (`@angular/cli` missing), C12 (peers declared as optional)
- state transitions: n/a - no state machine
- observability: n/a - stdout, stderr and colour belong to `ng` (`stdio: inherit`), asserted in C1

## Handoff

Size with the arithmetic, before any code:

- Files touched: `tools/src/cli/cli-module.ts` (new, ~1 KB), `bin/build-schematics-assets.mjs` (2 KB), `package.json` (7 KB), `tools/tests/cli.spec.ts` (new, ~5 KB), `tools/tsconfig.json` (1 KB) = ~16 KB -> ~4k tokens read and ~4k written. Total ~10k, under the 150k budget - one builder

- **Boundary:** C1-C12 closed in the commit that carries this line; `npm run test:schematics` = 62/62 after `npx ng build lib`
- **Settled mid-build:** (1) `Command` comes from `@decaf-ts/cli` and `generate` is built with `.command()` because the `@decaf-ts/cli` 0.13.2 `Command.action` swallows its callback (verified with a probe); (2) the user chose optional peers at the root for `@decaf-ts/cli` and `@inquirer/prompts`, so `package.json` gained `peerDependencies` plus `peerDependenciesMeta` and `package-lock.json` was regenerated with `npm install --package-lock-only` (no package installed; some entries moved from `dev` to `devOptional`); (3) C10 needs a consumer-like layout: a real copy of `@decaf-ts/cli` plus a real copy of `dist/lib` under one `node_modules`, the rest symlinked to the repo, because a symlinked cli makes the sibling scan look in the repo instead; (4) `decaf` in this version has no `list` command, discovery is asserted through `decaf --help`; (5) commit style `refs #1 - <summary>`
- **Abandoned:** nothing
- **Noticed, out of scope:** `decaf angular generate` rejects extra flags such as `--dry-run` (`error: unknown option`) because only `--project` and `--path` are declared, as the plan decided; passing unknown options through to `ng` would be a follow-up
