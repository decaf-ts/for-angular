---
author: claude/sonnet-5.5
session: unknown
date: 2026-12-23
---

# TICKET-23-12-2026-02: Harness token alignment with the derived control-size tokens

## What is missing

The harness UI (`/home/demerson/development/pdm/harness`) does not follow the derived control-size tokens (`--dcf-control-height`, `--dcf-font-size`, one touch token) that this library now uses. Survey, section D (read it first): `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/analisys/control-size-token-smell-survey-2026-12-22.md`.

Items:

- `--text-*` are fixed px in the harness `ui/harness` `styles/variables.css` and `tokens.css`; they must derive from `--dcf-font-size`.
- A parallel control scale lives at `tokens.css:609`; it must derive from `--dcf-control-height`.
- `global.scss` has selectors on the literal class `min-h-9`; they break when the height token changes.
- 138 theme slots pin a fixed size.
- The `src/ui/agent` copy diverged from this repository's entry point.

## What stands in its place

Fixed px sizes and a parallel scale. At the base values (36px control, 14px font) they match visually; they do not follow a consumer override of the tokens.

## What is blocked

A consumer cannot resize the harness controls with the documented `:root` overrides. The harness cannot consume the library tokens until the copy converges.

## Suggested start

Start with the token files (`variables.css`, `tokens.css`) so the scale derives from the two tokens, then replace the `min-h-9` selectors, then the pinned slots by bucket as in the survey. Decide first whether to converge the `src/ui/agent` copy or keep it.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.

## Resolution (2026-12-23)

Closed by the owner. This ticket described work in the harness repository and belongs there, not here; the harness already derives its text scale from `--dcf-font-size`. Not tracked in this repository.
