# REPORT — entry component contract port, agent slice: chat history + knowledge base selector

**Base commit:** c4170369
**Branch:** newForAngularMigrations
**Planner run:** 2026-12-17

## Playbook

refactoring — the structure changes (interface declaration, theme documentation, test proof shape, README sections); behaviour does not. `OnPush` is kept and never added (POLICY 2026-12-16). No one-way door.

## Classification

Spec route. The task belongs to the `entry-component-contract-port` program, whose roadmap rows 51 and 53 were already assigned to this spec by the orchestrator; the program defines the obligations and `POLICY.md` the evidence. Rows taken: 51 (`DcfChatHistoryComponent`) and 53 (`DcfChatKnowledgeBaseSelectorComponent`), two sequential slices of one spec. Lane G owns the `agent` entry only.

## Trace — behaviour contract as observed at the base

- `DcfChatHistoryComponent` (`ngx-decaf-chat-history`): renders the conversation list as a panel or drawer; sources are `entries` > `entries$` > `routes$` > injected `AGENT_CHAT_HISTORY_SOURCE`; paging is local (`pageSize`) or remote (source page append through `loadMore`); emits `selectChat`, `delete`, `newChat`, `loadMore`, `openChange`; drawer selection/new-chat close the drawer; closed drawers are inert and `aria-hidden`. 34 tests pin this.
- `DcfChatKnowledgeBaseSelectorComponent` (`ngx-decaf-chat-knowledge-base-selector`): dialog listing knowledge entries; sources are `entries` > `sources` > injected `AGENT_CHAT_KNOWLEDGE_BASE_SOURCE`; selection is limited to present ids; select-all/clear; serial upload queue with queued/uploading/done/error rows; delete through the source; Escape/outside click request close; emits `selectionChange`, `countChange`, `openChange`, `entriesChange`, `upload`, `remove`. 42 tests pin this.
- Both classes already declare `@Dynamic()`, `OnPush`, `templateUrl`/`styleUrl`, `elementClass`, and `implements OnInit, IDecafComponent`; both themes are palette-only class maps with no dead slot; both stories live under `src/stories/agent/` with a closing `Dark mode` entry; all 25 template i18n keys exist in `en` and `pt`.

## Pin

The two existing component specs: 34 + 42 = 76 tests. Command:
`npm run test:fast -- --include='**/chat-history.component.spec.ts' --include='**/chat-knowledge-base-selector.component.spec.ts'`.
Runs green at the base (recorded in `evidence/index.md`); no separate pin commit is needed.

## Target shape

Each folder keeps its six artifacts. The two `.component.ts` diffs are exactly the interface reorder (`implements IDecafComponent, OnInit`). Each `theme.ts` gains only the builder-dashboard style JSDoc (`@module`, `@interface`, `@const`, `@type`, `@memberOf module:`); every class string stays byte for byte. Each spec replaces its generic theme scan with a named `expectSlotRendered` walk (21 slots + 2 union keys for history; 42 slots for the knowledge base) that enters each gating state. Each README gains What it is, Consumer API, behavior contracts, Gotchas and Testing, with the scoped `npm run test:fast` include. Stories, templates, styles, types and i18n stay untouched.

## Subtraction list

- `chat-history.component.spec.ts`: the generic `Object.entries` theme walk (lines 527-562) — replaced by the named walk, its invalid-variant fallback assertion preserved.
- `chat-knowledge-base-selector.component.spec.ts`: the generic `Object.keys(theme)` iteration inside the theme test (lines 793-818) — replaced by the named walk over the same states.
- No dead theme slot found in either theme; nothing else to delete.

## Decision

One shape per gap, no proposals subagent used (the change admits no second defensible shape at the size of this diff):

- **Interface literal** — reorder to `implements IDecafComponent, OnInit` in both classes. Alternative rejected: teaching the mechanical gate to match any position; the program audit string is the contract and was settled the same way for row 47 (`chat-conversation`).
- **Theme palette** — keep every class string byte for byte. Alternative rejected: refreshing palette values like the row 46 slice; neither folder carries an off-palette literal and the roadmap gap names only the base contract, so a refresh would be an unrequested visual change.
- **Theme proof** — replace the generic scans with named walks, 1:1 (test counts stay 34 and 42). Alternative rejected: adding a second walk beside the generic scan; two proofs of the same obligation add no evidence and leave the weaker one reading as sufficient.

DECISION FLAGGED FOR REVIEW: deliver this spec as contract alignment (named theme proofs, documented themes, completed READMEs) vs closing the rows as "already resolved" because both classes meet the semantic `IDecafComponent` contract today — the program audit reads the literal mechanical string and the program has no "already resolved" exit for a row whose audit gap is real but shallow, so the spec proceeds with the full contract obligations; if the orchestrator prefers the shorter exit, rows 51/53 could be closed as `ported` after a gate-only check.

