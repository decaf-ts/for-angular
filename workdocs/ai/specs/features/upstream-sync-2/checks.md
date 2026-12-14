# Upstream sync to 1.6.0 checks

Build: `rtk proxy npm run lint`; `npm run build:lib && git checkout -- src/assets/core.css`
Run unit: `npm run test:fast`
Plan: `.specs/features/upstream-sync-2/plan.md`

39 checks in 9 slices · 4 one-way doors · 0 open

`PC` below means `python3 -I .specs/features/upstream-sync-2/port-check.py`, run from the repository root.

## Baseline (planner, 2026-12-13, at `38addc52e1662feb5ae13af8be6bce6fdd5f5037`)

Gates ran one at a time, dev server of this repository already up on 8110.

| Gate | Result |
| --- | --- |
| `npm run test:fast` | exit 0, 113.9s - 460 files passed; 7157 passed, 5 expected fail, 1 skipped, 1 todo (7164) |
| `npm run test:app` | exit 0, 17.7s - 58 files passed; 366 tests passed |
| `rtk proxy npm run lint` | exit 0 - all files pass (lints `src/lib` only) |
| `npm run build:lib` | exit 0, 33.8s - entry points built, no warning |
| `npm run build:prod` | exit 0 - pre-existing app warnings (non-ESM imports incl. `twitter-text` on `src/gen-ui/social-text.ts`) |
| `npm run storybook:build` | exit 0 - completed successfully |

**Generated files (implementer, mandatory):** `build:prod` rewrites `src/environments/environment.ts` and a build rewrites `src/assets/core.css`. After the baseline the planner restored both with `git checkout -- src/environments/environment.ts src/assets/core.css`. Do the same after every build and after `npm install` (its postinstall patches the environment). Never commit either file unless the change in it comes from a source change of yours, and say so in REPORT.md.

## Checks

### S1 - catalogs

**C1** - en and pt hold every upstream-added key with its value and keep every existing key (AC 1)
Proof: `python3 -I .specs/features/upstream-sync-2/port-check.py i18n`

**C2** - every literal `harness.*` key referenced under `src/harness-ui` and `src/agent` resolves in en/pt, or is named in `catalog-exceptions.txt` with its open ticket (AC 2)
Proof: `python3 -I .specs/features/upstream-sync-2/port-check.py catalog`

### S2 - agent message actions

**C3** - contributed actions render in a keyboard-focusable overflow menu; a destructive action never sits beside copy or vote (AC 3)
Proof: run unit | ✓ src/agent/components/chat-message-actions/chat-message-actions.component.spec.ts
Proof: `python3 -I .specs/features/upstream-sync-2/port-check.py titles src/agent/`

**C4** - a `confirm` action shows its title/body/labels before dispatch, and selection emits `AgentChatMessageActionEvent` with messageId, actionId and action (AC 4)
Proof: run unit | ✓ src/agent/components/chat-message-actions/chat-message-actions.component.spec.ts
Proof: run unit | ✓ src/agent/components/agent-chat/agent-chat.component.spec.ts

**C5** - `AgentChatMessageActionConfirmation`, `AgentChatMessageActionData`, `AgentChatMessageAction`, `AgentChatMessageActionEvent` exist in `src/agent/types.ts` (AC 5)
Proof: `for n in AgentChatMessageActionConfirmation AgentChatMessageActionData AgentChatMessageAction AgentChatMessageActionEvent; do grep -q "interface $n" src/agent/types.ts || exit 1; done`

### S3 - gen-ui visual layer

**C6** - `buildVisualDocument` builds the isolated double-sandbox document and its spec passes (AC 6)
Proof: run unit | ✓ src/gen-ui/visual-document.spec.ts

**C7** - untrusted Mermaid content is sanitized before rendering; spec passes (AC 7)
Proof: run unit | ✓ src/gen-ui/mermaid-safe.spec.ts

**C8** - `diagram-layout.ts` lays out nodes; spec passes (AC 8)
Proof: run unit | ✓ src/gen-ui/diagram-layout.spec.ts

**C9** - the `genui-visual` engine renders and the node wiring holds; both specs pass (AC 6)
Proof: run unit | ✓ src/gen-ui/components/engines/genui-visual.component.spec.ts
Proof: run unit | ✓ src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts

**C10** - diagram, echart, mermaid, svg engines and genui-node behave as upstream specs describe (AC 8)
Proof: run unit | ✓ src/gen-ui/components/engines/genui-echart.component.spec.ts
Proof: run unit | ✓ src/gen-ui/components/genui-node/genui-node.component.spec.ts
Proof: `python3 -I .specs/features/upstream-sync-2/port-check.py titles src/gen-ui/`

### S4 - harness foundation

**C11** - the API client gains the upstream memory/recovery/activity/rewind/provider routes and types; spec passes (AC 9)
Proof: run unit | ✓ src/harness-ui/api/harness-api.service.spec.ts
Proof: `python3 -I .specs/features/upstream-sync-2/port-check.py titles src/harness-ui/api/`

