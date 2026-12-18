# Base directive eligible surfaces survey — report (2026-12-17)

Read-only survey executed against the worktree `for-angular-wt-base-directive` (branch `DECAF-26_card-base-directive`). Analysis file: [base-directive-eligible-surfaces-2026-12-17.md](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/workdocs/ai/analisys/base-directive-eligible-surfaces-2026-12-17.md).

## Scope surveyed

- `src/lib/components/**` and `src/lib/directives/**` (card skipped per prompt; another session owns it).
- All 21 secondary entries under `src/<entry>/**` (agent, barcode, builders, calendar, camera, charts, code-editor, cron, diagrams, files, gantt, gen-ui, harness-ui, kanban, math, primitives, scanner, scrum, slots, storyboard, terminal).
- `src/app/components/**`.
- Upstream comparison at `/home/demerson/development/pdm/decaf/decaf-ts/for-angular` (read-only).
- `workdocs/ai/project/instructions.md` is absent in this worktree; used `AGENTS.md`, `workdocs/ai/project/decisions.md`, the local `decaf-angular-component` skill and the ticket.

## Counts (excluding card)

- Decorated component/directive classes scanned: 271
- Inherit `DcfBaseDirective` directly or via subclass: 66
- Plain classes: 205
  - `@Dynamic()` plain: 119
  - Non-`@Dynamic()` plain: 86
- Eligibility table rows (candidates, eligible or eligible-conditional): 44
  - Core lib field-facing: 4 (`badge`, `button`, `list-item`, `alert`)
  - Secondary model-facing (`@uielement`/`ngxProviders` with manual hooks workaround): 13
  - Conditional engine-hostable composites (gen-ui 4, files 4, terminal 1, harness-ui 10, agent 8): 31
- Not-eligible leaves/chrome/directives/non-dynamic: 161 (listed by group in the analysis file).

## Flagged decisions

DECISION FLAGGED FOR REVIEW: treat only model-facing/engine-hostable surfaces with user-facing text or hook needs as eligible, vs extending `DcfBaseDirective` on every `@Dynamic` plain component — the base injects Router/Translate/Media/EnvironmentInjector and adds a dark-mode/popstate effect plus base inputs/outputs; pure presentational leaves would pay that cost and hit input-name conflicts (`name`, `title`, `value`, `label`) with no consumer, while every ticket failure is at an engine-materialized node.

## Token report

tokens: not available (harness did not expose usage counters in this session).

STATUS: DONE
