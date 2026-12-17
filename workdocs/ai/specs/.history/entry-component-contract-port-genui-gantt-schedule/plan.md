# Entry component contract port — gen-ui slice: schedule and gantt

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 102 and 103 of the shared `entry-component-contract-port`
inventory, the first two `pending` in-scope rows in roadmap order after the harness-ui block
(rows 1-13 and 76-92 are `done` or `in spec`; rows 93-101 belong to other entries and are out of
this planner's scope):

- `GenuiGanttComponent` (`ngx-decaf-genui-gantt`, added 2026-12-03 in `7413bafb`): 462-line class
  file with its template (316 lines) and stylesheet (933 lines) already external, but flat inside
  the shared `src/gen-ui/components/renderers/` folder together with `GenuiScheduleComponent` and
  `GenuiSocialPostComponent`. It has no `theme.ts`, no folder `README.md`, no `@Dynamic()`, no
  `IDecafComponent` and any story that names it; `readableOn` returns the literal `#0d0d0d` at
  line 127, and the stylesheet carries 81 hex occurrences including `#042f14`, `#0b1630`,
  `#0f172a`, `#202124`, `#555` and the alpha hexes `#8885` outside the palette.
- `GenuiScheduleComponent` (`ngx-decaf-genui-schedule`, added 2026-12-03 in `7413bafb`):
  257-line class file with a 94-line template and 344-line stylesheet, flat in the same shared
  folder. It has no `theme.ts`, no `@Dynamic()`, no `IDecafComponent` and no story naming it; the
  stylesheet carries 32 hex occurrences including `#101828`, `#111827`, `#202124`, `#208563`,
  `#bb7d11`, `#d64c65`, `#777`, `#555`, the alpha hexes `#8885` and `#0002`, and `#fff`.

Neither component is registered through the decaf dynamic registry, exposes the shared
`IDecafComponent` surface, or keeps its class hooks in a `theme.ts`; both sit in a folder that
already hosts three components, so the mandatory per-component `theme.ts` and `README.md` cannot
live beside them; and their colour literals bypass the entry's token chain even though both
stylesheets already compile the `_genui-palette.scss` dark mixin. The roadmap records the
`ngx-decaf-genui-schedule` tag in `src/gen-ui/README.md` (line 111) and no `ngx-decaf-genui-gantt`
name anywhere; the combined `genui-renderers.stories.ts` names neither class nor tag, so the audit
reads both rows as having no story.

When this ships, both components live in their own folder with the six contract artifacts, their
look stays in the entry's token-based SCSS (now palette-only, still compiled with the dark mixin),
their class hooks come from `theme.ts` slots, they carry `@Dynamic()` and the `IDecafComponent`
surface and follow the media service's dark palette, each has a README and a story set closing with
`Dark mode`, and every existing behavior, public member and data hook is proven unchanged by the
existing specs.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in the
delivered gen-ui slice `src/gen-ui/components/genui-visual/` (external template and styles,
`theme.ts` holding class-name slots, `IDecafComponent`, `@Dynamic()`, `theme` property, media-service
dark toggle inside `untracked`, README, closing `Dark mode` story). No new abstraction is
introduced. The rules that change an outcome stay where they are: the axis resolution, track
packing, summary bracket, limits and action dispatch in `schedule-data.ts` and the two component
classes, unchanged in behavior; only file locations, styling source and registration metadata move.

1. `GenuiScheduleComponent` (exists, flat) moves into `src/gen-ui/components/genui-schedule/` and
   renders through `genui-schedule.component.html` (exists, moves), which binds the slots of
   `genui-schedule/theme.ts` (new).
2. `GenuiGanttComponent` (exists, flat) moves into `src/gen-ui/components/genui-gantt/` and renders
   through `genui-gantt.component.html` (exists, moves), which binds the slots of
   `genui-gantt/theme.ts` (new).
3. Both stylesheets (exist, moves) keep the entry palette use and include, and become
   palette-only: every colour resolves through `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` →
   `--dcf-color-*`, ending in a palette token or an inherited keyword; the gantt ink helper returns
   the `--dcf-color-contrast-black` / `--dcf-color-contrast-white` tokens instead of hex.
4. Both classes gain the contract surface: `@Dynamic()`, `IDecafComponent` (`className`, `uid`,
   `locale`, `refreshing`, `enableDarkMode`, `elementClass`), the media-service dark toggle inside
   `untracked`, and the `theme` property bound on the template.
5. `src/gen-ui/index.ts` (exists, lines 51-52), `src/gen-ui/genui.module.ts` (exists, lines 8-9),
   `src/gen-ui/components/genui-node/genui-node.component.ts` (exists, lines 17-18) and
   `src/gen-ui/components/genui-palette.spec.ts` (exists, imports at lines 12-13) update one import
   each.
6. `src/stories/gen-ui/genui-schedule.stories.ts` (new) and `genui-gantt.stories.ts` (new) render
   the components directly with a `GenuiBlockState` instance and their story specs (new) pin the
   contract; `src/gen-ui/README.md` (exists) names both components additively.
7. out: every selector, input, public signal/computed/method, `data-genui-*` hook, i18n key and
   rendered behavior stays identical; the folders, the `theme.ts` slots, the `IDecafComponent`
   surface, the palette-only styles, the stories and the READMEs are the new observable surface.

```mermaid
flowchart LR
    A["GenuiScheduleComponent (exists, moves)"] --> B["genui-schedule/genui-schedule.component.html (exists, moves)"]
    B --> C["genui-schedule/theme.ts (new)"]
    A --> D["genui-schedule/genui-schedule.component.scss (exists, moves)"]
    D --> E["components/_genui-palette.scss (exists)"]
    F["GenuiGanttComponent (exists, moves)"] --> G["genui-gantt/genui-gantt.component.html (exists, moves)"]
    G --> H["genui-gantt/theme.ts (new)"]
    F --> I["genui-gantt/genui-gantt.component.scss (exists, moves)"]
    I --> E
    A --> J["schedule-data.ts (exists)"]
    F --> J
    K["src/gen-ui/index.ts (exists)"] --> A
    K --> F
    L["genui.module.ts (exists)"] --> A
    L --> F
    M["genui-node.component.ts (exists)"] --> A
    M --> F
    N["genui-palette.spec.ts (exists)"] --> A
    N --> F
    O["stories/gen-ui/genui-schedule.stories.ts (new)"] --> A
    P["stories/gen-ui/genui-gantt.stories.ts (new)"] --> F
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both selectors, the `node`/`state` inputs, every public signal/computed/method, every `data-genui-*` attribute, every `aria-*` binding and the action payloads keep their names, types and behavior; only the file locations, the styling source, the hook map and the registration metadata change |
| stored data | nothing to migrate - both components are presentation-only: they read a validated `GenuiSchedule`/`GenuiGantt` node, keep local UI signals and fire `state().fire(...)` actions |
| readers | `src/gen-ui/index.ts` and `src/gen-ui/genui.module.ts` re-export the same classes from their folder paths; `genui-node.component.ts` imports them from the folder; `genui-palette.spec.ts` imports them from the folder; the moved specs read their new stylesheet path; the two new story sets and their story specs are the new readers |

Data: none - both components render caller-supplied node data and keep only local UI state; nothing
is persisted, fetched or seeded by this slice.

## Surface

None - nothing consumed outside: no route, service, fetch or persisted shape is added. The
selectors `ngx-decaf-genui-gantt` and `ngx-decaf-genui-schedule`, the exported class names, the
`node`/`state` inputs, every public signal/computed/method and the `data-genui-*` hooks keep their
names and types. The only public-contract detail that moves is the module path of the two classes,
which the entry re-exports unchanged.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts` pattern,
`@Dynamic()`, `IDecafComponent`, the `_genui-palette.scss` mixin, both secondary entries and the
story utilities already exist in the repository.

## Slices

Three slices, each independently verifiable and committed separately. S1 and S2 are **sequential,
not parallel**: their product folders are disjoint, but they edit the same four wiring files
(`src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts`,
`src/gen-ui/components/genui-node/genui-node.component.ts`, `src/gen-ui/components/genui-palette.spec.ts`),
and moving a component without its import updates leaves the tree-wide spec typecheck red. S3 waits
for both.

1. **S1 — schedule contract.** Move `genui-schedule.component.{ts,html,scss,spec.ts}` into
   `src/gen-ui/components/genui-schedule/`, create `theme.ts` (15 class slots) and `README.md`, bind
   every slot, convert the stylesheet to palette-only, add `@Dynamic()`, `IDecafComponent` and the
   dark-palette effect, extend the 9 existing tests in place with the theme, contract-surface and
   dark-mode proofs, update the four wiring imports and the spec's stylesheet path, add the story
   set and its 3-test story spec. Verification: the scoped lib unit run.
2. **S2 — gantt contract.** The same shape for `genui-gantt.component.{ts,html,scss,spec.ts}` in
   `src/gen-ui/components/genui-gantt/` with `theme.ts` (29 class slots), the `readableOn` ink in
   palette tokens, the 11 existing tests extended in place, the four wiring imports and the story
   set. Runs after S1.
3. **S3 — entry README, evidence, roadmap and gates.** Update `src/gen-ui/README.md` once for both
   components, fill the evidence index with the real gate output, keep the shared roadmap rows
   current, and run every gate.

## Criteria

### S1: GenuiScheduleComponent (P1)

The schedule renderer reaches the contract layout, styling source and registration contract
without changing its rendering behavior.

**Acceptance Criteria**

1. The system SHALL place `GenuiScheduleComponent` in `src/gen-ui/components/genui-schedule/` with
   `genui-schedule.component.ts`, `genui-schedule.component.html`,
   `genui-schedule.component.scss`, `theme.ts`, `genui-schedule.component.spec.ts` and `README.md`;
   the four flat `src/gen-ui/components/renderers/genui-schedule.component.{ts,html,scss,spec.ts}`
   files SHALL be gone; `src/gen-ui/index.ts:51` SHALL export the class from
   `./components/genui-schedule/genui-schedule.component`; `src/gen-ui/genui.module.ts:9`,
   `src/gen-ui/components/genui-node/genui-node.component.ts:18` and
   `src/gen-ui/components/genui-palette.spec.ts:13` SHALL import it from that folder; the moved
   spec's `stylesheetText()` SHALL read `src/gen-ui/components/genui-schedule/genui-schedule.component.scss`;
   and no file SHALL import the old `renderers/` path.
2. The component SHALL render through `templateUrl` and `styleUrl` with no inline `template:` or
   `styles:` property; the `.scss` SHALL keep `@use "../genui-palette";` and
   `@include genui-palette.dark-palette;` as its first two rules, so the compiled stylesheet carries
   the 12 dark `--decaf-*` tokens under `.dcf-palette-dark`.
3. The component SHALL keep its public contract: selector `ngx-decaf-genui-schedule`; the required
   inputs `node` (`GenuiNode`) and `state` (`GenuiBlockState`); the public signals `openEvent` and
   `hoveredEvent`; the computeds `schedule`, `timeline`, `axis`, `rows`, `columns` and `isEmpty`;
   the methods `t`, `at`, `tickLabel`, `eventColor`, `eventKey`, `startPct`, `lengthPct`,
   `trackStart`, `trackWidth`, `showLabel`, `eventName`, `isOpen`, `isHovered`, `activate`, `hover`
   and `clearHover`; no `ChangeDetectionStrategy` SHALL be added (POLICY); and the 9 existing
   behavior tests SHALL stay.
4. The `theme.ts` module SHALL expose `IGenuiScheduleTheme` and `genuiScheduleTheme`
   (`as const satisfies`) with the 15 slots `root`, `title`, `empty`, `shell`, `viewport`, `board`,
   `axis`, `ruler`, `tick`, `guide`, `row`, `heading`, `track`, `event` and `tooltip`, whose values
   SHALL be the current `genui-schedule` / `genui-schedule__*` class hooks byte for byte; the
   component SHALL expose `protected readonly theme: IGenuiScheduleTheme = genuiScheduleTheme`, the
   template SHALL bind every slot, and the component spec SHALL walk every slot through the
   rendered DOM reading each class string from the theme constant, never hardcoded.
5. The `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values (every hex
   except `#fff`, `#ffffff`, `#000`, `#000000`; the current 32 occurrences at `.scss` lines 11, 26,
   32, 43, 55, 72, 82, 100, 118, 123, 140, 152, 155, 158, 161, 167, 171, 178, 200, 252, 257, 268,
   301, 319, 324, 325, 326, 341 must be resolved), zero `rgb()`/`rgba()`/`hsl()`/`hsla()` literal
   other than pure black or white alpha, and zero relative `src/lib` imports; every colour SHALL
   resolve through the entry token chain (`--dsl-g-*`, then `--dsw-alias-*`, then the `--decaf-*`
   vocabulary) ending in a `--dcf-color-*` token or an inherited keyword (`currentColor`,
   `inherit`, `transparent`).
6. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-genui-schedule-<generated value>`, a `locale` model, a `refreshing` model, an
   `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root
   slot with caller classes; the root figure SHALL bind `elementClass()`; the component SHALL carry
   `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
   `NgxMediaService.isDarkModeSignal()` inside `untracked`.
7. The component SHALL preserve every behavior and data hook: the `data-genui-schedule` figure
   with `data-view` (`week`/`timeline`), `data-genui-schedule-track` and
   `data-genui-schedule-event`; the week board with one column per row and non-overlapping event
   tracks, the timeline layout, the axis ticks and guides, `isEmpty`; grouped events showing
   label plus time and bare events showing time only; the tooltip on hover or open; the
   `aria-label` composition `label, group, start–end`; `aria-expanded` bound only when the event has
   no action; an action event calling `state().fire(action, { type: 'schedule', label, start, end, group? })`
   and clearing the open detail; an actionless event toggling its detail; the
   `maxScheduleRows`/`maxScheduleItemsPerGroup` clamps; invalid model colours suppressed; and the
   `block.schedule.*` i18n keys unchanged.
8. The system SHALL add `src/stories/gen-ui/genui-schedule.stories.ts` with meta title
   `Components/Gen UI/Schedule` and `component: GenuiScheduleComponent`, exporting `Default` (week
   board with grouped and bare rows, tones and hints, an action event wired to `fn()`),
   `Timeline`, `Empty` and the closing `Dark mode` that enters dark with the in-canvas theme
   toggle; the module JSDoc SHALL enumerate the story characteristics; the `Default` play SHALL
   click the action event and assert the `fn()` payload, and the `Timeline` play SHALL assert the
   rendered `data-view`; `src/stories/gen-ui/genui-schedule.stories.spec.ts` SHALL pin the meta,
   every export and the wired args in 3 tests.
9. The folder `README.md` SHALL document what it is, the Consumer API (inputs, public
   signals/computeds/methods), the week/timeline and track-packing behavior, the action-versus-detail
   rule, the limits, the i18n keys, the theme-slot class contract, the data hooks, the gotchas and
   the scoped spec command.

### S2: GenuiGanttComponent (P1)

The gantt renderer reaches the contract layout, styling source and registration contract without
changing its axis, progress, milestone or action behavior.

**Acceptance Criteria**

10. The system SHALL place `GenuiGanttComponent` in `src/gen-ui/components/genui-gantt/` with
    `genui-gantt.component.ts`, `genui-gantt.component.html`, `genui-gantt.component.scss`,
    `theme.ts`, `genui-gantt.component.spec.ts` and `README.md`; the four flat
    `src/gen-ui/components/renderers/genui-gantt.component.{ts,html,scss,spec.ts}` files SHALL be
    gone; `src/gen-ui/index.ts:52` SHALL export the class from
    `./components/genui-gantt/genui-gantt.component`; `src/gen-ui/genui.module.ts:8`,
    `src/gen-ui/components/genui-node/genui-node.component.ts:17` and
    `src/gen-ui/components/genui-palette.spec.ts:12` SHALL import it from that folder; the moved
    spec's `stylesheetText()` SHALL read
    `src/gen-ui/components/genui-gantt/genui-gantt.component.scss`; and no file SHALL import the
    old `renderers/` path.
11. The component SHALL render through `templateUrl` and `styleUrl` with no inline `template:` or
    `styles:` property; the `.scss` SHALL keep `@use "../genui-palette";` and
    `@include genui-palette.dark-palette;` as its first two rules.
12. The component SHALL keep its public contract: selector `ngx-decaf-genui-gantt`; the required
    inputs `node` (`GenuiNode`) and `state` (`GenuiBlockState`); the public signals `collapsed`,
    `scrolled`, `openTask` and `hoveredTask`; the computeds `gantt`, `rows`, `rootAxis`, `rootNow`,
    `sharedAxis` and `view`; the methods `t`, `formatAxisRange`, `startPct`, `endPct`, `lengthPct`,
    `timeText`, `durationText`, `fullDurationText`, `barTag`, `nearEnd`, `canFitProgressInside`,
    `eventColor`, `ink`, `ariaLabel`, `taskKey`, `isOpen`, `isHovered`, `activate`, `hover`,
    `clearHover`, `toggleGroup`, `onScroll`, `isToday`, `dayColumnStyle`, `tickStyle`, `nowStyle`,
    `taskStyle`, `summaryStyle` and `rowKey`; no `ChangeDetectionStrategy` SHALL be added (POLICY);
    and the 11 existing behavior tests SHALL stay.
13. The `theme.ts` module SHALL expose `IGenuiGanttTheme` and `genuiGanttTheme`
    (`as const satisfies`) with the 29 slots `root`, `header`, `title`, `summary`, `summaryNow`,
    `empty`, `shell`, `viewport`, `board`, `ruler`, `tick`, `dayLabel`, `group`, `groupToggle`,
    `groupCount`, `taskRow`, `taskTime`, `track`, `weekend`, `guide`, `nowLine`, `nowDot`, `bar`,
    `barBody`, `barProgress`, `milestone`, `diamond`, `summaryBracket` and `tooltip`, whose values
    SHALL be the current `genui-gantt` / `genui-gantt__*` class hooks byte for byte; the component
    SHALL expose `protected readonly theme: IGenuiGanttTheme = genuiGanttTheme`, the template SHALL
    bind every slot, and the component spec SHALL walk every slot through the rendered DOM reading
    each class string from the theme constant.
14. The `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values (the
    `readableOn` literals `#0d0d0d`/`#ffffff` at `.ts:127` and the stylesheet's 81 hex occurrences
    including `#042f14`, `#0b1630`, `#0f172a`, `#202124`, `#555` and `#8885`), zero
    `rgb()`/`rgba()`/`hsl()`/`hsla()` literal other than pure black or white alpha, and zero
    relative `src/lib` imports; every colour SHALL resolve through the entry token chain ending in
    a `--dcf-color-*` token or an inherited keyword; `readableOn` SHALL return
    `var(--dcf-color-contrast-black)` or `var(--dcf-color-contrast-white)` from the unchanged
    luminance threshold `0.179`, so `--bar-ink` stays a palette value.
15. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
    defaulting to `dcf-genui-gantt-<generated value>`, a `locale` model, a `refreshing` model, an
    `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root
    slot with caller classes; the root figure SHALL bind `elementClass()`; the component SHALL
    carry `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
    `NgxMediaService.isDarkModeSignal()` inside `untracked`.
16. The component SHALL preserve every behavior and data hook: the `data-genui-gantt` figure;
    `data-genui-schedule-track` and `data-genui-schedule-event` on the track and task controls; the
    clock/date/datetime axis detection with inclusive day columns; weekend bands, ticks, guides,
    now dot/line markers (root and per group); the collapsible groups with the summary bracket on
    collapse; the custom-axis group without a summary bracket; milestones with the label side;
    the progress rules (`✓` at 100, `data-partial-progress`, `data-progress-inside`,
    `data-long-tag`, inside/outside labels); `taskStyle` custom properties including a validated
    `--event-color` and the palette `--bar-ink`; the tooltip on hover or open; the limits and the
    `aria-label` composition; and the gantt action payload
    `{ type: 'gantt', label, start, end, group? }` with the open detail cleared.
17. The system SHALL add `src/stories/gen-ui/genui-gantt.stories.ts` with meta title
    `Components/Gen UI/Gantt` and `component: GenuiGanttComponent`, exporting `Default` (date
    roadmap with a progress group, a milestone, a now marker and a bare task, an action bar wired
    to `fn()`), `GroupedAxis` (a group with its own axis and now marker), `Empty` and the closing
    `Dark mode` that enters dark with the in-canvas theme toggle; the module JSDoc SHALL enumerate
    the story characteristics; the `Default` play SHALL toggle a group and assert the collapsed
    summary bracket, and SHALL click the action bar and assert the `fn()` payload;
    `src/stories/gen-ui/genui-gantt.stories.spec.ts` SHALL pin the meta, every export and the
    wired args in 3 tests.
