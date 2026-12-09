---
author: claude/sonnet-5.5
session: 2f91fb4e-c258-4bfe-8415-2bf316e578f2
date: 2026-12-09
---

# BUG-09-12-2026-01 - graph renderer `N` and `?` shortcut specs failed once under coverage

## Context

Found while verifying BUG-08-12-2026-06 with `npm run coverage`. Failed in 1 of the 3 full runs made
after that fix; the other 2 were green. Its relation to that fix is not proven either way.

## Symptom

`src/diagrams/components/graph/components/graph-renderer/graph-renderer-palette-trigger-flow.spec.ts`,
`global keyboard shortcuts reach the picker`:

- `N opens the trigger step for an empty workflow` (line 383): `paletteOpen()` expected true, got false.
- `? reveals the cheat sheet` (line 396): same assertion failure.

`Cmd/Ctrl+K opens the command palette surface`, just before them, passed.

## Starting point (hypothesis, not proven)

Unlike `Cmd/Ctrl+K`, the `N` and `?` branches of `GraphKeyboardShortcutsService.onKeyDown` return early
when `isFocusInInput()` is true. A focused input or editable element left by an earlier test or spec
would produce exactly this pattern. Capture `document.activeElement` on failure to confirm.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
