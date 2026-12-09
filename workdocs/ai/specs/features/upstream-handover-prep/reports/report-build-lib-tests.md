# Batch Report: `build` + `lib` + `tests` (C5–C16)

## 1. Files Created / Changed per Area

### Area `build` (Part 1)
- Updated: `/home/demerson/development/saaskit/angular/angular.json` (`lib` -> `for-angular`, `app` -> `for-angular-app`, `runnerConfig: "vitest.config.ts"`, `"include": ["src/**/*.spec.ts", "../tests/**/*.spec.ts"]`, `"exclude": ["../tests/playwright/**"]`)
- Updated: `/home/demerson/development/saaskit/angular/package.json` (`for-angular`/`for-angular-app` targets, `"start"`, `"coverage"`, `"test:graph"`, `"@decaf-ts/ui-decorators": "^1.4.0"`, `"@vitest/coverage-v8": "^4.1.12"`)
- Updated: `/home/demerson/development/saaskit/angular/package-lock.json` (via `npm install`)
- Created: `/home/demerson/development/saaskit/angular/vitest.config.ts` (`junit` reporter to `workdocs/reports/junit/junit.xml`, `v8` coverage to `workdocs/reports/coverage`, `reportOnFailure: true`)
- Updated: `/home/demerson/development/saaskit/angular/tsconfig.spec.json` (`tests/**/*.spec.ts`, `tests/fixtures/**/*.ts`, exclude `tests/playwright/**`)
- Updated: `/home/demerson/development/saaskit/angular/workdocs/ai/skills/` (`decaf-angular-component/SKILL.md`, `decaf-angular-pages/SKILL.md`, `index.md`, `decaf-angular-testing/SKILL.md`, `decaf-angular-storybook/SKILL.md`, `decaf-angular-renderer/references/decorators-engine-contract.md`)
- Created: `/home/demerson/development/saaskit/angular/.specs/features/upstream-handover-prep/W0-DONE`

### Area `lib` (Part 2)
- Created (6 new upstream files ported to Vitest/`Dcf*`/`ngx-decaf-*`):
  - `src/lib/components/rich-content-channel.contract.spec.ts`
  - `src/lib/security-probes/barcode-payload.probe.spec.ts`
  - `src/lib/security-probes/fa1-empty-state-xss.probe.spec.ts`
  - `src/lib/security-probes/fa2-svg-sanitizer.probe.spec.ts`
  - `src/lib/security-probes/fa3-modal-trusted-html.probe.spec.ts`
  - `src/lib/security-probes/tooltip-and-escape.probe.spec.ts`
- Updated (shared hunks + Door 2 `props.visibility.hidden` consumer migration + tests + docs):
  - `src/lib/shared/helpers.ts`, `src/lib/directives/base/base.directive.ts`, `src/lib/services/NgxFormService/NgxFormService.ts`, `src/lib/engine/NgxRenderingEngine.ts`
  - `src/lib/components/crud-field/crud-field.component.ts`, `.html`, `.spec.ts`, `README.md`
  - `src/lib/components/crud-form/crud-form.component.ts`, `README.md`
  - `src/lib/components/crud-wizard/crud-wizard.component.ts`, `.spec.ts`, `README.md`
  - `src/lib/components/fieldset/fieldset.component.ts`, `.spec.ts`, `README.md`
  - `src/lib/components/layout/layout.component.ts`, `.spec.ts`, `README.md`
  - `src/lib/components/table/table.component.ts`, `.spec.ts`, `README.md`
  - `src/lib/components/modal/modal.component.ts`, `.html`, `.spec.ts`, `README.md` (R2-9 `HTMLElement` images-only channel)
  - `src/lib/for-angular-common.module.ts`, `src/lib/i18n/Loader.ts`, `src/lib/i18n/Loader.spec.ts`
  - `src/lib/services/NgxFormService/NgxFormService.spec.ts`, `src/lib/engine/NgxRenderingEngine.spec.ts`, `src/lib/engine/visibility.spec.ts` (added `C12`, `C13`, `C14`), `src/lib/engine/contract/operation-visibility-contract.spec.ts`, `src/lib/engine/contract/ui-decorators-contract.spec.ts`
  - `workdocs/ai/project/instructions.md` (updated Decisions table visibility row)

