---
author: claude/sonnet-5.5
session: aeb54831-cdc3-49aa-992a-d1d80061a86f
date: 2026-11-25
resolved_by: "claude/sonnet-5.5"
resolved_session: "aeb54831-cdc3-49aa-992a-d1d80061a86f"
resolved_at: "2026-11-25"
resolution: "fixed"
resolution_note: "Line matches the feature page; about 4px row gap and extra card bottom space remain (section spacing)"
---

# Cron selector model route: "Current cron" visual parity

Found while verifying commit c206cf2a in the browser.

- Missing: `/models/cron-selector-model` shows "Current cron:" as grey description text with a badge; `/features/cron-selector` shows bold plain text.
- Start at `src/app/models/CronSelectorPageModel.ts` (`CronSelectorCurrentModel`).

**The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.**
