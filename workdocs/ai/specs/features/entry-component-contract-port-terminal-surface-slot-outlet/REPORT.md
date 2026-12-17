# REPORT — entry component contract port, terminal surface and slot outlet

**Base commit:** abba34bc (branch `newForAngularMigrations`, 2026-12-17; the working tree also
carries the orchestrator's rows 100/129 assignment edits in `roadmap.md` and
`evidence/inventory.tsv`, preserved unchanged by this planning run)

## Playbook

`feature` (`spec-fast` spec route). The task already carries an assigned spec folder and the
program's `POLICY.md`; the planner wrote `plan.md` and `checks.md` in the spec-lean schema, the
mechanical contract gate, the two dispatch prompts and the frontend complement, and recorded the
scoped baseline gates. Two slices, one per roadmap row, sequential: S1 `TerminalSurfaceComponent`
(row 129), S2 `SlotOutletComponent` (row 100).

## Lane and scope

Lane 4 of four parallel lanes in this wave. The lane owns the `terminal` and `slots` entries only:
`src/terminal/components/terminal-surface/**`, `src/slots/**` (including the outlet's new folder),
their stories under `src/stories/terminal/` and `src/stories/slots/`, and this spec folder. Lanes
1 (charts), 2 (primitives) and 3 (agent) own their entries; this delivery never edits them, and
both prompt files state that rule. `src/terminal/components/terminal-approval/**` and
`src/terminal/components/terminal-question/**` (rows 127/128) stay untouched: the surface consumes
them and their behavior must stay byte-identical. `roadmap.md` and `evidence/inventory.tsv` are not
edited: rows 100/129 already read `in spec entry-component-contract-port-terminal-surface-slot-outlet`;
the orchestrator folds status at close.

## Decision

- **Route:** spec, `spec-fast`. The task has an assigned spec folder, a program policy and a
  mechanical gate convention; no `BUG-*.md`/`TICKET-*.md` is created (owner rule: stay on the spec
  program).
- **Shape:** the contract shape of the rows 127/128 delivery plus `src/files/components/at-file-dock/`:
  `theme.ts` class slots keeping the legacy hook classes inside the strings, `@Dynamic()`,
  `IDecafComponent`, `styleUrl`, `.scss` structural only, spec with `expectSlotRendered`, README
  with the five sections, story with the closing `Dark mode` via `enterDarkMode()`.
- **One obvious shape, no proposals subagent:** the program fixes the artifact set and the two
  reference deliveries fix the pattern; the only fork (the outlet's surface) is settled by the
  dispatch's own instruction ("smallest honest contract ... instead of inventing template markup").
  So the planner wrote no `PROPOSALS.md` and started no subagent.
- **Outlet minimal theme:** one `root` slot (`dcf-slot-outlet`), no palette utility and no invented
  markup. The host is `display: contents`; the only authored element is the fallback wrapper. A
  component skin would be an invention, not a port.
- **Outlet file move:** the flat `src/slots/slot-outlet.component.ts` moves into
  `src/slots/slot-outlet/` so the six contract artifacts live together (program rule; precedent
  `src/primitives/primitive-badge/`). The export name, selector and binding names do not change.
- **Outlet inputs migrate to signals** (`input.required`, `input`) with an `effect` replacing
  `ngOnChanges`, per the component skill's signals-API-only rule; the render/mount pipeline is
  reproduced, not rewritten.
- **Kept on purpose:** the `agent.terminal.surface.*` keys with their English fallbacks (no catalog
  entry exists and no copy is invented), the `on*` method names (shipped public contract; the
  `handle*` rule is for new code), the legacy BEM hooks (stable selectors of shipped components;
  new tests use roles/data attributes), no `ChangeDetectionStrategy` on the surface and the
  existing `OnPush` kept on the outlet (POLICY 2026-12-16).
- **DECISION FLAGGED FOR REVIEW:** the outlet's theme class map is exposed as
  `protected readonly classes` because `theme` is already its public theme-token input — the
  skill's `theme` member name versus renaming a shipped public input; renaming would break the API,
  so the member name yields. The alternative (rename the input to `themeToken`) was rejected.

## Throughput

- **Blocking first steps:** none — both rows are independent of each other; S1 must not touch the
  two delivered child folders.
- **Independent workstreams:** S1 (surface) and S2 (outlet) touch disjoint files; they could run in
  parallel, but the session contract and the small size favour one implementer running them in
  sequence.
- **Shared mutable state:** `src/slots/public-api.ts` changes only in S2; `src/stories/terminal/` is
  touched only by S1; no file is shared between slices.
- **Smallest safe decomposition:** one implementer, two commits (one per slice). A second
  implementer would add harness cost with no wall-clock gain at this size.

## Baseline gates (real output at the base commit)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped terminal run | `npm run test:fast -- --include='**/terminal-surface.component.spec.ts'` | `1 passed` file, `4 passed` tests, 3.83s | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded` | 0 |
| Contract gate, default | `node .../check-terminal-surface-slot-outlet-contract.mjs` | `rows 100,129 reserved for this spec` | 0 |
| Contract gate, `--contract` | same, `--contract` | `32 error(s)` — red before implementation by design | 1 |

Plan and checks validators: `validate_plan.py` exits 0 with no warning, `validate_checks.py`
exits 0 with the expected lone-build-proof warning (recorded in `evidence/index.md`).

## Artifacts

- `plan.md` — 18 acceptance criteria in two slices, shape, surface, no one-way door, assumptions,
  sources.
- `checks.md` — 23 checks in 2 slices, coverage join, the nine swept dimensions, handoff with the
  baseline boundary.
- `check-terminal-surface-slot-outlet-contract.mjs` — the mechanical gate (default = roadmap state,
  `--contract` = both component contracts).
- `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, `prompt-frontend.md`.
- `evidence/index.md` — planner baseline block plus the implementation gate table to fill at HEAD.

## Stories (owner checklist — implementer confirms the final ids)

- `TerminalSurfaceComponent` — `src/stories/terminal/terminal.stories.ts`, title
  `Libraries/Terminal/Surface`; exports `Question`, `MultiAndSecret`, `Approval`, `QueueSelection`,
  `Empty`, `Default`, `DarkMode`; story spec
  `src/stories/terminal/terminal.stories.spec.ts`.
- `SlotOutletComponent` — `src/stories/slots/slot-outlet.stories.ts`, title `Libraries/Slots/Outlet`;
  exports `Default`, `ProjectedFallback`, `DarkMode`; story spec
  `src/stories/slots/slot-outlet.stories.spec.ts`.

## Complexity

**Complexity: 5/10** — two component contracts in two entries, ~185 lines of SCSS re-expressed as
19 theme slots, one flat component moved into its own folder with its inputs migrated to signals,
and four spec files; but no public API change, no shared-file contention between slices and no
stored shape.

## Tokens

- planner: not available (the harness exposes no token counts for this run)
