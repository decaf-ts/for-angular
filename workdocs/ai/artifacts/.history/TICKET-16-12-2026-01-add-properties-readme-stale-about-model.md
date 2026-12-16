---
author: claude-code/deepseek-v4.1-flash-2
session: 03e7ee97-7970-4b28-824e-1011a51dd01d
date: 2026-12-15
resolved_by: "claude-code/deepseek-v4.1-flash-2"
resolved_session: "03e7ee97-7970-4b28-824e-1011a51dd01d"
resolved_at: "2026-12-15"
resolution: "fixed"
resolution_note: "fixed by 891f0385: README documents model-builder wiring; reviewer APPROVED"
---

# TICKET-16-12-2026-01 - add-properties README is stale about model-builder wiring

## Context

Found on 2026-12-15 while acting as reviewer of the already-resolved TICKET-15-12-2026-02
path, at HEAD `6dab94c4` / `3aa415ed`. Out-of-scope note N1 from that review.

## What is missing / stale

[src/lib/components/add-properties/README.md](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/add-properties/README.md)
lines 66-67 state:

> The component is not wired into `DcfModelBuilderComponent`; the local model builder owns its
> own property editor.

That is no longer true. The component is imported in
[model-builder.component.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/builders/model/model-builder.component.ts)
(lines 52 and 119) and rendered in
[model-builder.component.html](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/builders/model/model-builder.component.html)
(lines 462 and 602), introduced by commit `1b0a011a`.

The README statement was true when the earlier ticket closed (`90fd2bfc`); the wiring landed
afterwards and the README was not updated in the same change. So the documentation is stale, not
wrong at the time it was written.

## What is blocked

Nothing. Impact is documentation accuracy only: a future agent or consumer reading the README will
be told the component is not wired when it is, and may pick the wrong integration path.

## Suggested fix

- Update the README statement to describe the current wiring: the component is imported and
  rendered by `DcfModelBuilderComponent` (cite the component and template locations above).
- Remove the claim that the model builder owns its own property editor, or rewrite it to describe
  how the builder uses `add-properties`.
- While there, check the neighboring component READMEs for the same stale "not wired" phrasing, so
  the fix is not applied to this one file only.

The resolution is a documentation-only change: no component behavior is affected.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
