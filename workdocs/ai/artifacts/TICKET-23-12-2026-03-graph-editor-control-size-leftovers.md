---
author: claude/sonnet-5.5
session: unknown
date: 2026-12-23
---

# TICKET-23-12-2026-03: Graph editor leftovers skipped by the control-size work

## What is missing

The control-size work in the graph editor deliberately skipped these, because changing them would change the pixel at the base 36px or they have no token to derive from:

- `.graph-annotation__delete`: going from 36 to 24px would change the base pixel.
- Node, edge and port geometry and the node-template action buttons (canvas geometry, not controls).
- Raw `ion-button`, `ion-toggle` and `ion-input` groups without a derivable height.
- The graph-renderer palette clear button (needs `T*2/3` with a touch floor).
- The tab default mode and the add-tag heights, which have no token base.

## What stands in its place

Fixed sizes, identical at the base values. They do not follow `--dcf-control-height` overrides.

## What is blocked

A consumer who raises the control height gets a graph editor with mixed sizes in these spots.

## Suggested start

Decide per item with the owner whether it is a control (derive it) or canvas geometry (keep fixed). Derive the palette clear button first: it has a clear formula. Update the `for-angular/graph` skill and `08-graph-design.md` in the same change, per the graph invariant in AGENTS.md.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
