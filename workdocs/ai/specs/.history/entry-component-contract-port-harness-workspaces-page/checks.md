# Entry component contract port — harness-ui slice: workspaces page checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/workspaces/harness-workspaces-page.component.spec.ts' --include='**/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts' --include='**/harness-workspaces-page.stories.spec.ts'`
Run app: `npm run test:app`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/check-harness-workspaces-page-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/check-harness-workspaces-page-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run scoped: `node workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs --contract`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/plan.md`

15 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

One neighbouring gate is relaxed: `check-scoped-credentials-integrations-contract.mjs:103` and
`:202` pin the flat `src/harness-ui/workspaces/harness-workspaces-page.component.ts` as an
importer of the two scoped components; both pins move to the folder path with the
`../../projects/...` expected imports in this slice, and their `--contract` mode goes red until S1
moves the page (flagged in `REPORT.md`).

## Checks

### S1 - HarnessWorkspacesPage

**C1** - The workspaces-page folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports `HarnessWorkspacesPage` from the folder path (AC 1)
Proof: run contract | check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green
Proof: run contract-state | check-harness-workspaces-page-contract: row 88 assigned to this spec

**C2** - The class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the `:host` block (block display, full height) with no component rule, media query, keyframes or colour declaration (AC 2)
Proof: run contract | check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts

**C3** - The selector, the `terminalInteractions` input, the `sessionOpen` output, the 39 signals, the 6 computeds, the 27 public methods, the 7 private helpers, the kept `OnPush` and the current JSDoc are preserved, and the 26 behavior tests drive the page through the rendered DOM (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts
Proof: run contract | check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IHarnessWorkspacesPageTheme` and `harnessWorkspacesPageTheme` with the 62 scalar slots, the `sessionStateTone` record (4 `WorkspaceSessionStateTone` entries) and the `WorkspaceSessionStateTone` alias, every variant and record entry repeats its base classes, every hook class carries the `dcf-` prefix, and the spec walks every slot and record entry through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts
Proof: run contract | check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green

**C5** - The page `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values (`#15803d`, `#ffffff` included), zero `color-mix` literals, zero Canvas/CanvasText/Highlight/ActiveText/GrayText/Mark/LinkText keywords, zero `green`/`DarkOrange` fallbacks, zero `--dcf-alias-*` fallbacks, zero `is-active`/`is-directory`/`is-running` classes and zero relative `src/lib` imports; colours are palette utilities with `dark:` counterparts, muted text is `text-gray-500 dark:text-gray-400`, surfaces `bg-white dark:bg-white/[0.03]`, borders `border-gray-200 dark:border-gray-700`, the brand/state/neutral scales are `primary`/`success`/`warning`/`error`/`gray`, the active item and the three state classes become theme slots, the running dot uses `animate-pulse` under the global reduced-motion guard, text-like fields follow the single focus pattern, the exact measured sizes stay exact, the 900/520 px layouts are `max-[...]` utilities, and the keyframes, motion block and dead `__code`/`__preview-image` rules are gone (AC 5)
Proof: run contract | check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts

**C6** - The translated labels, `aria-modal`, `aria-labelledby`, `aria-current`, the seven `aria-label` groups, the `aria-hidden` glyphs, `role="presentation"`/`role="dialog"`/`role="alert"`/`role="status"`/`role="list"`, the `data-state`/`data-indexing` attributes, the hosted credential/integration/preview/terminal bindings and the 45 static i18n keys plus the `harness.workspaces.activity.state.` prefix stay wired; the 29 existing static testids and the 8 dynamic patterns stay and the 17 added static testids render; and the four authored ids carry the `dcf-` prefix with every `for`/`aria-labelledby` updated (AC 6)
Proof: run contract | check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts

**C7** - The workspace load and first/preferred selection, the loading/error-with-retry/empty states, the per-workspace reset, the files tree navigation and reload, the text/image preview split with the object-URL lifecycle, the file error with retry, the assigned-projects reverse lookup states, the session rows from descriptor or durable snapshot with state ordering, the bounded-index tag, the single/bulk archive and restore with the 409 `stopActivity` retry and the non-409 error, the archived details, the create dialog, the folder browser (navigate/up/use/create), the `/chat` draft navigation, the `sessionOpen` emission and router navigation, the optional-Router no-op and the axe-clean loaded and activity screens are preserved, and the 26 behavior tests pass (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts

**C8** - The page implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), imports `CommonModule`, carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts
Proof: run contract | check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green

