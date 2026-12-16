# REPORT — entry component contract port, harness-ui slice (projects page)

**Base commit:** `d0819848cb81ed3830c4839bfafa4199b62c395f` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries the rows 78-85 spec folders and in-flight documentation edits plus the git-ignored `__pycache__`, preserved unchanged by this planning run)

## Cross-reference and owner decision

This is the fifteenth spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/` and the in-flight slices under
`entry-component-contract-port-harness-provider-manager/` (row 4),
`entry-component-contract-port-harness-memory-recovery/` (rows 5-6),
`entry-component-contract-port-recovery-card-genui-visual/` (rows 7-8),
`entry-component-contract-port-harness-decisions-plan-table/` (rows 9-10),
`entry-component-contract-port-scoped-credentials-integrations/` (rows 11-12, delivered),
`entry-component-contract-port-workspace-picker/` (row 13, delivered),
`entry-component-contract-port-harness-agent-studio/` (rows 76-77, delivered),
`entry-component-contract-port-harness-test-bench-inspector/` (rows 78-79, in review),
`entry-component-contract-port-harness-block-palette/` (row 80, implemented),
`entry-component-contract-port-harness-workflow-canvas/` (row 81, implemented),
`entry-component-contract-port-harness-board-page/` (row 82, spec written),
`entry-component-contract-port-harness-graph-canvas-mini/` (row 83) and
`entry-component-contract-port-harness-run-graph-mini-project-settings/` (rows 84-85, spec
written). This spec takes roadmap row 86, `HarnessProjectsPage`
(`ngx-decaf-harness-projects-page`), re-verified as not ported before choosing: it still sits
flat with no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or `IDecafComponent`.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap row 86 is set to
`in spec entry-component-contract-port-harness-projects-page` in `roadmap.md` (status and spec
column) and in `evidence/inventory.tsv` (the parent gate compares the two files, so both move
together). Row 85 stays the sibling spec's and row 87 stays `pending`. The roadmap/inventory pair
is shared by every slice of the series and is normally committed in a chore by whichever spec
closes first; this planner does not commit (no branch, no commit, per the delivery contract).

## Playbook: feature

Route: **spec** via `spec-lean`. One harness-ui component — the projects page — reaches the
component contract in two sequential slices; its theme contract, README, spec migration, story
re-point, evidence and the shared roadmap state ship with it. The task's classification is the
spec route (the program's rules, the sibling specs and the task's delivery list: plan, checks,
report, prompts, frontend prompt, evidence and the contract gate).

## Trace

- Entry surface: `src/harness-ui/public-api.ts:255` exports `HarnessProjectsPage` from the flat
  `./projects/harness-projects-page.component` path.
- Current state: single file `src/harness-ui/projects/harness-projects-page.component.ts` (1774
  lines); selector at 44; `OnPush` at 46; imports at 47; host metadata at 48; inline template at
  49-592; inline styles at 593-1303 (about 90 rule blocks, 5 `@media` blocks at 1182, 1190,
  1278, 1283 and 1297); class at 1305-1774 with 13 signals (1315-1327), 7 computeds
  (1329-1380), the non-nullable `form` (1486), 21 public methods and 7 private helpers. No
  `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`.
- Rendered surface: the page renders the summary strip, the sidebar project nav with search, the
  project card grid, the activity table and the inspector, plus one create/edit dialog with the
  inline workspace reassign confirmation. It reads `ProjectView`/`TaskView`/`WorkspaceView`/
  `HarnessCostRow` through `HarnessUiApi.projects/tasks/workspaces/aiCostRows` and writes through
  `createProject`, `updateProject`, `assignProjectWorkspace`, `clearProjectWorkspace`.
- Styling: `:host` at 595-602; off-palette `#ffffff` at 627 and `#fff` at 932/1125; the runtime
  `linear-gradient(hsl(...))` at 1482 bound through three `[style.background]` bindings (114,
  208, 316); 22 `color-mix` and 125 `--dcf-alias-*` references; Canvas/CanvasText/Highlight/
  GrayText/Mark/LinkText/ActiveText keywords; the 1280/1024/640 px media blocks and a
  reduced-motion block.
- Hooks: `.harness-projects__*` classes; 14 static data-testids; four dynamic testids
  (`project-nav-<id>`, `project-card-<id>`, `project-edit-<id>`, `project-activity-<id>`); six
  static ids, the picker `controlId project-workspace` and the dynamic `project-card-name-<id>`.
