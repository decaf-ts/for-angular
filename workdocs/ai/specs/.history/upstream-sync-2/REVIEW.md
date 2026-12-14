# upstream-sync-2 review

Reviewer: session delegate (self-review per the dispatched prompt page). Owner decision 2026-12-13 ("sem prints") honored: no screenshots, no Storybook or dev server run; missing visual evidence is not a finding and C38/C39 are out of scope.

Scope reviewed: `git diff 38addc52..HEAD` (82 files, +18637/−374, 9 commits) read in full area by area, the uncommitted `STATUS-R1: DONE` line in upstream-sync-150's REPORT.md, and every proof in `checks.md` re-run on this tree.

## Method

- Read `AGENTS.md`, `workdocs/ai/project/instructions.md`, spec `REPORT.md`/`plan.md`/`checks.md` first, then the whole diff (never the report alone, never the diff alone).
- Applied the `code-reviewer` skill (SKILL + `rules/universal.md` + `languages/typescript.md`) and `decaf-angular-component`, `decaf-angular-styling`, `decaf-angular-testing`, `decaf-angular-storybook`, `accessibility-audit`.
- Byte-compared every new/clean ported file against upstream `65c74c42` (`git show`): all recovery/memory/chat/workspaces-model/provider-manager/ai-types/api-service files and the four new gen-ui files (`visual-document.ts`, `mermaid-safe.ts`, `diagram-layout.ts`, `genui-visual.component.ts`) are byte-identical; the only local deltas found are the two declared renames (`DcfTranslatePipe`, `DcfCodeEditorComponent`) in provider-manager and the workspaces page, plus the JSDoc-block position in `genui-node.component.ts`.
- Regression focus `both:*` files: catalogs, `agent-chat`, `chat-icon`, `chat-message-actions`, `api/types`, `harness-ui-testing`, `public-api`, `providers page`, `workspaces page` — all additive or declared; agent message-action menu is structurally identical to upstream with local theme.ts styling.

## Findings

### HIGH-1 — workspaces page renders the upstream editor tag, which no local component answers

- `src/harness-ui/workspaces/harness-workspaces-page.component.ts:401` (and `:407`): the session file preview renders `<app-code-editor>`. The local component is `DcfCodeEditorComponent` with selector `ngx-decaf-code-editor` (`src/code-editor/components/code-editor/code-editor.component.ts:146`). Upstream's `CodeEditorComponent` owns the `app-code-editor` selector; the port swapped the import name (`:60`) but not the template tag.
- Consequences: new build warning `NG8113: DcfCodeEditorComponent is not used within the template of HarnessWorkspacesPage` (baseline `build:lib` had no warning — a new warning is a finding per checks.md); in a consumer app the preview area renders an unregistered custom element, so the file content never shows.
- Why the suite stayed green: the spec fake `StubCodeEditorComponent` is declared with the same wrong selector `app-code-editor` (`src/harness-ui/testing/harness-ui-testing.ts:1324`), so the 26 page tests exercise a stub that matches the bug instead of the real binding. The REPORT's wholesale justification "same `app-code-editor`/`ngx-decaf-terminal-surface` tags" is true against upstream, false against the local component.
- Fix: use `<ngx-decaf-code-editor>` in the template and point the stub (or the real component) at that selector in the workspaces spec; re-run `test:fast` scoped to the page spec and confirm NG8113 is gone.

### HIGH-2 — reported `test:fast` gate does not hold at HEAD: the packed bundle fails the local isolation spec

- Re-running `npm run test:fast` fails deterministically (isolated run included): `tests/package/bundle-isolation.spec.ts` — 2 failed / 59 passed (61).
  - `./harness-ui FESM imports only its own feature peers plus root/core`: violations `['@decaf-ts/for-angular/agent', '@decaf-ts/ui-decorators/plugin']` (spec line 244).
  - `./harness-ui FESM imports only its explicitly allowed cross-feature entry points`: received `[agent, code-editor, kanban, terminal]` vs allowed `[code-editor, kanban, terminal]` (spec line 255).