18. The folder `README.md` SHALL document what it is, the Consumer API (inputs, public
    signals/computeds/methods), the axis scales, day columns, milestones, progress and tooltip
    rules, the limits, the `--dcf-color-contrast-*` ink rule, the i18n keys, the theme-slot class
    contract, the data hooks, the gotchas and the scoped spec command.

### S3: entry README, evidence, roadmap and gates (P1)

Both components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the entry README and the series guide kept current.

19. `src/gen-ui/README.md` SHALL name `GenuiScheduleComponent`
    (`components/genui-schedule/`) and `GenuiGanttComponent` (`components/genui-gantt/`) in its
    additive-renderers section additively, keeping every existing statement in that section and in
    the theming section true and not rewording another slice's text.
20. The evidence index SHALL record the scoped lib unit run, lint, the spec typecheck, the lib
    typecheck, both contract-gate modes and the parent roadmap gate with their exit status at the
    reviewed HEAD.
21. The shared roadmap rows 102 and 103 SHALL read
    `in spec entry-component-contract-port-genui-gantt-schedule` in `roadmap.md` (status and spec
    column) and in `evidence/inventory.tsv` (status column); row 101 SHALL stay `excluded` and row
    104 SHALL stay `pending`; and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-genui-gantt-schedule/check-genui-gantt-schedule-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
