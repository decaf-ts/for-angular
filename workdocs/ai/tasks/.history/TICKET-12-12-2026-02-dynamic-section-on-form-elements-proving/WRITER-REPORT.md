# WRITER REPORT — TICKET-12-12-2026-02

## Classification

**ticket** — rule 5 of the orchestrated flow (small feature/demo addition, no spec, no data
migration, no breaking public contract). Source files the planned delivery touches: **7 at most**
(2 new form models, page `.ts`, page `.html`, page spec, `en.json`, `pt.json`); a `src/lib` fix,
only if the proof exposes the defect, adds 1 component file + 1 lib spec (+ README when behaviour
notes change). No seed data, no route change, no engine change planned.

## Paths

- Ticket artifact: `workdocs/ai/artifacts/TICKET-12-12-2026-02-dynamic-section-on-form-elements-proving.md`
- Task folder: `workdocs/ai/tasks/TICKET-12-12-2026-02-dynamic-section-on-form-elements-proving/`
  - `IMPLEMENTER-PROMPT.md`
  - `REVIEWER-PROMPT.md`
  - `REPORT.md` (base commit `e6db9238`, `## Complexity` score 4)
  - `evidence/.gitkeep`

Base commit: `e6db92384047bf2ab8e52fbccdd7f2a883f8f447` (branch `DECAF-26_newForAngular`).

## Code read for this run

Page + spec + both existing models, `FormElementsSubmitHandler`, `AppRoutes.ts`, both i18n
catalogs, `FieldSetModel` / `CategoryModel`, `fieldset.component.ts`
(`ngOnInit`/`activatePage`/`handleCreateItem`/`handleUpdateItem`), `fieldset.component.html`,
`input-field.component.ts`/`.html`, `form-field.directive.ts`, `crud-field.component.ts`,
`crud-field.component.html`, `crud-form.component.html`, `layout.component.html`,
`NgxFormService` (`resolveParentGroup`, `addGroupToParent`, `fromProps`), `NgxRenderingEngine`
(`renderRequest`, node materialization), `LESSONS.md` (L-056, L-241, L-242, L-243, L-247).

## What the prompts demand

Both prompts carry the owner rules from the writer instruction: checks only through
`package.json` scripts; app specs in ONE `npm run test:app` call and lib specs in ONE
`npm run test:fast -- --include='…'` call; lint as `rtk proxy npm run lint`; no build before
testing; dev server only via `npm start` on 8110 and reuse it when it answers; one heavy job at a
time; screenshots to `evidence/` and never committed; playwright MCP tools only, no ad-hoc inline
scripts; cron components untouched; no commit/push/remote git/installs; no edits outside scope;
`AGENTS.md` and `PERMISSION-ALLOW-CANDIDATES.md` off limits. The reviewer prompt records the
baseline gates (`test:fast` 431/6733, `test:app` 58/363, lint green) and the required gates
(`test:app`, `rtk proxy npm run lint`, browser check; the lib `test:fast` include only when
`src/lib` changes).

## Open questions for the owner

1. **Direct tag vs the analog.** `CategoryModel` renders its leaves through `ngx-decaf-crud-field`.
   The Dynamic item must use the direct `ngx-decaf-input` tag, because the crud-field wrapper
   resolves its control once in `ngOnInit` and forwards it, so the input's own `resolvedControl`
   fallback is never the path under test. Confirm that this deliberate deviation from the analog
   is the intended proof.
2. **Item model shape.** The prompts tell the implementer to mirror `CategoryModel`'s minimum
   (pk hidden on CREATE + required text). If you prefer a pk-less demo item, say so; either way it
   stays a flag for the implementer, not a silent change.
3. **Outcome if the defect does not reproduce.** The prompts accept the section + app spec +
   browser proof as a complete delivery in that case (the ticket then pins the behaviour and can
   close). Confirm that is acceptable rather than keeping the ticket open for a lib change.
4. **Commit rule conflict (recurring).** `orchestrated.md` has the implementer commit per slice,
   while the writer task says "no commit, no push" in BOTH prompts. The task text was followed:
   both prompts forbid git writes and the implementer leaves the tree uncommitted for the
   orchestrator. Same ambiguity the previous writer run reported; the flow rules and the task text
   should be reconciled.

## Process note

The `handoff` skill's own dispatch (a cheapest-model subagent writing the TICKET file) was blocked
twice by the auto-mode classifier with a transient stage-2 error, so the artifact was written
inline under the skill's documented no-subagent fallback. Content follows
`references/bug_ticket_reports.md`; no sensitive data. If the subagent path is mandatory for
audit, the artifact can be re-authored the same way once the classifier is healthy.

No source file, template, story, model, service or locale was edited. `AGENTS.md` and
`PERMISSION-ALLOW-CANDIDATES.md` untouched.

STATUS: DONE