### S5 - harness recovery and memory

**C12** - recovery policy rules behave as upstream specs describe (AC 11)
Proof: run unit | ✓ src/harness-ui/recovery/harness-recovery.types.spec.ts

**C13** - recovery card renders undecided/progress rows with resume/dismiss/acknowledge and renders nothing when empty (AC 12)
Proof: run unit | ✓ src/harness-ui/recovery/harness-recovery-card.component.spec.ts

**C14** - recoverable group renders the sidebar group and renders nothing with nothing to recover (AC 13)
Proof: run unit | ✓ src/harness-ui/recovery/harness-recoverable-group.component.spec.ts

**C15** - memory rules (name/root validation, link rewrite, preview blockers, apply requests) behave as upstream specs describe (AC 14)
Proof: run unit | ✓ src/harness-ui/memory/harness-memory.types.spec.ts

**C16** - memory skills component renders discovery, rename/merge previews, history undo and settings (AC 15)
Proof: run unit | ✓ src/harness-ui/memory/harness-memory-skills.component.spec.ts

### S6 - harness chat, workspaces and providers

**C17** - rewind confirm renders the retract confirmation and stays inert while `open` is false (AC 16)
Proof: run unit | ✓ src/harness-ui/chat/harness-rewind-confirm.component.spec.ts

**C18** - session-activities model rules and component sections behave as upstream specs describe; empty/hidden when nothing reports (AC 17)
Proof: run unit | ✓ src/harness-ui/chat/session-activities/session-activities-model.spec.ts
Proof: run unit | ✓ src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts

**C19** - workspace activity rules (rows, index summary, archive conflicts, normalized states) behave as upstream specs describe (AC 18)
Proof: run unit | ✓ src/harness-ui/workspaces/workspace-activity-model.spec.ts

**C20** - workspaces page behaves as the upstream spec describes, including active/archived sessions and the bounded-index tag (AC 19)
Proof: run unit | ✓ src/harness-ui/workspaces/harness-workspaces-page.component.spec.ts
Proof: `python3 -I .specs/features/upstream-sync-2/port-check.py titles src/harness-ui/workspaces/`

**C21** - provider manager (validation, credential references only, no key material) and providers page behave as upstream specs describe (AC 19)
Proof: run unit | ✓ src/harness-ui/providers/harness-provider-manager.component.spec.ts
Proof: run unit | ✓ src/harness-ui/providers/harness-providers.page.spec.ts
Proof: `python3 -I .specs/features/upstream-sync-2/port-check.py titles src/harness-ui/providers/`

**C22** - `/harness-ui` and `/gen-ui` export every name upstream exports (AC 20)
Proof: `python3 -I .specs/features/upstream-sync-2/port-check.py exports`

### S7 - e2e suites and docs

**C23** - gen-ui visual security suite passes with its own config (AC 21)
Proof: `npx playwright test --config tests/gen-ui/playwright.config.ts`

**C24** - harness memory-skills suite passes with its own config (AC 21)
Proof: `npx playwright test --config tests/playwright/harness/playwright.config.ts`

**C25** - workspaces activity suite passes with its own config (AC 21)
Proof: `npx playwright test --config tests/playwright/workspaces/playwright.config.ts`

**C26** - `workdocs/5-HowToUse.md` gains the six new component rows and the updated `HarnessWorkspacesPage` row (AC 22)
Proof: `for n in HarnessProviderManagerComponent HarnessRecoveryCardComponent HarnessRecoverableGroupComponent HarnessSessionActivitiesComponent HarnessRewindConfirmComponent HarnessMemorySkillsComponent; do grep -q "$n" workdocs/5-HowToUse.md || exit 1; done && grep -q "active/archived sessions and the bounded-index tag" workdocs/5-HowToUse.md`

### S8 - version, license, dependencies

**C27** - version 1.6.0, license MPL-2.0, only the two ranges moved, both installed at 1.8.x, tools license MPL-2.0 with upstream license text (AC 23, AC 24)
Proof: `python3 -I .specs/features/upstream-sync-2/port-check.py deps`

**C28** - `ui-decorators-diff.md` in the spec folder lists the 1.7.0 to 1.8.x differences and their effect on the engine, written before any other change of this slice; no engine behaviour change went in without the owner (AC 25)
Proof: `test -s .specs/features/upstream-sync-2/ui-decorators-diff.md`

**C29** - visibility and decorator-engine contracts pass on 1.8.x (AC 25)
Proof: run unit | ✓ src/lib/engine/visibility.spec.ts
Proof: run unit | ✓ src/lib/engine/contract/ui-decorators-contract.spec.ts
Proof: `npm run test:app -- --include='src/app/models/ad024-legacy-readonly.spec.ts'`

**C30** - no added `src` line uses `jest.`, `jasmine` or a pre-rename upstream name (AC 20)
Proof: `python3 -I .specs/features/upstream-sync-2/port-check.py renames`

