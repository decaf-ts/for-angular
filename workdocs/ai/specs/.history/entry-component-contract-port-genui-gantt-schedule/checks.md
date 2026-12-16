# Entry component contract port — gen-ui slice: schedule and gantt checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/genui-gantt*.spec.ts' --include='**/genui-schedule*.spec.ts' --include='**/genui-palette.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-genui-gantt-schedule/check-genui-gantt-schedule-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-genui-gantt-schedule/check-genui-gantt-schedule-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-genui-gantt-schedule/plan.md`

22 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

No neighbouring gate is relaxed: every `check-*.mjs` of the series was scanned and run on
2026-12-16; none pins row 102, row 103, `GenuiGanttComponent`, `GenuiScheduleComponent` or a
`renderers/genui-*` path.

## Checks

### S1 - GenuiScheduleComponent

**C1** - The schedule sits in `src/gen-ui/components/genui-schedule/` with the six contract artifacts, the four flat `renderers/` files are gone, `index.ts:51`, `genui.module.ts:9`, `genui-node.component.ts:18` and `genui-palette.spec.ts:13` point at the folder, the moved spec reads the new stylesheet path, and no file imports the old path (AC 1)
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green
Proof: run contract-state | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec

**C2** - The schedule class renders through `templateUrl`/`styleUrl` with no inline `template:`/`styles:`, and its `.scss` keeps `@use "../genui-palette"` plus `genui-palette.dark-palette` as its first two rules (AC 2)
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts

**C3** - The selector `ngx-decaf-genui-schedule`, the required `node`/`state` inputs, the public signals, computeds and methods named in AC 3 are unchanged, no change-detection strategy is added, and the 9 existing behavior tests pass (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-schedule/genui-schedule.component.spec.ts
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IGenuiScheduleTheme` and `genuiScheduleTheme` with the 15 slots (`root`, `title`, `empty`, `shell`, `viewport`, `board`, `axis`, `ruler`, `tick`, `guide`, `row`, `heading`, `track`, `event`, `tooltip`) and the spec walks every slot through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-schedule/genui-schedule.component.spec.ts
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green

**C5** - The schedule `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex (the 32 current occurrences resolved), zero `rgb()`/`rgba()`/`hsl()`/`hsla()` literal other than pure black or white alpha, and zero relative `src/lib` imports; every colour resolves through the `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` chain into a `--dcf-color-*` token or an inherited keyword (AC 5)
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green

**C6** - The schedule implements `IDecafComponent` (`className`, generated `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` on the root figure), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 6)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-schedule/genui-schedule.component.spec.ts
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green

