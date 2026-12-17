# Review verification — entry component contract port, agent slice: chat history + knowledge base selector

Reviewer run 2026-12-17 in `.claude/worktrees/eccp-wave3`, branch `spec/eccp-wave3`, base
`c4170369`, lane G commits `8f0b7462` (S1), `af604e2a` (S2), `d64a608b` (evidence). Reviewed head
`3352804e`; the shared branch moved during the review (`11dfea5f` → `045e9584`/`3352804e`, other
lanes' commits) and the lane G paths are unchanged since `d64a608b`
(`git diff --stat d64a608b..HEAD -- src/agent/components/chat-history src/agent/components/chat-knowledge-base-selector workdocs/ai/specs/features/entry-component-contract-port-chat-history-knowledge-base`
prints nothing). The gate table below was run at `11dfea5f`, at `3352804e` and the contract gate,
the roadmap gate and the scoped run again at `07d34067` (the tip when this report was written),
with the same results; the outputs are from `3352804e`.

Lane boundary: other lanes' commits and uncommitted files (charts, files, terminal) are not
reviewed here; other lanes' in-progress files are excluded from lane G judgement.

Read directly: `REPORT.md`, `plan.md`, `checks.md`, `evidence/index.md`, `REVIEWER-PROMPT.md`,
`POLICY.md`, the contract gate `check-chat-history-knowledge-base-contract.mjs`, the sibling
delivered slice `workdocs/ai/specs/.history/entry-component-contract-port-chat-code-block-conversation/`,
and the whole lane diff
`git diff c4170369..HEAD -- src/agent/components/chat-history src/agent/components/chat-knowledge-base-selector workdocs/ai/specs/features/entry-component-contract-port-chat-history-knowledge-base`
plus the untracked spec files in that folder.

## Gates at the reviewed head (reviewer rerun)

| Gate | Command | Output |
| --- | --- | --- |
| Scoped unit (ONE call) | `npm run test:fast -- --include='**/chat-history.component.spec.ts' --include='**/chat-knowledge-base-selector.component.spec.ts'` | `Test Files 2 passed (2)` / `Tests 76 passed (76)`; 34 + 42 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Contract (state) | `node .../check-chat-history-knowledge-base-contract.mjs` | `rows 51,53 assigned to this spec`, exit 0 |
| Contract (gate) | `node .../check-chat-history-knowledge-base-contract.mjs --contract` | `rows 51,53 assigned to this spec, contract green`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `173 rows, 48 ported, 30 pending, 54 done, 4 in spec, 37 excluded`, exit 0 |
| Plan validator | `python3 .../spec-lean/scripts/validate_plan.py <spec> --root .` | `0 error(s), 0 warning(s)`, exit 0 |
| Checks validator | `python3 .../spec-lean/scripts/validate_checks.py <spec> --root .` | `0 error(s), 0 warning(s)`, exit 0 |
| Shipped CSS freshness (repo gate, not in the dispatch gate list) | `npm run check:lib-css` | exit 1 — `FAIL src/assets/core.css (committed 217785 bytes, fresh 220842 bytes)`; see note 2 |

Pin: base run recorded in `evidence/index.md` (2 files, 76 tests) matches the head run (34 + 42,
76). No separate pin commit exists; per the playbook that is a recorded-base comparison.

`--contract` was red at the base with 46 errors (recorded by the planner); at the head it is green
in both modes.

## Contract items verified on the code

- Theme class strings byte for byte: `git show c4170369:<theme.ts> | grep -oE "'[^']*'"` vs the
  head file, sorted and diffed, prints no difference for both theme modules. The only theme diff
  lines are added JSDoc (`@module`, `@interface`, `@const`, `@type`, `@memberOf module:`), plus the
  knowledge base's former one-line comment replaced by the JSDoc block.
- Class declarations: each `.component.ts` diff is exactly
  `implements OnInit, IDecafComponent` → `implements IDecafComponent, OnInit`. No other line.
  `@Dynamic()`, `OnPush`, selectors, `templateUrl`/`styleUrl`, `elementClass` and every public
  member are untouched.
- Specs: the only replaced test in each spec is the generic theme scan the plan directs to
  replace. Base and head `it(` counts are 34 and 42 (unchanged). The history walk names all 21
  slots and both `variant` union keys and keeps the `variant: 'invalid'` panel fallback
  (`chat-history.component.spec.ts:542-583`). The knowledge base walk names all 42 slots, entering
  populated-with-selection, upload-queue, empty and loading states
  (`chat-knowledge-base-selector.component.spec.ts:797-865`). The helper is stricter than before:
  it finds one element carrying the full class list and asserts each token.
- Stories untouched: `git diff --stat c4170369..HEAD -- src/stories/agent` prints nothing;
  `DarkMode`/`name: 'Dark mode'` present at `chat-history.stories.ts:97-98` and
  `chat-knowledge-base-selector.stories.ts:107-108`.
- i18n untouched: `git diff --stat c4170369..HEAD -- src/lib/i18n/data` prints nothing; the gate's
  `checkI18n` (25 keys in `en` and `pt`) is green.
- Roadmap: rows 51 and 53 read
  `in spec entry-component-contract-port-chat-history-knowledge-base`; rows 50, 52 and 54 read
  `ported`. `roadmap.md` and `evidence/inventory.tsv` are not touched by the three lane commits.
- No screenshots: `find <spec folder> -iregex '.*\.(png|jpg|jpeg|webp|gif)$'` prints nothing; the
  gate also fails on any image.
- Commit hygiene: three commits, titles `DECAF-26 style(agent)…` / `DECAF-26 chore(specs)…`,
  bodies per the repo format with a `Status:` line, no co-author or tool attribution, no push (the
  branch has no upstream), and each commit touches only lane G paths (S1: four history files; S2:
  four knowledge-base files; evidence: `REPORT.md` + `evidence/index.md`).

## Code-reviewer skill (repo copy, process and checklists applied)

No security, async, resource or exception-handling change: the product diff is an interface
reorder plus JSDoc; the spec diff is test proof rewrite; the READMEs are docs. No `any`,
`@ts-ignore`, `console.log` or `debugger` added; no floating promise introduced; no test skipped or
weakened (test counts kept, helper stricter). The only findings are `doc` type, listed below.

## Blocking findings

### B1 — `src/agent/components/chat-history/README.md:77-78` claims a runtime switch to the injected source that the code does not perform

Proof (read at head `3352804e`):

```
src/agent/components/chat-history/README.md:77-78
- `entries` set to `null` while a stream is absent switches the component to the injected source; it
  does not keep the previous direct list.
```

The code has no watcher for `entries` and reaches the source only in `ngOnInit` (one-shot) and in
`handleLoadMore`:

```
chat-history.component.ts:97   stored = linkedSignal(() => this.entries() ?? [])
chat-history.component.ts:139-154  effect() reads historyStream() only (entries$/routes$)
chat-history.component.ts:158-165  ngOnInit(): one-shot; source page 1 only when entries() === null at init
chat-history.component.ts:196-204  handleLoadMore(): source page page()+1 only when !hasMore()
```

Repro (deterministic from the code): mount with a non-null `[entries]` list and no stream, then set
that input to `null` — `stored` recomputes to `[]` and the empty state renders; no `list()` call is
made, and a later load-more would request page 2, never page 1. The sentence promises a source load
the component does not do. The task requires the READMEs to carry "no claim that contradicts the
code".

Required: rewrite the gotcha to the actual behaviour (the direct list clears to the empty state and
the source is only read at initialisation, or through load-more in source mode), or implement the
switch (out of scope: the plan mandates no behaviour change).

Related, same section (notes, not blocking on their own): line 53 names the precedence
`entries$` → `routes$` → source and omits `entries`, which actually sits between `routes$` and the
source; line 57 says delete "delegates to the source when one is present", while the code requires
`usesSource()` (no direct entries and no stream) as well.

### B2 — `src/agent/components/chat-knowledge-base-selector/README.md:88-89` claims the header close control is gated by `uploadEnabled` / `deleteEnabled`

Proof (read at head `3352804e`):

```
src/agent/components/chat-knowledge-base-selector/README.md:88-89
- Icon-only controls (header upload/close, per-row upload/delete) carry a `title` tooltip mirroring
  their accessible name and exist only while `uploadEnabled` / `deleteEnabled` are true.
```

```
chat-knowledge-base-selector.component.html:17-22  header upload gated by @if (uploadEnabled())
chat-knowledge-base-selector.component.html:23-26  header close rendered unconditionally inside @if (open())
chat-knowledge-base-selector.component.html:83-88  per-row upload gated by @if (uploadEnabled())
chat-knowledge-base-selector.component.html:89-98  per-row delete gated by @if (deleteEnabled())
```

The close control exists with both flags `false`; the sentence contradicts the template. The task
requires the READMEs to carry "no claim that contradicts the code".

Required: say the upload controls are gated by `uploadEnabled`, the per-row delete control by
`deleteEnabled`, and the header close is always present while the dialog is open — or drop "close"
from the gated list.

## Notes (non-blocking)

1. Spec artifacts untracked: `plan.md`, `checks.md` and `check-chat-history-knowledge-base-contract.mjs`
   exist in the folder but not in git (`git ls-files <spec folder>` lists only `REPORT.md` and
   `evidence/index.md`); the gate that proves the delivery would not travel with the branch. Same
   pattern was reported in wave 2 (`.history/entry-component-contract-port-chat-code-block-conversation/evidence/review-verification.md`
   note 1). Recommend committing them in the fix round.
2. `npm run check:lib-css` is red at the wave head (`FAIL src/assets/core.css (committed 217785
   bytes, fresh 220842 bytes)`). Not lane G: the lane adds no class string (proved above), so the
   delta comes from the other wave-3 lanes' theme changes. Shared generated file; the orchestrator
   must regenerate once after all lanes land.
3. `--contract` proves the JSDoc tags, slot references and README sections; the exactness of the 21
   / 42 slot walks in the spec bodies was verified by review of the walk lists and by the green
   runs (a walk that names a nonexistent slot or skips one fails at runtime).
4. Flagged decisions judged: (a) folding the knowledge base Accessibility subsection under
   `Behavior contracts` and the native-element exception under `Gotchas` is accepted — the program
   contract names the five-section shape, every original sentence is preserved, and the
   accessibility content stays a visible `###` section; (b) landing the evidence in a third commit
   is accepted — amending S2 would have rewritten another lane's commit on the shared branch, and
   the extra commit touches only the spec folder. The planner's flagged decision (contract
   alignment vs "already resolved") stands implemented; the base audit gap was real (46 gate
   errors recorded).

