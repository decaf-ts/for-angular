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

### Confirmed at HEAD

- `TerminalSurfaceComponent` — `src/stories/terminal/terminal.stories.ts`, title
  `Libraries/Terminal/Surface`; exports `Default`, `Question`, `MultiAndSecret`, `Approval`,
  `QueueSelection`, `Empty`, `DarkMode`; story spec `src/stories/terminal/terminal.stories.spec.ts`.
  Story ids: `libraries-terminal-surface--default`, `--question`, `--multi-and-secret`,
  `--approval`, `--queue-selection`, `--empty`, `--dark-mode`.
- `SlotOutletComponent` — `src/stories/slots/slot-outlet.stories.ts`, title `Libraries/Slots/Outlet`;
  exports `Default`, `ProjectedFallback`, `DarkMode`; story spec
  `src/stories/slots/slot-outlet.stories.spec.ts`. Story ids: `libraries-slots-outlet--default`,
  `--projected-fallback`, `--dark-mode`.

## Implementation — slice 1 (TerminalSurfaceComponent, rows 129)

- `theme.ts` (new): `ITerminalSurfaceTheme` + `terminalSurfaceTheme` (`as const satisfies`) with the
  19 slots; every legacy `terminal-surface*` hook class rides inside its slot string; the current
  185-line stylesheet is re-expressed rule by rule as palette utilities with `dark:` counterparts.
  Composite slots repeat their base and replace only the members their state overrides:
  `itemActive` = item contract + `border-primary-500 bg-primary-50` (and the matching
  `hover:`/`dark hover:` so the base hover never repaints the selected row), `countValue` = count row
  + secondary/semibold, `itemKind`/`itemLabel` = the item text baseline + their own typography.
- `terminal-surface.component.ts`: `@Dynamic()`, `implements IDecafComponent`, `styleUrl` (singular),
  `theme` member, host/media injects, `className`/`uid`/`locale`/`refreshing`/`enableDarkMode`,
  `elementClass`, and the media effect toggling `AngularEngineKeys.DARK_PALETTE_CLASS` inside
  `untracked`. Selector, four inputs, three outputs, five computeds and five methods unchanged; no
  `ChangeDetectionStrategy` added.
- `terminal-surface.component.html`: root binds `[class]="elementClass()"`; every other element
  binds its `theme.*` slot; the rail item uses ONE `[class]` expression choosing
  `theme.itemActive`/`theme.item`; the `[class.terminal-surface__item--active]` binding is gone;
  `data-terminal-surface`, `data-terminal-surface-item`, `data-terminal-surface-detail` added;
  aria attributes, translated keys, `role="status"`, the empty state, the `@for` list and both
  delegated children kept.
- `terminal-surface.component.scss`: reduced to the current `:host` block.
- `terminal-surface.component.spec.ts`: the four DECAF-895 tests kept byte-identical; the
  `NgxMediaService` stub added to the shared TestBed; new proofs for all 19 theme slots (two-state
  mount plus empty state), `IDecafComponent`, dark on/off, active resolution, label fallbacks,
  `select`, question `answer`, approval `answer`, `cancel` and the disabled guard.
- `README.md` (new): five sections (what it is, Consumer API, behavior, DOM/selector contract,
  gotchas, testing).
- Story + story spec rewritten to the canonical shape (`getStoryMeta`, `fn()` spies, `Default`
  play, `enterDarkMode()` + `darkModeTemplate`, three-test story contract).

## Implementation — slice 2 (SlotOutletComponent, row 100)

- `git mv src/slots/slot-outlet.component.ts src/slots/slot-outlet/slot-outlet.component.ts`; the
  flat file is gone. The component rewrite is heavy enough that git's default rename detection
  (50%) splits the move into a deletion plus the new file; at a 40% threshold the same commit shows
  the rename (`git diff --find-renames=40% HEAD^ HEAD -- src/slots`).
- `slot-outlet/theme.ts` (new): `ISlotOutletTheme` + `slotOutletTheme`, exactly one `root` slot
  holding `dcf-slot-outlet`, no palette utility; the component exposes it as
  `protected readonly classes` (`theme` is the public input).
- Component: signal inputs `name` (`input.required`), `theme`, `scope`; `ngOnChanges` replaced by an
  `effect` that re-subscribes when `name` changes (unsubscribing the previous slot), re-renders on
  `theme`/`scope` changes and calls `render()`; `ngOnDestroy` keeps the unsubscribe and
  `viewContainerRef.clear()`; `render`/`mount`/`inputNamesOf` pipeline preserved;
  `@Dynamic()`, `IDecafComponent`, dark effect inside `untracked`; `ChangeDetectionStrategy.OnPush`
  kept.
- `.html`: exactly the fallback `<div>` with `[class]="elementClass()"`, `[hidden]="hasEntries"`,
  `data-slot-outlet`, surrounding `<ng-content>`; `.scss`: exactly `:host { display: contents; }`
  and `.dcf-slot-outlet[hidden] { display: none; }`; no invented markup or skin.
- `src/slots/public-api.ts`: the export line points at the new folder path under the same name.
- Spec (new, real `SlotRegistry` through `SLOT_REGISTRY`): fallback visible, entry mounted and
  fallback hidden, per-input `data` forwarding, scope/theme stamping and input overrides, render on
  registry mutation, re-subscription on `name` change, teardown on destroy, root theme slot,
  `IDecafComponent` surface and dark on/off.
