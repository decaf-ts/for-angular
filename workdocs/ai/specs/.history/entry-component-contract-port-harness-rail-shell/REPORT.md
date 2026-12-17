# REPORT — entry component contract port, harness-ui slice (rail and shell)

**Base commit:** `a3a2ce237cf925789ac5741eefdf3c1b4c87fcd4` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries the in-flight sibling work of rows 80-90 — the implemented rows 80-82 files, row 85's project-settings folder move, row 86's projects-page edit and the rows 83-90 spec folders — plus the git-ignored `__pycache__`, preserved unchanged by this planning run)

## Cross-reference and owner decision

This is the twentieth spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/` and the in-flight slices under
`entry-component-contract-port-harness-provider-manager/` (row 4),
`entry-component-contract-port-harness-memory-recovery/` (rows 5-6),
`entry-component-contract-port-recovery-card-genui-visual/` (rows 7-8),
`entry-component-contract-port-harness-decisions-plan-table/` (rows 9-10),
`entry-component-contract-port-scoped-credentials-integrations/` (rows 11-12),
`entry-component-contract-port-workspace-picker/` (row 13),
`entry-component-contract-port-harness-agent-studio/` (rows 76-77),
`entry-component-contract-port-harness-test-bench-inspector/` (rows 78-79),
`entry-component-contract-port-harness-block-palette/` (row 80),
`entry-component-contract-port-harness-workflow-canvas/` (row 81),
`entry-component-contract-port-harness-board-page/` (row 82),
`entry-component-contract-port-harness-graph-canvas-mini/` (row 83),
`entry-component-contract-port-harness-run-graph-mini-project-settings/` (rows 84-85),
`entry-component-contract-port-harness-projects-page/` (row 86),
`entry-component-contract-port-harness-workspace-files-tab/` (row 87),
`entry-component-contract-port-harness-workspaces-page/` (row 88) and
`entry-component-contract-port-harness-command-palette-breadcrumb/` (rows 89-90). This spec takes
roadmap rows 91 and 92, `HarnessRailComponent` (`ngx-decaf-harness-rail`) and
`HarnessShellComponent` (`ngx-decaf-harness-shell`), re-verified as not ported before choosing:
both still carry inline templates and styles, no `theme.ts`, no README, no `@Dynamic()`, no
`IDecafComponent`, and both still sit flat in `shell/`. They are the last two pending harness-ui
rows; the next spec continues with the first pending gen-ui row.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar". Scope per the
dispatch: only harness-ui and gen-ui entries; the graph editor stays excluded (owner: "nao pow,
nao inclui graph!").

The shared roadmap rows 91 and 92 are set to
`in spec entry-component-contract-port-harness-rail-shell` in `roadmap.md` (status and spec
column) and in `evidence/inventory.tsv` (the parent gate compares the two files, so both move
together). Row 90 stays the command-palette/breadcrumb spec's and row 93 stays `pending` outside
this spec. The roadmap/inventory pair is shared by every slice of the series; this planner does not
commit (no branch, no commit, per the delivery contract).

## Playbook: feature

Route: **spec** via `spec-lean`. Two harness-ui components — the navigation rail and the
application shell — reach the component contract in three sequential slices; their theme
contracts, READMEs, spec migrations, story hooks, evidence and the shared roadmap state ship with
them. The task's classification is the spec route (the program's rules, the sibling specs and the
task's delivery list: plan, checks, report, prompts, frontend prompt, evidence and the contract
gate).

## Trace

- Entry surface: `src/harness-ui/public-api.ts:1` exports `HarnessShellComponent` and `:2`
  exports `HarnessRailComponent` from the flat `./shell/*.component` paths (both move); `:3`
  exports the breadcrumb and belongs to the in-flight rows 89-90. Neither component has a
  production consumer: the only importers are the two stories and their story specs, which reach
  the classes through the `@decaf-ts/for-angular/harness-ui` barrel.
- Current state, rail: single file `src/harness-ui/shell/harness-rail.component.ts` (174 lines;
  selector 21; `OnPush` 23; inline template 24-53; inline styles 54-152 with 13 blocks including
  `:host { display: block; height: 100% }` and a `@media (max-width: 768px)` and a
  `prefers-reduced-motion` block; class 154-174). No `.html`, `.scss`, `theme.ts`, README,
  `@Dynamic()` or `IDecafComponent`; the active state is the `is-active` class; no testid.
- Current state, shell: single file `src/harness-ui/shell/harness-shell.component.ts` (312 lines;
  selector 23; `OnPush` 25; `host` metadata 26-35; inline template 36-81; inline styles 82-288
  with 23 blocks including the `:host` colour, the four hidden-state host rules and the 1280px/
  1024px/768px media blocks; class 290-312). No `.html`, `.scss`, `theme.ts`, README, `@Dynamic()`
  or `IDecafComponent`; one existing testid `inspector-toggle` plus the host `data-testid` and
  state classes.
- Rendered surface, rail: a labelled `nav` with a vertical list; one button per item showing an
  icon or the label's first letter and an optional badge; active item carries `aria-current="page"`;
  disabled items are ignored; the narrow layout is horizontal and space-around.
- Rendered surface, shell: six projected regions (rail, topbar, sidebar, main, inspector, dock) in
  a four-column grid; the inspector is a fixed overlay at 1280px and below and a drawer toggled by
  a labelled button at 768px and below, closable from the close button and the backdrop; the three
  visibility inputs hide their region and collapse their track.
- Styling, rail: `:host` plus 12 class rules, 4 `color-mix` literals, 15 `--dcf-alias-*`
  references, Canvas 3, CanvasText 5, Highlight 2, ActiveText 1; no off-palette hex.
- Styling, shell: `:host` plus 22 rule blocks, 6 `color-mix` literals, 44 `--dcf-alias-*`
  references, Canvas 7, CanvasText 8; no off-palette hex.
- Hooks: `.harness-rail__*` with the `is-active` state class and `.harness-shell__*` with the
  `harness-shell--*` host state classes; the shell story's `MobileDrawer` play selects the old
  close class and the old host class.
- Specs to migrate: the rail spec (100 lines, 5 tests; class queries) and the shell spec (260
  lines, 13 tests; class queries, host-class assertions and the `componentStyles()` source reads).
- Stories: the rail story (78 lines, 4 exports, closing `Dark mode`, no plays) and the shell story
  (143 lines, 7 exports, the `MobileDrawer` play, closing `Dark mode`), each with a 3-test story
  spec.
- The contract analogs are the delivered `workspaces/harness-file-preview/` (theme contract, spec
  patterns) and `graph/graph-canvas/` (breakpoints as `max-[900px]:`/`max-[480px]:` utilities in the
  theme, asserted from the theme constant because jsdom evaluates no media query), plus
  `chat/harness-rewind-confirm/` for the overlay/backdrop testid pattern.

## Data shape

Two presentational components. The rail renders the caller's `HarnessRailItem[]` and emits the
activated item; the shell projects caller content into six named regions and owns only the three
visibility inputs and the mobile drawer signal. The port changes neither the shapes nor the API
calls; only the storage locations (both move into their own folders), the styling source (theme
slots), the hook surface (testids plus `dcf-` hooks) and the shell's state observation (data
attributes replace the host state classes) change.

## Throughput

- Blocking first steps: none - the scoped lib suite, lint and both typechecks are green at the
  planning tree. The tree is mid-move for row 85's project-settings folder but still compiles and
  runs the scoped tests, so no detached worktree baseline was needed.
- Independent workstreams: none parallel - one implementer runs the three slices in sequence; S1
  owns `shell/harness-rail/`, S2 owns `shell/harness-shell/` plus the two export lines, S3 the
  shared prose, evidence and gates.
- Shared mutable state: `src/harness-ui/public-api.ts` (lines 1-2; the breadcrumb line 3 belongs
  to rows 89-90) and `src/harness-ui/README.md` (one additive sentence) are shared with rows
  83-90; every edit is additive on this spec's own lines.
- Smallest safe decomposition: one implementer for the three slices - each component, its spec,
  story and README is one coherent contract change.

## Decision

One shape is settled by the owner decision and the repository contract: move both flat components
into their own folders, move markup and styles out, express the looks through component `theme.ts`
files (rail 7 scalar slots, shell 13), add `IDecafComponent` + `@Dynamic()` + the media-service
dark toggle, keep every input, output, signal, method and default, add 16 stable testids, and move
the specs, the shell play and the story hooks with them. The implementation admits no second valid
shape for the rail; the shell's layout-state mechanism admits one alternative, recorded below and
settled in the plan.

`DECISION FLAGGED FOR REVIEW: replace the shell's harness-shell--* host state classes and the harness-ui marker class with data-sidebar/data-inspector/data-dock/data-drawer attributes on the root element vs keep the old classes on the root div — the component contract forbids host metadata and the dcf- prefix rule retires project-authored harness-* selectors; nothing outside the shell spec and the shell story reads those classes, and the state attributes are the stable hook the spec and the play assert.`

`DECISION FLAGGED FOR REVIEW: collapse the sidebar/inspector grid tracks through literal geometry custom properties (--dcf-harness-shell-sidebar-width / --dcf-harness-shell-inspector-width, zeroed by the sidebarTrackHidden/inspectorTrackHidden slots) vs an 8-entry layout record keyed on the three visibility inputs — the custom properties compose the three independent inputs without duplicating the three breakpoint variants in every record entry; the properties are geometry only and carry a dcf- prefix.`

No neighbour gate relaxation was needed: every `check-*.mjs` of the series was scanned and run on
2026-12-16 and none pins row 91, row 92, row 93 or a rail/shell importer path (the
command-palette/breadcrumb gate lists row 91 only as a neighbour that must not be assigned to its
own spec, which the assignment keeps true).

## Baseline gates at the planning tree

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/shell/harness-rail.component.spec.ts' --include='**/shell/harness-shell.component.spec.ts' --include='**/harness-rail.stories.spec.ts' --include='**/harness-shell.stories.spec.ts'` | 4 files, 24 tests passed (rail 5, shell 13, stories 3 + 3); 4.26 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 |
| Parent roadmap (after the rows 91/92 assignment) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 58 pending, 3 done, 27 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/check-harness-rail-shell-contract.mjs` | `rows 91-92 assigned to this spec`, exit 0 |
| New spec contract | same command `--contract` | expected RED before the implementation - exit 1, 16 errors: both components sit flat and lack `.html`/`.scss`/`theme.ts`/README, `public-api.ts` exports the flat paths, the entry README does not name them, and the shared scan reports the flat imports |
| Sibling gates | every `check-*.mjs` of the series in default mode | 17 series gates green after the rows 91/92 assignment; the shared `check-port.mjs` green |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell --root .` | 0 error(s), 0 warning(s), exit 0 |

