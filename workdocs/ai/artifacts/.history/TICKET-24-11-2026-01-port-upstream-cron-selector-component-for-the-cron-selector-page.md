---
author: claude/sonnet-5.5
session: 01RD8YPqkP3fmxcaz8onp7uV
date: 2026-11-24
resolved_by: "claude/sonnet-5.5"
resolved_session: "01RD8YPqkP3fmxcaz8onp7uV"
resolved_at: "2026-11-24"
resolution: "wontfix"
resolution_note: "ngx-decaf-cron-builder replaces the upstream cron-selector (daily, interval, weekly presets); owner decision"
---

# TICKET-24-11-2026-01 — Port the upstream cron selector component for the cron-selector page

## Context

The `features/cron-selector` page ([cron-selector.page.ts](file:///home/demerson/development/saaskit/angular/src/app/pages/cron-selector/cron-selector.page.ts)) was brought from upstream `for-angular`. Upstream hosts `ngx-decaf-cron-selector` (`CronSelectorComponent`, daily / interval / weekly "doses" with a segment control, `[(value)]` model and `cronChange`-style output). It is absent from `src/cron`, which only holds `DcfCronSelectorFieldComponent` and `DcfCronBuilderComponent`.

## What is missing

`src/cron/components/cron-selector/` (upstream 597-line component, template, scss, 13 tests). The page currently hosts `ngx-decaf-cron-builder` instead, so its layout differs from upstream.

## Blocked / deferred

Owner decision pending (instructions.md, upstream merge row): whether the upstream selector is ported (as `DcfCronSelectorComponent`, no aliases) or the builder replaces it. Porting touches an entry point, so it needs `build:lib` and `storybook:build`. The upstream component also uses UIkit-style `dcf-grid` classes, an `ion-datetime-button` without a matching `ion-datetime` (Ionic console error), and has no theme.ts.

## Where to start

1. Owner decides port or keep builder.
2. If port: convert to theme.ts slots, fix the datetime-button wiring, add story + README, then swap the page host and remove the TODO in `cron-selector.page.ts`.

**"The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it."**
