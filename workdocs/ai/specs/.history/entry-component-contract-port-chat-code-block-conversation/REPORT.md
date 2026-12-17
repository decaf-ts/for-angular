# Report — entry component contract port, agent slice: chat code block + chat conversation

**Base commit:** dee91418

## Playbook: refactoring

Route: **spec** via `spec-lean`. Roadmap rows 46 (`DcfChatCodeBlockComponent`,
`ngx-decaf-chat-code-block`) and 47 (`DcfChatConversationComponent`,
`ngx-decaf-chat-conversation`), both assigned to this spec by the orchestrator, reach the component
contract: the code block's token map moves from off-palette hex fallbacks to documented palette
steps, its dead `state` hooks go, both theme modules are documented, both specs prove every slot
through the rendered DOM, the conversation's `implements IDecafComponent` literal is normalized,
and both READMEs gain the contract sections. No behavior changes: the class strings that stay move
byte for byte, and the token classes change value only (same hue families, palette steps).

The classification is the spec route by the program's own rules (series roadmap, sibling specs and
the task's delivery list: plan, checks, report, prompts, frontend prompt, evidence and contract
gate). The playbook is `refactoring` because the structure and the documentation change and the
behavior does not.

## Trace

Read in full before planning: both component classes, templates, stylesheets, themes, specs and
READMEs (`src/agent/components/chat-code-block/` and `src/agent/components/chat-conversation/`),
both stories (`src/stories/agent/chat-code-block.stories.ts`,
`chat-conversation.stories.ts`), the i18n catalogs (`src/lib/i18n/data/en.json`,
`pt.json`), the palette source (`src/tailwind.theme.css`, scales `primary-*`,
`secondary-light-*`, `success-*`, `warning-*`, `error-*`; Tailwind `gray-*`/`neutral-*` neutrals),
the program roadmap, inventory and `POLICY.md`, the delivered builder-dashboard slice (theme JSDoc
style and `expectSlotRendered`), and the read-only `@decaf-ts/for-angular` counterparts. Slot usage was
mapped against the templates: the code block renders 7 top-level slots plus the token map and
renders none of the 3 `state` hooks; the conversation renders all 7 slots across the default and
scrolled states.

## Pin

The characterization test is the pair of component specs:

`npm run test:fast -- --include='**/chat-code-block.component.spec.ts' --include='**/chat-conversation.component.spec.ts'`

2 files, 35 tests (16 + 19), green at the base commit (recorded in `evidence/index.md`). It
captures the tokenizer, the header precedence, the copy flow, the empty/scroll/download states, the
transcript markdown and the accessibility contracts. It must stay green after every slice; the new
theme walks are added to each spec, never in place of an existing assertion.

## Target shape

- `src/agent/components/chat-code-block/theme.ts`: documented `IChatCodeBlockTheme` +
  `chatCodeBlockTheme` (`as const satisfies`); token map `plain` `text-neutral-100`, `comment`
  `italic text-gray-400`, `string` `text-success-300`, `number` `text-warning-300`, `keyword`
  `font-semibold text-primary-300`, `literal` `text-secondary-light-300`, `punctuation`
  `text-gray-300`; the `state` record removed.
- `src/agent/components/chat-code-block/chat-code-block.component.spec.ts`: `expectSlotRendered`
  plus the named walk over the 7 slots and 7 token types; the 16 existing tests kept (the dead
  `state` assertions replaced by the stronger walk).
- `src/agent/components/chat-code-block/README.md`: What it is, Consumer API, behavior contracts,
  Gotchas, Testing.
- `src/agent/components/chat-conversation/chat-conversation.component.ts`: class declaration
  `implements IDecafComponent, AfterViewChecked`; nothing else.
- `src/agent/components/chat-conversation/theme.ts`: same class strings byte for byte plus the
  module/interface/const JSDoc.
- `src/agent/components/chat-conversation/chat-conversation.component.spec.ts`: `expectSlotRendered`
  named walk over the 7 slots (default state + `scrolledUp.set(true)` for `scroll`); the 19
  existing tests kept.