## Complexity

**5/10** — a 174-line rail and a 312-line shell move onto 20 theme slots, gain
`IDecafComponent`/`@Dynamic()`/dark-mode wiring and 16 stable testids; the shell's responsive grid
and hidden-state host rules become theme utilities with four literal geometry custom properties, its
state becomes data attributes, and its 13-test spec is migrated off the old classes and the source
reads; the rail's 5-test spec and its reduced-motion block move with it; the 11 story exports and
one play are re-pointed. No stored data, no new dependency, no behavior change.

## Implementation (2026-12-16, three slices)

Commits on `newForAngularMigrations`: `6c6ae49` (S1, rail), `0c53564` (S2, shell) and the S3
content (this report, the evidence gate block, the entry README sentence, the two gate corrections,
the roadmap/inventory assignment and the grid-placement correction) at `954e255b`. The S3 content
had no commit of its own: a concurrent session committed from the same shared index while my own
`git commit` was running and won the HEAD ref race (`cannot lock ref 'HEAD'`), so its
`refactor(genui-gantt)` commit carries the S3 files. Every commit was made with the repository
pre-commit hook active (lefthook: clean-temp, graphify update, codegraph sync); the hook's
regenerated `graphify-out/` pair lands in each commit by hook design.

- **S1 — `HarnessRailComponent`.** Moved from the flat `shell/` into `shell/harness-rail/`:
  `harness-rail.component.{ts,html,scss,spec.ts}`, `theme.ts` (7 scalar slots `root`, `list`,
  `item`, `button`, `buttonActive`, `glyph`, `badge`, every hook class prefixed
  `dcf-harness-rail`), README. The template binds `theme` slots and `elementClass()`, carries the
  six testids, keeps the labelled `nav`, `role="list"`, `aria-current="page"` on the active item,
  `aria-hidden` glyph with icon/first-letter fallback and the guarded badge. The component gains
  `@Dynamic()`, the `IDecafComponent` members (`className`, `uid` = `dcf-harness-rail-<generated>`,
  `locale`, `refreshing`, `enableDarkMode`) and the media-service dark toggle inside `untracked`;
  OnPush is kept. The `is-active` class is replaced by the `buttonActive` slot; palette utilities
  with `dark:` counterparts replace the 4 `color-mix` literals, the 15 alias-variable fallbacks and
  the Canvas/CanvasText/Highlight/ActiveText keywords; the narrow layout is `max-[768px]:`
  utilities and the per-component reduced-motion block is gone. The spec selects testids and adds
  the theme-contract (7 slots through the DOM), `IDecafComponent`-surface and dark-mode tests. The
  story kept its 4 exports and its story spec was untouched.
