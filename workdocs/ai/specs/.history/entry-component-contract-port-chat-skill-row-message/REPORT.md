# Report — entry component contract port, agent slice: chat skill row + chat message

**Base commit:** c7868d45

## Playbook: refactoring

Route: **spec** via `spec-lean`. Roadmap rows 94 (`DcfChatSkillRowComponent`,
`ngx-decaf-chat-skill-row`) and 105 (`DcfChatMessageComponent`, `ngx-decaf-chat-message`), both
assigned to this spec by the orchestrator, reach the component contract: the skill row's stylesheet
rules move into its documented theme as palette utilities with `dark:` pairs, it gains its missing
component spec and README, the message's stylesheet and template rules move into its documented
theme, its `amber-*` chips and code-surface literals become palette utilities, its spec proves every
slot and every union key through the rendered DOM, and its README gains the contract sections. No
behavior changes: every public member, input, output, selector, class hook, i18n key and the
skill-row view model stay byte-identical.

The classification is the spec route by the program's own rules (series roadmap, sibling specs and
the task's delivery list: plan, checks, report, prompts, frontend prompt, evidence and contract
gate). The playbook is `refactoring` because the structure and the documentation change and the
behavior does not.

## Trace

Read in full before planning: both component folders (`src/agent/components/chat-skill-row/` and
`src/agent/components/chat-message/`, including `skill-row.model.ts`), both stories and their story
specs (`src/stories/agent/chat-skill-row.stories*.ts`, `chat-message.stories*.ts`), the consumer
edge (`src/agent/components/agent-chat/` template, class and spec; `src/agent/components/chat-message/chat-message.component.html`
binds the skill row and the reference text), `src/agent/index.ts`, the delivered sibling slice
(`src/agent/components/chat-code-block/` and its theme/spec helper), the i18n catalogs
(`src/lib/i18n/data/en.json`, `pt.json`), the palette source (`src/tailwind.theme.css`), the shipped
utilities (`src/assets/core.css`) and its freshness gate (`bin/check-lib-css.mjs`), the `--gx-*`
token definitions (`src/diagrams/components/graph/tokens/graph-design.tokens.scss`,
`src/diagrams/assets/theme/graph-theme.scss`), the program roadmap, inventory and `POLICY.md`.

Slot usage was mapped against the templates: the skill row renders one root section plus trigger,
label, separator, name, state icon/text, chevron, error and instructions/body elements, all as
literal class strings and stylesheet rules; the message renders 27 distinct presentation surfaces,
all as literal class strings or stylesheet rules except `theme.toolSummary` and the root join.

## Pin

The characterization test for the delivered behaviour is the scoped run:

`npm run test:fast -- --include='**/chat-message.component.spec.ts' --include='**/chat-skill-row.stories.spec.ts' --include='**/chat-message.stories.spec.ts' --include='**/agent-chat.component.spec.ts'`

4 files, 74 tests (25 + 3 + 3 + 43), green at the base commit (recorded in `evidence/index.md`). It
captures the message rendering, both stories and the agent-chat consumer that selects the message's
class hooks. It must stay green after every slice.

The skill row has no coverage today: per the playbook's "No coverage in the area → the pin is the
implementer's first commit", the new `chat-skill-row.component.spec.ts` behaviour half (view model +
rendering against the unchanged component) is the implementer's first S1 commit, green at the base;
the theme-slot `expectSlotRendered` walk is added in the reshape commit.

## Target shape

- `src/agent/components/chat-skill-row/theme.ts`: documented `IChatSkillRowTheme` +
  `chatSkillRowTheme` (`as const satisfies`), slots `root`, `trigger`, `label`, `separator`, `name`,
  `nameRunning`, `status`, `chevron`, `error`, `instructions`, `instructionsError`, `body` and a
  `state` map keyed `running`/`ok`/`error`/`stopped`, palette-only with `dark:` pairs.
