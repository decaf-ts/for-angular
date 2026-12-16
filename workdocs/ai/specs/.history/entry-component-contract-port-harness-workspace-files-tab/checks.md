# Entry component contract port — harness-ui slice: workspace files tab checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/workspaces/harness-workspace-files-tab.component.spec.ts' --include='**/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.spec.ts' --include='**/harness-workspace-files-tab.stories.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspace-files-tab/check-harness-workspace-files-tab-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-workspace-files-tab/check-harness-workspace-files-tab-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-workspace-files-tab/plan.md`

13 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic
specs and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

No neighbouring gate is relaxed: every `check-*.mjs` of the series was scanned on 2026-12-16,
and none pins row 87 or a files-tab importer path (the projects-page gate lists row 87 only as a
neighbour that must not be assigned to its own spec).

## Checks

### S1 - HarnessWorkspaceFilesTab

**C1** - The files-tab folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports `HarnessWorkspaceFilesTab` from the folder path (AC 1)
Proof: run contract | check-harness-workspace-files-tab-contract: row 87 assigned to this spec, contract green
Proof: run contract-state | check-harness-workspace-files-tab-contract: row 87 assigned to this spec

**C2** - The class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the `:host` block (block display) with no component rule, media query, keyframes or colour declaration (AC 2)
Proof: run contract | check-harness-workspace-files-tab-contract: row 87 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.spec.ts

