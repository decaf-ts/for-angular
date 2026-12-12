---
author: claude/opus-5.5
session: d4ee6d61-ec4b-4742-9691-eb94796fb4c6
date: 2026-12-11
resolved_by: "claude/neutron"
resolved_session: "cbac61cf-3ae2-4f86-ab93-b620817cabdb"
resolved_at: "2026-12-12"
resolution: "fixed"
---

# BUG-11-12-2026-02: fieldset card title renders `role="3"`

## Found while

Resolving TICKET-08-12-2026-02 (layout spacing).

## Symptom and evidence

- `src/lib/components/fieldset/fieldset.component.html` sets `role="3"` at lines 25 and 268.
- axe reports a critical `aria-roles` violation on 4 demo pages.
- The value is probably meant as a heading level.

## Suggested starting point

- Check the card title markup at `src/lib/components/fieldset/fieldset.component.html` lines 25 and 268.
- Confirm the intended heading level before changing it.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.
