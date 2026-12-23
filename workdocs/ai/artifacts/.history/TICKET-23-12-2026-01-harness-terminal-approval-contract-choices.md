---
author: claude/sonnet-5.5
session: unknown
date: 2026-12-23
---

# TICKET-23-12-2026-01: Harness terminal approval contract: backend must fill choices and apply the returned choice

## What is missing

The `terminal` entry point of this library made the approval contract generic (commit 2f4bd9c6, `TerminalApprovalPayload.choices`, `defaultChoice`, `choicesLabel`, and `TerminalApprovalDecision.choice`). The harness backend (`/home/demerson/development/pdm/harness`, plugin `plugins/terminal`) does not yet:

- fill `choices`, `defaultChoice` and `choicesLabel` when it raises an approval (`TerminalQuestionsService`, the ask-user-question tool);
- apply the `choice` the UI returns in `TerminalApprovalDecision`.

## What stands in its place

The UI renders the generic choices when present; with none it falls back to the previous approve/deny behavior, so nothing breaks. The backend keeps sending the old payload and ignores `choice`.

## What is blocked

Any question with more than two answers (the ask-user-question tool) cannot reach the user as a choice list, and the user's pick is not routed back to the tool.

## Suggested start

Read the payload and decision types in the terminal entry point of this repository, then `TerminalQuestionsService` and the ask-user-question tool in the harness repository. Map the tool's options to `choices`, set `defaultChoice`, and read `decision.choice` when resolving. Add a backend spec for the round trip.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.

## Resolution (2026-12-23)

Closed as wontfix by the owner. The harness never sent or read `modes`, `defaultMode` or `mode` (its own approval contract has only `approved` and `reason`, and it does not use the library `terminal-approval`), so the contract rename broke no consumer and the harness has nothing to adopt. Nothing is blocked.