## Tokens

- reviewer: not available (this harness exposes no token counters for the run)

## Verdict

CHANGES REQUESTED - 2 blocking findings (B1, B2), both documentation claims contradicting the
code in the new READMEs; every gate and every product-level proof is green at `3352804e`.

## Fix round 1 review (incremental, head `c8a037c9`)

Incremental range `git diff 07d34067..HEAD` (tip `c8a037c9`): only
`src/agent/components/chat-history/README.md`, `src/agent/components/chat-knowledge-base-selector/README.md`
and four spec-folder files (`REPORT.md`, `plan.md`, `checks.md`, the contract gate). No product code
touched; lane G product paths unchanged since `d64a608b`.

### B1 — closed

`chat-history/README.md` at `c8a037c9`:

```
:53  - Source precedence at initialization is `entries$`, then `routes$`, then direct `entries`,
     then the injected `AGENT_CHAT_HISTORY_SOURCE`.
:58  - Deleting ... then delegates to the injected source when `usesSource()` is true (no `entries`
     and no stream) and the source exposes `delete`.
:79  - Setting `entries` to `null` after initialization does not switch the component to the
     injected source: the linked signal recomputes an empty list (the empty state), and `ngOnInit`
     runs once. The source is read at initialization (when `entries` and both streams are null, via
     page 1) or through load-more in source mode, which asks for `page + 1`.
```

