# Handover: sending this repository to upstream `for-angular`

Date: 2026-12-08. Direction: **ours goes over upstream**. Nothing is brought here first.

- Target: branch `DECAF-26_newForAngular` in the upstream checkout `~/development/pdm/decaf/decaf-ts/for-angular`
  (prepared by the owner, aligned with `master`: both at `5630d6f0`, checked with `git ls-remote`), version `1.2.1`.
- Ours: `main` = `384c9b52`.
- File inventory of both trees: `upstream-handover-inventory-2026-12-08.tsv` (beside this file).
  Columns: `identical | differs | ours-only | upstream-only`, bucket, path.
  Totals: 149 identical, 707 differ, 1425 ours only, 696 upstream only.
- Supersedes the root-file part of `ANALISE-UPSTREAM.md` (written against `0.15.3`; upstream has since gained 22 commits,
  new workflows, `CHANGELOG.md`, `scripts/*.mjs` and moved to `ui-decorators ^1.4.0`).

## Rule of the overlay

| Category | Rule |
| --- | --- |
| Library and app code (`src/**`, `.storybook/`) | **Ours** replaces theirs |
| Build config (`angular.json`, `tsconfig*.json`, `eslint.config.mjs`, `esbuild.config.mjs`, `.postcssrc.json`) | **Ours**, then adapted to their project names (see B3) |
| Repository and release infrastructure (`.github/**`, `renovate.json`, `.snyk`, `bin/tag-release.sh`, `CHANGELOG.md`, `scripts/*.mjs`, `resources/`, `schematics/`, `LICENSE.md`, `NOTICE`, `.npmrc`) | **Theirs** stays untouched |
| `package.json` | **Merge**: their metadata, our dependencies, both script sets (see B1) |
| `package-lock.json` | Regenerate with `npm install` after the merge |
| `tests/**` (Playwright, visibility contract, package isolation) | **Theirs** stays; each suite either runs against our code or gets an owner decision (B2, B4) |
| `workdocs/**` | **Mixed**: theirs stays (README parts, `jsdocs.json`, tutorials, reports); `workdocs/ai` is ours and goes (upstream has no `workdocs/ai` at `5630d6f0`; if one appears, merge the folders) |
| `tools/` (our schematics) | **Ours**, sent (owner decision 2026-12-08) |
| Local tooling (`graphify-out/`, `.zcode/`, `.mcp.json`, `.ai-memory.toml`, `.aiignore`, `.zcodeignore`, `.graphifyignore`, `refs.txt`, `usage.md`, `VALIDACAO-BROWSER.md`, `ANALISE-UPSTREAM.md`) | **Not sent** |

## Blockers — the release breaks without these

### B1. Script names their CI calls

`release-on-tag` and `publish-on-release` (in `decaf-ts/reusable-actions@master`, read on 2026-12-08) run:

```
npm ci
npm run prepare-it-tests --if-present
npm run build:prod        # must produce dist/lib/package.json (publish_directory: dist/lib)
npm run coverage          # writes workdocs/reports/{coverage,html,junit,data}
npm run docs              # writes ./docs (uploaded as the Pages artifact)
```

Ours has `build:lib`, `build:app`, `test` (Vitest) and a `docs` that uses `jsdoc` + `better-docs`.
Needed: `build:prod` and `coverage` written over our tools, with the outputs at the paths above, and `docs` writing `./docs`.
`release` (`./bin/tag-release.sh`) and `prepare-release` already exist in our `package.json` (L-300).

### B2. Visibility contract gate (`ui-decorators ^1.4.0`, "Variant-B")

`publish-on-release.yaml` has `publish: needs: contract-compat`. That job (`visibility-contract-compat.yaml`) runs
`npm run build`, `scripts/ui-visibility-contract-compat.mjs` and `npm run contract:parity`, which run the Jest suites in
`tests/visibility-contract/` against the engine, `NgxFormService`, `CrudFieldComponent`'s `visibility` input and
`props.visibility.hidden`.

Ours is on `ui-decorators 1.3.0` (boolean `hidden`, commit `0ac1e79b`): the contract export
`UI_VISIBILITY_CONTRACT_VERSION` is absent from our install. Upstream moved to Variant-B on the same day
(`a8bd313b`, `aae66b13`, `8a410922`, `860226bb`: 25 files, +1732 −157). **The first release is blocked until we port
Variant-B**, and the suites also name upstream classes (`CrudFieldComponent`) that ours calls `Dcf*`.
This is the same area as the pending talk with Tiago about the `includeHidden` render hook.

### B3. Angular project names

Their scripts and workflows call `ng build for-angular`, `ng lint for-angular` and `ng run for-angular-app:serve`
(`playwright.yml`). Ours are `lib` and `app`. Recommendation: rename our projects to `for-angular` / `for-angular-app`
in `angular.json` and our scripts, so none of their files change.