**C7** - The week board, timeline, ticks/guides, empty state, grouped vs bare labels, tooltip, aria label/expanded, action payload with group provenance, detail toggle, limits clamps, colour suppression and the `block.schedule.*` keys are preserved, and the `data-genui-schedule`/`data-view`/`data-genui-schedule-track`/`data-genui-schedule-event` hooks render (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-schedule/genui-schedule.component.spec.ts
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green

**C8** - `src/stories/gen-ui/genui-schedule.stories.ts` carries the `Components/Gen UI/Schedule` meta, the `Default`/`Timeline`/`Empty`/`Dark mode` exports with the action and timeline plays, and its 3-test story spec passes (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-schedule.stories.spec.ts
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green
Proof: walk - open `src/stories/gen-ui/genui-schedule.stories.ts` and read the meta, exports and JSDoc against AC 8

**C9** - The schedule README documents what it is, the Consumer API, the week/timeline and packing behavior, the action-versus-detail rule, the limits, the i18n keys, the theme-slot contract, the data hooks, the gotchas and the spec command (AC 9)
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/components/genui-schedule/README.md` and read each named section against AC 9

### S2 - GenuiGanttComponent

**C10** - The gantt sits in `src/gen-ui/components/genui-gantt/` with the six contract artifacts, the four flat `renderers/` files are gone, `index.ts:52`, `genui.module.ts:8`, `genui-node.component.ts:17` and `genui-palette.spec.ts:12` point at the folder, the moved spec reads the new stylesheet path, and no file imports the old path (AC 10)
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green
Proof: run contract-state | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec

**C11** - The gantt class renders through `templateUrl`/`styleUrl` with no inline `template:`/`styles:`, and its `.scss` keeps `@use "../genui-palette"` plus `genui-palette.dark-palette` as its first two rules (AC 11)
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts

**C12** - The selector `ngx-decaf-genui-gantt`, the required `node`/`state` inputs, the public signals, computeds and methods named in AC 12 are unchanged, no change-detection strategy is added, and the 11 existing behavior tests pass (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-gantt/genui-gantt.component.spec.ts
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green

**C13** - `theme.ts` exposes `IGenuiGanttTheme` and `genuiGanttTheme` with the 29 slots (`root`, `header`, `title`, `summary`, `summaryNow`, `empty`, `shell`, `viewport`, `board`, `ruler`, `tick`, `dayLabel`, `group`, `groupToggle`, `groupCount`, `taskRow`, `taskTime`, `track`, `weekend`, `guide`, `nowLine`, `nowDot`, `bar`, `barBody`, `barProgress`, `milestone`, `diamond`, `summaryBracket`, `tooltip`) and the spec walks every slot through the rendered DOM from the theme constant (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-gantt/genui-gantt.component.spec.ts
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green

**C14** - The gantt `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex (the `#0d0d0d` at `.ts:127` and the 81 stylesheet occurrences resolved), zero functional colour literal other than pure black or white alpha, and zero relative `src/lib` imports; `readableOn` returns `var(--dcf-color-contrast-black)` or `var(--dcf-color-contrast-white)` from the unchanged `0.179` threshold, and every other colour resolves through the token chain into a `--dcf-color-*` token or an inherited keyword (AC 14)
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-gantt/genui-gantt.component.spec.ts

**C15** - The gantt implements `IDecafComponent` (`className`, generated `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` on the root figure), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 15)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-gantt/genui-gantt.component.spec.ts
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green

**C16** - The clock/date/datetime axes, day columns, weekend bands, ticks/guides, now markers, group collapse and summary bracket, custom-axis groups, milestones, progress rules, `taskStyle` properties with the palette ink, tooltip, limits, aria contract and the gantt action payload are preserved, and the `data-genui-gantt`/`data-genui-schedule-track`/`data-genui-schedule-event` hooks render (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-gantt/genui-gantt.component.spec.ts
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green

**C17** - `src/stories/gen-ui/genui-gantt.stories.ts` carries the `Components/Gen UI/Gantt` meta, the `Default`/`GroupedAxis`/`Empty`/`Dark mode` exports with the collapse and action plays, and its 3-test story spec passes (AC 17)
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-gantt.stories.spec.ts
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green
Proof: walk - open `src/stories/gen-ui/genui-gantt.stories.ts` and read the meta, exports and JSDoc against AC 17

**C18** - The gantt README documents what it is, the Consumer API, the axis/milestone/progress/tooltip rules, the limits, the contrast-token ink rule, the i18n keys, the theme-slot contract, the data hooks, the gotchas and the spec command (AC 18)
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/components/genui-gantt/README.md` and read each named section against AC 18

### S3 - entry README, evidence, roadmap and gates

**C19** - `src/gen-ui/README.md` names `GenuiScheduleComponent` and `GenuiGanttComponent` with their folders in the additive-renderers section, additively, and keeps the theming section true (AC 19)
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/README.md` and read the additive-renderers and theming sections against AC 19

**C20** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 20)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-genui-gantt-schedule/evidence/index.md` and read the implementation block

**C21** - Shared roadmap rows 102 and 103 are `in spec entry-component-contract-port-genui-gantt-schedule` in `roadmap.md` and `evidence/inventory.tsv`, row 101 stays `excluded`, row 104 stays `pending`, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 21)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec
Proof: run contract | check-genui-gantt-schedule-contract: rows 102-103 assigned to this spec, contract green

**C22** - The scoped lib run passes the moved schedule spec (9 behavior tests plus the theme, contract-surface and dark proofs), the moved gantt spec (11 behavior tests plus the same proofs), the two 3-test story specs and the palette spec, and lint and both typechecks exit 0 (AC 22)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-schedule/genui-schedule.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-gantt/genui-gantt.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-schedule.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-gantt.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (12) | schedule `.ts` C1 · schedule `.html` C2 · schedule `.scss` C2 · schedule `theme.ts` C4 · schedule README C9 · schedule spec C1; gantt `.ts` C10 · gantt `.html` C11 · gantt `.scss` C11 · gantt `theme.ts` C13 · gantt README C18 · gantt spec C10 | - |
| schedule theme slots (15) | table-driven over all 15 slots by C4 and asserted by the contract gate | - |
| gantt theme slots (29) | table-driven over all 29 slots by C13 and asserted by the contract gate | - |
| schedule public members (26) | node C3 · state C3 · openEvent C3 · hoveredEvent C3 · schedule C3 · timeline C3 · axis C3 · rows C3 · columns C3 · isEmpty C3 · t C3 · at C3 · tickLabel C3 · eventColor C3 · eventKey C3 · startPct C3 · lengthPct C3 · trackStart C3 · trackWidth C3 · showLabel C3 · eventName C3 · isOpen C3 · isHovered C3 · activate C3 · hover C3 · clearHover C3 | - |
| gantt public members (41) | node C12 · state C12 · collapsed C12 · scrolled C12 · openTask C12 · hoveredTask C12 · gantt C12 · rows C12 · rootAxis C12 · rootNow C12 · sharedAxis C12 · view C12 · t C12 · formatAxisRange C12 · startPct C12 · endPct C12 · lengthPct C12 · timeText C12 · durationText C12 · fullDurationText C12 · barTag C12 · nearEnd C12 · canFitProgressInside C12 · eventColor C12 · ink C12 · ariaLabel C12 · taskKey C12 · isOpen C12 · isHovered C12 · activate C12 · hover C12 · clearHover C12 · toggleGroup C12 · onScroll C12 · isToday C12 · dayColumnStyle C12 · tickStyle C12 · nowStyle C12 · taskStyle C12 · summaryStyle C12 · rowKey C12 | - |
| contract members (14) | schedule `@Dynamic` C6 · schedule className C6 · schedule uid C6 · schedule locale C6 · schedule refreshing C6 · schedule enableDarkMode C6 · schedule elementClass C6; gantt `@Dynamic` C15 · gantt className C15 · gantt uid C15 · gantt locale C15 · gantt refreshing C15 · gantt enableDarkMode C15 · gantt elementClass C15 | - |
| data hooks (5) | `data-genui-schedule` C7 · `data-view` C7 · `data-genui-schedule-track` C7/C16 · `data-genui-schedule-event` C7/C16 · `data-genui-gantt` C16 | - |
| schedule behaviors (9 tests) | week board C7 · timeline C7 · action payload C7 · actionless tooltip C7 · allowlisted colour C7 · invalid-colour fallback C7 · limits cap C7 · empty state C7 · block dispatch C7 | - |
| gantt behaviors (11 tests) | clock axis C16 · date axis C16 · datetime axis C16 · milestone/progress C16 · group collapse bracket C16 · custom-axis group C16 · action payload C16 · allowlisted colour C16 · invalid-colour fallback C16 · limits cap C16 · empty state C16 | - |
| palette-audited files (8) | schedule `.ts` C5 · schedule `.html` C5 · schedule `.scss` C5 · schedule `theme.ts` C5 · gantt `.ts` C14 · gantt `.html` C14 · gantt `.scss` C14 · gantt `theme.ts` C14 (the contract gate re-counts the 32 schedule and 81 gantt occurrences and must find zero) | - |
| entry wiring (8) | index.ts:51 C1 · index.ts:52 C10 · genui.module.ts:9 C1 · genui.module.ts:8 C10 · genui-node.component.ts:18 C1 · genui-node.component.ts:17 C10 · genui-palette.spec.ts:13 C1 · genui-palette.spec.ts:12 C10 | - |
| stories (8) | schedule Default C8 · schedule Timeline C8 · schedule Empty C8 · schedule Dark mode C8 · gantt Default C17 · gantt GroupedAxis C17 · gantt Empty C17 · gantt Dark mode C17 | - |
| shared roadmap state (4) | `roadmap.md` rows 102-103 C21 · `inventory.tsv` rows 102-103 C21 · row 101 excluded C21 · row 104 pending C21 | - |
| gates (8) | unit-lib C22 · contract C21 · contract-state C21 · roadmap C21 · lint C22 · spec typecheck C22 · lib typecheck C22 · palette spec (dark tokens) C2/C11 | - |

- Claims naming a selector, a testid-like data hook, a theme slot or a wiring path (C3, C4, C7, C10, C13, C16) each have a contract-gate or unit proof that fails if the name or path is lost

## Swept

- validation: C5, C14 - only allowlisted model colours reach `--event-color`; invalid values are suppressed and fall back to the default tone; the stylesheet carries no colour literal outside the palette
- failure modes: C7, C16 - an unavailable/invalid node renders the empty state; a task without an action toggles its detail instead of firing; invalid colours never paint
- idempotency: C7, C16 - one click on an action event fires once and clears the open detail; a second click reopens nothing stale
- authorization: n/a - neither component adds a route, guard, credential or host data access
- concurrency: n/a - local signals only; the host owns busy state and every write
- data lifecycle: n/a - nothing is persisted; height/row caps clamp render-time only
- dependency failure: n/a - the only injected collaborator is `GenuiI18nService` (dictionary lookup, no I/O) and `NgxMediaService` for the dark palette (C6, C15)
- state transitions: C16 - group open -> collapsed -> open drives the summary bracket; event detail/tooltip opens and closes through hover, focus and click
- observability: C7, C16 - the `data-genui-*` hooks, `data-view`, `data-tone`/`data-*` progress attributes, `aria-label`, `aria-expanded` and the theme-slot classes are the observable structure

## Handoff

- **Base commit:** `a4bfdd598f19ace13cb2e8500ef20e634f25ceeb` (branch `newForAngularMigrations`, 2026-12-16). The shared checkout was mid-move for harness-ui row 86 (`src/harness-ui/projects/harness-projects-page/` untracked next to the flat files), so the baseline gates were measured in a detached worktree at this commit (details in `evidence/index.md`).
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the detached worktree: scoped lib run green (3 files, 31 tests: schedule 9, gantt 11, palette 11); lint green; both typechecks exit 0; roadmap gate green; the new contract gate is green in default mode after the rows 102-103 assignment and red in `--contract` mode before implementation by design (details in `evidence/index.md`)
- **Relaxed:** none - no neighbouring gate pins row 102, row 103, both classes or a renderer path (every `check-*.mjs` was scanned on 2026-12-16)
- **Abandoned:** nothing
- **Walked:** not walked by the planner - the implementer may note a visual check of both story sets in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
