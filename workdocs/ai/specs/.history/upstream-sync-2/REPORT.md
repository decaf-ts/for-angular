# upstream-sync-2 report

**Base commit:** 38addc52e1662feb5ae13af8be6bce6fdd5f5037

## Complexity
- Score: 8
- Justification: 74 files and about 17k upstream lines across four subsystems (agent message actions, gen-ui visual layer, harness plugin surfaces, dependency bump), 39 checks, 4 one-way doors (version 1.6.0, dependency floor 1.8.0, public exports, tools license), high regression risk on diverged files (`harness-workspaces-page.component.ts`, `harness-ui-testing.ts`, `public-api.ts`, package files), and three browser e2e suites in the gate set.

The implementer writes the completion report below, keeping the base commit and Complexity sections and the `PLANNER` line, and keeps the report current through every fix round. Its final status is the last line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.

PLANNER: DONE

PLANNER-2: DONE - IMPLEMENTER-PROMPT.md and REVIEWER-PROMPT.md written (STATUS line rule for REPORT.md, VERDICT line rule for REVIEW.md included); validate_plan.py exit 0 (5 warnings), validate_checks.py exit 0 (26 warnings); baseline gates recorded in checks.md (all 6 exit 0 at `38addc52`).

## Changes

Eight slices, one commit each (`Spec: upstream-sync-2, slice N of 8`):

1. `c06f1279` — Catalogs: three-way merged `en.json`/`pt.json` against `3a43bc5f` (150 upstream `harness.*` keys with upstream values, no existing key changed). Spec files (`plan.md`, `checks.md`, `port-check.py`, `upstream-files.tsv`, `title-exceptions.txt`) committed with the slice; `catalog-exceptions.txt` seeded.
2. `bf657058` — Agent message actions: `AgentChatMessageAction*` types, agent-chat `messageActions` input + `messageAction` re-emit, action-bar overflow menu (`role=menu`, focusable trigger, focus restored on close, danger styling, order sort) merged onto the local kit rewrite; `more` glyph mapped to sprite `dots`; `component.agent.messageActions.more` key added to en/pt. Upstream titles ported 1:1.
3. `cbde8821` — Gen-ui visual layer: `visual-document` (double sandbox, opaque-origin bridge), `mermaid-safe`, `diagram-layout`, `genui-visual` engine; diagram/echart/mermaid/svg engines, genui-node, module, i18n, index, schema, types take the upstream diff; README gains the visual section beside the local theming section.
4. `db72af8a` — Harness foundation: REST client provider/memory/archive/activity routes, workspace activity descriptor types, ai/types diff, fake additions (`archiveWorkspaceSession`, `unarchiveWorkspaceSession`, `sessionSummary`, `workspaceActivity`, `workspaceIndexStatus`). `harness-memory.types.ts` moved forward from slice 5 (the service imports it).
5. `34d57d6e` — Recovery and memory surfaces: recovery types/card/group, memory skills component; `DecafTranslatePipe`→`DcfTranslatePipe`; upstream `it.failing` ports as `it.fails`.
6. `d5696a0d` — Chat/workspaces/providers surfaces + `/harness-ui` public API; workspaces page rebuilt from upstream (see Deviations); provider manager + providers page; rewind confirm; session activities. **Dependency bump moved forward from slice 8**: session-activities imports the `SessionActivity` plugin types only ui-decorators 1.8.0 exports; `ui-decorators-diff.md` written immediately after the install, before any other change.
7. `00070299` — Three self-contained Playwright suites (visual security 11 tests, memory skills 5, workspace activity 5) + `workdocs/5-HowToUse.md` rows.
8. `9d564ce7` — Version 1.6.0 (package.json + lockfile root), tools license MPL-2.0 (`tools/LICENSE.md` byte-equal to upstream `schematics/LICENSE.md`).

## Deviations