### B4. Jest versus Vitest

Owner decision 2026-12-08: no Jest; everything moves to Vitest. Four places in their pipeline need porting:
`coverage` (`jest.coverage.config.ts`), `tests/visibility-contract/*`, `test:graph` (called by
`graph-storybook-coverage.yml`) and `tests/package/*.spec.ts`.

Coverage under Vitest: `@angular/build:unit-test` already has `coverage`, `coverageInclude`, `coverageExclude`,
`coverageReporters` and `coverageThresholds` (`node_modules/@angular/build/src/builders/unit-test/schema.json:76-136`),
plus `runnerConfig` (line 22) for a `vitest.config` that sets `coverage.reportsDirectory` to `workdocs/reports/coverage`
and a `junit` reporter for `workdocs/reports/junit`. Needs the dev dependency `@vitest/coverage-v8` (not installed).
`coverage` script then = `ng test for-angular-app --no-watch --coverage`.

## Breaking changes for consumers — the release is a major (`2.0.0`)

- Component classes renamed (`CrudFormComponent`, `CrudFieldComponent`, `ModelRendererComponent`, `ListComponent` → `Dcf*`).
- Selectors gone: `ngx-decaf-model-renderer`, `ngx-decaf-component-renderer`, `ngx-decaf-stepped-form`; the dashboard moved
  to the `builders` entry point.
- Peers: Ionic 8 → 9, ionicons 7 → 8, zone.js 0.15 → 0.16.
- `release-on-merge-pr` only bumps patch: the major must be tagged by hand.
- Consumer map: `workdocs/ai/skills/decaf-angular-consumer-migration/references/api-map.md`.
- Not done yet: an export-by-export diff of the `.d.ts` files of `@decaf-ts/for-angular@1.2.1` (npm) against our `dist/lib`.
  The selector list above came from a grep and may be incomplete.

## Owner decisions

| # | Question | Evidence |
| --- | --- | --- |
| D1 | Decided: keep upstream entry points we lack (`files`, `gen-ui`, `primitives`, `slots`, `terminal`); converting their Jest specs (6 + 12) and story to Vitest / our Storybook is `TICKET-08-12-2026-03`. | Their imports go through `@decaf-ts/for-angular/<entry>` aliases (agent, files, gen-ui) |
| D2 | Upstream-only files inside shared entry points (e.g. `src/diagrams` 59, `src/agent` 28, `src/charts` 22, `src/lib` 74, `src/stories` 40). Upstream kept working there after our merge of 2026-11-11. Drop, or port the ones that matter first? | Inventory TSV, `upstream-only` rows |
| D3 | `tests/playwright` (54 files) targets their demo app (feature-flags, graph pages, port 8110). Our app has other pages. Keep and adapt, keep disabled, or drop with `playwright.yml`? | `tests/playwright`, `.github/workflows/playwright.yml` |
| D4 | Decided: Vitest only (B4). | — |
| D5 | `tools/` decided (goes). Still open: `builders`, `src/alfred` (app only), their `schematics/` (25) next to our `tools/`, `envs/`, `.githooks/`, `capacitor.config.ts`, export `./cli`. | Inventory TSV, `ours-only` rows |
| D6 | Decided: `workdocs` is mixed, `workdocs/ai` goes. | — |
| D7 | `.gitignore`, `README.md`, `AGENTS.md`, `.editorconfig`, `.vscode/*`: merge both, or keep theirs and append ours? | `differs` rows |

## How the handover runs (after the decisions)

1. Close B2 here first (port Variant-B, `ui-decorators ^1.4.0`) and B3/B1 in our `package.json` and `angular.json`, with all
   our gates green (`npm test`, `build:lib`, `build:app`, `storybook:build`, `lint`).
2. Work in the owner's branch `DECAF-26_newForAngular` of `~/development/pdm/decaf/decaf-ts/for-angular` (that checkout is
   read-only by project rule until the owner opens the handover).
3. Copy our tree over it with the overlay rule above (an `rsync` with an explicit exclude list for the "theirs" and
   "not sent" rows), merge `package.json`, run `npm install`.
4. Run their gates in that clone: `npm run build:prod`, `npm run coverage`, `npm run docs`, `npm run contract:parity`,
   plus ours. Then `git status` there: every deleted upstream file must belong to a D1/D2/D3 decision.
5. Push the branch and open the PR; the major version is tagged by hand after merge.

## Not verified

- The reusable `release-on-merge-pr.yml` was only searched for `npm` calls.
- Public API diff from typings (see Breaking changes).
- Whether their `docs` (`bin/build-scripts.cjs --docs`) works with our sources.
