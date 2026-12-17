# Entry component contract port — harness-ui slice: memory skills and recoverable group checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/harness-memory-skills*.spec.ts' --include='**/harness-recoverable-group*.spec.ts'`
Run unit-app: `npm run test:app`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery/check-harness-memory-recovery-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery/check-harness-memory-recovery-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery/plan.md`

21 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - HarnessMemorySkillsComponent

**C1** - The memory skills folder carries the six contract artifacts, the flat files are gone, `public-api.ts` exports the class and alias from the folder path, and the demo page and its spec import from that folder (AC 1)
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green

**C2** - The memory class renders through `templateUrl`/`styleUrl` with no inline `template:` or `styles:` property and the `.scss` holds only the host display rule (AC 2)
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green

**C3** - The selector, the seven inputs with their defaults (`available` true, `skills` [], `links` [], `settings` null, `history` [], `busy` false, `error` null), the five outputs, the kept `OnPush`, the public signals/methods and the unique per-instance DOM ids are unchanged; the spec drives each input and the DOM (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/memory/harness-memory-skills/harness-memory-skills.component.spec.ts
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green

**C4** - The module keeps exporting `HarnessMemorySkillsComponent` and the alias `HarnessMemorySkills`, keeps its imports from `../harness-memory.types`, and that types module plus its 33-test spec stay unchanged (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/memory/harness-memory-skills/harness-memory-skills.component.spec.ts
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green

**C5** - `theme.ts` exposes `IHarnessMemorySkillsTheme` and `harnessMemorySkillsTheme` with the 39 slots and the four `badgeState` keys, and the spec asserts every slot and key through the rendered DOM from the theme constant (AC 5)
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/memory/harness-memory-skills/harness-memory-skills.component.spec.ts

**C6** - The memory `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values and zero relative `src/lib` imports (AC 6)
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green