- `src/agent/components/chat-skill-row/chat-skill-row.component.html`: every presentation class bound
  through `theme`, the state accent merged conditionally; `data-state`, `aria-expanded`/
  `aria-controls`, the disabled trigger, the `contentId` region and every `dcf-chat-skill-row__*`
  hook kept.
- `src/agent/components/chat-skill-row/chat-skill-row.component.scss`: `:host` box rule only.
- `src/agent/components/chat-skill-row/chat-skill-row.component.spec.ts` (new): view model,
  rendering, dark palette, `IDecafComponent` members and the named `expectSlotRendered` walk.
- `src/agent/components/chat-skill-row/README.md` (new): What it is, Consumer API, behavior
  contracts, Gotchas, Testing.
- `src/agent/components/chat-message/theme.ts`: documented `IChatMessageTheme` with 27 slots and the
  maps `state` (6 keys), `bodyState` (4), `toolState` (3), palette-only with `dark:` pairs.
- `src/agent/components/chat-message/chat-message.component.html`: every class bound through
  `theme`; `data-role`, `aria-busy`, projections, part switch, GenUI seam and the consumer hooks
  kept.
- `src/agent/components/chat-message/chat-message.component.scss`: `:host` box rule only.
- `src/agent/components/chat-message/chat-message.component.spec.ts`: the 25 tests kept unweakened,
  the partial slot walk replaced by the named `expectSlotRendered` walk.
- `src/agent/components/chat-message/README.md`: the five contract sections, existing content kept.
- `src/assets/core.css`: regenerated with `npm run build:lib-css` only when the final theme strings
  introduce utilities it lacks; `npm run check:lib-css` is the gate.

## Subtraction list

The `--gx-*` hooks and off-palette literals in both stylesheets, the `@keyframes` and
`prefers-reduced-motion` caret rules, the `amber-*` chip classes, and every literal presentation
class string in both templates. Nothing else is deleted; no public member, input, output, selector,
class hook, i18n key or the skill-row view model changes.

## Decision

One obvious shape: the change is the program's fixed contract — palette-only theme class maps,
`:host`-only stylesheets, documented `theme.ts`, every slot and union key proven through the
rendered DOM, README contract sections — and the delivered reference of this entry (rows
46/47/51/53/62/93, named by the dispatch) pins it. No fix proposals were written; the shape admits
no second valid answer. The sub-calls that did have alternatives are flagged for review:

- `DECISION FLAGGED FOR REVIEW:` move the whole stylesheets into the themes (reference shape) vs
  delete only the audited literal fallbacks and keep the `--gx-*` hooks — the program's delivered
  shape and the styling skill's ban on upstream colour tokens settle it; the hooks are graph-editor
  tokens and the graph theme is forwarded app-wide only for the demo.
- `DECISION FLAGGED FOR REVIEW:` map the skill-row accents to `primary` (`#2f9e9e`), `success-500`
  (`#3c9a5f`) and `error-500` (`#d9534f`) vs keep the teal/off-palette values as literals — the
  palette has no teal family and literals are exactly the audited gap; success and error are the
  semantic families the replaced hexes encoded.
- `DECISION FLAGGED FOR REVIEW:` map the message code surface `#0f172a`/`#e2e8f0` to
  `bg-neutral-950 text-neutral-100` vs keep the slate literals — the delivered chat-code-block uses
  that exact pair for the permanent code surface, and the palette defines no slate family.
- `DECISION FLAGGED FOR REVIEW:` map the `amber-*` chips to the `warning` scale and regenerate
  `src/assets/core.css` vs keep amber — amber is not a palette family and several amber utilities
  are absent from the shipped sheet, so the chips are unstyled in consumers today; the regeneration
  fixes a real defect and `check:lib-css` gates it.
- `DECISION FLAGGED FOR REVIEW:` keep the existing arbitrary font sizes (`text-[0.68rem]` etc.) vs
  replace them with the documented type scale — type sizes are not colour literals; keeping them
  preserves the typography, and the sheet is regenerated anyway for the warning scale.