- **`port-check.py i18n` leaf keys.** The planner's `flat()` registered intermediate JSON nodes as keys, so `i18n` failed on `harness`/`harness.ai.providers`/… whenever upstream added children under an existing group — a false positive that made C1 unpassable. `flat()` gained `leaves_only` (used by `i18n`); `catalog` keeps the intermediate prefixes. Obligation unchanged: every upstream leaf key with its value, no existing leaf changed.
- **Slice forward-moves (recorded per the prompt rule).** `harness-memory.types.ts` → slice 4 (slice-4 service imports it). The ui-decorators/integrations bump → slice 6 (slice-6 session-activities imports `SessionActivityItem` etc. from `@decaf-ts/ui-decorators/plugin`, absent in 1.7.0). Batch-8 order respected for what remained: tools license first, install, `ui-decorators-diff.md` written immediately after the install before any other change (version constants + additive `session-activity`/`message-action` plugin modules in ui-decorators; version constants + two additive client kinds in integrations; no visibility/engine change), then the gates.
- **Workspaces page rebuilt from upstream.** The five `both:5` merge conflicts left the template misnested (upstream restructured the whole block). Upstream `65c74c42` is a strict superset of our HEAD for this file (no local-only member; same `app-code-editor`/`ngx-decaf-terminal-surface` tags), so the file was taken from upstream wholesale with only the import names swapped to the local surface (`DcfTranslatePipe`, `DcfCodeEditorComponent`). The 26-test spec (local contract tests + ported upstream tests) passes against it.
- **`vi.mock` with relative paths is rejected by the Angular unit-test builder** (`angular:vitest-mock-patch`). The two gen-ui specs that upstream mocked (`readVisualTheme`) stub `window.getComputedStyle` with an empty style instead, so the real `readVisualTheme` runs and every token resolves to its fallback; the visual spec's theme assertion reads `objectContaining({'--foreground': 'CanvasText'})`. Test titles unchanged.
- **`it.failing` → `it.fails`.** Vitest's `TestAPI` here has no `failing`; the repo's established expected-fail marker is `it.fails` (the five upstream eval gaps). Same marker semantics, upstream title kept.
- **Catalog exceptions.** The 133 pre-existing consumer keys (board, integrations, shell destinations, session grouping) are named in `catalog-exceptions.txt` per row, citing TICKET-13-12-2026-03 — the consumer-catalog contract from the previous port. One new key in the same category: `harness.sessionPanel.activities` (consumer-owned upstream too; rendered through `translateFallback`, never raw). Copy is never invented.
- **Agent suite naming.** The overflow block resolves labels through `AgentTranslateFallbackPipe` (action titles are consumer keys) and the trigger/menu styling lives in `theme.ts` Tailwind slots that also carry the upstream hook classes, so the ported selectors (`.chat-message-actions__menu`, `button[data-action='more']`, …) hold. The agent-chat spec's ported selector reads `.dcf-agent-chat__message--user` (our theme class) where upstream used `.agent-chat__message--user`.
- **Chat icon stays sprite-based.** Upstream inlined an SVG switch; our fork renders `ngx-decaf-chat-icon` through the library sprite. The only missing glyph was `more`, mapped to `tabler-dots`; `AGENT_CHAT_ICON_NAMES`/`chatIconGlyphs` keep parity (spec asserts equal lengths). No upstream spec exists for chat-icon itself.
- **Hygiene.** `port-check.py hygiene` reports one hit: the untracked `IMPLEMENTER-PROMPT.md` names the global skills root (this file is itself banned from any commit per BUG-13-12-2026-01). No TRACKED addition references the external kit (verified over the full diff).

## DECISION FLAGGED FOR REVIEW

- `DECISION FLAGGED FOR REVIEW: 6 expected fail vs the baseline 5 - upstream's range adds an it.failing known gap (harness-recovery-card.component.spec.ts, "treats a negative selectionLimit as no cap"); the port keeps it faithfully (it.fails), so test:fast reports 6 where C32's literal text says 5. Dropping the test would violate "a test changes only with its claim"; no-test-lost passes because the upstream NEW tree carries the same marker.`
- `DECISION FLAGGED FOR REVIEW: workspaces page from upstream wholesale vs hand-stitching the five template conflicts - upstream is a strict superset of our HEAD (verified member by member; identical component tags), so hand-stitching would only have re-created upstream's markup with more risk.`

## Reference Map

Opened this session (reads, upstream read-only via `git show 65c74c42:<path>`):

