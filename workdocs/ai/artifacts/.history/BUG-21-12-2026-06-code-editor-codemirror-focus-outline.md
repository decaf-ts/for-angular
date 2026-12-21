---
author: claude/haiku-5.5
session: unknown (subagent; caller did not pass a session id)
date: 2026-12-21
---

# BUG-21-12-2026-06 - code editor shows CodeMirror focus outline

## Context

Found 2026-12-21 while filing follow-ups on branch `DECAF-26_control-size-tokens`. Task: file bugs and tickets only, no code change.

## Symptom

When the code editor has focus, CodeMirror's base dotted outline is drawn on the editor root, on top of the library focus indicator (the `focus-within` border and ring).

## Evidence

- `node_modules/@codemirror/view/dist/index.js:6980` is CodeMirror's base theme: `"&.cm-focused"` sets a default outline "to make sure a focused editor is visually distinct". It is always applied.
- `src/code-editor/components/code-editor/theme.ts:46` gives the host the single focus indicator: `focus-within:border-primary-500 focus-within:ring-3 ...`.
- `src/code-editor/components/code-editor/code-editor.component.scss:3-7` styles `.dcf-code-editor-host .cm-editor` (height, font, size) but has no `outline` reset for `.cm-focused`.
- `src/code-editor/components/code-editor/code-editor.component.ts:294` and `:371-375` load only `oneDarkTheme` and the highlight style; nothing turns the base outline off.
- `src/code-editor/components/code-editor/code-editor.component.spec.ts:462` tests the focus classes on the host and fallback, not the CodeMirror outline.

## Reproduce

1. Open a page with `ngx-decaf-code-editor` (code or formula mode).
2. Click into the editor. A dotted outline appears inside the host border, in addition to the ring.

## Suggested fix

In `code-editor.component.scss`, add `outline: none` for `.dcf-code-editor-host .cm-editor.cm-focused` (specificity beats the base theme). Also check the formula mode. Add a spec or a visual check. Do not add a new colour.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
