---
author: codex/gpt-6-luna
session: 01a14043-ad0d-7ad1-a14f-13e44f30432d
date: 2026-10-15
resolved_by: "codex/gpt-6-luna"
resolved_session: "01a14043-ad0d-7ad1-a14f-13e44f30432d"
resolved_at: "2026-10-15"
resolution: "fixed"
---

# TICKET-15-10-2026-02 — Add a visible label input to `ngx-decaf-button`

## Context

This missing framework feature was identified while addressing a consumer need for a visible “New Workspace” button in a home layout, created through `@uielement('ngx-decaf-button', {...})`.

## What is missing

`DcfButtonComponent` has no `label` input. Its template currently renders `startIcon`, projected `<ng-content>`, and `endIcon`; visible button text can only come from projected content. A dynamically rendered component configured through `@uielement` cannot supply projected content, so its text cannot be displayed. Icons and `aria-label` remain available, but neither provides visible text.

## Evidence

- `src/lib/components/button/button.component.html` renders `<ng-content>` in both the anchor and button branches, with no label binding.
- The inputs in `src/lib/components/button/button.component.ts` do not include `label`.
- Comparable framework components translate visible text keys. The fix should follow that translation pattern so consumers can pass an i18n key.

## Suggested fix

Add `label = input<string | undefined>(undefined)` to `DcfButtonComponent`. In both branches, render the translated label between the start icon and projected content when set, replacing `<ng-content>`; render projected content when the label is undefined. Use the translated label as the accessible name unless an explicit `aria-label` is supplied. Update the button README input list. Add coverage for both branches and both label/fallback behaviors.

**The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.**