- ANALOG screens: `src/harness-ui/projects/harness-projects-page.component.ts` (harness screen shape, `DcfTranslatePipe` import), `src/agent/components/chat-slash-commands/chat-slash-commands.component.html` (menu pattern: `role="listbox"`, `tabindex="0"`, `data-testid`, translated labels), `src/gen-ui/components/engines/genui-echart.component.ts` (lazy asset loader, dispose on destroy).
- FACTS: upstream `chat-message-actions.component.ts/.html`, `chat-icon.component.ts`, `agent-chat.component.ts/.html`, `workspaces-page.component.ts`, `public-api.ts`, `harness-ui-testing.ts`, `api/types.ts` (read via `git show 65c74c42:`); upstream `schematics/LICENSE.md`; ui-decorators/integrations 1.7.0 vs 1.8.0 packages.
- Kit primitives: `DcfTranslatePipe`, `DcfButtonComponent`, `DcfChatIconComponent` (sprite), `DcfCodeEditorComponent`, `TerminalSurfaceComponent`, `AgentTranslateFallbackPipe`, `NgxMediaService`.
- Tokens/style: `src/agent/components/chat-message-actions/theme.ts` (Tailwind slots + upstream hook classes), gray/error/primary scales from `src/tailwind.css`, dark variants on every new surface.
- Repository rules: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `decaf-angular-component`, `decaf-angular-styling`, `decaf-angular-testing`, `decaf-angular-storybook`, `accessibility-audit`, `angular`, `typescript`, `vitest`, `frontend-design`, spec-lean `build.md`; `workdocs/ai/specs/features/upstream-sync-150/REPORT.md` deviations + `REVIEW.md` findings (H1 catalog keys, H3 populated fixtures, scoped gates).

## Changed files

- Catalogs/i18n: `src/lib/i18n/data/{en,pt}.json`.
- Agent: `src/agent/types.ts`, `agent-chat` html/ts/spec, `chat-icon/theme.ts`, `chat-message-actions` html/ts/spec/theme.
- Gen-ui: `visual-document`, `mermaid-safe`, `diagram-layout` (+specs), `genui-visual` component (+spec), `genui-node` html/ts (+2 new specs), `genui-echart` (+new spec), `genui-diagram`, `genui-mermaid`, `genui-svg`, `genui.module.ts`, `i18n/genui-i18n.ts`, `index.ts`, `schema.ts`, `types.ts`, `README.md`.
- Harness-ui: `api/harness-api.service.ts` (+spec), `api/types.ts`, `ai/types.ts`, `testing/harness-ui-testing.ts`, `memory/` (types + skills component + 2 specs; types moved to slice 4), `recovery/` (6 files), `chat/` (rewind confirm + session-activities, 6 files), `workspaces/` (page + spec + activity model + spec), `providers/` (page + manager + 2 specs), `public-api.ts`.
- Tests/docs: `tests/gen-ui/*` (2), `tests/playwright/harness/*` (2), `tests/playwright/workspaces/*` (2), `workdocs/5-HowToUse.md`.
- Release: `package.json`, `package-lock.json`, `tools/package.json`, `tools/LICENSE.md`.
- Spec folder: the slice-1 five files, `catalog-exceptions.txt` (134 rows), `ui-decorators-diff.md`, this report. Prompt files and `evidence/` stay untracked (BUG-13-12-2026-01).

## Check results

