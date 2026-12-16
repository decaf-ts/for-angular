# REPORT — entry component contract port, harness-ui slice (command palette and breadcrumb)

**Base commit:** `373599a2a60a24922339c8b48e336c26357522dc` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries the sibling rows 80-82 implementations, the rows 83-88 spec folders and their in-flight documentation edits, and the git-ignored `__pycache__`, preserved unchanged by this planning run)

## Cross-reference and owner decision

This is the seventeenth spec of the `entry-component-contract-port` series. The program folder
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
`entry-component-contract-port-harness-board-page/` (row 82, implementing),
`entry-component-contract-port-harness-graph-canvas-mini/` (row 83), 
`entry-component-contract-port-harness-run-graph-mini-project-settings/` (rows 84-85),
`entry-component-contract-port-harness-projects-page/` (row 86),
`entry-component-contract-port-harness-workspace-files-tab/` (row 87) and
`entry-component-contract-port-harness-workspaces-page/` (row 88, all specs written). This spec
takes roadmap rows 89 and 90, `HarnessCommandPaletteComponent`
(`ngx-decaf-harness-command-palette`) and `HarnessBreadcrumbComponent`
(`ngx-decaf-harness-breadcrumb`), re-verified as not ported before choosing: both still carry
inline templates and styles, no `theme.ts`, no README, no `@Dynamic()`, no `IDecafComponent`, and
the breadcrumb still sits flat in `shell/`.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar". Scope per the
dispatch: only harness-ui and gen-ui entries; the graph editor stays excluded (owner: "nao pow,
nao inclui graph!").

The shared roadmap rows 89 and 90 are set to
`in spec entry-component-contract-port-harness-command-palette-breadcrumb` in `roadmap.md` (status
and spec column) and in `evidence/inventory.tsv` (the parent gate compares the two files, so both
move together). Row 88 stays the workspaces-page spec's and row 91 stays `pending` outside this
spec. The roadmap/inventory pair is shared by every slice of the series; this planner does not
commit (no branch, no commit, per the delivery contract).

## Playbook: feature

Route: **spec** via `spec-lean`. Two harness-ui components — the command palette and the
breadcrumb — reach the component contract in three sequential slices; their theme contracts,
READMEs, spec migrations, story hooks, evidence and the shared roadmap state ship with them. The
task's classification is the spec route (the program's rules, the sibling specs and the task's
delivery list: plan, checks, report, prompts, frontend prompt, evidence and the contract gate).

## Trace

- Entry surface: `src/harness-ui/public-api.ts:3` exports `HarnessBreadcrumbComponent` from the
  flat `./shell/harness-breadcrumb.component` path (moves) and `:4` exports
  `HarnessCommandPaletteComponent` from its folder path (unchanged). The palette's only in-repo
  consumer is the demo page `src/app/pages/harness/command-palette/command-palette.page.ts:11`,
  which imports the class from the same path and hosts it by tag; the breadcrumb has no app
  consumer.
