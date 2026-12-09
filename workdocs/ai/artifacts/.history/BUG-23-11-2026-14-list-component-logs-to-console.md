---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "zcode/GLM-5.4"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-23"
resolution: "fixed"
resolution_note: "debug console.log removed from the list component"
---

# BUG-23-11-2026-14 — List component logs to the console on every initialization

## What was being done

On 2026-11-23, while resolving BUG-23-11-2026-03 (`npx ng lint lib` warnings), the library sources were searched for debug output left behind, after a temporary probe block was found committed in `src/lib/engine/helpers.ts`.

## Symptom and evidence

`DcfListComponent.ngOnInit` writes to the browser console every time a list initializes.

- `src/lib/components/list/list.component.ts` line 312: `console.log(this.showCreateButton());`, followed by two commented log lines (313-314: `// console.log(this.items());` and `// console.log(this.data());`).
- The statement runs after the first refresh of every list, so each rendered list (pages, model routes, modals, stories) prints one line to the console. In unit tests the Angular runner has to capture it as well.
- `git blame` dates the line to commit `aa45f74c` (2026-10-07): debug output committed by accident, not an intentional trace.
- The list component is part of the published library (`@decaf-ts/for-angular`), so the output ships to every consumer.
- No spec asserts the log (`grep` for `console.log` and `spyOn(console` in `src/lib/components/list/*.spec.ts` finds nothing), so removing it cannot weaken a test.

Reproduce: render any page with a list on the dev server and open the browser console; one line with the create-button state is printed per list initialization.

## Suggested fix / starting point

Delete the statement on line 312 and the two commented log lines below it. Keep the commented `detectChanges` line that follows (it documents the zoneless flush described in the method JSDoc). `workdocs/ai/skills/decaf-angular-component/SKILL.md` forbids console logging of records and items in library components.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Fix (implementer agent, 2026-11-23): the `console.log(this.showCreateButton())` statement and the two commented log lines below it were removed from src/lib/components/list/list.component.ts. No spec covered the log.

Verification (orchestrator, 2026-11-23): `npx ng lint lib` exit 0 with no finding for list.component.ts; `grep -c console.log src/lib/components/list/list.component.ts` -> 0; full suite 337 files, 5036 tests passed (twice).