- `DECISION FLAGGED FOR REVIEW:` replace the caret `@keyframes` with `animate-pulse`/
  `motion-reduce:animate-none` utilities vs keep a non-`:host` stylesheet rule — the reference shape
  is `:host`-only and both utilities ship in `core.css`.
- `DECISION FLAGGED FOR REVIEW:` keep four skill-row `state` keys including `stopped` (unused by
  `resolveSkillState` today) vs three keys — keying the declared view-state union keeps a future
  status compile-checked, and the key is proven through a direct theme render in the spec.

## Throughput

Sequential: two slices, S1 (row 94) then S2 (row 105). No parallel batches; the files are disjoint
but the second slice depends on the shared conventions the first establishes, and one implementer
runs both.

## Complexity

**5** — two small component folders, behaviour-preserving palette/contract alignment; one theme
absorbing a 108-line stylesheet plus a new 12-slot theme, a new spec (view model + rendering + theme
walk) and a new README, one theme absorbing a 247-line stylesheet plus a 27-slot/13-key theme, a
template rewiring and a strengthened spec; one consumer spec guards the hooks; one generated sheet
may be refreshed; no shared code, no public behaviour change, no one-way door.

## Baseline gates at the planning tree

| Gate | Command | Result |
| --- | --- | --- |
| Scoped unit + stories + consumer | `npm run test:fast -- --include='**/chat-skill-row.stories.spec.ts' --include='**/chat-message.component.spec.ts' --include='**/chat-message.stories.spec.ts' --include='**/agent-chat.component.spec.ts'` | 4 files, 74 tests passed (3 + 25 + 3 + 43); `Duration 5.89s` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Generated CSS | `npm run check:lib-css` | `All committed generated CSS matches its sources.`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-chat-skill-row-message/check-chat-skill-row-message-contract.mjs` | `rows 94,105 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-chat-skill-row-message-contract.mjs --contract` | expected RED before the implementation — 58 errors (missing skill-row spec and README, missing theme JSDoc both, off-palette `#2f9e9e`/`#3c9a5f`/`#d9534f`/`#0f172a`/`#e2e8f0`/`#92400e`, `rgba(0, 0, 0, 0.02)`, `--gx-*` hooks, stylesheet rules outside `:host` both, `amber-*` chips, the partial slot walk and the missing `expectSlotRendered`/slot/map-key proofs, message README sections) |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py entry-component-contract-port-chat-skill-row-message --root .` | `0 error(s), 0 warning(s)`, exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py entry-component-contract-port-chat-skill-row-message --root .` | `0 error(s), 0 warning(s)`, exit 0 |

## Delivered components (owner delivery list)

Rows 94 and 105 are planned here; the list below is the delivery checklist the implementer fills
with its final state (story path, title, story ids):

| Row | Component | Story path | Story title | Story ids |
| --- | --- | --- | --- | --- |
| 94 | `DcfChatSkillRowComponent` (`ngx-decaf-chat-skill-row`) | `src/stories/agent/chat-skill-row.stories.ts` | `Libraries/Agent/Chat Skill Row` | `Default`, `Statuses`, `Expanded`, `Error`, `NoOutput` (No output), `LongContent` (Long content), `DarkMode` (Dark mode) - Storybook `libraries-agent-chat-skill-row--default`, `--statuses`, `--expanded`, `--error`, `--no-output`, `--long-content`, `--dark-mode` |
| 105 | `DcfChatMessageComponent` (`ngx-decaf-chat-message`) | `src/stories/agent/chat-message.stories.ts` | `Libraries/Agent/Message` | `Default`, `assistant`, `user`, `streaming`, `withNestedParts`, `withAttachments`, `system`, `error`, `pending`, `DarkMode` (Dark mode) - Storybook `libraries-agent-message--default`, `--assistant`, `--user`, `--streaming`, `--with-nested-parts`, `--with-attachments`, `--system`, `--error`, `--pending`, `--dark-mode` |

## Tokens

- planner: input 147823, output 78327, cache read 9151777, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 157969, output 93961, cache read 22426625, cache write 0, cost_usd not available (session-usage.py)

