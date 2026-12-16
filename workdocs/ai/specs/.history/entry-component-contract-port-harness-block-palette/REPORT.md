# REPORT — entry component contract port, harness-ui slice (block palette)

**Base commit:** `a8956549541a232f8402bd3d95e6397126c15509` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries rows 76-77's in-flight agent-library move, its `public-api.ts` edit and the sibling spec folders, preserved unchanged by this planning run)

## Cross-reference and owner decision

This is the thirteenth spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2),
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3) and the in-flight
slices under `entry-component-contract-port-harness-provider-manager/` (row 4),
`entry-component-contract-port-harness-memory-recovery/` (rows 5-6),
`entry-component-contract-port-recovery-card-genui-visual/` (rows 7-8),
`entry-component-contract-port-harness-decisions-plan-table/` (rows 9-10),
`entry-component-contract-port-scoped-credentials-integrations/` (rows 11-12, delivered),
`entry-component-contract-port-workspace-picker/` (row 13, implementing),
`entry-component-contract-port-harness-agent-studio/` (rows 76-77, implementing) and
`entry-component-contract-port-harness-test-bench-inspector/` (rows 78-79). This spec takes
roadmap row 80, `HarnessBlockPalette` (`ngx-decaf-harness-block-palette`), re-verified as not
ported before choosing: it still sits flat with no `.html`, `.scss`, `theme.ts`, README,
`@Dynamic()` or `IDecafComponent`. The workflow-canvas spec (row 81) deferred this row by the
big-component rule and recorded that a later slice moves the palette and updates the canvas
import line; this spec is that slice. Row 82 (`HarnessBoardPage`, 1726 lines) is the next pending
in-scope row and is above the program's largest delivered component (1144 lines), so it takes its
own spec and stays outside this one.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap row 80 is set to
`in spec entry-component-contract-port-harness-block-palette` in `roadmap.md` (status and spec
column) and in `evidence/inventory.tsv` (the parent gate compares the two files, so both move
together). Rows 81 and 82 stay outside. The roadmap/inventory pair is shared by every slice of the
series and is normally committed in a chore by whichever spec closes first; this planner does not
commit (no branch, no commit, per the delivery contract).

## Playbook: feature

Route: **spec** via `spec-lean`. One harness-ui component — the workflow editor's block palette
— reaches the component contract in two sequential slices; its theme contract, README, spec
migration, consumer selector re-points, story verification, evidence and the shared roadmap state
ship with it. The task's classification is the spec route (the program's rules, the sibling specs
and the task's delivery list: plan, checks, report, prompts, frontend prompt, evidence and the
contract gate).

## Trace

- Entry surface: `src/harness-ui/public-api.ts:332` exports `HarnessBlockPalette` from the flat
  `./workflow/harness-block-palette.component` path; the workflow canvas imports it at
  `src/harness-ui/workflow/harness-workflow-canvas.component.ts:38`, lists it in its `imports` at
  `:73` and hosts `<ngx-decaf-harness-block-palette (add)="addBlock($event)" />` at `:159`.
- Current state: single file `src/harness-ui/workflow/harness-block-palette.component.ts`
  (142 lines); selector at 17; `OnPush` at 19; imports `[DcfTranslatePipe]` at 20; inline
  template at 21-55 (35 lines); inline styles at 56-134 (79 lines, 13 rules plus `:host`);
  `eslint-disable` at 136; class at 137-142 with `palette` (`BLOCK_PALETTE`, nine entries) at 139
  and the `add` output of `BlockKind` at 141. No inputs, no `theme.ts`, no README, no
  `@Dynamic()`, no `IDecafComponent`, no data-testids.
- Rendered surface: the nine `BLOCK_PALETTE` entries (trigger, llm, agent, human, command,
  branch, parallel, merge, notify) grouped by block class (`control`, `llm`, `deterministic`),
  each item showing the `+` affordance, the translated label, the description and the class tag;
  translated section `aria-label`, `role="list"` list, translated per-item `aria-label`,
  `data-block-kind` and `data-block-class` attributes.
- Styling: `:host { display: block; min-width: 12rem }` at 58-61; `.harness-palette` 62-66;
  `__title` 67-71; `__hint` 72-76; `__list` 77-84; `__item` 85-98 with `:hover` 99-101,
  `:focus-visible` 102-105 and the two `[data-block-class]` variants 106-111; `__label` 112-118;
  `__plus` 119-122; `__description` 123-126; `__class` 127-132. Off-palette hex `#6b7280`,
  `#2563eb`, `#16a34a`; `--dcf-alias-*` fallbacks with `color-mix`, Canvas/CanvasText/Highlight
  keywords at 75, 94, 96, 97, 100, 103, 107, 110, 121, 125, 131.