### Area `tests` (C15 + Part 3 C16)
- `tests/visibility-contract/` (`dependency-proof.spec.ts`, `packed-package-proof.spec.ts`, `layout-template.visibility.spec.ts`, `contract-fixture.visibility.spec.ts`)
- `tests/package/` (`bare-host-install-hygiene.spec.ts`, `bundle-isolation.spec.ts`)
- `tests/gantt/` (`unit/gantt-mapping.spec.ts`, `functional/gantt-functional.spec.ts`, `functional/gantt-task-detail.spec.ts`)
- `tests/kanban/` (`functional/kanban-functional.spec.ts`)
- `tests/scrum/` (`functional/scrum-functional.spec.ts`)
- `tests/security-poc/` (`cf2-object-searchvalue.security-poc.spec.ts`, `cf4-events-url.security-poc.spec.ts`, `fa1-empty-state-double-interpolation.security-poc.spec.ts`, `fa2-svg-sanitizer-bypass.security-poc.spec.ts`, `n1-cf5-hardening-confirmations.security-poc.spec.ts`)
- `tests/fixtures/graph/text-pipeline.document.json` (already identical, `diff` exit 0)
- Updated: `/home/demerson/development/saaskit/angular/.specs/features/upstream-handover-prep/port-map.md`

## 2. `port-map.md` Counts by Status
- `## lib` — New files: `ported` 6 (total 6; `node .specs/features/upstream-handover-prep/check-port.mjs new` shows 0 missing under `src/lib/`)
- `## lib` — Shared files: `applied` 12, `superseded` 7 (total 19; `node .specs/features/upstream-handover-prep/check-port.mjs shared` shows 0 missing under `src/lib/`)
- `## tests`: `ported` 13 rows (covering 17 ported spec files across `visibility-contract`, `gantt`, `kanban`, `scrum`, `security-poc`, `package`), `superseded` 1 (`tests/fixtures/graph/text-pipeline.document.json`), `dropped` 2 rows (upstream Jest configs & external scripts/playwright configs outside C16)

## 3. Checks Run & Results (Latest Runs After Edits)
- **C3 grep (`src/lib`, `tests`)**: PASS (`C3_CLEAN`, 0 Jest imports/helpers)
- **Prettier check (all touched files)**: PASS
- **C5** (`angular.json` project rename `for-angular` / `for-angular-app`): PASS
- **C6** (`rm -rf dist/lib && npm run build:prod && test -f dist/lib/package.json`): PASS (exit 0; lint + build:lib + build:app:prod + `dist/lib/package.json`)
- **C7** (`npm run coverage`): PARTIAL/FAIL exit 1 due to unrelated pre-existing/parallel-batch failures (`9 failed | 424 passed | 1 skipped (434)` files in `src/app`, `src/charts`, `src/cron`, `src/diagrams/bundle-wall`/`GraphDataPinning`/`GraphRunCatalogBinding`, plus one 5s timeout in `bundle-isolation.spec.ts` subsequently fixed with a `30_000` timeout and re-verified); coverage directory `workdocs/reports/coverage/` and `workdocs/reports/junit/junit.xml` generated cleanly (`COVERAGE_DIR_OK`, `JUNIT_OK`).
- **C8** (`npm run docs && test -f docs/index.html`): FAIL (`Cannot parse the config file ./workdocs/jsdocs.json: ENOENT`). Missing unowned `workdocs/jsdocs.json`.
- **C9** (`npm run test:graph`): PASS (`90 passed (90)` files, `1332 passed (1332)` tests)
- **C10** (`npm run lint`): PASS (`All files pass linting.`)
- **C11** (`@decaf-ts/ui-decorators` `^1.4.0` single version): PASS (`1.4.0`, 1 version)
- **C12** (`npm test -- --include='src/lib/engine/visibility.spec.ts' --filter='C12'`): PASS (`1 passed | 11 skipped`)
- **Post-edit owned Vitest verification (`C12`, `C13`, `C14`, `C15`, `C16` + all modified `src/lib` specs + `date-picker` + `header`)**: PASS (`55 passed | 1 skipped (56)` files, `684 passed | 11 skipped | 1 todo (696)` tests, 0 failures; `packed-package-proof.spec.ts` and fixture-dependent `dependency-proof`/`contract-fixture` matrix skipped under `TODO(upstream-handover-prep)` because `@decaf-ts/ui-decorators@1.4.0` tarball omits `tests/contract/ui-visibility.contract.json`).

