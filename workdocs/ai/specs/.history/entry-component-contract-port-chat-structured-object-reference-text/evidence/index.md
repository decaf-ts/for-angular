# Evidence index — entry component contract port, agent slice: chat structured object + chat reference text

Planner run: 2026-12-17, branch `newForAngularMigrations`, base commit `abba34bc`. The planning tree
is not clean: `git status --short` shows sibling lanes' edits to
`workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` and
`evidence/inventory.tsv` (rows 62 and 93 already assigned to this spec), an out-of-scope ticket, a
sibling spec folder (`apex-tailadmin-visual-parity`) and a task folder
(`workdocs/ai/tasks/components-checklist/`). This delivery does not touch any of them; every
status/gap change is reported in `REPORT.md` for the orchestrator to fold at close.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "pode adicionar __pycache__ ao ignore,
segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug -
uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the mechanical contract gate plus
deterministic specs and the recorded gate commands. A visual check may be noted narratively in
`REPORT.md` without a PNG. The new contract gate fails if an image file appears under this spec
folder.

## Chosen rows

- Roadmap row 62 of 173: `DcfChatStructuredObjectComponent`
  (`ngx-decaf-chat-structured-object`), added 2026-12-10 in `ae2bd906`, entry `agent`; audited gap
  `off-palette hex #0f766e`.
- Roadmap row 93 of 173: `DcfChatReferenceTextComponent` (`ngx-decaf-chat-reference-text`), added
  2026-12-07 in `d87bfc0a`, entry `agent`; audited gap `no spec; off-palette hex #2f9e9e,#6b5bd2`.
- Both rows are assigned to this spec by the orchestrator (`in spec
  entry-component-contract-port-chat-structured-object-reference-text` in `roadmap.md` and
  `evidence/inventory.tsv`). The components share no product file, so they are two sequential
  slices of one spec, the lower-risk row (62) first.
- Lane 3 owns only the `agent` entry; other lanes own their entries and are not touched.

## Re-verification of rows 62 and 93 against the code (audit is from 2026-12-16)

Checked artifact by artifact:

| Contract artifact | Row 62 - structured object | Row 93 - reference text | Gap |
| --- | --- | --- | --- |
| `<name>.component.ts` | `@Dynamic()` at 159, `templateUrl`/`styleUrl` at 162-163, `OnPush` at 166, `implements IDecafComponent` at 168, 14 inputs, 2 outputs | `@Dynamic()` at 33, `templateUrl`/`styleUrl` at 35-36, `OnPush` at 40, `implements IDecafComponent` at 42, 6 inputs, `tokens`/`elementClass`, `asReference` | none |
| `<name>.component.html` | renders all 23 slots and `theme.state.*` at 11/51/57/72 | hardcodes `dcf-chat-reference-text__run` at 4, `__chip` at 7 and `__label` at 27; chip variants at 8-16 | row 93 literal classes |
| `<name>.component.scss` | 220 lines on `--gx-*`; `#0f766e` at 45, `rgba(148, 163, 184, 0.08)` at 188, `@keyframes` at 217-221 | 49 lines on `--gx-*`; `#2f9e9e` at 33, `#6b5bd2` at 41-42 | both not `:host`-only |
| `theme.ts` | interface 1-32, constant 34-72, no JSDoc, 23 slots + 5 `state` keys | root slot only, no JSDoc | both lack JSDoc; row 93 lacks the other slots |
| `<name>.component.spec.ts` | 21 tests; partial 10-slot walk at 287-304 (`Object.values(state)` truthiness) | **absent** | row 93 no spec; row 62 no named walk |
| `README.md` | Usage / Inputs / Accessibility; no What it is/Consumer API/Gotchas/Testing | **absent** | row 93 no README; row 62 incomplete |
| story | `src/stories/agent/chat-structured-object.stories.ts`, `title: 'Libraries/Agent/Structured Object'`, closing `Dark mode` | `src/stories/agent/chat-reference-text.stories.ts`, `title: 'Libraries/Agent/Chat Reference Text'`, closing `Dark mode` | none |
| i18n | `component.agent.structuredObject.*` present in en + pt (title, ghost, committed, empty.*, fields, waiting, history, historyUntitled, raw) | no translation key (renders caller text) | none |
| palette-only | audited hex + an unflagged `rgba(148, 163, 184, 0.08)` fallback | audited hexes + all chip presentation on `--gx-*` | both |

