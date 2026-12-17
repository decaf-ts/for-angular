# Entry component contract port — harness-ui slice: workspace files tab

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap row 87 of the shared `entry-component-contract-port` inventory, the
`HarnessWorkspaceFilesTab` (`ngx-decaf-harness-workspace-files-tab`, added 2026-12-09 in
`590cdd72`), the first `pending` in-scope row in roadmap order after row 86:

- 437 lines at `src/harness-ui/workspaces/harness-workspace-files-tab.component.ts`: selector at
  31, `OnPush` already declared at 33, imports `[DcfTranslatePipe, HarnessFilePreviewComponent]`
  at 34, `host: { class: 'harness-workspace-files' }` at 35, inline template at 36-129 (94
  lines), inline styles at 130-244 (115 lines, 16 rule blocks: `:host`, 14 class rules and the
  three-selector focus group; no media block), the `eslint-disable` comment at 246 and the class
  at 247-437. One input (`workspaceId` 251, default `null`), one output (`fileSelected` 273),
  11 signals (253-271), the constructor effect at 275-286 and the destroy hook at 276, the
  public methods `reload` 288, `load` 293, `activate` 320, `openPreview` 343, `reloadPreview`
  391, `closePreview` 407 and `goUp` 429, and the private `revokeImageUrl` 421. No `theme.ts`,
  no README, no `@Dynamic()`, no `IDecafComponent`; hooks are the `.harness-workspace-files__*`
  classes and the `is-directory` state class; two existing testids
  (`workspace-files-preview` 92, `workspace-files-preview-close` 100) and no ids. No
  off-palette hex; 4 `color-mix` literals (158, 189, 213, 227), 18 `--dcf-alias-*` references
  and the CanvasText (134, 158, 189, 213, 227), Highlight (197) and ActiveText (207) keywords.
- 437 lines is below the program's 1144-line solo benchmark. Row 88 (`HarnessWorkspacesPage`)
  is 1867 lines, above it, so it takes its own spec and this spec is files-tab only (flagged in
  `REPORT.md`; roadmap order keeps row 87 first).
- Its unchanged dependencies are the already-ported `workspaces/harness-file-preview/` (row 1,
  delivered `7c764585`), hosted by tag with `[path]`, `[kind]`, `[text]` and `[imageUrl]` plus
  the exported `filePreviewKind`/`HarnessFilePreviewKind`; `HarnessUiApi.workspaceFiles`
  (`harness-api.service.ts:417`), `workspaceFile` (`:432`) and `workspaceFileBlob` (`:409`);
  `harnessErrorMessage` (`api/errors.ts`); and the contracts `WorkspaceDirectoryEntry`
  (`api/types.ts:579`) and `WorkspaceDirectoryResult` (`:593`). Its spec (152 lines / 8 tests)
  passes today, and its story (177 lines / 9 exports with the closing `Dark mode`) plus its
  3-test story spec are green.

It cannot be themed through the shared class-slot contract, registered through the decaf dynamic
registry, or follow the media service's dark palette like every other contract-compliant
component; its spec selects `.harness-workspace-files__*` classes, its story's
`DirectoryNavigation` and `FileSelected` plays select the same classes, and the `is-directory`
state class breaks the `dcf-` selector rule.

When this ships, the files tab lives in its own folder with the six contract artifacts, its look
comes from `theme.ts` slots with palette-only Tailwind classes in light and dark, it registers
and reacts to the dark palette like the rest of the library, its spec selects stable testids and
proves the theme through the DOM, its story keeps every export with the closing `Dark mode`, the
entry re-exports it from the folder, and its README documents the API, behavior rules and
gotchas.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in
every harness-ui slice delivered or in flight before this one (`workspaces/harness-file-preview/`,
`chat/harness-rewind-confirm/`, `chat/session-activities/`,
`providers/harness-provider-manager/`, `memory/` + `recovery/`, `chat/harness-decisions/` +
`chat/harness-plan-table/`, `projects/harness-scoped-credentials/` +
`projects/harness-scoped-integrations/`, `projects/harness-workspace-picker/`, `studio/`,
`workflow/`, `board/` and `graph/graph-canvas/`): external template and styles, `theme.ts` class
slots, `IDecafComponent`, `@Dynamic()`, README and the canonical story with the closing
`Dark mode` story. The closest analog is the delivered `workspaces/harness-file-preview/` folder
(same entry, same area, same child relationship). No new abstraction is introduced. The rules
that change an outcome stay in the component class: the directory load on `workspaceId` change,
the back-stack navigation, the preview kind selection, the blob/text fetch split and the image
object-URL lifecycle.

