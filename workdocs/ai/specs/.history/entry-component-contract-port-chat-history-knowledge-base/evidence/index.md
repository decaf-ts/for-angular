# Evidence index — entry component contract port, agent slice: chat history + knowledge base selector

Planner run: 2026-12-17, branch `newForAngularMigrations`, base commit `c4170369`. The planning
tree is not clean: `git status --short` shows the orchestrator's pre-assignment edits to
`workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` and
`evidence/inventory.tsv` (rows 51 and 53 already assigned to this spec). This delivery does not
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

- Roadmap row 51 of 173: `DcfChatHistoryComponent` (`ngx-decaf-chat-history`), added 2026-12-10 in
  `ae2bd906`, entry `agent`; audited gap `no IDecafComponent/base`.
- Roadmap row 53 of 173: `DcfChatKnowledgeBaseSelectorComponent`
  (`ngx-decaf-chat-knowledge-base-selector`), added 2026-12-10 in `ae2bd906`, entry `agent`;
  audited gap `no IDecafComponent/base`.
- Both rows are assigned to this spec by the orchestrator (`in spec
  entry-component-contract-port-chat-history-knowledge-base` in `roadmap.md` and
  `evidence/inventory.tsv`). The components share no product file, so the series rule allows them
  together; the orchestrator made them two sequential slices of one spec.
- Lane G owns only the `agent` entry; Lane F owns `charts`; no other entry is touched.

## Re-verification of rows 51 and 53 against the code (audit is from 2026-12-16)

Checked artifact by artifact at `c4170369`:

| Contract artifact | Row 51 — history | Row 53 — knowledge base | Gap |
| --- | --- | --- | --- |
| `<name>.component.ts` | `@Dynamic()` at 38, `templateUrl`/`styleUrl` at 41-42, `OnPush` at 53, `implements OnInit, IDecafComponent` at 55, `elementClass` at 121 | `@Dynamic()` at 48, `templateUrl`/`styleUrl` at 52-53, `OnPush` at 63, `implements OnInit, IDecafComponent` at 65, `elementClass` at 72 | both: literal `implements IDecafComponent` absent (order) |
| `.component.html` | exists, slot bindings through `theme.*` | exists, slot bindings through `theme.*` | none |
| `.component.scss` | exists (`:host` sizing only) | exists (`:host display: contents`) | none |
| `theme.ts` | exists, `IChatHistoryTheme` at 1-24, `chatHistoryTheme` at 26-59 | exists, `IChatKnowledgeBaseSelectorTheme` at 2-45, `chatKnowledgeBaseSelectorTheme` at 47-102 | both: no JSDoc (`@module`/`@interface`/`@const`/`@memberOf`) |
| `.component.spec.ts` | exists, 34 tests; generic `Object.entries` walk at 527-562; no `expectSlotRendered` | exists, 42 tests; `expectSlotRendered` at 98-105; generic `Object.keys` iteration at 793-818 | both: slots proven by iteration, not by name |
| `README.md` | exists: Usage, Inputs, Outputs, Behavior, Theme and tests | exists: Import, Usage, Inputs, Outputs, Behavior, Accessibility, Native-element exception, Testing | both: no `Consumer API`, no `Gotchas`, no `npm run test:fast` |
| story | `src/stories/agent/chat-history.stories.ts`, `title: 'Libraries/Agent/Chat History'`, `DarkMode` at 97 | `src/stories/agent/chat-knowledge-base-selector.stories.ts`, `title: 'Libraries/Agent/Chat Knowledge Base Selector'`, `DarkMode` at 107 | none |
| off-palette literals | none found (hex / `rgb()` / `hsl()` / `color-mix`) | none found | none |
| theme slots rendered | all 21 slots + 2 union keys referenced by template or class | all 42 slots referenced by template or class | no dead slot |
| i18n keys | 10 keys under `component.agent.history` present in `en` and `pt` | 15 keys under `component.agent.knowledge_base_selector` present in `en` and `pt` | none |

