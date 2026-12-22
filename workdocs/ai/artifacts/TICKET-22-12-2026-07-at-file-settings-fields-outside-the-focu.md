---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# TICKET-22-12-2026-07: the at-file settings fields do not follow the text-field focus pattern

Found on 2026-12-22 while planning `TICKET-22-12-2026-02`, by searching every raw `<select>` of the repository. Not part of
that task.

## What is missing

The rule select and the pattern input of `src/files/components/at-file-settings/theme.ts:95,97` draw a 2px outline next to
the resting border instead of the shared pattern (one strong border, a 3px ring, no outline). Read from the code, not
measured in the browser.

Two more raw selects were found and not checked: `graph-io-viewer.component.html:274` (`src/diagrams`) and
`genui-node.component.html:583` (`src/gen-ui`).

What stands in its place: the outline, which is visible. Nothing is blocked.

## Suggested starting point

Use the focus classes of `fieldControl` in `src/harness-ui/projects/harness-project-settings/theme.ts`. Measure the other
two first.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
