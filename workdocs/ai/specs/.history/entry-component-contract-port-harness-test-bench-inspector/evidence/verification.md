# Verification — entry component contract port, harness-ui slice (agent test bench and block inspector)

Reviewer run: 2026-12-16, branch `newForAngularMigrations`, reviewed HEAD `55f90bc1` (commits
`147b21d3`, `098c9005`, `55f90bc1`). No screenshot produced, stored or indexed (`POLICY.md`,
2026-12-16). Read-only review: no product code edited, no branch switch, no commit.

## Where the gates ran

When the review started, the shared checkout's working tree carried the in-flight palette slice
(roadmap row 80, `harness-block-palette` moved into `harness-block-palette/` with
`public-api.ts:54` and `harness-workflow-canvas.component.ts:9` still importing the flat path). A
scoped run in the shared tree then failed on that sibling state, not on this delivery:

```
✘ [ERROR] Could not resolve "./workflow/harness-block-palette.component"
    src/harness-ui/public-api.ts:54:36
✘ [ERROR] Could not resolve "./harness-block-palette.component"
    src/harness-ui/workflow/harness-workflow-canvas.component.ts:9:36
```

Every gate was therefore rerun against the exact committed content of the reviewed HEAD
(`git archive 55f90bc1 | tar -x -C <tmp>` plus a `node_modules` symlink to this repository's
installed dependencies), one heavy job at a time. The checkout, its branch and the sibling
worktree state were left untouched. The palette sibling then landed (`7069deb2`, `fe8220c2`) and
the product tree became clean again; the scoped suite was rerun in the real checkout on that tree
(delivery files unchanged) and passed `Test Files 7 passed (7)`, `Tests 61 passed (61)` in 6.79 s.

## Gate results at the reviewed HEAD

| Gate | Command | Output | Result |
| --- | --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-agent-test-bench*.spec.ts' --include='**/harness-block-inspector*.spec.ts' --include='**/harness-workflow-canvas*.spec.ts' --include='**/workflow/i18n.spec.ts'` | `Test Files 7 passed (7)`, `Tests 61 passed (61)`, 7.67 s (bench 6, bench story 3, inspector 10, inspector story 3, canvas 33, canvas story 2, i18n 4) | pass |
| App unit | `npm run test:app` | `Test Files 75 passed (75)`, `Tests 439 passed (439)`, 23.67 s | pass |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 | pass |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no output, exit 0 (version 6.0.3) | pass |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no output, exit 0 | pass |
| Contract (state) | `node .../check-harness-test-bench-inspector-contract.mjs` | `check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec`, exit 0 | pass |
| Contract (gate) | `node .../check-harness-test-bench-inspector-contract.mjs --contract` | `check-harness-test-bench-inspector-contract: rows 78-79 assigned to this spec, contract green`, exit 0 | pass |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | worktree: `check-roadmap: 173 rows, 48 ported, 68 pending, 3 done, 17 in spec, 37 excluded`, exit 0; HEAD archive: `70 pending, 15 in spec`, exit 0 (sibling assignments account for the delta) | pass |

## Checks (26 of 26)

