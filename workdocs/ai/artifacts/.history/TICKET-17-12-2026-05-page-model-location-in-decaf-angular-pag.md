---
author: claude-code/opus-5.5
session: session_01RD8YPnfX2AaJBBxAsdxt1z
date: 2026-12-17
resolved_by: "claude-code/opus-5.5"
resolved_session: "session_01RD8YPpHzGwC8BzXSTdvy77"
resolved_at: "2026-12-17"
resolution: "fixed"
resolution_note: "Page model location set to src/app/pages/<name>/<Name>PageModel.ts across the decaf-angular* skills"
---

# TICKET-17-12-2026-05 — Page model location in the decaf-angular-pages skill

## Context

Found on 2026-12-17 while making the `decaf-angular*` skills self-contained for consumer apps (new entry skill `decaf-angular`, templates in `decaf-angular-pages/references/`). A consumer session using the skill reported a mismatch: what the user asked for about where a page lives is not what the skill says.

## What is missing

The skill places a Decaf page model (type A) in `src/app/models/<Name>PageModel.ts`, with its handler in `src/app/handlers/<Name>Handler.ts`, and states that a Decaf page has nothing in `src/app/pages/`. The owner's direction during the session was that pages live in `src/app/pages/`, models in `src/app/models/`, directives in `directives/`, services in `services/`. The owner confirmed the path to use and asked to fix the skills here later.

Places that state the current location:

- `workdocs/ai/skills/decaf-angular-pages/SKILL.md` — "Default — no extra words needed", step 2 (line 12).
- `workdocs/ai/skills/decaf-angular/SKILL.md` — request → skill → folder table, row "a page / tela / screen", and the line "A Decaf page has nothing in `src/app/pages/`".
- `workdocs/ai/skills/decaf-angular-pages/references/page-types.md` — "Where each piece lives" table and the Type A "Order of work".
- `workdocs/ai/skills/decaf-angular-pages/references/page-model-template.md` — header table and the route `import('./models/<Name>PageModel')`.
- `workdocs/ai/skills/decaf-angular-pages/references/route-declaration-variants.md` — page model recipes.
- The demo app itself keeps every page model in `src/app/models/*PageModel.ts` (`ScrumPageModel`, `KanbanPageModel`...).

## Suggested fix

1. Confirm with the owner the exact layout: page model (and its handler?) under `src/app/pages/<name>/`.
2. Update every place listed above in one change, including the route loader path in the templates.
3. Decide whether the demo app's existing `*PageModel.ts` files move too, or stay as they are.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
