---
author: claude/opus-5.5
session: d4ee6d61-ec4b-4742-9691-eb94796fb4c6
date: 2026-12-11
resolved_by: "claude/neutron"
resolved_session: "cbac61cf-3ae2-4f86-ab93-b620817cabdb"
resolved_at: "2026-12-12"
resolution: "fixed"
---

# BUG-11-12-2026-04: bordered fieldset card content touches the border

## Found while

Resolving TICKET-08-12-2026-02 (layout spacing).

## Symptom and evidence

- The bordered fieldset card uses `size="blank"` at `src/lib/components/fieldset/fieldset.component.html` lines 14 and 261.
- Because of that, card content touches the border.

## Suggested starting point

- Check the `size="blank"` usage at `src/lib/components/fieldset/fieldset.component.html` lines 14 and 261.
- Pick a size or padding for the bordered card that keeps content off the border.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.
