# REPORT — BUG-21-12-2026-03 (barcode model page parity with the feature page)

**Base commit:** 5b1783b211bb2667f8df5f1f348152bc977a2199

## Playbook: small-fix

Route: bug. Source artifact:
`workdocs/ai/artifacts/BUG-21-12-2026-03-barcode-model-page-parity-with-feature-p.md` (written by
this planner, not rewritten; the orchestrator archives it after review). The planner also fixed
and committed the task in this run (no implementer, no `IMPLEMENTER-PROMPT.md`).

## Decision

App-only fix at the two demo files that own the differences: `src/app/models/BarcodePageModel.ts`
(layout, intro, panel surface, preview centring, count element, range styling) and
`src/app/handlers/BarcodeHandler.ts` (live scale input, form-control reset through `setValue`,
translated count with language re-sync). The feature page (`src/app/pages/barcode/*`) is the
reference and stays untouched. The kit components already cover every need through existing
inputs (`section` `framed`/`rounded`/`padding`/`className`, `range` `theme`/`className`,
`badge` `fill`/`size`/`className`/`ariaLive`, `card-description`); no library change is needed
and none was made (a `range`/`section` library variant would change shared consumers for one
demo page). The model page keeps the default page shell; a `-mt-4` root class trims the page
title's 24px bottom margin to the reference page's 8px gap above the intro. No proposals
subagent: the differences are mechanical and each has one obvious shape (existing
`CodeEditorPageModel` / `FeatureFlagsPageModel` className-override patterns, existing
`CodeEditorHandler` / `ChartsHandler` translator pattern).

## Files to change

- src/app/models/BarcodePageModel.ts
- src/app/handlers/BarcodeHandler.ts
- src/app/handlers/BarcodeHandler.spec.ts
- src/assets/core.css (generated; regenerated with `npm run build:lib-css`)

## Baseline gates

Measured by the planner at base `5b1783b2` (logs in `evidence/`):

- App specs: `npm run test:app` → 1 failed | 74 passed (75 files), 1 failed | 441 passed (442
  tests), exit 1 (`evidence/baseline-app-spec.txt`). The only failure is pre-existing
  `src/app/AppRoutes.spec.ts:174` (expects removed `scrum-model` / `math-model` paths against the
  owner's uncommitted `src/app/AppRoutes.ts` route unification); out of scope and filed as
  `workdocs/ai/artifacts/BUG-21-12-2026-04-approutes-spec-out-of-sync-with-uncommit.md`.
- Typecheck app: `npx tsc -p tsconfig.app.json --noEmit` → exit 0
  (`evidence/baseline-tsc-app.txt`).
- Typecheck spec: `npx tsc -p tsconfig.spec.json --noEmit` → exit 0
  (`evidence/baseline-tsc-spec.txt`).
- Lint: `rtk proxy npm run lint` → `All files pass linting.`, exit 0
  (`evidence/baseline-lint.txt`).
- Generated CSS: `npm run check:lib-css` → all committed assets match, exit 0
  (`evidence/baseline-check-lib-css.txt`).
- No library build, Storybook build, docs or full lib suite: app-local change (flow "Gates" 3).
  Dev server was already up (`http://localhost:8110/` answered 200) and reused.

Sequencing: sequential (single planner run on `small-fix`; two commits: red test, then fix).

## Complexity

3/10 — two app files (one model, one handler) plus the generated `src/assets/core.css` and one
existing spec; demo-only page, no public API, data migration or one-way door; low regression
risk, with the handler's form-control sync and translation covered by the new regression tests.

## Regression test

required: `src/app/handlers/BarcodeHandler.spec.ts` —
`applies the symbology and scale selections while the slider moves` guards the live scale
`inputEvent` -> preview options wiring; `resets the textarea and slider through their setValue
path` guards the form-control reset sync; `mirrors the payload into the barcode and counts its
characters` and `translates the character count and re-syncs on language changes` guard the
translated `barcodePage.char_count` text, language-change re-sync and clearing on blank payload.
Signal: handler behaviour changed and no test guarded it today (plus the pre-existing suite
failed for the four missing behaviours on the test-only commit).

## Resolution

**What changed, at which layer, why that layer.**

- `src/app/models/BarcodePageModel.ts` — added the intro `ngx-decaf-card-description`
  (`barcodePage.intro`, `max-w-[68ch]`, `dark:text-gray-100!`) as row 1 of the root section;
  moved controls/preview to row 2 with a 16px row gap and 16px column gutter (`-mt-4` trims the
  default page title margin). Both panel sections keep `framed: true` for the outline, drop the
  `rounded-md`/`p-3` defaults (`rounded: false`, `padding: 'blank'`) and carry the reference
  surface (`rounded-xl bg-gray-50 p-4 dark:bg-gray-800`); controls `md:w-80` (320px); preview
  `flex min-h-80 flex-col justify-center`. The count badge keeps its writable `content` model
  but renders plain centred muted base text (`fill: 'clear'`, `size: 'large'`, span overrides,
  hidden when empty, `ariaLive: 'polite'`). The range instance receives the reference label
  (`font-semibold text-gray-900 dark:text-gray-100`), readout (`dark:text-gray-100`) and a
  `className` whose important arbitrary variants match the 14px borderless primary thumb and
  primary/neutral track in both palettes. JSDoc updated on the module and all three model
  classes and new constants.
- `src/app/handlers/BarcodeHandler.ts` — `sync()` translates `barcodePage.char_count` with
  `{ count }` through the engine-injector `TranslateService` (English fallback) and clears on a
  blank payload; `wireLanguage()` subscribes once to `onLangChange` and re-syncs; the scale
  branch subscribes `inputEvent` (live drag); `reset()` writes textarea and scale through the
  fields' public `setValue` (syncs the reactive form control and value model). JSDoc updated on
  the module, `BarcodeHandler`, `sync`, `reset`, `wireLanguage`, `render`, `translator`,
  `translateCount`, and the new `IBarcodeScale` interface.
- `src/assets/core.css` — regenerated with `npm run build:lib-css` for the new Tailwind
  utilities (`evidence/after-build-lib-css.txt`); `npm run check:lib-css` passes.

**Proof — before (red, test-only commit `b0f4792d`).** `evidence/red-app-spec.txt`, decisive
lines:

```
FAIL src/app/handlers/BarcodeHandler.spec.ts > BarcodeHandler > mirrors the payload into the barcode and counts its characters
FAIL src/app/handlers/BarcodeHandler.spec.ts > BarcodeHandler > applies the symbology and scale selections while the slider moves
FAIL src/app/handlers/BarcodeHandler.spec.ts > BarcodeHandler > resets the textarea and slider through their setValue path
FAIL src/app/handlers/BarcodeHandler.spec.ts > BarcodeHandler > restores defaults on every control through the reset click
FAIL src/app/handlers/BarcodeHandler.spec.ts > BarcodeHandler > translates the character count and re-syncs on language changes
Test Files  2 failed | 73 passed (75)
     Tests  6 failed | 438 passed (444)
```

(The sixth failure is the pre-existing `AppRoutes.spec.ts` one.) Live before proof in
`evidence/REPRO.md` (`## Broken state`).

**Proof — after (green, fix commit `0313c075`).** `evidence/after-app-spec.txt`:

```
Test Files  1 failed | 74 passed (75)
     Tests  1 failed | 443 passed (444)
```

Only the pre-existing `AppRoutes.spec.ts` failure remains (BUG-21-12-2026-04). Gates at the head:

- `npx tsc -p tsconfig.app.json --noEmit` → exit 0 (`evidence/after-tsc-app.txt`).
- `npx tsc -p tsconfig.spec.json --noEmit` → exit 0 (`evidence/after-tsc-spec.txt`).
- `rtk proxy npm run lint` → `All files pass linting.`, exit 0 (`evidence/after-lint.txt`).
- `npm run check:lib-css` → all committed generated CSS matches, exit 0
  (`evidence/after-check-lib-css.txt`).
- Prettier check on the three touched app files → all formatted correctly.
- Live browser verification (1440 and 390, light and dark, en and pt, empty and error states;
  `evidence/REPRO.md`; screenshots git-ignored under `workdocs/ai/reports/barcode-parity-shots/`):
  intro, tinted rounded panels, centred barcode and count, translated count, slider styling,
  live scale input, reset, empty/error states all match the feature page; language change
  re-syncs the count live. Residual: panels are 358px tall vs the reference's 368px (the kit
  range input box is 8px tall vs the native 16px input), and the native track remainder is
  `#efefef` vs Tailwind gray-200 `#e5e7eb`; the visible 8px track, 14px thumb and colours match.

