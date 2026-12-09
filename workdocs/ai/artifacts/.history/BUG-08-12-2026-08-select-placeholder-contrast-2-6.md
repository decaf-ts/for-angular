---
author: zcode (resolved)
date: 2026-12-08
---

# BUG-08-12-2026-08 - select placeholder fails WCAG AA contrast (2.6:1)

## Symptom
axe `color-contrast` on `/features/scrum` (default and 375px): "Select a sprint", foreground `#99a1af` on `#ffffff`, 2.6:1 (needs 4.5:1). Kanban axe runs (default, readonly, `.dcf-kanban` scope) report no violation; no kanban element uses that color.

## Root cause
`src/lib/components/form-elements/select/theme.ts` `placeholder` slot used `text-gray-400 dark:text-white/30`, the placeholder of the select the scrum backlog row assignment renders. `multi-select/theme.ts` carried the same string.

## Fix
Both slots now use the muted pattern `text-gray-500 dark:text-gray-100` (light about 4.8:1, dark far above AA). No design token changed (L-292, L-291). Fixed in the lib theme because that is where the color is applied.

## Proof
- `select.component.spec.ts` slot assertion: fails with the old classes, passes with the new; select and multi-select specs 104/104.
- `scrum.axe.spec.ts` default and mobile un-skipped and passing; the 4 other scrum axe tests and the kanban specs still pass.
