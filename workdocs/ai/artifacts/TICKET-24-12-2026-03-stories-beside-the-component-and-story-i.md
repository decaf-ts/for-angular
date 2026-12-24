---
author: claude/opus-5.6
session: cb063c12-582b-4d62-ae5f-020f42692857
date: 2026-12-24
---

# Story beside the component: first in the generator, then the stories we have

## Context

Owner request of 2026-12-24, after the spec
`workdocs/ai/specs/features/harness-gen-ui-plugin-migration/plan.md` settled the same place for the harness: the story of a
component lives in the folder of the component, beside its spec, and the CLI writes a base story together with a new
component. **The template comes first, the move of the existing stories comes after it.**

## What is missing

- `ng g @decaf-ts/for-angular:component` writes the template, styles, spec, class and `theme.ts`, and no story.
- A second generator, `storybook`, already writes a story from a `theme.ts` (`tools/src/schemas/storybook/index.ts`). It has
  to be called by hand, writes to `src/stories/<name>.stories.ts` (line 69) and imports the helpers by a path that only works
  from there.
- 244 stories and 122 story specs live in `src/stories`, away from the component they show.

## Step 1: the template

**Done on 2026-12-24, not committed yet.** `component` writes the story beside the spec, `storybook` writes the same file for a
component that exists, and the package, its CSS, the lint and the coverage leave `**/*.stories.ts` out. The points below are
the record of what was asked. Only step 2 is open.

One generator writes the story and both commands use it. Do not write a second story template.

- `storybook` writes `<component folder>/<name>.stories.ts`, beside `<name>.component.spec.ts`, and imports the component by
  `./<name>.component`.
- `component` calls it after its own files. New option `story`, `true` by default, like `spec`; `--story=false` writes none.
- **One frame for every story** (decided 2026-12-24). Measured in 180 story files (the entries that leave this repository are
  not counted): 106 different outer containers and nine maximum widths, and only `Dark mode` looks the same everywhere,
  because `darkModeTemplate` draws it. That frame becomes the one of all stories, light and dark: border, title, line, content.
  1. `getStoryMeta` draws the frame. A story never writes an outer container, padding, border or title. The title is the name
     of the component and, under it, the name of the story.
  2. Width has three values, given to `getStoryMeta` or to one story: `small` (448 px, form fields), `default` (1200 px)
     and `full` (table, Gantt, graph). Owner, 2026-12-24: a wider `default` instead of a fourth width.
  3. Variations go through one helper, `storySections({ Outline: '...', Solid: '...' })`: same label, same spacing, items in a
     row that wraps.
  4. `Dark mode` is the same frame with the dark palette and the theme button: `darkStory(...)` replaces the direct use of
     `darkModeTemplate`.
  5. No frame only for a whole page (`page`) and for what opens over the page: modal, toast, offcanvas, loading (`none`).
  6. The frame uses kit utilities only. A component that is a card itself keeps its own border inside the frame.
  7. The shell scrolls: `COMPONENT_SHELL` has `overflow-y: auto` since 2026-12-24, because Ionic locks the body and 11 of 60
     stories were cut. Do not lose it.
- **Pilot already in the code (2026-12-24), look approved by the owner**: `src/stories/utils/story-frame.ts`,
  turned on by `parameters: { dcfFrame: 'small' | 'default' | 'full' }` in the `extra` of `getStoryMeta`, in `input-field`
  (`small`), `badge` and `form-elements-gallery` (`default`) and `table` (`full`). Files without `dcfFrame` do not change.
  Two traps found there: Storybook replaces the meta `parameters` of a file whose `meta` has a JSDoc comment right above it,
  so `getStoryMeta` hands the width to the decorator itself; and the infinite mode of the table stops loading without
  `ion-content`, so a framed page keeps it (`FRAMED_PAGE_SHELL`). `storySections` and `darkStory` came with the generator.
- **Docs page (2026-12-24)**: there the canvas of Storybook is the frame, so the story frame hides its card (`.storybook/preview-head.html`).
  The same file frees the scroll of the page, which Ionic locked, and gives each canvas the height of its content.
  `preview.ts` keeps the dark mode story dark inside its own block. Open point: the theme button of that block does not turn
  only that block to light in the docs page.
- Base content, always the same three things:
  1. **Docs**: the page that `tags: ['autodocs']` of `.storybook/preview.ts` already builds. The template fills what it
     shows: the title, `component`, and a description of the component taken from its JSDoc.
  2. **`Default`**: the real component driven by the Controls.
  3. **`Dark mode`**: with `darkModeTemplate` and `enterDarkMode()` of the shared helper, not a copy of the decorator, as the
     generator writes today.
