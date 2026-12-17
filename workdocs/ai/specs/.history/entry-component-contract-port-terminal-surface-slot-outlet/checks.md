# Entry component contract port — terminal surface and slot outlet checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/terminal-surface.component.spec.ts' --include='**/terminal.stories.spec.ts' --include='**/slot-outlet.component.spec.ts' --include='**/slot-outlet.stories.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-terminal-surface-slot-outlet/check-terminal-surface-slot-outlet-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-terminal-surface-slot-outlet/check-terminal-surface-slot-outlet-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-terminal-surface-slot-outlet/plan.md`

23 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic
specs and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

No neighbouring gate is relaxed: `check-roadmap.mjs` audits rows and filesystem state, and the
archived gates of the series name other rows and folders (no `check-*.mjs` names rows 100/129,
`TerminalSurfaceComponent`, `SlotOutletComponent`, `src/slots` or a terminal/slots importer path).

## Checks

### S1 - TerminalSurfaceComponent

**C1** - The surface folder keeps its component, template and stylesheet and adds `theme.ts` and `README.md`; the class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the `:host` block with no component rule, media query, keyframes or colour declaration (AC 1)
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-surface/terminal-surface.component.spec.ts

**C2** - `theme.ts` exposes `ITerminalSurfaceTheme` and `terminalSurfaceTheme` with the 19 scalar slots (`root`, `header`, `heading`, `title`, `count`, `countValue`, `body`, `rail`, `list`, `listItem`, `item`, `itemActive`, `itemKind`, `itemLabel`, `empty`, `emptyTitle`, `emptyHint`, `detail`, `selectPrompt`), every hook class is kept, the four composite slots repeat their base classes, the class exposes the `theme` property, and the spec walks every slot through the rendered DOM from the theme constant (AC 2)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-surface/terminal-surface.component.spec.ts
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green

