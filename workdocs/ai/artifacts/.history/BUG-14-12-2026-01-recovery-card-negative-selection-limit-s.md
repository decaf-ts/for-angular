# BUG-14-12-2026-01: recovery card shows a phantom "+N more" note for a negative selectionLimit

Status: open. Found 2026-12-14 while resolving TICKET-13-12-2026-02.

## Problem

`HarnessRecoveryCardComponent` documents "A negative `selectionLimit` means no cap" (class JSDoc, `src/harness-ui/recovery/harness-recovery-card.component.ts:46-49`). `rows()` honours it and renders every undecided row. `hiddenUndecided()` does not: with `selectionLimit: -1` it counts every rendered row as hidden, so the card shows the `recovery-more` note ("+N more sessions need a decision") for rows the user can see.

Expected failing test: `src/harness-ui/recovery/harness-recovery-card.component.spec.ts:304` (marked `it.fails`).

## Root cause

The row cap is computed twice, two different ways:

- `rows()` (`harness-recovery-card.component.ts:515-525`) uses `view.items.length` when the limit is negative.
- `hiddenUndecided()` (`harness-recovery-card.component.ts:531-536`) uses `0` for the same case.

## Expected behaviour

A negative `selectionLimit` means no cap: every undecided row renders and no `recovery-more` note appears. `rows()` and `hiddenUndecided()` share one cap rule.