- Current state, palette: single file
  `src/harness-ui/command-palette/harness-command-palette.component.ts` (415 lines; selector 41;
  `OnPush` 43; inline template 44-97; inline styles 98-194 with 14 blocks and no media block;
  class 196-415) with the module id counter at 19 and the `instanceId` at 199; the ids feed
  `listId` (224) and `optionId` (264). No `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or
  `IDecafComponent`.
- Current state, breadcrumb: single file `src/harness-ui/shell/harness-breadcrumb.component.ts`
  (130 lines; selector 22; `OnPush` 24; inline template 25-50; inline styles 51-109 with 8 blocks
  and no media block; class 111-130), flat inside the shared `shell/` folder next to the rail and
  shell components.
- Rendered surface, palette: a fixed backdrop plus a modal dialog with the search combobox, the
  filtered listbox of commands (label, optional category, optional shortcut) and the empty item;
  keyboard model ArrowUp/Down with wrap, Home/End, Enter, Escape; document Cmd/Ctrl+K toggle;
  options carry `aria-selected`/`aria-disabled` and per-instance ids referenced by
  `aria-activedescendant`.
- Rendered surface, breadcrumb: a labelled `nav` with an ordered list; items render as anchors
  when they carry `href`, as buttons otherwise; an explicit or trailing current item renders as a
  `<span aria-current="page">`; `aria-hidden` separators sit between items; `select` prevents the
  default and emits `navigate`.
- Styling, palette: `:host { display: contents }` plus 13 class rules; 10 `color-mix` literals,
  29 `--dcf-alias-*` references, 11 CanvasText and 2 Highlight keywords; no off-palette hex.
- Styling, breadcrumb: `:host { display: block; min-width: 0 }` plus 7 class rules; 3 `color-mix`
  literals, 9 `--dcf-alias-*` references, 5 CanvasText and 1 Highlight keyword; no off-palette hex.
- Hooks: `.harness-palette__*` with the `is-active` state class and `.harness-breadcrumb__*`; no
  testid in either component.
- Specs to migrate: the palette spec (246 lines, 10 tests; class queries and a `PLATFORM_ID`
  provider) and the breadcrumb spec (106 lines, 6 tests; class queries).
- Stories: the palette story (114 lines, 9 exports, `Filter`/`Keyboard`/`Dismiss` plays selecting
  the old classes, closing `Dark mode`) and the breadcrumb story (93 lines, 6 exports, closing
  `Dark mode`, no plays), each with a 3-test story spec.
- The contract analog is the delivered same-entry overlay `chat/harness-rewind-confirm/` (dialog,
  backdrop, theme slots, testids, `IDecafComponent`/dark wiring) and the delivered
  `workspaces/harness-file-preview/` (theme contract and spec patterns).

## Data shape

Two presentational components over caller-supplied arrays. The palette keeps the caller's
`HarnessCommand[]` and owns only the query and active index; the breadcrumb renders the caller's
`HarnessBreadcrumbItem[]` and emits the selected item. The port changes neither the shapes nor the
API calls; only the storage location (breadcrumb folder), the styling source (theme slots) and the
hook surface (testids plus `dcf-` hooks) change, and the palette ids move from a module counter to
the `uid` input for per-instance uniqueness.

## Throughput

- Blocking first steps: none - the scoped lib suite, the app suite, lint and both typechecks are
  green at the planning tree (a first spec-typecheck run raced a sibling edit in
  `run-graph-mini.component.spec.ts`; the re-run at the same tree is clean, so no detached
  worktree baseline was needed).
- Independent workstreams: none parallel - one implementer runs the three slices in sequence; S1
  owns `command-palette/`, S2 owns `shell/harness-breadcrumb/`, S3 the shared prose, evidence and
  gates.
- Shared mutable state: `src/harness-ui/public-api.ts` (breadcrumb line 3; palette line 4 stays)
  and `src/harness-ui/README.md` (two additive statements) are shared with rows 76-88; every edit
  is additive on this spec's own lines.
- Smallest safe decomposition: one implementer for the three slices - each component, its spec,
  story and README is one coherent contract change.

## Decision

One shape is settled by the owner decision and the repository contract: keep the palette in its
existing folder and move the breadcrumb into its own folder, move markup and styles out, express
the looks through component `theme.ts` files (palette 11 scalar slots, breadcrumb 6), add
`IDecafComponent` + `@Dynamic()` + the media-service dark toggle, derive the palette ids from
`uid()`, keep every behavior, input, output, method and default, add 15 stable testids, and move
the specs, the palette plays and the palette demo page spec's selectors with them. The
implementation admits no second valid shape, so no proposal subagent was started.

`DECISION FLAGGED FOR REVIEW: re-point the palette demo page spec's selectors (outside the entry
at src/app/pages/harness/command-palette/command-palette.page.spec.ts) vs leave it selecting the
removed .harness-palette__* classes — the contract port renames the internal hooks, so the
consumer spec must move to the stable testids to keep the app suite green; the demo page itself
stays untouched.`

No neighbour gate relaxation was needed: every `check-*.mjs` of the series was scanned and run on
2026-12-16 and none pins row 89, row 90 or a palette/breadcrumb importer path (the workspaces-page
gate lists row 89 only as a neighbour that must not be assigned to its own spec, which the
assignment keeps true).

## Baseline gates at the planning tree

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/command-palette/harness-command-palette.component.spec.ts' --include='**/shell/harness-breadcrumb.component.spec.ts' --include='**/harness-command-palette.stories.spec.ts' --include='**/harness-breadcrumb.stories.spec.ts'` | 4 files, 22 tests passed (palette 10, breadcrumb 6, stories 3 + 3); 4.39 s |
| App suite | `npm run test:app` | 75 files, 439 tests passed (the palette demo page spec included); 24.67 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 (a first run failed on the sibling `run-graph-mini.component.spec.ts` mid-edit; the re-run is clean) |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 |
| Parent roadmap (after the rows 89/90 assignment) | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 60 pending, 3 done, 25 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb/check-harness-command-palette-breadcrumb-contract.mjs` | `rows 89-90 assigned to this spec`, exit 0 |
| New spec contract | same command `--contract` | expected RED before the implementation - exit 1, 22 errors: both folders lack `.html`/`.scss`/`theme.ts`/README, the palette keeps inline template/styles and lacks `@Dynamic()`/`IDecafComponent`, the breadcrumb sits flat, `public-api.ts` exports the flat path, the demo page spec selects the old classes, and the entry README does not name the components |
| Sibling gates | every `check-*.mjs` of the series in default mode | 16 sibling gates green after the rows 89/90 assignment (rows 1-2, 4-13, 76-88 and this spec) |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb --root .` | 0 error(s), 0 warning(s), exit 0 |