- `src/agent/components/chat-conversation/README.md`: the same five sections.

## Subtraction list

- The six `--gx-code-*` CSS-variable fallbacks and their hex values (`#8b9cb3`, `#9ae6b4`,
  `#f6ad55`, `#90cdf4`, `#d6bcfa`, `#cbd5e0`) — defined, consumed and documented nowhere.
- The dead `state` record (`copied`, `copyable`, `plain`) from the code block theme and its
  truthiness assertions in the spec.
- The generic `Object.values` theme walk in the conversation spec (replaced by the named walk).

## Decision

One obvious shape: the change is the program's fixed contract (palette-only classes, documented
theme.ts, every slot proven through the DOM, README contract sections). No fix proposals were
written; the planner runs as a subagent and the shape admits no second valid answer. Four sub-calls
are flagged:

DECISION FLAGGED FOR REVIEW: express the syntax tokens with the documented palette scales (gray /
success / warning / primary / secondary-light, 300 steps) vs keep the `--gx-code-*` CSS-variable
hooks with another fallback source — the hex fallback is the only effect the hooks have today,
nothing in the repository defines or consumes them, and the palette utilities are the documented
styling vocabulary; keeping the hooks would need a hex (forbidden) or an extra variable layer for
no consumer.

DECISION FLAGGED FOR REVIEW: reorder the conversation class to `implements IDecafComponent,
AfterViewChecked` vs leave the order and relax the mechanical readers — the semantic contract is
already met, but the program audit reads the literal `implements IDecafComponent`, and the reorder
settles every mechanical reader with zero behavior change.

DECISION FLAGGED FOR REVIEW: remove the dead `state` record vs render it in the template — the
program's theme decision requires every declared slot proven through the DOM, and no template or
class renders these three hooks; keeping them leaves unprovable slots (the same call made for
`confirmOverlay` in row 15).

DECISION FLAGGED FOR REVIEW: leave both stories untouched vs add slots/state coverage — both
already declare title, location and the closing `Dark mode` entry, and no input, output or variant
changes, so the storybook skill's trigger does not fire.

## Delivered components (owner delivery list)

| Row | Component | Story file | Story title / id the owner opens |
| ---: | --- | --- | --- |
| 46 | `DcfChatCodeBlockComponent` (`ngx-decaf-chat-code-block`) | `src/stories/agent/chat-code-block.stories.ts` | `Libraries/Agent/Code Block` — `Default`, `typescript`, `python`, `languageOnly`, `plainText`, `readOnly`, `DarkMode` (`Dark mode`) |
| 47 | `DcfChatConversationComponent` (`ngx-decaf-chat-conversation`) | `src/stories/agent/chat-conversation.stories.ts` | `Libraries/Agent/Chat Conversation` — `Default`, `conversation`, `empty`, `running`, `DarkMode` (`Dark mode`) |

## Baseline gates

Measured at the planning tree, one at a time; full output in `evidence/index.md`.

| Gate | Result |
| --- | --- |
| `npm run test:fast -- --include='**/chat-code-block.component.spec.ts' --include='**/chat-conversation.component.spec.ts'` | 2 files, 35 tests passed (16 + 19); 2.68 s |
| `rtk proxy npm run lint` | `All files pass linting.` |
| `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded`, exit 0 |
| `node .../check-chat-code-block-conversation-contract.mjs` | `rows 46,47 assigned to this spec`, exit 0 |
| `node .../check-chat-code-block-conversation-contract.mjs --contract` | red by design (21 errors: hex token fallbacks, dead `state`, missing theme JSDoc, missing `expectSlotRendered`, missing README sections, conversation literal) |
| `validate_plan.py` / `validate_checks.py` | 0 errors each, exit 0 (checks: 0 warnings after the Vitest-include rewording) |

## Complexity

**4** — two small component folders, behaviour-preserving palette/contract alignment, two specs to
extend with a slot walk each; no shared code, no public behaviour change, no one-way door.

## Tokens

