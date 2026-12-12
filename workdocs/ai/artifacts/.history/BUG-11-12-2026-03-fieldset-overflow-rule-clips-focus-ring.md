---
author: claude/opus-5.5
session: d4ee6d61-ec4b-4742-9691-eb94796fb4c6
date: 2026-12-11
resolved_by: "claude/neutron"
resolved_session: "cbac61cf-3ae2-4f86-ab93-b620817cabdb"
resolved_at: "2026-12-12"
resolution: "fixed"
---

# BUG-11-12-2026-03: fieldset overflow rule clips the focus ring

## Found while

Resolving TICKET-08-12-2026-02 (layout spacing).

## Symptom and evidence

- `src/lib/components/fieldset/fieldset.component.scss:41` sets `overflow-x: hidden !important` on every descendant.
- The rule clips the focus-ring glow of inputs.
- The focus border stays visible, so only the glow is lost.

## Suggested starting point

- Start at `src/lib/components/fieldset/fieldset.component.scss` line 41.
- Scope the rule so it does not reach the focus ring of descendant inputs.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.