1. `HarnessWorkspaceFilesTab` (exists) renders through
   `harness-workspace-files-tab/harness-workspace-files-tab.component.html` (new), which binds
   the slots of `harness-workspace-files-tab/theme.ts` (new) and the `elementClass()` root
   string.
2. `harness-workspace-files-tab/harness-workspace-files-tab.component.scss` (new) holds only
   the current `:host` block (`display: block`; the `--dcf-alias-text-primary`/CanvasText colour
   moves into the root slot).
3. `src/harness-ui/public-api.ts` (exists) re-exports the class from its folder path.
4. out: the same selector, the same input/output surface, the same `HarnessUiApi` calls, the
   same DOM structure, roles, aria attributes, labels and `harness.workspaces.*`/
   `harness.common.*` translation keys; the additive testids and the `dcf-` hook classes are the
   new hook surface. The `is-directory` state class becomes the `entryDirectory` theme slot
   carrying the `dcf-` hook.

```mermaid
flowchart LR
    A["HarnessWorkspaceFilesTab (exists)"] --> B["harness-workspace-files-tab/harness-workspace-files-tab.component.html (new)"]
    B --> C["harness-workspace-files-tab/theme.ts (new)"]
    A --> D["harness-workspace-files-tab/harness-workspace-files-tab.component.scss (new)"]
    A --> E["HarnessFilePreviewComponent (exists, ported)"]
    A --> F["HarnessUiApi + harnessErrorMessage + api/types (exists, unchanged)"]
    G["src/harness-ui/public-api.ts (exists)"] --> A
    H["stories/harness-ui/harness-workspace-files-tab.stories.ts (exists)"] --> A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - the selector, the `workspaceId` input, the `fileSelected` output, every signal and method, the DOM order, roles, aria wiring, labels and i18n keys keep their names and behavior; only the file location, the styling source and the hook surface change |
| stored data | nothing to migrate - the tab reads `WorkspaceDirectoryEntry`/`WorkspaceDirectoryResult` through `HarnessUiApi.workspaceFiles`/`workspaceFile`/`workspaceFileBlob`; no shape changes |
| readers | `src/harness-ui/public-api.ts` re-exports the class from its folder path; the moved spec and the story select the new testids instead of the old classes; the story keeps its 9 exports and the closing `Dark mode` |

Data: none - the tab renders authority projections from the workspace API; the only stored
shapes are the API contracts in `src/harness-ui/api/types.ts`, which do not change.

## Surface

None - nothing is consumed outside: no route, service, fetch or persisted shape is added. The
selector `ngx-decaf-harness-workspace-files-tab`, the exported class name, the `workspaceId`
input, the `fileSelected` output and the rendered keys keep their names and types. The only
public-contract detail that moves is the module path of the class, which the entry re-exports
unchanged and every in-repo importer updates in the same slice; the additive testids and the
`dcf-` hook classes are the new hook surface.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts`
pattern, `@Dynamic()`, `IDecafComponent`, the secondary entry and the stable-testid convention
already exist in the repository.

## Slices

Two slices, each independently verifiable and committed separately.

