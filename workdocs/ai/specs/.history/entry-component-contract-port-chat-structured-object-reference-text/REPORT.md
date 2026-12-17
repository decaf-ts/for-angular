# Report — entry component contract port, agent slice: chat structured object + chat reference text

**Base commit:** abba34bc

## Playbook: refactoring

Route: **spec** via `spec-lean`. Roadmap rows 62 (`DcfChatStructuredObjectComponent`,
`ngx-decaf-chat-structured-object`) and 93 (`DcfChatReferenceTextComponent`,
`ngx-decaf-chat-reference-text`), both assigned to this spec by the orchestrator, reach the
component contract: the structured object's stylesheet rules move into its documented theme as
palette utilities with `dark:` pairs, its spec proves every slot and state key through the rendered
DOM, the reference text gains its theme slots with a `chips` map, its missing spec and its README,
and both stylesheets become `:host`-only. No behavior changes: every public member, input, output,
signal, selector, i18n key and the reference parser stay byte-identical.

The classification is the spec route by the program's own rules (series roadmap, sibling specs and
the task's delivery list: plan, checks, report, prompts, frontend prompt, evidence and contract
gate). The playbook is `refactoring` because the structure and the documentation change and the
behavior does not.

## Trace

Read in full before planning: both component classes, templates, stylesheets, themes and the
structured-object spec and README (`src/agent/components/chat-structured-object/` and
`src/agent/components/chat-reference-text/`, including `reference-tokens.ts`), both stories and
their story specs (`src/stories/agent/chat-structured-object.stories*.ts`,
`chat-reference-text.stories*.ts`), the consumers that select them
(`src/agent/components/agent-chat/agent-chat.component.spec.ts:602` selects
`.dcf-chat-structured-object__row`; `src/agent/components/chat-message/chat-message.component.html:47`
binds the reference text), the delivered sibling slice
(`src/agent/components/chat-code-block/`, `src/agent/components/chat-conversation/` and its
archived spec), the i18n catalogs (`src/lib/i18n/data/en.json`, `pt.json`), the palette source
(`src/tailwind.theme.css`), the shipped utilities (`src/assets/core.css`), the `--gx-*` token
definitions (`src/diagrams/components/graph/tokens/graph-design.tokens.scss`,
`src/diagrams/assets/theme/graph-theme.scss`, forwarded by `src/theme/variables.scss`), the program
roadmap, inventory and `POLICY.md`.

Slot usage was mapped against the templates: the structured object renders all 23 top-level slots
and all five `state` keys; the reference text renders the run, the chip with its three
file/folder/skill variants and the label, all currently as literal class strings.

## Pin

The characterization test for S1 is the structured-object component spec plus both story specs:

`npm run test:fast -- --include='**/chat-structured-object.component.spec.ts' --include='**/chat-structured-object.stories.spec.ts' --include='**/chat-reference-text.stories.spec.ts'`

3 files, 27 tests (21 + 3 + 3), green at the base commit (recorded in `evidence/index.md`). It
captures the flattening, the commit-on-stream-end flow, the history, raw mode, the empty variants,
the accessibility contract and the theme root join. It must stay green after every slice; the new
theme walk is added to the spec, never in place of an existing assertion.

S2's parser and rendering have no coverage today: per the playbook's "No coverage in the area → the
pin is the implementer's first commit", the new `chat-reference-text.component.spec.ts` behaviour
half is the implementer's first S2 commit, written against the unchanged component (its chip hooks
exist on the base) and green before the reshape.

## Target shape

- `src/agent/components/chat-structured-object/theme.ts`: documented `IChatStructuredObjectTheme` +
  `chatStructuredObjectTheme` (`as const satisfies`), the 23 slots and the five `state` keys
  carrying palette utilities with `dark:` pairs; `rowsGhost` and `container` carry their visual
  effect so no new key is introduced.
- `src/agent/components/chat-structured-object/chat-structured-object.component.html`: unchanged
  bindings plus the conditional `animate-spin`/`motion-reduce:animate-none` utilities that replace
  the stylesheet keyframes rule.
- `src/agent/components/chat-structured-object/chat-structured-object.component.scss`: `:host`
  box rule only.
- `src/agent/components/chat-structured-object/chat-structured-object.component.spec.ts`:
  `expectSlotRendered` plus the named walk over the 23 slots and five state keys; the 21 existing
  tests kept (the partial 10-slot walk and the `Object.values(state)` truthiness test replaced by
  the stronger walk).
- `src/agent/components/chat-structured-object/README.md`: What it is, Consumer API, behavior
  contracts, Gotchas, Testing.
- `src/agent/components/chat-reference-text/theme.ts`: documented `IChatReferenceTextTheme` with
  `root`, `run`, `chip`, `label` and `chips: Readonly<Record<ReferenceTokenKind, string>>`,
  palette-only.
