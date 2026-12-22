---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# TICKET-22-12-2026-02: native and ion selects outside the field focus pattern

Found on 2026-12-22 while planning `BUG-22-12-2026-09-select-classname-paints-a-second-box-aro`, by reading computed styles of every select on the running app. Not part of
that fix.

## What is missing

The text-field focus pattern (one indicator: strong border plus a 3px ring, no outline;
`decaf-angular-styling`, "Text-field focus pattern") does not reach these selects:

1. **`ngx-decaf-select` with `[native]="false"` (the `ion-select` branch)** stacks three indicators on focus: border
   and 3px ring from `src/assets/theme/overrides/ionic.scss:605-608`, plus a 2px outline at a 2px offset from
   `ionicTrigger` (`src/lib/components/form-elements/select/theme.ts:103`; dark colour at `ionic.scss:645-649`). In the
   error state a red box sits inside a violet or white outline. The styling skill lists `ionicTrigger` among controls
   that keep their outline because it is their only indicator, and `select.component.spec.ts:986` pins it, but the ring
   makes that reason false. **Owner decision needed** before changing it.
2. **Raw `<select>` of the harness pages**: `/harness/providers` (`src/harness-ui/providers/harness-providers.page.ts:941`)
   and `/harness/integrations` (`src/harness-ui/integrations/harness-integrations.page.ts:670`) draw a 2px blue outline
   at a 2px offset next to the resting border; `/harness/agent-hierarchy` shows the browser default outline.

What stands in its place: the outlines above. Nothing is blocked; focus is visible everywhere.

## Suggested starting point

For item 1, if the owner agrees: replace the three outline utilities of `ionicTrigger` with
`focus-within:outline-hidden`, drop `outline-color` at `ionic.scss:648`, and update the pinned spec, the select README
and the styling skill together. For item 2, use the `fieldControl` class string of
`src/harness-ui/projects/harness-project-settings/theme.ts`, whose raw `<select>` already follows the pattern.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