- **S2 — `HarnessShellComponent`.** Moved into `shell/harness-shell/` with the 13-slot `theme.ts`
  (`root`, `sidebarTrackHidden`, `inspectorTrackHidden`, `rail`, `topbar`, `sidebar`, `main`,
  `inspector`, `inspectorDrawer`, `dock`, `toggle`, `close`, `backdrop`, every hook class prefixed
  `dcf-harness-shell`). The `host` metadata is deleted: the six regions keep their elements and
  order, the root div carries `elementClass()`, `data-testid="harness-shell"` and
  `data-sidebar`/`data-inspector`/`data-dock`/`data-drawer` (`'open' | 'closed'`), and the
  `harness-ui` marker is dropped. The grid reads the four literal geometry properties
  (`--dcf-harness-shell-{rail,sidebar,inspector}-width`, `--dcf-harness-shell-topbar-height`) with
  the current pixel fallbacks and the literal `max-[1280px]:`, `max-[1024px]:` and `max-[768px]:`
  variants; `sidebarTrackHidden`/`inspectorTrackHidden` zero their track and the regions render
  `hidden`; `inspectorDrawer` repeats the base `inspector` classes without the mobile hide. The 10
  stable testids render (the existing `inspector-toggle` is kept). The component gains
  `@Dynamic()`, the `IDecafComponent` members (`uid` = `dcf-harness-shell-<generated>`), the dark
  toggle and the missing `inspectorCloseLabel` JSDoc. The spec selects testids and the state
  attributes, stops reading the component source, asserts the three breakpoint variants and the
  geometry properties from the theme constant and adds the theme-contract (13 slots), surface and
  dark-mode tests. The `MobileDrawer` play keeps both clicks and the `aria-expanded` waits,
  selecting `harness-shell-inspector-close` and asserting `data-drawer`; the 7 story exports and
  the story spec are unchanged.
