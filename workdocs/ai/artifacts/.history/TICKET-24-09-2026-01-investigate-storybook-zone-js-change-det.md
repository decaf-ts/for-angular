# TICKET-24-09-2026-01 — Investigate Storybook zone.js change detection

**Date Found:** 2026-09-23  
**Context:** Writing project skill `decaf-angular-storybook` and validating configuration comments at `.storybook/preview.ts:47`.

---

## What Is Unresolved

LESSONS entry **L-030** (`workdocs/ai/LESSONS.md`, canonical state `workdocs/ai/lessons.json`) claims:

> The lib:storybook builder loads no zone.js polyfills, so `provideZoneChangeDetection` is inert and plain-property writes never re-render.

This root cause was observed as stale suggestion lists in `src/lib/components/filter/filter.component.ts` story (`src/stories/filter.stories.ts`).

**Static evidence contradicts this claim:**

- `angular.json` storybook and build-storybook targets explicitly set `"experimentalZoneless": false`
- `node_modules/@storybook/angular/dist/_node-chunks/angular-cli-webpack-52JST5TF.js:131` pushes `"zone.js"` into the polyfills array when `experimentalZoneless` is falsy
- Comment at `.storybook/preview.ts:47` states: "Same change detection as the app (zone.js); zoneless is disabled in `angular.json`"

**Zone.js is expected to be loaded.** The real cause of the stale filter suggestion list is unknown and unverified in a running browser. Current candidates:

- Async source not patched by zone.js scheduler
- State writes outside Angular zone
- OnPush change detection without a template-consumed signal read

---

## What Is Blocked

- LESSONS entry **L-030** may be incorrect and is currently applied as guidance by the `decaf-angular-storybook` skill
- The skill already carries a corrected note, but the lesson itself remains uncommitted
- Any developer following L-030 may make incorrect assumptions about Storybook's change-detection environment

---

## Starting Point

1. Run `npx ng run lib:storybook` to start the Storybook dev server
2. Navigate to the filter story (`src/stories/filter.stories.ts`)
3. Open browser console and check `window.Zone` — verify zone.js is loaded (`Zone` should be defined)
4. Reproduce the stale suggestion-list issue: type in the filter input, verify the suggestions panel appears and updates correctly (or capture the exact condition where it stays stale)
5. If stale: trace the filter component's state writes (`filter.component.ts` refresh, suggestion updates) to identify which write is not tracked by Angular's change detection
6. Document findings in a comment on this ticket
7. L-030 was removed from `lessons.json` on 2026-09-24 (its root cause was contradicted). Once the real cause is known, record the correct lesson via the `learn` skill (`/dmc-learn`); never hand-edit `LESSONS.md`

---

## Resolution

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
