# Evidence index — entry component contract port, agent slice: chat code block + chat conversation

Planner run: 2026-12-16, branch `spec/entry-component-contract-port-builder-dashboard`, base commit
`dee91418`. The planning tree is not clean: `git status --short` shows sibling lanes' edits to
`workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` and
`evidence/inventory.tsv` (rows 46 and 47 already assigned to this spec). This delivery does not
touch either shared file; every status/gap change is reported in `REPORT.md` for the orchestrator to
fold at close.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "eh pra seguir com a spec, só saia se
eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos
stories. passa a lista e segue a spec, 4 lanes por vez".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the mechanical contract gate plus
deterministic specs and the recorded gate commands. A visual check may be noted narratively in
`REPORT.md` without a PNG. The new contract gate fails if an image file appears under this spec
folder.

## Chosen rows

- Roadmap row 46 of 173: `DcfChatCodeBlockComponent` (`ngx-decaf-chat-code-block`), added
  2026-12-10 in `ae2bd906`, entry `agent`; audited gap `off-palette hex
  #8b9cb3,#90cdf4,#9ae6b4,#cbd5e0`.
- Roadmap row 47 of 173: `DcfChatConversationComponent` (`ngx-decaf-chat-conversation`), added
  2026-12-10 in `ae2bd906`, entry `agent`; audited gap `no IDecafComponent/base`.
- Both rows are assigned to this spec by the orchestrator (`in spec
  entry-component-contract-port-chat-code-block-conversation` in `roadmap.md` and
  `evidence/inventory.tsv`). The components share no product file, so the series rule would allow
  them together; the orchestrator made them two sequential slices of one spec.
- Lane B owns only the `agent` entry; other lanes own their entries and are not touched.

## Re-verification of rows 46 and 47 against the code (audit is from 2026-12-16)

Checked artifact by artifact:

| Contract artifact | Row 46 — code block | Row 47 — conversation | Gap |
| --- | --- | --- | --- |
| `<name>.component.ts` | `@Dynamic()` at 278, `templateUrl`/`styleUrl` at 281-282, `OnPush` at 285, `implements IDecafComponent` at 287 | `@Dynamic()` at 32, `templateUrl`/`styleUrl` at 35-36, `OnPush` at 39, `implements AfterViewChecked, IDecafComponent` at 41 | row 47 literal `implements IDecafComponent` absent (order) |
| `<name>.component.html` | renders 7 top-level slots + `theme.tokens[token.type]`; no `theme.state` | renders all 7 slots across default/scrolled states | none |
| `<name>.component.scss` | `:host` display rule only | `:host` sizing rule only | none |
| `theme.ts` | interface 3-13, constant 15-39; six hex fallbacks at 27-32; dead `state` at 12 and 34-38; no JSDoc | interface 1-9, constant 11-23; no JSDoc | row 46 hex + dead state; both lack JSDoc |
| `<name>.component.spec.ts` | 16 tests; theme test at 251-265 (7 slots by `querySelector`, token/state truthiness); no `expectSlotRendered` | 19 tests; generic `Object.values` theme walk at 322-335; no `expectSlotRendered` | both lack the named DOM walk |
| `README.md` | Usage / Inputs and output / Presentation details; no Consumer API, Gotchas or Testing | Usage / API; no Consumer API, Gotchas or Testing | both READMEs incomplete |
| `@Dynamic()` / base | present / `IDecafComponent` | present / literal order | row 47 order only |
| story | `src/stories/agent/chat-code-block.stories.ts`, `title: 'Libraries/Agent/Code Block'`, closing `Dark mode` | `src/stories/agent/chat-conversation.stories.ts`, `title: 'Libraries/Agent/Chat Conversation'`, closing `Dark mode` | none |
| palette-only classes | six off-palette hexes (token fallbacks) | none (gray/primary palette only) | row 46 only |
| i18n | `component.agent.codeBlock.{label,copy,copied}` in en + pt | `component.agent.conversation.{aria,empty,scroll_to_bottom,download}` in en + pt | none |