- **S3 — shared prose, evidence and gates.** One additive sentence in `src/harness-ui/README.md`
  naming both components among the `theme.ts`-converted ones; the implementation gate block of
  `evidence/index.md` filled with the real outputs; this report; the two gate corrections below.

## Reference Map (frontend report)

Every line is a file opened in this run.

- Target: `src/harness-ui/shell/harness-rail/harness-rail.component.ts:1-115`,
  `src/harness-ui/shell/harness-shell/harness-shell.component.ts:1-130` (post-move), plus their
  `.html`, `.scss`, `theme.ts`, specs and READMEs.
- Analog (contract wiring): `src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.ts:346`
  (`@Dynamic()`), `:347-354` (selector/OnPush/templateUrl/styleUrl), `:355` (`implements
  IDecafComponent`), `:356-357` (theme property), `:369-378` (contract members), `:387-392` (dark
  effect); `harness-file-preview.component.spec.ts:69-92` (media provider and
  `expectSlotRendered`), `:214-309` (theme contract, surface, dark mode); its `theme.ts:120-139`
  and `harness-file-preview.component.html:1-5` (`[class]="elementClass()"`).
- Same-folder sibling (delivered rows 89-90):
  `src/harness-ui/shell/harness-breadcrumb/harness-breadcrumb.component.ts:46-99`,
  `harness-breadcrumb.component.html:1-5`, `theme.ts:45-53`, `README.md:1-87`.