- Spec to migrate: `harness-projects-page.component.spec.ts` (579 lines, 19 tests;
  `.harness-projects__*` queries; `componentStyles` reads at 237 and 290; the facts helper reads
  `.harness-projects__fact`).
- Story: `src/stories/harness-ui/harness-projects-page.stories.ts` (116 lines, 8 exports, the
  `Selection` play asserting `is-active` at 40-43, `CreateDialog`/`EditDialog` plays on surviving
  testids, `Dark mode` at 99-116) and its 2-test story spec.
- Shared APIs: `src/harness-ui/api/types.ts` (`ProjectView`, `TaskView`, `WorkspaceView`,
  `CreateProjectRequest`, `UpdateProjectRequest`, `ProjectVisibility`), the injected
  `HarnessUiApi`, `harnessErrorMessage`, `HarnessCostRow` (`ai/types.ts:225`) and the ported
  picker at `projects/harness-workspace-picker/` — all unchanged.
- The contract analog is the fresh same-entry `src/harness-ui/chat/session-activities/`
  component and the smaller `src/harness-ui/projects/harness-workspace-picker/` slice.

## Data shape

One presentation component over one API projection. The page reads projects, tasks, workspaces
and cost rows; derives the summary counts, per-project open/running/blocked counts, spend and
health tone; and persists through create/update plus the workspace assign/clear endpoints. The
port changes neither the shape nor the API calls; only the storage location (folder), the
styling source (theme slots), the mark colour mechanism (palette tones instead of the runtime
gradient), six project-authored ids and the hook surface (stable testids) change.

## Throughput

- Blocking first steps: none - the flat component builds and its suite is green at the planning
  tree.
- Independent workstreams: none parallel - one implementer runs the two slices in sequence; S1
  creates `projects/harness-projects-page/` and S2 updates the shared docs, evidence and gates.
- Shared mutable state: `src/harness-ui/public-api.ts` (line 255), `src/harness-ui/README.md`
  (one additive statement), `src/app/pages/harness/projects/projects.page.ts` (import line 13)
  and `projects.page.spec.ts` (import line 15 and one active-state assertion) are shared with
  rows 78-85; every edit is additive on this spec's own lines.
- Smallest safe decomposition: one implementer for the two slices - the component and its spec,
  story and README are one coherent contract change.

## Decision

One shape is settled by the owner decision and the repository contract: move the flat component
into its own folder, move markup and styles out, express the look through a component `theme.ts`
(90 scalar slots plus two 3-entry tone records and a 5-entry mark-tone array), add
`IDecafComponent` + `@Dynamic()` + the media-service dark toggle, keep every behavior, signal,
computed, method (except the styling-only rename), API call, i18n key and attribute, add the
stable testids and `dcf-` ids, and move the spec, story and app consumers with it.

Two decisions are flagged for review:

1. `projectMarkStyle` -> `projectMarkTone`. The component contract forbids static
   `[style.background]` bindings and off-palette colours, and the current method returns a
   runtime `hsl()` gradient. The replacement keeps the name hash and returns one of five palette
   tone classes from `theme.markTones`, bound with `[ngClass]` on the mark and avatar. The visual
   is a palette tone per project instead of an arbitrary hue; the per-project identity is kept.
2. The active sidebar nav button gains `[attr.aria-current]` (the same semantic the card hit
   area already uses) and the `is-active` class becomes the `navItemActive` theme slot with a
   `dcf-` hook. The app spec and the story `Selection` play assert `aria-current` instead of the
   old class. This is an additive a11y hook that also satisfies the `dcf-` prefix rule.

No other shape was defensible without rewriting the page's composition, which the program
excludes.

## Complexity

**5/10** — a 1774-line page (about 90 style rules, 22 `color-mix`, 125 alias fallbacks) moves
into a folder and is rebuilt on 90 theme slots plus two tone records and a mark-tone array, gains
`IDecafComponent`/`@Dynamic()`/dark-mode wiring, 18 stable testids and six `dcf-` ids; its
19-test spec is migrated (three inline-CSS claims become DOM/theme assertions, the active-state
assertions move to `aria-current`) and extended with theme, contract-surface and dark-mode tests;
the public-api line, the app page and spec, the story play and the entry README are re-pointed;
the workspace-picker gate's importer pin is relaxed. No stored data, no new dependency, no new
behavior; the risk sits in the volume of style rules and in the two flagged decisions.

