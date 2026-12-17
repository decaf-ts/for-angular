# Entry component contract port — terminal surface and slot outlet

**Approved**: 2026-12-17 - user: "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows **129** (`TerminalSurfaceComponent`, `ngx-decaf-terminal-surface`) and
**100** (`SlotOutletComponent`, `ngx-decaf-slot-outlet`) of the shared
`entry-component-contract-port` inventory. Rows 127/128 delivered `terminal-approval` and
`terminal-question` as the reference shape in the same entry; row 129 is the last `terminal` row
and row 100 is the `slots` row. Their inventory gaps read: row 129 "no theme.ts; no README; no
@Dynamic; no IDecafComponent/base"; row 100 "no html; no scss; no spec; no @Dynamic; no
IDecafComponent/base".

- `TerminalSurfaceComponent` at
  `src/terminal/components/terminal-surface/terminal-surface.component.ts` (165 lines; selector 39,
  `templateUrl` 40, `styleUrls` 41, `imports` 42): inputs `interactions` 47, `activeId` 50, `title`
  53, `disabled` 56; outputs `select` 60, `answer` 63, `cancel` 67; computeds `pending` 70,
  `pendingCount` 76, `active` 83, `activeQuestions` 94, `activeApproval` 102; methods `label` 115,
  `onSelect` 130, `onQuestionSubmit` 139, `onApprovalDecide` 150, `onCancel` 160. Its `.html` (95
  lines) renders a header, a pending rail with the empty state, a detail region that delegates to
  the two delivered children (`ngx-decaf-terminal-question`, `ngx-decaf-terminal-approval`) and a
  select prompt. Its `.scss` (185 lines) is 19 BEM rules over `--dsw-*`/`--ds-*` custom properties,
  a 720px media block and a reduced-motion block. The folder has no `theme.ts`, no `README.md`; the
  class carries no `@Dynamic()` and does not implement `IDecafComponent`, so it neither registers
  in the dynamic registry nor follows the media service's dark palette.
- Its spec `terminal-surface.component.spec.ts` (98 lines) holds four regression tests for
  DECAF-895 (undefined interactions). It selects `.terminal-surface__*` hooks only.
- Its story `src/stories/terminal/terminal.stories.ts` (135 lines, title `Libraries/Terminal/Surface`,
  exports `Question`, `MultiAndSecret`, `Approval`, `QueueSelection`, `Empty`, `DarkMode`) already
  exists, but wires no output spy, its `Dark mode` story hand-rolls the dark decorator instead of
  `enterDarkMode()`, and it has no story spec.
- `SlotOutletComponent` at `src/slots/slot-outlet.component.ts` (145 lines) is a flat single-file
  component: inline `template` 49-53 (`div.dcf-slot-outlet` wrapping `<ng-content>`), inline
  `styles` 54-63 (`:host { display: contents }` plus the `[hidden]` guard), `@Input` `name` 70
  (required), `theme` 76, `scope` 82; injects 84-88; `hasEntries` 95; `ngOnChanges` 97,
  `ngOnDestroy` 105, `render` 111, `mount` 122, `inputNamesOf` 140. It already declares
  `ChangeDetectionStrategy.OnPush` (48). `src/slots/theme.ts` exists but holds the framework-neutral
  theme-isolation helpers (`slotThemeAttributes`, `SLOT_SCOPE_ATTRIBUTE`, ...), not component class
  slots; `src/slots/README.md` (50 lines) is the entry README. The outlet has no component
  `theme.ts`, no external `.html`/`.scss`, no component README, no spec and no story spec; its story
  `src/stories/slots/slot-outlet.stories.ts` (112 lines, title `Libraries/Slots/Outlet`, exports
  `Default`, `ProjectedFallback`, `DarkMode`) hand-rolls the dark decorator and has no story spec.
