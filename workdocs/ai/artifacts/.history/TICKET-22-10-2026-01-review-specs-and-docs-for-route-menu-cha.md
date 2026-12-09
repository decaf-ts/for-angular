---
author: claude/sonnet-5.5
session: session_01Rutot8vfvMouubJzBvNW1q
date: 2026-10-22
resolved_by: "claude/sonnet-5.5"
resolved_session: "20b6a733-e219-4bdd-9e2e-2296f9eaf3e5"
resolved_at: "2026-12-04"
resolution: "fixed"
resolution_note: "Behaviors a-d were already committed. Added the missing specs for repeated empty paths, path from property name and separator default/false; label fallback was already covered. Updated routes JSDoc and menu README."
---

# TICKET: Review specs and docs for route/menu changes (a-d) before committing them

## Context

On 2026-10-22, while investigating why the ew-frontend app menu rendered wrongly, the owner asked for four library changes. They were delegated to the Luna agent (codex gpt-6-luna, high reasoning) in an isolated worktree. The delegate was told to change CODE ONLY; specs and docs were deliberately not touched.

The four changes:

- a. `validateLevel` in [routes.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/routes.ts) now allows several `path: ''` routes at the same level. Other repeated paths still throw.
- b. A `@uipage` field with no `path` (undefined, not `''`) takes its property name as the path (`uiPageConfigs` in [routes.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/routes.ts)).
- c. The menu label falls back to the route path (`builMenu` in [menu.builder.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/menu/menu.builder.ts)).
- d. A menu route with children and no explicit `separator` defaults to `separator = true`. An explicit `false` is respected (`builMenu`, plus the `separator` JSDoc in [interfaces.ts](file:///home/demerson/development/saaskit/angular/src/lib/shared/interfaces.ts)).

Owner decision (2026-10-22): duplicate `''` paths are allowed at the same level because Angular allows them.

## What is missing

- The specs and documentation for changes a-d have not been reviewed or updated.
- Existing specs may now fail as an expected consequence. Known candidates:
  - [decorators.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/uidecorators/decorators.spec.ts), test `throws when a path is duplicated at the same level`
  - [menu.builder.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/menu/menu.builder.spec.ts)
  - route-related contract specs under `src/lib/engine/contract/`
- Nothing is blocked in code. The change must NOT be committed until this ticket is done.

## Work to do before committing the changes

1. Run the affected specs. For each failure, decide: expected consequence (update the spec) or real bug (fix the code).
2. Add specs covering each of the four behaviors, including edge cases:
   - duplicate `''` allowed, duplicate non-empty path still throws
   - explicit path `''` stays `''`, while an undefined path becomes the property name
   - label fallback to the route path
   - separator default `true`, and explicit `false` respected
3. Review and update the documentation that describes route/menu behavior:
   - JSDoc of `toAngularRoutes` and `validateLevel`
   - the menu component README under `src/lib/components/menu/`
   - the `decaf-angular-pages` and `decaf-angular-component` skills under `workdocs/ai/skills/`, if they describe path, menu or separator behavior
   - [instructions.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/project/instructions.md) only if a decision needs recording (the `''` duplicate decision above)
4. Run the `decaf-angular-testing` validation chain.

## Suggested start

- Run `git diff` on the uncommitted change to see the exact code delta.
- Then open the specs named above.

## Closing instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
