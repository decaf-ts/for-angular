---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-24
resolved_by: "codex/gpt-6-luna"
resolved_session: "01a20c83-da27-7d73-a5e9-6704bb27922c"
resolved_at: "2026-11-24"
resolution: "fixed"
resolution_note: "remaining badge and button slots reach 4.5:1 in both palettes; computed proofs added"
---

# BUG-24-11-2026-02 — Kit badge and button text contrast below 4.5 to 1 in remaining slots

## What was being done

On 2026-11-24, while verifying the fix of BUG-23-11-2026-06 (kit dark palette contrast) in the demo app, the remaining badge and button slots were measured with the same proof method. They fall below the WCAG 2.2 AA threshold of 4.5:1 for normal text. They were outside that bug's scope and were left unchanged.

## Symptom and evidence

Text that does not reach 4.5:1 against its own background:

- dark palette: badge with fill `light` and color `error` (3.74:1) and color `info` (2.78:1); button with fill `light` and color `primary` (4.09:1) and with the default color (4.09:1)
- light palette: badge with fill `clear` or `outline` and color `success` (3.55:1) and color `warning` (3.05:1)

Evidence status: measured by the implementer agent with the computed proofs in `src/lib/tokens.spec.ts` on the kit card surface; not re-measured by the orchestrator. The resolving agent confirms each ratio with a proof before changing anything.

Files: `src/lib/components/badge/theme.ts`, `src/lib/components/button/theme.ts`.

## Suggested fix / starting point

The method of BUG-23-11-2026-06 (closed, in `.history/`): one class step per slot that reaches 4.5:1 on the kit card surface in both palettes, palette tokens unchanged, a computed proof per slot in `src/lib/tokens.spec.ts`, then `npm run build:lib-css`. Slots that already pass stay as they are.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Fix (codex gpt-6-luna, 2026-11-24): badge theme — clear and outline badges with success and warning use the 700 text step in light (dark step 600); badges with the light fill and primary, error or info use a lighter dark text step (primary-300, error-400, secondary-light-400). Button theme — the light fill with primary and the default gray outline/clear buttons get their dark text step (primary-300, gray-400). Palette tokens unchanged. Computed proofs added to src/lib/tokens.spec.ts; badge and button specs assert the theme classes; READMEs updated; src/assets/core.css regenerated with `npm run build:lib-css`.

Verification (codex): badge, button and tokens specs -> 3 files, 184 tests passed, exit 0; tsc lib and tsc spec exit 0; `npx ng lint lib` -> "All files pass linting."; `npm run docs` exit 0.

Verification (orchestrator): every listed slot is asserted at 4.5:1 or above by the computed proofs; the badge, button and tokens specs passed in all seven full-suite runs (`npx ng test app --no-watch`, 339 files, 5124 tests); tsc spec, tsc lib, lint and docs exit 0; `npm run build:lib` exit 0.

Flagged by the implementer: the light palette keeps the darker text step and the dark palette its own override instead of one shared shade, so both palettes pass.
