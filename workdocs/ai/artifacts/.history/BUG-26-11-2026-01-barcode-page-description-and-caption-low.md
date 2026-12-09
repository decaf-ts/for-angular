---
author: claude-code/claude-sonnet-5-5
session: 74127b4e-e42c-4afa-a9bc-3cb1f5c4f2c3
date: 2026-11-26
resolved_by: "claude-code/claude-sonnet-5-5"
resolved_session: "74127b4e-e42c-4afa-a9bc-3cb1f5c4f2c3"
resolved_at: "2026-11-26"
resolution: "fixed"
resolution_note: "muted text uses gray-500 and dark gray-400; barcode image always white with padding"
---

# BUG: barcode page description and caption are low contrast in dark mode

## Context

- **Found during:** a browser visual check of the demo route `/features/barcode` with `prefers-color-scheme: dark`. Not part of a spec-linked task.
- **Date observed:** 2026-11-26.
- **Unrelated work in tree:** the uncommitted bwip-js lazy-import change does not touch page files, so it is not the cause.

## Symptom

- The page description under the "Barcode" title and the caption "15 characters encoded" render as faint grey on the dark card.
- Both are barely readable in the screenshot.
- Contrast ratio was **not measured**.

## Evidence

- Visual evidence only: a browser screenshot taken 2026-11-26 in dark scheme.
- The grep for `text-gray` and `dark:` in `src/app/pages/barcode/barcode.page.html` matched nothing. The colour is likely set in the page SCSS or in a shared class. Check there first.

## Expected

- WCAG 2.2 AA contrast (4.5:1 for normal text) in both light and dark themes.
- Measure the actual colours before and after the fix. Paint the background and text on a canvas and read the pixels back, because computed colours may be `oklch()` (see LESSONS L-267).

## Suggested starting point

- Open `src/app/pages/barcode/barcode.page.html` and its styles file (`.scss`/`.css` next to it).
- Find the rule that sets the colour of the description and the caption.
- If it is a shared kit class, fix it there and keep the change scoped to the dark variant. Check the matching component theme (`theme.ts`) before adding classes to a template.

## Status

Open. Not fixed.

---

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
