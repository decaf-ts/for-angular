# Entry component contract port — harness-ui recovery card and gen-ui visual checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/harness-recovery-card*.spec.ts' --include='**/genui-visual*.spec.ts' --include='**/genui-palette.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-recovery-card-genui-visual/check-recovery-genui-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-recovery-card-genui-visual/check-recovery-genui-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-recovery-card-genui-visual/plan.md`

22 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - HarnessRecoveryCardComponent

**C1** - The recovery card folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports the class from `./recovery/harness-recovery-card/harness-recovery-card.component` (AC 1)
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green

**C2** - The recovery class renders through `templateUrl`/`styleUrl` with no inline `template:` or `styles:` property and the `.scss` holds only the host display rule (AC 2)
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green

**C3** - The selector, the three inputs with their defaults (`view` null, `busy` false, `error` null), the five outputs, the kept `OnPush`, the public computeds and methods and the unique per-instance `titleId` are unchanged; the spec drives each input and the DOM (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/recovery/harness-recovery-card/harness-recovery-card.component.spec.ts
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green

**C4** - The module keeps importing its helpers and types from `../harness-recovery.types`, keeps the `HarnessRecoveryDecision` alias, and that module plus its spec stay unchanged (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/recovery/harness-recovery-card/harness-recovery-card.component.spec.ts
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green

**C5** - `theme.ts` exposes `IHarnessRecoveryCardTheme` and `harnessRecoveryCardTheme` with the 25 slots, and the spec asserts every slot through the rendered DOM from the theme constant (AC 5)
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/recovery/harness-recovery-card/harness-recovery-card.component.spec.ts

**C6** - The recovery `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values (the seven fallbacks at current lines 270, 271, 285, 325, 331, 376 and 381), no off-palette `rgb()`/`hsl()` literal (the `rgb(212 167 44 / 14%)` fallback at current line 324) and zero relative `src/lib` imports (AC 6)
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green

**C7** - The 16 current recovery testids are preserved, the four stable hooks `recovery-title`, `recovery-row-list`, `recovery-row-title` and `recovery-row-error` render, and the spec queries testids and roles only (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/recovery/harness-recovery-card/harness-recovery-card.component.spec.ts
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green

**C8** - The null/empty gate, five row statuses, crash-loop note, effective policy chip, failed diagnostic, selection limit with the negative-limit case, earlier-run acknowledgement and busy lockout are preserved, and the 15 component tests pass (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/recovery/harness-recovery-card/harness-recovery-card.component.spec.ts

**C9** - The recovery component implements `IDecafComponent` (`className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 9)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/recovery/harness-recovery-card/harness-recovery-card.component.spec.ts
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green

**C10** - The recovery README documents what it is, the consumer API, the row-state and policy rules, the selection limit, the data-testid contract, the gotchas and the spec command (AC 10)
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/recovery/harness-recovery-card/README.md` and read each named section

### S2 - GenuiVisualComponent

**C11** - The visual folder carries the six contract artifacts, the flat files are gone, `index.ts` exports the class from the folder, and `genui.module.ts` and `genui-node.component.ts` import from it (AC 11)
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green

**C12** - The visual class renders through `templateUrl`/`styleUrl` with no inline `template:` or `styles:`, and its `.scss` compiles the `_genui-palette.scss` dark mixin (AC 12)
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green

**C13** - The selector, the `html`/`title` inputs with their defaults, the public signals/computeds/methods, the listener lifecycle and every bridge rule (source, opaque origin, bridge id, height clamp, error slice, invalid rejection) are unchanged, and the 23 component tests pass (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-visual/genui-visual.component.spec.ts
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green

**C14** - `theme.ts` exposes `IGenuiVisualTheme` and `genuiVisualTheme` with the five published class slots, the figure binds `elementClass`, and the spec asserts every slot through the DOM from the theme constant (AC 14)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-visual/genui-visual.component.spec.ts
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green

**C15** - The visual `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values (the `#b42318` fallback at current line 126 is gone) and zero relative `src/lib` imports; the palette spec includes `GenuiVisualComponent` and proves all 12 dark tokens (AC 15)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green

**C16** - The visual component implements `IDecafComponent` (`className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-visual/genui-visual.component.spec.ts
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green

**C17** - The visual README documents what it is, the consumer API, the sandbox/CSP/bridge contract, the input bounds, the class contract, the gotchas and the spec command; the gen-ui entry README keeps its visual section true (AC 17)
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green
Proof: walk - open `src/gen-ui/components/genui-visual/README.md` and read each named section

**C18** - Both story sets keep every current export and the closing `Dark mode` story entering dark with the in-canvas toggle; both module JSDoc blocks keep the characteristics; both story specs and the wiring spec pass (AC 18)
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-recovery-card.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-visual.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green

### S3 - Evidence, shared roadmap and gates

**C19** - The evidence index records the scoped lib unit run, lint, the spec typecheck and the lib typecheck with their exit status at the reviewed HEAD, plus both contract-gate modes and the roadmap gate (AC 19)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-recovery-card-genui-visual/evidence/index.md` and read the gate blocks

**C20** - Shared roadmap rows 7 and 8 are `in spec entry-component-contract-port-recovery-card-genui-visual` in `roadmap.md` and `evidence/inventory.tsv`, row 9 stays `pending`, and the roadmap and contract gates exit 0 at HEAD (AC 20)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-recovery-genui-contract: rows 7 and 8 assigned to this spec
Proof: run contract | check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green

**C21** - The scoped lib run passes the six files: recovery card component (15 tests), recovery card story (3), visual component (23), visual wiring (4), palette (one row per gen-ui component with a stylesheet) and visual story (3) (AC 21)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/recovery/harness-recovery-card/harness-recovery-card.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-recovery-card.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-visual/genui-visual.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/gen-ui/components/genui-palette.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/gen-ui/genui-visual.stories.spec.ts

**C22** - Lint passes and both TypeScript gates pass (AC 22)
Proof: run lint | All files pass linting.
Proof: run spec-types | TypeScript: No errors found
Proof: run lib-types | TypeScript: No errors found

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| recovery contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C2 · `theme.ts` C5 · README C10 · spec C1 | - |
| recovery theme slots (25) | root C5 · header C5 · icon C5 · heading C5 · title C5 · subtitle C5 · policy C5 · crash C5 · error C5 · list C5 · row C5 · rowMain C5 · rowTitle C5 · rowMeta C5 · rowError C5 · rowNote C5 · rowActions C5 · button C5 · buttonPrimary C5 · actions C5 · more C5 · earlier C5 · earlierTitle C5 · earlierRun C5 · earlierMeta C5 | - |
| recovery inputs (3) | view C3 · busy C3 · error C3 | - |
| recovery outputs (5) | resumeRequested C3 · dismissRequested C3 · resumeAllRequested C3 · dismissAllRequested C3 · acknowledgeRequested C3 | - |
| recovery contract members (7) | `@Dynamic` C9 · className C9 · uid C9 · locale C9 · refreshing C9 · enableDarkMode C9 · elementClass C9 | - |
| recovery testids (20) | recovery-card C7 · recovery-policy-chip C7 · recovery-crash-loop C7 · recovery-error C7 · recovery-row-<sessionId> C7 · recovery-row-meta C7 · recovery-row-crash-note C7 · recovery-resume-<sessionId> C7 · recovery-dismiss-<sessionId> C7 · recovery-clear-<sessionId> C7 · recovery-more C7 · recovery-resume-all C7 · recovery-dismiss-all C7 · recovery-earlier C7 · recovery-earlier-<runId> C7 · recovery-ack-<runId> C7 · recovery-title C7 · recovery-row-list C7 · recovery-row-title C7 · recovery-row-error C7 | - |
| gen-ui contract artifacts (6) | `.ts` C11 · `.html` C11 · `.scss` C12 · `theme.ts` C14 · README C17 · spec C11 | - |
| gen-ui theme slots (5) | root C14 · title C14 · frame C14 · error C14 · invalid C14 | - |
| gen-ui public surface (9) | html C13 · title C13 · height C13 · error C13 · renderable C13 · frameTitle C13 · document C13 · t C13 · sendTheme C13 | - |
| gen-ui bridge rules (6) | source check C13 · opaque origin C13 · bridge id C13 · height clamp C13 · error slice C13 · invalid rejection C13 | - |
| gen-ui contract members (7) | `@Dynamic` C16 · className C16 · uid C16 · locale C16 · refreshing C16 · enableDarkMode C16 · elementClass C16 | - |
| gen-ui dark palette tokens (12) | `--decaf-surface-color` C15 · `--decaf-surface-alt` C15 · `--decaf-border-color` C15 · `--decaf-text-color` C15 · `--decaf-muted-color` C15 · `--decaf-accent-color` C15 · `--decaf-on-accent-color` C15 · `--decaf-hover-color` C15 · `--decaf-tint-color` C15 · `--decaf-muted-strong-color` C15 · `--decaf-device-switch-active` C15 · `--decaf-device-switch-active-ink` C15 | - |
| entry wiring (4) | harness public-api C1 · gen-ui index C11 · genui.module.ts C11 · genui-node import C11 | - |
| stories (15) | recovery Default C18 · Crash loop C18 · Selection limit C18 · Earlier runs C18 · Busy C18 · Error C18 · Empty C18 · recovery Dark mode C18 · visual Default C18 · No title C18 · Invalid blank C18 · Invalid type C18 · Oversized C18 · Reported error C18 · visual Dark mode C18 | - |
| shared roadmap state (3) | `roadmap.md` rows 7-8 C20 · `inventory.tsv` rows 7-8 C20 · row 9 out of scope C20 | - |
| evidence index (1) | gate and command blocks C19 | - |
| gates (7) | unit-lib C21 · lint C22 · spec typecheck C22 · lib typecheck C22 · contract C20 · contract-state C20 · roadmap C20 | - |

## Swept

- validation: C13 - blank, whitespace, non-string and over-`GENUI_LIMITS.maxCode` input renders the localized rejection with no iframe; bridge height/error payloads are type-checked and bounded
- failure modes: C8, C13 - the `error` input and child error reports render `role="alert"`; busy disables every recovery action and emits nothing; an unavailable view renders nothing
- idempotency: n/a - presentation-only; no writes or retries in either component
- authorization: n/a - no data access, route or host API; the sandbox boundary itself is C13
- concurrency: n/a - local signals only; the host owns busy state and every write
- data lifecycle: n/a - nothing is persisted; the visual resets `height`/`error` when `html` changes and the recovery draft state lives in the host view
- dependency failure: C8, C13 - operation errors arrive as the `error` input; the theme relay no-ops without a view or frame; invalid input never executes
- state transitions: C8, C13 - five recovery row statuses, crash-loop and effective policy, selection cap; input change resets the visual's height/error
- observability: C7, C14 - `role="region"`, `aria-labelledby`, `aria-busy`, `role="alert"`/`role="status"` and the stable data-testid contract

## Handoff

- **Base commit:** `a160d1df096585e8465c0808b4025578a1f4246d` (branch `newForAngularMigrations`, 2026-12-16; the rows 4-6 slices were in flight in the same checkout during planning — `src/harness-ui/memory/harness-memory-skills/` was being created)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** scoped lib unit green at the planning tree (6 files, 58 tests); lint and both typechecks green; parent roadmap gate green after the rows 7-8 assignment; the new contract gate is green in default mode and red in `--contract` mode before implementation by design (details in `evidence/index.md`)
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of both Storybook stories in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