**C3** - The selector, the `workspaceId` input, the `fileSelected` output, the 11 signals, the 7 public methods, the private `revokeImageUrl`, the kept `OnPush` and the current JSDoc are preserved, and the 8 behavior tests drive the tab through the rendered DOM (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.spec.ts
Proof: run contract | check-harness-workspace-files-tab-contract: row 87 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IHarnessWorkspaceFilesTabTheme` and `harnessWorkspaceFilesTabTheme` with the 13 scalar slots (`root`, `header`, `path`, `up`, `list`, `entry`, `entryDirectory`, `state`, `stateError`, `retry`, `preview`, `previewHeader`, `previewPath`), every hook class carries the `dcf-` prefix, `entryDirectory` repeats the base `entry` classes, and the spec walks every slot through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.spec.ts
Proof: run contract | check-harness-workspace-files-tab-contract: row 87 assigned to this spec, contract green

**C5** - The tab `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero `color-mix` literals, zero Canvas/CanvasText/Highlight/ActiveText/GrayText/Mark/LinkText keywords, zero `--dcf-alias-*` fallbacks, zero `is-directory` class and zero relative `src/lib` imports; colours are palette utilities with `dark:` counterparts, muted text is `text-gray-500 dark:text-gray-400`, surfaces `bg-white dark:bg-white/[0.03]`, borders `border-gray-200 dark:border-gray-700`, the error tone is `error-*`, buttons keep the `focus-visible` palette outline, and the measured sizes and the 60 % preview cap are exact utilities (AC 5)
Proof: run contract | check-harness-workspace-files-tab-contract: row 87 assigned to this spec, contract green

**C6** - The translated labels (`goUp`, `pick`, `filesLoading`, `filesEmpty`, `retry`, `harness.workspaces.preview`, `preview.close`, `fileLoading`), the `aria-busy` root, the `role="status"` states, the `role="alert"` error blocks, the `role="list"` entries, the `aria-hidden` glyphs, the preview-path title and the hosted `ngx-decaf-harness-file-preview` bindings stay wired; the 2 existing testids and the 12 added static testids render (AC 6)
Proof: run contract | check-harness-workspace-files-tab-contract: row 87 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.spec.ts

**C7** - The load on `workspaceId` change, the loading/error-with-retry/empty/no-workspace states, the directory list with its marker, directory navigation with the back-stack and `goUp`, `fileSelected` before the preview opens, the `filePreviewKind` split, the blob image preview with its object URL revoked on replace/close/destroy, the text preview, the preview error with its retry, the close action and the axe-clean listed directory are preserved, and the 8 behavior tests pass (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.spec.ts

**C8** - The tab implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.spec.ts
Proof: run contract | check-harness-workspace-files-tab-contract: row 87 assigned to this spec, contract green

**C9** - `public-api.ts` exports the tab from its folder path, the moved spec imports `../../testing/harness-ui-testing` and `./theme`, selects the testids instead of `.harness-workspace-files__*`, asserts the directory marker through the `entryDirectory` slot, the story keeps its 9 exports and `Dark mode` with the `DirectoryNavigation`/`FileSelected` plays re-pointed to the testids, the story spec is unchanged, and no file imports the flat path or selects `.harness-workspace-files__*` (AC 9)
Proof: run contract | check-harness-workspace-files-tab-contract: row 87 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-workspace-files-tab.stories.spec.ts

### S2 - entry README, evidence, roadmap and gates

**C10** - The entry README names `HarnessWorkspaceFilesTab` among the `theme.ts`-converted components, additively, and keeps the remaining-inline parity statement true (AC 10)
Proof: run contract | check-harness-workspace-files-tab-contract: row 87 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C11** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 11)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-workspace-files-tab/evidence/index.md` and read the implementation block

**C12** - Shared roadmap row 87 is `in spec entry-component-contract-port-harness-workspace-files-tab` in `roadmap.md` and `evidence/inventory.tsv`, row 86 stays the projects-page spec's and row 88 stays outside this spec, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 12)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract | check-harness-workspace-files-tab-contract: row 87 assigned to this spec, contract green
Proof: run contract-state | check-harness-workspace-files-tab-contract: row 87 assigned to this spec

**C13** - The scoped lib run passes the moved tab spec (8 behavior tests plus the theme, contract-surface and dark-mode tests) and the story spec (3 tests), and lint and both typechecks exit 0 (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-workspace-files-tab.stories.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (6) | `.ts` C1 · `.html` C2 · `.scss` C2 · `theme.ts` C4 · README C1 · spec C1 | - |
| theme scalar slots (13) | table-driven over all 13 slots by the moved spec, asserted by C4 and the contract gate | - |
| static testids (14) | 2 existing (`workspace-files-preview`, `workspace-files-preview-close`) + 12 added (`workspace-files`, `workspace-files-path`, `workspace-files-up`, `workspace-files-state`, `workspace-files-error`, `workspace-files-retry`, `workspace-files-list`, `workspace-files-entry`, `workspace-files-preview-path`, `workspace-files-preview-state`, `workspace-files-preview-error`, `workspace-files-preview-retry`), table-driven over all 14 by the contract gate, asserted by C6 | - |
| a11y wiring (6) | `aria-busy` C6 · `aria-label` C6 · `role="status"` C6 · `role="alert"` C6 · `role="list"` C6 · axe C7 | - |
| i18n keys (8) | `harness.workspaces.goUp` C6 · `.pick` C6 · `.filesLoading` C6 · `.filesEmpty` C6 · `.fileLoading` C6 · `.preview` C6 (consumer-owned, asserted in the template and the entry README) · `.preview.close` C6 · `harness.common.retry` C6 | - |
| gestures (9) | workspace load C7 · retry list C7 · directory navigate C7 · go up C7 · file select C7 · preview image/text C7 · preview retry C7 · preview close C7 · image URL revoke C7 | - |
| importers (2) | `public-api.ts` C1 · the story module (barrel import, unchanged) C9 | - |
| stories (9) | table-driven over all 9 exports by the story spec, asserted by C9 | - |
| shared roadmap state (3) | `roadmap.md` row 87 C12 · `inventory.tsv` row 87 C12 · row 86 sibling and row 88 outside C12 | - |
| gates (8) | unit-lib C13 · contract C12 · contract-state C12 · roadmap C12 · lint C13 · spec typecheck C13 · lib typecheck C13 · build (the two typechecks are the build gate of this slice) C13 | - |

- Claims naming a selector, a testid, a theme slot, an importer path or a consumer selector (C1, C3, C4, C6, C9) each have a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: n/a - the tab renders API projections and performs no user-entered validation
- failure modes: C7 - a failed directory list renders the `role="alert"` error with retry; a failed preview renders the preview alert with its own retry; both retries re-request the current path
- idempotency: C7 - one `workspaceFiles` request per load and retry; one `workspaceFile`/`workspaceFileBlob` request per preview open and preview retry; the image object URL is revoked exactly once per replacement/close/destroy
- authorization: n/a - the tab adds no route, guard or credential; it calls the injected `HarnessUiApi`
- concurrency: C7 - the preview state is reset before each request and subscriptions tear down through `takeUntilDestroyed`; the image URL is revoked before a new preview replaces it
- data lifecycle: C7 - the `workspaceId` change resets history, path and entries before loading `.`; closing the preview clears every preview signal and revokes the object URL
- dependency failure: C7 - a failed workspace list degrades to the error state (not an empty list); a failed preview keeps the tree usable and offers its retry
- state transitions: C7 - no-workspace -> loading -> error/empty/listed; listed -> directory -> listed; listed -> file -> preview loading -> preview content/error; preview -> closed
- observability: C6 - the `role="status"`/`role="alert"` states, the translated labels and the stable testids are the observable structure

## Handoff

- **Base commit:** `bf32c33b1fd4bb7c8457b84024b9c97ebbdf2600` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries row 82's implementation and the rows 83-86 spec folders plus their in-flight documentation edits and the git-ignored `__pycache__`, preserved unchanged by this planner)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (2 files, 11 tests: component 8, story 3); lint green; both typechecks exit 0; roadmap gate green after the assignment; the new gate is green in default mode after the assignment and red in `--contract` mode before implementation by design (the flat file and spec are still present and the folder is missing)
- **Relaxed:** none - no neighbouring gate pins row 87 or a files-tab importer path (scanned every `check-*.mjs` on 2026-12-16)
- **Abandoned:** pairing row 87 with row 88 in one spec; row 88 is 1867 lines, above the program's 1144-line solo benchmark (flagged in `REPORT.md`)
- **Walked:** not walked by the planner - the implementer may note a visual check of the files-tab story in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
