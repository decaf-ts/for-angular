# Entry component contract port — gen-ui slice: social post and diagram checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/genui-social-post*.spec.ts' --include='**/genui-diagram*.spec.ts' --include='**/genui-palette.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-genui-social-diagram/check-genui-social-diagram-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-genui-social-diagram/check-genui-social-diagram-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-genui-social-diagram/plan.md`

23 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

Neighbour gate relaxation: `entry-component-contract-port-genui-gantt-schedule/check-genui-gantt-schedule-contract.mjs`
pinned roadmap row 104 as `pending` (its untouched-next-row guard); this spec owns row 104, so the
planner relaxed that guard to accept any valid status (`pending|in spec <name>|done <sha>|excluded`)
while keeping row 101 `excluded`. Flagged in `REPORT.md` and `evidence/index.md`. No other
neighbour gate pins row 104 or 110, the classes, the tags or the old renderer/engine paths.

## Checks

### S1 - GenuiSocialPostComponent

**C1** - The social post sits in `src/gen-ui/components/genui-social-post/` with the six contract artifacts, the four flat `renderers/` files are gone, `index.ts:53`, `genui.module.ts:10`, `genui-node.component.ts:19` and `genui-palette.spec.ts:14` point at the folder, the palette table keeps the class, the moved spec reads the new stylesheet path, and no file imports the old path (AC 1)
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green
Proof: run contract-state | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec

**C2** - The social post class renders through `templateUrl`/`styleUrl` with no inline `template:`/`styles:`, and its `.scss` keeps `@use "../genui-palette"` plus `genui-palette.dark-palette` as its first two rules so the compiled stylesheet carries the 12 dark tokens (AC 2)
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts

**C3** - The selector `ngx-decaf-genui-social-post`, the required `node`/`state` inputs, the public signals, fields, computeds and methods named in AC 3 are unchanged, no change-detection strategy is added, and the 9 existing behavior tests pass (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-social-post/genui-social-post.component.spec.ts
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IGenuiSocialPostTheme` and `genuiSocialPostTheme` with the 39 slots named in AC 4, and the spec walks every slot through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-social-post/genui-social-post.component.spec.ts
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green

**C5** - The social post `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex (the 9 class occurrences and the 20 off-palette stylesheet occurrences resolved), zero functional colour literal other than pure black or white alpha, and zero relative `src/lib` imports; colours resolve through the entry token chain into a `--dcf-color-*` token or an inherited keyword (AC 5)
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green

**C6** - Every avatar fill resolves as `var(--dsw-static-<name>, var(--dcf-color-<token>))` with no literal hex, and the component spec resolves the token values from `src/assets/theme/variables.scss` and proves each fill keeps the white initials at 4.5:1 or better across at least 6 distinct fills (AC 6)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-social-post/genui-social-post.component.spec.ts
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green

**C7** - The social post implements `IDecafComponent` (`className`, generated `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` on the root article), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-social-post/genui-social-post.component.spec.ts
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green

**C8** - The X thread counters, verified/quote/entity/url rendering, limit clamp, rejection summary, LinkedIn fold and device switch, `safeMediaSrc` filtering, `GenuiBlockComponent` dispatch and the `social.*` keys are preserved, and the `data-genui-x-post`, `data-genui-linkedin-post`, `data-thread`, `data-count`, `data-level`, `data-valid`, `data-device`, `data-truncated` and `data-url` hooks render (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-social-post/genui-social-post.component.spec.ts
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green

**C9** - `src/stories/gen-ui/genui-social-post.stories.ts` carries the `Components/Gen UI/Social Post` meta, the `Default`/`Single`/`LinkedIn`/`Dark mode` exports with the plays and the wired node and state args, and its 3-test story spec passes (AC 9)
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-social-post.stories.spec.ts
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green
Proof: walk - open `src/stories/gen-ui/genui-social-post.stories.ts` and read the meta, exports, plays and JSDoc against AC 9

**C10** - The social post README documents what it is, the Consumer API, the X/LinkedIn behavior, the sanitizer, the limit clamp, the fold budgets, the i18n keys, the theme-slot contract, the data hooks, the gotchas and the spec command (AC 10)
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/components/genui-social-post/README.md` and read each named section against AC 10

### S2 - GenuiDiagramComponent

**C11** - The diagram sits in `src/gen-ui/components/genui-diagram/` with the six contract artifacts, the flat `engines/genui-diagram.component.ts` is gone, `index.ts:48`, `genui-node.component.ts:9` and `genui-palette.spec.ts` point at the folder, the palette table adds the class, and no file imports the old path (AC 11)
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green
Proof: run contract-state | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec

**C12** - The diagram class renders through `templateUrl`/`styleUrl` with no inline `template:`/`styles:`, and its `.scss` keeps `@use "../genui-palette"` plus `genui-palette.dark-palette` as its first two rules so the compiled stylesheet carries the 12 dark tokens (AC 12)
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts

**C13** - The selector `ngx-decaf-genui-diagram`, the required `node` input, the public field, computeds and method named in AC 13 are unchanged, `diagram-layout.ts` is unchanged, no change-detection strategy is added, and the baseline layout behavior still renders (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-diagram/genui-diagram.component.spec.ts
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green

**C14** - `theme.ts` exposes `IGenuiDiagramTheme` and `genuiDiagramTheme` with the 10 slots named in AC 14, and the spec walks every slot through the rendered DOM from the theme constant (AC 14)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-diagram/genui-diagram.component.spec.ts
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green

**C15** - The diagram `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex (the 24 off-palette occurrences resolved), zero functional colour literal other than pure black or white alpha, and zero relative `src/lib` imports; colours resolve through the entry token chain into a `--dcf-color-*` token or an inherited keyword, and `styleFor` returns palette token expressions with the `backend` fallback (AC 15)
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-diagram/genui-diagram.component.spec.ts

**C16** - The diagram implements `IDecafComponent` (`className`, generated `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` on the root figure), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-diagram/genui-diagram.component.spec.ts
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green

**C17** - The `data-variant` figure, localized empty state, SVG `role="img"` and `aria-label`, zone rectangles, edge paths with `data-kind` and labels, node groups with `data-type`, label/sub/tag lines, `styleFor` categories and the `GENUI_LIMITS` clamps are preserved (AC 17)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-diagram/genui-diagram.component.spec.ts
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green

**C18** - `src/stories/gen-ui/genui-diagram.stories.ts` keeps the `Components/Gen UI/Diagram` meta, the `Default`/`Empty`/`Variants`/`NodeTypes`/`LongLabels`/`Dark mode` exports, its JSDoc summary and a `Default` play asserting the SVG aria-label and the seven node categories, and its 3-test story spec passes (AC 18)
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-diagram.stories.spec.ts
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green
Proof: walk - open `src/stories/gen-ui/genui-diagram.stories.ts` and read the meta, exports, play and JSDoc against AC 18

**C19** - The diagram README documents what it is, the Consumer API, the layout delegation, the seven category types and fallback, the variant attribute, the limits, the i18n key, the theme-slot contract, the data hooks, the gotchas and the spec command (AC 19)
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/components/genui-diagram/README.md` and read each named section against AC 19

### S3 - entry README, evidence, roadmap and gates

**C20** - `src/gen-ui/README.md` names `GenuiSocialPostComponent` and `GenuiDiagramComponent` with their folders, additively, and keeps the additive-renderers, theming and heavy-engines sections true (AC 20)
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/README.md` and read the additive-renderers, theming and heavy-engines sections against AC 20

**C21** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 21)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-genui-social-diagram/evidence/index.md` and read the implementation block

**C22** - Shared roadmap rows 104 and 110 are `in spec entry-component-contract-port-genui-social-diagram` in `roadmap.md` and `evidence/inventory.tsv`, row 101 stays `excluded`, rows 102-103 and 105-109 stay outside this spec, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 22)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec
Proof: run contract | check-genui-social-diagram-contract: rows 104 and 110 assigned to this spec, contract green

**C23** - The scoped lib run passes the moved social post spec (9 behavior tests plus the theme, avatar-palette, contract-surface and dark proofs), the new diagram spec (theme, contract-surface, palette and dark proofs), the two 3-test story specs and the palette spec, and lint and both typechecks exit 0 (AC 23)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-social-post/genui-social-post.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-diagram/genui-diagram.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-social-post.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-diagram.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (12) | social `.ts` C1 · social `.html` C2 · social `.scss` C2 · social `theme.ts` C4 · social README C10 · social spec C1; diagram `.ts` C11 · diagram `.html` C12 · diagram `.scss` C12 · diagram `theme.ts` C14 · diagram README C19 · diagram spec C11 | - |
| social post theme slots (39) | table-driven over all 39 slots by C4 and asserted by the contract gate | - |
| diagram theme slots (10) | table-driven over all 10 slots by C14 and asserted by the contract gate | - |
| social post public members (36) | node C3 · state C3 · deviceOverride C3 · expanded C3 · devices C3 · linkedInLimit C3 · isX C3 · xPost C3 · linkedIn C3 · xLimit C3 · xPosts C3 · xHandle C3 · xRejected C3 · device C3 · fold C3 · linkedInTotal C3 · t C3 · mediaSrc C3 · mediaSources C3 · avatar C3 · avatarBackground C3 · avatarInitials C3 · handle C3 · xImages C3 · linkedInImages C3 · textParts C3 · charStatus C3 · charLabel C3 · charText C3 · charDash C3 · charCircumference C3 · linkedInFoldNote C3 · linkedInOver C3 · setDevice C3 · toggleExpanded C3 · xUrlWeight C3 | - |
| diagram public members (10) | node C13 · emptyText C13 · title C13 · variant C13 · layout C13 · boxes C13 · edges C13 · viewBox C13 · zones C13 · styleFor C13 | - |
| contract members (14) | social `@Dynamic` C7 · social className C7 · social uid C7 · social locale C7 · social refreshing C7 · social enableDarkMode C7 · social elementClass C7; diagram `@Dynamic` C16 · diagram className C16 · diagram uid C16 · diagram locale C16 · diagram refreshing C16 · diagram enableDarkMode C16 · diagram elementClass C16 | - |
| data hooks (12) | `data-genui-x-post` C8 · `data-genui-linkedin-post` C8 · `data-thread` C8 · `data-count` C8 · `data-level` C8 · `data-valid` C8 · `data-device` C8 · `data-truncated` C8 · `data-url` C8 · `data-variant` C17 · `data-kind` C17 · `data-type` C17 | - |
| social post behaviors (9 tests) | x thread cards C8 · limit clamp C8 · near/over/invalid summary C8 · x unsafe media C8 · linkedin fold toggle C8 · linkedin over limit C8 · linkedin unsafe media C8 · avatar contrast C6 · block dispatch C8 | - |
| diagram behaviors (6) | empty state C17 · aria label C17 · zones and edges C17 · node categories and styleFor C15/C17 · limits C17 · theme slots C14 | - |
| avatar fills (1) | token-chain entries and white-initial contrast C6 | - |
| palette-audited files (8) | social `.ts` C5 · social `.html` C5 · social `.scss` C5 · social `theme.ts` C5 · diagram `.ts` C15 · diagram `.html` C15 · diagram `.scss` C15 · diagram `theme.ts` C15 | - |
| entry wiring (8) | index.ts:53 C1 · index.ts:48 C11 · genui.module.ts:10 C1 · genui-node.component.ts:19 C1 · genui-node.component.ts:9 C11 · genui-palette.spec.ts:14 C1 · genui-palette.spec.ts diagram import C11 · genui-palette.spec.ts diagram table row C11 | - |
| stories (10) | social Default C9 · social Single C9 · social LinkedIn C9 · social Dark mode C9 · diagram Default C18 · diagram Empty C18 · diagram Variants C18 · diagram NodeTypes C18 · diagram LongLabels C18 · diagram Dark mode C18 | - |
| shared roadmap state (5) | `roadmap.md` row 104 C22 · `roadmap.md` row 110 C22 · `inventory.tsv` row 104 C22 · `inventory.tsv` row 110 C22 · row 101 excluded C22 | - |
| gates (8) | unit-lib C23 · contract C22 · contract-state C22 · roadmap C22 · lint C23 · spec typecheck C23 · lib typecheck C23 · palette spec (dark tokens) C2/C12 | - |
| neighbour gate relaxation (1) | gantt-schedule contract gate row-104 guard relaxed C22 | - |

- Claims naming a selector, a testid-like data hook, a theme slot or a wiring path (C3, C4, C7, C8, C11, C13, C14, C16, C17) each have a contract-gate or unit proof that fails if the name or path is lost

## Swept

- validation: C5, C6, C15 - only allowlisted model colours flow through the media sanitizer; invalid values are filtered; the stylesheets carry no colour literal outside the palette; avatar fills and diagram category colours resolve through palette tokens
- failure modes: C8, C17 - a node with no locations renders the localized empty diagram; unsafe avatar and image URLs are dropped; unknown diagram types fall back to `backend`; missing node data renders the empty list/empty state per the existing contracts
- idempotency: C8 - the LinkedIn see-more toggle and device switch flip state on each click without duplicating content; the X counters are pure computed text
- authorization: n/a - neither component adds a route, guard, credential or host data access
- concurrency: n/a - local signals only; the host owns every write and there is no async work
- data lifecycle: n/a - nothing is persisted; the caps clamp render-time only
- dependency failure: n/a - the only injected collaborators are `GenuiI18nService` (dictionary lookup, no I/O) and `NgxMediaService` for the dark palette (C7, C16)
- state transitions: C8, C17 - LinkedIn fold open/closed and desktop/mobile device switch; diagram title/variant/empty-state branches follow the node
- observability: C8, C17 - the `data-genui-*`/`data-*` hooks, `aria-label`, `role="img"`, `data-level`/`data-valid`/`data-truncated`, category `data-type` and the theme-slot classes are the observable structure

## Handoff

- **Base commit:** `a4bfdd598f19ace13cb2e8500ef20e634f25ceeb` (branch `newForAngularMigrations`, 2026-12-16). The shared checkout was mid-move for harness-ui row 86 (`src/harness-ui/projects/harness-projects-page/` untracked next to the flat files), so the baseline gates were measured in a detached worktree at this commit (details in `evidence/index.md`).
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the detached worktree: scoped lib run green (3 files, 23 tests: social post 9, diagram story 3, palette 11); lint green; both typechecks exit 0; roadmap gate green (HEAD: 173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded); the new contract gate is green in default mode after the rows 104 and 110 assignment and red in `--contract` mode before implementation by design (details in `evidence/index.md`)
- **Relaxed:** `entry-component-contract-port-genui-gantt-schedule/check-genui-gantt-schedule-contract.mjs` row-104 `pending` pin relaxed to any valid status; no other neighbour gate pins row 104/110, the classes, the tags or the old paths (every `check-*.mjs` was scanned on 2026-12-16)
- **Abandoned:** nothing
- **Walked:** not walked by the planner - the implementer may note a visual check of both story sets in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
