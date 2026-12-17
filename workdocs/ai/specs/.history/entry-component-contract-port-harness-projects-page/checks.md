# Entry component contract port — harness-ui slice: projects page checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/projects/harness-projects-page.component.spec.ts' --include='**/projects/harness-projects-page/harness-projects-page.component.spec.ts' --include='**/harness-projects-page.stories.spec.ts'`
Run app: `npm run test:app`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page/check-harness-projects-page-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page/check-harness-projects-page-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run picker: `node workdocs/ai/specs/features/entry-component-contract-port-workspace-picker/check-workspace-picker-contract.mjs --contract`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page/plan.md`

15 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - HarnessProjectsPage

**C1** - The projects-page folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports `HarnessProjectsPage` from the folder path (AC 1)
Proof: run contract | check-harness-projects-page-contract: row 86 assigned to this spec, contract green
Proof: run contract-state | check-harness-projects-page-contract: row 86 assigned to this spec

**C2** - The class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the `:host` structural block (block display, full height, min-height 0, auto/hidden overflow) with no component rule, media query, keyframes or colour declaration (AC 2)
Proof: run contract | check-harness-projects-page-contract: row 86 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-projects-page/harness-projects-page.component.spec.ts

**C3** - The selector, the no-input/no-output surface, the 13 signals, the 7 computeds, the `form`, the 21 public methods (`projectMarkTone` replacing the styling-only `projectMarkStyle`), the 7 private helpers, the kept `OnPush` and the current JSDoc are preserved, and the 19 behavior tests drive the page through the rendered DOM (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-projects-page/harness-projects-page.component.spec.ts
Proof: run contract | check-harness-projects-page-contract: row 86 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IHarnessProjectsPageTheme` and `harnessProjectsPageTheme` with the 90 scalar slots, the `healthDot` and `pillTone` records (3 `ProjectHealthTone` entries each), the `markTones` array (5 entries) and the `EditorMode`/`ProjectHealthTone` aliases, every record entry repeats its base classes, and the spec walks every slot, record entry and mark tone through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-projects-page/harness-projects-page.component.spec.ts
Proof: run contract | check-harness-projects-page-contract: row 86 assigned to this spec, contract green

**C5** - The page `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values (`#ffffff`, `#fff`, the runtime `hsl()` gradient included), zero `color-mix` literals, zero Canvas/CanvasText/Highlight/ActiveText/GrayText/Mark/LinkText keywords, zero `--dcf-alias-*` fallbacks, zero `[style.background]` bindings and zero relative `src/lib` imports; colours are palette utilities with `dark:` counterparts, muted text is `text-gray-500 dark:text-gray-400`, surfaces `bg-white dark:bg-white/[0.03]`, borders `border-gray-200 dark:border-gray-700`, the brand/state/neutral scales are `primary`/`success`/`warning`/`error`/`gray`, `#ffffff`/`#fff` become `text-white`, the gradient becomes `projectMarkTone` over the five `markTones`, text-like fields follow the single focus pattern, the 1280/1024/640 px layouts are `max-[...]` utilities, and the reduced-motion block and the dead `__item-main`/`__stat` rules are gone (AC 5)
Proof: run contract | check-harness-projects-page-contract: row 86 assigned to this spec, contract green

**C6** - The translated labels, `aria-busy`, the `role="status"`/`role="alert"`/`role="dialog"`/`role="list"`/`role="group"` wiring, `aria-modal`, `aria-labelledby`, `aria-live="polite"`, the card `aria-current`, the new nav `aria-current`, the nine `aria-label` groups, the picker bindings and every `harness.projects.*`/`harness.common.*` key stay wired; the 14 existing testids, the four dynamic testids and the 18 added static testids render; and the six static ids, the picker `controlId` and the dynamic card-name id carry the `dcf-` prefix with every `for`/`aria-labelledby`/`aria-controls` reference updated (AC 6)
Proof: run contract | check-harness-projects-page-contract: row 86 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-projects-page/harness-projects-page.component.spec.ts