1. **S1 - `HarnessWorkspaceFilesTab` contract (criteria 1-9).** Move
   `src/harness-ui/workspaces/harness-workspace-files-tab.component.{ts,spec.ts}` into
   `src/harness-ui/workspaces/harness-workspace-files-tab/`; extract the template and the
   `:host` block; create `theme.ts`; rebuild the look with palette utilities and `dcf-` hooks;
   delete every `color-mix` literal, `--dcf-alias-*` fallback and CanvasText/Highlight/ActiveText
   keyword; add the stable testids; add `@Dynamic()`, `IDecafComponent` and the dark-palette
   effect; update the spec (folder path, testids, theme contract, contract surface, dark mode,
   the `is-directory` assertion), the story plays and the `public-api.ts` export line; write the
   component README. Verification: the scoped lib run and the contract gate.
2. **S2 - entry README, evidence, roadmap, gates (criteria 10-13).** Add the entry README
   statement naming `HarnessWorkspaceFilesTab`, fill the evidence index with the real gate
   output, keep the shared roadmap row current, update `REPORT.md`, and run every gate.

**Sequence at the shared files.** `src/harness-ui/public-api.ts` (the files-tab export line
272) and `src/harness-ui/README.md` (one additive statement) are shared with the sibling
slices: rows 80-81 are already implemented and committed (HEAD `bf32c33b`, `dd687fad`), row 82
is being implemented in this checkout, and rows 83-86 have their specs written (row 86 is the
projects page, this spec's predecessor; rows 83-85 own the canvas/mini/project-settings export
lines 295, 296 and 256). Every edit here is additive on this spec's own lines - replace only the
files-tab export line and add only the `HarnessWorkspaceFilesTab` name - and never reword,
reorder or revert another slice's line. If a sibling's change is present, it stays.
`api/types.ts`, `api/harness-api.service.ts`, `api/errors.ts`,
`testing/harness-ui-testing.ts`, `testing/harness-fixtures.ts`, the
`workspaces/harness-file-preview/` folder and every sibling product folder are untouched.

Row 87 is ported by one implementer in two slices, never in parallel: S1 creates
`workspaces/harness-workspace-files-tab/` and touches the one shared entry file, and S2 updates
the shared prose and the gates.

## Criteria

### S1: HarnessWorkspaceFilesTab (P1)

The workspace files tab reaches the contract layout, styling source and registration contract
without changing its behavior, and its spec and story select stable hooks.

**Acceptance Criteria**

1. The system SHALL place `HarnessWorkspaceFilesTab` in
   `src/harness-ui/workspaces/harness-workspace-files-tab/` with
   `harness-workspace-files-tab.component.ts`, `harness-workspace-files-tab.component.html`,
   `harness-workspace-files-tab.component.scss`, `theme.ts`,
   `harness-workspace-files-tab.component.spec.ts` and `README.md`; the flat
   `src/harness-ui/workspaces/harness-workspace-files-tab.component.{ts,spec.ts}` SHALL be gone
   and `src/harness-ui/public-api.ts` SHALL export `HarnessWorkspaceFilesTab` from
   `./workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component`.
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property and no `host` metadata; the `.scss` SHALL hold only the
   current `:host` block (`display: block`; the
   `var(--dcf-alias-text-primary, CanvasText)` colour moves into the root slot) and no component
   class rule, media query, keyframes block or colour declaration.
3. The component SHALL keep its public contract: selector
   `ngx-decaf-harness-workspace-files-tab`; the `workspaceId` input (default `null`); the
   `fileSelected` output of `WorkspaceDirectoryEntry`; the signals `entries`, `loading`,
   `error`, `currentPath`, `history`, `previewPath`, `previewKind`, `previewText`,
   `previewImageUrl`, `previewLoading` and `previewError`; the public methods `reload`, `load`,
   `activate`, `openPreview`, `reloadPreview`, `closePreview` and `goUp`; the private
   `revokeImageUrl`; the kept `OnPush` strategy (already declared, never added or removed by this
   port); the class and member JSDoc SHALL stay current, and the 8 existing behavior tests SHALL
   stay and drive the component through the rendered DOM.
