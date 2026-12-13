# Upstream sync to 1.5.0 checks

Build: `rtk proxy npm run lint`; `npm run build:lib && git checkout -- src/assets/core.css`
Run unit: `npm run test:fast`
Plan: `.specs/features/upstream-sync-150/plan.md`

34 checks in 7 slices · 4 one-way doors · 0 open

`PC` below means `python3 -I .specs/features/upstream-sync-150/port-check.py`, run from the repository root.

## Baseline (planner, 2026-12-13, at `7481adc7`)

Gates ran one at a time, dev server of this repository already up on 8110. All exit 0.

| Gate | Result |
| --- | --- |
| `npm run test:fast` | exit 0, 124s - 432 files passed; 6743 tests passed, 1 skipped, 1 todo (6745) |
| `npm run test:app` | exit 0, 38s - 58 files passed; 366 tests passed |
| `rtk proxy npm run lint` | exit 0, 5s - all files pass (lints `src/lib` only) |
| `npm run build:lib` | exit 0, 37s - 22 entry points built, no warning |
| `npm run build:prod` | exit 0, 59s - lint and 22 entry points pass; app build emits 8 pre-existing warnings (7 non-ESM imports, 1 style budget on graph-renderer) |
| `npm run storybook:build` | exit 0, 27s - one pre-existing chunk-size warning |

**Generated files (implementer, mandatory):** `build:prod` rewrites `src/environments/environment.ts` and a build rewrites `src/assets/core.css`. After the baseline the planner restored both with `git checkout -- src/environments/environment.ts src/assets/core.css`. Do the same after every build and after `npm install` (its postinstall patches the environment). Never commit either file unless the change in it comes from a source change of yours, and say so in REPORT.md.

## Checks

### S1 - catalogs and tokens

**C1** - en and pt hold every upstream-added key with its value and keep every existing key (AC 1)
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py i18n`

**C2** - `_tokens.scss` is byte-identical to upstream (AC 2)
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py same src/harness-ui/theme/_tokens.scss`

### S2 - agent, files, terminal

**C3** - `interactions` undefined or null renders the empty state, pending count 0 (AC 3)
Proof: run unit | ✓ src/terminal/components/terminal-surface/terminal-surface.component.spec.ts
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py titles src/terminal/`

**C4** - The at-file composer re-emits the inner composer's `slashQuery` value, and `null`; write the test in the composer spec, title contains `slashQuery` (AC 4)
Proof: run unit | ✓ src/files/components/at-file-composer/at-file-composer.component.spec.ts
Proof: `grep -qE "it\(.*slashQuery" src/files/components/at-file-composer/at-file-composer.component.spec.ts`

**C5** - A plugin command shows its owner badge and per-command test id; the empty state has `data-testid="chat-slash-empty"` (AC 5)
Proof: run unit | ✓ src/agent/components/chat-slash-commands/chat-slash-commands.component.spec.ts
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py titles src/agent/`

**C6** - Content marked `agentChatTrailing` renders inside the conversation after the thinking indicator; write the test, title contains `agentChatTrailing` (AC 6)
Proof: run unit | ✓ src/agent/components/agent-chat/agent-chat.component.spec.ts
Proof: `grep -qE "it\(.*agentChatTrailing" src/agent/components/agent-chat/agent-chat.component.spec.ts`

**C7** - Keyboard focus on the composer input inside the composer shell shows a 2px indicator, light and dark (AC 7)
Proof: walk - Storybook, a story using the composer shell (temporary uncommitted one if none), Tab into the input, screenshot in `evidence/`

### S3 - storyboard

**C8** - `step.action` is detected when `completion.action` is absent and loses when present (AC 8)
Proof: run unit | ✓ src/storyboard/components/storyboard-tutorial/storyboard-tutorial.completion.spec.ts
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py titles src/storyboard/`

**C9** - `SpotlightFocusStrategy` draws outline, badge, arrow and hint per visible target and removes them on clear (AC 9)
Proof: run unit | ✓ src/storyboard/components/storyboard-tutorial/storyboard-tutorial.focus.spec.ts

**C10** - `GuideCalloutMessageStrategy` prepends step number and action hint to the bubble (AC 10)
Proof: run unit | ✓ src/storyboard/components/storyboard-tutorial/storyboard-tutorial.message.spec.ts

**C11** - Spotlight and callout are styled and readable in light and dark (AC 11)
Proof: walk - Storybook storyboard tutorial story with `spotlight` and `callout` (temporary story if none selects them), both themes, screenshots in `evidence/`

**C12** - Hint texts come from `component.storyboard_tutorial.hint_click|hint_type|hint_drag|hint_press|hint_press_key` in en and pt, English when no translation; test title contains `hint` in the component spec (AC 12)
Proof: run unit | ✓ src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.spec.ts
Proof: `grep -qE "it\(.*hint" src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.spec.ts && grep -q '"hint_press_key"' src/lib/i18n/data/en.json && grep -q '"hint_press_key"' src/lib/i18n/data/pt.json`

### S4 - harness foundation

**C13** - The API client, SSE reader and error messages behave as upstream specs describe (AC 13)
Proof: run unit | ✓ src/harness-ui/api/errors.spec.ts
Proof: run unit | ✓ src/harness-ui/api/harness-api.service.spec.ts
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py titles src/harness-ui/api/`