Verified against `chat-history.component.ts`: `:97` linked signal recompute, `:139-154` stream
effect, `:158-165` one-shot `ngOnInit`, `:196-204` load-more source page `page + 1`; delete guard
`usesSource() && this.source?.delete` at `:177`. All three statements match the code.

### B2 — closed

`chat-knowledge-base-selector/README.md:88`: "the header upload control is gated by
`uploadEnabled`, the header close control renders whenever the dialog is open, per-row upload is
gated by `uploadEnabled` and per-row delete by `deleteEnabled`. Icon-only controls carry a `title`
tooltip mirroring their accessible name." Verified against the template (`:17-22`, `:23-26`,
`:83-98`); every clause matches.

### Gates at `c8a037c9`

```
$ node .../check-chat-history-knowledge-base-contract.mjs
check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec   (exit 0)
$ node .../check-chat-history-knowledge-base-contract.mjs --contract
check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec, contract green  (exit 0)
$ node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs
check-roadmap: 173 rows, 48 ported, 30 pending, 54 done, 4 in spec, 37 excluded   (exit 0)
$ npm run test:fast -- --include='**/chat-history.component.spec.ts' --include='**/chat-knowledge-base-selector.component.spec.ts'
Test Files  2 passed (2)
     Tests  76 passed (76)
```

Spec artifacts now tracked: `git ls-files <spec folder>` lists `REPORT.md`, `plan.md`,
`checks.md`, `evidence/index.md` and `check-chat-history-knowledge-base-contract.mjs` — note 1
resolved. Note 3 resolved by the same README fix. Note 2 (`check:lib-css`) is unchanged and remains
a wave-shared generated-CSS issue owned by the other lanes/orchestrator; lane G adds no class
string. Note 4 (flagged decisions) unchanged and still accepted.

The fix commit changes no other README claim; the round-1 spot checks of the remaining claims
stand. `REPORT.md` gained a `## Fix round 1` section whose statements match this review.

## Verdict (final)

APPROVED - B1 and B2 closed at `c8a037c9`; contract gate green in both modes, roadmap gate green,
scoped run 76/76; no new blocking finding in the incremental diff.