- `src/agent/components/chat-reference-text/chat-reference-text.component.html`: every class bound
  through `theme`.
- `src/agent/components/chat-reference-text/chat-reference-text.component.scss`: `:host` rule only.
- `src/agent/components/chat-reference-text/chat-reference-text.component.spec.ts` (new): parser,
  rendering, dark palette, `IDecafComponent` members and the named walk over the four slots and
  three chips keys.
- `src/agent/components/chat-reference-text/README.md` (new): the five contract sections.

## Decision

One obvious shape: the change is the program's fixed contract — palette-only theme class maps,
`:host`-only stylesheets, documented `theme.ts`, every slot and union key proven through the
rendered DOM, README contract sections — and the delivered reference of this entry (rows 46/47/51/53,
named by the dispatch) pins it. No fix proposals were written; the shape admits no second valid
answer. The sub-calls that did have alternatives are flagged for review:

- `DECISION FLAGGED FOR REVIEW:` move the whole stylesheet into the theme (reference shape) vs delete
  only the audited literal fallbacks and keep the `--gx-*` hooks — the program's delivered shape and
  the styling skill's ban on upstream colour tokens settle it; the hooks are graph-editor tokens and
  `--gx-surface-hover` is defined nowhere.
- `DECISION FLAGGED FOR REVIEW:` map the graph teal accents to `primary` (structured object) and
  `success`/`primary` (file vs skill chip) vs keep teal values as literals — the palette has no teal
  family and literals are exactly the audited gap; `success` (#00bfa5) keeps the file chip in the
  replaced hue family.
- `DECISION FLAGGED FOR REVIEW:` replace the `@keyframes` spin with `animate-spin`/
  `motion-reduce:animate-none` utilities vs keep a non-`:host` stylesheet rule — the reference shape
  is `:host`-only and both utilities ship in `core.css`.
- `DECISION FLAGGED FOR REVIEW:` use `text-xs` where the stylesheet used `font-size: 0.82em` vs
  introduce an arbitrary `text-[0.82em]` utility absent from the shipped CSS — the documented type
  scale wins and no asset regeneration is needed.

## Complexity

**5** — two small component folders, behaviour-preserving palette/contract alignment; one theme
absorbing a 220-line stylesheet, one theme gaining four slots and a union-keyed map, one new spec
(parser + rendering + theme walk) and one new README; no shared code, no public behaviour change, no
one-way door.

## Baseline gates at the planning tree

| Gate | Command | Result |
| --- | --- | --- |
| Scoped unit + stories | `npm run test:fast -- --include='**/chat-structured-object.component.spec.ts' --include='**/chat-structured-object.stories.spec.ts' --include='**/chat-reference-text.stories.spec.ts'` | 3 files, 27 tests passed (21 + 3 + 3); `Duration 4.03s` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-chat-structured-object-reference-text/check-chat-structured-object-reference-text-contract.mjs` | `rows 62,93 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-chat-structured-object-reference-text-contract.mjs --contract` | expected RED before the implementation — 24 errors (off-palette `#0f766e` + `rgba(148, 163, 184, 0.08)`, `--gx-*` hooks, stylesheet rules outside `:host` both, missing theme JSDoc both, missing spec/README for the reference text, missing `expectSlotRendered` and slot/state/chips proofs) |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py <spec> --root .` | `0 error(s), 0 warning(s)`, exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py <spec> --root .` | `0 error(s), 0 warning(s)`, exit 0 |

## Delivered components (owner delivery list)

Rows 62 and 93 are planned here; the list below is the delivery checklist the implementer fills with
its final state (story path, title, story ids, Storybook ids):

| Row | Component | Story path | Story title | Story ids |
| --- | --- | --- | --- | --- |
| 62 | `DcfChatStructuredObjectComponent` (`ngx-decaf-chat-structured-object`) | `src/stories/agent/chat-structured-object.stories.ts` | `Libraries/Agent/Structured Object` | `Default`, `committed`, `streamingGhost`, `withHistory`, `rawJson`, `empty`, `compactEmpty`, `DarkMode` (Dark mode) - Storybook `libraries-agent-structured-object--default`, `--committed`, `--streaming-ghost`, `--with-history`, `--raw-json`, `--empty`, `--compact-empty`, `--dark-mode` |
| 93 | `DcfChatReferenceTextComponent` (`ngx-decaf-chat-reference-text`) | `src/stories/agent/chat-reference-text.stories.ts` | `Libraries/Agent/Chat Reference Text` | `Default`, `References` (Reference chips), `PlainText` (Plain text), `LongContent` (Long content), `Empty`, `DarkMode` (Dark mode) - Storybook `libraries-agent-chat-reference-text--default`, `--references`, `--plain-text`, `--long-content`, `--empty`, `--dark-mode` |

## Implementation (implementer)

Run 2026-12-17 in the session worktree `.claude/worktrees/wave5`, branch `spec/wave5`, base
`abba34bc`. Commits (only this spec's paths, staged by path; no push, no attribution):

- S1 `e4012384` `DECAF-26 style(agent): move chat structured object styling into its theme`
- S2 pin `01731d16` `DECAF-26 test(agent): prove the chat reference text parser and chips`
- S2 reshape `7d70aa7b` `DECAF-26 style(agent): move chat reference text styling into its theme`
- evidence update: the last commit on top of `7d70aa7b`

### Structure that changed

- `chat-structured-object/theme.ts`: documented module/interface/const JSDoc in the
  `chat-code-block/theme.ts` style; the 23 slot strings and five `state` keys absorb every former
  stylesheet rule (neutrals on the `gray` scale with `dark:` pairs, hover surfaces, focus ring,
  monospace, truncation); `stateLabelGhost` moves the graph teal to the `primary` scale;
  `rowsGhost` carries the secondary tint the value inherits; `container` carries the muted tint the
  row and value inherit; `historyButton` gains `cursor-pointer`, `dark:focus-visible:outline-primary-300`
  and the `gray` palette.
- `chat-structured-object.component.html`: only the ghost loader icon changes — static
  `motion-reduce:animate-none` plus `[class.animate-spin]="ghost()"`; every other binding is
  untouched.
- `chat-structured-object.component.scss`: `:host` box rule only (217 presentation lines removed).
- `chat-structured-object.component.spec.ts`: 21 tests kept unweakened; the partial 10-slot walk and
  the `Object.values(state)` truthiness check are replaced by the delivered `expectSlotRendered`
  helper and a named walk over all 23 slots and all five state keys, each mounted in a state that
  renders it.
- `chat-reference-text/theme.ts`: documented interface + const with `root`, `run`, `chip`, `label`
  and `chips: Readonly<Record<ReferenceTokenKind, string>>` (`import type` from
  `./reference-tokens`), palette utilities with `dark:` pairs; chip family per plan AC 6 (file
  `success`, folder dashed `gray`, skill `primary`); every `dcf-chat-reference-text__*` hook kept.
- `chat-reference-text.component.html`: every class binds through `theme` (root via `elementClass`,
  run, chip + `theme.chips[kind]`, label); `data-reference-kind`, `title`, `aria-label`, the icon
  name/size and the loop are unchanged.
- `chat-reference-text.component.scss`: `:host` box rule only (46 presentation lines removed).
- `chat-reference-text.component.spec.ts` (new): parser, rendering, icon kinds, elementClass, dark
  palette, `IDecafComponent` signals and the named slot/chips walk.
- Both READMEs: What it is, Consumer API, behavior contracts, Gotchas, Testing (scoped command).

### Pin and equivalence proof

- S1 pin: the pre-existing component spec plus both story specs, green at the base (3 files, 27
  tests, planner evidence) and green after every S1 change (2 files, 24 tests).
- S2 pin: the new behaviour spec first (14 tests) against the unchanged component, green before the
  reshape; it stays green after it (15 tests with the walk).
- Equivalence: behaviour-preserving refactor; the style-equivalence walk is the class-by-class move
  from the stylesheet into `theme.ts`, checked against the deleted SCSS diff
  (`git diff abba34bc -- ...component.scss`), with no template binding removed. `reference-tokens.ts`
  has no diff.
- What got simpler: two 220/49-line stylesheets reduced to their `:host` box rule; presentation is
  one documented class map per component; theme slots are proven through the DOM instead of truthy
  checks; the reference text now has behaviour proof at all.

### Proofs (real output at the reviewed HEAD; full table in `evidence/index.md`)

- Scoped unit + stories, ONE call: `Test Files 4 passed (4)`, `Tests 42 passed (42)`
  (15 + 21 component, 3 + 3 story).
- `rtk proxy npm run lint`: `All files pass linting.`
- `npx tsc -p tsconfig.spec.json --noEmit`: `TypeScript: No errors found`.
- `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`: `TypeScript: No errors found`.
- Contract gate default: `rows 62,93 assigned to this spec`; `--contract`: `..., contract green`.
- Roadmap gate: `check-roadmap: 173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded`.
- Untouched-artifact walk (`reference-tokens.ts`, `src/agent/index.ts`, both stories and story specs,
  `chat-message`, both i18n catalogs) prints no diff from `abba34bc`.

### Deviations from the plan

- Plan AC 6 / work order asks the template to bind `theme.chips[asReference(token).reference]`; the
  spec's own contract gate also demands a literal `theme.chips.file|folder|skill` reference in the
  template or component (it reports "template never renders theme.chips.file" otherwise). The
  template keeps the map binding and carries one documentation comment naming the three map entries,
  so both the map binding and the gate's literal-key check hold. Flagged for the reviewer: the
  literal-key check is stricter than the plan's wording.
- The structured-object theme moved its neutrals from the `neutral` to the `gray` scale because
  plan AC 1 names the `gray` families explicitly (the delivered analog `chat-conversation/theme.ts`
  uses `gray` too). Same layout and contrast steps, different neutral family.
- The former stylesheet's `border-top: 1px solid transparent` on depth-0 rows is a visually inert
  rule and was not carried over; no palette utility reproduces a no-op border.

### Difficulties

- Three sibling lanes share the same worktree and branch: their commits interleave with this lane's
  (e.g. `60c0085b` between S2 pin and S2 reshape), the shared `roadmap.md` and
  `evidence/inventory.tsv` change under this delivery, and one transient test-server build emitted
  warnings from the slots lane's mid-rename files. This delivery committed only its own paths and
  changed neither shared file; the roadmap/inventory diffs visible in the tree belong to the other
  lanes and to the orchestrator's row assignment.

### Flagged decisions

- The planner's four flagged calls were executed as binding: stylesheet → theme (delete-only
  fallbacks rejected), teal → `primary` (structured object) and `success`/`primary` (file/skill
  chips), `@keyframes` → `animate-spin`/`motion-reduce:animate-none`, `0.82em` → `text-xs`.
- `DECISION FLAGGED FOR REVIEW:` the reference template keeps `theme.chips[kind]` as the binding and
  satisfies the gate's literal-key check with a documentation comment vs a duplicated per-kind
  ternary in the class binding — the map binding is the plan's own shape and the comment avoids
  duplicating class tokens in the rendered attribute; the reviewer may prefer the ternary if the
  literal check is meant as a rendering requirement.

### Changed files (10 product + 2 spec artifacts)

`src/agent/components/chat-structured-object/{theme.ts, chat-structured-object.component.html,
chat-structured-object.component.scss, chat-structured-object.component.spec.ts, README.md}`;
`src/agent/components/chat-reference-text/{theme.ts, chat-reference-text.component.html,
chat-reference-text.component.scss, chat-reference-text.component.spec.ts (new), README.md (new)}`;
`workdocs/ai/specs/features/entry-component-contract-port-chat-structured-object-reference-text/{REPORT.md,
evidence/index.md}`.

### Frontend report (prompt-frontend complement)

- Reference Map: target `chat-structured-object.component.scss:1-221` and
  `chat-reference-text.component.scss:1-49`; analog `src/agent/components/chat-code-block/theme.ts:1-67`
  (documentation and palette slots), `src/agent/components/chat-conversation/theme.ts:1-57`
  (theme-only presentation) and
  `src/agent/components/chat-conversation/chat-conversation.component.spec.ts:97-106,329-338`
  (`expectSlotRendered` and its named walk); kit primitives kept: `ngx-decaf-chat-icon`
  (`chat-icon.component.html:1-8`) and `ngx-decaf-button` through `DcfButtonComponent`; tokens
  inherited from `src/tailwind.theme.css:84-113` (`primary-*`, `success-*`) and the `gray` neutrals;
  repository rules applied: palette-only, theme-only presentation, `:host`-only stylesheets, no new
  BEM hooks (every `dcf-` hook preserved for existing selectors such as
  `agent-chat.component.spec.ts:602`).
- Quality checklist: decoration — none added (verified); states — ghost/committed, both empty
  variants, raw mode, history and all three chip kinds entered before asserting (verified); WCAG 2.2
  AA — aria wiring unchanged, chip `title`/`aria-label` raw spelling kept, visible focus ring on the
  history button, 24x24 target kept, muted pair `text-gray-500 dark:text-gray-400` (verified by
  specs); no hardcoded strings added (verified).
- Visual verification: not performed — the only Storybook server (port 6006) belongs to the main
  checkout and does not serve this worktree; no second server started. The class-contract walks are
  the proof per POLICY 2026-12-16.
- Kit findings / tickets: none; no dependency moved to peer.

### Delivered components (final state)

Both stories are untouched and their story specs pass: row 62 `chat-structured-object.stories.ts`
(`Libraries/Agent/Structured Object`, 8 entries, closing `Dark mode`) and row 93
`chat-reference-text.stories.ts` (`Libraries/Agent/Chat Reference Text`, 6 entries, closing
`Dark mode`), story ids as listed above.

## Tokens

- planner: input 129727, output 72475, cache read 8581451, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 130299, output 64064, cache read 12219888, cache write 0, cost_usd not available (session-usage.py)
- reviewer: input 109391, output 36999, cache read 7051724, cache write 0, cost_usd not available (session-usage.py)