**C14** - The pure rule modules behave as upstream specs describe (AC 14)
Proof: run unit | ✓ src/harness-ui/projects/scoping-validation.spec.ts
Proof: run unit | ✓ src/harness-ui/shell/session-grouping.spec.ts
Proof: run unit | ✓ src/harness-ui/shell/harness-destinations.spec.ts
Proof: run unit | ✓ src/harness-ui/workflow/workflow-stage.spec.ts
Proof: run unit | ✓ src/harness-ui/workflow/workflow-live-run.spec.ts
Proof: run unit | ✓ src/harness-ui/studio/harness-agentic-model.spec.ts
Proof: run unit | ✓ src/harness-ui/studio/harness-agentic-sse.spec.ts
Proof: run unit | ✓ src/harness-ui/workspaces/workspace-session-model.spec.ts

### S5 - harness screens

**C15** - Projects, settings, scoped panels and workspace picker pass their upstream tests (AC 15)
Proof: run unit | ✓ src/harness-ui/projects/harness-projects-page.component.spec.ts
Proof: run unit | ✓ src/harness-ui/projects/harness-project-settings.component.spec.ts
Proof: run unit | ✓ src/harness-ui/projects/harness-scoped-credentials.component.spec.ts
Proof: run unit | ✓ src/harness-ui/projects/harness-scoped-integrations.component.spec.ts
Proof: run unit | ✓ src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts
Proof: run unit | ✓ src/harness-ui/projects/harness-workspace-picker.component.spec.ts
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py titles src/harness-ui/projects/`

**C16** - Workspaces, workspace session, integrations, providers and runners pass their upstream tests (AC 15)
Proof: run unit | ✓ src/harness-ui/workspaces/harness-workspaces-page.component.spec.ts
Proof: run unit | ✓ src/harness-ui/workspaces/harness-workspace-session.page.spec.ts
Proof: run unit | ✓ src/harness-ui/integrations/harness-integrations.page.spec.ts
Proof: run unit | ✓ src/harness-ui/providers/harness-providers.page.spec.ts
Proof: run unit | ✓ src/harness-ui/runners/harness-runners.page.spec.ts
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py titles src/harness-ui/workspaces/ src/harness-ui/integrations/ src/harness-ui/providers/ src/harness-ui/runners/`

**C17** - Board, workflow and graph pass their upstream tests (AC 16)
Proof: run unit | ✓ src/harness-ui/board/harness-board-page.component.spec.ts
Proof: run unit | ✓ src/harness-ui/workflow/harness-workflow-canvas.component.spec.ts
Proof: run unit | ✓ src/harness-ui/workflow/harness-block-inspector.component.spec.ts
Proof: run unit | ✓ src/harness-ui/graph/run-graph-mini.component.spec.ts
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py titles src/harness-ui/board/ src/harness-ui/workflow/ src/harness-ui/graph/`

**C18** - Studio, shell, chat, evals and cost attribution pass their upstream tests (AC 16)
Proof: run unit | ✓ src/harness-ui/studio/harness-agent-hierarchy.page.spec.ts
Proof: run unit | ✓ src/harness-ui/studio/harness-agentic-run.page.spec.ts
Proof: run unit | ✓ src/harness-ui/shell/harness-shell.component.spec.ts
Proof: run unit | ✓ src/harness-ui/chat/harness-decisions.component.spec.ts
Proof: run unit | ✓ src/harness-ui/chat/harness-plan-table.component.spec.ts
Proof: run unit | ✓ src/harness-ui/evals/harness-evals.page.spec.ts
Proof: run unit | ✓ src/harness-ui/usage/harness-cost-attribution.page.spec.ts
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py titles src/harness-ui/studio/ src/harness-ui/shell/ src/harness-ui/chat/ src/harness-ui/evals/ src/harness-ui/usage/`

**C19** - `/harness-ui` exports every name upstream exports (AC 17)
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py exports`

**C20** - No added `src` line uses `jest.`, `jasmine` or a pre-rename upstream name (AC 18)
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py renames`

**C21** - Board, projects, workflow canvas, agent library, workspaces and project settings render with our components, no clipped or overlapping content at 1440px and 390px, light and dark (AC 19)
Proof: walk - temporary uncommitted stories with `createFakeHarnessApi` data under `src/stories/`, one per screen, screenshots in `evidence/`, stories deleted before commit

**C22** - Every other new harness screen (scoped panels, workspace session, integrations, providers, runners, evals, studio run and hierarchy, cost, decisions, plan table, shell) renders the same way (AC 19)
Proof: walk - same temporary stories, one screenshot per screen in `evidence/`