- The outlet is a pure composition outlet by design: it renders no chrome of its own — the host is
  `display: contents`, the only authored element is the fallback wrapper shown when the slot has no
  active entry, and the rest of the DOM is the components the `SlotRegistry` ledger supplies. There
  is no visual surface to re-theme beyond that fallback wrapper, so this spec plans the smallest
  honest contract (one root class slot, no invented markup) instead of a component skin.

When this ships, both components live in their folders with the six contract artifacts (theme.ts,
README, html, scss, spec, story coverage), their looks come from `theme.ts` slots made of Tailwind
palette utilities with `dark:` counterparts, they register through `@Dynamic()` and react to the
media service's dark palette, the surface keeps its current behavior byte for byte, the outlet
gains the contract without changing what it renders, and both stories become the canonical set
with the closing `Dark mode` through `enterDarkMode()` plus a story spec.

## Shape

This reuses the contract pattern already delivered in this repository — external template and
styles, `theme.ts` class slots keeping the legacy hook classes inside the strings,
`IDecafComponent`, `@Dynamic()`, the `NgxMediaService` dark effect inside `untracked`, README and
the canonical story with the closing `Dark mode` — as implemented by
`src/terminal/components/terminal-approval/` (rows 127/128) and `src/files/components/at-file-dock/`
(`theme.ts:23-47`, component `:36-93`, spec `:26-34`, `:115-159`, story `:16-78`). The rules that
change an outcome stay in the component classes: the surface's pending filter, active resolution,
label fallback and answer/cancel emissions, and the outlet's subscribe/render/mount pipeline.

1. `TerminalSurfaceComponent` (exists) — keeps selector, inputs, outputs, computeds and methods;
   gains `@Dynamic()`, `IDecafComponent`, `theme`, host/media injects and `elementClass`.
2. `terminal-surface/theme.ts` (new) — 19 scalar slots, each keeping its current
   `terminal-surface*` hook class plus palette utilities.
3. `terminal-surface/terminal-surface.component.html` (exists) — binds `elementClass()` and
   `theme.*`, adds three `data-terminal-surface*` attributes, keeps every aria attribute, the
   translated keys, the `@for` list and the empty state.
4. `terminal-surface/terminal-surface.component.scss` (exists) — reduces to the current `:host`
   block.
5. `terminal-surface/terminal-surface.component.spec.ts` (exists) — keeps its four DECAF-895
   tests and adds theme-slot, contract-surface, dark-palette and behavior proofs.
6. `src/stories/terminal/terminal.stories.ts` (exists) — canonical rewrite of the meta through
   `getStoryMeta` keeps title and exports, adds `fn()` spies and the `Default` play, and moves
   `Dark mode` onto `enterDarkMode()`; `terminal.stories.spec.ts` (new) asserts the story contract.
7. `SlotOutletComponent` (exists) — moves from the flat `src/slots/slot-outlet.component.ts` into
   `src/slots/slot-outlet/slot-outlet.component.ts`; gains signal inputs, the same registry
   subscription/render/mount pipeline, `@Dynamic()`, `IDecafComponent` and the dark effect;
   `slot-outlet/theme.ts` (new, 1 slot), `slot-outlet.component.html` (new, extracted from the
   inline template), `slot-outlet.component.scss` (new, extracted), README (new) and spec (new).
8. `src/slots/public-api.ts` (exists) — the single export line points at the new folder path; the
   exported class name, selector and entry point do not change.
9. `src/stories/slots/slot-outlet.stories.ts` (exists) — canonical rewrite keeps title and
   exports and moves `Dark mode` onto `enterDarkMode()`; `slot-outlet.stories.spec.ts` (new).
10. out: the same selectors, inputs, outputs, computeds, methods and rendered semantics on both
    components; no visual redesign, no new user-facing string.