- planner: input 199728, output 68407, cache read 12741440, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 92139, output 17109, cache read 4729776, cache write 0, cost_usd not available (session-usage.py) (includes the fix round `cedff5c9`)
- reviewer: input 107446, output 41416, cache read 7234524, cache write 0, cost_usd not available (session-usage.py)

## Implementation (implementer)

Worktree `.claude/worktrees/eccp-wave2`, branch `spec/entry-component-contract-port-program`, base
`dee91418`. No push, no dependency install, no shared-file edit (`roadmap.md`,
`evidence/inventory.tsv` untouched).

- **S1** `0ec50efc` — `DECAF-26 style(agent): replace chat code block token hexes with palette
  utilities`.
- **S2** — the commit carrying this report and the evidence index
  (`DECAF-26 refactor(agent): normalize the chat conversation contract`).

### Structure that changed

- `src/agent/components/chat-code-block/theme.ts`: `tokens` now holds exactly the AC 1 palette map
  (`plain` `text-neutral-100`, `comment` `italic text-gray-400`, `string` `text-success-300`,
  `number` `text-warning-300`, `keyword` `font-semibold text-primary-300`, `literal`
  `text-secondary-light-300`, `punctuation` `text-gray-300`); the six `--gx-code-*` fallbacks and
  their hexes are gone; the dead `state` record is removed from `IChatCodeBlockTheme` and the
  constant; module/interface/const JSDoc added in the `src/builders/dashboard/theme.ts` style. The
  interface `tokens` member is now `Readonly<Record<AgentChatCodeTokenType, string>>`.
- `src/agent/components/chat-code-block/chat-code-block.component.spec.ts`: added the
  `expectSlotRendered` helper (same shape as `builder-dashboard.component.spec.ts:99`) and replaced
  the truthiness theme test with a named walk over the 7 top-level slots and 7 token types through
  the rendered DOM; the other 15 tests are untouched.
- `src/agent/components/chat-code-block/README.md`: five sections (What it is, Consumer API,
  behavior contracts, Gotchas, Testing with the scoped `test:fast` include).
- `src/agent/components/chat-conversation/chat-conversation.component.ts`: class declaration now
  reads `implements IDecafComponent, AfterViewChecked`; nothing else changed.
- `src/agent/components/chat-conversation/theme.ts`: class strings byte for byte; module/interface/
  const JSDoc added.
- `src/agent/components/chat-conversation/chat-conversation.component.spec.ts`: `expectSlotRendered`
  added and the generic `Object.values` walk replaced by the named walk (`root`, `transcript`,
  `empty`, `emptyMessage`, `toolbar`, `download` in the default state, `scroll` after
  `scrolledUp.set(true)`); the other 18 tests untouched.
- `src/agent/components/chat-conversation/README.md`: the same five sections.

Component `.html`/`.scss`, both `.ts` templates, the stories, the i18n catalogs, the tokenizer and
the transcript helper are untouched.

### Pin and equivalence proof

Pin: `npm run test:fast -- --include='**/chat-code-block.component.spec.ts'
--include='**/chat-conversation.component.spec.ts'` — 2 files, 35 tests, green at base (2.89 s), at
S1 HEAD (16 tests), at S2 HEAD (19 tests) and in the final one-call run (`35 passed (35)`, 2.55 s).
Equivalence: no behavior change; the class strings that stayed move byte for byte (conversation
theme diff shows only inserted JSDoc lines), the changed token strings differ only in value (palette
steps of the same hue families), and every public member/input/output/selector is proven by the
unchanged "exposes the upstream inputs and outputs…" assertions. Full gate output in
`evidence/index.md`.

### Frontend report

Reference Map (files opened this run):

- Target: `src/agent/components/chat-code-block/theme.ts:1-41`,
  `src/agent/components/chat-conversation/theme.ts:1-24`.
- Analog: `src/builders/dashboard/theme.ts:1-8` (module JSDoc), `:131-138` and `:325-333`
  (interface and const doc blocks), `src/builders/dashboard/builder-dashboard.component.spec.ts:95-108`
  (`expectSlotRendered`).
