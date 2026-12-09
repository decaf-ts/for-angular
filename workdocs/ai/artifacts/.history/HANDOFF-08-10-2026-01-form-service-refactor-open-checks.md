---
generated_at: 2026-10-08
author: claude/sonnet-5.5
session: 38b06d86-902d-44f8-a704-ff3e7bafca6b
goal: "refs1 form service refactor: owner checks, then open tickets in order"
resolved_by: "claude/sonnet-5.5"
resolved_session: "a25a7031-551e-466d-b967-d9b329ffc6ca"
resolved_at: "2026-10-13"
resolution: "obsolete"
resolution_note: "All open-queue tickets listed here are closed (history) or superseded; Ionic re-entry closed wontfix 2026-10-13; remaining work tracked by TICKET-10-10-2026-01 and BUG-13-10-2026-01."
---

# Handoff — form service refactor: owner checks, then open tickets

Branch `refs1_formServiceRefactor` in `/home/demerson/development/saaskit/angular`. Repo owner verifies the points below himself on 2026-10-09. A fresh agent starts from the checklist, then the open work order.

## Owner checklist (verify first)

1. **READ view of the crud.model demo** (`http://localhost:4200/demos/fieldsetCrud/read/1`, after creating a FieldSet via `/demos/fieldsetCrud/create`). A headless probe showed the fieldset with no text inputs. Open question: normal READ rendering (see `workdocs/ai/artifacts/TICKET-03-10-2026-01-read-delete-crud-views-follow-create-lay.md`) or a hydration gap in the new array-valued `@uichild` path. UPDATE hydrates correctly (first child value comes back).
2. **Create with two fieldset items through the UI** was not exercised live (headless selectors missed the add button). Covered by specs in `src/app/models/NoOperationDemoModel.spec.ts` (2-child hydration, FieldSet repository persistence). Known, left alone by owner: the disabled FormArray handling in `NgxFormService.getFormData` (do not touch).

## Owner decisions already taken (do not re-litigate)

- Route always wins over model `@uihandlers`; per key.
- `views` / `list` / `crud` shorthands; shorthand wins by key. `renderers` removed.
- `crud.model` resolves through the page `model`, never `modelName`.
- Lists do not get model `@uihandlers` for now (`workdocs/ai/artifacts/TICKET-08-10-2026-01-list-containers-receive-model-uihandlers.md`).
- A model without `@uilistmodel` is a no-operation model: no list, no CRUD routes, engine defaults CREATE, saves through the standard submit.
- Models in this app never declare `@createdBy`/`@updatedBy` while on the RAM adapter.
- A child with an explicit operation in its `@uichild` keeps it; undeclared children inherit the root operation.

## State of play

**Done this session** (all `refs #1`, no co-author; read `git log` for detail, do not re-derive):
- Fieldset rebind / fresh group: `351ad46`.
- `getFormData` emits an array for a multiple FormArray: `7cba06f`, `3295226`.
- Session-ram pk sequence sync; `createdBy`/`updatedBy` removed from alfred models: `af94569`.
- `FieldSetModel.category` as `CategoryModel[]` with `@oneToMany` cascade: `518da00`, `f926ddf`.
- Suite green, i18n keys, `countrys` typo: `060cce6`, `a8347ed`, `b5bb7fa`.
- `views.list.model`: `5ecc882`. Engine cleanup (`routes.ts`, `provideDecafRoutes`, `isLoader` in `model-loader.ts`): `c38fde9`.
- Demo routes `/demos/overrides`, `/demos/fieldsetCrud`, `/demos/noOperation`, plus engine fix for array-valued `@uichild` (`definitionModel` in `NgxRenderingEngine`, `_data` forwarded to the fieldset): `6d85a3f`.

**Closed this session** (ticket ID in each commit message):
- `BUG-07-10-2026-03` (child keeps declared operation): `8a8180a`.
- `BUG-07-10-2026-04` (record save authorization error, no user identification).
- `TICKET-01-10-2026-02` (route handlers act like `@uihandlers`): `7645a78`.
- `TICKET-07-10-2026-01` (views, shorthands, renderers removed): `ee0f4f3`, `6d85a3f`.
- Items c and d of `TICKET-07-10-2026-03`: `5c6f4b5`.

**In progress / blocking:** nothing blocked in code. Blocking only on owner checks above.

**Untracked, not committed:** `workdocs/ai/analisys/core-adapters-sequence-user-identification-2026-10-08.md` (Codex Sol analysis of how core adapters handle sequences and user identification). Owner may want it committed.

## Open work, in order

1. `TICKET-07-10-2026-02` (Ionic re-entry reruns render hooks only; never re-subscribe observers).
2. `TICKET-03-10-2026-01` (READ/DELETE views do not follow the CREATE layout). Also see checklist item 1.
3. `TICKET-07-10-2026-03` items e and f. e: empty uid on `@uionclick`. f: merge crud-form `handleEvent` into the base. Items a and b were skipped on purpose (upstream keeps the protected parse methods and the table factory).
4. `TICKET-26-09-2026-01` (menu collapse on history navigation).
5. `TICKET-08-10-2026-01` (list receives model handlers).
6. Small items: `herlperText` vs `helperText` typo in `form-field.directive.ts`; 3 code-review observations on the fieldset; fieldset README MIGRATION NOTES for the array payload divergence; `build:lib` rewrites `src/assets/core.css`.
7. Last: owner's design review of the render `session` (`IDcfRenderSession`), suspected too much machinery.
8. Refresh `RESOLUTION-ORDER.md` (`/home/demerson/development/saaskit/angular/RESOLUTION-ORDER.md`) after tomorrow's checks.

Ticket and bug files live under `workdocs/ai/artifacts/` (closed ones move to `.history/`). Look up by ID.

## Skills to use (next session)

- `decaf-angular-testing` — mandatory for any `*.spec.ts` and the end-of-task validation chain.
- `decaf-angular-renderer` — engine, render session, route/page wiring (items 1, 2, 7).
- `decaf-angular-component` — fieldset, list, and other `src/lib/components/**` edits.
- `runner` — delegation to Codex (see notes below). Do not delegate before the owner says to build.

## Working notes for the next agent

- Delegate implementation to Codex `gpt-6-luna` with reasoning `high` (never lower). Session id `01a118b2-ec26-7060-913e-262d1ca9ed43`. Resume from the repo cwd (`codex exec resume` has no `-C`). Every prompt says **do NOT commit**.
- Read the code before writing risk or stop conditions into a delegate prompt.
- Orchestrator reviews, runs the 18-route browser comparison, and commits per bug or ticket with the ticket ID in the message.
- Gates before commit: `npm run build:lib` and `npm run storybook:build`. Luna once skipped storybook and shipped a broken `page.stories.ts`.
- The dev server on `:4200` is the owner's own `ng serve`. Do not kill it. Use `pkill` only with anchored patterns or by PID.
- Never generate seeds unless the owner asks in that task.

## Artifacts (reference only, do not duplicate)

- **Branch:** `refs1_formServiceRefactor`
- **Resolution order:** `/home/demerson/development/saaskit/angular/RESOLUTION-ORDER.md`
- **Commits:** see the `refs #1` list above; `git log --oneline refs1_formServiceRefactor` for the rest.
- **Open tickets/bugs:** `workdocs/ai/artifacts/` (IDs in "Open work").
- **Untracked analysis:** `workdocs/ai/analisys/core-adapters-sequence-user-identification-2026-10-08.md`
- **Open PRs:** none recorded in this session.