**C7** - Every memory data-testid is preserved (the 36 constant ids plus the four per-id families) and `memory-field-error` is rendered on both inline field errors; the spec queries testids and roles only (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/memory/harness-memory-skills/harness-memory-skills.component.spec.ts
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green

**C8** - The availability gate, skill table and opt-out badge, empty state, refresh, rename preview/blockers/apply, invalid name, merge sources and confirmations, history ledger and undo, custom-root validation and save, evolution toggle, time formatting and panel reset are preserved, and the 15 component tests pass (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/memory/harness-memory-skills/harness-memory-skills.component.spec.ts

**C9** - The memory component implements `IDecafComponent` (`className`, `uid` defaulting to the generated id, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 9)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/memory/harness-memory-skills/harness-memory-skills.component.spec.ts
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green

**C10** - The memory component README documents what it is, the consumer API, the preview and confirmation rules, the settings, the i18n keys and params, the data-testid contract, the gotchas and the spec command (AC 10)
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/memory/harness-memory-skills/README.md` and read each named section

### S2 - HarnessRecoverableGroupComponent

**C11** - The recoverable group folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports the class from the folder path (AC 11)
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green

**C12** - The recoverable class renders through `templateUrl`/`styleUrl` with no inline `template:` or `styles:`, keeps its selector, the `items` input default `[]`, the `openSession` output and the kept `OnPush`, renders nothing when empty, falls back to the session id for a blank title, and keeps each row a native button with the full title as its `title` (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/recovery/harness-recoverable-group/harness-recoverable-group.component.spec.ts
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green

**C13** - `theme.ts` exposes `IHarnessRecoverableGroupTheme` and `harnessRecoverableGroupTheme` with the six slots, the spec asserts every slot through the DOM, the two hex fallbacks are gone, and the own files carry zero off-palette hex values and zero relative `src/lib` imports (AC 13)
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/recovery/harness-recoverable-group/harness-recoverable-group.component.spec.ts

**C14** - `recoverable-group` and `recoverable-<sessionId>` are preserved, the three stable hooks `recoverable-label`, `recoverable-title` and `recoverable-badge` render, and the spec's class queries are replaced by testid/role assertions with its 4 tests kept (AC 14)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/recovery/harness-recoverable-group/harness-recoverable-group.component.spec.ts
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green

**C15** - The recoverable component implements `IDecafComponent` with the six members, carries `@Dynamic()` and the media-service dark toggle, and its README documents what it is, the consumer API, the empty/title/badge rules, the i18n keys and fallbacks, the data-testid contract, the gotchas and the spec command (AC 15)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/recovery/harness-recoverable-group/harness-recoverable-group.component.spec.ts
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/recovery/harness-recoverable-group/README.md` and read each named section

### S3 - Stories, entry README, evidence, shared roadmap and gates

**C16** - Both stories keep all 17 current exports and each closes with a `Dark mode` story that enters dark and carries the in-canvas toggle; both module JSDoc blocks keep the characteristics enumeration; both story specs pass unchanged (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-memory-skills.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-recoverable-group.stories.spec.ts
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green

**C17** - The entry README names the memory skills surface and the recoverable group among the `theme.ts`-converted components and keeps the remaining-inline parity statement true (AC 17)
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C18** - The evidence index records the scoped lib unit run, the scoped app unit run, lint, the spec typecheck and the lib typecheck with their exit status at the reviewed HEAD, plus both contract-gate modes and the roadmap gate (AC 18)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery/evidence/index.md` and read the gate blocks

**C19** - Shared roadmap rows 5 and 6 are `in spec entry-component-contract-port-harness-memory-recovery` in `roadmap.md` and `evidence/inventory.tsv`, row 7 stays outside this spec, and the roadmap and contract gates exit 0 at HEAD (AC 19)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec, contract green
Proof: run contract-state | check-harness-memory-recovery-contract: rows 5 and 6 assigned to this spec

**C20** - The lib run passes the four lib specs (memory component 15 tests, memory story 3, recoverable component 4, recoverable story 3) and the app run passes `memory-skills.page.spec.ts` (5 tests) (AC 20)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/memory/harness-memory-skills/harness-memory-skills.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-memory-skills.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/recovery/harness-recoverable-group/harness-recoverable-group.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-recoverable-group.stories.spec.ts
Proof: run unit-app | ✓ for-angular-app src/app/pages/harness/memory-skills/memory-skills.page.spec.ts

**C21** - Lint passes and both TypeScript gates pass (AC 21)
Proof: run lint | All files pass linting.
Proof: run spec-types | TypeScript: No errors found
Proof: run lib-types | TypeScript: No errors found

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| memory contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C2 · `theme.ts` C5 · README C10 · spec C1 | - |
| memory theme slots (39) | root C5 · header C5 · heading C5 · title C5 · hint C5 · actions C5 · button C5 · buttonPrimary C5 · buttonDanger C5 · error C5 · panel C5 · panelTitle C5 · field C5 · fieldset C5 · label C5 · input C5 · inputInvalid C5 · fieldHint C5 · fieldError C5 · toggle C5 · dedupe C5 · listInline C5 · code C5 · codeAfter C5 · preview C5 · previewHeader C5 · blockers C5 · facts C5 · ledger C5 · ledgerRow C5 · ledgerName C5 · badge C5 · badgeState C5 · table C5 · tableCompact C5 · skillName C5 · muted C5 · empty C5 · visuallyHidden C5 | - |
| memory badge state keys (4) | changed C5 · unchanged C5 · readOnly C5 · optOut C5 | - |
| memory inputs (7) | available C3 · skills C3 · links C3 · settings C3 · history C3 · busy C3 · error C3 | - |
| memory outputs (5) | applyRequest C3 · historyRequest C3 · settingsSave C3 · discoveryRefresh C3 · undoRequest C3 | - |
| memory public exports (2) | HarnessMemorySkillsComponent C4 · HarnessMemorySkills C4 | - |
| memory contract members (7) | `@Dynamic` C9 · className C9 · uid C9 · locale C9 · refreshing C9 · enableDarkMode C9 · elementClass C9 | - |
| memory data-testids (41) | memory-skills C7 · memory-discovery-refresh C7 · memory-root-open C7 · memory-skills-error C7 · memory-root-panel C7 · memory-root-input C7 · memory-evolution-toggle C7 · memory-root-save C7 · memory-root-cancel C7 · memory-rename-panel C7 · memory-rename-name C7 · memory-rename-confirm-root C7 · memory-rename-apply C7 · memory-rename-cancel C7 · memory-merge-panel C7 · memory-merge-scope C7 · memory-merge-eval C7 · memory-merge-confirm-scope C7 · memory-merge-confirm-eval C7 · memory-merge-confirm-evolution C7 · memory-merge-confirm-root C7 · memory-merge-apply C7 · memory-merge-cancel C7 · memory-history-panel C7 · memory-history-empty C7 · memory-history-entry C7 · memory-undo C7 · memory-history-close C7 · memory-skills-empty C7 · memory-skills-table C7 · memory-skill-row C7 · memory-rewrite-preview C7 · memory-preview-empty C7 · memory-preview-row C7 · memory-preview-blocked C7 · memory-apply-blockers C7 · memory-rename-<id> C7 · memory-merge-<id> C7 · memory-history-<id> C7 · memory-merge-source-<id> C7 · memory-field-error C7 | - |
| recoverable contract artifacts (6) | `.ts` C11 · `.html` C11 · `.scss` C12 · `theme.ts` C13 · README C15 · spec C11 | - |
| recoverable theme slots (6) | root C13 · label C13 · list C13 · item C13 · itemTitle C13 · badge C13 | - |
| recoverable public API (3) | selector C12 · items C12 · openSession C12 | - |
| recoverable contract members (7) | `@Dynamic` C15 · className C15 · uid C15 · locale C15 · refreshing C15 · enableDarkMode C15 · elementClass C15 | - |
| recoverable data-testids (5) | recoverable-group C14 · recoverable-<sessionId> C14 · recoverable-label C14 · recoverable-title C14 · recoverable-badge C14 | - |
| export paths (2) | public-api memory C1 · public-api recovery C11 | - |
| demo page imports (2) | `memory-skills.page.ts` C1 · `memory-skills.page.spec.ts` C1 | - |
| stories (17) | Default C16 · Unavailable C16 · Empty C16 · Busy C16 · Error C16 · Rename apply C16 · Rename validation C16 · Merge apply C16 · Settings C16 · History and undo C16 · Refresh C16 · Dark mode C16 · recoverable Default C16 · recoverable Empty C16 · recoverable Untitled C16 · recoverable Long content C16 · recoverable Dark mode C16 | - |
| entry README (2) | memory skills C17 · recoverable group C17 | - |
| gates (7) | unit-lib C20 · unit-app C20 · lint C21 · spec typecheck C21 · lib typecheck C21 · contract C19 · roadmap C19 | - |
| shared roadmap state (3) | `roadmap.md` rows 5-6 C19 · `inventory.tsv` rows 5-6 C19 · row 7 out of scope C19 | - |
| evidence index (1) | gate and command blocks C18 | - |

## Swept

- validation: existing - `harness-memory.types.ts` validates names and roots and gates the previews; its 33 tests stay unchanged and C8 proves the component flows
- failure modes: C8 - invalid name and root block Apply with `role="alert"`; blocked previews list reasons; the error input renders an alert; empty table, empty ledger and unavailable states render
- idempotency: n/a - presentation-only; no writes or retries in either component
- authorization: n/a - no data access, route or host API
- concurrency: n/a - local panel/draft state only; the host owns busy state and every write
- data lifecycle: n/a - nothing is persisted; drafts reset on panel close and open
- dependency failure: C8 - operation errors arrive as the `error` input; destructive intents stay blocked until the required confirmations are set
- state transitions: C8, C12 - panel open/close, confirmation-gated apply, history/undo, settings save; the recoverable group renders nothing for an empty list
- observability: C7, C8, C14 - `role="alert"` and `role="status"`, `aria-invalid`/`aria-describedby`, the table caption, and each native button's full-title `title`

## Handoff

- **Base commit:** `7998ea639bf57774abc11a608972d9641e1ccc39` (branch `newForAngularMigrations`, 2026-12-16; planning started at `cba7beea`, the row-4 slice landed `d1369d8d` + `7998ea63` during the run)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** scoped lib unit green (4 files, 25 tests); scoped app unit green (75 files, 439 tests); lint and both typechecks green; parent roadmap gate green after the rows 5-6 assignment; the new contract gate is green in default mode and red in `--contract` mode before implementation by design; the first unit attempt was blocked by the row-4 slice's dirty generated `src/assets/core.css`, regenerated mid-run (details in `evidence/index.md`)
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of both Storybook stories in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
