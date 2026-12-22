---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# TICKET-22-12-2026-03: Raise the control size tokens only on coarse pointers

## Found while

Owner question and decision on 2026-12-22, planned at base `e3e83247`. A narrow window on a screen without touch shows
44px controls. The owner wants the 36px base to stay as it is and the 44px override to apply only to screens that need it.

## What is missing

`src/assets/theme/variables.scss:319` raises `--dcf-control-height` to 2.75rem (44px) and `--dcf-font-size` to 1rem
(16px) inside `@media (max-width: 767.98px), (pointer: coarse)`. The width condition also catches a narrow window used
with a mouse. Measured on `/features/form-elements` at 390px with a fine pointer: input and button 44px, text 16px.

36px is accessible: WCAG 2.2 AA (2.5.8) asks for 24px. 44px is the AAA size (2.5.5) and helps touch; 16px text stops iOS
from zooming on focus. Both reasons apply to touch screens only.

## Expected

| Screen | Control | Base font |
| --- | --- | --- |
| Wide, fine pointer | 36px | 14px |
| Narrow, fine pointer | 36px (44px today) | 14px (16px today) |
| Touch, any width | 44px | 16px |

## Starting point

Change the query to `@media (pointer: coarse)`, then update the specs, comments, READMEs, `DESIGN.md`, skills and the
sizing decision that state the old rule. The full list and the reasons are in `workdocs/ai/tasks/TICKET-22-12-2026-03-raise-control-size-tokens-only-on-coarse/REPORT.md`.

## Closing

**"The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it; in a
team-mode session the orchestrator's closing commit does it, after the reviewer approves."**