## Complexity

**4/10** — a 415-line overlay component and a 130-line trail component move onto 17 theme slots,
gain `IDecafComponent`/`@Dynamic()`/dark-mode wiring and 15 stable testids; the palette's ids move
to `uid()`, its 10-test spec is migrated to testids and extended with theme, contract-surface and
dark-mode tests, its three plays and the demo page spec's selectors are re-pointed; the 6-test
breadcrumb spec moves folder and is extended the same way. No stored data, no new dependency, no
behavior change.

## Tokens

- planner: not available
- implementer: not available
- reviewer: not available (to be filled by the reviewer)

## Open questions

- None blocking. The single flagged decision is the demo page spec's selector re-point above; no
  i18n catalog is touched because neither component translates.

## Implementation (S1-S3)

Implemented 2026-12-16 on branch `newForAngularMigrations`, three slices committed separately:
S1 `b8c4c08` (palette), S2 `a303307` (breadcrumb), S3 (entry README, evidence and this report).

### What was built

- **S1, `HarnessCommandPaletteComponent`.** The inline template and `:host` block moved to
  `harness-command-palette.component.html`/`.scss`; `theme.ts` carries `IHarnessCommandPaletteTheme`
  and `harnessCommandPaletteTheme` with the 11 scalar slots. The dialog binds `elementClass()`
  (root slot + caller classes), the option picks `option`/`optionActive` through one `[ngClass]`,
  and every colour is a palette utility with its `dark:` counterpart. The 9 static testids,
  `@Dynamic()`, the `IDecafComponent` members, the media-service dark toggle inside `untracked`
  and the uid-derived `listId`/`optionId` are in place; the module counter and `is-active` class
  are gone. The spec (10 behavior tests kept) gained theme-contract, uid-id, contract-surface and
  dark-mode tests; the story plays and the demo page spec select the testids; the palette README
  documents the API, behavior, testids, English defaults and gotchas.
- **S2, `HarnessBreadcrumbComponent`.** The flat component and spec moved into
  `src/harness-ui/shell/harness-breadcrumb/`; the template/`:host` block moved out; `theme.ts`
  carries `IHarnessBreadcrumbTheme` and `harnessBreadcrumbTheme` with the 6 scalar slots. The nav
  binds `elementClass()`, the link slot serves the anchor and the button branch, the 6 static
  testids and the aria wiring are kept. `@Dynamic()`, `IDecafComponent` and the dark toggle were
  added; the spec (6 behavior tests kept) gained theme-contract, contract-surface and dark-mode
  tests; `public-api.ts:3` exports the folder path; the breadcrumb README is written.
- **S3.** The entry `src/harness-ui/README.md` names both components among the `theme.ts`-converted
  screens (two additive lines, the remaining-inline statement untouched), the evidence block above
  records every gate at the reviewed HEAD, and this report carries the implementation record.

### Deviations from the plan

- `theme.ts` class strings are new values (AC 4 mandates the palette mapping and exact geometry);
  the `option` slot relies on the dialog root's inherited `text-gray-900 dark:text-white` so
  `optionActive` can literally repeat every base class of `option` and add the brand pair without
  two competing colour utilities on one element.
- The palette template binds the root slot on the dialog (`data-testid="command-palette"`), the
  component's only rendered root when open; there is no extra wrapper element.
- The contract gate matches the breadcrumb anchor branch with the literal `<a ` substring, so the
  anchor opening tag sits on one template line (formatting only, no DOM change).
- No `OnPush` was added or removed (both components already declared it); no i18n key was added;
  no `src/app` production file changed (only the palette demo page spec).