- Breakpoint precedent: `src/harness-ui/graph/graph-canvas/theme.ts:22` (convention in JSDoc) and
  `:138`/`:168` (`max-[480px]:`, `max-[900px]:` utilities);
  `graph-canvas.component.spec.ts:525-541` (asserting the literals from the theme constant).
- Backdrop/testid pattern: `src/harness-ui/chat/harness-rewind-confirm/theme.ts:53` (`backdrop`
  slot, `bg-black/40`) and `:54-55` (dialog surface).
- Kit and tokens: `workdocs/ai/skills/decaf-angular-styling/SKILL.md:50-96` (palette pairs, AA
  muted pairing, global reduced-motion guard, `dcf-` prefix); the theme shape from
  `workdocs/ai/skills/decaf-angular-component/references/theme-example.md:29-105`; the secondary
  entry rules from `workdocs/ai/skills/decaf-angular-component/SKILL.md:87-99`.
- Shared contracts: `src/lib/shared/interfaces.ts:187-233` (`IDecafComponent`),
  `src/lib/services/media/media.service.ts:98`/`:812` (`isDarkModeSignal`, `toggleClass`),
  `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`),
  `src/lib/shared/helpers.ts:349-352` (`generateRandomValue`),
  `src/harness-ui/testing/harness-ui-testing.ts:54`/`:151`/`:168`.
- Types kept: `src/harness-ui/types.ts:6`/`:13` (`HarnessRailItemId`, `HarnessRailItem`).
- Gate: `workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/check-harness-rail-shell-contract.mjs:28-181`
  (component expectations) and `:418-483` (public API and shared scan).

## Review round 1 fixes (B1, B2)

- **B1 — inclusive breakpoints.** Tailwind's `max-[Npx]` variant is strict (`width < Npx`), so the
  planned `max-[1280px]:`/`max-[1024px]:`/`max-[768px]:` literals switched the responsive layout
  one pixel early at exactly 1280/1024/768. Every boundary now carries one pixel above it —
  `max-[1281px]:`, `max-[1025px]:`, `max-[769px]:` — restoring the base stylesheet's inclusive
  `max-width` behavior. Plan AC 2/5/11, checks C2/C11, both READMEs, the theme JSDoc and the
  contract gate's variant list were updated to the inclusive forms. Live proof (computed styles of
  the `Default` story, story wrapper offset 16px):
  - 1281px → `grid-template-columns: 64px 264px 585px 336px`, inspector `position: static`;
  - 1280px → `64px 248px 936px`, inspector `position: fixed` (three columns + overlay);
  - 1025px → `64px 248px 681px` (rail 64px); 1024px → `56px 248px 688px` (rail 56px);
  - 769px → three columns, sidebar/dock `block`, toggle `none`; 768px → single column
    `736px`, rows `52px / 659px / 89px`, sidebar/dock `none`, toggle `flex`;
  - rail at exactly 768px: `flex-direction: row`, `justify-content: space-around`,
    `border-right-width: 0px`, padding `0 8px`.