```mermaid
flowchart LR
    A["TerminalSurfaceComponent (exists)"] --> B["terminal-surface/theme.ts (new)"]
    B --> C["terminal-surface.component.html (exists)"]
    C --> D["terminal-surface.component.scss (exists)"]
    A --> E["terminal-surface.component.spec.ts (exists, extended)"]
    A --> F["src/stories/terminal/terminal.stories.ts (exists, canonical)"]
    F --> G["terminal.stories.spec.ts (new)"]
    H["SlotOutletComponent (moved to src/slots/slot-outlet/)"] --> I["slot-outlet/theme.ts (new)"]
    I --> J["slot-outlet.component.html (new, extracted)"]
    J --> K["slot-outlet.component.scss (new, extracted)"]
    H --> L["slot-outlet.component.spec.ts (new)"]
    H --> M["src/stories/slots/slot-outlet.stories.ts (exists, canonical)"]
    M --> N["slot-outlet.stories.spec.ts (new)"]
    O["src/slots/public-api.ts (exists)"] --> H
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none — both components are presentation-only over caller-supplied data (`TerminalInteractionSnapshot[]`, the `SlotRegistry` ledger); no term changes meaning |
| stored data | nothing to migrate — no persisted shape, no route and no service is touched |
| readers | `TerminalSurfaceComponent` keeps consuming the two child components through the same selectors and bindings; `src/slots/public-api.ts` keeps exporting `SlotOutletComponent` (only the source path behind the same export line changes) |

Data: none - the surface renders caller-supplied `TerminalInteractionSnapshot[]` and the outlet
renders the registry's `SlotEntrySnapshot` ledger; neither stores anything.

## Surface

None - nothing consumed outside. The selectors `ngx-decaf-terminal-surface` and
`ngx-decaf-slot-outlet`, the exported class names, every input, output, computed and method keep
their names, types and defaults; the outlet's template binding names (`name`, `theme`, `scope`)
stay the same when its inputs move from decorators to signals. The additive `data-terminal-surface*`
and `data-slot-outlet` attributes and the legacy hook classes riding inside the theme slots are the
only selector surface that grows. The outlet's source file moves into its own folder behind the
unchanged `@decaf-ts/for-angular/slots` export.

## Landing

None - no persisted schema, no new dependency, no package-naming change and no consumed signature
change: the `theme.ts` pattern, `@Dynamic()`, `IDecafComponent`, the secondary entry and the palette
convention already exist in the repository.

## Criteria

### S1: TerminalSurfaceComponent (P1)

The surface reaches the contract layout, styling source and registration contract without changing
its behavior, and its spec and story prove it.

**Acceptance Criteria**

1. The system SHALL keep `TerminalSurfaceComponent` in
   `src/terminal/components/terminal-surface/` and SHALL add `theme.ts` and `README.md` beside the
   existing component, template and stylesheet; the component SHALL render through `templateUrl`
   and `styleUrl` (singular), SHALL carry no inline `template:` or `styles:` property and no `host`
   metadata, and the `.scss` SHALL hold only the current `:host` block (`display: block;
   min-width: 0`) with no component class rule, media query, keyframes block or colour declaration.
2. The `theme.ts` module SHALL expose `ITerminalSurfaceTheme` and `terminalSurfaceTheme`
   (`as const satisfies`) with exactly the 19 scalar slots `root`, `header`, `heading`, `title`,
   `count`, `countValue`, `body`, `rail`, `list`, `listItem`, `item`, `itemActive`, `itemKind`,
   `itemLabel`, `empty`, `emptyTitle`, `emptyHint`, `detail` and `selectPrompt`; every slot SHALL
   keep the hook class the component renders today (`terminal-surface`,
   `terminal-surface__header`, `terminal-surface__item--active`, ...), `countValue`, `itemActive`,
   `itemKind` and `itemLabel` SHALL repeat the base classes they build on, the component SHALL
   expose `protected readonly theme: ITerminalSurfaceTheme = terminalSurfaceTheme`, and the
   component spec SHALL walk every slot through the rendered DOM reading each class string from the
   theme constant.
3. The component SHALL keep its public contract: selector `ngx-decaf-terminal-surface`; the inputs
   `interactions` (`TerminalInteractionSnapshot[]`, default `[]`), `activeId` (`string | null`,
   default `null`), `title` (default `''`) and `disabled` (default `false`); the outputs `select`
   (`string`), `answer` (`TerminalAnswerSubmission`) and `cancel` (`TerminalCancelRequest`); the
   computeds `pending`, `pendingCount`, `active`, `activeQuestions` and `activeApproval`; the
   methods `label(interaction)`, `onSelect(id)`, `onQuestionSubmit(result)`, `onApprovalDecide(decision)`
   and `onCancel()`; the class and member JSDoc SHALL stay current.
4. The surface `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values, zero
   `rgba(`/`hsl(`/`color-mix(` colour literals, zero `--dsw-*`, `--ds-*`, `--dcf-alias-*` or
   `--gx-*` token references and zero relative `src/lib` imports; every colour SHALL be a Tailwind
   palette utility with its `dark:` counterpart in the same class string: text
   `text-gray-900 dark:text-white`, muted `text-gray-500 dark:text-gray-400`, secondary
   `text-gray-700 dark:text-gray-300`, border `border-gray-200 dark:border-gray-700`, dashed border
   `border-gray-300 dark:border-gray-700`, surface `bg-white dark:bg-white/[0.03]`, hover
   `hover:bg-gray-100 dark:hover:bg-white/[0.05]`, selected `border-primary-500 bg-primary-50
   dark:border-primary-400 dark:bg-primary-500/10`, and the focus outline
   `focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2
   focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400`; the measured geometry
   SHALL become exact utilities (`gap-3.5`, `gap-3`, `gap-2.5`, `gap-1`, `gap-0.5`,
   `grid-cols-[minmax(200px,260px)_minmax(0,1fr)]`, `rounded-md`, `rounded-sm`, `px-2.5 py-2`,
   `px-[18px] py-6`, `px-2 py-2.5`, `text-base`, `text-[13px]`, `text-[12px]`, `text-[11px]`,
   `leading-[19px]`, `tracking-[0.04em]`, the 720px block as `max-[720px]:grid-cols-1
   max-[720px]:max-h-60 max-[720px]:overflow-y-auto`, and motion as `transition-colors
   motion-reduce:transition-none`).