- `README.md` (new, five sections); the `src/slots/README.md` surface table stays accurate (class
  and selector unchanged), so it was not edited.
- Story + story spec rewritten to the canonical shape; `Dark mode` moved onto `enterDarkMode()`.

## Deviations from the plan

- `APPROVAL` in `terminal.stories.ts` gained `id: 'i-3'` (it defaulted to `i-1`, the question's id).
  Two pending rows sharing an id make `@for (track interaction.id)` throw NG0955, so
  `QueueSelection` could not render and the `Default` play needed a stable id. No other arg changed.
- The outlet `ProjectedFallback` story selects an unregistered slot name
  (`chat.composer.empty`) instead of installing a fresh registry through an `applicationConfig`
  decorator. Same visible behavior (projected fallback), without a value import of
  `@storybook/angular-vite` in a story the Vitest story spec imports.

## DECISION FLAGGED FOR REVIEW

- `theme.ts` composition for `itemKind`/`itemLabel` vs the AC 2 wording. Decided: they repeat the
  rail item's TEXT baseline (`font-[inherit]` + palette) and replace the typography members they
  own. Alternative: repeat the whole `item` slot string (box layout, padding, border, cursor) on the
  child spans, which would add padding inside the button and change the rendered layout — rejected
  because the delivery must not redesign the surface.
- (Planner's decision, implemented as written) the outlet exposes its class map as `classes`
  because `theme` is already the public theme-token input; the input was not renamed.

## Reference map

- Target: `src/terminal/components/terminal-surface/terminal-surface.component.ts:38-165`,
  `.html:1-95`, `.scss:1-185`; `src/slots/slot-outlet.component.ts:45-145` (before the move).
- Analog: `src/files/components/at-file-dock/theme.ts:1-48`,
  `at-file-dock.component.ts:36-98`, `at-file-dock.component.spec.ts:9-33,117-159`,
  `at-file-dock.component.scss:1-3`, `src/stories/files/at-file-dock.stories.ts:16-76`,
  `at-file-dock.stories.spec.ts:9-34`.
- Sibling delivery of the same entry: `src/terminal/components/terminal-approval/theme.ts:75-105`,
  `terminal-approval.component.ts:28-106`, `README.md`,
  `terminal-approval.component.spec.ts:53-206`; `terminal-question/theme.ts:77-108` and
  `terminal-question.component.html:1-176` (single `[class]` per element, composed controls).
- Kit primitives: none new. The surface renders plain `section`/`header`/`nav`/`ul`/`li`/`button`
  plus the two delivered children; the outlet renders one fallback `div` plus projected content and
  registry-mounted components.
- Styles and tokens inherited: Tailwind palette pairs from `decaf-angular-styling` (`text-gray-900
  dark:text-white`, `text-gray-500 dark:text-gray-400`, `text-gray-700 dark:text-gray-300`,
  `border-gray-200 dark:border-gray-700`, `bg-white dark:bg-white/[0.03]`, `hover:bg-gray-100
  dark:hover:bg-white/[0.05]`, the primary selected pair and the outline focus pattern); dark
  variant is class-based on `dcf-palette-dark`.
- Shared contracts: `IDecafComponent` `src/lib/shared/interfaces.ts:194-230`, `NgxMediaService`
  `src/lib/services/media/media.service.ts:98,812`, `AngularEngineKeys.DARK_PALETTE_CLASS`,
  `generateRandomValue`; story helpers `src/stories/utils/story-meta.ts:34-67` and
  `src/stories/utils/dark-mode.ts:26-75`.
- Rules applied: theme contract and `theme` member rule (`decaf-angular-component`), palette-only
  utilities and legacy hooks (`decaf-angular-styling`), canonical story set and story spec
  (`decaf-angular-storybook`), DOM-level slot proofs and `isSignal` (`decaf-angular-testing`).
- Gaps: none - no kit primitive missing, no new dependency.

## Frontend quality checklist

- Decoration: `verified` - no skin invented; the outlet paints nothing, the surface reuses its
  existing geometry and palette pairs only.
- States: `verified` - empty state, active/selected rail item, disabled guard and the
  question/approval delegation are covered by the specs; the outlet fallback-versus-entry state too.
- Accessibility: `verified` (structural) - translated aria labels, `aria-current` on the active
  rail item, `role="status"` live count, region/group roles of the children preserved, outline focus
  indicator on the rail item; no new static id. Contrast/pixel geometry not visually measured.
- Visual verification: `not checked` - no worktree Storybook server was up; the running one
  (port 6006) serves the main checkout, and a second server was not started (POLICY no screenshots).

## Difficulties

- The outlet's `ViewContainerRef` inserts mounted entries as SIBLINGS of the outlet host element,
  not as its children. The first spec version queried inside the host and failed; the spec now reads
  the entries from the host's parent, which is the actual (and intended) DOM contract of a
  `display: contents` outlet.
- A `single` slot rejects a second registration at the same priority, so the re-subscription proof
  shadows the old entry (priority 1) and the teardown proof uses a `list` slot; both would be
  invalid fixtures for a single slot.

## Tokens

- planner: input 164482, output 63019, cache read 7100820, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 217373, output 85642, cache read 21471845, cache write 0, cost_usd not available (session-usage.py)