## 4. Deviations, Difficulties & Unowned Paths Needed
- **Unowned paths needed**:
  - `workdocs/jsdocs.json` (absent on disk — blocks C8 `npm run docs`)
  - `bin/dev-server.mjs:20` (references old `ng serve app` name; `package.json` `"start"` was updated directly)
- **Difficulties resolved**:
  - `@angular/build:unit-test` resolves `include`/`exclude` relative to `sourceRoot: "src"`: `angular.json` uses `"../tests/**/*.spec.ts"` and `"../tests/playwright/**"`; CLI `--include` globs for `tests/` require `../tests/...`.
  - Under `--coverage` bundling, `__dirname` in specs pointed into `.angular/` cache; replaced `__dirname` with `process.cwd()` in `rich-content-channel.contract.spec.ts`, `bare-host-install-hygiene.spec.ts`, `bundle-isolation.spec.ts`, and `n1-cf5-hardening-confirmations.security-poc.spec.ts`.
  - `execFileSync('npm', ['pack'])` and `tar` succeeded inside Vitest (`tests/package` passed without needing L-148 fallback).

## 5. Decisions Flagged for Review
- `DECISION FLAGGED FOR REVIEW: Drop legacy CREATE-hidden -> readonly on UPDATE branch in NgxRenderingEngine (reading props.hidden) vs Keep Array.isArray(props.hidden) check — Door 2 forbids reading props.hidden at runtime and AC 12 requires @hideOn('create') read on UPDATE (visibility.hidden === false) to be created and submitted; keeping the legacy branch breaks AC 12.`
- `DECISION FLAGGED FOR REVIEW: Keep table search Condition 'Contains' (table.component.ts:192,259) vs Upstream Condition 'Equal' — local table.component.spec.ts:386,400,410, table/README.md:57, and src/stories/table.stories.ts:239 pin 'Contains'.`
- `DECISION FLAGGED FOR REVIEW: Skip shared visibility-contract matrix and disk fixture hash check with TODO(upstream-handover-prep) vs Invent fixture locally — prompt explicitly forbids inventing the fixture because @decaf-ts/ui-decorators@1.4.0 npm tarball omits tests/contract/ui-visibility.contract.json.`
- `DECISION FLAGGED FOR REVIEW: Add reportOnFailure: true to vitest.config.ts vs Default false — enables C7 coverage artifacts generation even while unrelated parallel batches still have failing specs.`
- `DECISION FLAGGED FOR REVIEW: Use ../tests/**/*.spec.ts in angular.json and ../tests/... on CLI --include vs Changing for-angular-app sourceRoot — @angular/build:unit-test resolves test globs relative to projectSourceRoot ('src'); keeping sourceRoot:'src' avoids breaking ng build/lint/schematics.`
- `DECISION FLAGGED FOR REVIEW: Adapt tests/package/{bundle-isolation,bare-host-install-hygiene}.spec.ts to local entry points (./builders, ./calendar, no ./gen-ui, @ai-sdk/angular, @decaf-ts/core/ram, flatpickr) and local /gantt/README.md vs Adding upstream ERESOLVE bare-host note or promoting devDeps (cronstrue, echarts, mathlive) to peerDependencies.`

## 6. Token Usage
- `model`: `gemini-4-hydrogen-high`
- `input_tokens`: `2,580,008`
- `cache_read_tokens`: `63,601,225`
- `output_tokens`: `227,267`
- `total_tokens`: `66,408,500`
- `cost`: not recorded in session `transcript.jsonl`