- The galleries the `storybook` generator derives from the slots of `theme.ts` stay: a new component has few or none, and
  running `storybook` later, with the theme filled, gives the complete set. Say in the README of `tools` how to regenerate,
  because the generator refuses to overwrite a file.
- Helpers (`getStoryMeta`, `darkModeTemplate`) are imported as `src/stories/utils/...`, an alias that `tsconfig.json` and
  `.storybook/main.ts` already have, so the import does not depend on the depth of the folder.
- In an application that uses the library those helpers do not exist. There the default of `story` is `false`, unless the
  workspace has a `.storybook` folder and the template needs no helper. Decide it in the implementation and prove it by a spec.
- The comments the generator writes in Portuguese (`slot do theme sem input...`) become English.

**Before a story can sit in `src/lib`, four things have to ignore it** (all of them part of step 1):

| Place | Today | Needed |
| --- | --- | --- |
| `tsconfig.lib.json` | excludes only `**/*.spec.ts` | exclude `**/*.stories.ts` too |
| `src/lib/tailwind.lib.css:16` | `@source "./**/*.{html,ts}"` | leave stories out, or the demo classes ship in the CSS of the package |
| `eslint.config.mjs:17` | ignores `src/stories/**/*.ts` | same rule for `**/*.stories.ts` |
| `angular.json:266` | `coverageExclude` has `src/stories/**` | add `**/*.stories.ts` |

Storybook itself needs nothing: it already reads `../src/**/*.stories.*`.

## Step 2: move the stories

- `src/stories/<name>.stories.ts` goes to the folder of its component, and `src/stories/<package>/...` to the folder of the
  component of that entry. Use `git mv`, one area per commit.
- When a story moves, its outer container goes away and the frame of step 1 takes its place.
- **Titles and export names do not change**, so every Storybook address and every Playwright test that uses one still works.
- Stay in `src/stories`: `utils/`, `setup.ts`, `ram-seed.ts`, `layout-demo.model.ts` and the stories that show no single
  component (`configure`, `form-elements-gallery`). Stories of pages (`dashboard.page`, `login.page`, `model-builder.page`,
  `model.page`) go beside their page or stay; decide by what each imports.
- **Do not move** the stories of `harness-ui`, `gen-ui`, `files`, `slots` and `primitives` (about 126 files): those entries leave
  this repository (TICKET-22-12-2026-65 of the harness).
- A story of an entry imports the library by `@decaf-ts/for-angular`, never by a path into `src/lib`; the shared helper is the
  only exception.
- 19 stories import models of `src/app`. In `src/lib` the rule for specs forbids that; give those stories a small local model,
  or keep them in `src/stories`, listed in the report.
- The 122 `*.stories.spec.ts` move with their story, unchanged. The generator writes none: the component spec is the proof.

**What reads the old folder and has to follow**: `.github/scripts/check-graph-storybook-coverage.mjs`,
`GraphNodeBackendCatalogueCoverage.spec.ts`, `GraphNodeStoryCatalogueCoverage.spec.ts`, `tsconfig.spec.json`, about 70
READMEs, `AGENTS.md`, the skills `decaf-angular-storybook`, `decaf-angular-component` and `decaf-angular`, and the decision
"Stories: lib stories loose in `src/stories/`" of 2026-12-15 in `workdocs/ai/project/instructions.md`, which this one replaces.

## Acceptance

Step 1:

- `component card-x` writes `card-x.stories.ts` beside the spec, with the title, `Default` and `Dark mode`; `--story=false` writes
  none. The generated file passes the type check of Storybook.
- `Default`, a gallery and `Dark mode` of the generated story have the same frame, title position, padding and width, proved by a
  spec of the helpers; a story taller than the window scrolls to its end.
- `storybook button` writes beside the component and refuses to overwrite.
- A story placed in `src/lib` is not in the output of `npm run build:lib`, and its classes are not in `core.css`.
- `npm run test:tools` passes with specs for each point.

Step 2:

- The Storybook index has the same ids before and after (compare the `index.json` of the two builds).
- `npm run storybook:build`, `npm run test:fast`, `npm run lint` and `npm run build:lib` pass.
- `git grep "src/stories/"` finds only what stayed there.

## Closing

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it; in a team-mode
session the orchestrator's closing commit does it, after the reviewer approves.