**C23** - `workdocs/5-HowToUse.md` has the upstream-added harness table rows (AC 20)
Proof: `for n in HarnessWorkspaceSessionPage HarnessScopedCredentialsComponent HarnessCostAttributionPage HarnessEvalsPage HarnessIntegrationsPage HarnessShellComponent asWorkflowRunEvent HarnessSessionGroup; do grep -q "$n" workdocs/5-HowToUse.md || exit 1; done`

### S6 - version, license, dependencies

**C24** - `LICENSE.md`, `NOTICE` and the footer equal upstream (AC 21)
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py same LICENSE.md NOTICE workdocs/99-Footer.md`

**C25** - Version 1.5.0, license MPL-2.0, only the two ranges moved, both installed at 1.7.x (AC 22)
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py deps`

**C26** - `ui-decorators-diff.md` in the spec folder lists the 1.5.0 to 1.7.x differences and their effect on the engine; no engine behaviour change went in without the owner (AC 23)
Proof: `test -s .specs/features/upstream-sync-150/ui-decorators-diff.md`

**C27** - Visibility and decorator-engine contracts pass on 1.7.x (AC 23)
Proof: run unit | ✓ src/lib/engine/visibility.spec.ts
Proof: run unit | ✓ src/lib/engine/contract/ui-decorators-contract.spec.ts
Proof: `npm run test:app -- --include='src/app/models/ad024-legacy-readonly.spec.ts'`

### S7 - nothing regresses

**C28** - No test title present at `7481adc7` is gone and no skip, only or todo was added; the only allowed removals are in `title-exceptions.txt` (AC 24)
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py no-test-lost`

**C29** - `test:fast` passes and the run keeps exactly the baseline 1 skipped and 1 todo; record files and tests counts in REPORT.md, both above 432 and 6743 (AC 24)
Proof: run unit | Tests passed 1 skipped 1 todo

**C30** - App specs pass, no fewer than 58 files and 366 tests (AC 25)
Proof: `npm run test:app`

**C31** - Lint and library build pass (AC 25)
Proof: `rtk proxy npm run lint`
Proof: `npm run build:lib && git checkout -- src/assets/core.css`

**C32** - Production build passes (AC 25)
Proof: `npm run build:prod && git checkout -- src/environments/environment.ts src/assets/core.css`

**C33** - Storybook builds, with no temporary story left (AC 25)
Proof: `npm run storybook:build`

**C34** - No new external-kit reference, `AGENTS.md` and `README.md` unchanged, no screenshot or prompt tracked (AC 26)
Proof: `python3 -I .specs/features/upstream-sync-150/port-check.py hygiene`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| one-way doors (4) | license C24 · version C25 · dependency floor C25 C26 C27 · public exports C19 C5 C4 C6 C8 | - |
| catalogs (2) | en C1 · pt C1 | - |
| non-array interactions (2 examples) | undefined C3 · null C3 | - |
| slash additions (3) | owner badge C5 · command test id C5 · empty test id C5 | - |
| spotlight parts (4) | outline C9 · badge C9 · arrow C9 · hint C9 | - |
| hint keys (5) | hint_click C12 · hint_type C12 · hint_drag C12 · hint_press C12 · hint_press_key C12 | - |
| harness screen groups (4) | projects C15 · workspaces and providers C16 · board and workflow C17 · studio and evals C18 | - |
| baseline gates (6) | test:fast C29 · test:app C30 · lint C31 · build:lib C31 · build:prod C32 · storybook:build C33 | - |
| crud-field ids in two forms (2) | radio C29 · checkbox C29 | - |

## Swept

- validation: C14
- failure modes: C3, C13
- idempotency: n/a - the client keeps upstream request semantics, no new retry is introduced here
- authorization: n/a - a UI library; access is enforced by the backend that is not in this repository
- concurrency: C14
- data lifecycle: n/a - nothing is persisted by this change
- dependency failure: C13
- state transitions: C14, C17
- observability: n/a - no logging requirement in this change

## Handoff

- **Implementer:** the session delegate, one clean-context run, batches in order, seven commits
- **Settled mid-build:** none
- **Dispatched:** none
- **Boundary:** all 34 checks closed; the reviewer round is next
- **Abandoned:** none
- **Walked:** 2026-12-13 — temporary uncommitted stories under `src/stories/` with a local harness-API fake (deleted before the final Storybook build), Storybook dev server on 6006: board, projects, project settings, workspace picker, scoped credentials/integrations, workspaces, workspace session, integrations, providers, runners, workflow canvas, agent library, agentic run, agent hierarchy, evals, eval run, eval results, prompt eval, cost attribution, decisions, plan table, shell, composer shell and the storyboard spotlight (callout placed right), each at 1440px and 390px, light and dark (`evidence/`); C7 walked by tabbing into the composer shell input and reading the computed 2px ring; C11 walked on the spotlight story.
