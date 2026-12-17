---
author: claude/sonnet-5.5
session: 46f6a4e5-bc6c-4e53-baf0-9e0d022b9ce1
date: 2026-12-10
---

# BUG-10-12-2026-01 - gen-ui renderers stay light under the dark palette (token vocabulary defined nowhere)

## Context

Found in the before/after Storybook screenshots of the merge of `@decaf-ts/for-angular` into this repository.

## Symptom

Story `components-gen-ui-renderers--dark-mode` (`src/stories/genui-renderers.stories.ts:133`, adds `dcf-palette-dark` to
`<html>`): the page goes dark but the schedule/timetable, gantt and post cards stay light (white surfaces, light borders,
dark text). Light stories are fine.

## Root cause (verified)

The gen-ui components read colors through a token vocabulary that nothing in this repository defines, so every `var()` chain
falls back to its hardcoded light value. Grep for definitions of `--dsl-g-surface:`, `--dsw-alias-bg-base:` and
`--decaf-surface-color:` across `src/`, `.storybook/` and the `angular.json` styles: zero hits (consumers only).

- `src/gen-ui/components/renderers/genui-schedule.component.scss:30`: `background: var(--dsl-g-surface, var(--decaf-surface-color, #fff))`
  is always `#fff`; same chain at :28 (border `#d9dee8`), :140 (label `#111827`), :317 (tooltip `#fff`).
- `src/gen-ui/components/renderers/genui-gantt.component.scss:6-7`, :68, :315: same chains.
- `src/gen-ui/components/genui-block/genui-block.component.scss:14`, `genui-node/genui-node.component.scss:51` (+ :197, :209),
  `genui-action-provenance/genui-action-provenance.component.scss:58` and `genui-panel-dock`: all read `--decaf-surface-color`.
- `src/harness-ui/theme/_tokens.scss` maps `--dsw-alias-*` to system colors only under the harness scopes and defines none of the tokens.
- No `.dcf-palette-dark`, `.dark` or `prefers-color-scheme` rule exists under `src/gen-ui/`.

## Suggested fix (not applied)

Define the missing vocabulary once: a shared gen-ui theme partial that sets `--dsl-g-*` and `--dsw-alias-*` (light) and the
`.dcf-palette-dark` counterparts, included in the `angular.json` and Storybook styles. Every renderer already routes colors
through `var()`, so one definition flips all of them. Alternative: per-renderer `.dcf-palette-dark` blocks following
`src/gantt/components/gantt/gantt.component.scss`, `src/math/components/math-input/math-input.component.scss` and
`src/diagrams/components/graph/tokens/graph-design.tokens.scss`.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Resolution (2026-12-10)

Dark `--decaf-*` vocabulary defined once in `src/gen-ui/components/_genui-palette.scss` (mixin under
`:host-context(.dcf-palette-dark)`, values from `--dcf-color-*` tokens) and `@include`d by the 8 gen-ui component
stylesheets, so it ships compiled with the components (no consumer `styles` entry). Hex-terminated chains in
social-post/schedule rerouted through `--decaf-*`; gantt today-pill text uses `--decaf-on-accent-color`.
Contract spec: `src/gen-ui/components/genui-palette.spec.ts` (10 tests).

Evidence:
- `npm run build:lib`: exit 0; dark rule present in `dist/lib/fesm2022/decaf-ts-for-angular-gen-ui.mjs`.
- `npm run test:fast`: Test Files 428 passed (428), Tests 6528 passed | 1 skipped | 1 todo (6530).
- Storybook (this repo, :6016) dark screenshots of dark-mode, schedule-week, gantt, x-post, linked-in-post stories:
  canvas-composited contrast shows no dark-only text below 4.5:1 (remaining sub-4.5 items also fail in light, pre-existing).