22. The scoped lib unit run SHALL pass the moved schedule spec (9 behavior tests plus the theme,
    contract-surface and dark-mode proofs), the moved gantt spec (11 behavior tests plus the same
    proofs), the two 3-test story specs and the palette spec (its component table keeps both
    components); the lint gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `GenuiSocialPostComponent` and every later roadmap row | Row 104 stays `pending` and takes its own spec; rows 93-101 belong to other entries |
| Any harness-ui row, including the in-flight rows 86-92 | This spec touches no `src/harness-ui/**` or `src/stories/harness-ui/**` file |
| The combined `src/stories/gen-ui/genui-renderers.stories.ts` | It exercises the block-level renderer path; the per-component stories are additive, and rewording the renderers story risks another slice's proof |
| Changing the `node`/`state` inputs, the `GenuiSchedule`/`GenuiGantt` types, `schedule-data.ts`, `limits.ts` or the i18n catalogs | They are the proven behavior contracts; the components keep importing them unchanged |
| Renaming the `genui-gantt*`/`genui-schedule*` class hooks or the `data-genui-*` attributes | They are the published selector contract used by the component specs, the ancestor social-post spec and the gen-ui README |
| Adding `ChangeDetectionStrategy.OnPush` | Program policy: an existing component that lacks it stays as-is |
| Moving `theme.ts` slots into Tailwind utilities or renaming hooks to `dcf-*` | The entry's published styling system is token-based SCSS with the dark mixin; the gen-ui precedent keeps the hook names byte for byte |
| Adding i18n keys or changing copy | Both components already resolve every visible string through `block.schedule.*`/`block.gantt.*`; no new key is invented |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, lint and the two typechecks settle this delivery |
| Screenshots of any state | Program evidence policy (2026-12-16): no PNG evidence; a visual check is prose in `REPORT.md` |
| Adding seed data or fixtures | The components persist nothing |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two rows in this spec | Rows 102 (`GenuiGanttComponent`, 462 lines) and 103 (`GenuiScheduleComponent`, 257 lines), three slices | The task names rows 102 and 103; both are the next `pending` in-scope rows and both sit below the program's 1144-line solo benchmark; they share no product file | n |
| Sequential slices | S1 (schedule) then S2 (gantt); S3 after both | Both slices edit the same four wiring files (`src/gen-ui/index.ts`, `genui.module.ts`, `genui-node.component.ts`, `genui-palette.spec.ts`); moving a class without its import updates turns the tree-wide spec typecheck red, so the slices cannot run in parallel | n |
| Folder layout | `src/gen-ui/components/genui-schedule/` and `src/gen-ui/components/genui-gantt/` | The roadmap rule moves a flat component into its own `<area>/<name>/` folder so `theme.ts` and the README live with it; `renderers/` keeps only `genui-social-post.component.*` until its own spec | n |
| Theme shape | Class-name slots (15 schedule, 29 gantt) whose values are the current hooks byte for byte; colours stay in token-based SCSS compiled with `_genui-palette.scss` | Matches the delivered `genui-visual` precedent: gen-ui styling is design-system token SCSS, not Tailwind utilities; the slots are the hooks the specs and consumers already select | n |
| Palette conversion | Chain ends resolve to `--dcf-color-*` tokens or inherited keywords; black/white alpha shadows stay; the gantt ink helper returns `--dcf-color-contrast-black`/`--dcf-color-contrast-white` | The program's palette-only rule is enforced as zero off-palette hex/literals through the token chain; the contrast tokens keep the client-side ink computation honest for model-supplied fills | n |
| Stories | New per-component story files with `Default`, the component-specific state stories, and the closing `Dark mode`; each with a 3-test story spec | The roadmap reads `no story` because `genui-renderers.stories.ts` names neither class nor tag; the entry convention is one story file per component (`genui-visual`, `genui-panel-dock`, the engines) | n |
| Kept class hooks and data attributes | Byte-for-byte, including `data-genui-schedule` on the gantt figure's track hooks | The component specs, the ancestor social-post spec and the gen-ui README select them; renaming is a public selector change nobody asked for | n |
| `uid` inputs | A public `uid` input defaulting to `dcf-genui-schedule-<generated>` / `dcf-genui-gantt-<generated>` | One value feeds the `IDecafComponent` member; the input default preserves an opt-in override, following `genui-visual` | n |
| Entry README update | One additive S3 edit naming both components and folders | `src/gen-ui/README.md` already names the `ngx-decaf-genui-schedule` tag (line 111) but neither class; the additive renderers section describes node kinds and stays true | n |
| Shared files against in-flight harness-ui rows 86-92 | No shared file: rows 86-92 touch `src/harness-ui/**`, `src/harness-ui/README.md` and `src/stories/harness-ui/**` only | Different secondary entry; the only gen-ui sibling slice (rows 7-8, `genui-visual`) is delivered and its files are untouched here | y |
| No neighbour gate relaxation | No other `check-*.mjs` pins row 102, row 103, `GenuiGanttComponent`, `GenuiScheduleComponent` or a `renderers/genui-*` path | Every series gate was scanned on 2026-12-16; only the shared `check-roadmap.mjs` reads these rows, through the status vocabulary and the roadmap/inventory equality | y |
| `saaskit/angular` counterpart | None; the reference checkout was searched on 2026-12-16 for both classes, tags and feature strings (0 matches) | The owner asked to inspect the counterpart before porting; the roadmap records `saaskit: none` for both rows | y |

