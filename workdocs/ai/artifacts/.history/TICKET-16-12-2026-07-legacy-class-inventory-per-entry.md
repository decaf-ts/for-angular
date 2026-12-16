---
author: claude-code/planner
session: f9d05c5b-0884-4bf4-9c9a-1999a87ab369
date: 2026-12-16
---

# The compiled-CSS inventory of the port program exists only as an ad-hoc run

## Context

Step 1 of "Follow-ups — legacy class cleanup (post-port)" in
[roadmap.md](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md)
asks for a compiled-CSS audit **per entry**: compile the Storybook stylesheet, extract every class
string from each component's `theme.ts` and templates, diff it against the compiled selectors, and
classify each hit as (a) dead utility, (b) legacy selector hook or (c) custom SCSS class.

The program covers 20 secondary entry points. The method currently lives in a scratch script that is
not committed, is not runnable by the next planner, and produces a different answer every time
someone re-derives the selector-escaping by hand.

## What is missing

A committed, repeatable audit for one entry, and the first entry's inventory recorded.

## Suggested resolution

- Commit the audit as `bin/audit-entry-css.mjs` (plain node, no dependency): input is the compiled
  sheet, output is the four sections (dead utility / legacy hook / custom SCSS / resolved) with the
  owning file per token.
- Run it for `harness-ui` (the entry of roadmap row 1) and record the inventory under
  `workdocs/ai/reports/`.
- Do **not** remove hooks in this delivery: step 4 of the follow-up is its own delivery, and removing
  a value from a `theme.ts` contract changes what `public-api.ts` exports.

## Scope

Deferred from the 2026-12-16 lane set only in the sense that it is planned, not built; the planner's
audit of `harness-ui` and three other entries is already recorded in
`workdocs/ai/tasks/TICKET-16-12-2026-07-legacy-class-inventory-per-entry/evidence/`.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it; in a team-mode session the orchestrator's closing commit does it, after
the reviewer approves.