## Implementation (implementer)

Appended by the implementer below this line: what was changed and why, deviations from the plan,
difficulties, flagged decisions, the changed files, each proof's real output, the tokens, and the
documented symbols.

Run 2026-12-17 in the session worktree `.claude/worktrees/wave6`, branch `spec/wave6`, base
`c7868d45`. Three sibling lanes (charts, cron, code-editor+math) share the worktree and branch;
their commits interleave with this lane's. Commits below are path-scoped to this lane; no push, no
attribution.

- pin `0aa6601` `DECAF-26 test(agent): pin the chat skill row view model and rendering`
- S1 `09433ff` `DECAF-26 style(agent): move chat skill row styling into its theme`
- S2 `569488b` `DECAF-26 style(agent): move chat message styling into its theme`
- spec-folder commit (REPORT/checks/evidence/prompts), last on top of `569488b`

### Structure that changed

- `chat-skill-row/theme.ts`: documented module/interface/const JSDoc in the
  `chat-code-block/theme.ts` style; twelve slots (`root`, `trigger`, `label`, `separator`, `name`,
  `nameRunning`, `status`, `chevron`, `error`, `instructions`, `instructionsError`, `body`) plus a
  `state` map keyed by `SkillRowView['state']` (`running` `border-l-primary-500`, `ok`
  `border-l-success-500`, `error` `border-l-error-500`, `stopped` `border-l-neutral-400`), every
  class a palette utility with its `dark:` pair. The former `--gx-*` rules and the off-palette
  hexes (`#2f9e9e`, `#3c9a5f`, `#d9534f`, `rgba(0, 0, 0, 0.02)`) are gone.
- `chat-skill-row.component.html`: every presentation class binds through `theme`
  (`[ngClass]`, with the state accent merged on the root); `data-state`, `aria-expanded` /
  `aria-controls`, the native disabled trigger, the `contentId` region and every
  `dcf-chat-skill-row__*` hook are kept. `CommonModule` joins the component imports for `ngClass`.
- `chat-skill-row.component.scss`: `:host` box rule only (105 presentation lines removed).
- `chat-skill-row.component.spec.ts` (new): 15 behaviour tests (view model, rendering, dark
  palette, `IDecafComponent` signals) plus two named `expectSlotRendered` tests (12 slots and the
  four state accents; `stopped` proven through a direct theme render because `resolveSkillState`
  never returns it today).
- `chat-skill-row/README.md` (new): What it is, Consumer API, behavior contracts, Gotchas, Testing.
- `chat-message/theme.ts`: documented interface/const; the 27 slots gain `textStreaming`,
  `rolePending`, `metaUser` and `listsUser`, and the `state` (6), `bodyState` (4) and `toolState`
  (3) maps are typed by the role/status unions so a new member fails the compile. `bodyState.user`,
  `bodyState.system` and `bodyState.error` are complete bubble strings (layout plus surface)
  selected instead of `body`; `bodyState.pending` (`opacity-70`) is the only additive entry;
  `rolePending` replaces `role` and `toolStatus` carries no colour (the `toolState` accent owns
  it), because Tailwind resolves competing utilities by compiled order, not markup order (the
  first draft merged base and state strings and the mid-build self-check against `core.css`
  showed `bg-white` and `text-neutral-500` sorting after the intended state colours). The
  `amber-*` chips move to the `warning` scale, the code surface to `bg-neutral-950
  text-neutral-100`, the caret keeps `animate-pulse`/`motion-reduce:animate-none`, and the graph
  teal user wash moves to the `primary` scale.
- `chat-message.component.html`: every presentation class binds through `theme` (state merged on
  the article, `bodyState`/`pending` additively on the body, `toolState` on the tool status), with
  `data-role`, `aria-busy`, the projections, the part switch, the GenUI seam and the
  `dcf-chat-message__text` / `--action-chip` / `--attachment` hooks kept.
