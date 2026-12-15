---
author: claude/sonnet-5.5
session: fad93cfa-23c5-41e0-9d39-69cedb657d14
date: 2026-12-14
---

# TICKET-14-12-2026-02: the `rtk` proxy rewrites `npm run lint` into its own repo-wide ESLint run

## Context

Found on 2026-12-14 from the review of TICKET-13-12-2026-01 (lint covers all source). Evidence:
`workdocs/ai/tasks/TICKET-13-12-2026-01/REVIEW.md`, section "Out-of-scope finding" (the task folder may move to `workdocs/ai/tasks/.history/`),
and `evidence/baseline-lint.log` in the same folder.

This is an environment and tooling defect, not a defect in repository code.

## Symptom

In this environment the `rtk` command proxy does not run the `lint` script of `package.json`. It runs its own ESLint invocation with a repo-wide glob and JSON output, which:

- lints files the real gate never lints (`.github/scripts/*.mjs`, `.probe*.mjs`, `.storybook/main.ts`);
- can fail on `.storybook/main.ts` with a fatal "not found by the project service" parsing error;
- prints `ESLint output (JSON parse failed: ...)`;
- can exit non-zero while the real gate passes.

Gate evidence captured through the wrapper therefore does not show what a report may claim it shows (the baseline log lacks the `All files pass linting.` line).

## Reproduce

Run `npm run lint` with the `rtk` hook active, then `rtk proxy npm run lint`, and compare. The second one prints `Linting "for-angular"... All files pass linting.` and exits 0.

## Current workaround

Run lint as `rtk proxy npm run lint`.

## Suggested fix

Configure `rtk` to pass `npm run lint` (any `ng lint` script) through unfiltered, or exclude it from the hook rewrite. Until then, state the workaround in delegation prompts and project instructions.

**The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.**
