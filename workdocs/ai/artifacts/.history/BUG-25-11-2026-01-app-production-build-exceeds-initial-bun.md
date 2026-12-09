---
author: claude/claude-sonnet-5-5
session: 26082b22-b3c3-41aa-8bad-29ad825280a3
date: 2026-11-25
resolved_by: "claude-code/claude-sonnet-5-5"
resolved_session: "74127b4e-e42c-4afa-a9bc-3cb1f5c4f2c3"
resolved_at: "2026-11-26"
resolution: "fixed"
resolution_note: "bwip-js, compute-engine and cronstrue load lazily; npm run build passes at 5.54 MB initial"
---

# BUG: app production build exceeds initial bundle budget

## What was being done

Verifying the storyboard model route parity fix (commit 8916dc39). Ran `npm run build`.

## Symptom

Build exits 1 with:

```
[ERROR] bundle initial exceeded maximum budget. Budget 9.00 MB was not met by 1.72 MB with a total of 10.72 MB.
```

## Evidence

- Found 2026-11-25 while verifying commit 8916dc39.
- Command: `npm run build`.
- Judged pre-existing: the parity change adds only a few lines of SCSS and one class field.
- No baseline build of an earlier commit was measured, so the introducing commit is unknown.
- Related but different earlier report: BUG-25-09-2026-01 in `.history` (component style budgets).

## Suggested starting point

- Build with `--stats-json` and inspect the initial chunk.
- Check which secondary entry points are imported eagerly by `src/app/AppRoutes.ts` and the app config.
- Check the initial budget in `angular.json`.

## Resolution

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