| Check | Verdict | Evidence |
| --- | --- | --- |
| C1 | pass | Both folders carry `.ts/.html/.scss/theme.ts/.spec.ts/README.md`; flat files gone; `public-api.ts:311` exports from `./studio/harness-agent-test-bench/harness-agent-test-bench.component`; contract gate green. |
| C2 | pass | `templateUrl`/`styleUrl` at component `.ts:55-56`; no inline `template:`/`styles:`/`host`; `.scss` only `:host { display: block; }`. |
| C3 | pass | Selector, `agent` input (default `undefined`), `input`/`busy`/`error`/`result` signals, `run()` with `testAgent(agent.id, { input })` and `takeUntilDestroyed` unchanged; spec drives DOM + fake API; 6 tests green. |
| C4 | pass | `IHarnessAgentTestBenchTheme`/`harnessAgentTestBenchTheme` with the 14 slots; `bubbleSys/User/Agent` repeat the `bubble` base plus `--sys/--user/--agent`; theme test reads the constant and finds each slot's tokens in the DOM (13 slots + `error` on a failing mount). |
| C5 | pass | Grep over the four files: zero hex, zero `color-mix`, zero functional colour literals, zero `--dcf-alias-*`; `text-white` replaces `#fff`; 12 `dark:` occurrences in `theme.ts`; no relative `src/lib` import. |
| C6 | pass | Template keeps `agent-test-result/-output/-meta/-input/-run`, adds `agent-test-error` on the `role="alert"` paragraph; translated `aria-label` and all five `harness.studio.test.*` keys present; live Error story shows the alert. |
| C7 | pass | `run()` unchanged; the three behavior tests are the originals with testid selectors (same assertions); live: Run result meta `openai / gpt-5-mini · 0.002 USD · 82 tokens`, No agent `disabled` + `not-allowed` + `opacity 0.6`, Busy disabled. |
| C8 | pass | `implements IDecafComponent`, `@Dynamic()`, `className`/`uid` (`dcf-harness-agent-test-bench-*`)/`locale`/`refreshing`/`enableDarkMode`, `elementClass`; dark effect toggles `AngularEngineKeys.DARK_PALETTE_CLASS` inside `untracked`; spec asserts signal surface and the palette reaction. |
| C9 | pass | `README.md` has What it is, Consumer API (selector, `agent`, signals, `run()`), Behavior (meta line, error mapping, no-agent rule), i18n keys, data-testid contract, Gotchas, Spec command. |
| C10 | pass | `public-api.ts` and `harness-agent-library/harness-agent-library.component.ts:23` import the folder path; no flat `studio/harness-agent-test-bench.component` import anywhere (`grep` clean). |
| C11 | pass | Inspector folder has the six artifacts; flat files gone; `public-api.ts:333` exports from the folder; contract gate green. |
| C12 | pass | `templateUrl`/`styleUrl` at component `.ts:52-53`; no inline metadata; `.scss` only `:host` (`display: block; min-width: 14rem`). |
| C13 | pass | Selector, `block`/`agents` inputs with defaults, `change`/`remove` outputs, `routing`/`exec` computeds, four patch methods byte-identical to base (plus new members); `OnPush` kept; spec drives the rendered DOM. |
| C14 | pass | `IHarnessBlockInspectorTheme`/`harnessBlockInspectorTheme` with the 17 slots; the previously unused `label` slot paints every field label span; theme test asserts 16 slots from a full `llm` block and `empty` from an unbound mount, all from the constant. |
| C15 | pass | Same palette grep on the inspector files: clean; `routeValue` now explicit `text-gray-900 dark:text-white`; 12 `dark:` occurrences; no relative `src/lib` import. |
| C16 | pass | 25 `inspector-*` testids in the template; section `aria-label`, `role="status"` empty state, `<fieldset>`/`<legend>` and all 24 `harness.workflow.inspector.*` keys present; live Default shows title/kind/id/label/prompt/model/routes (block/cheap/fallback only, agent row only when bound)/exec fieldset + 6 exec inputs/remove; Block kinds gallery shows 9 hosts with kind/command/condition/options/message fields and 9 remove buttons. |
| C17 | pass | Empty/absent remove, label patch, llm/agent fields, routing agent-name resolution, exec projection, config merge with empty-key drop, comma parsing, agent options, kind fields and `remove.emit(block.id)` preserved — the seven behavior tests are the originals with testid selectors; all green. |
| C18 | pass | Same `IDecafComponent`/`@Dynamic()`/dark-in-`untracked` wiring; spec asserts signal surface, root class join and palette reaction. |
| C19 | pass | Inspector `README.md` documents What it is, Consumer API, Kind branches, Config merge and comma parsing, i18n keys, data-testid contract, Gotchas, Spec command. |
| C20 | pass | `harness-workflow-canvas.component.ts:39` imports the folder path; canvas spec selects `inspector-remove`/`inspector-id`; canvas story plays and app `workflow-canvas.page.spec.ts` select `inspector-kind`; no `.harness-inspector__*` query in `src`/`tests` (only historical spec docs mention it). |
| C21 | pass | Bench 6 exports, inspector 9 exports, both closing `Dark mode` with `darkModeTemplate` + `ngx-decaf-theme-toggle-button`; both module JSDoc blocks keep the characteristics; bench Error play selects `[data-testid="agent-test-error"]`; both story specs unchanged and green. |
| C22 | pass | `src/harness-ui/README.md` adds the two names additively after the sibling lines; the remaining-inline parity sentence is intact. |
| C23 | pass | `evidence/index.md` records every gate command with its result line and the scoped file breakdown (matches the rerun). |
| C24 | pass | Rows 78-79 read `in spec entry-component-contract-port-harness-test-bench-inspector` in `roadmap.md` and `inventory.tsv` (HEAD and worktree); row 80 is outside this spec; roadmap and both contract-gate modes exit 0. |
| C25 | pass | 61 tests across the 7 scoped files; app run 75 files / 439 tests with the re-pointed page spec. |
| C26 | pass | Lint and both typechecks green. |

