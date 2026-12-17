# Evidence index — entry component contract port, agent slice: chat skill row + chat message

Planner run: 2026-12-17, branch `spec/wave5`, base commit `c7868d45`. The planning tree is not
clean: `git status --short` shows the orchestrator's edits to
`workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` and
`evidence/inventory.tsv` (rows 94 and 105 already assigned to this spec), an out-of-scope ticket
(`TICKET-17-12-2026-03-apexcharts-and-gridstack-declared-as-dep.md`), sibling spec folders
(`apex-tailadmin-visual-parity`) and a task folder (`workdocs/ai/tasks/components-checklist/`).
This delivery does not touch any of them; every status/gap change is reported in `REPORT.md` for the
orchestrator to fold at close.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "pode adicionar __pycache__ ao
ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de
ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the mechanical contract gate plus
deterministic specs and the recorded gate commands. A visual check may be noted narratively in
`REPORT.md` without a PNG. The new contract gate fails if an image file appears under this spec
folder.

## Chosen rows

- Roadmap row 94 of 173: `DcfChatSkillRowComponent` (`ngx-decaf-chat-skill-row`), added 2026-12-07
  in `d87bfc0a`, entry `agent`; audited gap `no spec; off-palette hex #2f9e9e,#3c9a5f,#d9534f`.
- Roadmap row 105 of 173: `DcfChatMessageComponent` (`ngx-decaf-chat-message`), added 2026-11-20 in
  `24097fad`, entry `agent`; audited gap `off-palette hex #0f172a,#92400e,#e2e8f0`.
- Both rows are assigned to this spec by the orchestrator (`in spec
  entry-component-contract-port-chat-skill-row-message` in `roadmap.md` and
  `evidence/inventory.tsv`). The components share one consumer edge (the message renders the skill
  row), but no product file, so they are two sequential slices of one spec, the row with no spec
  and no README (94) first.
- Lane 2 owns only the `agent` entry; other lanes own `charts`, `cron`, `code-editor`+`math` and
  are not touched.

## Re-verification of rows 94 and 105 against the code (audit is from 2026-12-16)

Checked artifact by artifact:

| Contract artifact | Row 94 - skill row | Row 105 - message | Gap |
| --- | --- | --- | --- |
| `<name>.component.ts` | `@Dynamic()` at 44, `templateUrl`/`styleUrl` at 47-48, `OnPush` at 51, `implements IDecafComponent` at 53, `elementClass` at 69, 11 inputs, `toggle` output, `view`/`expanded`/`running`/`statusIcon`/`contentId`/`setExpanded`/`onTrigger` | `@Dynamic()` at 44, `templateUrl`/`styleUrl` at 47-48, `OnPush` at 61, `implements IDecafComponent` at 63, `elementClass` at 104, 17 inputs, 3 computed values, 12 helper methods | none |
| `<name>.component.html` | literal `dcf-chat-skill-row__*` classes at 7/17/21/27/33/49/58/67/76; only the root joins `elementClass()` | 27 literal `dcf-chat-message__*` class strings; only `theme.toolSummary` is bound | both templates literal |
| `<name>.component.scss` | 108 lines on `--gx-*`; `#2f9e9e` at 7 and 42, `#d9534f` at 15 and 85, `#3c9a5f` at 19, `rgba(0, 0, 0, 0.02)` at 92 | 247 lines on `--gx-*`; `#0f172a` at 193, `#e2e8f0` at 194, `#92400e` at 222; caret `@keyframes` at 233 and reduced-motion media query at 243 | both not `:host`-only |
| `theme.ts` | root slot only, no JSDoc (lines 1-9) | 23 slots + a 6-key `state` map, no JSDoc, `amber-*` chips at 58 and 63, arbitrary font sizes at 41/42/43/51/59 | both lack JSDoc; row 94 lacks the slots; row 105 off-palette chips |
| `<name>.component.spec.ts` | **absent** | 25 tests; partial walk at 369-405 (first class of each slot + `Object.values(state)` truthiness) | row 94 no spec; row 105 no named walk |
| `README.md` | **absent** | Usage at 5, Inputs at 16, Structured parts at 33; no contract sections | row 94 no README; row 105 incomplete |
| story | `src/stories/agent/chat-skill-row.stories.ts`, `title: 'Libraries/Agent/Chat Skill Row'` at 26, closing `DarkMode` at 111-112 | `src/stories/agent/chat-message.stories.ts`, `title: 'Libraries/Agent/Message'` at 39, closing `DarkMode` at 93-94 | none |
| i18n | `agent.chat.skill.*` through `AgentTranslateFallbackPipe` with English fallbacks (no catalog entry) | `component.agent.message.*` present in en + pt (role, streaming, tool, toolDetails, actions) | none |
| palette-only | audited hexes + `rgba(0, 0, 0, 0.02)` + all presentation on `--gx-*` | audited hexes + `amber-*` chips (several utilities not shipped) | both |

