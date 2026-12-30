# Resume prompt — graph editor kit rewrite (written 2026-12-29)

Local scratch file: never commit it; delete it when the plan is done.
Reply to the owner in Portuguese. Caveman full, ponytail full.

## Mode
`skt-teams`, team **pdm**, orchestrator only (run `teams.mjs state` before the next dispatch). Dispatch through `runner` (`launch-claude-provider.sh launch p ...`, prompt as an ai-memory page, workspace `default`, project `decaf-ts-for-angular`); clean up each session after its report. Working dir: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch `DECAF-26_newForAngular`, work in place.

## Owner rules
- Work silently. At most 5 delegates at a time. On each component delivery: commit it (no push), give a short summary of what the owner must check, go on without waiting.
- `Arrange`: wires should not cross.
- **No specs/tests now**; one dedicated spec round after all components. Then review, commit, push.
- Ask when in doubt; a question is answered, not acted on. Never stop a delegate unless told to.
- Never lock the browser viewport or touch the owner's tabs; delegates use their own headless session.
- Owner likes the current `Arrange` result. Layout logic belongs in `@decaf-ts/as-graph` (submodule not checked out); here it is a commented workaround.
- No push until the owner has seen the result.

## Plan (full text: `/home/demerson/.claude-conta2/plans/e464fb38-e82e-414b-bf6b-375e57dcf1fb-drafts/plan-for-review.md`)
Each component: `theme.ts`, Tailwind, `--dcf-*` tokens, `ngx-decaf-*` controls, n8n look.
0. Preparation. 1. Breadcrumbs. 2. Toolbar (+ BUG-29-12-2026-01). 3. `+ Add node` / `Add note`. 4. Node palette. 5. Side dock. 6. Node, with brand icons. 7. Ports, labels, edges. 8. Input/output and ghost badges. 9. Run Console. 10. Edit modals and parameter renderers.

## State
- All 10 plan components + lists, page shell, create modal committed, unpushed (last `720db8f6`).
- Running (reports in `/tmp/claude-1000/s/863280934495/scratchpad/`): arrange second pass `1e7c75be` (`arr2-report.md`); fix1 (dock overflow, inputs `+`, palette icons, namespace raw key; `fix1-report.md`).
- Open questions to owner: move `+ Add node` to a right vertical bar like n8n; toolbar `title` -> kit tooltip; node icon colours; redo unmounted screens (headerbar, engine picker, templates gallery, sidebar menu, home, chat)?
- To check: canvas zoom fell to 11% after a run with the console open. Backend warning text hardcoded English.
- Design doc change in umbrella repo `../workdocs/.../08-graph-design.md` is uncommitted.
- Spec round pending (many specs still use removed selectors), then reviewer, push.
- n8n at `/home/demerson/development/_ai/n8n` (read only). Bug: `BUG-29-12-2026-02` (Undo not enabled).

## Servers started by the session (stop them at the end)
UI :8110 (`npm run start:dev`), backend :3000 (`GRAPH_BINARY_STORE=memory ... npm run start:backend`), Storybook :6008.

## At the end
Spec round, reviewer, push; remove global skill `n8n-monorepo-design` (`~/.claude/skills`, `~/.claude-conta2/skills`); update `08-graph-design.md`; delete this file.
