---
id: BUG-10-12-2026-02
title: gen-ui contrast below WCAG 2.2 AA and faint dark hover/pressed tints
type: bug
status: resolved
author: claude/sonnet-5.5
date: 2026-12-10
scope: src/gen-ui
related: BUG-10-12-2026-01
---

# gen-ui contrast below WCAG 2.2 AA and faint dark hover/pressed tints

## Context

Found while fixing the gen-ui dark palette in BUG-10-12-2026-01. That fix added the `--decaf-*` dark tokens and measured every text element on canvas-composited pixels (L-267). The items below were measured and are not caused by that change. Most also fail in light. They are outside the scope of BUG-10-12-2026-01, so they are filed here and not fixed.

## Symptom

Measured WCAG 2.2 AA ratios that fail the threshold. Text needs 4.5:1; non-text UI needs 3:1.

Pre-existing, fail in light and dark:

- Social avatars: white text on `#2f9e68` measures 3.38:1. White text on `#5b6ee1` measures 4.41:1.

Light only (dark passes for these elements):

- Gantt `summary-now`: 4.24:1.
- Gantt `group-count`: 4.20:1.
- X post link `#1d9bf0`: 3.00:1.
- LinkedIn device-switch button: 4.17:1.
- Schedule event time: 3.97:1.
- Schedule event hint: 4.33:1.

Dark hover and pressed states:

- `--dsl-g-hover`, `--dsl-g-tint` and `--dsl-g-tint-strong` fall back to black alpha (`rgb(0 0 0 / x%)`) on dark surfaces. The states are nearly invisible. Example: the LinkedIn device-switch pressed state. This is not a regression, but it is not addressed.

Gantt bar labels are excluded here because they were already fixed.

## Suggested start

- Avatars and link colors: pick a darker or lighter step of the same hue that reaches 4.5:1 for text, and 3:1 for non-text UI. Measure on canvas-composited pixels, not from the computed color string (L-267).
- Schedule and gantt light text: adjust the affected tokens or per-component values in the light palette. Keep the dark values unchanged.
- Dark hover and pressed tints: define `--dsl-g-*` for dark surfaces with light alpha or a palette step, instead of black alpha. Do not change `--dsw-alias-*` without checking `src/harness-ui/theme/_tokens.scss`, which uses them.
- Re-check every changed pair with the same canvas method and record the before and after ratios in the artifact.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Resolution (2026-12-10)

Fixed where each color is applied; no design token under `src/assets/theme` changed. All ratios below were
measured on canvas-composited pixels from the Storybook stories (`components-gen-ui-renderers--*`, `:6016`),
light and dark, before and after (script: `/tmp/claude-1000/s/053484957420/scratchpad/contrast/measure.mjs`;
screenshots `contrast/before-*.png` / `contrast/after-*.png`).

| Element                                         | Palette  | Before | After |
| ----------------------------------------------- | -------- | ------ | ----- |
| Social avatar, indigo fill (white initials)     | both     | 4.41   | 5.85  |
| Social avatar, green fill (white initials)      | both     | 3.38   | 5.31  |
| X link / verified badge / counter ring          | light    | 3.00   | 4.83  |
| X link / badge / counter ring                   | dark     | 4.89   | 4.89  |
| Gantt `summary-now` text                        | light    | 4.24   | 5.50  |
| Gantt `group-count` text                        | light    | 4.05   | 6.33  |
| Schedule event time                             | light    | 3.97   | 6.20  |
| Schedule event hint                             | light    | 4.33   | 6.77  |
| LinkedIn device-switch text (idle + pressed)    | light    | 4.17   | 5.69  |
| LinkedIn device-switch pressed vs idle segment  | light    | 1.19   | 5.69  |
| LinkedIn device-switch pressed vs idle segment  | dark     | 1.05   | 6.75  |
| Gantt group row hover                           | dark     | 1.04   | 1.37  |
| Device-switch focus ring (pressed segment)      | light    | 1.00   | 5.69  |
| Device-switch focus ring (fold bar / idle)      | dark     | 2.58   | 6.30  |

The other avatar palette entries also failed and were replaced: `#2f7de1` 4.08 → `#2f6fd0` 4.88, `#d99a1f`
2.44 → `#8a6100` 5.54, `#d9534f` 3.96 → `#b03a36` 5.99, `#7c8bf0` 3.08 → `#5b6bc4` 4.83.

Changes:

- `src/gen-ui/components/renderers/genui-social-post.component.ts:45`: every `AVATAR_COLORS` fallback reaches
  4.5:1 against the white initials; `#64748b` (4.76) and `#4f5bd5` (5.54) were already passing.
- `src/gen-ui/components/renderers/genui-social-post.component.scss:46,52`: the X link uses `#0f77b8` in light
  (4.83:1); dark keeps X's `#1d9bf0` (4.89:1). Badge and counter ring follow `--social-link` (:63, :77).
- `src/gen-ui/components/renderers/genui-social-post.component.scss:154,163`: the device switch's active segment
  is a solid fill (`#0a66c2` light, `#70b5f9` dark with `#08243d` ink) instead of a black-alpha tint, which cannot
  reach 3:1; new host tokens `--dsl-g-device-switch-active` / `--dsl-g-device-switch-active-ink`.
- `src/gen-ui/components/renderers/genui-social-post.component.scss:121,128,132`: focus rings use the palette
  accent (dark included) and are drawn inside the clipping switch; the pressed segment's ring takes its ink.
- `src/gen-ui/components/renderers/genui-gantt.component.scss:51,249,280`: `summary-now` text `#1d4ed8`,
  hover tint through `--decaf-hover-color`, `group-count` through `--decaf-muted-strong-color`.
- `src/gen-ui/components/renderers/genui-schedule.component.scss:200`: event time and hint through
  `--decaf-muted-strong-color` (`#4b5563` light).
- `src/gen-ui/components/_genui-palette.scss:27-33`: dark `--decaf-hover-color` (10% white), `--decaf-tint-color`
  (6% white), `--decaf-muted-strong-color`, device-switch active fill/ink; host `--dsl-g-*` tokens still win.
- `src/gen-ui/README.md`: token list updated.

Specs: `src/gen-ui/components/genui-palette.spec.ts` (DARK_TOKENS extended) and
`src/gen-ui/components/renderers/genui-social-post.component.spec.ts` (every rendered avatar fill ≥ 4.5:1).

Verification: `npm run build:lib` exit 0; then `npm run test:fast`: Test Files 428 passed (428), Tests 6531
passed | 1 skipped | 1 todo. `src/assets/core.css` was regenerated by the build (1 line).

DECISION FLAGGED FOR REVIEW: changed X's light-mode link blue `#1d9bf0` → `#0f77b8` (and badge/counter with it)
vs keeping the brand value at 3.00:1 — brand colors cannot meet 4.5:1 text contrast on white.
DECISION FLAGGED FOR REVIEW: active device-switch segment became a solid brand fill instead of a tint
vs a stronger neutral tint — a tint cannot reach the 3:1 required to separate the two states.