**C9** - `public-api.ts`, the app page and the app spec import the page from its folder path, the app spec selects `workspaces-entry`/`workspaces-editor-surface`, the moved spec imports `../../testing/harness-ui-testing` and `./theme`, selects the testids/ids instead of `.harness-workspaces__*`, asserts the active item through `aria-current` and the `workspaceActive` slot and the directory marker through `entryDirectory`, the story keeps its 15 exports and `Dark mode` with the `FilePreview`/`DirectoryNavigation`/`PreviewError` plays re-pointed, the story spec is unchanged, and no file imports the flat path or selects `.harness-workspaces__*` (AC 9)
Proof: run contract | check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-workspaces-page.stories.spec.ts
Proof: run app | ✓ for-angular-app src/app/pages/harness/workspaces/workspaces.page.spec.ts

**C10** - The page README documents what it is, the consumer API, the API flow, the session projection rule, the archive/409 rule, the testid and `dcf-` id contract, the `harness.workspaces.*` key groups, the gotchas and the scoped spec command (AC 10)
Proof: run contract | check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/workspaces/harness-workspaces-page/README.md` and read each named section

**C11** - `api/types.ts`, `api/harness-api.service.ts`, `api/errors.ts`, `testing/harness-ui-testing.ts`, `testing/harness-fixtures.ts`, `workspace-activity-model.ts`, the session page and the three ported child folders keep their contracts, and the scoped-credentials gate's two importer pins are relaxed to the folder path and stay green in `--contract` mode at HEAD (AC 11)
Proof: run contract | check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green
Proof: run scoped | check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green

### S2 - entry README, evidence, roadmap and gates

**C12** - The entry README names `HarnessWorkspacesPage` among the `theme.ts`-converted components, additively, and keeps the remaining-inline parity statement true (AC 12)
Proof: run contract | check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C13** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 13)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-workspaces-page/evidence/index.md` and read the implementation block

**C14** - Shared roadmap row 88 is `in spec entry-component-contract-port-harness-workspaces-page` in `roadmap.md` and `evidence/inventory.tsv`, row 87 stays the files-tab spec's and row 89 stays outside this spec, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 14)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract | check-harness-workspaces-page-contract: row 88 assigned to this spec, contract green
Proof: run contract-state | check-harness-workspaces-page-contract: row 88 assigned to this spec

**C15** - The scoped lib run passes the moved page spec (26 behavior tests plus the theme, contract-surface and dark-mode tests) and the story spec (3 tests), the app run passes with the re-pointed app spec, and lint and both typechecks exit 0 (AC 15)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-workspaces-page.stories.spec.ts
Proof: run app | ✓ for-angular-app src/app/pages/harness/workspaces/workspaces.page.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (6) | `.ts` C1 · `.html` C2 · `.scss` C2 · `theme.ts` C4 · README C10 · spec C1 | - |
| theme scalar slots (62) | table-driven over all 62 slots by the moved spec, asserted by C4 and the contract gate | - |
| theme record entries (4) | table-driven over `sessionStateTone` x 4 (`running`, `waiting`, `idle`, `archived`) by the moved spec, asserted by C4 | - |
| static testids (46) | 29 existing + 17 added (`workspaces-header`, `workspaces-list`, `workspaces-list-state`, `workspaces-error`, `workspaces-files`, `workspaces-files-path`, `workspaces-files-state`, `workspaces-files-error`, `workspaces-entry`, `workspaces-editor`, `workspaces-editor-path`, `workspaces-editor-surface`, `workspaces-editor-state`, `workspaces-editor-error`, `workspaces-editor-empty`, `workspaces-archive-notice`, `workspaces-session-check`), table-driven over all 46 by the contract gate, asserted by C6 | - |
| dynamic testids (8) | `new-workspace-browser-entry-<name>` C7 · `workspace-project-<id>` C7 · `workspace-session-<id>` C7 · `workspace-session-open-<id>` C7 · `workspace-session-archive-<id>` C7 · `workspace-archived-session-<id>` C7 · `workspace-session-restore-<id>` C7 · `workspace-<id>` C7 | - |
| `dcf-` ids (4) | `dcf-new-workspace-title` C6 · `dcf-new-workspace-path` C6 · `dcf-new-workspace-title-input` C6 · `dcf-new-workspace-project` C6 | - |
| a11y wiring (14) | `aria-current` C6 · `aria-modal` C6 · `aria-labelledby` C6 · seven `aria-label`s C6 · `aria-hidden` C6 · `role="dialog"` C6 · `role="alert"` C6 · `role="status"` C6 · `role="list"` C6 · `role="presentation"` C6 · `data-state`/`data-indexing` C6 · checkbox name C6 · Escape/backdrop close C7 · axe C7 | - |
| i18n keys (46) | table-driven over all 46 keys (the 45 static `harness.workspaces.*`/`harness.common.*` keys plus the consumer-owned `harness.workspaces.activity.state.` prefix) by the contract gate, asserted by C6 | - |
| gestures (12) | workspace select C7 · retry page C7 · directory navigate C7 · reload files C7 · file open C7 · file retry C7 · session select C7 · archive selected C7 · archive row C7 · restore C7 · 409 stopActivity C7 · create dialog + browser flow C7 | - |
| importers (4) | `public-api.ts` C1 · app page C9 · app spec C9 · story plays C9 | - |
| stories (15) | table-driven over all 15 exports by the story spec, asserted by C9 | - |
| shared roadmap state (3) | `roadmap.md` row 88 C14 · `inventory.tsv` row 88 C14 · row 87 sibling and row 89 outside C14 | - |
| gates (9) | unit-lib C15 · app C15 · contract C14 · contract-state C14 · roadmap C14 · scoped C11 · lint C15 · spec typecheck C15 · lib typecheck C15 | - |

