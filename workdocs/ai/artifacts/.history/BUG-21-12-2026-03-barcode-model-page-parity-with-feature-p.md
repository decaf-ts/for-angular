---
author: claude-code
session: 574a2bef-bc03-4d58-aa50-294ec04cc7ae
date: 2026-12-21
---

# BUG-21-12-2026-03 - Barcode model page does not match the barcode feature page

## What was being done when it was found

2026-12-21, planner run for the owner report on the barcode model route in
`/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch
`DECAF-26_control-size-tokens`, base commit `5b1783b211bb2667f8df5f1f348152bc977a2199`. Both routes
were compared live against the dev server (`npm start`, port 8110, reused) with `playwright-cli`:
the hand-written feature page `/features/barcode` (`src/app/pages/barcode/barcode.page.*`, the
reference) and the model page `/models/barcode-model` (`src/app/models/BarcodePageModel.ts`,
`src/app/handlers/BarcodeHandler.ts`).

Owner report (Portuguese, verbatim): "a pagina barcode-model tem diferenças em relação a features
model, iguala"

Full evidence: `workdocs/ai/tasks/BUG-21-12-2026-03-barcode-model-page-parity-with-feature-p/evidence/REPRO.md`
and `evidence/REPRO-shots/` (screenshots are git-ignored under `workdocs/ai/reports/barcode-parity-shots/`,
never committed).

## Symptom and evidence

### Visual and copy differences (1440px, light and dark)

1. **Missing intro paragraph.** The feature page renders `barcodePage.intro` under the title
   (`src/app/pages/barcode/barcode.page.html:11-15`); the model page has no description element
   (`src/app/models/BarcodePageModel.ts`).
2. **Panels have no tint and use different radius/padding/width.** Feature panels
   (`.dcf-barcode-page__controls` / `__preview`, `src/app/pages/barcode/barcode.page.scss:20-27`)
   render `background: var(--dcf-color-surface)` (gray-50 light, gray-800 dark),
   `border-radius: var(--dcf-radius-md)` (12px), `padding: var(--dcf-padding)` (16px), controls
   column `minmax(15rem, 20rem)` (320px). Model sections use `framed: true`
   (`src/app/models/BarcodePageModel.ts:139-153`), which paints border + `rounded-md` (6px) +
   `p-3` (12px) and transparent background; controls width is `md:w-[330px]` (measured 330px vs
   320px) and internal field gap is 12px vs the feature page's 16px.
3. **Preview not centred and no min-height.** Feature preview is a centred flex column
   (`min-height: 20rem`, `align-items/justify-content: center`, gap 12px; `barcode.page.scss:56-63`),
   so the barcode is centred with the character count centred below it. The model preview section
   lays its two rows top-aligned (`BarcodePageModel.ts:97-154`); the barcode sits at the top of
   the panel and the count row at the left.
4. **Character count rendered as a left-aligned badge with wrong, untranslated copy.** Feature
   renders `barcodePage.char_count` (`{count} characters encoded` / `{count} caracteres
   codificados`) as plain muted centred text (`text-gray-500 dark:text-gray-100`), hidden when the
   payload is blank (`barcode.page.html:74-79`). Model renders an `ngx-decaf-badge`
   (`color: light, size: small, className: 'w-full'`, `BarcodePageModel.ts:116-123`) whose text is
   the hard-coded English string `${payload.length} characters` from
   `src/app/handlers/BarcodeHandler.ts:98`. In Portuguese it stays English; when the payload is
   blank the badge renders an empty gray pill instead of disappearing.
5. **Scale control styling differs.** Feature label is 14px/600 weight in inherited text colour,
   native range accent-coloured primary, value readout 14px/400 muted
   (`text-gray-500 dark:text-gray-100`). Model `ngx-decaf-range` uses its default theme: label
   `text-sm font-medium text-gray-700 dark:text-gray-300` (500, gray-700/gray-300), 20px thumb
   with a 2px gray border (feature: ~14px, no border), and feedback `dark:text-gray-400`; in dark
   mode the track remainder and thumb change to gray-700 / primary-400, while the feature native
   slider keeps the primary fill and a light remainder in both palettes.
6. **White quiet zone absent.** The barcode SVG already carries a white background and padding
   (`DcfBarcodeComponent`); it is only invisible on the model page because the panel background is
   transparent over the white card. Tinting the panel restores it.

### Behaviour differences

7. **Scale does not update the preview live while dragging.** Feature binds `(input)` and updates
   the preview on every slider move (`barcode.page.html:39-47`); `BarcodeHandler.render` subscribes
   only to the range `changeEvent` (`src/app/handlers/BarcodeHandler.ts:154-159`), so the SVG only
   updates when the pointer is released. Reproduced live: dispatching `input` at scale 8 leaves the
   SVG at 160px and the readout at `4×`; dispatching `change` renders 320px / `8×`.
8. **Reset leaves the slider out of sync.** Feature reset restores `payload`, `symbology` and
   `scale` signals (`barcode.page.ts:54-58`). Model reset writes
   `BarcodeHandler.scale?.value.set(DEFAULT_SCALE)` (`BarcodeHandler.ts:109`), but the range is
   rendered in its form-group branch (`[formControlName]`, template does not bind `[value]`), so
   the form control and DOM input keep the old value. Reproduced live: scale 10 → Reset → readout
   `4×` and preview at 160px while the slider thumb/control stay at 10 (and form control stays 10).
   The same form-control sync is missing for the textarea reset (`textarea?.value.set`), which
   leaves its `FormControl` stale even though the DOM `[value]` binding shows the default.

Both pages show the same translated empty state (`DcfBarcodeComponent`) and error message (`Unable
to render this barcode.`), and the same `15 characters encoded` position is missing on the model
page for the reasons above.

## Suggested starting point

Fix in the demo app (`src/app/models/BarcodePageModel.ts` and `src/app/handlers/BarcodeHandler.ts`),
using the kit components and the model page conventions (see `decaf-angular-pages` and
`decaf-angular-renderer` handler-driven-state):

- Add an intro `ngx-decaf-card-description` (`content: 'barcodePage.intro'`, `translatable: true`,
  `max-w-[68ch]`, `dark:text-gray-100!`) as the first root row above the two panels.
- Give both panel sections the feature surface tokens via section props/className:
  `bg-gray-50 dark:bg-gray-800`, `rounded-xl`, `p-4`, controls `md:w-80`, 16px row gap; keep
  `framed: true` for the outline; centre the preview (`flex flex-col justify-center min-h-80`).
- Turn the count badge into plain centred muted `text-base` text, translate it with
  `barcodePage.char_count` + `{ count }` through `TranslateService` (with `onLangChange` re-sync,
  like `CodeEditorHandler`/`ChartsHandler`), and hide it when the payload is blank.
- Theme the range instance (`theme` input for label/feedback, className overrides for the thumb
  size/border and the dark palette fill/remainder) to match the reference slider.
- Subscribe the scale control to `inputEvent` and reset textarea and scale through the fields'
  public `setValue` (syncs the form control) instead of a bare `value.set`.
- Update `src/app/handlers/BarcodeHandler.spec.ts` (regression: live input update, reset through
  `setValue`, translated/empty count) and regenerate `src/assets/core.css` (`npm run build:lib-css`)
  if new utility classes are introduced (`npm run check:lib-css` must pass).

No `src/app/AppRoutes.ts` change is needed or allowed (owner's uncommitted edits).

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it; in a team-mode session the orchestrator's closing commit does it, after
the reviewer approves.