- i18n: 24 rendered `harness.workflow.*` keys (`palette.title`, `palette.hint`, `palette.add`, the
  nine per-kind `label`/`description` pairs and `class.{control,llm,deterministic}`), all already
  present in `src/lib/i18n/data/{en,pt}.json`; no key is added.
- Spec to migrate: `harness-block-palette.component.spec.ts` (61 lines, 3 tests; barrel import
  at 2; testing helpers at 3-9; `.harness-palette__item` queries at 28 and 45; the
  `.harness-palette`, `ul.harness-palette__list` and `h2.harness-palette__title` queries at 54,
  56 and 57; the `data-block-kind` click at 45 survives the move).
- Story: `src/stories/harness-ui/harness-block-palette.stories.ts` (47 lines; module JSDoc 8-13;
  meta 15-23 with `add: fn()` at 20; `Default` at 28; `Dark mode` 30-46 via `darkModeTemplate`
  with the in-canvas toggle) and its 2-test story spec, both kept.
- Consumers selecting the old palette hooks: the canvas story play at
  `src/stories/harness-ui/harness-workflow-canvas.stories.ts:58` and the canvas app page spec at
  `src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts:89`
  (`.harness-palette__item[data-block-kind="llm"]`). `workflow/i18n.spec.ts:5,59,91` mounts the
  canvas through the entry barrel and asserts the palette title renders; it stays unchanged.
- Collision note: `HarnessCommandPaletteComponent` (row 89) also uses `.harness-palette__*` for a
  different component; the rename to `dcf-harness-block-palette__*` ends the collision for this
  component, and the command palette files stay untouched.
- The contract analog is the fresh same-entry `src/harness-ui/chat/session-activities/` component
  and the smaller `src/harness-ui/projects/harness-workspace-picker/` slice (theme with `sr-only`
  and the text-field focus pattern; spec with `expectSlotRendered`, `mediaProvider`, the contract
  surface and dark-mode tests at `:31-37`, `:39-52`, `:225-256`).

## Data shape

One presentation component. The palette renders the `BLOCK_PALETTE` constant from
`src/harness-ui/api/types.ts` and emits the chosen `BlockKind` through `add`; it fetches nothing,
persists nothing and holds no state beyond the `IDecafComponent` surface and the media-driven
dark class. The port changes neither the constant nor the emitted values nor any API type; only
the storage location (folder), the styling source (theme slots) and the hook surface (stable
testids) change.

## Throughput

- One component, one implementer, two sequential slices: S1 palette contract (the bulk), S2
  README/story/entry README/evidence/roadmap/gates. Sequential, not parallel: S1 creates the
  folder the S2 README lives in and the spec S2's gates run.
- Parallel safety: this spec touches `src/harness-ui/public-api.ts` (one export line) and
  `src/harness-ui/README.md` (one additive prose statement), the two files every in-flight
  sibling slice also touches; every edit is additive on this spec's own lines. The product folder
  (`workflow/harness-block-palette/`) is disjoint from every sibling folder. The canvas-owned
  palette lines (import, story play, app page spec selector) and the canvas gate's palette
  expectations are part of this slice because the canvas plan assigned the later palette move to
  the slice that moves it.
- The scoped unit command runs once (3 files, 9 baseline tests) plus the app run (75 files, 439
  tests); the app run is needed because the workflow-canvas page spec clicks a palette item.

## Decision

One shape is settled by the owner decision and the repository contract: move the flat component
into its own folder, move markup and styles out, express the look through a component `theme.ts`
(eight scalar slots plus one record over `BlockClass`), add `IDecafComponent` + `@Dynamic()` +
the media-service dark toggle, keep every behavior, i18n key and output, add the stable testids,
write the README and keep the story. No subagent proposals were needed: only one valid shape
exists under the contract.

DECISION FLAGGED FOR REVIEW: one component in this spec (row 80 only) vs pairing the palette with
the next pending row — the next pending in-scope row after the canvas is row 82
(`HarnessBoardPage`, 1726 lines), above the program's largest delivered component (1144 lines),
so the program rules give it a spec of its own and the task allows the palette alone when the
next row is very large.

DECISION FLAGGED FOR REVIEW: move the flat files into a per-component folder vs keeping them flat
with `theme.ts` beside them — the component skill scopes `theme.ts` to one component, every
delivered harness-ui slice used a folder, and the sibling workflow rows move the neighbouring
files the same way.

DECISION FLAGGED FOR REVIEW: eight scalar slots plus the `itemClass` record over `BlockClass`
(3 complete strings) vs a base `item` slot with modifier slots — the record keeps one class
binding per item, repeats the base classes in every entry as the theme contract asks, and makes
the compiler force all three block classes; the current stylesheet has exactly the two
`data-block-class` variants this covers.