Conclusion: both rows are not complete; the gaps are exactly the ones the contract gate reports in
`--contract` mode (24 errors at the base). Neither row is "already resolved".

## `--gx-*` hook audit

`grep -rn -- '--gx-teal-focus|--gx-accent|--gx-surface-soft|--gx-surface-panel|--gx-border-soft|--gx-text-strong|--gx-text-muted|--gx-text-secondary|--gx-surface-hover|--gx-teal-fg|--gx-font-mono' src/`:

- Defined in the graph editor's token assets (`src/diagrams/components/graph/tokens/graph-design.tokens.scss`,
  `src/diagrams/assets/theme/graph-theme.scss`), forwarded app-wide by `src/theme/variables.scss:2`.
- `--gx-surface-hover` is **defined nowhere**; its only occurrence is the fallback site
  `chat-structured-object.component.scss:188`.
- The variables are graph-editor colour tokens; the styling skill forbids porting upstream colour
  tokens into agent surfaces, so the target shape moves the presentation to palette utilities.

## Shipped-utility availability (no asset regeneration needed)

`grep -c` over `src/assets/core.css` for every utility the target shape names: `animate-spin`,
`motion-reduce:animate-none`, `border-dashed`, `text-primary-700`, `dark:text-primary-300`,
`border-success-600`, `dark:border-success-400`, `bg-gray-100`, `dark:bg-gray-800`, `max-w-80`,
`dark:border-primary-400`, `dark:bg-neutral-900`, `focus-visible:outline-primary-600`,
`dark:focus-visible:outline-primary-300`, `min-w-24`, `min-h-11`, `wrap-anywhere` — all present.
`text-[0.82em]` is absent (the stylesheet's `font-size: 0.82em`), which is why the target uses
`text-xs` from the documented type scale instead of an arbitrary value.

## Baseline gates at the planning tree

Run one at a time from the repository root; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped unit + stories | `npm run test:fast -- --include='**/chat-structured-object.component.spec.ts' --include='**/chat-structured-object.stories.spec.ts' --include='**/chat-reference-text.stories.spec.ts'` | 3 files, 27 tests passed (21 + 3 + 3); `Duration 4.03s` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-chat-structured-object-reference-text/check-chat-structured-object-reference-text-contract.mjs` | `check-chat-structured-object-reference-text-contract: rows 62,93 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-chat-structured-object-reference-text-contract.mjs --contract` | expected RED before the implementation — `check-chat-structured-object-reference-text-contract: 24 error(s)`, exit 1 (off-palette `#0f766e` + `rgba(148, 163, 184, 0.08)`, `--gx-*` hooks and stylesheet rules outside `:host` for row 62, missing theme JSDoc both, missing spec/README for row 93, missing `expectSlotRendered`, slot and state/chips proofs) |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-chat-structured-object-reference-text --root .` | `0 error(s), 0 warning(s)`, exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-chat-structured-object-reference-text --root .` | `0 error(s), 0 warning(s)`, exit 0 |

## Scope notes

- `saaskit/angular` was not inspected in this run; only the program audit's reference
  (`agent/components/chat-structured-object/...`, `agent/components/chat-reference-text/...`) was
  used, as recorded in `roadmap.md`. No partially migrated version is claimed.
- `src/stories/agent/chat-structured-object.stories.spec.ts` and
  `src/stories/agent/chat-reference-text.stories.spec.ts` are read by the scoped run and must stay
  untouched; they pass at the base (3 + 3 tests).
- Other lanes own their entries (`charts`, `primitives`, `terminal` + `slots`); nothing outside
  `src/agent/**`, `src/stories/agent/**` and this spec folder belongs to this delivery.

## Implementer evidence

Implementer run 2026-12-17 in the session worktree `.claude/worktrees/wave5`, branch `spec/wave5`.

Commits (only this spec's paths, staged by path):

- S1: `e4012384` `DECAF-26 style(agent): move chat structured object styling into its theme`
- S2 pin: `01731d16` `DECAF-26 test(agent): prove the chat reference text parser and chips`
- S2 reshape: `7d70aa7b` `DECAF-26 style(agent): move chat reference text styling into its theme`
- evidence update: the last commit on top of `7d70aa7b`

S1 scoped run (after the theme absorption):

```
npm run test:fast -- --include='**/chat-structured-object.component.spec.ts' --include='**/chat-structured-object.stories.spec.ts'
✓ for-angular-app src/stories/agent/chat-structured-object.stories.spec.ts (3 tests)
✓ for-angular-app src/agent/components/chat-structured-object/chat-structured-object.component.spec.ts (21 tests)
Test Files 2 passed (2) | Tests 24 passed (24) | Duration 5.02s
```

S2 pin (against the unchanged component, before the reshape):

```
npm run test:fast -- --include='**/chat-reference-text.component.spec.ts'
✓ for-angular-app src/agent/components/chat-reference-text/chat-reference-text.component.spec.ts (14 tests)
Test Files 1 passed (1) | Tests 14 passed (14) | Duration 2.64s
```

Gates at the reviewed HEAD (one heavy job at a time):

| Gate | Command | Real output |
| --- | --- | --- |
| Scoped unit + stories (ONE call) | `npm run test:fast -- --include='**/chat-structured-object.component.spec.ts' --include='**/chat-reference-text.component.spec.ts' --include='**/chat-structured-object.stories.spec.ts' --include='**/chat-reference-text.stories.spec.ts'` | `✓ chat-reference-text.component.spec.ts (15 tests)`, `✓ chat-structured-object.component.spec.ts (21 tests)`, `✓ chat-structured-object.stories.spec.ts (3 tests)`, `✓ chat-reference-text.stories.spec.ts (3 tests)` — `Test Files 4 passed (4)`, `Tests 42 passed (42)`, `Duration 3.61s` |
| Lint | `rtk proxy npm run lint` | `Linting "for-angular"...` / `All files pass linting.` (exit 0) |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found` (exit 0) |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found` (exit 0) |
| Contract state | `node workdocs/ai/specs/features/entry-component-contract-port-chat-structured-object-reference-text/check-chat-structured-object-reference-text-contract.mjs` | `check-chat-structured-object-reference-text-contract: rows 62,93 assigned to this spec` (exit 0) |
| Contract | `node .../check-chat-structured-object-reference-text-contract.mjs --contract` | `check-chat-structured-object-reference-text-contract: rows 62,93 assigned to this spec, contract green` (exit 0) |
| Roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded` (exit 0) |

Walk proofs:

- `git diff --stat abba34bc -- src/agent/components/chat-reference-text src/agent/components/chat-structured-object`
  prints the 10 product targets only (5 per component), `517 insertions(+), 331 deletions(-)`.
- `git diff abba34bc -- src/agent/components/chat-reference-text/reference-tokens.ts src/agent/index.ts src/stories/agent/chat-reference-text.stories.ts src/stories/agent/chat-reference-text.stories.spec.ts src/agent/components/chat-message src/stories/agent/chat-structured-object.stories.ts src/stories/agent/chat-structured-object.stories.spec.ts src/lib/i18n/data/en.json src/lib/i18n/data/pt.json`
  prints no diff (untouched artifacts, exit 0).
- Both stylesheets keep only the `:host` rule; `git diff abba34bc -- ...component.scss` removes every
  presentation rule (217 deleted lines for the structured object, 46 for the reference text).

Visual verification: not performed. The only Storybook server answering on port 6006 belongs to the
main checkout (process cwd `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, not this
worktree), so it does not serve this change; POLICY 2026-12-16 makes the specs the visual contract
and no second server was started.