`@decaf-ts/for-angular` counterparts (read-only, inspected, never modified): same files and the same
gaps — no theme JSDoc, `implements OnInit, IDecafComponent`, generic theme scans, READMEs without
the contract sections. Nothing there is migrated further than this checkout.

## Gate runs at the planning tree (recorded output, 2026-12-17)

Scoped unit run (one call):

```
$ npm run test:fast -- --include='**/chat-history.component.spec.ts' --include='**/chat-knowledge-base-selector.component.spec.ts'
 ✓ for-angular-app src/agent/components/chat-history/chat-history.component.spec.ts (34 tests) 639ms
 ✓ for-angular-app src/agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.spec.ts (42 tests) 929ms
 Test Files  2 passed (2)
      Tests  76 passed (76)
```

Typechecks:

```
$ npx tsc -p tsconfig.spec.json --noEmit
TypeScript: No errors found
$ npx tsc -p tsconfig.lib.json --noEmit --sourceMap
TypeScript: No errors found
```

Lint:

```
$ rtk proxy npm run lint
Linting "for-angular"...
All files pass linting.
```

Shared roadmap gate:

```
$ node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs
check-roadmap: 173 rows, 48 ported, 26 pending, 54 done, 8 in spec, 37 excluded
exit 0
```

New contract gate, default mode (row assignment only):

```
$ node workdocs/ai/specs/features/entry-component-contract-port-chat-history-knowledge-base/check-chat-history-knowledge-base-contract.mjs
check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec
exit 0
```

New contract gate, `--contract` mode, before implementation — red by design, exactly the gaps the
plan names:

```
$ node .../check-chat-history-knowledge-base-contract.mjs --contract
ERROR contract: DcfChatHistoryComponent lacks the literal 'implements IDecafComponent' (the mechanical contract string)
ERROR contract: DcfChatHistoryComponent theme.ts lacks the '@module' JSDoc tag
ERROR contract: DcfChatHistoryComponent theme.ts lacks the '@interface' JSDoc tag
ERROR contract: DcfChatHistoryComponent theme.ts lacks the '@const' JSDoc tag
ERROR contract: DcfChatHistoryComponent theme.ts lacks the '@memberOf module:' JSDoc tag
ERROR contract: the DcfChatHistoryComponent spec never names the 'drawerOpen' slot; the theme contract is not proven
ERROR contract: the DcfChatHistoryComponent spec never names the 'drawerClosed' slot; the theme contract is not proven
ERROR contract: the DcfChatHistoryComponent spec never names the 'headerActions' slot; the theme contract is not proven
ERROR contract: the DcfChatHistoryComponent spec never names the 'skeletonRow' slot; the theme contract is not proven
ERROR contract: the DcfChatHistoryComponent spec never names the 'skeletonAvatar' slot; the theme contract is not proven
ERROR contract: the DcfChatHistoryComponent spec never names the 'skeletonLines' slot; the theme contract is not proven
ERROR contract: the DcfChatHistoryComponent spec never names the 'skeletonLine' slot; the theme contract is not proven
ERROR contract: the DcfChatHistoryComponent spec never names the 'skeletonShort' slot; the theme contract is not proven
ERROR contract: the DcfChatHistoryComponent spec never names the 'status' slot; the theme contract is not proven
ERROR contract: the DcfChatHistoryComponent spec never names the 'emptyComponent' slot; the theme contract is not proven
ERROR contract: the DcfChatHistoryComponent spec has no expectSlotRendered helper (theme slots proven through the DOM)
ERROR contract: DcfChatHistoryComponent README has no Consumer API section
ERROR contract: DcfChatHistoryComponent README has no Gotchas section
ERROR contract: DcfChatHistoryComponent README does not document the scoped test command (npm run test:fast)
ERROR contract: DcfChatKnowledgeBaseSelectorComponent lacks the literal 'implements IDecafComponent' (the mechanical contract string)
ERROR contract: DcfChatKnowledgeBaseSelectorComponent theme.ts lacks the '@module' JSDoc tag
ERROR contract: DcfChatKnowledgeBaseSelectorComponent theme.ts lacks the '@interface' JSDoc tag
ERROR contract: DcfChatKnowledgeBaseSelectorComponent theme.ts lacks the '@const' JSDoc tag
ERROR contract: DcfChatKnowledgeBaseSelectorComponent theme.ts lacks the '@memberOf module:' JSDoc tag
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'panel' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'headerActions' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'iconButton' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'fileInput' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'toolbar' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'selectAll' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'entryCheckbox' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'entryName' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'entryMeta' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'entryActions' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'danger' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'queueTitle' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'queueList' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'queueRow' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'queueName' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'queueStatus' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'queueDismiss' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'footer' slot; the theme contract is not proven
ERROR contract: the DcfChatKnowledgeBaseSelectorComponent spec never names the 'footerCount' slot; the theme contract is not proven
ERROR contract: DcfChatKnowledgeBaseSelectorComponent README has no Consumer API section
ERROR contract: DcfChatKnowledgeBaseSelectorComponent README has no Gotchas section
ERROR contract: DcfChatKnowledgeBaseSelectorComponent README does not document the scoped test command (npm run test:fast)

check-chat-history-knowledge-base-contract: 46 error(s)
exit 1
```

