---
author: claude/sonnet-5.5
session: unknown
date: 2026-12-23
resolved_by: "claude/sonnet-5.5"
resolved_session: "unknown"
resolved_at: "2026-12-23"
resolution: "wontfix"
resolution_note: "owner keeps instructions.md ignored on purpose (personal use); sizing rules moved to AGENTS.md, variables.scss and dark-mode.ts"
---

# TICKET-23-12-2026-04: Decide whether workdocs/ai/project/instructions.md stays gitignored

## What is missing

A decision from the owner. `workdocs/ai/project/instructions.md` is ignored by `.gitignore` (around line 296), so the Decisions and Gotchas edits made for the control-size work are not versioned and are lost on another machine or clone. `AGENTS.md` imports this file and calls it the place for durable project decisions.

## What stands in its place

The edits exist only in the local working tree.

## What is blocked

Versioning of the project decisions, and any reviewer reading them from the repository.

## Suggested start

Ask the owner whether to un-ignore the file (remove its line from `.gitignore` and commit it) or to keep it local and move the control-size decisions to a versioned file. Check the file holds nothing sensitive before un-ignoring.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