DECISION FLAGGED FOR REVIEW: additive `block-palette` and `block-palette-item-<kind>` testids vs
keeping the old `.harness-palette__*` class names as the hook surface — the styling contract
prefixes project-authored hooks with `dcf-`, the old names collide with the command palette
component, and the palette spec, the canvas story play and the app page spec select them today;
stable testids keep every gesture proven without tying it to a style string.

DECISION FLAGGED FOR REVIEW: the palette slice updates the canvas-owned palette lines (import,
story play, app page spec selector), the canvas gate's palette expectations and the palette
mentions of the canvas implementer prompt vs leaving them to the canvas slice — the canvas plan
explicitly records that "a later slice moves the palette and updates that import line"; without
the update the flat import breaks the build and the canvas gate goes red after the row 80
assignment, and the canvas prompt, written for a flat palette, would reintroduce the removed path.
The edit is limited to the palette lines; the rest of the canvas deliverable is untouched.

DECISION FLAGGED FOR REVIEW: keep the native `<button type="button">` items vs replacing them
with a library primitive — the native control carries the proven click, focus-visible and
accessibility contract, and every converted harness-ui sibling kept its native controls.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and
read `Components/Harness/Block Palette` in light and dark: the nine entries grouped by block
class with their `+`, label, description and class tag; clicking `LLM`, `Human gate` and
`Branch` adds those blocks to the canvas (hosted by the workflow canvas story when both stories
are checked); the hover and focus-visible rings; the primary and success left borders on the llm
and deterministic items; the closing `Dark mode` story enters dark with the in-canvas toggle. It
passes when the scoped specs and the contract gate are green; the visual check is recorded as
prose only, with no PNG
(`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Already there

Partially — the component, its spec (3 tests), its story (`Default` + `Dark mode`) and its 2-test
story spec exist and behave as specified; the contract artifacts (`theme.ts`, `.html`, `.scss`,
README, `@Dynamic()`, `IDecafComponent`, dark toggle, palette-only styling) and the stable
`block-palette*` testid hook surface are missing.

## Baseline gates

At the planning tree (`a8956549` plus rows 76-77's in-flight agent-library move, its
`public-api.ts` edit and the sibling spec folders):

- Scoped lib unit: 3 files, 9 tests passed (4.61 s) — palette component spec (3), palette story
  spec (2), `workflow/i18n.spec.ts` (4).
- App unit (`npm run test:app`): 75 files, 439 tests passed (22.84 s).
- Lint (`rtk proxy npm run lint`): `All files pass linting.`
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`:
  exit 0, no output.
- Parent roadmap gate after the row 80 assignment:
  `check-roadmap: 173 rows, 48 ported, 69 pending, 3 done, 16 in spec, 37 excluded`, exit 0.
- Canvas gate: green in default mode before the assignment
  (`check-harness-workflow-canvas-contract: row 81 assigned to this spec`); after the row 80
  assignment it reports 2 errors (roadmap and inventory row 80 are no longer `pending`) and the
  implementation restores it under C11. The inspector and agent-studio gates stay green
  (`rows 78-79 assigned to this spec`, `rows 76-77 assigned to this spec`).
- New palette contract gate: green in default mode (`row 80 assigned to this spec`), red in
  `--contract` mode before implementation by design (3 errors: the flat file and flat spec are
  still present and the folder is missing). Commands and outputs: `evidence/index.md`.
- Spec validators: `validate_plan.py` 0 errors / 0 warnings; `validate_checks.py` 0 errors /
  0 warnings.

## Implementation (implementer)

### What was built and why

- **Slice 1** (commit `7069deb2`, `DECAF-26 feat(harness-ui): move the block palette onto the
  component contract`): moved `harness-block-palette.component.{ts,spec.ts}` into
  `src/harness-ui/workflow/harness-block-palette/`; created
  `harness-block-palette.component.html` (markup moved out of the inline template, every class
  bound through `theme` and the root through `elementClass()`),
  `harness-block-palette.component.scss` (only the former `:host` block: `display: block`,
  `min-width: 12rem`) and `theme.ts` (`IHarnessBlockPaletteTheme` + `harnessBlockPaletteTheme`
  with the eight scalar slots `root`, `title`, `hint`, `list`, `label`, `plus`, `description`,
  `blockClass` and the `itemClass` record keyed by `BlockClass`, every entry repeating the base
  item classes). Added `@Dynamic()`, the `IDecafComponent` members (`className`, generated
  `uid`, `locale`, `refreshing`, `enableDarkMode`) and the media-service dark effect inside
  `untracked`; kept `OnPush`, the selector, the nine entries, the `add` output and the
  `data-block-*` attributes; added the `block-palette` root testid and the dynamic
  `block-palette-item-<kind>` testid. The spec now imports `../../testing/harness-ui-testing`
  and `./theme`, selects the testids, and adds the theme-slot walk, the `IDecafComponent`
  surface and the dark-mode tests to the three behavior tests (7 tests total). Re-pointed
  `public-api.ts`, the flat canvas import, the canvas `Add block` story play and the canvas app
  page spec; updated the palette-state expectations of the canvas gate and its flat/moved
  palette-import expectations, and corrected the palette lines of the canvas implementer prompt.
- **Slice 2** (this change): component README (API, `BLOCK_PALETTE`, i18n keys, testid contract,
  gotchas, scoped spec command), one additive line in `src/harness-ui/README.md`, the evidence
  block with the real gate output, and this REPORT update. The palette story (`Default` plus the
  closing `Dark mode` with the in-canvas toggle, `add: fn()` in the meta args, module JSDoc) and
  its 2-test story spec are unchanged, as the plan requires.

### Deviations from the plan

- The canvas gate's neighbour check now asserts only that rows 80 and 82 are **not assigned to
  the canvas spec**; the strict `pending` expectation was removed for both. Row 82 was already
  `in spec entry-component-contract-port-harness-board-page` in this checkout (another planner's
  assignment), so keeping the `pending` assertion for it would leave the canvas gate red at
  HEAD, against C11/AC 11. The palette-specific expectations (row 80 accepted, palette folder
  expected, no flat palette file, canvas palette import from the folder path) are as planned.
- The canvas implementer-prompt correction is applied **on disk only**: `.gitignore:300`
  ignores `workdocs/ai/**/IMPLEMENTER-PROMPT.md`, and ignored files are never force-added.
- The slice 1 commit also carries `graphify-out/graph.json` and `graphify-out/GRAPH_REPORT.md`
  because the repository lefthook pre-commit job runs `graphify update .` and stages them; no
  other shared file is in the commit. The `public-api.ts` and entry-README edits are the planned
  single export line and the planned one added sentence.
- No code change after the final gate run; slice 2 is documentation only.

### Flagged decisions

DECISION FLAGGED FOR REVIEW: relax the canvas gate's neighbour state check for rows 80 and 82
vs keeping the strict `pending` assertion — row 82's board-page assignment already landed in the
shared roadmap in this checkout, and the palette spec cannot both keep the strict check and make
the canvas gate exit 0 as C11 requires. The assertion that matters (a neighbour is never assigned
to the canvas spec) is kept.

DECISION FLAGGED FOR REVIEW: the corrected canvas implementer prompt stays uncommitted vs
force-adding it — the repository ignores `IMPLEMENTER-PROMPT.md` files by policy; the file on disk
now names `harness-block-palette/harness-block-palette.component`, so the canvas deliverable
cannot reintroduce the flat import from this checkout.

Note for the reviewer: the original stylesheet's `:hover { border-color: brand }` recoloured the
llm/deterministic left border on hover (the `:hover` selector outranked the
`[data-block-class]` rule). The theme strings carry `hover:border-primary-500` plus the static
`border-l-{primary,success}-500` as the plan prescribes; the compiled Tailwind order decides the
hover colour of the left border, so the hover state of the two coloured left borders is not
asserted and is left as the plan specified.

### Live scenario (result)

Checked in the shared Storybook dev server on port 6006 (no server started, none stopped; no
screenshots): `Components/Harness/Block Palette` renders the nine entries in order with the
translated title, hint, labels, descriptions and class tags; the computed left border is 3 px
primary-500 on the llm item and 3 px success-500 on the branch item while the control items keep
the 1 px neutral border; keyboard focus paints the 2 px primary outline at offset 2 px; at 390 px
the items are 358 px wide with a single-line label and the document has no horizontal overflow;
the closing `Dark mode` story enters with `dcf-palette-dark`, white text, the translucent white
surface and the lighter dark-mode border. The canvas `Add block` story play passes against the
moved palette (5 to 6 nodes, inspector kind `llm`), and the page shell menu/theme toggle renders.

## Complexity

**4/10** — a 142-line component with 13 style rules moves into a folder and is rebuilt on eight
theme slots plus a three-entry `BlockClass` record with palette-only Tailwind classes, gains
`IDecafComponent`/`@Dynamic()`/dark-mode wiring, a 24-key i18n surface, two stable testids and a
README; its 61-line, 3-test spec is migrated and extended with theme, contract-surface and
dark-mode tests, and three canvas-owned palette lines plus the canvas gate's palette expectations
are re-pointed. No route, persistence, public symbol or API type changes.

## Tokens

- planner: not available
- implementer: not available (the harness exposes no per-run token counters)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the one-row scope, the folder move, the theme/testid contract, the native button
and the canvas sequencing are flagged above for the owner and do not stop the deliverable.
