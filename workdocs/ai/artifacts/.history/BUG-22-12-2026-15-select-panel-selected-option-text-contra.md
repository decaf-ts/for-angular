---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# BUG-22-12-2026-15: the selected option of the custom select panel fails text contrast in dark

## Found while

Planning `BUG-22-12-2026-13`, comparing the `ion-select` popover with the custom panel. Not part of that task.

## Symptom and evidence

In dark, the text of the selected option is 3.95:1 while the row is hovered: `rgb(132, 118, 224)` on `rgb(30, 41, 57)`.
WCAG 2.2 SC 1.4.3 asks for 4.5:1. Without the hover it is 4.95:1.

Measured on `/features/form-elements` with the custom combobox of `ngx-decaf-select`. The classes are
`dark:text-primary-400` (`optionSelected`) and `dark:hover:bg-gray-800` (`option`) in
`src/lib/components/form-elements/select/theme.ts`. `optionActive` uses the same gray, so the keyboard-active row should
fail too (not measured). `ngx-decaf-multi-select` reuses `optionSelected`.

Reproduce: dark palette, pick an option, open the panel again and point at the selected row.

## Suggested fix / starting point

`dark:text-primary-300` in `optionSelected`, the step the popover fix of `BUG-22-12-2026-13` uses (6.23:1 hovered there).

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