**C3** - The selector, the four inputs with their defaults, the three outputs, the five computeds, the five methods (`label`, `onSelect`, `onQuestionSubmit`, `onApprovalDecide`, `onCancel`) and the current JSDoc are preserved, and the surface tests drive them through the rendered DOM (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-surface/terminal-surface.component.spec.ts
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green

**C4** - The surface `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero `rgba(`/`hsl(`/`color-mix(` literals, zero `--dsw-*`/`--ds-*`/`--dcf-alias-*`/`--gx-*` tokens and zero relative `src/lib` imports; every colour is a palette utility with its `dark:` counterpart, the selected state uses the primary pair, the focus outline is the outline pattern, and the measured geometry is exact utilities including `max-[720px]:grid-cols-1`, `max-[720px]:max-h-60`, `max-[720px]:overflow-y-auto` and `motion-reduce:transition-none` (AC 4)
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green

**C5** - The template binds `elementClass()` on the root and `theme.*` on every element, the rail item uses ONE `[class]` expression selecting `theme.itemActive` or `theme.item`, and it keeps `aria-current`, the translated aria labels, the `role="status"` count, the `@if` empty state, the `@for` list and the question/approval delegation while rendering exactly the three attributes `data-terminal-surface`, `data-terminal-surface-item` and `data-terminal-surface-detail` with no project-authored static id (AC 5)
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-surface/terminal-surface.component.spec.ts

**C6** - The component implements `IDecafComponent` (`className`, generated `uid` default `dcf-terminal-surface-<random>`, `locale`, `refreshing`, `enableDarkMode` default `true`, `elementClass`), carries `@Dynamic()`, toggles `dcf-palette-dark` from the media signal inside `untracked`, and declares no `ChangeDetectionStrategy` (AC 6)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-surface/terminal-surface.component.spec.ts
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green

**C7** - The spec keeps the four DECAF-895 regression tests and proves the pending filter, the active resolution (requested pending id, else first pending, else `null`), the approval/question label fallbacks, `select` on rail click, the question `answer`, the approval `answer`, the cancel payload, the `disabled: true` guard, every theme slot, the `IDecafComponent` surface and the dark-palette on/off reaction (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-surface/terminal-surface.component.spec.ts

**C8** - `Libraries/Terminal/Surface` keeps its title and the exports `Question`, `MultiAndSecret`, `Approval`, `QueueSelection`, `Empty` and the closing `Dark mode`, builds the meta through `getStoryMeta`, wires `select`/`answer`/`cancel` with `fn()`, adds `Default` with a play that selects a rail item and emits through the spies, and its `Dark mode` uses `enterDarkMode()` and `darkModeTemplate`; its story spec asserts the meta title, the component class, every story and the args (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/stories/terminal/terminal.stories.spec.ts
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green

**C9** - The surface README documents what it is, the Consumer API, the behavior contracts, the DOM and selector contract, gotchas and the scoped spec command, and `src/terminal/index.ts` keeps its export line unchanged (AC 9)
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green
Proof: walk - open `src/terminal/components/terminal-surface/README.md` and read its sections against AC 9

**C10** - The S1 scoped run passes the surface spec and its story spec, and the contract gate in both modes is green with S1 landed (AC 9)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-surface/terminal-surface.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/terminal/terminal.stories.spec.ts
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green

**C11** - The surface `.scss` keeps its structural `:host` display contract (`display: block; min-width: 0`) so the surface still fills its host, and no `.terminal-surface__*` rule survives in the stylesheet (AC 1)
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green

### S2 - SlotOutletComponent

**C12** - The outlet moved from `src/slots/slot-outlet.component.ts` to `src/slots/slot-outlet/slot-outlet.component.ts`, the old flat file is gone, the folder adds `theme.ts`, `README.md`, `.html`, `.scss` and the spec, the class renders through `templateUrl`/`styleUrl` with no inline `template:`/`styles:`/`host` metadata, and `src/slots/public-api.ts` exports the class from the new folder path (AC 10)
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/slots/slot-outlet/slot-outlet.component.spec.ts

**C13** - `theme.ts` exposes `ISlotOutletTheme` and `slotOutletTheme` with exactly the one `root` slot holding `dcf-slot-outlet`, the component exposes it as `classes`, `elementClass` joins `classes.root` with caller classes, and no other slot or markup is invented (AC 11)
Proof: run unit-lib | ✓ for-angular-app src/slots/slot-outlet/slot-outlet.component.spec.ts
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green

**C14** - The selector, the `name` (required), `theme` and `scope` binding names and defaults, the subscribe/render/teardown pipeline, the `entriesOfSlot` read, the `slotThemeAttributes` stamping, the input filtering and the per-entry change detection are preserved, and the outlet tests drive them through the DOM (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/slots/slot-outlet/slot-outlet.component.spec.ts
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green

**C15** - The three inputs are signal inputs, `ngOnChanges` is gone in favour of an `effect` that re-subscribes on `name()` change and renders, `ngOnDestroy` still unsubscribes and clears the container, and `ChangeDetectionStrategy.OnPush` stays (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/slots/slot-outlet/slot-outlet.component.spec.ts
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green

**C16** - The component implements `IDecafComponent` (`className`, generated `uid` default `dcf-slot-outlet-<random>`, `locale`, `refreshing`, `enableDarkMode` default `true`, `elementClass`), carries `@Dynamic()`, and toggles `dcf-palette-dark` from the media signal inside `untracked` (AC 14)
Proof: run unit-lib | ✓ for-angular-app src/slots/slot-outlet/slot-outlet.component.spec.ts
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green

**C17** - The template holds exactly the fallback `<div>` (`[class]="elementClass()"`, `[hidden]="hasEntries"`, `data-slot-outlet`, projected content) and the `.scss` holds exactly the `:host { display: contents; }` block plus the `.dcf-slot-outlet[hidden] { display: none; }` guard, with no palette colour, no wrapper and no added text (AC 15)
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green

**C18** - The spec proves the fallback visible without an entry, the registered entry mounted and the fallback hidden, the per-input data forwarding, the scope/theme stamping and overrides, the re-render on registry mutation, the re-subscription on `name` change, the teardown on destroy, `className` joining the root slot, the `IDecafComponent` surface and the dark on/off reaction (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/slots/slot-outlet/slot-outlet.component.spec.ts

**C19** - `Libraries/Slots/Outlet` keeps its title and the exports `Default`, `ProjectedFallback` and the closing `Dark mode`, builds the meta through `getStoryMeta`, its `Dark mode` uses `enterDarkMode()` and `darkModeTemplate`, and its story spec asserts the meta title, the component class, every story and the args (AC 17)
Proof: run unit-lib | ✓ for-angular-app src/stories/slots/slot-outlet.stories.spec.ts
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green

**C20** - The outlet README documents what it is, the Consumer API, the behavior contracts, the DOM and selector contract, gotchas (the `classes` property versus the `theme` input, the `display: contents` host) and the scoped spec command, and the `slots` entry README surface table stays accurate (AC 18)
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green
Proof: walk - open `src/slots/slot-outlet/README.md` and `src/slots/README.md` against AC 18

**C21** - `evidence/index.md` records every gate command with its real output; roadmap rows 100 and 129 read `in spec entry-component-contract-port-terminal-surface-slot-outlet`, and neither `roadmap.md` nor `evidence/inventory.tsv` is edited by the delivery (AC 18)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-terminal-surface-slot-outlet/evidence/index.md` and read the implementation block
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec

**C22** - The scoped lib run passes both component specs and both story specs, and lint, the spec typecheck and the lib typecheck exit 0 and `npm run storybook:build` exits 0 (AC 18)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-surface/terminal-surface.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/slots/slot-outlet/slot-outlet.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/terminal/terminal.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/slots/slot-outlet.stories.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0
Proof: `npm run storybook:build`

**C23** - The outlet still satisfies the entry contracts it had: the registry contract types, `SLOT_REGISTRY` token and the theme-isolation helpers are untouched, and a slot entry mounted through the real `SlotRegistry` renders inside the outlet (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/slots/slot-outlet/slot-outlet.component.spec.ts
Proof: run contract | check-terminal-surface-slot-outlet-contract: rows 100,129 reserved for this spec, contract green

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (12) | surface `.ts` C1 · `.html` C1 · `.scss` C1 · `theme.ts` C2 · `README.md` C9 · spec C1; outlet `.ts` C12 · `.html` C12 · `.scss` C12 · `theme.ts` C13 · `README.md` C20 · spec C12 | - |
| theme slots (20) | surface 19 C2; outlet 1 C13; C2 · C13 · table-driven over all 20 slots by the two component specs and the contract gate | - |
| inputs and outputs (7) | surface `interactions` C3 · `activeId` C3 · `title` C3 · `disabled` C3 · `select` C7 · `answer` C7 · `cancel` C7 | - |
| outlet inputs (3) | `name` C18 · `theme` C18 · `scope` C18 | - |
| `IDecafComponent` members (12) | surface `className` C6 · `uid` C6 · `locale` C6 · `refreshing` C6 · `enableDarkMode` C6 · `elementClass` C6; outlet `className` C16 · `uid` C16 · `locale` C16 · `refreshing` C16 · `enableDarkMode` C16 · `elementClass` C16 | - |
| data attributes (4) | surface `data-terminal-surface` C5 · `data-terminal-surface-item` C5 · `data-terminal-surface-detail` C5; outlet `data-slot-outlet` C17 | - |
| gestures (12) | surface rail select C7 · question answer C7 · approval decision C7 · cancel C7 · disabled guard C7 · active resolution C7 · label fallbacks C7; outlet fallback hidden/shown C18 · entry mounted C18 · data forwarding C18 · scope/theme override C18 · resize on registry mutation C18 · re-subscribe on name change C18 · teardown C18 | - |
| stories (9) | surface `Question` C8 · `MultiAndSecret` C8 · `Approval` C8 · `QueueSelection` C8 · `Empty` C8 · `Default` C8 · `DarkMode` C8; outlet `Default` C19 · `ProjectedFallback` C19 · `DarkMode` C19 | - |
| story specs (2) | `terminal.stories.spec.ts` C8 · `slot-outlet.stories.spec.ts` C19 | - |
| entry importers (2) | `src/terminal/index.ts` surface export C9 · `src/slots/public-api.ts` outlet export C12 | - |
| gates (8) | unit-lib C22 · lint C22 · spec typecheck C22 · lib typecheck C22 · contract default C21 · contract `--contract` C21 · roadmap C21 · storybook build C22 | - |

- Claims naming a theme slot, a data attribute, an input, an output or an importer line (C2, C5, C13, C17, C9, C12) each have a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: C7 - a non-array `interactions` payload renders the empty state without throwing (DECAF-895 regression kept)
- failure modes: n/a - both components are presentation-only; the host performs the API calls and no request exists
- idempotency: C7 - one `select`/`answer`/`cancel` emission per gesture; C18 - a registry mutation re-renders without duplicating mounted entries
- authorization: n/a - no route, guard or credential is added
- concurrency: n/a - both components read signals and the synchronous registry ledger; no async work exists
- data lifecycle: C18 - destroying the fixture unsubscribes and clears the container; the outlet re-subscribes when `name` changes
- dependency failure: n/a - the only injected service is `NgxMediaService` for the palette; no external call exists
- state transitions: C7 - `active` follows the requested `activeId`, the pending filter and `null`; C18 - the fallback visibility follows `hasEntries`; C16 - the dark class follows the media signal and `enableDarkMode`
- observability: existing - the a11y assertions of the surface spec (roles, translated aria labels, `aria-current`, `role="status"`) and the `data-*` attributes added by this change

## Handoff

- **Base commit:** `abba34bc` (branch `newForAngularMigrations`; the working tree also carries the orchestrator's rows 100/129 assignment edits in `roadmap.md` and `evidence/inventory.tsv`, preserved unchanged by this planner)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-17 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped terminal run green (1 file, 4 tests: `terminal-surface.component.spec.ts`); spec typecheck exit 0; lib typecheck exit 0; roadmap gate green (`check-roadmap: 173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded`); lint green; the new contract gate is green in default mode and red in `--contract` mode before implementation by design
- **Relaxed:** none - no neighbouring gate pins rows 100/129 or an importer path
- **Abandoned:** nothing
- **Walked:** not walked by the planner - the implementer may note a Storybook dev-server check of `Libraries/Terminal/Surface` and `Libraries/Slots/Outlet` in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
