# Delivery report — entry-component-contract-port-dsw-agent-final

**Base commit:** 89c017af

## Route

Spec (spec-fast flow, team `faster`). The task already carries the program's spec obligation and
the owner directive "segue com a spec"; the delivery is one spec with four component slices. Lane 2
of three: `agent` entry only. Other lanes own their entries; do not touch them.

## Playbook: feature.md

The feature playbook (new/changed behaviour is limited to the mechanical contract literal; the rest is
documentation and test-only proof). Implementer steps are copied into `IMPLEMENTER-PROMPT.md` and
Reviewer steps into `REVIEWER-PROMPT.md`.

## Task

Rows 106 (`DcfDswComposerShellComponent`), 107 (`DcfDswSessionHeaderComponent`), 108
(`DcfDswSettingsDrawerComponent`) — audited gap `no README` — and 133 (`DcfAgentChatComponent`) —
audited gap `no IDecafComponent/base` — all assigned to
`entry-component-contract-port-dsw-agent-final`. Four slices: the three DSW shells first,
`agent-chat` last (it has the 43-test consumer spec and the widest blast radius). Everything else
in the `agent` entry is delivered; 0 pending rows remain in the program after this spec.

## Throughput

- Blocking first steps: none for the implementer — the plan, checks and the mechanical gate exist
  and the baseline is green; the only sequencing constraint is slice order (DSW shells before
  `agent-chat`).
- Independent workstreams: the four component folders are disjoint files, so the slices could run
  in parallel; they run in sequence because one implementer owns them and each slice commits
  separately with its own spec run.
- Shared mutable state: `src/agent/index.ts` and the shared roadmap/inventory files are read-only
  for this delivery; no shared mutable state is touched, so no serialization is needed beyond the
  commit boundary.
- Smallest safe decomposition: one implementer, one slice per commit; the whole delivery is 9
  product files (3 new READMEs, 3 spec proofs, 1 code-literal reorder, 1 theme JSDoc, 1 README
  completion) plus the spec artifacts.

## Decision