## Throughput

- Blocking first steps: none — both folders already hold the six artifacts; the pin is green at base.
- Independent workstreams: S1 (history) and S2 (knowledge base) touch disjoint files and could run in parallel; the spec keeps them sequential by the orchestrator's two-slices decision, one implementer.
- Shared mutable state: only `REPORT.md` and `evidence/index.md`, written by the one implementer; the shared `roadmap.md`/`inventory.tsv` are not edited.
- Smallest safe decomposition: one implementer, two slice commits; the change is eight product files with no shared code.

## Baseline gates at the planning tree

| Gate | Command | Result |
| --- | --- | --- |
| Scoped unit (both specs, one call) | `npm run test:fast -- --include='**/chat-history.component.spec.ts' --include='**/chat-knowledge-base-selector.component.spec.ts'` | green — 2 files, 76 tests |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | green — No errors found |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | green — No errors found |
| Lint | `rtk proxy npm run lint` | green — All files pass linting |
| Shared roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | green — 173 rows, 48 ported, 26 pending, 54 done, 8 in spec, 37 excluded |
| Contract gate, default | `node workdocs/ai/specs/features/entry-component-contract-port-chat-history-knowledge-base/check-chat-history-knowledge-base-contract.mjs` | green — rows 51,53 assigned |
| Contract gate, `--contract` | same `--contract` | red by design before implementation — 46 errors (the plan's gaps) |
| `validate_plan.py` | spec-lean script against this folder | 0 errors, 0 warnings |
| `validate_checks.py` (plain and `--execute`) | spec-lean script against this folder | 0 errors, 0 warnings |

## Delivered components and stories (owner checklist)

| Component | Story file | Story title | Story ids |
| --- | --- | --- | --- |
| `DcfChatHistoryComponent` | `src/stories/agent/chat-history.stories.ts` | `Libraries/Agent/Chat History` | `libraries-agent-chat-history--default`, `libraries-agent-chat-history--dark-mode` |
| `DcfChatKnowledgeBaseSelectorComponent` | `src/stories/agent/chat-knowledge-base-selector.stories.ts` | `Libraries/Agent/Chat Knowledge Base Selector` | `libraries-agent-chat-knowledge-base-selector--documents`, `libraries-agent-chat-knowledge-base-selector--dark-mode` |

Both stories stay untouched; no visual change is expected (no class string moves).

## Roadmap fold (for the orchestrator at close)

Neither shared file is edited by this delivery. When the spec is delivered and reviewed:

- Row 51 (`DcfChatHistoryComponent`): status `in spec entry-component-contract-port-chat-history-knowledge-base` → `done <closing sha>`, spec column `entry-component-contract-port-chat-history-knowledge-base`, gap `no IDecafComponent/base` cleared (theme JSDoc, named slot walk and README sections were also completed; the audit only named the base gap).
- Row 53 (`DcfChatKnowledgeBaseSelectorComponent`): same fold, same clearing of `no IDecafComponent/base`.
- Rows 50, 52 and 54 stay `ported`; no other row changes.

## Complexity

Score: 3/10 — two small existing component folders, eight product files, mechanical contract alignment (interface order, JSDoc, named test walks, README sections) with zero behaviour change and a green 76-test pin.

## Implementation

Delivered on branch `spec/eccp-wave3`, worktree `.claude/worktrees/eccp-wave3`, in two slice commits
plus one evidence commit (the evidence file did not exist at S2 commit time and the shared branch
already carried another lane's commit on top, so amending was not used):

- `8f0b7462` — `DECAF-26 style(agent): prove chat history theme slots by name` (S1)
- `af604e2a` — `DECAF-26 style(agent): name every knowledge base selector theme slot` (S2)
- evidence commit — `DECAF-26 chore(specs): record the chat history and knowledge base selector evidence`

### Structure that changed

- Both classes: `implements OnInit, IDecafComponent` → `implements IDecafComponent, OnInit`; no
  other class change (verified: `git diff 8f0b746^ af604e2 -- '*.component.ts'` is the two class
  lines).
- Both `theme.ts`: JSDoc only (`@module`, `@interface`, `@const`, `@type`, `@memberOf module:`), in
  the `src/builders/dashboard/theme.ts` style. Every class string is unchanged; the contract gate's
  rendered-slot walk and the byte-identical constants confirm it.
- `chat-history.component.spec.ts`: the generic `Object.entries` walk is replaced by an
  `expectSlotRendered(root, classes, message)` helper and a named walk over the 21 slots and both
  `variant` keys, entering populated panel, open drawer loading, closed drawer and empty states;
  the `variant: 'invalid'` fallback assertion stays.
- `chat-knowledge-base-selector.component.spec.ts`: the generic `Object.keys` iteration is replaced
  by the same three-argument `expectSlotRendered` helper and a named walk over all 42 slots in
  populated-with-selection, upload-queue, empty and loading states.
- Both READMEs rebuilt into What it is / Consumer API / Behavior contracts / Gotchas / Testing; the
  existing input/output tables, the knowledge base accessibility section and the native-checkbox
  exception are preserved, and each Testing section names its scoped `npm run test:fast` command.

### Pin and equivalence proof

The pin is the two unchanged component specs, now 34 + 42 = 76 tests, run in ONE call:

```
$ npm run test:fast -- --include='**/chat-history.component.spec.ts' --include='**/chat-knowledge-base-selector.component.spec.ts'
 ✓ for-angular-app src/agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.spec.ts (42 tests) 865ms
 Test Files  2 passed (2)
      Tests  76 passed (76)
```

Equivalence: no behaviour changed. The two class declarations differ only by interface order; the
theme modules differ only by added JSDoc (class strings byte for byte); the specs keep all 76 tests
and replace twice the same generic theme scan with the named walk the contract requires. The contract
gate agrees at HEAD in both modes, and the roadmap gate exits 0:

```
$ node .../check-chat-history-knowledge-base-contract.mjs --contract
check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec, contract green
$ node .../check-roadmap.mjs
check-roadmap: 173 rows, 48 ported, 30 pending, 54 done, 4 in spec, 37 excluded
```

### What got simpler

The spec files lose the dynamic key iteration; a theme-slot failure now names the slot and the
missing token instead of an object key path, and the theme modules are self-documenting.

### Deviations from the plan

- Evidence landed in its own commit instead of being folded into the S2 commit: the file did not
  exist when S2 was committed, and another lane committed on the same shared branch before the
  evidence was written, so amending would have rewritten that lane's history.
- README file links are relative (`./theme.ts`), not `file://` URIs, so they resolve in the
  repository and on any checkout.
- The shared roadmap gate reports different counts than the planning tree (30 pending / 4 in spec
  instead of 26 / 8): the other wave-3 lanes closed their rows on the same branch during this
  delivery. Both rows 51 and 53 are untouched and still read `in spec
  entry-component-contract-port-chat-history-knowledge-base`.

### Flagged decisions

- No new decision beyond the planner's flagged one (contract alignment vs "already resolved"). It
  stays as written; the delivery implemented the contract alignment.
- DECISION FLAGGED FOR REVIEW: the README content restructure folds the knowledge base
  "Accessibility" and "Native-element exception" text under `Behavior contracts` / `Gotchas`
  headings vs keeping them as separate top-level sections — the five-section shape is what the
  program contract names and the gate checks, and every original sentence is preserved.

### Visual check

Not walked: no screenshots (POLICY 2026-12-16) and no class string moved, so no visual delta is
expected. Both stories are untouched; the owner's checklist is the table above.

## Fix round 1

Reviewer: CHANGES REQUESTED, two blocking findings in the READMEs, plus untracked spec artifacts.

- **B1** (`chat-history/README.md`): the gotcha claimed that setting `entries` to `null` with no
  stream switches the component to the injected source. The code does not: the linked signal
  recomputes `[]`, `ngOnInit` is one-shot and the stream effect observes `historyStream()` only.
  Also: the precedence chain omitted `entries` (real order `entries$ > routes$ > entries > source`),
  and the delete bullet said "delegates to the source when one is present" without the
  `usesSource()` guard.
- **B2** (`chat-knowledge-base-selector/README.md`): the gating sentence claimed the header close
  control was gated by `uploadEnabled`/`deleteEnabled`. The template gates the header upload
  control, keeps close unconditional inside `@if (open())`, and gates per-row upload/delete
  separately.

Changed: the three bullets rewritten to the implemented behavior; no product code touched (zero
behavior change). The spec artifacts `plan.md`, `checks.md` and
`check-chat-history-knowledge-base-contract.mjs` were committed with the branch.

Gate output after the fix (verbatim):

```
$ npm run test:fast -- --include='**/chat-history.component.spec.ts' --include='**/chat-knowledge-base-selector.component.spec.ts'
 Test Files  2 passed (2)
      Tests  76 passed (76)
```

```
$ rtk proxy npm run lint
Linting "for-angular"...
All files pass linting.
$ node .../check-chat-history-knowledge-base-contract.mjs
check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec
$ node .../check-chat-history-knowledge-base-contract.mjs --contract
check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec, contract green
```

## Tokens

- planner: input 132190, output 52349, cache read 8370999, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 102131, output 27631, cache read 7205869, cache write 0, cost_usd not available (session-usage.py)
