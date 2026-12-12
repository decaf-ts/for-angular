---
author: claude/sonnet-5.5
session: d4ee6d61-ec4b-4742-9691-eb94796fb4c6
date: 2026-12-11
resolved_by: "claude/neutron"
resolved_session: "117d1f96-f88b-4116-a5bb-eb7fd9aa4789"
resolved_at: "2026-12-12"
resolution: "fixed"
resolution_note: "Already fixed by the error display rework; regression specs added"
---

# Login password shows pattern message instead of required

## Found while

Aligning form-element error display with the saaskit main branch.

## Symptom and evidence

- On `/login`, the crud-field for `password` shows "This field is required" on the saaskit main branch.
- In this repository, the same field shows the password pattern message instead.
- Cause not found yet. `LoginForm`, `NgxFormService` and `ValidatorFactory` are identical in both repositories.

## Suggested starting point

Compare validator ordering and `crud-field` `getErrors` between the two repositories. The first error reported for an empty value is likely the difference.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.