### S9 - nothing regresses

**C31** - no test title present at `38addc52` is gone and no skip, only or todo was added beyond its reference; the only allowed removals are in `title-exceptions.txt` (AC 26)
Proof: `python3 -I .specs/features/upstream-sync-2/port-check.py no-test-lost`

**C32** - `test:fast` passes and the run keeps the baseline 1 skipped and 1 todo, with the expected fail count at the baseline 5 plus the one upstream `it.fails` known gap the range ports (6 total, corrected per the round-1 review and accepted by the owner); record files and tests counts in REPORT.md, both above 460 and 7157, and run it AFTER `build:lib` so the packed bundle is current (AC 26)
Proof: run unit | Tests passed 6 expected fail 1 skipped 1 todo

**C33** - app specs pass, no fewer than 58 files and 366 tests (AC 27)
Proof: `npm run test:app`

**C34** - lint and library build pass (AC 27)
Proof: `rtk proxy npm run lint`
Proof: `npm run build:lib && git checkout -- src/assets/core.css`

**C35** - production build passes (AC 27)
Proof: `npm run build:prod && git checkout -- src/environments/environment.ts src/assets/core.css`

**C36** - storybook builds, with no temporary story left (AC 27)
Proof: `npm run storybook:build`

**C37** - no new external-kit reference, `AGENTS.md` and `README.md` unchanged, no screenshot or prompt tracked (AC 28)
Proof: `python3 -I .specs/features/upstream-sync-2/port-check.py hygiene`

**C38** - Every new rendered surface shows real content, no clipped or overlapping content at 1440px and 390px, light and dark: recovery card, recoverable group, memory skills (discovery, a rename preview, a merge preview, history), provider manager (list and edit), rewind confirm (open), session activities, gen-ui visual node, workspaces activity sections (AC 12-19 visual)
Proof: walk - temporary uncommitted stories with POPULATED deterministic fixtures under `src/stories/`, one per surface, screenshots in `evidence/`; the in-page probe of every shot reads zero raw `harness.` keys and zero `NaN`; stories deleted before commit

**C39** - the catalog keys the new surfaces actually render resolve in en/pt (visual complement of C2: no raw key ever visible in the walk)
Proof: the in-page probe of every C38 screenshot, recorded in REPORT.md

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| one-way doors (4) | version C27 · dependency floor C27 C28 C29 · public exports C22 C30 · tools license C27 | - |
| catalogs (2) | en C1 · pt C1 | - |
| catalog resolution (2) | static C2 · rendered C39 | - |
| message-action parts (3) | focusable overflow C3 · confirmation C4 · event payload C4 · types C5 | - |
| gen-ui visual parts (4) | visual document C6 · mermaid-safe C7 · diagram layout C8 · visual engine and wiring C9 · engines C10 | - |
| harness recovery (3) | policy C12 · card C13 · group C14 | - |
| harness memory (2) | rules C15 · component C16 | - |
| harness chat/workspaces/providers (4) | rewind C17 · activities C18 · activity model C19 and page C20 · provider manager and page C21 | - |
| e2e suites (3) | gen-ui security C23 · memory skills C24 · workspace activity C25 | - |
| baseline gates (6) | test:fast C32 · test:app C33 · lint C34 · build:lib C34 · build:prod C35 · storybook:build C36 | - |

## Swept

- validation: C15, C21
- failure modes: C12, C13, C16, C18
- idempotency: n/a - the client keeps upstream request semantics, no new retry is introduced here
- authorization: n/a - a UI library; access is enforced by the backend that is not in this repository. The provider manager accepts credential references only (C21)
- concurrency: C19
- data lifecycle: n/a - nothing is persisted by this change
- dependency failure: C11
- state transitions: C13, C18, C19, C20
- observability: n/a - no logging requirement in this change
- injection surface: C7 (untrusted Mermaid), C9/C23 (sandboxed visual document, security e2e), C21 (credential reference validation)

## Handoff

- **Implementer:** the session delegate, one clean-context run, batches in order, eight commits (`c06f1279`, `bf657058`, `cbde8821`, `db72af8a`, `34d57d6e`, `d5696a0d`, `00070299`, `9d564ce7`)
- **Settled mid-build:** "sem prints" — owner decision relayed by the orchestrator 2026-12-13: all screenshot and visual-walk obligations (BEFORE/AFTER, temporary stories, evidence/, keyboard walk) are skipped; no visual check may be claimed. The three self-contained e2e suites still run and pass. Same decision as upstream-sync-150 fix round M2.
- **Dispatched:** none
- **Boundary:** C1-C37 and C30/C31 proofs exit 0; C32 passes with one documented deviation (6 expected fail vs the baseline 5 — upstream's own ported `it.fails` known gap, see REPORT.md DECISION FLAGGED); C38/C39 skipped by the owner decision above; the reviewer round is next
- **Abandoned:** none
- **Walked:** not walked — skipped by the owner decision above (no screenshots, no story run)
