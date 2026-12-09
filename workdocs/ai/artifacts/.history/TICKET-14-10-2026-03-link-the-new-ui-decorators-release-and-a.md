---
author: claude/sonnet-5.5
session: 019gU7beaPL21K2vpAUm7LzS
date: 2026-10-14
resolved_by: "claude/sonnet-5.5"
resolved_session: "20b6a733-e219-4bdd-9e2e-2296f9eaf3e5"
resolved_at: "2026-12-05"
resolution: "wontfix"
resolution_note: "Owner decision: the new ui-decorators release will not be linked here; the object form of uilistprop already works."
---

# TICKET-14-10-2026-03 — Link the new ui-decorators release and adopt the `uilistprop` function shorthand

## Context

While implementing the list row mapper (TICKET-14-10-2026-01, closed; its spec is archived under `workdocs/ai/specs/.history/done-list-row-mapper-2026-10-14`), a function shorthand for `uilistprop` was implemented in the sibling `@decaf-ts/ui-decorators` repository:

- Commit `f5dd215` on branch `DECAF-47_newForAngular` of that repository (its own ticket TICKET-14-10-2026-01, closed).
- `uilistprop(name, fn)` is recorded exactly like `uilistprop(name, { valueParserFn: fn })`. The object form and `uitablecol` are unchanged.
- 7 unit tests were added there (185 passing in that repository).

## What is missing

This project still compiles against the previously installed `@decaf-ts/ui-decorators` in `node_modules`. Its `uilistprop` types `props` as `Record<string, any>`, so:

- The function shorthand is not available here.
- An untyped arrow inside the object form fails the build with TS7006 (implicit any).

The new commit is local to the sibling repository: it is not published and not linked here. No model in `src/app` or `src/alfred` uses the shorthand. The list `valueParserFn` already works today through the object form with typed parameters.

## Blocked by

Writing `@uilistprop('info', async (instance, propName, value) => ...)` with contextually typed parameters. Until the release is wired, the Gotcha in `workdocs/ai/project/instructions.md` and the renderer skill note tell authors to use the object form with typed parameters.

## Where to start

1. Decide with the owner how the release reaches this project: publish and bump the dependency, or link the sibling checkout.
2. Verify first that nothing equivalent is already wired by then.
3. Rebuild, then run the full unit suite, `npm run build:lib` and `npm run storybook:build`.
4. Adopt the shorthand in one demo model (for example `FieldSetModel`).
5. Update the Gotcha in `workdocs/ai/project/instructions.md` and the renderer skill note.

**The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.**