- Kit primitives used (unchanged): `ngx-decaf-button` (`chat-code-block.component.html:6`,
  `chat-conversation.component.html:14,20`), `ngx-decaf-icon` / `ngx-decaf-chat-icon`, the translate
  pipe; no primitive added.
- Tokens inherited: the palette scales in `src/tailwind.theme.css` (primary, secondary-light,
  success, warning) plus Tailwind `gray`/`neutral`; dark variants stay inside each class string.
- Repository rules applied: AGENTS.md theme contract, palette-only, no utility class in a template,
  screenshot policy (POLICY.md 2026-12-16).
- Gaps: none — the analog covers documentation and slot proof; no new pattern was needed.

Quality checklist: decoration — none added (verified); states and feedback — copied/empty/scroll/
download states untouched and re-proven (verified); accessibility — no aria wiring or label changed
(verified through the unchanged tests). Visual verification: not run this session (optional per
`prompt-frontend.md` BROWSER; the specs prove the rendered class strings; no PNG produced).

### Deviations from the plan

None. The interface `tokens` member widened to `Readonly<Record<…>>` as the component skill's theme
pattern requires (the const already used `as const satisfies`); behavior-identical.

### Flagged decisions

The four planner-flagged decisions were implemented as the `## Decision` directed (palette map over
`--gx-code-*` hooks, `implements IDecafComponent` first, dead `state` removed, stories untouched);
no new decision was flagged during implementation. No file outside `## Files to change` was
changed.

### Delivered components (owner delivery list)

Unchanged from the table above: row 46 `DcfChatCodeBlockComponent`
(`src/stories/agent/chat-code-block.stories.ts`, `Libraries/Agent/Code Block`) and row 47
`DcfChatConversationComponent` (`src/stories/agent/chat-conversation.stories.ts`,
`Libraries/Agent/Chat Conversation`).

## Fix round 1

Reviewer blocking finding, verbatim:

> `npm run check:lib-css` was red at your head: `FAIL src/assets/core.css (committed 217668 bytes,
> fresh 217785 bytes)`. Lane B's theme strings (`text-success-300`, `text-warning-300`,
> `text-secondary-light-300`) and the other three lanes' theme classes were missing from the
> committed sheet.

Root cause: `src/assets/core.css` is a generated artifact (built by `npm run build:lib-css` from the
component theme sources). A scoped test run (`test:fast` with `--include` globs) never rebuilds it,
and the palette change in `theme.ts` added new utility classes to the source set without the sheet
being regenerated before commit. The fix is the generator, not hand editing: regeneration through
the package script brought the committed sheet back in line with its sources (one line changed).

Committed: `cedff5c9` — `DECAF-26 chore(assets): regenerate the library CSS for the wave's theme
changes` — only `src/assets/core.css`. The generation covers every lane of the wave. No push, no
attribution line.

### Gates re-run at the fix head

`npm run check:lib-css` (exit 0):

```
ok   src/assets/core.css
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css
All committed generated CSS matches its sources.
```

`npm run test:fast -- --include='**/chat-code-block.component.spec.ts' --include='**/chat-conversation.component.spec.ts'` (exit 0):

```
 ✓ for-angular-app  src/agent/components/chat-code-block/chat-code-block.component.spec.ts (16 tests) 149ms
 ✓ for-angular-app  src/agent/components/chat-conversation/chat-conversation.component.spec.ts (19 tests) 177ms

 Test Files  2 passed (2)
      Tests  35 passed (35)
```

`npx tsc -p tsconfig.spec.json --noEmit` — exit 0, no output.

`npx tsc -p tsconfig.lib.json --noEmit --sourceMap` — exit 0, no output.

`rtk proxy npm run lint` (exit 0):

```
Linting "for-angular"...

All files pass linting.
```

`node workdocs/ai/specs/features/entry-component-contract-port-chat-code-block-conversation/check-chat-code-block-conversation-contract.mjs` (exit 0):

```
check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec
```

`... check-chat-code-block-conversation-contract.mjs --contract` (exit 0):

```
check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec, contract green
```

No other lane paths, `roadmap.md` or `evidence/inventory.tsv` were touched in this round.
