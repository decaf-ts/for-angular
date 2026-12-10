---
author: claude/sonnet-5.5
session: 2f91fb4e-c258-4bfe-8415-2bf316e578f2
date: 2026-12-09
resolved_by: "claude-code/deepseek-v4.1-flash-2"
resolved_session: "053484957420"
resolved_at: "2026-12-10"
resolution: "fixed"
resolution_note: "pressKey releases ambient focus synchronously before dispatching N and ?, so the spec no longer depends on document focus; regression case added"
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

## Resolution (2026-12-10)

Cause proven, at the branch level. `GraphKeyboardShortcutsService.onKeyDown` returns **before**
dispatching `N` and `?` while `isFocusInInput()` is true
(`src/diagrams/components/graph/services/GraphKeyboardShortcutsService.ts:130`), while `Cmd/Ctrl+K`
is handled above that guard (`:96`). That is exactly the observed split: K passed in the same run.

Proof, forcing the suspected focus state on the same spec
(`npm run test:all -- --include='diagrams/components/graph/components/graph-renderer/graph-renderer-palette-trigger-flow.spec.ts'`):

```
Error: OUT focused=INPUT open=false          ← reproduces the lines 383/396 assertion
Error: OUT afterBlur open=true step=trigger  ← releasing focus restores the dispatch
```

Where the focus came from: the spec assumed no editable control holds focus, and nothing in the
file re-establishes a known focus state. `src/test-setup.ts` documents that "the spec files of a
runner thread share one document", which is what a runner with `isolate: false` produces — the
Angular unit-test builder's own default, and the setting in force while `angular.json` had no
`runnerConfig` (before `f34c8981`, 2026-12-09 18:54). `vitest.config.ts`, created in that commit,
now resolves `isolate: true` (probed through `__vitest_worker__.config`), so a cross-file leak is
no longer possible in the current tree; the spec's dependence on ambient focus remained.

Fix (spec only, no product behaviour change): the `pressKey` helper now releases the focused
element synchronously immediately before it dispatches, so a timer or microtask from a leaked focus
trap cannot interleave, and the new case `still dispatches the plain-key shortcuts after releasing
a leftover focused field` pins it. The focus-suppression contract stays proven where it belongs, in
`GraphKeyboardShortcutsService.spec.ts` (`suppresses N, / and ? while focus is in an input`).

Verification: scoped spec 15/15 passed; `npm run test:fast` 428 files, 6529 passed, 1 skipped,
1 todo; `npx tsc -p tsconfig.spec.json --noEmit` clean; Prettier clean.