4. The `theme.ts` module SHALL expose `IHarnessWorkspaceFilesTabTheme` and
   `harnessWorkspaceFilesTabTheme` (`as const satisfies`) with the 13 scalar slots `root`,
   `header`, `path`, `up`, `list`, `entry`, `entryDirectory`, `state`, `stateError`, `retry`,
   `preview`, `previewHeader` and `previewPath`; every hook class SHALL carry the `dcf-` prefix
   (`dcf-harness-workspace-files`, `dcf-harness-workspace-files__entry`,
   `dcf-harness-workspace-files__entry--directory`, ...); `entryDirectory` SHALL repeat every
   base class of `entry` and add the directory weight; the component SHALL expose
   `protected readonly theme: IHarnessWorkspaceFilesTabTheme = harnessWorkspaceFilesTabTheme`;
   the component spec SHALL walk every slot through the rendered DOM, reading each class string
   from the theme constant and never hardcoding it.
5. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex
   values, zero `color-mix` literals, zero Canvas, CanvasText, Highlight, ActiveText, GrayText,
   Mark or LinkText keywords, zero `--dcf-alias-*` fallbacks, zero `is-directory` class and zero
   relative `src/lib` imports; every colour SHALL be a Tailwind palette utility with its `dark:`
   counterpart in the same class string, muted text SHALL be `text-gray-500 dark:text-gray-400`,
   surfaces `bg-white dark:bg-white/[0.03]`, borders `border-gray-200 dark:border-gray-700`, the
   error tone `error-*` and the brand `primary-*`; buttons keep their
   `focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2
   focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400` outline (the
   component has no text-like field); the 30 px `up` box, the 34 px entry minimum height, the
   32 px retry height, the 0.82 rem state text, the 0.72/0.75 rem path text and the 60 % preview
   cap SHALL become exact arbitrary/vocabulary utilities; the `opacity` cues SHALL become the
   muted pairing; the root text colour SHALL be `text-gray-900 dark:text-white`.
6. The template SHALL keep every translated label (`harness.workspaces.goUp`, `pick`,
   `filesLoading`, `filesEmpty`, `harness.common.retry`, `harness.workspaces.preview`,
   `preview.close`, `harness.workspaces.fileLoading`), the `[attr.aria-busy]` root, the
   `role="status"` no-workspace/loading/empty/preview-loading states, the `role="alert"` list
   and preview error blocks, the `role="list"` entry list, the `aria-hidden` glyphs, the
   `[attr.title]` on the preview path and the hosted `ngx-decaf-harness-file-preview` with its
   four bindings; SHALL keep the two existing testids (`workspace-files-preview`,
   `workspace-files-preview-close`) and SHALL add `workspace-files` on the root,
   `workspace-files-path`, `workspace-files-up`, `workspace-files-state` on the three status
   messages, `workspace-files-error` and `workspace-files-retry` on the list error,
   `workspace-files-list`, `workspace-files-entry` on every entry button,
   `workspace-files-preview-path`, `workspace-files-preview-state` on the preview loading
   message, `workspace-files-preview-error` and `workspace-files-preview-retry` on the preview
   error.
7. The component SHALL preserve every behavior: the initial load and reload of `.` on a
   `workspaceId` change (history, path and entries reset first), the loading, error-with-retry,
   empty and no-workspace states, the directory entry list with its directory marker, directory
   navigation with the back-stack and `goUp`, file selection emitting `fileSelected` before the
   preview opens, the preview kind chosen by `filePreviewKind`, image previews through
   `workspaceFileBlob` with the object URL created, revoked on replace/close and revoked on
   destroy, text previews through `workspaceFile`, the preview error with its retry, the close
   action clearing every preview signal, and the axe-clean listed directory. The 8 behavior
   tests SHALL pass.
8. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-harness-workspace-files-tab-<generated value>`, a `locale` model, a
   `refreshing` model, an `enableDarkMode` input defaulting to `true`, and an `elementClass`
   computed joining the root slot with caller classes; the component SHALL carry `@Dynamic()`;
   and it SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
   `NgxMediaService.isDarkModeSignal()` inside `untracked`; the moved spec SHALL add the
   theme-contract, `IDecafComponent`-surface and dark-mode tests (analog:
   `harness-file-preview.component.spec.ts:86-92`, `:69-82` and `:214-303`).
9. The system SHALL update every in-repo consumer of the files tab:
   `src/harness-ui/public-api.ts:272` SHALL export it from the folder path; the moved spec SHALL
   import `../../testing/harness-ui-testing` and `./theme`, select the new testids instead of
   `.harness-workspace-files__*`, assert the directory marker through the `entryDirectory` slot
   instead of `is-directory`, keep the 8 behavior tests and add the theme-contract,
   `IDecafComponent`-surface and dark-mode tests; `src/stories/harness-ui/harness-workspace-files-tab.stories.ts`
   SHALL keep its 9 exports and its closing `Dark mode`, re-pointing the `DirectoryNavigation`
   and `FileSelected` plays (the entry, path and up selectors) to the new testids; its 3-test
   story spec SHALL stay unchanged; no file SHALL import the flat path or select
   `.harness-workspace-files__*`.

### S2: entry README, evidence, roadmap and gates (P1)

The tab is proven by the contract gate, the deterministic specs and the recorded gate commands,
with the shared prose files and the series guide kept current.

10. The entry `src/harness-ui/README.md` SHALL name `HarnessWorkspaceFilesTab` among the
    components converted to the `theme.ts` contract while keeping the remaining-inline parity
    statement true; the edit SHALL be additive on this slice's lines and SHALL NOT reword or
    revert another slice's statement.
11. The evidence index SHALL record the scoped lib unit run, lint, the spec typecheck, the lib
    typecheck, both contract-gate modes and the parent roadmap gate with their exit status at
    the reviewed HEAD.
12. The shared roadmap row 87 SHALL read
    `in spec entry-component-contract-port-harness-workspace-files-tab` in `roadmap.md` (status
    and spec column) and in `evidence/inventory.tsv` (status column), row 86 SHALL stay assigned
    to `entry-component-contract-port-harness-projects-page`, row 88 SHALL stay outside this
    spec, and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
    and
    `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspace-files-tab/check-harness-workspace-files-tab-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
13. The scoped lib unit run SHALL pass the moved files-tab spec (the 8 behavior tests plus the
    theme-contract, `IDecafComponent`-surface and dark-mode tests) and its 3-test story spec,
    and the lint gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `HarnessWorkspacesPage` (row 88, 1867 lines) | The next pending row; 1867 lines is above the program's 1144-line solo benchmark, so it takes its own spec next (flagged in `REPORT.md`) |