- **B2 — sidebar track collapse at 1280 and below.** The ≤1280 column hardcoded
  `minmax(220px, 248px)`, so `showSidebar=false` left a 248px empty band below 1280. The column now
  reads `var(--dcf-harness-shell-sidebar-width, minmax(220px, 248px))`, so the same
  `sidebarTrackHidden` slot zeroes it at every width. Live proof (`Sidebar hidden` story):
  - 1200px → `grid-template-columns: 64px 0px 1104px`, sidebar `display: none`, main starts at
    x=80 (right after the rail);
  - 1440px → `64px 0px 1008px 336px`, inspector `static`, main at x=80.
- The drawer was also re-verified live at 768px on `Default`: toggle click → `data-drawer="open"`,
  `aria-expanded="true"`, inspector `position: fixed`, width 336px, backdrop `block`; close button
  → `data-drawer="closed"`, `aria-expanded="false"`, backdrop removed. Both `Dark mode` stories
  render dark (shell root `oklch(0.13 …)` = gray-950 with `text-white`; rail surface
  `white/[0.03]` with white text).

## Deviations from the plan

- **Regions are placed with explicit `[grid-column]`/`[grid-row]` utilities instead of the named
  `grid-template-areas`.** Verified live: this Tailwind 4 pipeline compiles
  `[grid-template-areas:'rail_topbar_topbar_topbar'_...]` to an EMPTY rule (the declaration is
  dropped), which left every `[grid-area:*]` region auto-placed and the whole shell layout broken
  in the Storybook canvas at 1280px. The layout is reproduced exactly with explicit line
  placement (rail column 1 rows 1/4; topbar/dock columns 2/5 at >1280, 2/4 at 1280 and below;
  sidebar column 2, main column 3, inspector column 4 row 2; below 768px one column with topbar
  row 1, main row 2, rail column 1 row 3) and the spec asserts the placement literals. The
  geometry properties, the three breakpoint variants and the visual behavior are unchanged.
- **Backdrop presence is gated on `mobileInspectorOpen()`** (nested inside
  `@if (showInspector())`): the slot keeps the planned `hidden max-[768px]:block bg-black/40`, but
  an always-rendered backdrop would paint at every width below 768px even with the drawer closed.
  The visual behavior is unchanged (the backdrop shows only while the drawer is open) and the
  alternative (a 14th "hidden backdrop" slot or stacking a display reset with a display state)
  would break the 13-slot contract or the cascade rule. Flagged below.
- **`buttonActive` repeats the base slot minus the colour properties it overrides** (background,
  text colour and hover pair) instead of repeating `bg-transparent`/`text-gray-500` next to its
  active colours: stacking a colour reset with a colour state is exactly the cascade defect the
  task's cascade rule forbids, and the theme-example modifier rule ("a property a modifier
  overrides is carried only by the modifier") settles it. Every layout/behaviour class is
  repeated.
- **Two gate corrections** in `check-harness-rail-shell-contract.mjs` (recorded in
  `evidence/index.md`): the flat-import patterns are anchored with `from ` because the unanchored
  `shell/harness-shell.component'` matched the required folder export itself, and the rail aria
  expectation now checks the `[attr.aria-current]` binding, since the preserved dynamic binding
  cannot contain the literal `aria-current="page"`. The spec proves the `page` value and its
  absence on inactive items.

## Flagged decisions

- The planner's two decisions stand as recorded above (root `data-*` state attributes; grid track
  collapse through the `--dcf-harness-shell-*` geometry properties).