5. The template SHALL bind `[class]="elementClass()"` on the root section and the matching
   `theme.*` slot on every other element, with the rail item button binding ONE `[class]`
   expression that selects `theme.itemActive` when `active()?.id === interaction.id` and
   `theme.item` otherwise, and keep `[attr.aria-current]`, the translated aria labels,
   `agent.terminal.surface.*` keys, the `role="status"` count, the `@if` empty state, the
   `@for` pending list and the question/approval delegation; the template SHALL add exactly the
   three attributes `data-terminal-surface` on the root, `data-terminal-surface-item` on every rail
   button and `data-terminal-surface-detail` on the detail region; no project-authored static id is
   added.
6. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-terminal-surface-<generated value>`, a `locale` model, a `refreshing` model,
   an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root
   slot with caller classes; the component SHALL carry `@Dynamic()`; it SHALL toggle
   `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
   `untracked`; and it SHALL NOT declare `ChangeDetectionStrategy` (POLICY section "Change
   detection strategy", 2026-12-16).
7. IF the surface is rendered THEN the spec SHALL keep the four DECAF-895 regression tests and
   SHALL prove through the DOM that a non-array `interactions` renders the empty state without
   throwing, settled rows are filtered out of `pending`, `active()` resolves the requested pending
   `activeId` else the first pending row else `null`, the rail labels fall back from the tool name
   to the interaction id for approvals and from header to question to id for questions, clicking a
   rail item emits `select` with its id, the active question submits `{ id, answer }` through
   `answer`, the active approval decision emits `{ id, answer }` through `answer`, `onCancel` emits
   `{ id }` through `cancel`, and `disabled: true` blocks the question answer, the approval
   decision and the cancel; the spec SHALL also prove every theme slot, the `IDecafComponent`
   surface (`isSignal`/setInput plus DOM) and the dark-palette on/off reaction.
8. The system SHALL rewrite `src/stories/terminal/terminal.stories.ts` to the canonical shape:
   title `Libraries/Terminal/Surface` and the exports `Question`, `MultiAndSecret`, `Approval`,
   `QueueSelection`, `Empty` and the closing `DarkMode` keep their names and args, the meta is
   built through `getStoryMeta`, `select`, `answer` and `cancel` are wired with `fn()`, `Default`
   is added with a `play` that selects a rail item and emits through the spies, and `DarkMode`
   uses `decorators: [enterDarkMode()]` plus `darkModeTemplate` instead of the hand-rolled
   decorator; `src/stories/terminal/terminal.stories.spec.ts` SHALL assert the meta title, the
   component class, every story and the meta/per-story args.
9. The surface folder SHALL carry `README.md` documenting what it is, the Consumer API, the
   behavior contracts, the DOM and selector contract (`data-terminal-surface*` attributes and the
   hook classes riding inside the theme slots), gotchas and the scoped spec command;
   `src/terminal/index.ts` SHALL keep its existing export line unchanged; and the scoped run of
   the surface spec and its story spec SHALL pass.

### S2: SlotOutletComponent (P1)

The outlet reaches the contract layout and registration contract with the smallest honest theme
(one slot, no invented markup), keeps rendering exactly what it renders today, and gets its own
spec and story spec.

**Acceptance Criteria**

10. The system SHALL move `SlotOutletComponent` from the flat
    `src/slots/slot-outlet.component.ts` to `src/slots/slot-outlet/slot-outlet.component.ts` and
    SHALL add `theme.ts`, `README.md`, an external `.html`, an external `.scss` and
    `slot-outlet.component.spec.ts` beside it; the component SHALL render through `templateUrl` and
    `styleUrl` (singular), SHALL carry no inline `template:` or `styles:` property and no `host`
    metadata; `src/slots/public-api.ts` SHALL export the class from the new folder path under the
    same export name; and the old flat file SHALL no longer exist.
11. The `theme.ts` module SHALL expose `ISlotOutletTheme` and `slotOutletTheme` (`as const
    satisfies`) with exactly one slot `root` holding the existing `dcf-slot-outlet` hook class and
    no palette utility (the host is `display: contents` and the outlet paints nothing); the
    component SHALL expose the class map as `protected readonly classes: ISlotOutletTheme =
    slotOutletTheme` (the `theme` member name is already the public theme-token input) and an
    `elementClass` computed joining `classes.root` with caller classes; no other slot and no new
    markup SHALL be invented.
12. The component SHALL keep its public contract: selector `ngx-decaf-slot-outlet`; the inputs
    `name` (required slot key), `theme` (theme token) and `scope` (scope override) with the same
    binding names and defaults; the lifecycle observer that subscribes to the registry ledger and
    re-renders on changes, the teardown that unsubscribes and clears the container, the render that
    reads `registry.entriesOfSlot(name)`, and the mount that stamps `data-decaf-slot-scope`/
    `data-decaf-slot-theme` through `slotThemeAttributes`, forwards each `entry.data` key only when
    the component declares it as an input, and runs change detection per mounted entry; the class
    and member JSDoc SHALL stay current.
13. The component SHALL migrate its three inputs to signal inputs (`input.required<string>()`,
    `input<string>()` twice) and replace `ngOnChanges` with an `effect` that re-subscribes when
    `name()` changes and renders, per the repository's signals-API rule; `ngOnDestroy` SHALL keep
    the unsubscribe and `viewContainerRef.clear()` teardown; the existing
    `ChangeDetectionStrategy.OnPush` SHALL stay (POLICY 2026-12-16).
14. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
    defaulting to `dcf-slot-outlet-<generated value>`, a `locale` model, a `refreshing` model, an
    `enableDarkMode` input defaulting to `true` and the `elementClass` computed of AC 11; it SHALL
    carry `@Dynamic()` above `@Component`; and it SHALL toggle
    `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
    `untracked` (the class lands on the invisible host; the skill mandates the wiring on every
    `IDecafComponent`).
15. The template SHALL hold exactly the current markup — one `<div>` carrying `[class]="
    elementClass()"`, `[hidden]="hasEntries"` and `data-slot-outlet`, wrapping `<ng-content>` —
    and the `.scss` SHALL hold exactly the current `:host { display: contents; }` block plus the
    `.dcf-slot-outlet[hidden] { display: none; }` guard, with no palette colour and no component
    skin; no wrapper element, inner markup or text SHALL be added.
16. IF the outlet is rendered THEN the spec SHALL prove through the DOM that projected content
    renders and is visible when the slot has no active entry, that a registered entry is mounted in
    the container and hides the fallback, that the mounted entry receives each `data` key only when
    it declares a matching input, that `data-decaf-slot-scope`/`data-decaf-slot-theme` come from the
    entry and are overridden by the `scope`/`theme` inputs, that a registry mutation re-renders the
    outlet, that changing `name` re-subscribes to the new slot, that destroying the fixture
    unsubscribes and clears the container, that `className` joins the root slot through
    `elementClass()`, that the `IDecafComponent` surface holds (`isSignal` plus DOM), and that the
    dark-palette class follows `isDarkModeSignal()`/`enableDarkMode`.
17. The system SHALL keep `src/stories/slots/slot-outlet.stories.ts` at title `Libraries/Slots/Outlet`
    with the exports `Default`, `ProjectedFallback` and the closing `DarkMode` built through
    `getStoryMeta`, and SHALL move `DarkMode` onto `decorators: [enterDarkMode()]` plus
    `darkModeTemplate` instead of the hand-rolled decorator; `src/stories/slots/slot-outlet.stories.spec.ts`
    SHALL assert the meta title, the component class, every story and the meta/per-story args.
18. The outlet folder SHALL carry `README.md` documenting what it is (a pure outlet: no chrome,
    one fallback wrapper, entries come from the registry), the Consumer API, the behavior
    contracts, the DOM and selector contract (`dcf-slot-outlet`, `data-slot-outlet`, the stamped
    isolation attributes), gotchas (the `classes` property versus the `theme` input, the
    `display: contents` host) and the scoped spec command; the `slots` entry README SHALL keep its
    surface table accurate; `evidence/index.md` SHALL record every gate command with its real
    output; `roadmap.md` and `evidence/inventory.tsv` SHALL NOT be edited (rows 100 and 129 stay
    `in spec entry-component-contract-port-terminal-surface-slot-outlet` for the orchestrator to
    fold); and the scoped run of the outlet spec and its story spec, `rtk proxy npm run lint`, both
    `tsc --noEmit` gates, the contract gate in both modes, the parent roadmap gate and
    `npm run storybook:build` SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `terminal-approval/**` and `terminal-question/**` | Delivered by rows 127/128; the surface consumes them and their behavior must stay byte-identical |
| Every other entry and lane (charts, primitives, agent) | Other lanes own their entries; do not touch them |
| Changing `src/terminal/types.ts`, `src/terminal/index.ts` exports, `src/terminal/public-api.ts` or `ng-package.json` | The port preserves the type contracts and the entry paths |
| Changing the `slots` contracts (`contract.ts`, `registry.ts`, `tokens.ts`, the theme-isolation helpers in `src/slots/theme.ts`), `src/slots/public-api.ts` export names or `ng-package.json` | The outlet move keeps the exported surface identical; the registry is out of this row |
| Renaming the selectors, class names, inputs, outputs, computeds or methods (including `label`, `onSelect`, `mount`, `inputNamesOf`) | They are the proven public contract; the style guide's `handle*` prefix applies to new code, not to shipped names |
| Adding `agent.terminal.surface.*` keys to `src/lib/i18n/data/en.json`/`pt.json` | The `AgentTranslateFallbackPipe` English fallbacks are the current contract and no copy is invented |
| Adding `ChangeDetectionStrategy` to the surface or removing it from the outlet | POLICY 2026-12-16 keeps an existing one and adds none |
| Rewriting the surface pending/answer pipeline or the outlet mount semantics | Structure preservation: the port aligns styling, registration and lifecycle API, not the behavior |
| Editing `roadmap.md` or `evidence/inventory.tsv` | Rows 100/129 are already assigned; the orchestrator folds status at close |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots; a Storybook visit is prose in `REPORT.md` |
| Running the full suite, `npm run build:lib`, `build:prod` or Playwright | Owner test economy: the scoped runs, lint, both typechecks and `storybook:build` settle this delivery |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two components in this spec | Rows 129 and 100 only | The dispatch assigns both rows to this spec as two sequential slices | y |
| Slices | One slice per component, committed separately | Each component is independently verifiable and their files are disjoint | y |
| Folder layout | Surface stays in place; the outlet moves from the flat `src/slots/slot-outlet.component.ts` into `src/slots/slot-outlet/` | The program rule moves a flat component into its own folder so the six contract artifacts live together; precedent `src/primitives/primitive-badge/` | n |
| Outlet theme shape | One `root` slot (`dcf-slot-outlet`), no palette utility, no invented markup | The dispatch's "smallest honest contract": the host is `display: contents` and the only authored element is the fallback wrapper; a skin would be invented | y |
| Outlet theme property name | `classes`, because `theme` is already the public theme-token input | Renaming the input would break the shipped API; the skill's `theme` property name cannot coexist with it | n |
| Outlet inputs | Migrate to signal inputs and an `effect`, keeping binding names | Component skill: signals API only, no `@Input`/`ngOnChanges`; Edit mode applies the contract to the touched area | n |
| Outlet dark wiring | Full `enableDarkMode` + media effect even on an invisible host | Component skill mandates the `NgxMediaService` reaction on every `IDecafComponent` | y |
| Legacy hook classes | Kept inside every theme slot string (`terminal-surface*`) | Styling skill: a project-authored class may exist only as a stable selector kept for an already-shipped component; new code never adds one | y |
| Theme shape | Surface 19 scalar slots; outlet 1 slot; no record and no union-keyed map | Derived rule by rule from the current stylesheets and template | n |
| `itemActive` binding | One `[class]` expression choosing between `theme.itemActive` and `theme.item` | Skill: never two full-string `[class]` bindings on one element | y |
| Additive data attributes | Surface 3 (`data-terminal-surface*`), outlet 1 (`data-slot-outlet`) | New tests query roles, testids or data attributes, never BEM classes; the hooks stay only for existing selectors | n |
| Story shape | Surface keeps its title/exports and gains `Default` with a play; outlet keeps its title/exports; both close with `Dark mode` via `enterDarkMode()` and gain a story spec | Storybook skill: canonical set, every output `fn()`, closing dark entry that enters in dark, story spec with the three-test shape | y |
| Palette mapping | Surface tokens map to the styling skill's gray/primary pairs exactly as AC 4 lists | Settled from the styling skill's token table and the delivered `terminal-approval` theme | y |
| `@decaf-ts/for-angular` counterpart | None with source | The roadmap records `saaskit: none` for both rows | y |
| No neighbour gate relaxation | No neighbouring spec's gate pins rows 100/129 or an importer path | The program gate audits rows; the archived gates name other rows and folders | n |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual design source binds this change; the current components are the evidence, and the
contract in `decaf-angular-component` plus the rows 127/128 delivery define the target.

## Sources

- Owner decision, 2026-12-17 (verbatim, as relayed with this planning task): "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes"; every delivery report lists the delivered components with their story links.
- Lane dispatch (ai-memory page `prompts/wave5-lane4-terminal-slots-planner.md`, page id 01a2828b-e925-7180-8822-2688ea9efde0): lane 4 of four, `terminal` and `slots` entries only, rows 129 and 100, two slices.
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no screenshots; `OnPush` not required and never removed; the graph editor is excluded; evidence is the contract gate plus deterministic specs and the recorded gate commands.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 100/129, `evidence/inventory.tsv` rows 100/129, `check-roadmap.mjs`); the delivered template `workdocs/ai/specs/.history/entry-component-contract-port-terminal-approval-question/`.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract and `theme` member name, signals API only, secondary-entry rules, README), `decaf-angular-styling` (OOCSS utility-first vocabulary, palette, dark counterparts, legacy hook rule, text-field focus pattern), `decaf-angular-storybook` (canonical story set, `getStoryMeta`, `enterDarkMode`, output spies), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state: `src/terminal/components/terminal-surface/terminal-surface.component.ts` (165 lines; selector 39, `styleUrls` 41, inputs 47/50/53/56, outputs 60/63/67, computeds 70/76/83/94/102, methods 115/130/139/150/160), `.html` (95 lines), `.scss` (185 lines; 19 BEM rules, `--dsw-*`/`--ds-*`, 720px media, reduced motion), spec (98 lines, four DECAF-895 tests), no theme/README; `src/slots/slot-outlet.component.ts` (145 lines; inline template 49-53, inline styles 54-63, `@Input` 70/76/82, injects 84-88, `ngOnChanges` 97, `ngOnDestroy` 105, `render` 111, `mount` 122, `inputNamesOf` 140, `OnPush` 48), no component theme/README/spec/html/scss.
- Stories: `src/stories/terminal/terminal.stories.ts:74-134` (title, six exports, hand-rolled dark 116-133, no spies); `src/stories/slots/slot-outlet.stories.ts:62-111` (title, three exports, hand-rolled dark 95-110, no story spec).
- Consumers: `src/slots/public-api.ts:30` (export line); `src/terminal/index.ts` (surface export line); `src/slots/registry.ts:241` (`entriesOfSlot`), `:366` (`subscribe`); `src/slots/theme.ts:101` (`slotThemeAttributes`).
- Contract analog and helpers: `src/files/components/at-file-dock/theme.ts:1-48` (interface, `as const satisfies`, hook classes inside slot strings, `dark:` pairs), `at-file-dock.component.ts:36-98` (`@Dynamic()` 36, `templateUrl` 39, `styleUrl` 40, `implements IDecafComponent` 44, `theme` 46, host/media injects 47-48, `className` 57, `uid` 59, `locale` 61, `refreshing` 63, `enableDarkMode` 65, `elementClass` 79, dark effect 81-87), `at-file-dock.component.spec.ts:10-34` (`mount`/`expectSlotRendered`), `:115-159` (theme walk and dark test), `at-file-dock.component.scss:1-3` (`:host` only), `src/stories/files/at-file-dock.stories.ts:24-78` (`fn()` spies, `getStoryMeta`, `Default` play, `enterDarkMode()`), `at-file-dock.stories.spec.ts:1-40` (three-test story contract); `src/terminal/components/terminal-approval/README.md` (five sections), `theme.ts` (21 slots) and `terminal-approval.component.ts:36-106` (contract wiring).
- Shared contracts and helpers: `IDecafComponent` (`src/lib/shared/interfaces.ts:194-230`), `NgxMediaService.isDarkModeSignal`/`toggleClass` (`src/lib/services/media/media.service.ts:98`, `:812`), `AngularEngineKeys.DARK_PALETTE_CLASS` (`src/lib/shared/constants.ts`), `generateRandomValue` (exported from `@decaf-ts/for-angular`), `getStoryMeta` (`src/stories/utils/story-meta.ts:38-70`), `darkModeTemplate`/`enterDarkMode` (`src/stories/utils/dark-mode.ts:22-60`, `:67-73`).
- Precedent for a flat component moving into its own folder: `src/primitives/primitive-badge/primitive-badge.component.ts` with `src/primitives/public-api.ts:11` exporting it from the folder path.
- `@decaf-ts/for-angular` reference checkout: the roadmap records `saaskit: none` for both rows; no upstream component source exists.