| Every other harness-ui or gen-ui row | They follow from the roadmap |
| The graph editor rows (`src/diagrams/components/graph/**`) | Program scope excludes the graph editor (owner decision 2026-12-16, "nao pow, nao inclui graph!") |
| Changing `WorkspaceDirectoryEntry`, `WorkspaceDirectoryResult` or `HarnessUiApi` | The port preserves the API contracts and calls |
| Changing the ported `HarnessFilePreviewComponent` or its theme | It is a delivered sibling; this tab only hosts it by tag with the same bindings |
| Renaming the selector, class name, input, output, signals or methods | They are the proven public contract |
| Adding `harness.workspaces.preview` to the i18n catalogs | It is a consumer-owned key listed in the entry README (line 196), supplied by the consuming app; no library key is added |
| Adding `ChangeDetectionStrategy.OnPush` | The component already declares it; POLICY 2026-12-16 keeps it optional and this port keeps it |
| Rewriting the tab's composition or the preview mechanism | Structure preservation: the port aligns styling and registration, not the composition |
| Running the full suite, `npm run test:app`, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, lint and the two typechecks settle this delivery; no app file consumes this component |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| One component in this spec | Row 87 only (`HarnessWorkspaceFilesTab`, 437 lines) | Rows 87 and 88 are the next two `pending` in-scope rows; 1867 lines puts row 88 above the program's 1144-line solo benchmark (the board page 1726 and the projects page 1774 took their own specs), so it gets its own spec and roadmap order keeps row 87 first | n |
| Folder move | `src/harness-ui/workspaces/harness-workspace-files-tab/` | The component skill scopes `theme.ts` to one component; every delivered harness-ui slice moved its flat files into folders, and the roadmap rule moves a flat component into `<area>/<name>/` | n |
| Theme shape | 13 scalar slots, no record and no type alias record | Derived rule by rule from the current stylesheet (16 blocks): the hover and focus rules fold into the base slots, the `is-directory` weight becomes the `entryDirectory` variant slot, and no colour is keyed on a union | n |
| Brand colour mapping | CanvasText/Highlight/ActiveText and the alias fallbacks map to `gray-*` hairline surfaces, `primary-*` focus and `error-*` error text; no brand fill is added | Settled from code precedent (coordinator direction 2026-12-16, delivered harness slices) and the styling skill's palette; no owner question | y |
| Additive testids | The 2 existing testids stay; 12 static testids are added (root, path, up, state, error, retry, list, entry and the preview path/state/error/retry); no dynamic testid | The spec and the story plays select `.harness-workspace-files__*` today; stable testids keep every gesture proven and the entry list is found by its text in the plays | n |
| `@decaf-ts/for-angular` counterpart | None with source; the reference checkout names the tag only in catalog and handover documentation | The owner asked to check before porting; the checkout was searched on 2026-12-16 and holds no component source, so there is no partially migrated implementation to compare | y |
| No neighbour gate relaxation | No neighbouring spec's gate pins row 87 or a files-tab importer path | Scanned every `check-*.mjs` on 2026-12-16: the projects-page gate lists row 87 only as a neighbour that must not be assigned to its own spec, and no gate pins this component's flat path or row status | n |

**Parallel safety.** The slice runs in this checkout, where rows 80-81 are already implemented
and committed, row 82 is being implemented, and rows 83-86 have their specs written; every
slice touches `src/harness-ui/public-api.ts` and `src/harness-ui/README.md`, which this spec
edits additively on its own lines. The product folder `workspaces/harness-workspace-files-tab/`
is disjoint from every sibling folder; `workspaces/harness-file-preview/`,
`workspaces/harness-workspace-session.page.ts`,
`workspaces/harness-workspaces-page.component.ts` (row 88), `graph/`, `board/`, `workflow/`,
`studio/`, `chat/`, `memory/`, `recovery/`, `providers/`, `projects/` and `src/gen-ui` stay
untouched.

**Open questions:** none blocking - the solo scope, the folder name, the theme shape, the
testids and the settled colour mapping are recorded above and do not stop the deliverable.

## Differences from the source