- Claims naming a selector, a testid, a theme slot, an importer path or a consumer selector (C1, C3, C4, C6, C9) each have a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: C7 - the create submit stays disabled without a path and the browser create-folder button without a name; no other user-entered validation exists (the page renders API projections)
- failure modes: C7 - a failed workspace load renders the error with retry; failed project, file, preview and archive requests each render their own `role="alert"` and keep the rest usable; the project catalog degrades to empty
- idempotency: C7 - one request per load/retry/selection; the archive batch runs one request per selected id and stops on the first refusal; the image object URL is revoked exactly once per replacement/close/destroy
- authorization: n/a - the page renders an API projection through the injected `HarnessUiApi`; it adds no route, guard or credential
- concurrency: C7 - archive actions are guarded by `archiveBusy()` and disabled while in flight; every subscription tears down through `takeUntilDestroyed`; the workspace selection resets its state before reloading
- data lifecycle: C7 - selecting a workspace resets path, preview, selection and archive feedback; the archived id set seeds from descriptors and reconciles archive/unarchive responses; closing the dialog resets the picker
- dependency failure: C7 - a failed `sessions` load falls back to an empty durable snapshot; the optional `Router` makes both navigations no-ops; the `TerminalSurfaceComponent` stub proves the host bindings
- state transitions: C7 - loading -> error/empty/listed; listed -> directory -> listed; listed -> file -> preview loading -> text/image/error; active -> archived -> restored; idle -> dialog -> browser -> created/cancelled
- observability: C6 - the `role="status"`/`role="alert"` states, the translated labels, the `data-state`/`data-indexing` attributes and the stable testids are the observable structure

## Handoff

- **Base commit:** `71938345d445ac9b9d65fc56e20557343d21a35e` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries row 83's in-flight `graph-canvas` implementation, the rows 80-87 spec folders and their documentation edits and the git-ignored `__pycache__`, preserved unchanged by this planner)
- **Checkout hazard:** at planning time the shared checkout does not compile - row 83's staged rename leaves `src/harness-ui/public-api.ts:42`/`:295` exporting the flat `graph/graph-canvas.component` and the moved `graph-canvas.component.spec.ts:423` raises TS18046. The baseline below was measured at the clean HEAD `71938345` in a detached worktree (`.claude/worktrees/baseline-row88`, removed after the runs). The implementer starts the scoped run only once the tree compiles again and never fixes row 83's files in this slice
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the clean HEAD `71938345`: scoped lib run green (2 files, 29 tests: component 26, story 3, 5.69 s); app run green (75 files, 439 tests, 20.98 s); lint green; both typechecks exit 0; roadmap gate green after the row 88 assignment; the new gate is green in default mode after the assignment and red in `--contract` mode before implementation by design (the flat file and spec are still present and the folder is missing); the relaxed scoped-credentials gate is green in default mode and red in `--contract` mode until S1 moves the page
- **Relaxed:** the scoped-credentials gate's two importer pins on `src/harness-ui/workspaces/harness-workspaces-page.component.ts` move to the folder path with the `../../projects/...` expected imports; its `--contract` mode goes red until this slice moves the page, then green (flagged in `REPORT.md`)
- **Abandoned:** pairing row 88 with a neighbour in one spec; 1867 lines is above the program's 1144-line solo benchmark (coordinator correction 2026-12-16)
- **Walked:** not walked by the planner - the implementer may note a visual check of the workspaces story in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
