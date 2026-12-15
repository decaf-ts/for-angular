---
author: claude-code/deepseek-v4.1-flash
session: not available
date: 2026-12-15
---

# BUG-15-12-2026-03 - scoped-panel contrast spec fails on formatted color-mix tokens

## Context

Found 2026-12-15 while running the planner baseline gates for
`TICKET-15-12-2026-05` on branch `DECAF-26_newForAngular` at base commit
`de3a38f69c182c592ffeaf80b9f8246ae4da8f55`. Pre-existing and unrelated to that
port (the port touches only harness-ui providers/workspaces, docs and package
version).

## Symptom and evidence

`npm run test:fast -- --include='harness-ui/**/*.spec.ts' --include='lib/components/rich-content-channel.contract.spec.ts'`
exits 1 with:

```
FAIL src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts
  > scoped-panel AA contrast tokens
  > defines the four AA-safe strong aliases against the theme foreground
AssertionError: expected 'color-mix( in srgb, var(--dcf-alias-b…'
to contain 'color-mix(in srgb,'
Expected: "color-mix(in srgb,"
Received: "color-mix( in srgb, var(--dcf-alias-brand-accent) 55%, var(--dcf-alias-text-primary) )"
  at src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts:89:21
```

Files: 62 passed, 1 failed (63). Tests: 812 passed, 1 failed (813).

Cause: `src/harness-ui/theme/_tokens.scss` defines `--dcf-alias-brand-strong`
and the other strong aliases as multi-line `color-mix(...)` after commit
`75caca45` ("DECAF-26 fixing lint and prettier") reformatted the file. The
spec helper `declarationValue()` collapses whitespace to single spaces, yielding
`color-mix( in srgb, ... )`, while the assertion expects `color-mix(in srgb,`
with no space after the parenthesis.

## Reproduce

```bash
npm run test:fast -- --include='harness-ui/projects/harness-scoped-panel-contrast.spec.ts'
```

## Suggested fix or starting point

Pick one side of the contract: either keep the token declarations in the
single-line format the contrast spec asserts (and prevent prettier from
re-wrapping them), or normalize the `declarationValue()` output / assertion in
`src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts` to tolerate
prettier's multi-line `color-mix` formatting. Keep all four strong aliases and
the `CanvasText` alias checks intact.

## What is blocked

The broad `harness-ui/**/*.spec.ts` scoped test command exits non-zero at base,
so tasks running that broad glob must carve out this pre-existing failure while
this ticket is open.

## Closing instruction

The agent that resolves this MUST move this file to
`workdocs/ai/artifacts/.history/` in the same change that completes it; in a
team-mode session the orchestrator's closing commit does it, after the reviewer
approves.