**Parallel safety.** S1 and S2 are sequential because of the four shared wiring files; their product
folders and story files are disjoint. S3 touches `src/gen-ui/README.md`, the spec folder and the
two shared roadmap files. Across specs, no in-flight harness-ui row (86-92) shares a file with this
slice, and no later gen-ui row shares a file: row 104 keeps `renderers/genui-social-post.component.*`
and its own wiring lines.

**Open questions:** none blocking - the pairing, the sequential slices, the folder layout, the
theme shapes, the palette conversion and the stories are recorded above and do not stop the
deliverable.

## Differences from the source

None - no visual design source binds this change; the current components are the evidence, and the
contract in `decaf-angular-component`, the `genui-visual` precedent and the styling skill's palette
define the target.

## Sources

- Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Scope instruction, 2026-12-16 (verbatim, as relayed): only harness-ui and gen-ui entries; rows 93-101 belong to other entries; graph excluded.
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 102-103, `evidence/inventory.tsv`); the freshest sliced templates `entry-component-contract-port-recovery-card-genui-visual/` (the gen-ui precedent) and `entry-component-contract-port-harness-rail-shell/`.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract and secondary-entry rules), `decaf-angular-styling` (palette, dark, hook naming), `decaf-angular-storybook` (closing `Dark mode`, module JSDoc, plays), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state - schedule: `src/gen-ui/components/renderers/genui-schedule.component.ts` (257 lines; inputs `:109`/`:111`, signals `:114`/`:116`, computeds `:119`/`:122`/`:124`/`:135`/`:140`/`:148`, `t` `:156`, methods `:160-256`); `.html` (94 lines; `data-genui-schedule` `:2`, `data-view` `:2`, axis `:20-27`, rows `:29-88`, event `:38-68`, tooltip `:70-84`); `.scss` (344 lines; palette `:1-3`; hex offenders at 11, 26, 32, 43, 55, 72, 82, 100, 118, 123, 140, 152, 155, 158, 161, 167, 171, 178, 200, 252, 257, 268, 301, 319, 324, 325, 326, 341); spec (311 lines, 9 tests, stylesheet read `:49-51`).
- Current state - gantt: `src/gen-ui/components/renderers/genui-gantt.component.ts` (462 lines; interfaces `:23-80`, `readableOn` `:113-128` with hex `:127`, `@Component` `:142-148`, inputs `:153`/`:155`, signals `:158-164`, computeds `:167-275`, methods `:277-461`); `.html` (316 lines; `data-genui-gantt` `:2`, viewport `:28-32`, axis `:40-76`, groups `:82-181`, task template `:189-315`, tooltip `:279-311`); `.scss` (933 lines; palette `:1-3`; 81 hex occurrences, the novel ones `#042f14` `:420`, `#0b1630` `:404`, `#0f172a` `:462`, `#202124` `:832`, `#555` `:881`, `#8885` `:829`); spec (352 lines, 11 tests, stylesheet read `:54-56`).
- Consumers and wiring: `src/gen-ui/index.ts:51-52`; `src/gen-ui/genui.module.ts:8-9` and the `COMPONENTS` list `:19-20`; `src/gen-ui/components/genui-node/genui-node.component.ts:17-18` (tags rendered at `genui-node.component.html:779`/`:783`); `src/gen-ui/components/genui-palette.spec.ts` imports `:12-13`, component table `:43-44`, 11 tests.
- Stories: `src/stories/gen-ui/genui-renderers.stories.ts` (161 lines; `ScheduleWeek` `:50`, `ScheduleTimeline` `:53`, `Gantt` `:58`, closing `Dark mode` `:143`) names neither class nor tag, which is why the roadmap records `no story`; the per-component precedent is `src/stories/gen-ui/genui-visual.stories.ts` plus its 3-test story spec.
- Entry README: `src/gen-ui/README.md` (additive renderers `:31`, gantt bullets `:49`, theming `:100-115` with the `ngx-decaf-genui-schedule` example at `:111`, visual section from `:117`).
- Contract analog: `src/gen-ui/components/genui-visual/` (component `:96` `implements IDecafComponent`, `:89` `@Dynamic()`, `:103` media service, `:111-119` contract inputs, `:130` `elementClass`, `:161-164` dark effect; `theme.ts:25`/`:43`; README; `.scss:1-3` palette and token chain); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`).
- Unchanged dependencies: `src/gen-ui/schedule-data.ts`, `src/gen-ui/limits.ts` (`maxScheduleRows`, `maxScheduleItemsPerGroup`), `src/gen-ui/types.ts:1825-1950` (`GenuiSchedule*`, `GenuiGantt*`), `src/gen-ui/i18n/genui-i18n.ts` (`block.schedule.*` `:75-77`, `block.gantt.*` `:78-89` and the pt catalog), `src/gen-ui/render-context.ts:103` (`GenuiBlockState`).
- The `saaskit/angular` reference checkout at `/home/demerson/development/saaskit/angular` holds no counterpart (searched 2026-12-16 for `GenuiGantt`, `GenuiSchedule`, `genui-gantt` and `genui-schedule` across `src/` and `tests/`; 0 matches).
