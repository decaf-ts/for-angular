---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# BUG-22-12-2026-09: select `className` paints a second box around the focused trigger

## Found while

Owner report on 2026-12-22 with a screenshot of a select showing "User" in dark palette: "the focus of the native
select is not good". Base `77c9a04a`, branch `DECAF-26_newForAngular`.

## Symptom and evidence

`ngx-decaf-select` in its default mode (`[native]="true"`, the custom `role="combobox"` trigger, not an HTML
`<select>`) shows two rounded boxes when the caller passes a bordered `className`. On focus the inner box lights up
with the 3px ring and the outer box stays around it, so it reads as a double, offset focus outline. The second box is
there at rest too; focus makes it obvious.

- `src/lib/components/form-elements/select/select.component.html:4` puts `className()` on the wrapper
  (`resolvedTheme().combo + ' ' + className()`).
- `src/lib/directives/form-field/form-field.directive.ts:110` puts the same `className()` in `elementClass`, which
  `triggerClasses` (`select.component.ts:242`) puts on the trigger. The trigger also owns the canonical focus
  (`src/lib/directives/form-field/config.ts:42,50`: `focus:ring-3`, `focus:border-primary-500`).
- With the same `className`, `ngx-decaf-input` draws one box, because it uses `className` on the control only.

Where the owner sees it: the add-source form of the hooks settings in `pdm/harness`
(`plugins/hooks/src/ui/components/harness-hooks-advanced/harness-hooks-advanced.component.html`,
`data-testid="hooks-add-scope"`, first option "User"). It passes `theme.input`, the same field classes it gives to
`ngx-decaf-input` (`theme.ts:120`: `rounded-md border px-2`). The screenshot geometry matches exactly: outer border
at x=9, inner border at x=18 (1px border + 8px `px-2`), heights 38 and 36, 3px ring. That page was matched by source
and pixels; it was not opened.

How to reproduce, with both palettes, two widths, keyboard and mouse:
`workdocs/ai/tasks/BUG-22-12-2026-09-select-classname-paints-a-second-box-aro/evidence/REPRO.md`.

## Suggested fix / starting point

Keep `className` on the wrapper, because its width classes anchor the panel and the clear button, and make the
wrapper unable to paint a box: neutralize border, padding, background, shadow and ring in the `combo` slot of
`src/lib/components/form-elements/select/theme.ts`. Decision, rejected options and prompts are in
`workdocs/ai/tasks/BUG-22-12-2026-09-select-classname-paints-a-second-box-aro/`.

A consumer that uses a built copy of the library (`pdm/harness` uses `angular-lib/`) keeps the defect until that copy
is rebuilt from the fixed source.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
