# Failing-tests fix — 2026-12-11

Delegate run from memory page `prompts/fix-failing-tests-r3.md`
(page_id `01a26728-20c7-7c02-b7a6-98b95e989192`). Branch `DECAF-26_newForAngular`, main checkout,
no commits made.

## Failures and fixes

### 1. `src/lib/components/card/card.component.spec.ts` — 12 tests NG0201 (no provider for `ActivatedRoute` -> `NgxRouterService`)

Verified root cause: the owner's uncommitted edit made `DcfCardDescriptionComponent extends
DcfBaseDirective` (`src/lib/components/card/card.component.ts:167`). `DcfBaseDirective` injects
`NgxRouterService` (`src/lib/directives/base/base.directive.ts:436`), which injects
`ActivatedRoute`. Two describes create the description component directly and had no router
providers: `DcfCard content companions` (4 tests, no `configureTestingModule` at all) and
`DcfCardDescriptionComponent content input` (11 tests, only `TranslateModule.forRoot()`).
The main `DcfCardComponent` describe already had `providers: [provideRouter([])]` and passed.

Fix (test, not code — the owner's edit stays):

- `DcfCard content companions`: added a `beforeEach` with
  `TestBed.configureTestingModule({ providers: [provideRouter([])] })` (same pattern as
  `checkbox.component.spec.ts:14` and `lang-toggle-button.component.spec.ts`, whose comment
  documents the exact DI chain).
- `DcfCardDescriptionComponent content input`: added `providers: [provideRouter([])]` to the
  existing `beforeEach` configuration.

### 2. `npm run build:lib` — `Cannot destructure property 'pos' of 'file.referencedFiles[index]'`

Verified root cause (L-252): `src/lib/components/card/card.component.ts:23` imported
`DcfBaseDirective` from the `src/**` barrel `'src/lib/directives'`. A cross-root `src/**` import
inside `src/lib` breaks the TS 6 ng-packagr partial-emit program graph.

Fix (code, one line): import from the defining file by relative path —
`import { DcfBaseDirective } from '../../directives/base/base.directive';` — the same import
style as `empty-state.component.ts:9` and `searchbar.component.ts:55`.

Cycle check (L-102): `base.directive.ts` imports only engine, services, i18n and shared
(`src/lib/directives/base/base.directive.ts:7-45`); no components barrel, no cycle.
`npx tsc -p tsconfig.lib.json --noEmit --sourceMap` = exit 0.

### 3. `tests/package/bundle-isolation.spec.ts` — 52 tests failing

Root cause confirmed as the reported hypothesis: `dist/lib` was stale/partial from the failed
build (item 2). After the fixed `npm run build:lib` produced a fresh `dist/lib`, the spec passes
with no change — 0 FAIL lines for `tests/package` in both final runs.

### 4. `src/gantt/components/gantt/gantt.component.spec.ts > shows the rejection reason...` (BUG-11-12-2026-07)

Out of scope, untouched (`src/gantt/**` not edited). Settled by the concurrent
`form-elements-r2` session restoring the standalone error block (date-picker included): the test
has 0 FAIL lines in the final `npm run test:all`.

## In-flight failures observed (not mine, not fixed by me)

First `npm run test:all` run (19:25) failed 4 tests inside the concurrent session's files, while
it was mid-edit:

- `file-input.component.spec.ts > inside a crud-field host renders no own error and still points at the shared error id`
- `file-input.component.spec.ts > standalone in error renders one shared field error and the input points at its id`
- `text-area.component.spec.ts > inside a crud-field host renders no own error and still points at the shared error id`
- `text-area.component.spec.ts > standalone in error renders one shared field error and the control points at its id`

Minutes later `npm run test:fast` (19:31) and the final `npm run test:all` (19:34) pass them:
the `form-elements-r2` session landed its fix in between. No file of that session was edited,
stashed or formatted by this run.

## Files changed

- `src/lib/components/card/card.component.ts` — the import line only (barrel -> defining file).
- `src/lib/components/card/card.component.spec.ts` — two `beforeEach` provider additions; one
  test now passes `translatable: false` explicitly (see decision below).
- `src/lib/components/card/README.md` — documents that `translatable` is inherited from
  `DcfBaseDirective` with default `true` (the old text said default `false`).

No `package.json`, lockfile, `dist/` hand edits, seeds, `src/gantt/**`, form-elements files,
`instructions.md`; no commits; nothing reverted of the owner's card change.

## DECISION FLAGGED FOR REVIEW

1. `DECISION FLAGGED FOR REVIEW: DcfCardDescriptionComponent.translatable default true (inherited from DcfBaseDirective, base.directive.ts:93) vs old local default false — the owner's edit inherits the base input, which flips the default for bare `content` text from verbatim to translate-pipe; missing keys render the key itself, so non-key text stays visually identical, but a string that collides with a translation key would now translate. README updated; no code change made (the edit is the owner's and stays).`
2. `DECISION FLAGGED FOR REVIEW: test 'translatable false renders the key verbatim' now sets translatable: false explicitly vs relying on the old default — with the base default true, the test as written stopped proving what its name says; the explicit input keeps the original proof intent.`

Tooling note (not a defect): one `npm run lint` attempt returned a wrapper (rtk) mangled JSON
report claiming 22 errors/5 warnings from `.angular/cache/**` dependency files; the direct gate
`npm run lint` (ng lint for-angular) exits 0 with "All files pass linting."

## Gate results (final order, one at a time, no heavy jobs in parallel)

| # | Command | Result |
| --- | --- | --- |
| 1 | `npx tsc -p tsconfig.app.json --noEmit` | exit 0 |
| 1 | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| 2 | `npm run lint` | exit 0 — All files pass linting |
| 3 | `npm run build:lib` | exit 0 — built to `dist/lib` |
| 4 | `npm run test:all` | 428 files passed (428), 6645 tests passed, 1 skipped, 1 todo — exit 0 |
| 5 | `npm run test:fast` | 428 files passed (428), 6645 tests passed, 1 skipped, 1 todo — exit 0 |
| 6 | `npm run test:app` | 58 files passed (58), 363 tests passed — exit 0 |

(Intermediate runs: first `test:all` at 19:25 had the 4 in-flight form-elements failures above;
`build:lib` also ran once before the final one, both exit 0 after the import fix.)

## What is left

Nothing. All reported failures resolved; no test deleted, skipped or weakened.

STATUS: DONE
