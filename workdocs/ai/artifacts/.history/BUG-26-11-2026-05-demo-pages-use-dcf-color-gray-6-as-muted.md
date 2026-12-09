---
author: claude-code/claude-sonnet-5-5
session: 74127b4e-e42c-4afa-a9bc-3cb1f5c4f2c3
date: 2026-11-26
resolved_by: "claude-code/claude-sonnet-5-5"
resolved_session: "74127b4e-e42c-4afa-a9bc-3cb1f5c4f2c3"
resolved_at: "2026-11-26"
resolution: "fixed"
resolution_note: "page templates use text-gray-500 dark:text-gray-100; token unchanged"
---

# BUG: demo pages use `--dcf-color-gray-6` as muted text, low contrast in dark mode

## Context

- **Found during:** contrast review of the barcode demo page on 2026-11-26. Not part of a spec-linked task.
- **Unrelated work in tree:** the uncommitted lazy-import changes do not touch these styles, so they are not the cause.

## Symptom

- The token `--dcf-color-gray-6` is used as text colour for muted text.
- On the dark card of `/features/barcode` it measured **2.18:1**, below WCAG 2.2 AA (4.5:1 for normal text). Measured by the delegate that fixed the barcode page on 2026-11-26.
- The same token is used on other demo pages. Those pages were **not measured**.

## Evidence

- Token used as text colour, not yet measured on these pages:
  - `src/app/pages/calendar/calendar.page.scss` lines 14, 52, 94, 153
  - `src/app/pages/chat/chat.page.scss` lines 21, 93
  - `src/app/pages/code-editor/code-editor.page.scss` lines 17, 62, 82, 99
  - `src/app/pages/math/math.page.scss` line 12
  - `src/assets/theme/overrides/ionic.scss` line 731
- The barcode fix used Tailwind classes `text-gray-500 dark:text-gray-400` in place of the token.

## Expected

- Muted text meets WCAG 2.2 AA (4.5:1) in both light and dark themes.

## Suggested starting point

- Measure each listed usage in dark mode on the card or background it sits on. Measure on canvas-composited pixels, because computed colours may be `oklch()`.
- Replace the token where it fails, using the same pattern as the barcode fix, or a token that passes in both themes.
- Check `src/assets/theme/overrides/ionic.scss:731` separately. It is a shared override and may affect more screens than the demo pages.

## Status

Open. Not fixed.

---

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