### Difficulties

- The first Storybook iframe load failed with `ERR_NETWORK_CHANGED` while the running dev server
  recompiled after the edits; a reload rendered both component stories.
- The shared Playwright/browser session was used concurrently by another run of this checkout, so
  long interaction scripts were split into one navigate + one evaluation per story.
- The repository pre-commit hook runs `graphify update` and stages `graphify-out/graph.json` and
  `graphify-out/GRAPH_REPORT.md` into the commit (its documented job in `AGENTS.md`/`lefthook.yml`);
  both slice commits therefore carry the graph refresh besides the listed paths.

### Flagged decisions

- `DECISION FLAGGED FOR REVIEW: re-point the palette demo page spec's selectors (outside the entry
  at src/app/pages/harness/command-palette/command-palette.page.spec.ts) vs leave it selecting the
  removed .harness-palette__* classes — the contract port renames the internal hooks, so the
  consumer spec must move to the stable testids to keep the app suite green; the demo page itself
  stays untouched.` (planner flag, approved before the run, executed as written)
- `DECISION FLAGGED FOR REVIEW: the option slot inherits the dialog text palette instead of
  repeating text-gray-900 dark:text-white vs holding the text pair on every option row — the
  root already carries the primary text pair, and optionActive must repeat every base class of
  option and add the brand pair; repeating the base text colour would put two colour utilities on
  the active row and let compiled CSS order decide.`
- `DECISION FLAGGED FOR REVIEW: the two slice commits carry the graphify-out refresh staged by the
  repository pre-commit hook vs committing only the listed paths — the hook is mandatory and must
  not be bypassed; the graph files were not edited by the implementer.`

### Proofs at the reviewed HEAD

| Proof | Result |
| --- | --- |
| Scoped lib unit (`npm run test:fast -- --include=...` 4 files) | `Test Files 4 passed (4)`, `Tests 29 passed (29)` (palette 14, breadcrumb 9, stories 3+3), 4.42 s, exit 0 |
| App unit (`npm run test:app`) | `Test Files 75 passed (75)`, `Tests 439 passed (439)`, 20.27 s, exit 0 |
| Lint (`rtk proxy npm run lint`) | `All files pass linting.`, exit 0 |
| Spec typecheck (`npx tsc -p tsconfig.spec.json --noEmit`) | `TypeScript: No errors found`, exit 0 |
| Lib typecheck (`npx tsc -p tsconfig.lib.json --noEmit --sourceMap`) | `TypeScript: No errors found`, exit 0 |
| Contract gate default | `check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec`, exit 0 |
| Contract gate `--contract` | `check-harness-command-palette-breadcrumb-contract: rows 89-90 assigned to this spec, contract green`, exit 0 |
| Parent roadmap gate | `check-roadmap: 173 rows, 48 ported, 48 pending, 3 done, 37 in spec, 37 excluded`, exit 0 |

The gate went from the planner's red baseline (22 errors in `--contract`) to green; default mode
stayed green.

### Changed files

- `src/harness-ui/command-palette/harness-command-palette.component.ts` (rewritten, contract)
- `src/harness-ui/command-palette/harness-command-palette.component.html` (new)
- `src/harness-ui/command-palette/harness-command-palette.component.scss` (new)
- `src/harness-ui/command-palette/harness-command-palette.component.spec.ts` (migrated and extended)
- `src/harness-ui/command-palette/theme.ts` (new)
- `src/harness-ui/command-palette/README.md` (new)
- `src/harness-ui/shell/harness-breadcrumb/harness-breadcrumb.component.ts` (new, from flat)
- `src/harness-ui/shell/harness-breadcrumb/harness-breadcrumb.component.html` (new)
- `src/harness-ui/shell/harness-breadcrumb/harness-breadcrumb.component.scss` (new)
- `src/harness-ui/shell/harness-breadcrumb/harness-breadcrumb.component.spec.ts` (new, from flat)
- `src/harness-ui/shell/harness-breadcrumb/theme.ts` (new)
- `src/harness-ui/shell/harness-breadcrumb/README.md` (new)
- `src/harness-ui/shell/harness-breadcrumb.component.ts` (deleted after the move)
- `src/harness-ui/shell/harness-breadcrumb.component.spec.ts` (deleted after the move)
- `src/harness-ui/public-api.ts` (line 3 folder export; the palette line 4 stayed)
- `src/harness-ui/README.md` (two additive contract lines)
- `src/stories/harness-ui/harness-command-palette.stories.ts` (the three play selectors)
- `src/app/pages/harness/command-palette/command-palette.page.spec.ts` (testid selectors; page untouched)
- `workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb/evidence/index.md` (implementation gate block)
- `workdocs/ai/specs/features/entry-component-contract-port-harness-command-palette-breadcrumb/REPORT.md` (this report)
- `graphify-out/GRAPH_REPORT.md`, `graphify-out/graph.json` (staged by the repository pre-commit hook; flagged)