- `chat-message.component.scss`: `:host` box rule only (247 presentation lines removed).
- `chat-message.component.spec.ts`: the 25 delivered tests kept unweakened; the partial walk
  replaced by the named `expectSlotRendered` walk (27 slots, 6 `state` keys, 4 `bodyState` keys,
  3 `toolState` keys, each in a state that renders it) - 28 tests total.
- `chat-message/README.md`: the five contract sections, keeping the Usage/Inputs/Structured-parts
  content.
- `src/assets/core.css`: regenerated with `npm run build:lib-css`; it now ships the utilities the
  new themes need and the sheet lacked (`bg-neutral-50`, `text-neutral-900`,
  `border-l-neutral-400`, `text-warning-900`, `dark:bg-warning-950`, `dark:text-warning-100`,
  `border-t-error-500`, `max-h-72`, the arbitrary font sizes and offsets), verified by
  `npm run check:lib-css`.

### Pin and equivalence proof

- S1 pin: `chat-skill-row.component.spec.ts` behaviour half against the unchanged component -
  green at the base (`0aa6601`): `Test Files 1 passed (1)`, `Tests 15 passed (15)`,
  `Duration 3.39s`. It stays green after the reshape (17 tests with the two walk tests).
- Base pin: the scoped run (message component, both story specs, agent-chat consumer) green at
  the base per `evidence/index.md`; re-run at the reviewed HEAD below (94 tests).
- Equivalence: behaviour-preserving refactor. The class-by-class move was checked against the
  deleted stylesheet diff; no template binding was removed, `skill-row.model.ts` is byte-identical
  (`git diff c7868d45 --` prints nothing), both stories and story specs, `src/agent/index.ts` and
  both i18n catalogs print no diff.
- What got simpler: two 108/247-line stylesheets reduced to their `:host` box rule; presentation
  is one documented class map per component; the message theme slots are now proven per token
  through the rendered DOM instead of a first-class truthiness check; the skill row has behaviour
  proof at all.

### Proofs (real output at the reviewed HEAD; commands as `checks.md` names them)

- Scoped unit + stories + consumer, ONE call:
  `Test Files 5 passed (5)`, `Tests 94 passed (94)`, `Duration 7.41s`
  (17 skill-row + 28 message + 3 skill-row story + 3 message story + 43 agent-chat).
- Contract state (`check-chat-skill-row-message-contract.mjs`): exit 1, 6 error(s), every one the
  shared roadmap/inventory assignment (see the flagged decision below); zero contract findings.
- Contract (`--contract`): exit 1, the same 6 errors and no other line - the contract half is
  green (base had 58 contract errors).
- The same gate run read-only against the main checkout (which carries the orchestrator's
  uncommitted assignment) prints `check-chat-skill-row-message-contract: rows 94,105 assigned to
  this spec`, exit 0.
- Roadmap (`check-roadmap.mjs`): `check-roadmap: 173 rows, 48 ported, 18 pending, 70 done, 0 in
  spec, 37 excluded`, exit 0. The row assignment is not in this branch (flagged below).
- Spec types (`npx tsc -p tsconfig.spec.json --noEmit`): `TypeScript: No errors found`, exit 0.
- Lib types (`npx tsc -p tsconfig.lib.json --noEmit --sourceMap`): `TypeScript: No errors found`,
  exit 0.
- Lint (`rtk proxy npm run lint`): `All files pass linting.`, exit 0.
- Generated CSS (`npm run check:lib-css`): `ok   src/assets/core.css`, `ok
  src/assets/tailwind.consumer.css`, `ok   src/assets/tailwind.theme.css`, `All committed
  generated CSS matches its sources.`, exit 0.
- Untouched-artifact walk (`git diff c7868d45 --` model, barrel, both stories and story specs,
  both i18n catalogs, the two shared roadmap files): 0 lines.
- Spec folder screenshot check: 0 image files.
- Checks validator (`validate_checks.py <checks.md> --root .`): `0 error(s), 0 warning(s)`, exit 0.

### Deviations from the plan