Spec validators:

```
$ python3 <spec-lean>/scripts/validate_plan.py <this spec folder>
validate_plan: 0 error(s), 0 warning(s)
exit 0
$ python3 <spec-lean>/scripts/validate_checks.py <this spec folder>
validate_checks: 0 error(s), 0 warning(s)
exit 0
$ python3 <spec-lean>/scripts/validate_checks.py <this spec folder> --execute   # from the repo root
validate_checks: 0 error(s), 0 warning(s)
exit 0
```

## Screenshots

None produced, stored or indexed (POLICY 2026-12-16). No file in this folder matches
`*.png|*.jpg|*.jpeg|*.webp|*.gif`.

## Implementer runs at HEAD (2026-12-17)

Slices committed on branch `spec/eccp-wave3`: `8f0b7462` (S1, chat history) and `af604e2a` (S2,
knowledge base selector). Other lanes commit to the same branch concurrently; the gate runs below
are against the working tree as it stood when each command ran.

S1 scoped run (before the S1 commit):

```
$ npm run test:fast -- --include='**/chat-history.component.spec.ts'
 ✓ for-angular-app src/agent/components/chat-history/chat-history.component.spec.ts (34 tests) 610ms
 Test Files  1 passed (1)
      Tests  34 passed (34)
```

S2 scoped run (before the S2 commit):

```
$ npm run test:fast -- --include='**/chat-knowledge-base-selector.component.spec.ts'
 ✓ for-angular-app src/agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.spec.ts (42 tests) 1001ms
 Test Files  1 passed (1)
      Tests  42 passed (42)
```

Contract and roadmap gates after both slices:

```
$ node .../check-chat-history-knowledge-base-contract.mjs
check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec
exit 0
$ node .../check-chat-history-knowledge-base-contract.mjs --contract
check-chat-history-knowledge-base-contract: rows 51,53 assigned to this spec, contract green
exit 0
$ node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs
check-roadmap: 173 rows, 48 ported, 30 pending, 54 done, 4 in spec, 37 excluded
exit 0
```

Final gates at HEAD (one call for both specs):

```
$ npm run test:fast -- --include='**/chat-history.component.spec.ts' --include='**/chat-knowledge-base-selector.component.spec.ts'
 ✓ for-angular-app src/agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.spec.ts (42 tests) 865ms
 Test Files  2 passed (2)
      Tests  76 passed (76)
```

```
$ rtk proxy npm run lint
Linting "for-angular"...
All files pass linting.
$ npx tsc -p tsconfig.spec.json --noEmit
TypeScript: No errors found
$ npx tsc -p tsconfig.lib.json --noEmit --sourceMap
TypeScript: No errors found
```

The roadmap gate counts differ from the planning-tree run because the other wave-3 lanes closed
their rows on the same branch during this delivery; both rows 51 and 53 still read `in spec
entry-component-contract-port-chat-history-knowledge-base` and the gate exits 0.