None - no visual design source binds this change; the current component state is evidence, and
the contract in `decaf-angular-component` defines the target.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Program scope, 2026-12-16: only harness-ui and gen-ui entries; the graph editor is excluded (owner: "nao pow, nao inclui graph!").
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` row 87, `evidence/inventory.tsv` row 87, `check-roadmap.mjs`); the delivered slice `entry-component-contract-port-harness-projects-page/` (row 86, predecessor) and the freshest sliced templates `entry-component-contract-port-harness-graph-canvas-mini/` (row 83, solo precedent) and `entry-component-contract-port-harness-run-graph-mini-project-settings/` (rows 84-85).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract, secondary-entry rules, native-control reuse, README, no `[style.*]`), `decaf-angular-styling` (the `dcf-` selector prefix, palette, dark, the focus pattern's exclusion of buttons, global reduced motion), `decaf-angular-storybook` (closing `Dark mode`, module JSDoc characteristics, plays), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state: `src/harness-ui/workspaces/harness-workspace-files-tab.component.ts` (437 lines; selector 31, `OnPush` 33, imports 34, host metadata 35, template 36-129, styles 130-244 with 16 blocks at 132, 136, 143, 149, 154, 164, 173, 188, 191, 194, 200, 206, 209, 220, 229 and 235 and no media block, `eslint-disable` 246, class 247-437; `workspaceId` 251; signals 253-271; `fileSelected` 273; constructor 275-286; `reload` 288; `load` 293; `activate` 320; `openPreview` 343; `reloadPreview` 391; `closePreview` 407; `revokeImageUrl` 421; `goUp` 429; testids at 92 and 100; 4 `color-mix` at 158, 189, 213 and 227; 18 `--dcf-alias-*` references; CanvasText 134/158/189/213/227, Highlight 197, ActiveText 207; no hex); spec `harness-workspace-files-tab.component.spec.ts` (152 lines, 8 tests; `.harness-workspace-files__*` queries; the `is-directory` assertion at 96-98); story `src/stories/harness-ui/harness-workspace-files-tab.stories.ts` (177 lines, 9 exports, plays `DirectoryNavigation` 47-72 and `FileSelected` 74-94 selecting `.harness-workspace-files__entry`, `__path` and `__up`, `Dark mode` 159-177) and its 3-test story spec.
- Consumers: `src/harness-ui/public-api.ts:272` (the only production importer); the barrel-importing spec at `:4` and story at `:5`; no `src/app` file imports or hosts the component.
- Shared contracts and helpers: `src/harness-ui/api/types.ts:579` (`WorkspaceDirectoryEntry`), `:593` (`WorkspaceDirectoryResult`); `src/harness-ui/api/harness-api.service.ts:409` (`workspaceFileBlob`), `:417` (`workspaceFiles`), `:432` (`workspaceFile`); `src/harness-ui/api/errors.ts` (`harnessErrorMessage`); `src/harness-ui/testing/harness-ui-testing.ts:54` (`createTranslateStub`), `:98` (`createFakeHarnessApi`), `:118` (`harnessTestProviders`), `:151` (`mountHarness`), `:168` (`harnessRoot`), `:199` (`normalizeText`), `:256` (`expectNoAxeViolations`) and `:19` (`export * from './harness-fixtures'`, including `directoryResult` at `harness-fixtures.ts:378`); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`); `src/lib/services/media/media.service.ts:39` (`NgxMediaService`); `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`).
- Contract analog: `src/harness-ui/workspaces/harness-file-preview/` (component `:346` `@Dynamic()`, `:352` `templateUrl`, `:353` `styleUrl`, `:355` `implements IDecafComponent`, `:357` the theme property, `:370` `className`, `:372` `uid`, `:374` `locale`, `:376` `refreshing`, `:378` `enableDarkMode`, `:384` `elementClass`, `:387-390` the dark effect; `theme.ts:92`/`:120`/`:139`; `harness-file-preview.component.scss` the host rule only; `harness-file-preview.component.html` `[class]="elementClass()"`) and its spec `:69-82` (media provider), `:86-92` (`expectSlotRendered`), `:214-303` (theme contract, contract surface, dark mode).
- i18n catalogs: `src/lib/i18n/data/en.json` and `pt.json` already hold `harness.workspaces.goUp`, `pick`, `filesLoading`, `filesEmpty`, `fileLoading`, `preview.close`, `preview.image` and `harness.common.retry`; `harness.workspaces.preview` is a consumer-owned key listed in the entry README (`src/harness-ui/README.md:196`); en and pt share the key set; no key is added.
- Story utilities: `src/stories/utils/dark-mode.ts:1` (`darkModeTemplate`), `src/stories/utils/story-meta.ts:34` (`getStoryMeta`), `src/stories/utils/harness-story-data.ts:2188` (`createHarnessStoryApi`) and `:2915` (`harnessStoryProviders`).
- `@decaf-ts/for-angular` reference checkout: searched on 2026-12-16 for `HarnessWorkspaceFilesTab` and `harness-workspace-files-tab`; matches only in catalog and handover documentation, no component source.