- `DECISION FLAGGED FOR REVIEW: gate the backdrop element on mobileInspectorOpen() vs always
  render it inside @if (showInspector()) with the planned slot — an always-rendered backdrop would
  be visible below 768px while the drawer is closed; presence gating keeps the 13 slots and the
  single display composition, at the cost that the closed drawer no longer leaves a hidden
  backdrop node in the DOM (nothing outside the shell spec and story queried it).`
- `DECISION FLAGGED FOR REVIEW: correct the spec gate's flat-import and rail aria checks vs leave
  them — the folder-path export line required by the same gate contains the flat pattern as a
  substring, so the gate could never pass, and the preserved aria binding cannot contain the
  literal the gate asked for; both corrections are minimal, documented in evidence/index.md and
  the behavior proofs stay in the spec.`
- `DECISION FLAGGED FOR REVIEW: place the six regions with explicit [grid-column]/[grid-row]
  utilities vs the planned named grid-template-areas — the Tailwind 4 pipeline drops the
  grid-template-areas arbitrary declaration (empty compiled rule, observed in the running
  Storybook), so named areas render no layout at all; line placement preserves the exact grid at
  every breakpoint and is asserted from the theme constant.`
- Point for attention (not changed): the shell no longer sets the `harness-ui` marker class, so
  the alias-variable scope defined by `src/harness-ui/theme/_tokens.scss:1-2` for `.harness-ui` is
  no longer applied by any in-repo host. Both components are palette-only now and neither has a
  production consumer, so nothing regresses today; a future consumer that projects inline-styled
  harness content inside the shell would supply its own scope wrapper (the other selector families
  in that file, e.g. `.harness-board`, still apply to their hosts). Confirmed as planned
  ("nothing else references it"); recorded so the owner sees the token consequence.

## Live scenario and visual check

- Deterministic surface: the scoped lib run renders both components for real (projection into the
  six regions, drawer open/close/backdrop, visibility combinations, active rail item, badge,
  disabled guard), and the contract gate passes in both modes.
- Visual check, rail: **verified** in the shared Storybook dev server on port 6006 (started by
  another session, reused, never restarted). `Components/Harness/Rail` at 1280px renders the four
  buttons with icon glyphs and the letter fallback, the badge `3` on the badged item, the active
  item in the brand pair (background `bg-primary-50`, text `rgb(91,46,204)`) and the last item
  disabled; at 390px the rail turns `flex-direction: row` with `space-around`, no right border and
  8px horizontal padding. Both readings come from the live computed styles (`getComputedStyle`) of
  the rendered story, not from source.
- Visual check, shell: **verified** after the review-round fixes (computed styles and geometry of
  the rendered stories): `Default` at 1281px is the four-column grid (rail 64 / sidebar 264 / main
  flexible / inspector 336, inspector `static`), at exactly 1280px the three-column grid with the
  inspector fixed overlay, at 1025px a 64px rail, at exactly 1024px a 56px rail, at 769px three
  columns with sidebar/dock visible and the toggle hidden, and at exactly 768px the single column
  topbar/main/rail with sidebar/dock hidden and the toggle visible. The drawer opens from the
  toggle and closes from the close button at 768px (`data-drawer` `open`/`closed`,
  `aria-expanded` follows, inspector `position: fixed`, 336px, backdrop `block` while open and
  removed when closed). `Sidebar hidden` collapses the track at 1200px and 1440px
  (`grid-template-columns` `64px 0px …`, main at x=80). Both `Dark mode` stories render dark (see
  the review-round block). `Inspector hidden` / `Dock hidden` were proven by the specs (state
  attributes + `hidden` class + track slot) but not re-walked in the browser.

## Gates at the implementation HEAD

