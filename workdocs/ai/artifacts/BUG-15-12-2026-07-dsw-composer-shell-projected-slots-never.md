---
author: claude-code/deepseek-v4.1-flash
session: not available
date: 2026-12-15
---

# BUG-15-12-2026-07 - DcfDswComposerShellComponent projected slots never render

## Context

Found 2026-12-15 while implementing Wave 12 (S12) of the spec `workdocs/ai/specs/features/new-components-stories-and-pages/` (branch `DECAF-26_newForAngular`), building the `/harness/dsw-workspace` demo page that hosts `DcfDswComposerShellComponent` (`src/agent/components/dsw-composer-shell/`). The page projects accessory, dock, tools and footer slot elements as its Wave 12 state table requires. No library file was changed; this report is the finding.

## Symptom and evidence

- In `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.ts:76-82`, the shell detects projected slots through `contentChild('[dswComposerAccessory]')`, `contentChild('[dswComposerDock]')`, `contentChild('[dswComposerTools]')` and `contentChild('[dswComposerFooter]')`, and `src/agent/components/dsw-composer-shell/dsw-composer-shell.component.html:14-72` guards their `<ng-content select="...">` with `@if (hasDock())`, `@if (hasAccessory())`, `@if (hasFooter())` (the tools slot only shows because `showsToolsRow()` is also true when `showPermissions()` is true).

- Angular's template compiler lowercases static attribute names, so a projected `<span dswComposerDock>` becomes `dswcomposerdock` in the DOM/TNode, while `contentChild('[dswComposerDock]')` matches attribute selectors case-sensitively. The query never matches and `hasAccessory`/`hasDock`/`hasFooter` stay false; their slot content never projects.

- Verified live on `http://localhost:8110/harness/dsw-workspace` (dev server `npm start`): `.dcf-dsw-composer-shell__dock`, `.dcf-dsw-composer-shell__accessory` and `.dcf-dsw-composer-shell__footer` are absent; only `.dcf-dsw-composer-shell__tools-slot [data-testid="dsw-composer-tools"]` renders.

- The component's own spec works around it by overwriting the `hasAccessory`/`hasDock`/`hasTools`/`hasFooter` instance functions (`src/agent/components/dsw-composer-shell/dsw-composer-shell.component.spec.ts:82-97`, `applyContentFlags`), which is why the unit suite does not catch the defect. A minimal probe with `contentChild('[fooBar]')` on `<span fooBar>` confirmed the selector does not match.

- The stories in `src/stories/agent/dsw-composer-shell.stories.ts` (`ComposedContent`, `DarkMode`) project the same camelCase attributes, so those stories also render without dock/accessory/footer.

## Suggested starting point

Give the slot markers lowercase attribute names in the component queries and templates (for example `dsw-composer-dock`, `dsw-composer-accessory`, `dsw-composer-tools`, `dsw-composer-footer`) or match the rendered lowercase attribute, and update the story and any consumers together. Verify in a real Angular template (not only by overriding `hasDock` in a spec) that all four slots project. Revisit the stories and the `/harness/dsw-workspace` page assertions afterwards.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
