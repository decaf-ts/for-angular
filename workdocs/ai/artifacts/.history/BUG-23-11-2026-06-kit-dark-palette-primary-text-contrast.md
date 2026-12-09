---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "zcode/GLM-5.4"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-24"
resolution: "fixed"
resolution_note: "dark text steps for badge and button slots; outline button 2.13 to 6.76 in dark; 43 computed proofs"
---

# BUG-23-11-2026-06 — Kit dark palette: primary text falls to 2.13:1 on the dark surface (badge `clear`/`outline`, outline button)

## What was being done

On 2026-11-23, after reorganizing the code editor model route (`src/app/models/CodeEditorPageModel.ts`), the mandatory validation chain was run and the route was checked against the quality floor (text contrast in both palettes, keyboard focus) in the in-app browser. This defect was found during the contrast check.

## Symptom and evidence

In dark mode, several kit treatments that read as primary text fail WCAG 2.2 AA contrast (1.4.3): they keep `text-primary-500` on the dark surface. The hand-written code editor page shows the same buttons, so the defect is in the kit, not in one route.

The table gives the contrast of the text against its effective surface, measured in the in-app browser by compositing the computed background layers through a canvas, on the right panel of `/models/code-editor-model`. `—` means no value was recorded for that palette.

| Treatment | Light | Dark | Note |
|---|---|---|---|
| Badge `clear` + `primary` | 7.76:1 | 2.13:1 | No `dark:` counterpart. |
| Badge `outline` + `primary` | 7.76:1 | 2.13:1 | No `dark:` counterpart. |
| Badge `light` + `primary` | 6.59:1 | 4.13:1 | Its text is 14px, so it needs 4.5:1. |
| Badge `light` + `success` | 3.31:1 | — | |
| Badge `light` + `error` | — | 3.77:1 | |
| Badge `light` + `info` | — | 2.79:1 | |
| Outline button (`ngx-decaf-button`, `size="small" fill="outline"`) | Passes | 2.13:1 | |
| Badge `solid` + `primary` | 7.76:1 | 7.76:1 | The only pairing that keeps 4.5:1 in both palettes. |

- `badgeTheme.color.clear.primary` (`src/lib/components/badge/theme.ts`) is `bg-transparent text-primary-500`.
- `CodeEditorPageModel.ts` uses `fill: 'solid'` for its status line for that reason (comment next to that `@uielement`).

Reproduce: open `/models/code-editor-model` on the dev server, switch to the dark palette, and measure the contrast of the badge and outline button text against its composited background.

## Suggested fix / starting point

Give the `clear` and `outline` colored slots a `dark:` counterpart, raise the `light` slots' dark text to a shade that reaches 4.5:1, and fix the outline button label in dark mode; lock the pairings with computed contrast proofs (pattern: `src/lib/tokens.spec.ts`), update the badge README/spec. Then revisit the status badge of the code editor model.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Fix (implementer agent, 2026-11-24): badge theme (clear/outline primary, error, info get a `dark:` text step that reaches 4.5:1; light + primary dark text moved from primary-400 to primary-300) and button theme (outline/clear fills for primary, secondary, info, tertiary, error, danger, medium get a `dark:` text step). 19 slots, one class each. 43 computed contrast proofs were added to src/lib/tokens.spec.ts over the real theme classes (21 of them fail with the old classes); badge and button theme specs and READMEs updated; src/assets/core.css regenerated with `npm run build:lib-css`.

Verification (orchestrator, 2026-11-24): `npx ng test app --no-watch` run twice -> Test Files 338 passed (338); Tests 5109 passed | 1 skipped | 1 todo, both runs; `npx tsc -p tsconfig.spec.json --noEmit` exit 0; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` exit 0; `npx ng build app --configuration development` exit 0; `npm run docs` exit 0.

In-app browser (canvas-composited computed colors): the outline button on /features/charts measures 7.76:1 in light (unchanged) and 6.76:1 in dark (was 2.13:1), text color oklch(0.733 0.111 287.2) = primary-300. Reported by the implementer, computed in tokens.spec.ts on the kit card surface: badge clear/outline primary 2.13 -> 6.79, error 2.96 -> 6.81, info 3.19 -> 5.70; badge light + primary 4.09 -> 6.29; outline buttons primary 2.13 -> 6.79, error/danger 4.33 -> 6.81, secondary/info 3.19 -> 5.70, tertiary 3.08 -> 9.13, medium 3.41 -> 6.50. Slots outside this bug's scope measured below 4.5:1 are reported separately (light + error, light + info badges; light + primary/default buttons; light palette clear/outline success and warning).