Re-run in full after the review-round fixes.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-rail.component.spec.ts' --include='**/harness-shell.component.spec.ts' --include='**/harness-rail.stories.spec.ts' --include='**/harness-shell.stories.spec.ts'` | 4 files, 30 tests passed (rail 8, shell 16, story specs 3 + 3); green on every re-run |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 (the earlier `TS2307` errors were the sibling's in-flight `src/gen-ui` moves and cleared when those commits landed) |
| Contract gate (default) | `node .../check-harness-rail-shell-contract.mjs` | `rows 91-92 assigned to this spec`, exit 0 |
| Contract gate (`--contract`) | same, `--contract` | `rows 91-92 assigned to this spec, contract green`, exit 0 |
| Parent roadmap | `node .../check-roadmap.mjs` | `173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`, exit 0 (counts move with the concurrent sessions' rows; the gate compares roadmap and inventory) |

## Concurrency notes (shared checkout)

- A concurrent session reverted the planner's rows 91/92 assignment and this spec's entry-README
  sentence from the working tree mid-run. Both were restored to the planner's exact values and are
  committed at HEAD; nothing else in the shared files was reworded or reordered.
- The shared Storybook browser and dev server on port 6006 are used by the concurrent gen-ui
  session; the browser tab navigation is shared and interrupted two earlier checks. Once that
  session settled, every shell/rail boundary required by the review round was read live (values in
  the review-round block above).
- The S3 commit lost the HEAD ref race against a concurrent session's commit (see the commit note);
  the content is at HEAD under `954e255b`.

## Changed files

```text
src/harness-ui/shell/harness-rail.component.ts                 (deleted, moved)
src/harness-ui/shell/harness-rail.component.spec.ts            (deleted, moved)
src/harness-ui/shell/harness-rail/harness-rail.component.ts
src/harness-ui/shell/harness-rail/harness-rail.component.html
src/harness-ui/shell/harness-rail/harness-rail.component.scss
src/harness-ui/shell/harness-rail/harness-rail.component.spec.ts
src/harness-ui/shell/harness-rail/theme.ts
src/harness-ui/shell/harness-rail/README.md
src/harness-ui/shell/harness-shell.component.ts                (deleted, moved)
src/harness-ui/shell/harness-shell.component.spec.ts           (deleted, moved)
src/harness-ui/shell/harness-shell/harness-shell.component.ts
src/harness-ui/shell/harness-shell/harness-shell.component.html
src/harness-ui/shell/harness-shell/harness-shell.component.scss
src/harness-ui/shell/harness-shell/harness-shell.component.spec.ts
src/harness-ui/shell/harness-shell/theme.ts
src/harness-ui/shell/harness-shell/README.md
src/harness-ui/public-api.ts                                   (lines 1-2 only)
src/harness-ui/README.md                                       (one additive sentence)
src/stories/harness-ui/harness-shell.stories.ts               (MobileDrawer play hooks only)
workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/check-harness-rail-shell-contract.mjs  (two check corrections)
workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/evidence/index.md
workdocs/ai/specs/features/entry-component-contract-port-harness-rail-shell/REPORT.md
```

## Documented symbols (code documentation rule)

- `IHarnessRailTheme`, `harnessRailTheme` (`shell/harness-rail/theme.ts`): new `@module` header,
  interface JSDoc with one `@property` per slot, `@const`/`@type` on the object.
- `IHarnessShellTheme`, `harnessShellTheme` (`shell/harness-shell/theme.ts`): same structure,
  documenting the geometry properties, the breakpoint variants and the modifier/cascade rule.
- `HarnessRailComponent`: class JSDoc updated (theme source, registration, dark palette); new
  members documented (`theme`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`,
  `elementClass`); `activate` kept.
- `HarnessShellComponent`: class JSDoc updated (state attributes, theme source, dark palette);
  `inspectorCloseLabel` gained its missing JSDoc; new members documented (`theme`, `className`,
  `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`); `toggleMobileInspector` and
  `closeMobileInspector` gained theirs.

## Tokens

- planner: not available
- implementer: not available (the harness exposes no token counters for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

- None blocking. The two flagged decisions above (shell state attributes, track-collapse custom
  properties) are recorded in the plan; no i18n catalog is touched because neither component
  translates.