- `DECISION FLAGGED FOR REVIEW:` `DcfChatSkillRowComponent` gains `CommonModule` in its `imports`
  (a file outside the `## Files to change` list) vs keeping the literal `[class...]` bindings - the
  template now binds full class strings through `[ngClass]`, which needs `CommonModule`; the
  behaviour is byte-identical. Recorded per the dispatch's out-of-list rule.
- `DECISION FLAGGED FOR REVIEW:` the contract gate's default and `--contract` modes exit 1 inside
  `spec/wave6` because the branch's `roadmap.md` / `evidence/inventory.tsv` read `pending` for rows
  94/105; the orchestrator's assignment is uncommitted in the main checkout, where the same gate
  prints `rows 94,105 assigned to this spec`, exit 0. The delivery does not edit either shared
  file (`git diff c7868d45 --` both is empty). The orchestrator must commit/fold the assignment
  into the branch before the reviewer runs C12, or the reviewer will see the same 6 errors.
- `DECISION FLAGGED FOR REVIEW:` the plan's shipped-utility table is partly stale at this head:
  `src/assets/core.css` already carried `bg-amber-50` and `text-amber-900` (grep of the base
  sheet), so the chips were not fully unstyled in consumers; the `amber-*` -> `warning` mapping was
  still executed as binding, and the regeneration was needed for the neutral/warning utilities the
  new themes introduce (`bg-neutral-50`, `text-neutral-900`, `border-l-neutral-400`,
  `text-warning-900`, `dark:bg-warning-950`, `dark:text-warning-100`, ...).
- `DECISION FLAGGED FOR REVIEW:` the neutrals use the `neutral-*` family exactly as AC 1/AC 6 name
  it, while the `decaf-angular-styling` skill lists `gray-*` as the neutral family and the delivered
  `chat-reasoning` theme uses `gray`. The approved plan and the delivered `chat-code-block` analog
  win; flagged so the reviewer does not read it as drift.
- `DECISION FLAGGED FOR REVIEW:` the state accents use `border-l-4` (the shipped width utility) vs
  the former 3px left border - AC 1 names the accent colours, not the width; 4px is the palette
  utility and the delivered convention.
- `DECISION FLAGGED FOR REVIEW:` the message template keeps `dcf-chat-message__part--tool` as a
  literal selection hook beside `theme.part` vs moving it into a new theme slot - it is a
  non-presentation hook the kept message spec selects, and the plan's slot list stops at 27 slots.
- The message spec goes from 25 to 28 tests: the single partial-walk test is replaced by four
  named walk tests. No assertion was weakened; the other 25 tests are untouched.
- The skill-row state text keeps the non-presentation `dcf-chat-skill-row__state` hook literal (no
  rules ever applied to it) while its parent classes bind through the theme.

### Difficulties

- Mid-build self-check (fixed in the fix commit after `569488b`): the first message-theme draft
  merged the base slot with the state slot on the body, the role and the tool status. Competing
  Tailwind utilities are resolved by compiled CSS order, and the regenerated `core.css` places
  `bg-white` after `bg-primary-50`/`bg-error-50` and `text-neutral-500` after
  `text-error-600`/`dark:text-error-400`, so the user wash, the error surface and the failed
  status would have lost their colour silently. The final theme replaces the competing strings
  (`bodyState.user|system|error`, `rolePending`) and leaves only `opacity-70` additive; the
  README records the rule so it does not regress.

- Three sibling lanes share this worktree and branch. Gate runs hit their in-progress files: a
  skill-row rerun failed to compile on `TS4111` errors in the code-editor lane's untracked
  `src/stories/code-editor/code-editor.stories.spec.ts` (gone by the next run, after that lane's
  commits `ea76680d`), and `npm run check:lib-css` went stale between build and check while lanes
  were writing scanned theme files. No workaround was attempted on their paths; the affected gates
  were rerun when the tree compiled. Their commits (`889f109d`, `ea76680d`, ...) sit between this
  lane's commits.
- The worktree branch does not carry the orchestrator's uncommitted roadmap/inventory assignment
  (see the flagged decision); the state half of the contract gate cannot be green inside this
  branch without editing the shared files the task forbids.