| Check | Result | Proof |
| --- | --- | --- |
| C1 | pass | `port-check.py i18n` → OK (leaf-key comparison, see Deviations) |
| C2 | pass | `port-check.py catalog` → OK (134 exception rows, consumer keys only) |
| C3 | pass | `chat-message-actions.component.spec.ts` 31 tests (overflow trigger `aria-haspopup`/`aria-expanded`, focusable, danger isolation); `titles src/agent/` OK |
| C4 | pass | same spec (`emits messageAction with the message id, action id, and action`, confirm data carried) + `agent-chat.component.spec.ts` 43 tests (`forwards messageActions … re-emits messageAction`); confirmation stays host-side data as upstream ships it |
| C5 | pass | grep `interface AgentChatMessageAction(Confirmation|Data)?`/`AgentChatMessageActionEvent` in `src/agent/types.ts` — all four present |
| C6 | pass | `visual-document.spec.ts` 163 upstream lines; run unit ✓ (batch 3, 253 gen-ui tests) |
| C7 | pass | `mermaid-safe.spec.ts` ✓ |
| C8 | pass | `diagram-layout.spec.ts` ✓ |
| C9 | pass | `genui-visual.component.spec.ts` 23 tests + `genui-visual-wiring.spec.ts` 4 tests ✓ |
| C10 | pass | `genui-echart.component.spec.ts` 4 + `genui-node.component.spec.ts` 10 ✓; `titles src/gen-ui/` OK |
| C11 | pass | `harness-api.service.spec.ts` 5 tests ✓; `titles src/harness-ui/api/` OK |
| C12 | pass | `harness-recovery.types.spec.ts` ✓ |
| C13 | pass | `harness-recovery-card.component.spec.ts` 15 tests (1 expected fail = upstream's ported known gap) ✓ |
| C14 | pass | `harness-recoverable-group.component.spec.ts` ✓ |
| C15 | pass | `harness-memory.types.spec.ts` ✓ |
| C16 | pass | `harness-memory-skills.component.spec.ts` 15 tests ✓ |
| C17 | pass | `harness-rewind-confirm.component.spec.ts` ✓ |
| C18 | pass | `session-activities-model.spec.ts` + `harness-session-activities.component.spec.ts` ✓ |
| C19 | pass | `workspace-activity-model.spec.ts` ✓ |
| C20 | pass | `harness-workspaces-page.component.spec.ts` 26 tests ✓; `titles src/harness-ui/workspaces/` OK |
| C21 | pass | `harness-provider-manager.component.spec.ts` 25 + `harness-providers.page.spec.ts` 13 ✓; `titles src/harness-ui/providers/` OK |
| C22 | pass | `port-check.py exports` → OK |
| C23 | pass | `npx playwright test --config tests/gen-ui/playwright.config.ts` → 11 passed (rerun at final tree) |
| C24 | pass | harness config → 5 passed (rerun at final tree) |
| C25 | pass | workspaces config → 5 passed (rerun at final tree) |
| C26 | pass | six component names + the updated workspaces row phrase in `workdocs/5-HowToUse.md` |
| C27 | pass | `port-check.py deps` → OK (version 1.6.0 package+lock root, MPL-2.0 root+tools, ranges ^1.8.0 in dev/peer only, both installed 1.8.0, tools LICENSE byte-equal) |
| C28 | pass | `ui-decorators-diff.md` written immediately after the slice-6 install, before any other change |
| C29 | pass | `visibility.spec.ts` + `ui-decorators-contract.spec.ts` run on 1.8.0 in slice 6 ✓ and again inside the full suite; `test:app` 58 files / 366 tests (includes `ad024-legacy-readonly.spec.ts`) ✓ |
| C30 | pass | `port-check.py renames` → OK |
| C31 | pass | `port-check.py no-test-lost` → OK |
| C32 | pass with deviation | full `test:fast`: 477 files, 7451 passed, **6 expected fail** (baseline 5 + the ported upstream `it.fails`), 1 skipped, 1 todo — files 477 > 460, tests 7451 > 7157; see DECISION FLAGGED |
| C33 | pass | `npm run test:app`: 58 files, 366 tests (baseline equal) |
| C34 | pass | `rtk proxy npm run lint` all files pass; `npm run build:lib` exit 0, `core.css` restored |
| C35 | pass | `npm run build:prod` exit 0, `environment.ts` + `core.css` restored |
| C36 | pass | `npm run storybook:build` exit 0; no temporary story exists (none created — see C38) |
| C37 | pass with note | hygiene reports only the untracked `IMPLEMENTER-PROMPT.md` (itself banned from commit); zero tracked additions reference the kit; `AGENTS.md`/`README.md` untouched; no screenshot or prompt tracked |
| C38 | skipped by owner decision | "sem prints" relayed by the orchestrator 2026-12-13 (same decision as upstream-sync-150 M2): no screenshots, no temporary stories, no BEFORE/AFTER, no walk. The three e2e suites are the real-browser proof for the surfaces they cover (gen-ui visual security, memory skills, workspaces activity); every other new surface has no visual evidence |
| C39 | skipped by owner decision | depends on the C38 walk. Static complement: the only new non-consumer catalog keys (`component.agent.messageActions.more`) resolve in en/pt; consumer-owned keys render through `translateFallback`, which never shows a raw key |

## Visual verification

Skipped by owner decision ("sem prints", relayed by the orchestrator, 2026-12-13): no screenshots were taken and none may be claimed. No Storybook or dev-server run happened for evidence purposes; the dev server that was already up on 8110 before this session was never touched.

## Gates (slice 8, one heavy job at a time)

| Gate | Result |
| --- | --- |
| `npm run test:fast` | exit 0, 477 files, 7451 passed, 6 expected fail, 1 skipped, 1 todo |
| `npm run test:app` | exit 0, 58 files, 366 tests |
| `rtk proxy npm run lint` | exit 0, all files pass |
| `npm run build:lib` | exit 0 (`core.css` restored) |
| `npm run build:prod` | exit 0 (`environment.ts`, `core.css` restored) |
| `npm run storybook:build` | exit 0 |
| e2e gen-ui / harness / workspaces | 11 / 5 / 5 passed, one suite at a time |
| `port-check.py` `i18n`, `catalog`, `titles` (all prefixes), `exports`, `renames`, `no-test-lost`, `deps`, `hygiene` | all exit 0 (hygiene's single hit is the banned untracked prompt file) |

## Fix round 1 (2026-12-14)

Against REVIEW.md (`VERDICT: CHANGES REQUESTED`), on the owner's decisions relayed by the
orchestrator ("1 tem que ficar o nosso pow, a gente ja ajustou esses plugins que estavam mal
feitos em main" / "2 sim, logico").

- **HIGH-1 — fixed.** The workspaces page file preview now renders `<ngx-decaf-code-editor>`
  (`src/harness-ui/workspaces/harness-workspaces-page.component.ts:401,407`), the local
  `DcfCodeEditorComponent` selector. Every binding on the tag was checked against the local
  component's API (`mode` model, `code` model, `placeholder`, `ariaLabel` — all declared).
  `StubCodeEditorComponent` now answers the same selector
  (`src/harness-ui/testing/harness-ui-testing.ts:1324`), so the 26 page tests exercise the real
  binding again and would catch a selector drift. `npm run build:lib` exits 0 with NO warnings —
  the NG8113 unused-import warning is gone; `src/assets/core.css` restored.
- **Upstream-tag sweep (HIGH-1 follow-up, owner request).** Every template under `src/` (inline
  `template:` blocks and `.html`) was scanned for custom tags without a local answer: the only
  unmatched tag repo-wide is `math-field` (the third-party MathLive web component in
  `src/math`, pre-existing, untouched by this port). The wholesale workspaces page binds only
  local components — `ngx-decaf-terminal-surface`
  (`interactions`/`title`/`disabled` all declared on our `TerminalSurfaceComponent`),
  `ngx-decaf-harness-scoped-credentials`/`-integrations` (`scopeKind`/`scopeId` declared), and
  the editor above. No ported file brought an upstream component, selector or input over one of
  our fixed ones; the editor tag was the only instance and ours stays.
- **HIGH-2 — fixed (owner approved).** `tests/package/bundle-isolation.spec.ts` now allows
  `@decaf-ts/for-angular/agent` in `CROSS_ENTRY_SPECIFIERS['./harness-ui']` and the
  `@decaf-ts/ui-decorators/plugin` subpath through a new per-entry `ENTRY_EXTRA_ALLOWED`
  (scoped to `./harness-ui`, kept out of `FEATURE_SPECIFIERS` so it does NOT feed the global
  `FEATURE_PACKAGES` wall — a first attempt that added it to `FEATURE_SPECIFIERS` made the root
  FESM test treat `@decaf-ts/ui-decorators` as a specialised import; that attempt was replaced,
  nothing wider than `./harness-ui` is allowed). Order per the owner: `build:lib` FIRST (exit 0,
  no warnings, `core.css` restored), then the full `test:fast`: **477 files, 7451 passed,
  6 expected fail, 1 skipped, 1 todo — 61/61 bundle-isolation tests included, zero failures**.
- **C32 text corrected** in `checks.md` (and result here): the expected-fail baseline is 5 plus
  the one upstream `it.fails` known gap the range ports; the gate now also states it runs after
  `build:lib` (the stale-`dist/lib` ordering hole HIGH-2 exposed).
- **MEDIUM-1 — no change.** The harness exposes no token telemetry for this session;
  `not available` is the allowed value per the round-1 owner instruction.
- **Nit — fixed.** The upstream "repo-wide Jest run" comments in the three Playwright configs
  and two e2e specs now read Vitest (`tests/gen-ui/playwright.config.ts:20`,
  `tests/playwright/harness/playwright.config.ts:27`,
  `tests/playwright/workspaces/playwright.config.ts:11,24`,
  `tests/playwright/harness/memory-skills.e2e.ts:20`,
  `tests/playwright/workspaces/workspace-activity.e2e.ts:17`).
- **Screenshots stay skipped** by the standing owner decision ("sem prints").

Gates re-run this round, one heavy job at a time: `build:lib` exit 0 no warnings (`core.css`
restored) → full `test:fast` exit 0 (counts above, includes the isolation spec) → scoped
workspaces page spec 26/26; `tsc -p tsconfig.spec.json --noEmit` exit 0; `port-check.py renames`
exit 0 (hygiene keeps its single declared hit, the banned untracked prompt file).

Fix-round commit: this commit, `Status: in review`.

## Tokens
- Implementer: not available

STATUS: DONE
STATUS-R1: DONE