Conclusion: both rows are not complete; the gaps are exactly the ones the contract gate reports in
`--contract` mode. Neither row is "already resolved".

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only),
  `src/agent/components/chat-code-block/` and `.../chat-conversation/`: the reference holds the same
  six artifacts with the same gaps (hex token fallbacks, dead `state`, no theme JSDoc, generic theme
  walk, README without Consumer API/Gotchas/Testing).
- `diff -u` against this checkout: the component classes and themes differ in formatting only
  (double vs single quotes, union member layout, line wraps); the READMEs are identical.
- Conclusion: there is no partially migrated version to carry over; the port is contract alignment
  in this repository.

## Baseline gates at the planning tree

Run one at a time from the repository root; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/chat-code-block.component.spec.ts' --include='**/chat-conversation.component.spec.ts'` | 2 files, 35 tests passed (16 + 19); `Duration 2.68s` |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-chat-code-block-conversation/check-chat-code-block-conversation-contract.mjs` | `check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-chat-code-block-conversation-contract.mjs --contract` | expected RED before the implementation — 21 errors: 6 hex token values, dead `state` record + its spec assertions, `--gx-code-*` hooks, missing theme JSDoc (both), missing `expectSlotRendered` (both), missing README sections (both), conversation `implements` literal |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-chat-code-block-conversation --root .` | `0 error(s), 0 warning(s)`, exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-chat-code-block-conversation --root .` | `0 error(s), 0 warning(s)`, exit 0 |

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/chat-code-block.component.spec.ts' --include='**/chat-conversation.component.spec.ts'` | 2 files, 35+ tests passed |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics printed |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics printed |
| 5 | Contract (state) | `node .../check-chat-code-block-conversation-contract.mjs` | `rows 46,47 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node .../check-chat-code-block-conversation-contract.mjs --contract` | exit 0 after the implementation |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Implementation run: pending. Every command runs from the worktree root, one heavy job at a time;
output lines pasted verbatim.

| # | Gate | Command | Output |
| --- | --- | --- | --- |
| 0 | Pin (before, step 1) | `npm run test:fast -- --include='**/chat-code-block.component.spec.ts' --include='**/chat-conversation.component.spec.ts'` | pending |
| 1 | Scoped lib unit (after S2) | same command | pending |
| 2 | Lint | `rtk proxy npm run lint` | pending |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | pending |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | pending |
| 5 | Contract (state) | `node .../check-chat-code-block-conversation-contract.mjs` | pending |
| 6 | Contract (gate) | `node .../check-chat-code-block-conversation-contract.mjs --contract` | pending |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | pending |

Equivalence proof (to be completed by the implementer): the 35-test pin ran green before the change
(row 0) and the same spec plus the two new theme walks runs green at HEAD (row 1); the conversation
theme class strings are byte-identical to the base; the code block token classes change value only,
per the AC 1 palette map; the removed `state` record and `--gx-code-*` hooks leave no reference
behind. No screenshot is produced, stored or indexed (`POLICY.md`, 2026-12-16).

## Gates at the implemented HEAD (implementer)

Run 2026-12-16 in the session worktree `.claude/worktrees/eccp-wave2`, branch
`spec/entry-component-contract-port-program`, one heavy job at a time. Base pin at the planning tree
was 35 tests; every line below is the real output at HEAD.

S1 commit `0ec50efc` (chat code block). S2 commit: the commit carrying this evidence.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit (ONE call) | `npm run test:fast -- --include='**/chat-code-block.component.spec.ts' --include='**/chat-conversation.component.spec.ts'` | `Test Files 2 passed (2)` / `Tests 35 passed (35)`; `Duration 2.55s` |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` (12.5 s) |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no diagnostics, exit 0 (11.9 s) |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no diagnostics, exit 0 (5.4 s) |
| New spec state | `node .../check-chat-code-block-conversation-contract.mjs` | `check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-chat-code-block-conversation-contract.mjs --contract` | `check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec, contract green`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded`, exit 0 |

Intermediate observations: after S1 the `--contract` mode still failed with exactly the nine S2
errors (conversation `implements` literal, four missing theme JSDoc tags, missing
`expectSlotRendered`, missing Consumer API/Gotchas sections, missing `npm run test:fast`); after S2
it exits 0. The pin stayed green after each slice (16 tests after S1, 19 after S2, 35 in the final
one-call run).
