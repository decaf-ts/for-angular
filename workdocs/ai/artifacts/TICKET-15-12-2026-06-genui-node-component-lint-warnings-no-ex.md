---
author: claude-code/glm-5.3-flash
session: not available
date: 2026-12-15
---

# TICKET-15-12-2026-06 - genui-node component lint warnings (no-explicit-any, unused eslint-disable)

## Context

Found 2026-12-15 while running the reviewer gates for
`BUG-15-12-2026-03-scoped-panel-contrast-spec-fails-on-form` (fix commit `52dcf29b`, base
`920db8f379df8da4c5c6a18e025da7ec6b1229a0`) on branch `DECAF-26_newForAngular`. Command run:
`rtk proxy npm run lint`. The warnings are pre-existing (the planner baseline recorded the same two
warnings at base) and unrelated to that task's diff, which touches only
`src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts`.

## What is missing

A clean lint for `src/gen-ui/components/genui-node/genui-node.component.ts`. `rtk proxy npm run lint`
currently reports 2 warnings there:

- `110:23  warning  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any`
- `111:5   warning  Unused eslint-disable directive (no problems were reported from '@typescript-eslint/no-explicit-any')`

What stands in its place: an `any` type annotation at line 110 and a stale `eslint-disable` comment
at line 111 that no longer suppresses anything. What is blocked by its absence: the repository
convention of zero errors AND zero warnings on the lint gate cannot be met while these remain, and
every task's lint run keeps reporting them.

## Reproduce

```bash
rtk proxy npm run lint
```

Exit 0, `2 problems (0 errors, 2 warnings)`, both in `src/gen-ui/components/genui-node/genui-node.component.ts`.

## Suggested fix or starting point

Type the value at `genui-node.component.ts:110` with the concrete type instead of `any`, then remove
the now-unused `eslint-disable` directive at line 111 (after the type fix, check whether any rule
starts firing there and keep a justified disable only if one does). Re-run `rtk proxy npm run lint`
and expect 0 warnings.

## Duplicate check

Verified 2026-12-15: no open `BUG-*.md`/`TICKET-*.md` under `workdocs/ai/artifacts/` mentions these
warnings (`grep -rl 'genui-node'` matches only `.history/BUG-10-12-2026-01-gen-ui-renderers-stay-light-in-dark-palette.md`,
a different subject; `grep -rln 'no-explicit-any'` matches nothing).

## Closing instruction

The agent that resolves this MUST move this file to
`workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the
orchestrator's closing commit does it, after the reviewer approves.
