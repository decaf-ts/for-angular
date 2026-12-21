---
author: claude-code/deepseek-v4.1-flash-2
session: ddd7eb74-a4a6-421a-96ae-15adfd7c0fe3
date: 2026-12-21
---

# TICKET-21-12-2026-01 - Graph editor text fields still draw a double focus indicator (border + outline)

## What was being done when it was found

2026-12-21, planner run for BUG-21-12-2026-02 (math input focus/layout) while scanning every
text-like field outside `gen-ui`, `harness-ui`, `files`, `slots`, `agent`, `kanban` and `scrum`
for remaining double focus indicators. Base commit `98886865f16aaecb871aa35d43176ef1e9e57c8f`.

Scan: `workdocs/ai/tasks/BUG-21-12-2026-02-math-input-clipped-layout-and-double-foc/evidence/focus-scan.md`.

## What is missing / deferred

The library text-field rule (`decaf-angular-styling`, "Text-field focus pattern") asks for ONE
focus indicator (strong border + 3px/20% glow + `focus:outline-hidden`). The graph editor
(`src/diagrams/components/graph`) uses its own `--gx-focus-ring-*` design tokens
(`tokens/graph-design.tokens.scss:126-128,162-165`) and several text-like fields draw a border
plus an accent border-colour and a 2px outline with offset:

- `.graph-renderer__field input:not([type="checkbox"]), .graph-renderer__field textarea`
  (`src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss:277-294`)
- `.graph-renderer__palette-search-input` (`graph-renderer.component.scss:817-822`)
- `.graph-renderer__snapshot-text` (`graph-renderer.component.scss:545-549`)
- `.graph-io__search-input` (`src/diagrams/components/graph/components/graph-io-viewer/graph-io-viewer.component.scss:48-52`)
- `.graph-headerbar` workflow-name / tag inputs (`graph-headerbar.component.scss:145-169`, `:222-231`)
- `.graph-workflow-input-editor__control` (`graph-workflow-input-editor.component.scss:32-40`)

It was deferred from BUG-21-12-2026-02 because it is not the same pattern and not small: it is a
design-system decision on the `gx` focus primitive across >10 files, and any graph code change
must update `workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` in the
umbrella repository (`decaf-ts/for-angular/AGENTS.md` graph invariant).

## Suggested fix / starting point

Decide whether graph text fields adopt the library text-field focus pattern (border + glow, outline
hidden or `gx-focus-ring` kept only for non-field controls) or whether the graph design document
carves fields out explicitly. If adopted, update the shared `gx` focus rule/tokens and the field
selectors above, update `08-graph-design.md`, and cover it in the graph component specs.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it; in a team-mode session the orchestrator's closing commit does it, after
the reviewer approves.
