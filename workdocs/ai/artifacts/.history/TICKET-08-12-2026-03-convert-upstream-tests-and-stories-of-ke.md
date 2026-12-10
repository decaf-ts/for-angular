---
author: claude/opus-5.5
session: 1a3cae29-f8a8-45e4-86c5-ae9389900aec
date: 2026-12-08
resolved_by: "claude/sonnet-5.5"
resolved_session: "d4ee6d61-ec4b-4742-9691-eb94796fb4c6"
resolved_at: "2026-12-10"
resolution: "obsolete"
resolution_note: "This repo is upstream: no Jest left in files/gen-ui/primitives/slots/terminal, specs run on Vitest, entries build, stories exist, storybook:build passes"
---

# TICKET-08-12-2026-03 — Convert upstream tests and stories of kept entry points to Vitest and our Storybook

## Context

Found while planning the handover of this repository over the upstream `decaf-ts/for-angular` (target branch `DECAF-26_newForAngular`, commit 5630d6f0, upstream version 1.2.1). Analysis: workdocs/ai/analisys/upstream-handover-2026-12-08.md (decision D1). Owner decision 2026-12-08: our code goes over upstream, but the upstream secondary entry points we do not have are KEPT: src/files (25 files), src/gen-ui (68), src/primitives (10), src/slots (8), src/terminal (13). Owner decision 2026-12-08: no Jest, everything runs on Vitest.

## What is missing

Their specs are Jest and their stories target the upstream Storybook setup; this repository runs specs with Vitest through `npx ng test app --no-watch` (builder @angular/build:unit-test) and Storybook with @storybook/angular-vite.

- Jest specs to convert (paths in the upstream checkout /home/demerson/development/pdm/decaf/decaf-ts/for-angular):
  - src/files: utils.spec.ts, services/AtFileService.spec.ts, components/at-file-picker/at-file-picker.component.spec.ts, components/at-file-settings/at-file-settings.component.spec.ts, components/at-file-dock/at-file-dock.component.spec.ts, components/at-file-composer/at-file-composer.component.spec.ts
  - src/gen-ui: social-text.spec.ts, panel.spec.ts, genui-panel.service.spec.ts, fence.spec.ts, sanitize.spec.ts, schedule-data.spec.ts, components/renderers/genui-schedule.component.spec.ts, components/renderers/genui-social-post.component.spec.ts, components/renderers/genui-gantt.component.spec.ts, components/genui-fence/genui-fence.component.spec.ts, components/genui-panel-dock/genui-panel-dock.component.spec.ts, components/genui-block/genui-block.component.spec.ts
  - primitives, slots, terminal: no specs (gap to note, not to fill unless cheap).
- Stories: the one story file inside src/gen-ui; primitives/slots/terminal/files have none.
- Imports: these entries import each other through `@decaf-ts/for-angular/<entry>` aliases (files uses /files and /agent; terminal uses /agent). Our tsconfig paths and Storybook viteFinal aliases must map /files, /gen-ui, /primitives, /slots, /terminal, and src/ng-package.json must list their README assets like the other entries.
- Blocked by its absence: the merged repository's `npm test`, `coverage` and `storybook:build` gates.

## Suggested start

1. After the overlay lands the five folders, add the path aliases and confirm `npm run build:lib` builds the entries.
2. Convert specs: jest.fn → vi.fn, jest.spyOn → vi.spyOn, fake timers → vi.useFakeTimers, remove jest-preset-angular setup; run with `npx ng test app --no-watch --include='<glob>'` (the builder has no -t; use --filter).
3. Port the gen-ui story to the @storybook/angular-vite format used under src/stories; run `npm run storybook:build`.
4. Follow repository skills decaf-angular-testing and decaf-angular-storybook (workdocs/ai/skills/<name>/SKILL.md).

## Closing

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
