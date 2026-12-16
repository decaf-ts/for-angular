# Gantt visual alignment - flow report

**Base commit:** `dccf716bb87f446097b5c774729e3aed8833882e`

**Task diff base:** `3aa54ff9` - the branch advanced with other deliveries while the planner ran
(`5cd3520e`, `c82f8260`, `3aa54ff9` are not this task's). The reviewer diffs `3aa54ff9..HEAD`, never
`dccf716b..HEAD`, or those commits get reviewed as this task's work.

Flow folder: `workdocs/ai/specs/features/gantt-visual-alignment/`
Spec: `plan.md` (approved by the owner's task request, team mode waived review) - proof set: `checks.md`.
The checkout carries other deliveries' uncommitted files at the base commit; they are not this
task's and are never staged with it.

## Playbook

`feature` (skt-teams `references/playbooks/feature.md`): new or changed behaviour, built from a named
visual contract and proven on the real surface.

## Hypotheses

Not a bug task; the playbook's repro step does not apply. What the planner verified instead (all
read at this base commit, sources in `evidence/index.md`):

- The vendor exposes the geometry it positions bars with (`GanttStyleOptions.rowHeight/barHeight/headerHeight`,
  consumed as `(rowHeight - barHeight) / 2` in the compiled bundle), so a CSS-only row change would
  misalign the bars - the style options and the CSS variables must agree.
- The today marker is `.today-rect`, hidden unless the view is `day`, repositioned inline by the vendor,
  and painted above the tick SVG text - a filled pill would hide the date it marks.
- The now line is a `.today-line` span inside `gantt-calendar-grid` (3px, `scaleX(0.5)`); a dot needs a
  pseudo-element, not a new element.
- The vendor `hour` view is registered and the local pt locale already carries its tick format, so the
  time-of-day axis is reachable without a fork - only the public scale union does not expose it.
- `@worktile/gantt` groups are a separate mode from the `children` hierarchy this component maps, so a
  group row with caret and count is a behaviour change, not a style change.

## Decision

- Route: **spec** (a visual contract touching more than 10 files once specs, stories, catalogs and the
  layout are counted: 10 code files + 2 catalogs + 2 stories + the spec folder). Playbook: `feature`.
- Shape: **P2, at the wrapper boundary** - theme slots, the `GANTT_GLOBAL_CONFIG` factory, the
  stylesheet that already owns the vendor internals, the projected bar template and pure helpers in
  `gantt.utils.ts`. Rejected: **P1**, per-element overrides scattered in the demo page (not the library,
  leaks to consumers); **P3**, forking or replacing the vendor (the owner keeps `@worktile/gantt`).
- No competing implementation shapes were worth a proposals subagent: the owner fixed the vendor and the
  analog; the remaining choices are frozen as numbers in `plan.md`.

### Decisions settled by the owner (2026-12-16, answers to the five flagged decisions)

1. **Hour scale: added.** `'hour'` joins `GanttViewScale` (door 1) and the time-of-day axis carries `1h 30m · 30%` per the print.
2. **Today marker: input-controlled.** New public input `showTodayMarker` (default `true`; name follows the neighbouring `showTodayLine`/`showToolbar` convention), documented in the README; the root carries `dcf-gantt-today-marker-off` when false and `.today-rect` is hidden, while the tick date stays readable. Visual: 3 px primary underline (it uses palette tokens; the vendor overlay paints above the tick text, so a filled pill would hide the date).
3. **Group rows: in scope through the vendor groups mode.** `GanttConfig.group` (door 2) feeds `GanttGroup[]` + `group_id`, and the wrapper renders `#group`/`#groupHeader` content with the caret, the title and a count badge, on a palette surface. The `children` hierarchy is untouched; no group declared means today's output unchanged (AC 22).
4. **Milestone colour: the prescribed mix stands.** Computed on the real surfaces: the current diamond token (`--gantt-color-primary` `#5b2ecc`) is 7.76:1 on white but 2.47:1 on the dark surface - below the 3:1 floor - and the raw warning `#ffa420` is 1.98:1 on white. The current palette does NOT clear the floor, so `color-mix(warning 75%, contrast-black)` (`#bf7b18`, 3.46:1 light / 5.12:1 dark) applies; the gate keeps the computed floors.
5. **Prints stay out of the repository.** The numeric target in `plan.md` is authoritative; a later print that contradicts a number returns as a new flagged decision, never a silent edit.

No flagged decision is open.

## Throughput

- **Blocking first steps:** the metrics (`headerHeight: 36`, `rowHeight: 32`, `barHeight: 22`) in both the style options and the CSS variables, before anything is measured against them.
- **Independent workstreams:** none are worth splitting - S2 (side-cell templates + one helper), S4 (scale union + toolbar + locale) and S5 (groups: mapping + templates + context type) all edit `theme.ts`, `gantt.component.ts`, `gantt.component.html`, `gantt.component.spec.ts` and `gantt-mapping.ts`, the files every other slice also edits.
- **Shared mutable state:** `theme.ts`, `gantt.component.ts`, `gantt.component.html`, `gantt.component.scss`, `gantt-theme.scss`, `gantt-mapping.ts`, `gantt.component.spec.ts`, `public-api.ts`, the two locale catalogs, the READMEs and the stories - shared by every slice, so they run in sequence.
- **Smallest safe decomposition:** one implementer, six slices in `plan.md` order (S1 -> S6), one commit per slice; parallel implementers would serialize on the shared files anyway.

## Complexity

7/10 - ten code files plus two catalogs, two stories and two READMEs, no stored data and no dependency;
the risk sits in the vendor internals (overlay paint order, JS-positioned bars, the groups input and its
template contexts) and in the public additions (hour scale, `showTodayMarker`, `GanttConfig.group`, group
template context, seven theme slots), not in the size of the diff.

## Baseline gates (measured by the planner at `dccf716b`)

- `npm run test:fast -- --include='gantt/**/*.spec.ts'` - 4 files, 75 tests passed in 7.34 s.
  Gotcha recorded: an include matching nothing prints `No tests found` and still exits 0, so every
  proof names its `✓ for-angular-app <spec>` line.
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` - exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit` - exit 0.
- `rtk proxy npm run lint` - `All files pass linting.`
- `node workdocs/ai/specs/features/gantt-visual-alignment/check-gantt-visual-alignment-contract.mjs`
  (state mode) - green at planning time.
- `... --contract` - red by design before the implementation (48 contract items open at revision 2).
- Full suite not run: the change is local to `src/gantt`; the flow runs it only when the reviewer asks.
- Plan validator: `python3 <spec-lean>/scripts/validate_plan.py <this>/plan.md` - `0 error(s), 0 warning(s)`, exit 0.
- Checks validator: `python3 <spec-lean>/scripts/validate_checks.py workdocs/ai/specs/features/gantt-visual-alignment/checks.md --execute` - `0 error(s), 0 warning(s)`, exit 0 (the documented `Build:` line runs green).
- Evidence: `evidence/index.md`.

## Implementation

Filled by the implementer through each slice and kept current through the fix rounds: what was built,
the data shape, deviations from the plan, flagged decisions, the changed files, each proof's result
pasted verbatim, and the tokens below.

## Tokens

- planner: not available (this harness exposes no per-run token counters to the planner)
- implementer: not available
- reviewer: not available