The change admits one valid shape for the mechanical literal (`implements IDecafComponent, OnInit`,
so the audit's substring matches without touching the shared audit), and the program pattern fixes
the rest: one folder README per component and one theme proof per spec, reusing the delivered
sibling shapes (`dsw-sidebar` for the DSW shells; `chat-code-block` for the theme JSDoc). No fix
proposals were needed; the choice is written into `plan.md` `## Assumptions`.

DECISION FLAGGED FOR REVIEW: DSW stylesheets stay token-driven (`--dsw-*` host tokens, composer
card local `--gx-*` remap) vs converting them into palette utility strings in `theme.ts` — the
tokens are the entry's documented host-supplied theming API (`src/agent/README.md`) and the
delivered sibling `dsw-sidebar` is `ported` in exactly this shape; a conversion would delete the
consumer theming surface and change rendering, so the lane adds README + theme proof only.

## Baseline gates (planning tree, 2026-12-17)

| Command | Result |
| --- | --- |
| `npm run test:fast -- --include=...` (9 lane specs, one call) | 9 files passed, 96 tests passed |
| `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 |
| `rtk proxy npm run lint` | All files pass linting. |
| `node .../check-roadmap.mjs` | 173 rows, 48 ported, 0 pending, 78 done, 10 in spec, 37 excluded |
| `node .../check-dsw-agent-final-contract.mjs` | rows 106,107,108,133 assigned to this spec (exit 0) |
| `node .../check-dsw-agent-final-contract.mjs --contract` | exit 1, 14 expected findings before implementation |
| `validate_plan.py` | 0 error(s), 0 warning(s) |
| `validate_checks.py` (`--execute`) | 0 error(s), 0 warning(s); Build line green |

Logs: `evidence/baseline-*.log`, `evidence/validate-*.log`; details in `evidence/index.md`.

## Complexity

2/10 — documentation plus one compile-time clause reorder and spec-only theme proofs; no behavior,
schema, story, i18n or packaging surface changes.

## Delivered components and stories

| Component | Story path | Story title | Story ids |
| --- | --- | --- | --- |
| `DcfDswComposerShellComponent` | `src/stories/agent/dsw-composer-shell.stories.ts` | `Libraries/Agent/DSW Composer Shell` | `libraries-agent-dsw-composer-shell--default`, `--running`, `--disabled`, `--permissions`, `--permissions-active`, `--notice`, `--notice-key`, `--composed-content`, `--long-content`, `--dark-mode` |
| `DcfDswSessionHeaderComponent` | `src/stories/agent/dsw-session-header.stories.ts` | `Libraries/Agent/DSW Session Header` | `libraries-agent-dsw-session-header--default`, `--statuses`, `--without-status`, `--without-menu`, `--i18n-keys`, `--fallback-title`, `--composed-content`, `--long-content`, `--dark-mode` |
| `DcfDswSettingsDrawerComponent` | `src/stories/agent/dsw-settings-drawer.stories.ts` | `Libraries/Agent/DSW Settings Drawer` | `libraries-agent-dsw-settings-drawer--default`, `--drawer-variant`, `--panel-variant`, `--empty`, `--closed`, `--projected-content`, `--custom-labels`, `--dark-mode` |
| `DcfAgentChatComponent` | `src/stories/agent/agent-chat.stories.ts` | `Libraries/Agent/Agent Chat` | `libraries-agent-agent-chat--default`, `--conversation-through-time`, `--structured-object`, `--knowledge-base`, `--error-roundtrip`, `--backend-unavailable`, `--replay-conversation`, `--composed-surface`, `--slow-roundtrip`, `--dark-mode` |
| `DcfAgentChatComponent` (fake transport) | `src/stories/agent/agent-chat-fake.stories.ts` | `Libraries/Agent/Agent Chat (fake transport)` | `libraries-agent-agent-chat-fake-transport--fake-transport-roundtrip`, `--fake-structured-object` |

No story file is edited by this delivery.

## Implementation (implementer)

Five slices, one commit each, on branch `spec/wave7` in the worktree. No behaviour, selector,
input, output, story, i18n or packaging change; the only code edit is the `implements` clause order.

### Slice 1 — DSW composer shell (commit `c480da6`)

- New `src/agent/components/dsw-composer-shell/README.md`: What it is / Consumer API (the six
  `IDecafComponent` members, the 12 surface inputs with defaults, the 5 outputs, the 10 computed
  members, the four `dswComposer*` projection markers and the required `DswComposerSlotDirective`
  import) / Behavior contracts / Gotchas (host-supplied `--dsw-*`/`--ds-*` tokens, the card's local
  `--gx-*` remap, the marker-directive requirement) / Testing with the scoped `test:fast` command.
- `dsw-composer-shell.component.spec.ts`: imports `dswComposerShellTheme` from `./theme`,
  `AngularEngineKeys` and `NgxMediaService`; adds one test proving the `root` slot class on the
  rendered root, the `elementClass` join with the caller `className`, and the dark palette class
  following the media signal while `enableDarkMode: false` ignores it. `NgxMediaService` is
  provided as a mock with `isDarkModeSignal: signal(false)` and the real `toggleClass` contract,
  matching the delivered sibling specs (`chat-conversation`); both TestBed configurations include
  it. The 11 existing tests stay.

### Slice 2 — DSW session header (commit `9a0240b`)

- New `src/agent/components/dsw-session-header/README.md`: Consumer API names the six base members,
  the 9 inputs (with the `DswSessionStatus` union), the `menu` output, the two computed labels and
  the two projection markers; Gotchas state the key+fallback status resolution and the host token
  requirement; Testing names the scoped command.
- Spec: theme import, media mock in every TestBed configuration, and one test proving the `root`
  slot class on the rendered `<header>`, the `elementClass` join and the dark palette toggle. The 9
  existing tests stay.

### Slice 3 — DSW settings drawer (commit `a631651`)

- New `src/agent/components/dsw-settings-drawer/README.md`: Consumer API names the six base members,
  the 9 inputs (with the `DswSettingsModel` union), `openChange`/`dismiss`, `closeDrawer`/
  `onDocumentKeydown`, `renderables`/`hasModels` and the body projection; Gotchas state the
  `open`-gated document keydown, the model-class `{}` instantiation fallback and the host token
  requirement; Testing names the scoped command.
- Spec: theme import, media mock added to `RENDERER_PROVIDERS` (its `toggleClass` mirrors the real
  service so the rendered crud-form base directive can pass its element or array), and one test
  proving, in the open state, the `root` slot class on the `<aside>` dialog, the `elementClass`
  join, the panel variant modifier and the dark palette toggle. The 9 existing tests stay.

### Slice 4 — agent chat (commit `1d88a35`)

- `agent-chat.component.ts`: `implements OnInit, IDecafComponent` → `implements IDecafComponent,
  OnInit`; every member unchanged.
- `agent-chat/theme.ts`: module JSDoc, `@interface IAgentChatTheme` with all 17 properties and the
  `@const agentChatTheme` / `@type` / `@memberOf module:` block, in the delivered `chat-code-block`
  style. Every class string byte-identical (diff is comment lines only).
- `agent-chat/README.md`: existing Usage/API content kept, plus What it is, Consumer API table (the
  five base inputs and `elementClass`, the 14 surface inputs, the 3 outputs, `AgentChatService` and
  the two source tokens), Behavior contracts (service-owned state, transport, metadata-only
  attachments), Gotchas (the `''` `uid` default, service-driven seeding) and Testing. The stale
  "28 upstream tests plus eight contract proofs" sentence was corrected to the delivered 43-test
  spec description.
- `agent-chat.component.spec.ts` untouched: its 43 tests, the `Object.entries(agentChatTheme)` walk
  over 17 slots, the `elementClass` join proof and the dark-palette proof are unweakened.

### Slice 5 — shared gates

- Contract gate green in both modes; roadmap gate green; scoped unit run 9 files / 99 tests (96
  baseline + 3 new theme proofs); lint and both typechecks green.
- `roadmap.md` and `evidence/inventory.tsv` were NOT edited by this delivery: the 20-line diffs
  versus `89c017af` are the orchestrator's pre-existing assignment edits (present in the worktree
  before the first slice, still uncommitted).

### Data shape

None — no persisted data, no schema and no stored shape is touched.

### Deviations from the plan

1. Each new spec test provides a `NgxMediaService` mock (`isDarkModeSignal: signal(false)` plus the
   real `toggleClass` behaviour), the pattern already delivered in this entry
   (`chat-conversation.component.spec.ts`), because the real service exposes a read-only
   `toSignal` signal that a spec cannot flip. The plan's wording ("following `NgxMediaService`")
   is satisfied: the component still reads the injected service signal and `toggleClass`.
2. The settings drawer's mock `toggleClass` accepts `ElementRef | HTMLElement | unknown[]` like the
   real service, because the rendered `ngx-decaf-renderer`/crud-form base directive calls it with
   its own element.
3. The agent-chat README's outdated test-count sentence was corrected (documentation accuracy
   rule); its Usage/API paragraphs are otherwise byte-identical.

### Flagged decisions

None new. The planner's DECISION FLAGGED FOR REVIEW holds: the DSW stylesheets stay token-driven
(`--dsw-*`/`--ds-*` host tokens, composer card local `--gx-*` remap); no palette conversion was
made.

### Gate outputs (real command lines, final HEAD)

```text
$ node workdocs/ai/specs/features/entry-component-contract-port-dsw-agent-final/check-dsw-agent-final-contract.mjs
check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec

$ node workdocs/ai/specs/features/entry-component-contract-port-dsw-agent-final/check-dsw-agent-final-contract.mjs --contract
check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green

$ node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs
check-roadmap: 173 rows, 48 ported, 0 pending, 78 done, 10 in spec, 37 excluded

$ npm run test:fast -- --include='**/dsw-composer-shell.component.spec.ts' --include='**/dsw-session-header.component.spec.ts' --include='**/dsw-settings-drawer.component.spec.ts' --include='**/agent-chat.component.spec.ts' --include='**/dsw-composer-shell.stories.spec.ts' --include='**/dsw-session-header.stories.spec.ts' --include='**/dsw-settings-drawer.stories.spec.ts' --include='**/agent-chat.stories.spec.ts' --include='**/agent-chat-fake.stories.spec.ts'
Test Files  9 passed (9)
Tests  99 passed (99)

$ rtk proxy npm run lint
All files pass linting.

$ npx tsc -p tsconfig.spec.json --noEmit
TypeScript: No errors found

$ npx tsc -p tsconfig.lib.json --noEmit --sourceMap
TypeScript: No errors found
```

Untouched-artifact proofs (`git diff 89c017af -- <paths>` prints nothing): the five story files and
their specs, `src/agent/index.ts`, `dsw-composer-slot.directive.ts`, `src/lib/i18n/data/en.json`,
`src/lib/i18n/data/pt.json` and the four component stylesheets.

### Changed files

- `src/agent/components/dsw-composer-shell/README.md` (new), `...dsw-composer-shell.component.spec.ts`
- `src/agent/components/dsw-session-header/README.md` (new), `...dsw-session-header.component.spec.ts`
- `src/agent/components/dsw-settings-drawer/README.md` (new), `...dsw-settings-drawer.component.spec.ts`
- `src/agent/components/agent-chat/agent-chat.component.ts`, `theme.ts`, `README.md`
- this `REPORT.md`

### Documented symbols

- `IAgentChatTheme` (interface, all 17 properties), `agentChatTheme` (`@const`, `@type`,
  `@memberOf module:agent/components/agent-chat/theme`), module `agent/components/agent-chat/theme`.
- Three new folder READMEs documenting every public member of `DcfDswComposerShellComponent`,
  `DcfDswSessionHeaderComponent` and `DcfDswSettingsDrawerComponent`; the completed
  `DcfAgentChatComponent` README.

## Review (reviewer)

**Verdict: APPROVED WITH NOTES** — no blocking finding. Reviewed HEAD `3c74566` (branch `spec/wave7`,
base `89c017af`) in worktree `.claude/worktrees/wave7`; lane 2 commits `c480da6`, `9a0240b`,
`a631651`, `1d88a35`, `3c74566`.

No red gate: every gate below is green at the reviewed HEAD. Every `checks.md` proof was re-run or
walked at the head; the full mapping is `evidence/review-head-checks.md`, the command transcript is
`evidence/review-head-gates.log`.

### Gate outputs at the reviewed HEAD

```text
$ node .../check-dsw-agent-final-contract.mjs
check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec            (exit 0)

$ node .../check-dsw-agent-final-contract.mjs --contract
check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec, contract green (exit 0)
(planning baseline: 14 expected findings, evidence/baseline-contract.log — now zero)

$ node .../program/check-roadmap.mjs
check-roadmap: 173 rows, 48 ported, 0 pending, 78 done, 10 in spec, 37 excluded      (exit 0)

$ npm run test:fast -- --include=... (the nine lane specs, one call)
Test Files  9 passed (9)
Tests  99 passed (99)                     (baseline: 9 files / 96 tests; +3 DSW theme proofs)

$ npx tsc -p tsconfig.spec.json --noEmit          -> TypeScript: No errors found (exit 0)
$ npx tsc -p tsconfig.lib.json --noEmit --sourceMap -> TypeScript: No errors found (exit 0)
$ rtk proxy npm run lint                          -> All files pass linting. (exit 0)
$ validate_plan.py / validate_checks.py <spec>    -> 0 error(s), 0 warning(s) in both
```

### What was verified beyond the gates

- Every new README's Consumer API matches the real component: the composer shell's 6 base members,
  12 surface inputs with their real defaults, 5 outputs, 10 computed members, four markers and the
  `DswComposerSlotDirective` import requirement (exported at `src/agent/index.ts:128`, reachable
  through `src/agent/public-api.ts`); the session header's 9 inputs / `menu` / two computed labels /
  two markers; the settings drawer's 9 inputs / two outputs / two methods / two computed members and
  body projection; the agent-chat 5 base + 14 surface inputs / 3 outputs / service and two tokens.
  Each README's Testing command names its own spec file.
- The three new theme proofs import `./theme` and assert, through the rendered DOM, the `root` slot
  class, the `elementClass` join and the dark-palette toggle with `enableDarkMode: false` ignored
  (the drawer proof also enters the open state and asserts the `panel` modifier). Existing tests
  stay: 11/9/9 -> 12/10/10.
- `agent-chat` changed only by the `implements IDecafComponent, OnInit` reorder (one line), the
  41-line comment-only theme JSDoc in the delivered `chat-code-block/theme.ts` shape (no class
  string changed) and the README completion; its 43-test spec has no diff and still reports 43.
- `git diff 89c017af..HEAD` is empty for the five stories and their story specs,
  `src/agent/index.ts`, `dsw-composer-slot.directive.ts`, both i18n catalogs, the four component
  stylesheets and the agent-chat spec.
- The planner's `## Decision` holds: the DSW stylesheets stay `--dsw-*` token-driven (no diff, the
  contract gate requires `:host` and the token read, and the READMEs document the host contract);
  no palette conversion was made.