**C7** - The loading, error-with-retry, empty and filtered-empty states, the summary counts, the search filter, the card facts/KPIs/health, selection and inspector refresh, the create and edit dialog (prefill, focus restore, Escape, Tab trap, backdrop), create with the workspace in the body, edit through `updateProject` then the assign/clear endpoints with the inline reassign/unassign confirmation and its cancel, the disabled-while-saving states and the axe-clean grid and dialog renders are preserved, and the 19 behavior tests pass (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-projects-page/harness-projects-page.component.spec.ts

**C8** - The page implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), imports `CommonModule`, carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-projects-page/harness-projects-page.component.spec.ts
Proof: run contract | check-harness-projects-page-contract: row 86 assigned to this spec, contract green

**C9** - `public-api.ts`, the app page and the app spec import the page from its folder path, the app spec and the story `Selection` play assert the active nav through `aria-current`, the moved spec imports `../../testing/harness-ui-testing` and `./theme`, selects the testids/ids instead of `.harness-projects__*`, replaces the three inline-CSS reads (list grid -> `list` slot variants, textarea min-height -> `fieldTextarea` slot), the story keeps its 8 exports and `Dark mode`, and no file selects `.harness-projects__*` (AC 9)
Proof: run contract | check-harness-projects-page-contract: row 86 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-projects-page.stories.spec.ts
Proof: run app | ✓ for-angular-app src/app/pages/harness/projects/projects.page.spec.ts

**C10** - The page README documents what it is, the consumer API (no inputs, no outputs, `IDecafComponent` members), the API flow, the workspace confirmation rule, the testid and `dcf-` id contract, the `harness.projects.*` key groups, the gotchas and the scoped spec command (AC 10)
Proof: run contract | check-harness-projects-page-contract: row 86 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/projects/harness-projects-page/README.md` and read each named section

**C11** - `api/types.ts`, `api/harness-api.service.ts`, `api/errors.ts`, `testing/harness-ui-testing.ts` and the picker folder keep their contracts, and the workspace-picker gate's importer pin is relaxed to the folder path and stays green in `--contract` mode at HEAD (AC 11)
Proof: run contract | check-harness-projects-page-contract: row 86 assigned to this spec, contract green
Proof: run picker | check-workspace-picker-contract: row 13 assigned to this spec, contract green

### S2 - entry README, evidence, roadmap and gates

**C12** - The entry README names `HarnessProjectsPage` among the `theme.ts`-converted components, additively, and keeps the remaining-inline parity statement true (AC 12)
Proof: run contract | check-harness-projects-page-contract: row 86 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C13** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 13)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-projects-page/evidence/index.md` and read the implementation block

**C14** - Shared roadmap row 86 is `in spec entry-component-contract-port-harness-projects-page` in `roadmap.md` and `evidence/inventory.tsv`, row 85 stays assigned to the sibling spec and row 87 stays outside this spec, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 14)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract | check-harness-projects-page-contract: row 86 assigned to this spec, contract green
Proof: run contract-state | check-harness-projects-page-contract: row 86 assigned to this spec