### Documented symbols

- `IHarnessCommandPaletteTheme`, `harnessCommandPaletteTheme` in
  `command-palette/theme.ts` (new JSDoc with every `@property`).
- `IHarnessBreadcrumbTheme`, `harnessBreadcrumbTheme` in `shell/harness-breadcrumb/theme.ts`
  (new JSDoc with every `@property`).
- `HarnessCommandPaletteComponent` class JSDoc updated (theme, uid-derived ids, dark palette);
  `listId` and `optionId` JSDoc updated for the `uid` derivation; every other member JSDoc kept.
- `HarnessBreadcrumbComponent` class JSDoc updated (theme, dark palette); `items`, `label`,
  `navigate` and `select` JSDoc kept.

### Frontend report

**Reference Map**

- Target: `src/harness-ui/command-palette/harness-command-palette.component.ts:1`,
  `src/harness-ui/shell/harness-breadcrumb/harness-breadcrumb.component.ts:1`.
- Analog: `src/harness-ui/chat/harness-rewind-confirm/harness-rewind-confirm.component.ts:51-60`
  (`@Dynamic()`, `templateUrl`/`styleUrl`, `implements IDecafComponent`), `:93-111` (the
  `IDecafComponent` members and `elementClass`), `:126-130` (media-service dark effect inside
  `untracked`); `harness-rewind-confirm.component.html:1-15` (backdrop and dialog testids);
  `src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.ts:346-392`;
  spec patterns `harness-file-preview.component.spec.ts:69-92` (media provider,
  `expectSlotRendered`) and `:214-303` (theme contract, surface, dark mode).
- Kit primitives: native dialog/combobox/listbox/option elements and native nav/ol/li/a/button/
  span elements kept; no library primitive replaces them and no new global stylesheet was added.
- Styles and tokens inherited: text-field focus pattern and palette pairs from
  `workdocs/ai/skills/decaf-angular-styling/SKILL.md:65-96`; `dcf-` hook prefix rule `:25`;
  theme/README/`IDecafComponent` rules from
  `workdocs/ai/skills/decaf-angular-component/SKILL.md:41-58` and the uid-derived id rule `:136`.
- Gaps: none.

**Deviations from the analog:** the palette and breadcrumb keep their proven native structure
instead of the analog's `ngx-decaf-button` actions (they have no actions), and the palette's
`elementClass` lands on the dialog rather than a wrapper section (there is no wrapper).

**Quality checklist:** no reflex decoration (verified - the list and the trail are the identity);
states (verified - palette open/closed, empty query, filtered, no match, active option, disabled
command; breadcrumb anchors, buttons, explicit current, single item, empty trail, long content);
accessibility (verified - dialog/combobox/listbox/option roles and aria wiring, labelled nav,
`aria-current`, `aria-hidden` separators and backdrop, visible focus indicators, muted-text AA
pair tested by the DOM assertions; axe not re-run for these two components because the gate and
the deterministic specs are the program evidence).

**Visual check:** checked in the Storybook dev server already listening on port 6006 (reused, one
server): `Components/Harness/Command Palette` renders light with the 640 px dialog at `top: 48px`,
`z-index: 1001`, the brand active row and the focused input; in `Dark mode` the dialog renders
gray-900 with white text, gray-700 border, the dark brand active row and the dark input surface.
The `Filter` play filters to `New Ops session`, the `Keyboard` play selects and closes, the
`Dismiss` play closes on Escape, and the disabled story renders `aria-disabled="true"` with
`opacity: 0.45` and `cursor: not-allowed`. `Components/Harness/Breadcrumb` renders the anchor
trail at 13 px with the 18ch/32ch caps, `aria-current="page"` and two `aria-hidden` separators; the
`Buttons` story renders both entries as `<button>`; `Dark mode` renders gray-400 links/separators
and white current text. No screenshot was produced or stored (`POLICY.md`, 2026-12-16).