## Tokens

- planner: not available
- implementer: not available (harness exposes no token counts for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

- `projectMarkStyle` -> `projectMarkTone` (flagged): the runtime hue gradient becomes a stable
  palette tone from a 5-entry `theme.markTones`; if the owner wants per-project hues preserved,
  the alternative is a token-based `hsl(from var(--color-primary-500) h s l)`-style expression,
  rejected because it keeps a runtime colour outside the palette utilities.
- Active-state hook (flagged): `is-active` becomes `dcf-harness-projects__nav-item--active` in
  the theme plus `aria-current` on the button; the app spec and story play move to `aria-current`.

## Implementation (implementer)

### What was built and why

Slices delivered on branch `newForAngularMigrations`, one commit per slice:

1. **S1 - `ad2a7227` `DECAF-26 refactor(harness-ui): port projects page to the component
   contract`.** Moved `HarnessProjectsPage` from the flat
   `src/harness-ui/projects/harness-projects-page.component.{ts,spec.ts}` into
   `src/harness-ui/projects/harness-projects-page/` with the six contract artifacts:
   - `harness-projects-page.component.ts` - external `templateUrl`/`styleUrl`, no `host` metadata,
     `@Dynamic()`, `implements IDecafComponent` (`className`, generated `uid` defaulting to
     `dcf-harness-projects-page-<value>`, `locale`, `refreshing`, `enableDarkMode`,
     `elementClass`), `CommonModule` for `[ngClass]`, the `NgxMediaService` dark-palette effect
     inside `untracked`, the kept `OnPush`, and the kept signals, computeds, `form`, 21 public
     methods and 7 private helpers. `projectMarkStyle` became `projectMarkTone(project): string`
     (same name hash, one of the five `theme.markTones`); `healthTone` returns the
     `ProjectHealthTone` alias. Class and member JSDoc kept current.
   - `harness-projects-page.component.html` - the same DOM structure, roles, aria wiring and
     `harness.projects.*`/`harness.common.*` keys bound through the theme slots, the 32 static and
     four dynamic testids, the six `dcf-` ids, the picker `controlId="dcf-project-workspace"`,
     `[attr.aria-current]` on the active nav row (and the kept card hit area), and zero
     `[style.background]` bindings.
   - `harness-projects-page.component.scss` - only the `:host` structural block (`display: block`,
     `height: 100%`, `min-height: 0`, `overflow-y: auto`, `overflow-x: hidden`); the host colour
     moved into the `root` slot.
   - `theme.ts` - `EditorMode`, `ProjectHealthTone`, `IHarnessProjectsPageTheme` and
     `harnessProjectsPageTheme` (`as const satisfies`): the 90 scalar slots of AC 4 plus one extra
     `pillBrand` slot (see flagged decisions), the `healthDot` and `pillTone` records keyed by
     `ProjectHealthTone` whose entries repeat their base classes, and the five-entry `markTones`
     array. Palette utilities only, each colour with its `dark:` counterpart; muted
     `text-gray-500 dark:text-gray-400`, surfaces `bg-white dark:bg-white/[0.03]`, borders
     `border-gray-200 dark:border-gray-700`, brand `primary-*`, state
     `success-*`/`warning-*`/`error-*`, neutrals `gray-*`; the 1280/1024/640 px layouts are
     `max-[...]` utilities; text-like fields use the single focus pattern; buttons, links, the card
     hit area and the table wrap keep `focus-visible` outlines; the reduced-motion block and the
     dead `__item-main`/`__stat` rules were dropped.
   - `harness-projects-page.component.spec.ts` - the 19 behavior tests migrated to the testids,
     `dcf-` ids, `../../testing/harness-ui-testing`, the `list` slot assertion
     (`grid-cols-3 max-[1024px]:grid-cols-2 max-[640px]:grid-cols-1`), the `formWide`/`fieldTextarea`
     slot assertions (`min-h-24`), and `aria-current` assertions for the active nav/card; plus four
     contract tests: a walk of every scalar slot through the rendered DOM from the theme constant,
     a walk of all `healthDot`/`pillTone` entries and all five `markTones`, the `IDecafComponent`
     surface test and the dark-palette/media test with an `NgxMediaService` stub (23 tests total).
   - `README.md` - what it is, consumer API, API flow, workspace confirmation rule, data-testid and
     `dcf-` id contract, `harness.projects.*` key groups, gotchas and the scoped spec command.
   - Consumers re-pointed: `src/harness-ui/public-api.ts` (projects-page export line only),
     `src/app/pages/harness/projects/projects.page.ts` (import only),
     `projects.page.spec.ts` (import, `aria-current` assertion, card-count selector narrowed; see
     flagged decisions), `src/stories/harness-ui/harness-projects-page.stories.ts` (`Selection`
     play asserts `aria-current`; the 8 exports and closing `Dark mode` kept; its story spec
     untouched), and `src/harness-ui/README.md` (one additive statement naming
     `HarnessProjectsPage`).
   - `check-workspace-picker-contract.mjs` - projects-page importer pin was already relaxed by the
     planner; the stale row-85 settings importer pin was relaxed as well (see flagged decisions).
2. **S2 - evidence and report.** Filled the implementation gate block and command index in
   `evidence/index.md` and this report. Shared `roadmap.md`/`inventory.tsv` were already set to row
   86 by the planner and were not edited; the contract and roadmap gates are green in both modes.

Data shape unchanged: the page still renders `ProjectView`/`TaskView`/`WorkspaceView`/
`HarnessCostRow` and writes through `createProject`, `updateProject`, `assignProjectWorkspace`,
`clearProjectWorkspace`; no API, type, i18n or testing helper changed.

### Deviations from the plan

- The entry README statement shipped in S1 instead of S2 so the S1 contract gate (`--contract`) is
  green as C1 requires; it is additive on this slice's line only.
- One extra theme slot, `pillBrand`, beyond the 90 AC 4 scalar slots (the brand "current" chip and
  the inspector open-tasks chip).
- The component spec has 23 tests: the 19 behavior tests plus 4 contract tests (theme scalar walk,
  records + mark tones walk, `IDecafComponent` surface, dark palette).
- The app spec's pre-existing card-count selector was narrowed to
  `li[data-testid^="project-card-"]` because the additive static testids (`project-card-name`,
  `project-card-key`, `project-card-visibility`) made the old selector match 12 nodes.
- The workspace-picker gate's row-85 settings importer pin was relaxed to the folder path; it went
  stale when commit `68967914` moved the settings component and blocked the picker `--contract`
  gate that C11 requires green.

### Difficulties

- Angular 21 skips a clean `OnPush` view on an explicit `fixture.detectChanges()`. The theme-tone
  walk drives `healthTone`/`projectMarkTone` through spies, so the spec's `render()` helper writes
  the `className` input signal (read by `elementClass()`) to mark the view dirty before checking
  the DOM. The natural signal-driven paths already re-render.
- The picker gate's `--contract` mode was red at start with two errors, not one: besides this
  slice's missing folder, the sibling row-85 settings importer pin still pointed at the deleted flat
  file (its commit landed after the planner relaxed only the projects-page pin).

### Flagged decisions

- `projectMarkTone` replacing the runtime `hsl()` gradient / `[style.background]` (settled by the
  approved plan): implemented as written; the same name hash selects one of five palette tones from
  `theme.markTones`, bound with `[ngClass]` on the mark, sidebar/table dot and avatar.
- `navItemActive` `dcf-` hook (`dcf-harness-projects__nav-item--active`) plus `[attr.aria-current]`
  on the active nav row (settled by the approved plan): implemented; the app spec and the story
  `Selection` play assert `aria-current`.
- `DECISION FLAGGED FOR REVIEW: added a 91st scalar slot pillBrand vs keeping only the 90 AC 4 slots with inline template utilities — AC 4's list has no slot for the preserved brand chip (card "current" pill and inspector open-tasks pill); inline background utilities would conflict with the neutral pill base (equal specificity, compiled Tailwind order) and the complete-slot pattern is the repository rule.`
- `DECISION FLAGGED FOR REVIEW: added the entry README statement in S1 vs deferring it to S2 as the work order lists — the contract gate validates the README name in --contract mode, and C1 requires that gate green at S1.`
- `DECISION FLAGGED FOR REVIEW: narrowed the app spec card count to li[data-testid^="project-card-"] vs leaving [data-testid^="project-card-"] — the additive static testids made the old selector match 12 nodes (9 new spans + 3 cards); the assertion still counts the three cards.`
- `DECISION FLAGGED FOR REVIEW: relaxed the workspace-picker settings importer pin to src/harness-ui/projects/harness-project-settings/harness-project-settings.component.ts (from '../harness-workspace-picker/harness-workspace-picker.component') vs leaving the sibling pin for the row-85 spec — commit 68967914 moved the file and the picker --contract proof (C11) stayed red until the pin moved.`
- `DECISION FLAGGED FOR REVIEW: dialog surface keeps dark:bg-gray-900 (opaque) vs the generic dark:bg-white/[0.03] surface pair — the dialog sits over the dark scrim and must stay legible; matches the rewind-confirm dialog precedent.`
- `DECISION FLAGGED FOR REVIEW: the theme-tone test's render() helper writes the className input signal before detectChanges vs relying on detectChanges alone — Angular 21 does not re-check a clean OnPush view on explicit detectChanges; the spy-driven tone changes need the view marked dirty.`

### Live scenario (Storybook dev server, prose only - no screenshots)

Reused the repository Storybook dev server already answering at `http://localhost:6006` (did not
start or stop any server). Walked `Components/Harness/Projects`:

- `Default`: summary strip with four metrics, sidebar with the active row exposing
  `aria-current="true"`, three project cards in a 3-column grid (computed `grid-template-columns`
  three tracks at 1280 px), activity table with three rows, inspector for Operations Hub. The
  project mark paints a palette tone (`bg-gray-600` for Operations Hub, tone 5 of the five).
- At 390 px: card grid one column, summary two columns, layout one column, sidebar a wrapped row,
  inspector spans the full row, root padding 8 px.
- `Dark mode`: renders dark (root background dark, white text, card surface white at 3 %); the open
  create dialog uses the gray-900 surface and resolves `aria-labelledby` to
  `dcf-project-dialog-title`; the description textarea measures 96 px minimum; the picker select
  carries `id="dcf-project-workspace"`.
- `Edit dialog`: prefilled Operations Hub; changing the workspace to `ws-hr` and submitting renders
  the inline confirmation ("This project is assigned to “ws-ops”. Move it to “ws-hr”?") without
  saving.
- `Selection`: selects the HR project, the nav row and card hit area expose `aria-current="true"`
  and the inspector switches to People Operations.
- Console: 0 errors; one pre-existing `ngx-translate` `fallbackLang` deprecation warning.

### Gates at HEAD (results verbatim in `evidence/index.md`)

- Scoped lib unit: 2 files, 25 tests passed (5.46 s).
- App unit: 75 files, 439 tests passed (20.09 s).
- Lint (`rtk proxy npm run lint`): `All files pass linting.`
- Spec typecheck and lib typecheck: exit 0.
- Contract gate default and `--contract`: exit 0 (`... row 86 assigned to this spec, contract green`).
- Picker gate `--contract`: exit 0 (`... row 13 assigned to this spec, contract green`).
- Roadmap gate: exit 0 (`173 rows, 48 ported, 56 pending, 3 done, 29 in spec, 37 excluded`).

### Frontend report

**Reference Map** (files opened this run, `file:line`):

- Target: `src/harness-ui/projects/harness-projects-page.component.ts:43-48` (selector, `OnPush`,
  imports, host metadata), `:49-592` (inline template), `:593-1303` (inline styles), `:1305-1774`
  (class).
- Analog: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49-57`
  (`@Dynamic()` + `templateUrl`/`styleUrl`), `:58-101` (`IDecafComponent` members, `elementClass`,
  dark effect inside `untracked`); `src/harness-ui/chat/session-activities/theme.ts:35-88`;
  `src/harness-ui/chat/session-activities/README.md:1-109`.
- Smaller analog: `src/harness-ui/projects/harness-workspace-picker/theme.ts:25-47`;
  `src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.spec.ts:31-51`
  (`expectSlotRendered`, `mediaProvider`), `:225-252` (surface and dark tests);
  `src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.ts:1-60`,
  `harness-workspace-picker.component.html:1-30`.
- Large-page precedent: `src/harness-ui/board/harness-board-page/harness-board-page.component.spec.ts:38-72`
  (slot/tone helpers), `:767-931` (slot/record walks, surface, dark tests);
  `src/harness-ui/board/harness-board-page/theme.ts:1-120`;
  `src/harness-ui/board/harness-board-page/harness-board-page.component.html:1-40`;
  `src/harness-ui/board/harness-board-page/harness-board-page.component.scss:1-6`.
- Shared: `src/lib/shared/interfaces.ts:194-230` (`IDecafComponent`);
  `src/lib/services/media/media.service.ts:39-70`; `src/lib/shared/constants.ts:297`
  (`DARK_PALETTE_CLASS`); `src/harness-ui/testing/harness-ui-testing.ts:118-158,199-276`.
- Rules: `workdocs/ai/skills/decaf-angular-component/SKILL.md:41-85,111`;
  `workdocs/ai/skills/decaf-angular-styling/SKILL.md:22-96`;
  `workdocs/ai/skills/decaf-angular-testing/SKILL.md:62`;
  `workdocs/ai/skills/decaf-angular-storybook/SKILL.md:27-70`.
- Consumers: `src/harness-ui/public-api.ts:255`; `src/app/pages/harness/projects/projects.page.ts:13`;
  `src/app/pages/harness/projects/projects.page.spec.ts:15,103,113`;
  `src/stories/harness-ui/harness-projects-page.stories.ts:37-45`.

**Quality checklist**

- Decoration: verified - no new decoration; the mark tone only replaces the runtime gradient;
  the existing emoji prefixes on the static sidebar views were preserved byte for byte.
- States: verified - loading, error with retry, empty, filtered-empty, populated, saving/disabled,
  inline reassign confirmation, focus-visible, hover, light and dark all exercised by specs and the
  live walk.
- Accessibility: verified - WCAG 2.2 AA axe grid and dialog tests green; nine aria-labels, roles,
  `aria-current`, `aria-modal`, `aria-labelledby`, `aria-live`, focusable table group, visible
  focus rings and text-field focus pattern kept; contrast pairings follow the palette rules
  (color-contrast disabled in jsdom, as in every spec).

**Kit findings worth a ticket:** none surfaced; the page keeps its native controls per scope and
the hosted picker is unchanged.

### Changed files

- `src/harness-ui/projects/harness-projects-page/harness-projects-page.component.ts` (new; moved)
- `src/harness-ui/projects/harness-projects-page/harness-projects-page.component.html` (new)
- `src/harness-ui/projects/harness-projects-page/harness-projects-page.component.scss` (new)
- `src/harness-ui/projects/harness-projects-page/theme.ts` (new)
- `src/harness-ui/projects/harness-projects-page/harness-projects-page.component.spec.ts` (new; moved)
- `src/harness-ui/projects/harness-projects-page/README.md` (new)
- `src/harness-ui/projects/harness-projects-page.component.ts` (deleted; moved)
- `src/harness-ui/projects/harness-projects-page.component.spec.ts` (deleted; moved)
- `src/harness-ui/public-api.ts` (projects-page export line)
- `src/harness-ui/README.md` (one additive statement)
- `src/app/pages/harness/projects/projects.page.ts` (import line)
- `src/app/pages/harness/projects/projects.page.spec.ts` (import, active-state assertion, card-count selector)
- `src/stories/harness-ui/harness-projects-page.stories.ts` (`Selection` play assertion)
- `workdocs/ai/specs/features/entry-component-contract-port-workspace-picker/check-workspace-picker-contract.mjs` (importer pins)
- `workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page/evidence/index.md`
- `workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page/REPORT.md`

`graphify-out/graph.json` and `graphify-out/GRAPH_REPORT.md` were staged by the repository's own
lefthook pre-commit hook (`graphify update`), as its configuration requires; the hook was not
bypassed.

### Documented symbols (JSDoc kept current)

- `src/harness-ui/projects/harness-projects-page/theme.ts`: module header, `EditorMode`,
  `ProjectHealthTone`, `IHarnessProjectsPageTheme` (every slot `@property`), `harnessProjectsPageTheme`.
- `src/harness-ui/projects/harness-projects-page/harness-projects-page.component.ts`: module header,
  class `HarnessProjectsPage` (`@description`, `@summary`, data-testid note), `projectMarkTone`,
  `healthTone` return type alias; existing method JSDoc kept.
- `src/harness-ui/projects/harness-projects-page/harness-projects-page.component.spec.ts`: module header.
- `src/harness-ui/projects/harness-projects-page/README.md`: component contract document.