## Code review (code-reviewer skill)

Analyzer over `3bc56f6c..HEAD` (whole range, siblings included): complexity 9/10, 92 files. The only
findings touching this delivery were false positives under the skill's own rules: a "blocking call on
async operation" on `harness-agent-test-bench.component.ts` (the Angular `subscribe`), and
`theme.ts` scored 78/100 for its class-string mapping (a configuration table, excluded by
`rules/universal.md`). Commit-message complaints about the `DECAF-26` prefix contradict repository
decision 2026-12-11/12 (Conventional Commits after the `DECAF-26` prefix). No security, async,
resource or exception findings in the delivered files.

## Live scenario (prose only, no screenshot)

The Storybook server already up on `localhost:6006` was reused (never a second one). Walked in the
browser at desktop and 390 px:

- `Components/Harness/Agent Test Bench`: Default (sample bubble, prompt input and run button in one
  foot row), Run result (output bubble, user bubble, meta `openai / gpt-5-mini · 0.002 USD · 82
  tokens`), No agent (button `disabled`, `cursor: not-allowed`, `opacity: 0.6`), Busy (disabled),
  Error (`data-testid="agent-test-error"` with `role="alert"` and `Test bench unavailable.`), Dark
  mode (host carries `dcf-palette-dark`, title computes `rgb(255,255,255)`, in-canvas
  `ngx-decaf-theme-toggle-button` present).
- `Components/Harness/Block Inspector`: Default (LLM: title, kind, id, label/prompt/model, routing
  rows block/cheap/fallback, execution fieldset with legend and 6 inputs, remove), Empty
  (`role="status"`, no remove), Agent block (select with orchestrator/reviewer, resolved route
  `Agent Reviewer`), Block kinds (9 hosts: trigger, llm, agent, human, command, branch, parallel,
  merge, notify, each kind field present), Dark mode (host `dcf-palette-dark`, white title, dark
  input surface, toggle present).
- Workflow canvas `Select node` play passes against the re-pointed `inspector-kind` testid.
- At 390 px: no document horizontal overflow on either screen; bench foot stays one line (45 px
  row holding 38 px input and button); inspector host keeps its 14rem minimum (224 px).
- One unrelated Storybook console error during the walk (`SB_CORE-COMMON_0015
  OpenServiceRemoteCommandUnhandledError: ... story-docs.extractStoryDocs`) — Storybook internals,
  not the components.

## Findings

No blocking finding. Notes for the orchestrator/owner:

1. **Shared-checkout note (not this delivery).** At the start of the review a scoped run in the
   shared tree failed on the in-flight palette move (`public-api.ts:54`,
   `harness-workflow-canvas.component.ts:9` still imported the flat
   `harness-block-palette.component`). The palette slice has since landed (`7069deb2`, `fe8220c2`)
   and the scoped suite passes in the real checkout; nothing in this delivery depended on it.
2. **Spec artifacts untracked.** `plan.md`, `checks.md`, `prompt-frontend.md` and
   `check-harness-test-bench-inspector-contract.mjs` are untracked at HEAD (only `REPORT.md` and
   `evidence/index.md` are committed by `55f90bc1`); the sibling agent-studio slice committed the
   same artifact set. They should ride the closing/archive commit so a fresh checkout can rerun the
   gate every proof names.
3. **Flagged decisions accepted as recorded**: two components in one spec (rows 78-79, empty
   folder overlap), per-component folders, the 25 `inspector-*` testids replacing the class hook
   surface (all consumers re-pointed), native controls kept, the duplicated `bubbleSys/User/Agent`
   literals (the criterion requires them to repeat the base), the explicit `routeValue` palette
   colour, and `graphify-out` in the commits (the repository commit rule runs and stages
   `graphify update`, so those diffs are mandated, not this slice's edit). No REPORT-only commit
   exists in this delivery.
4. **Solid primary button** keeps `text-white` in both palettes (no `dark:text-*`); this is the
   styling skill's solid-primary rule and the frozen C5/C15 checks do not require a per-colour dark
   pair — noted, not a defect.
5. The bench result wrapper lost the unused `harness-test-bench__result` class (no rule existed;
   the testid is the contract) — consistent with deviation (a) of `REPORT.md`.

## Tokens

- reviewer: not available (the harness exposes no token counts for this run)