- Sources: four new components import `AgentTranslateFallbackPipe` from `@decaf-ts/for-angular/agent` (`src/harness-ui/recovery/harness-recovery-card.component.ts:8`, `src/harness-ui/recovery/harness-recoverable-group.component.ts:7`, `src/harness-ui/chat/harness-rewind-confirm.component.ts:10`, `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:8`) — faithful to upstream, which has no isolation spec; and `session-activities-model.ts` imports the 1.8.0 subpath `@decaf-ts/ui-decorators/plugin`, not in the spec's peer/core allowlist.
- The reported C32 pass ran against a stale `dist/lib`: the failures reproduce with a freshly built `dist/lib` (verified — rebuilt via `build:lib`, re-ran the spec, same 2 failures). Gate ordering let `test:fast` validate a package that predates slices 6–8; the shipped 1.6.0 tarball would violate the SAA-1003 isolation contract.
- Fix (owner decision): update `CROSS_ENTRY_SPECIFIERS['./harness-ui']` to include `'@decaf-ts/for-angular/agent'` and allow the `@decaf-ts/ui-decorators/plugin` subpath for `./harness-ui` (the coupling is upstream's design), then re-run `test:fast` **after** `build:lib`. Alternative if the owner prefers zero cross-entry growth: re-home the fallback pipe or types — larger change, not required for parity.

### MEDIUM-1 — token report missing

- REPORT.md Tokens: "Implementer: not available". The reviewer prompt names a missing token report a finding. Record actual usage or the reason it is unavailable in the closing round.

### Nits (non-blocking)

- `tests/gen-ui/playwright.config.ts:11` carries the upstream comment "repo-wide Jest run"; this repo runs Vitest. Doc accuracy only.
- New menu hook classes in `src/agent/components/chat-message-actions/theme.ts` (`chat-message-actions__menu*`) lack the `dcf-` prefix; deliberate per the REPORT (upstream selector parity for ported specs), recorded here so the deviation stays visible.

## Verified decisions flagged by the implementer

- 6 expected fail vs baseline 5: confirmed — this run reports 6 expected fail; the extra one is the ported upstream `it.fails` known gap in `harness-recovery-card.component.spec.ts`. Accepted; C32's literal text should be corrected when the gate is re-run.
- Workspaces page rebuilt from upstream wholesale: the byte-comparison confirms upstream + exactly the two import renames, and the 26-test spec passes — but see HIGH-1: the "same tags" premise did not hold for the code editor.

## Proofs re-run on this tree (one heavy job at a time)

| Proof | Result |
| --- | --- |
| `port-check.py` i18n / catalog / exports / renames / no-test-lost / deps | all exit 0 |
| `port-check.py` titles (src/agent, src/gen-ui, src/harness-ui api/workspaces/providers) | all exit 0 |
| `port-check.py` hygiene | exit 1 with the single declared hit (untracked `IMPLEMENTER-PROMPT.md`, banned from commit; zero tracked kit references) |
| `npm run test:app` | 58 files / 366 passed — equals baseline |
| `rtk proxy npm run lint` | all files pass |
| `npm run build:lib` (+ `core.css` restored) | exit 0 |
| `npm run build:prod` (+ `environment.ts`, `core.css` restored) | exit 0; pre-existing non-ESM warnings only, plus a pre-existing `graph-renderer.component.scss` budget warning on a file this diff does not touch |
| `npm run storybook:build` | exit 0 |
| e2e gen-ui / harness / workspaces (own configs, one at a time) | 11 / 5 / 5 passed |
| `npm run test:fast` | **2 failed** (HIGH-2); 476 files passed, 7449 passed / 6 expected fail / 1 skipped / 1 todo |

Also verified: release shape (1.6.0 root + lockfile, only the two `^1.8.0` ranges, both installed 1.8.0), `tools/package.json` MPL-2.0 with `tools/LICENSE.md` byte-equal to upstream `schematics/LICENSE.md`, `AGENTS.md`/root `README.md` untouched, HowToUse rows (C26), `title-exceptions.txt` still the empty planner template, `catalog-exceptions.txt` all 134 rows citing the existing TICKET-13-12-2026-03, `ui-decorators-diff.md` claims match the installed 1.8.0 packages (additive `plugin/session-activity`, `plugin/message-action`, integrations client kinds), commit titles `DECAF-26 <type>(<scope>): …` with `Status:` lines and no attribution lines, no screenshot or prompt file tracked.

## Verdict

Two blocking findings (HIGH-1 functional defect on a shipped surface, HIGH-2 a reported gate that does not hold at HEAD), one process finding.

Tokens: not available

VERDICT: CHANGES REQUESTED

## Re-review 1

Scope: the fix commit `799b5038` (8 code files + REPORT/checks docs) against this review's round-1 findings, gates re-run by this reviewer at HEAD in the owner's order.

- **HIGH-1 — resolved.** The workspaces file preview now renders `<ngx-decaf-code-editor>` (`src/harness-ui/workspaces/harness-workspaces-page.component.ts:401,407`) and `StubCodeEditorComponent` answers that selector (`src/harness-ui/testing/harness-ui-testing.ts:1324`), so the 26 page tests exercise the real binding. `npm run build:lib` exit 0 with no warnings — the NG8113 unused-import warning is gone; `src/assets/core.css` restored after the build.
- **HIGH-2 — resolved (owner-approved allowlist).** `bundle-isolation.spec.ts` adds `@decaf-ts/for-angular/agent` to `CROSS_ENTRY_SPECIFIERS['./harness-ui']` and the `@decaf-ts/ui-decorators/plugin` subpath through a new per-entry `ENTRY_EXTRA_ALLOWED` kept out of `FEATURE_SPECIFIERS`, so the root-FESM wall is unchanged. Re-run after `build:lib`: 61/61 isolation tests pass.
- **C32 — corrected** as claimed (`checks.md` states 6 expected fail = baseline 5 + the ported upstream `it.fails`, and the after-`build:lib` ordering).
- **MEDIUM-1 — closed** as "not available", the value the round-1 owner instruction allows.
- **Nits — fixed.** The five Jest→Vitest comment sites read as claimed.

Gates re-run on this tree, one heavy job at a time: `npm run build:lib` exit 0, no warnings (`core.css` restored) → full `npm run test:fast` exit 0: **477 files, 7451 passed, 6 expected fail, 1 skipped, 1 todo** — exactly the REPORT's fix-round numbers, isolation spec included.

Re-review verdict: both blocking findings fixed, the process finding closed, no new issue introduced by the fix diff.

## Two-way audit

Owner rule audited verbatim: nothing from upstream main may be lost and nothing of ours may roll back. Method: mechanical, over the whole upstream range `dc0af142..65c74c42` (10 commits, HEAD of upstream), against our base `7481adc7` and HEAD; neither REPORT, `port-check.py` nor the earlier reviews was trusted. Comparison normalized whitespace, the declared `Decaf`/`Dcf` identifier-prefix renames, the declared `app-code-editor`→`ngx-decaf-code-editor` selector swap and quote style; distinctive tokens (testids, i18n keys, class hooks, function names) were grepped in the real files to separate formatting artifacts from substance. Scripts: throwaway, under the session tmp dir; read-only on both repositories.

### Table A — lost from main (177 upstream range files checked: 91 added + 86 modified; `schematics/*` mapped to `tools/*`)

71 files are byte- or normalization-identical to the range end; 16 more have every upstream-changed line verified present. The 106 files whose verbatim line check flagged were individually resolved — no substantive loss:

| Finding | Files | Upstream change | Where it is here / reason |
| --- | --- | --- | --- |
| `tools/package-lock.json` absent | 1 | `schematics/package-lock.json` license string MIT→MPL-2.0 (2 lines) | Our `tools/` is dependency-free and carries no lockfile; the only paired change (`schematics/package.json` MPL-2.0) is present in our `tools/package.json` |
| Upstream redesigned the agent plugin components | 3 | `1220b276`/`b7d3915d` rewrote `chat-icon` (inline SVG instead of `ngx-decaf-icon`), `chat-message-actions` (native buttons, inline SCSS, `agent.chat.*` keys) and their specs | Not adopted, by the owner's standing decision ("our plugins stay, we already fixed those plugins badly made in main", relayed in the round-1 fix): ours keeps `ngx-decaf-icon`/`ngx-decaf-button` + `theme.ts` + `component.agent.messageActions.*` keys. Substance equivalents verified: menu is focusable (`tabindex="-1"` menu + button trigger, `agent-chat.component.spec.ts:748-769` covers menu interaction), `aria-pressed` present, escape/backdrop close present |
| `agent-chat.component.spec.ts` more-menu test | 1 | `1220b276` asserts the more trigger inside a user message via `[data-action="more"]` | Our spec covers the same menu interaction through `button[role="menuitem"]` with our theme classes (same file, `:748-769`); the selector differs because ours styles through `theme.ts` |
| a11y unique-id scheme in `crud-field` | 3 | `91b06825` introduced `controlId`/`labelId`/`errorId` prefixed with `uid` so same-name fields in two forms never share DOM ids | Same defect already handled here by a different mechanism: `DcfFormFieldDirective.fieldDomId` (instance-unique `inputId` base) with `errorDomId`/`helperDomId` wired into `describedBy` (`form-field.directive.ts:220,240`, `input-field.component.ts:125-133`) |
| Projects card keyboard pattern | 1 | `28e2a0cd` added `role="button"` + enter/space keydown handlers on the card `li` | Deliberate declared divergence (sync-150 "Projects card a11y pattern"): ours is a plain `li` with a sibling select button, natively keyboard-operable; click-to-select preserved |
| JSDoc wording only | 3 | `api/types.ts` workspace-activity doc lines, `harness-ui-testing.ts` doc lines | Types and fakes are present (`WorkspaceSessionActivity` descriptors at `api/types.ts:502+`, `archiveWorkspaceSession`/`unarchiveWorkspaceSession` as `vi.fn` at `harness-ui-testing.ts:977,980`); only the upstream doc-comment phrasing differs |
| Root `README.md` | 1 | `91b06825`+`1220b276` added component-table rows for the new surfaces and simplified the license line | Repo-owned file: the same rows exist in `workdocs/5-HowToUse.md` (C26 verifies them); license text ours. Not mirrored into README by decision |
| Template rewraps / test-porting artifacts | ~90 | Single-line vs multi-line templates, import-list wraps, `jest.*`→`vi.*`, `it.failing`→`it.fails`, localized `agent.chat.*` keys vs `harness.*`, spec-count text | Formatting and the declared sync-150 test-porting adaptations; every sampled distinctive token verified present in the real file (`provider.jira/slack`, `flattenResolved`, `usage-cost-calls`, `workflow-save`, `board-page`, `harness-workflow__button`, catalog keys) |

Reverse direction: for every line upstream **deleted** during the range, none survives here (0 stale lines across all 177 files). Upstream files with no local counterpart: none — every range file exists here at its mapped path.

### Table B — rolled back (855 files differed at base `7481adc7` from upstream `dc0af142`; 48 of them were touched by the two ports; workspaces page checked first)

| Finding | Files | Our base-only content | Status at HEAD |
| --- | --- | --- | --- |
| Workspaces page (priority wholesale take) | 1 | 0 base-only lines vs upstream `dc0af142` | Nothing to lose; additionally 0/619 range-changed lines absent and every base-only line present |
| Catalog keys | 2 | `component.agent.messageActions.delete` (en "Delete message" / pt "Eliminar mensagem") and the tutorial `progress` "{current} / {total}" | Present (`en.json`/`pt.json`, line-level flag was trailing-comma formatting) |
| Plugin/markup substance | 7 | assistant-message class, agent part unions, slash popover `role="status"`/`data-uid`, edge selects, `getParsedResult` mock, kanban loading assertion, storyboard catalog label resolution | All present at HEAD (grepped in the real files) |
| Fake/infra churn | 1 | `harness-ui-testing.ts` Router-shadow stub lines, old `vi.fn` workflow fns | Declared sync-150 deviation (fake no longer shadows the real `Router`); the `workflowRun`/`updateWorkflow`/`createWorkflow` fns are present |
| Declared style/deviation supersessions | 3 | Old board column widths (16/22/13rem), `:host-context(.dcf-palette-dark)` selectors, `version: 1.3.0` | Replaced by the declared deviations (upstream's 16.5/15/18rem values, `:root.dcf-palette-dark`, 1.6.0) — deliberate, recorded in the sync-150 REPORT |

Genuine rollbacks: **0 files**.

Tokens: not available

VERDICT-AUDIT: APPROVED