Conclusion: both rows are not complete; the gaps are exactly the ones the contract gate reports in
`--contract` mode (58 errors at the base). Neither row is "already resolved".

## `--gx-*` hook audit

`grep -rn -- '--gx-' src/agent/components/chat-skill-row src/agent/components/chat-message`:

- Defined in the graph editor's token assets (`src/diagrams/components/graph/tokens/graph-design.tokens.scss`,
  `src/diagrams/assets/theme/graph-theme.scss`), forwarded app-wide by `src/theme/variables.scss`.
  `#92400e` is `--gx-warning-fg-deep` there; `#0f172a`/`#e2e8f0` are the code-surface fallbacks of
  `--gx-surface-code`/`--gx-text-code`.
- The variables are graph-editor colour tokens; the styling skill forbids porting upstream colour
  tokens into agent surfaces, so the target shape moves the presentation to palette utilities.

## Shipped-utility availability

Checked against `src/assets/core.css` before the delivery (the sheet is regenerated by
`npm run build:lib-css` and gated by `npm run check:lib-css`):

| Utility | Shipped at base |
| --- | --- |
| `border-l-4`, `border-l-primary-500`, `border-l-success-500`, `border-l-error-500` | yes |
| `border-l-neutral-400` | no |
| `bg-neutral-50`, `text-neutral-900` | no |
| `bg-white`, `text-neutral-600`, `dark:text-neutral-300`, `border-neutral-200`, `dark:border-neutral-700`, `dark:bg-neutral-900`, `dark:text-neutral-100` | yes |
| `max-w-80`, `text-ellipsis`, `whitespace-nowrap`, `overflow-hidden`, `rounded-lg` | yes |
| `bg-warning-50`, `border-warning-300`, `text-warning-700`, `dark:border-warning-600` | yes |
| `text-warning-900`, `dark:bg-warning-950`, `dark:text-warning-100` | no |
| `bg-amber-50`, `border-amber-300`, `dark:bg-amber-950`, `dark:text-amber-100`, `dark:border-amber-800` | no (only `text-amber-200`/`text-amber-900` ship) |
| `max-w-[min(82%,46rem)]` | yes |
| `animate-pulse`, `motion-reduce:animate-none` | yes |

Consequence: the current `amber-*` chips lose their tinted surface and border in consumers today;
the warning mapping fixes a real defect, and the regeneration adds the four missing utilities.

## Baseline gates at the planning tree

Run one at a time from the repository root; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped unit + stories + consumer | `npm run test:fast -- --include='**/chat-skill-row.stories.spec.ts' --include='**/chat-message.component.spec.ts' --include='**/chat-message.stories.spec.ts' --include='**/agent-chat.component.spec.ts'` | 4 files, 74 tests passed (3 + 25 + 3 + 43); `Duration 5.89s` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Generated CSS | `npm run check:lib-css` | `ok   src/assets/core.css` / `ok   src/assets/tailwind.consumer.css` / `ok   src/assets/tailwind.theme.css` / `All committed generated CSS matches its sources.`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-chat-skill-row-message/check-chat-skill-row-message-contract.mjs` | `rows 94,105 assigned to this spec`, exit 0 (raw output: `evidence/contract-base-state.txt`) |
| New spec contract | `node .../check-chat-skill-row-message-contract.mjs --contract` | expected RED before the implementation — 58 errors (raw output: `evidence/contract-base-red.txt`) |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py entry-component-contract-port-chat-skill-row-message --root .` | `0 error(s), 0 warning(s)`, exit 0 (`evidence/validate-plan.txt`) |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py entry-component-contract-port-chat-skill-row-message --root .` | `0 error(s), 0 warning(s)`, exit 0 (`evidence/validate-checks.txt`) |

## Contract gate state at the base

- Default mode is green after the row 94/105 assignment and fails if either row leaves this spec or
  a neighbour (93, 106) enters it, or the roadmap/inventory disagree.
- `--contract` mode is red by design before the implementation: 58 errors covering the missing
  skill-row spec and README, the missing theme JSDoc on both themes, the off-palette literals
  (`#2f9e9e`, `#3c9a5f`, `#d9534f`, `#0f172a`, `#e2e8f0`, `#92400e`, `rgba(0, 0, 0, 0.02)`), the
  `--gx-*` hooks, the presentation rules outside `:host` in both stylesheets, the `amber-*` chips,
  the partial 23-slot walk and the missing `expectSlotRendered`/map-key proofs, and the message
  README sections. The reviewed HEAD must flip it green.

## Artifact pointers

- Plan: `../plan.md`; checks: `../checks.md`; report: `../REPORT.md`; prompts: `../IMPLEMENTER-PROMPT.md`,
  `../REVIEWER-PROMPT.md`; frontend complement: `../prompt-frontend.md`; gate:
  `../check-chat-skill-row-message-contract.mjs`.
- Raw outputs: `contract-base-state.txt`, `contract-base-red.txt`, `validate-plan.txt`,
  `validate-checks.txt` (this folder).