- The `NgxMediaService` mock the implementer cites exists as claimed at
  `chat-conversation.component.spec.ts:75-82` (and the same dark-toggle pattern at 361-372).
- Lane scope: the lane commits touch only the four component folders and this spec folder; the
  worktree's uncommitted `roadmap.md` / `inventory.tsv` edits and the sibling lanes' artifacts are
  not in any lane 2 commit.
- No screenshot exists and none is required (POLICY 2026-12-16); there is no browser scenario on
  this spec route, so no `review-head-*` picture is produced by design.

### Notes (non-blocking)

1. `plan.md` AC3 and `checks.md` C3 say the composer shell keeps "the 15 inputs"; the component
   declares 17 signal inputs/models (5 base + the 12 surface ones C1 names). Gate, README and code
   agree on the real set; the figure is a planner miscount.
2. Composer README Behavior-contracts bullet 3 says the accessory/dock/tools/footer regions render
   only when a marker element is projected; the tools row also renders when `showPermissions()` is
   true without a tools slot. Bullet 5 states that rule correctly, so the contract is documented.
3. agent-chat README Behavior-contracts bullet 5 ("the public inputs above only set their initial
   values") holds for `visibility` and the local drawer signals, but `showHistory` /
   `showKnowledgeBase` gate the rail/drawer live in the template.
4. The agent-chat README's stale "28 upstream tests plus eight contract proofs" sentence was
   replaced with the 43-test description (implementer deviation 3); accepted as a
   documentation-accuracy correction.

## Tokens

- planner: input 143304, output 70943, cache read 12849313, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 112543, output 32066, cache read 11258302, cache write 0, cost_usd not available (session-usage.py)
- reviewer: input 133395, output 32265, cache read 5981382, cache write 0, cost_usd not available (session-usage.py)
