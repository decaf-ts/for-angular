# REPORT — entry component contract port, harness-ui slice (workspace files tab)

**Base commit:** `bf32c33b1fd4bb7c8457b84024b9c97ebbdf2600` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries row 82's implementation and the rows 83-86 spec folders plus their in-flight documentation edits and the git-ignored `__pycache__`, preserved unchanged by this planning run)

## Cross-reference and owner decision

This is the sixteenth spec of the `entry-component-contract-port` series. The program folder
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
`entry-component-contract-port-harness-graph-canvas-mini/` (row 83, spec written),
`entry-component-contract-port-harness-run-graph-mini-project-settings/` (rows 84-85, spec
written) and `entry-component-contract-port-harness-projects-page/` (row 86, spec written). This
spec takes roadmap row 87, `HarnessWorkspaceFilesTab`
(`ngx-decaf-harness-workspace-files-tab`), re-verified as not ported before choosing: it still
sits flat with no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or `IDecafComponent`.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar". Scope per the
dispatch: only harness-ui and gen-ui entries; the graph editor stays excluded (owner: "nao pow,
nao inclui graph!").

The shared roadmap row 87 is set to
`in spec entry-component-contract-port-harness-workspace-files-tab` in `roadmap.md` (status and
spec column) and in `evidence/inventory.tsv` (the parent gate compares the two files, so both
move together). Row 86 stays the projects-page spec's and row 88 stays `pending` outside this
spec. The roadmap/inventory pair is shared by every slice of the series; this planner does not
commit (no branch, no commit, per the delivery contract).

## Playbook: feature

Route: **spec** via `spec-lean`. One harness-ui component — the workspace files tab — reaches the
component contract in two sequential slices; its theme contract, README, spec migration, story
re-point, evidence and the shared roadmap state ship with it. The task's classification is the
spec route (the program's rules, the sibling specs and the task's delivery list: plan, checks,
report, prompts, frontend prompt, evidence and the contract gate).

## Trace

- Entry surface: `src/harness-ui/public-api.ts:272` exports `HarnessWorkspaceFilesTab` from the
  flat `./workspaces/harness-workspace-files-tab.component` path; no `src/app` file imports or
  hosts the component.
- Current state: single file `src/harness-ui/workspaces/harness-workspace-files-tab.component.ts`
  (437 lines); selector at 31; `OnPush` at 33; imports at 34; host metadata at 35; inline
  template at 36-129; inline styles at 130-244 (16 rule blocks, no media block); class at
  247-437 with `workspaceId` (251), `fileSelected` (273), 11 signals (253-271), the constructor
  effect (275-286), `reload` 288, `load` 293, `activate` 320, `openPreview` 343, `reloadPreview`
  391, `closePreview` 407, `revokeImageUrl` 421 and `goUp` 429. No `theme.ts`, no README, no
  `@Dynamic()`, no `IDecafComponent`.
- Rendered surface: the directory tree with a header path and up button, the no-workspace,
  loading, empty and error states, the entry list (directories navigate, files select), and the
  inline preview section that hosts `ngx-decaf-harness-file-preview`. It reads through
  `HarnessUiApi.workspaceFiles`/`workspaceFile`/`workspaceFileBlob` and the
  `WorkspaceDirectoryEntry`/`WorkspaceDirectoryResult` contracts.
- Styling: `:host` at 132-135 (`display: block` plus the CanvasText text colour); 14 class rules
  and the three-selector focus group; 4 `color-mix` literals (158, 189, 213, 227), 18
  `--dcf-alias-*` references and the CanvasText/Highlight/ActiveText keywords; no off-palette
  hex.
- Hooks: `.harness-workspace-files__*` classes and the `is-directory` state class; two existing
  testids (`workspace-files-preview` at 92, `workspace-files-preview-close` at 100); no ids.
- Spec to migrate: `harness-workspace-files-tab.component.spec.ts` (152 lines, 8 tests;
  `.harness-workspace-files__*` queries, the `is-directory` assertion at 96-98, testing helpers
  imported from the flat `../testing/` path).
- Story: `src/stories/harness-ui/harness-workspace-files-tab.stories.ts` (177 lines, 9 exports;
  `DirectoryNavigation` 47-72 and `FileSelected` 74-94 select `.harness-workspace-files__entry`,
  `__path` and `__up`; `Dark mode` 159-177) and its unchanged 3-test story spec.
- Shared APIs: `src/harness-ui/api/types.ts:579`/`:593`, `harness-api.service.ts:409`/`:417`/`:432`,
  `harnessErrorMessage`, the ported `workspaces/harness-file-preview/` folder (hosted by tag) and
  the testing helpers — all unchanged.
- The contract analog is the delivered same-entry `src/harness-ui/workspaces/harness-file-preview/`
  folder (component, theme, template, scss, README, spec).

## Data shape

One presentational component over one API projection. The tab lists `WorkspaceDirectoryEntry[]`
for the current path, keeps a `string[]` back-stack and the current path, and owns a preview
ledger of six signals (`previewPath`, `previewKind`, `previewText`, `previewImageUrl`,
`previewLoading`, `previewError`); the image object URL is created on demand and revoked on
replace, close and destroy. The port changes neither the shape nor the API calls; only the
storage location (folder), the styling source (theme slots) and the hook surface (testids plus
`dcf-` hooks) change.

## Throughput

- Blocking first steps: none - the flat component builds and its scoped suite is green at the
  planning tree (2 files, 11 tests).
- Independent workstreams: none parallel - one implementer runs the two slices in sequence; S1
  creates `workspaces/harness-workspace-files-tab/` and S2 updates the shared prose, evidence and
  gates.
- Shared mutable state: `src/harness-ui/public-api.ts` (line 272) and `src/harness-ui/README.md`
  (one additive statement) are shared with rows 82-86; every edit is additive on this spec's own
  lines.
- Smallest safe decomposition: one implementer for the two slices - the component, its spec,
  story and README are one coherent contract change.

## Decision

One shape is settled by the owner decision and the repository contract: move the flat component
into its own folder, move markup and styles out, express the look through a component `theme.ts`
(13 scalar slots), add `IDecafComponent` + `@Dynamic()` + the media-service dark toggle, keep
every behavior, signal, method, API call, i18n key and attribute, add the stable testids, and
move the spec and story hooks with it. The implementation admits no second valid shape, so no
proposal subagent was started.

`DECISION FLAGGED FOR REVIEW: one component (row 87) vs pairing rows 87 and 88 — row 88
`HarnessWorkspacesPage` is 1867 lines, above the program's 1144-line solo benchmark (the board
page 1726 and the projects page 1774 took their own specs), so it must take its own spec and
roadmap order keeps row 87 first; pairing them would produce a 2304-line spec against the rule.
Row 88 is the next spec.`

No neighbour gate relaxation was needed: every `check-*.mjs` of the series was scanned on
2026-12-16 and none pins row 87 or a files-tab importer path (the projects-page gate lists row
87 only as a neighbour that must not be assigned to its own spec, which the assignment keeps
true).

## Complexity

**3/10** — a 437-line component with 16 style rules (4 `color-mix`, 18 alias fallbacks) moves
into a folder and is rebuilt on 13 theme slots, gains `IDecafComponent`/`@Dynamic()`/dark-mode
wiring and 12 stable testids; its 8-test spec is migrated (class selectors become testids, the
`is-directory` assertion becomes the `entryDirectory` slot) and extended with theme,
contract-surface and dark-mode tests; the story plays and one `public-api.ts` line are
re-pointed. No stored data, no new dependency, no app consumer and no behavior change.

## Tokens

- planner: not available
- implementer: not available
- reviewer: not available (to be filled by the reviewer)

## Open questions

- None blocking. The single flagged decision is the solo scope above; the `harness.workspaces.preview`
  key stays consumer-owned (entry README line 196), so no i18n catalog is touched.

## Implementation (implementer)

### What was built

- Moved `HarnessWorkspaceFilesTab` into
  `src/harness-ui/workspaces/harness-workspace-files-tab/` with the six contract artifacts:
  component `.ts`, external `.html`, `:host`-only `.scss`, `theme.ts`, the moved `.spec.ts` and
  `README.md`; deleted the two flat files.
- `theme.ts` exposes `IHarnessWorkspaceFilesTabTheme` and `harnessWorkspaceFilesTabTheme`
  (`as const satisfies`) with the 13 scalar slots (`root`, `header`, `path`, `up`, `list`,
  `entry`, `entryDirectory`, `state`, `stateError`, `retry`, `preview`, `previewHeader`,
  `previewPath`), every hook class prefixed `dcf-`; `entryDirectory` repeats every `entry` token
  plus `dcf-harness-workspace-files__entry--directory` and `font-medium`.
- Rebuilt styling with palette utilities and `dark:` counterparts, exact measured geometry
  (30 px up box, 34 px entry minimum, 32 px retry minimum, 0.82 rem state text, 0.72/0.75 rem
  paths, 60 % preview cap, 2 px list gap, 0.5 rem root gap/padding) and the required
  `focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2
  focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400` button outline. All
  `color-mix`, `--dcf-alias-*`, Canvas/Highlight/ActiveText keywords and the old state class are
  gone.
- Template keeps every translated label, role, aria attribute, `aria-hidden` glyph, preview
  path `title` and the hosted `ngx-decaf-harness-file-preview` bindings; it adds the 12 static
  testids beside the 2 existing testids (`workspace-files`, `workspace-files-path`,
  `workspace-files-up`, `workspace-files-state`, `workspace-files-error`,
  `workspace-files-retry`, `workspace-files-list`, `workspace-files-entry`,
  `workspace-files-preview-path`, `workspace-files-preview-state`,
  `workspace-files-preview-error`, `workspace-files-preview-retry`).
- Component carries `@Dynamic()`, implements `IDecafComponent` (`className`, generated `uid`
  `dcf-harness-workspace-files-tab-<random>`, `locale`, `refreshing`, `enableDarkMode`,
  `elementClass`) and toggles `AngularEngineKeys.DARK_PALETTE_CLASS` from
  `NgxMediaService.isDarkModeSignal()` inside `untracked`; `OnPush` stays as declared.
- Spec imports helpers from `../../testing/harness-ui-testing` and `./theme`, selects only
  testids, asserts the directory marker through the `entryDirectory` slot and adds the
  theme-contract (all 13 slots through the DOM from the theme constant),
  `IDecafComponent`-surface and dark-mode tests (11 component tests total, plus the unchanged
  3-test story spec).
- `public-api.ts` line 272 exports the class from the folder path; the story's
  `DirectoryNavigation`/`FileSelected` selectors point at `workspace-files-entry`,
  `workspace-files-path` and `workspace-files-up`; all 9 exports and the closing `Dark mode`
  stay. The component README documents what it is, the consumer API, the API flow and preview
  lifecycle, the data-testid contract, the translation keys, gotchas and the scoped spec
  command. The entry README adds one statement naming `HarnessWorkspaceFilesTab` among the
  `theme.ts`-converted components, keeping the remaining-inline parity sentence unchanged.

### Data shape

Unchanged. The tab still consumes `WorkspaceDirectoryResult`/`WorkspaceDirectoryEntry` from
`HarnessUiApi.workspaceFiles`, `workspaceFileBlob` and `workspaceFile`; no API type, service,
fixture or catalog changed.

### Reference Map

- Target: `src/harness-ui/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.ts:55`
  (`@Dynamic()`), `:61` (`templateUrl`), `:62` (`styleUrl`), `:65` (`implements IDecafComponent`),
  `:67` (`protected readonly theme`), `:74`, `:76`, `:78`, `:80`, `:82` (contract inputs/models),
  `:109` (`elementClass`), `:111-120` (constructor effects); template
  `harness-workspace-files-tab.component.html:1` (`[class]="elementClass()"`), `:42`
  (`[ngClass]` entry/entryDirectory), `:56-83` (preview); theme
  `theme.ts:61` (`root`), `:68` (`entryDirectory`), `:77` (`previewPath`); spec
  `harness-workspace-files-tab.component.spec.ts:46` (`expectSlotRendered`), `:226` (theme
  contract), `:255` (component contract).
- Analog: `src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.ts:346`
  (`@Dynamic()`), `:352` (`templateUrl`), `:353` (`styleUrl`), `:355`
  (`implements IDecafComponent`), `:357` (`theme`), `:370`, `:372`, `:374`, `:376`, `:378`
  (contract members), `:384` (`elementClass`), `:387-390` (dark effect with `untracked`);
  `harness-file-preview/theme.ts:92`/`:120`/`:139` (interface, const, `as const satisfies`);
  `harness-file-preview.component.scss` (`:host` only, `display: flex` analog);
  `harness-file-preview.component.html:1` (`[class]="elementClass()"`); spec
  `harness-file-preview.component.spec.ts:69-82` (media provider), `:86-92`
  (`expectSlotRendered`), `:214-303` (theme, contract, dark) and `:101`
  (`../../testing/harness-ui-testing` pattern).
- Kit primitives: native `button`/`ul`/`li`/`section`/`header`, `DcfTranslatePipe`,
  `HarnessFilePreviewComponent` hosted by tag; no new primitive or shared stylesheet.
- Tokens/rules applied: `tailwind.scss` palette utilities (`gray-*`, `white`, `primary-*`,
  `error-*`), `decaf-angular-styling` `dcf-` selector prefix, palette + `dark:` pairs, button
  focus-visible outline (no text-field focus pattern — no text input), `decaf-angular-component`
  `CommonModule` for `ngClass`, theme.ts contract, README, no `src/lib` relative imports.
- Shared contracts read unchanged: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`),
  `src/lib/services/media/media.service.ts:39`/`:812` (`NgxMediaService`, `toggleClass`),
  `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`), `src/harness-ui/testing/harness-ui-testing.ts:118`/`:151`/`:168`/`:199`/`:256`.

### Deviations

- The `preview` slot carries the palette surface pair `bg-white dark:bg-white/[0.03]` (AC 5)
  where the old stylesheet had a transparent preview; geometry (top border, 0.5 rem gap and
  top padding, 60 % cap) is unchanged.
- The error block uses `text-error-700 dark:text-error-400` (board-page precedent) for AA
  contrast on the light surface; the old rule used the platform danger keyword.
- The original `.harness-workspace-files__error`/message `opacity` cue became the muted
  `text-gray-500 dark:text-gray-400` pairing, as AC 5 requires.
- `CommonModule` is imported for `[ngClass]` per the component skill (the projects-page analog
  does the same); no other import pattern changed.

### Flagged decisions

- No new blocking decision. The planner's solo-scope decision above stands. The preview
  surface pairing and `error-700` choice are recorded under Deviations; both follow AC 5 and
  the delivered harness-ui conventions.

### Live scenario / visual check (prose only, no screenshots — `POLICY.md`, 2026-12-16)

Reused the Storybook dev server already listening on `http://localhost:6006` (did not start or
stop a server). In the iframe stories:

- `Components/Harness/Workspace Files Tab` / Default rendered the root with
  `dcf-harness-workspace-files` and the external slot classes, the path `.`, the entries list
  and the `workspace-files-*` testids; clicking `README.md` opened the markdown preview
  (`workspace-files-preview` with the file text) and the close button removed it; the only
  console error was the server's `/favicon.ico` 404.
- `DirectoryNavigation` play navigated into `docs`, opened the `runbook.md` preview and clicked
  the up button back to `.`; `FileSelected`/close behaviour matched.
- `Dark mode` story rendered with `dcf-palette-dark` on `documentElement` and the component host,
  dark palette text visible; no component console errors.
- Not separately walked at a 390 px viewport in this run; layout is single-column flex and the
  story shell was not resized. Keyboards/focus were verified through the rendered
  `focus-visible` classes in the slot contract and the axe spec, not a manual tab walk.

### Gates and check results at the reviewed HEAD

| Gate | Result |
| --- | --- |
| Scoped lib unit (`test:fast` with the two spec globs + story spec) | 2 files, 14 tests passed (component 11, story 3), 4.70 s |
| `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Contract gate default mode | `check-harness-workspace-files-tab-contract: row 87 assigned to this spec`, exit 0 |
| Contract gate `--contract` | `check-harness-workspace-files-tab-contract: row 87 assigned to this spec, contract green`, exit 0 |
| Parent roadmap gate | `check-roadmap: 173 rows, 48 ported, 54 pending, 3 done, 31 in spec, 37 excluded`, exit 0 |

Every proof in `checks.md` is runnable and green at this HEAD; the evidence index records the
real output lines.

### Difficulties

- The repository pre-commit hook runs `graphify update` and stages `graphify-out/`, so the S1
  commit also includes the generated `graphify-out/GRAPH_REPORT.md` and
  `graphify-out/graph.json` changes; the hook was not bypassed.
- The local `decaf-angular-*` skills are not resolvable through the `Skill` tool in this host;
  their `SKILL.md` files were read directly per the fallback rule.

### Changed files

- `src/harness-ui/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.ts` (new)
- `src/harness-ui/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.html` (new)
- `src/harness-ui/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.scss` (new)
- `src/harness-ui/workspaces/harness-workspace-files-tab/theme.ts` (new)
- `src/harness-ui/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.spec.ts` (new)
- `src/harness-ui/workspaces/harness-workspace-files-tab/README.md` (new)
- `src/harness-ui/workspaces/harness-workspace-files-tab.component.ts` (deleted)
- `src/harness-ui/workspaces/harness-workspace-files-tab.component.spec.ts` (deleted)
- `src/harness-ui/public-api.ts` (line 272 folder export only)
- `src/stories/harness-ui/harness-workspace-files-tab.stories.ts` (two plays' selectors)
- `src/harness-ui/README.md` (one additive statement)
- `workdocs/ai/specs/features/entry-component-contract-port-harness-workspace-files-tab/evidence/index.md`
- `workdocs/ai/specs/features/entry-component-contract-port-harness-workspace-files-tab/REPORT.md`

### Documented symbols

- `IHarnessWorkspaceFilesTabTheme` and `harnessWorkspaceFilesTabTheme` (`theme.ts`, JSDoc module,
  interface, properties and const).
- `HarnessWorkspaceFilesTab` class and its public signals/methods (`component.ts`, moved JSDoc
  kept current with the external template, theme slots and media-service dark palette).
- The moved component spec module JSDoc updated for the new contract coverage.
- Component README added; entry README statement added.

### Commit log (local only, no push)

- S1: `0e89d536` `DECAF-26 refactor(harness-ui): move workspace files tab to the component contract` — body `Spec: entry-component-contract-port-harness-workspace-files-tab, slice 1 of 2`, `Status: in progress`.
- S2: pending at report write time — `DECAF-26 docs(harness-ui): record the workspace files tab contract evidence`, body `Spec: entry-component-contract-port-harness-workspace-files-tab, slice 2 of 2`, `Status: in review`.