### Flagged decisions executed from the planner (binding, unchanged)

Whole stylesheet -> theme; skill-row accents to `primary`/`success-500`/`error-500`; message code
surface `bg-neutral-950 text-neutral-100`; `amber-*` chips -> `warning` scale with the sheet
regenerated; arbitrary font sizes kept; caret on `animate-pulse`/`motion-reduce:animate-none`;
four `state` keys including `stopped` (direct theme render in the spec).

### Changed files

Product (10): `src/agent/components/chat-skill-row/{theme.ts,
chat-skill-row.component.html, chat-skill-row.component.scss, chat-skill-row.component.spec.ts
(new), chat-skill-row.component.ts (CommonModule import), README.md (new)}`;
`src/agent/components/chat-message/{theme.ts, chat-message.component.html,
chat-message.component.scss, chat-message.component.spec.ts, README.md}`; plus
`src/assets/core.css` (generated).

Spec artifacts: `workdocs/ai/specs/features/entry-component-contract-port-chat-skill-row-message/`
{REPORT.md, checks.md, plan.md, IMPLEMENTER-PROMPT.md, REVIEWER-PROMPT.md, prompt-frontend.md,
check-chat-skill-row-message-contract.mjs, evidence/*}.

### Frontend report (prompt-frontend complement)

- Reference Map: target `src/agent/components/chat-skill-row/chat-skill-row.component.scss:1-108`
  and `src/agent/components/chat-message/chat-message.component.scss:1-247`; analog
  `src/agent/components/chat-code-block/theme.ts:1-67` (module/interface/const JSDoc, palette slots
  with `dark:` pairs) and `src/agent/components/chat-reference-text/theme.ts:1-54` + its README
  (theme-only presentation, contract sections); disclosure pattern from
  `src/agent/components/chat-reasoning/chat-reasoning.component.html:1-12` (native button,
  `aria-expanded`/`aria-controls`, region); named walk from
  `src/agent/components/chat-code-block/chat-code-block.component.spec.ts:82`; palette from
  `src/tailwind.theme.css:28-146` (`primary-*`, `success-*`, `warning-*`, `error-*`, neutrals);
  kit primitives kept: `ngx-decaf-chat-icon` (`chat-icon.component.ts:1-68`) and the sibling
  chat components; repository rules applied: palette-only, theme-only presentation, `:host`-only
  stylesheets, JSDoc contract, README five sections.
- Quality checklist: decoration - no new decoration added (same layout primitives); states -
  running/ok/error/stopped accents and error/pending/system/user message surfaces proven through
  the DOM (`verified`); accessibility - `aria-expanded`/`aria-controls`, native disabled trigger,
  `role="alert"`, `role="region"` with generated ids, visible focus utilities, reduced-motion
  caret (`verified` by spec assertions); contrast - classes sit on the documented palette scales
  and the code-block analog, no new pairing was computed against the palette (`not checked`).
- `not visually verified - POLICY 2026-12-16 (no screenshots); optional Storybook prose check:
  none (no dev server was started by this delivery)`.
- Kit findings worth a ticket: none by owner directive (no `BUG`/`TICKET`); the planner's
  "amber utilities absent" premise is corrected above.

### Documented symbols

- `chatSkillRowTheme` and `IChatSkillRowTheme` (`src/agent/components/chat-skill-row/theme.ts`):
  module JSDoc (`@module agent/components/chat-skill-row/theme`), `@interface` block with
  `@property` for the twelve slots and the `state` map, `@const`/`@type`/`@memberOf module:`
  block, in the `chat-code-block` style.
- `chatMessageTheme` and `IChatMessageTheme` (`src/agent/components/chat-message/theme.ts`):
  module JSDoc, `@interface` block with `@property` for the 27 slots and the three maps,
  `@const`/`@type`/`@memberOf module:` block.
- No other public symbol changed; the message component `.ts` and the skill-row view model keep
  their existing doc comments unchanged.