**Commits** (no push; no AI attribution lines; only task paths staged with pathspec):

- `b0f4792deac768a201c22022765913bfa121046d` — `DECAF-26 test(barcode): reproduce model page parity gaps`
- `0313c075c5fff200401590e07a56b1d2eedadd23` — `DECAF-26 fix(barcode): match model page to feature page`

**Changed files:**

- `src/app/models/BarcodePageModel.ts` (committed in 0313c075)
- `src/app/handlers/BarcodeHandler.ts` (committed in 0313c075)
- `src/assets/core.css` (generated; committed in 0313c075)
- `src/app/handlers/BarcodeHandler.spec.ts` (committed in b0f4792d)
- `workdocs/ai/tasks/BUG-21-12-2026-03-barcode-model-page-parity-with-feature-p/` — `REPORT.md`,
  `REVIEWER-PROMPT.md`, `evidence/` (flow folder, uncommitted)
- `workdocs/ai/artifacts/BUG-21-12-2026-03-barcode-model-page-parity-with-feature-p.md` — source
  artifact (uncommitted; archived by the orchestrator)
- `workdocs/ai/artifacts/BUG-21-12-2026-04-approutes-spec-out-of-sync-with-uncommit.md` —
  out-of-scope pre-existing failure filed (uncommitted)
- `workdocs/ai/reports/barcode-parity-shots/` — git-ignored screenshots (never committed)

**Deviations:** `src/assets/core.css` was regenerated while the parallel math task had in-flight
edits in the checkout, so its generated diff also carries two unrelated utility rules from that
task's working tree (`min-h-[calc(var(--dcf-control-height)-0.25rem)]` and `...+0.25rem`); the
math task owns them and will regenerate the shared asset on its close. Other concurrent commits
on the branch (`ea7ba13a`, `aba27792`, `4b273d4d`, `fbb44435`) are other tasks' work and were not
touched.

**Flagged decisions:** none.

**Documented symbols touched:** `BarcodeHandler` module/class plus `sync`, `reset`, `render`,
`wireLanguage`, `translator`, `translateCount`; `BarcodePageModel` module and
`BarcodeControlsModel`, `BarcodePreviewModel`, `BarcodePageModel` class docs; new documented
constants `INTRO_CLASS`, `PANEL_CLASS`, `PANEL_ROWS_CLASS`, `ROOT_GUTTER_CLASS`,
`PREVIEW_CLASS`, `SCALE_CLASS`, `SCALE_THEME`, `COUNT_CLASS`.

## Tokens

- planner: not available