**C15** - The scoped lib run passes the moved page spec (19 behavior tests plus the theme, contract-surface and dark-mode tests) and the story spec (2 tests), the app run passes with the re-pointed app spec, and lint and both typechecks exit 0 (AC 15)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/projects/harness-projects-page/harness-projects-page.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-projects-page.stories.spec.ts
Proof: run app | ✓ for-angular-app src/app/pages/harness/projects/projects.page.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (6) | `.ts` C1 · `.html` C2 · `.scss` C2 · `theme.ts` C4 · README C10 · spec C1 | - |
| theme scalar slots (90) | table-driven over all 90 slots by the moved spec, asserted by C4 and the contract gate | - |
| theme record entries (6) | table-driven over the 6 record entries (`healthDot` x 3 + `pillTone` x 3) by the moved spec, asserted by C4 | - |
| mark tones (5) | table-driven over the 5 `markTones` entries by the moved spec, asserted by C4 | - |
| static testids (32) | table-driven over all 32 by the contract gate, asserted by C6 | - |
| dynamic testids (4) | `project-nav-<id>` C7 · `project-card-<id>` C7 · `project-edit-<id>` C7 · `project-activity-<id>` C7 | - |
| `dcf-` ids (8) | `dcf-project-dialog-title` C6 · `dcf-project-name` C6 · `dcf-project-key` C6 · `dcf-project-description` C6 · `dcf-project-branch` C6 · `dcf-project-visibility` C6 · picker `controlId` C6 · dynamic `dcf-project-card-name-<id>` C6 | - |
| a11y wiring (14) | `aria-busy` C6 · nine `aria-label`s C6 · `aria-modal` C6 · `aria-labelledby` C6 · `aria-live` C6 · nav `aria-current` C6 · card `aria-current` C6 · `role="dialog"` C6 · `role="alert"` C6 · `role="status"` C6 · `role="list"` C6 · `role="group"`/`tabindex="0"` C6 · `scope="col"` C6 · axe C7 | - |
| i18n keys (71) | table-driven over all 71 keys by the contract gate, asserted by C6 | - |
| gestures (11) | search C7 · select project C7 · retry C7 · new/create C7 · edit C7 · save with workspace C7 · reassign confirm C7 · reassign cancel C7 · unassign C7 · Escape/Tab trap C7 · backdrop close C7 | - |
| importers (4) | `public-api.ts` C1 · app page C9 · app spec C9 · story plays C9 | - |
| stories (8) | table-driven over all 8 exports by the story spec, asserted by C9 | - |
| shared roadmap state (3) | `roadmap.md` row 86 C14 · `inventory.tsv` row 86 C14 · row 85 sibling and row 87 outside C14 | - |
| gates (9) | unit-lib C15 · app C15 · contract C14 · contract-state C14 · roadmap C14 · picker C11 · lint C15 · spec typecheck C15 · lib typecheck C15 | - |

- Claims naming a selector, a testid, a theme slot, an importer path or a consumer selector (C1, C3, C4, C6, C9) each have a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: C7 - the form requires `name` and `key` (max 160/40) and submit stays disabled while invalid; the server-side unique key surfaces as the form error
- failure modes: C7 - a failed projects request renders the error with retry; failed task, workspace and cost loads fall back to empty data; a failed save keeps the dialog open with the mapped error
- idempotency: C7 - one request per load/save; the reassign confirmation re-enters `save(true)` once and the endpoints are called once per submit
- authorization: n/a - the page renders an API projection through the injected `HarnessUiApi`; it adds no route, guard or credential
- concurrency: C7 - saves are guarded by `saving()` and the dialog actions are disabled while in flight; subscriptions tear down through `takeUntilDestroyed`
- data lifecycle: C7 - the workspace confirmation state machine (first assign direct, reassign/unassign confirmed, confirmed target wins, cancel restores) and the reload after a successful save
- dependency failure: C7 - `workspaces`/`aiCostRows`/`tasks` failures degrade to empty data without breaking the cards; the retry re-requests projects
- state transitions: C7 - loading -> error/empty/populated, idle -> create/edit -> idle, pending reassign -> confirmed/cancelled
- observability: C6 - the `role="status"`/`role="alert"` states, the polite confirmation and the stable testids are the observable structure

## Handoff

- **Base commit:** `d0819848cb81ed3830c4839bfafa4199b62c395f` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries the rows 78-85 spec folders and their in-flight documentation edits plus the git-ignored `__pycache__`, preserved unchanged by this planner)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (2 files, 21 tests); app run green (75 files, 439 tests); lint green; both typechecks exit 0; roadmap gate green after the assignment; the new gate is green in default mode after the assignment and red in `--contract` mode before implementation by design (the flat file and spec are still present and the folder is missing)
- **Relaxed:** the workspace-picker gate's importer pin on `src/harness-ui/projects/harness-projects-page.component.ts` moved to the folder path (`../harness-workspace-picker/harness-workspace-picker.component`); its `--contract` mode goes red until this slice moves the page, then green (flagged in `REPORT.md`)
- **Abandoned:** pairing row 86 with row 87 in one spec; 1774 lines is above the program's 1144-line solo benchmark (coordinator correction 2026-12-16)
- **Walked:** not walked by the planner - the implementer may note a visual check of the projects story in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
