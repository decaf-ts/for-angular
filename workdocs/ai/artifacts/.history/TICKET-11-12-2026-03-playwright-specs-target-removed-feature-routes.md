---
author: claude/sonnet-5.5
session: d4ee6d61-ec4b-4742-9691-eb94796fb4c6
date: 2026-12-11
---

# TICKET-11-12-2026-03: Playwright specs target removed feature routes

## Found while

Updating specs for the route changes in fdedd630. Playwright was not run.

## Missing behavior

`/features/kanban` and `/features/storyboard` are no longer routed (`src/app/AppRoutes.ts`), but these still open them:

- `tests/playwright/kanban/helpers.ts:8`
- `tests/playwright/features/routes.smoke.spec.ts:17,24`
- `tests/playwright/features/new-pages.browser.spec.ts:326`
- `tests/playwright/features/new-pages.a11y.spec.ts:151`

The pages under `src/app/pages/kanban` and `src/app/pages/storyboard` have no route now. `CalendarPageModel` also has no route.

## Suggested starting point

Owner to decide: retarget the specs to the model routes, or restore the feature routes.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.
