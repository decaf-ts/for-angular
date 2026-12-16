# REPORT — entry component contract port, harness-ui slice (memory skills and recoverable group)

**Base commit:** `7998ea639bf57774abc11a608972d9641e1ccc39` (branch `newForAngularMigrations`; the
planning run started at `cba7beea` and the row-4 provider-manager slice landed `d1369d8d` and
`7998ea63` during the run)

## Cross-reference and owner decision

This is the fifth spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2) and
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3), and the in-flight
one-component slice under `workdocs/ai/specs/features/entry-component-contract-port-harness-provider-manager/`
(row 4). This spec takes the next two `pending` rows, 5 (`HarnessMemorySkillsComponent`) and 6
(`HarnessRecoverableGroupComponent`), skipping row 4 as `in spec`.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "com stories, 3 lanes".

The shared roadmap rows 5 and 6 are set to
`in spec entry-component-contract-port-harness-memory-recovery` in `roadmap.md` (status and spec
column) and in `evidence/inventory.tsv` (the parent gate compares the two files, so both move
together). Row 7 stays `pending`.

DECISION FLAGGED FOR REVIEW: rows 5 and 6 share one spec vs one spec per row — the task names both
rows, they are the next pending rows, and their product files are disjoint; row 5 is 1144 lines
(large but below the 1308-line row 4 the previous planner split off), row 6 is 155 lines, so the
pair is smaller than the single row-4 slice. S1 and S2 are sequenced because both edit
`src/harness-ui/public-api.ts`, and the entry README is edited once in S3.

## Playbook: feature

Route: **spec** via `spec-lean`. Two harness-ui components reach the component contract in three
sequential slices; their theme contract, stories, evidence and the shared roadmap state ship with
them.

## Trace

- Entry surface: `src/harness-ui/public-api.ts:133` exports `HarnessMemorySkillsComponent` and the
  alias `HarnessMemorySkills`; `:231` exports `HarnessRecoverableGroupComponent`; the memory types
  and preview helpers stay exported from `./memory/harness-memory.types` (`:134-180`).
- Memory skills current state: single file `src/harness-ui/memory/harness-memory-skills.component.ts`
  (1144 lines) with an inline template at line 48 and inline styles at line 560, no `theme.ts`, no
  README, no `@Dynamic()` and no `IDecafComponent`; the styles carry five off-palette hex fallbacks
  (`#b91c1c` at 642, 647, 671 and 758; `#15803d` at 737); `OnPush` is already set.
- Memory skills public contract: seven inputs (`available`, `skills`, `links`, `settings`,
  `history`, `busy`, `error`) at lines 843-855, five outputs (`applyRequest`, `historyRequest`,
  `settingsSave`, `discoveryRefresh`, `undoRequest`) at 858-866, the private id generator at 835
  feeding `headingId`/`fieldId`/`fieldHintId`, and the public signals/computeds at 868-937 and
  methods at 946-1127. The alias export is at 1143.
- Recoverable group current state: single file
  `src/harness-ui/recovery/harness-recoverable-group.component.ts` (155 lines) with an inline
  template at line 36 and inline styles at line 63; one input at 146, one output at 153; two
  off-palette hex fallbacks (`#d4a72c` at 130, `#9a6700` at 133); `OnPush` already set.
- Logic that must not move: the preview builders and validation in
  `harness-memory.types.ts` (`isValidMemorySkillName` at 457, `isValidMemorySkillRoot` at 475,
  `buildMemoryRenamePreview` at 598, `buildMemoryMergePreview` at 644, `memoryPreviewBlockers` at
  710, `canApplyMemoryPreview` at 739, `toMemoryApplyRequest` at 754, `emptyMemoryConfirmation` at
  775) and its 33-test spec; `harness-recovery.types.ts` and its 13-test spec.
- Consumers: `src/app/pages/harness/memory-skills/memory-skills.page.ts:12` imports the class and
  uses it as a `viewChild` type at `:162`; the page template renders the tag at line 46; the page
  spec imports the class at `:15` and has 5 tests. The recoverable group has no consumer besides
  the public API.
- Specs to migrate: memory component 15 tests (one class query, `.hms__field-error`, at line 225)
  and its 3-test story spec; recoverable component 4 tests (class queries at lines 55-73) and its
  3-test story spec.
- Stories already carry the closing `Dark mode` export with the in-canvas toggle:
  `harness-memory-skills.stories.ts:166` (12 exports) and `harness-recoverable-group.stories.ts:73`
  (5 exports); both story specs assert the meta, default args and per-story args.
- `src/harness-ui/README.md:10-16` states the entry keeps inline styles until a spec converts a
  screen; the edit is additive and lands once, after S1 and S2.
- The contract analog is `src/agent/components/chat-greeting/`; the fresh same-entry analogs are
  `src/harness-ui/chat/session-activities/`, `src/harness-ui/chat/harness-rewind-confirm/` and
  `src/harness-ui/workspaces/harness-file-preview/`.

## Data shape

Two presentation-only components. Memory skills keeps its panel and confirmation state in local
signals, derives every preview from its inputs and emits intent; the host supplies the skill
catalogue, discovery links, ledger and settings and applies the emitted intents through the
`memory` plugin controller. The recoverable group renders the host-supplied undecided sessions and
emits the chosen session id. Nothing is persisted or fetched by either component, so the data
shape does not change; only the storage location (folders) and the styling source (theme slots) do.

## Throughput

- Two components, one implementer, three sequential slices: S1 memory skills contract, S2
  recoverable group contract, S3 stories/entry README/evidence/roadmap/gates.
- Parallel safety: the slice runs alone in its own checkout/worktree. S1 and S2 both touch
  `src/harness-ui/public-api.ts` (one export line each) and are therefore sequenced; S1 also
  touches the demo page and its spec. Product folders are disjoint (`memory/harness-memory-skills/`
  versus `recovery/harness-recoverable-group/`). `src/harness-ui/README.md` is the one shared prose
  file and is edited once in S3. Row 4's in-flight slice owns `providers/`; row 7's future slice
  owns the flat `harness-recovery-card.component.ts`.
- The scoped unit commands run once per target: `npm run test:fast -- --include='**/harness-memory-skills*.spec.ts' --include='**/harness-recoverable-group*.spec.ts'` (lib) and
  `npm run test:app` (app specs; its base include already selects the demo page spec).

## Decision

One shape is settled by the owner decision and the repository contract: move each flat component
into `src/harness-ui/<area>/<name>/`, move markup and styles out of the class, express the look
through `theme.ts` slots with palette-only Tailwind classes, add `IDecafComponent` + `@Dynamic()` +
the media-service dark toggle, keep every behavior, helper, public signal/method and data-testid,
write both READMEs and keep both stories. No subagent proposals were needed: only one valid shape
exists under the contract.

DECISION FLAGGED FOR REVIEW: move both flat files into per-component folders vs keeping them flat
with `theme.ts` beside them — the component skill scopes `theme.ts` to one component, both folders
host sibling modules/pages (`harness-memory.types.ts`, `harness-recovery.types.ts`, the recovery
card), and the delivered harness-ui slices already moved their flat files; each move costs one
export line (plus the memory demo page and its spec).

DECISION FLAGGED FOR REVIEW: additive test hooks `memory-field-error` and
`recoverable-label`/`recoverable-title`/`recoverable-badge` vs keeping the specs' styling-class
queries — the theme conversion removes those classes, and a testid is the repository's stable query
contract; the hooks are additive and change no behavior.

DECISION FLAGGED FOR REVIEW: make the existing generated per-instance id the `IDecafComponent`
`uid` input default in both components vs keeping it private and adding a separate contract
property — one value must feed both the DOM ids and the contract member; the input default
preserves the generated ids and adds an opt-in override.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Harness/Memory Skills` and `Components/Harness/Recoverable Group` in light and dark:
the memory table with the evolution opt-out badge, the empty/unavailable/busy/error states, the
rename and merge previews with their confirmation gates, the settings form, the history ledger with
undo; the recoverable list with the interrupted badge, the session-id fallback and the empty state;
both `Dark mode` stories enter dark with the in-canvas toggle. It passes when the scoped spec runs
are green and the contract gate exits 0 in both modes; the visual check is recorded as prose only,
with no PNG (`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`,
2026-12-16).

**Result (implementer, 2026-12-16):** checked against the Storybook dev server already up on port
6006. `Components/Harness/Memory Skills` Default rendered the heading, hint, actions and the
six-column skill table (region "Memory skills", table "Memory-backed skills with their layer, root,
link count, and version."). Its `Dark mode` story entered dark, the document carried
`dcf-palette-dark` and the component host carried it too (media effect live). The `Rename apply`
story opened the panel with the name input, the four preview rows (`changed`, `changed`,
`unchanged`, `read-only`) and an enabled Apply; the input's computed classes were the palette
text-field pattern (`bg-white`, `border-gray-300`, `focus:ring-primary-500/20`, `dark:bg-gray-900`).
`Components/Harness/Recoverable Group` Default rendered the label, three rows, the ellipsized
title, the `interrupted` badge and the full `title` attribute; `Untitled`/`Empty`/`Long content`
stayed in the story set. Its `Dark mode` story entered dark with the host carrying
`dcf-palette-dark` and the badge painting `warning-400`. No console errors; only the shared
translate-deprecation notice and the pre-existing `NG0956` tracking warnings that the unchanged
`@for`/`track` expressions already produced. No PNG was taken or stored.

## Already there

Partially — both components, their helper modules, the demo page, both specs and both stories exist
and behave as specified; the contract artifacts (`theme.ts`, `.html`, `.scss`, READMEs,
`@Dynamic()`, `IDecafComponent`, dark toggle, palette-only styling) are missing.

## Baseline gates

At the planning tree (HEAD `7998ea63` after the row-4 slice landed; all run after that slice
regenerated the generated `src/assets/core.css`; the first unit attempt was blocked by that dirty
artifact, which carried an invalid `.bg-\[\#\.\.\.\]{background-color:#...}` selector while HEAD's
copy is clean):

- Scoped lib unit: 4 files, 25 tests passed (5.14 s); scoped app unit: 75 files, 439 tests passed
  (25.12 s).
- `rtk proxy npm run lint`: `All files pass linting.`
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`:
  `TypeScript: No errors found`, exit 0.
- Parent roadmap gate after the rows 5-6 assignment:
  `check-roadmap: 173 rows, 48 ported, 82 pending, 3 done, 3 in spec, 37 excluded`, exit 0.
- New contract gate: green in default mode, red in `--contract` mode before implementation by
  design (6 errors: both folders missing and the demo-page/entry-README expectations unmet).
  Commands and outputs: `evidence/index.md`.

## Implementation

Three slices, one commit each, sequential on the shared `src/harness-ui/public-api.ts`;
`src/harness-ui/README.md` edited once in S3. Delivery HEAD: S1 `b51405b` (memory skills),
S2 `f5e2881` (recoverable group), S3 the docs/evidence commit that closes the report.
Only the spec's paths were staged; the shared roadmap rows 5-6 were left at
`in spec entry-component-contract-port-harness-memory-recovery` (the closing step sets
`done <sha>`).

**S1 — memory skills contract.** `HarnessMemorySkillsComponent` and its spec moved to
`src/harness-ui/memory/harness-memory-skills/`; the inline template (511 lines) and styles
(272 lines) became `harness-memory-skills.component.html` and
`harness-memory-skills.component.scss` (`:host { display: block; }` only). The new
`theme.ts` declares `IHarnessMemorySkillsTheme` / `harnessMemorySkillsTheme`
(`as const satisfies`) with the 39 slots and the four `badgeState` keys (`changed`,
`unchanged`, `readOnly`, `optOut`); every `hms__*` element binds a theme slot, combinations
join one `[class]` string (`theme.button + ' ' + theme.buttonPrimary`), and
`badgeClasses(state)` composes the badge base plus its state slot. All five off-palette hex
fallbacks and the `.hms__*` CSS rules are gone; colours are Tailwind palette utilities with
their `dark:` counterparts. `memory-field-error` was added to both inline field errors and
the `.hms__field-error` query replaced. `@Dynamic()`, `IDecafComponent` (`className`, `uid`
input defaulting to the generated `harness-memory-skills-<n>` id, `locale`, `refreshing`,
`enableDarkMode`, `elementClass`) and the `NgxMediaService` dark toggle inside `untracked`
were added; `headingId`, `fieldId` and `fieldHintId` now derive from `uid()`. The component
README documents the API, preview/confirmation rules, settings, i18n keys, testids and
gotchas. The spec grew four cases: the 39-slot/four-state declaration, every slot and state
through the DOM from the theme constant, the `IDecafComponent` surface and the dark palette.

**S2 — recoverable group contract.** `HarnessRecoverableGroupComponent` and its spec moved
to `src/harness-ui/recovery/harness-recoverable-group/`; external template and
`:host { display: block; }` stylesheet; `theme.ts` with the six slots (`root`, `label`,
`list`, `item`, `itemTitle`, `badge`) and the two hex fallbacks removed (the badge now uses
`warning-300/50/700` with `dark:` pairs). `recoverable-label`, `recoverable-title` and
`recoverable-badge` were added and the spec's class queries replaced by testid/role
assertions, keeping the four original tests. `@Dynamic()`, `IDecafComponent`, the generated
`uid`, `elementClass` and the media dark toggle were added; the README documents the API,
empty/title/badge rules, i18n fallbacks, testids and gotchas. The spec grew three cases
(theme slots, contract surface, dark palette).

**S3 — stories, entry README, evidence, gates.** Both story files and their module JSDoc
enumerations were kept current and unchanged (all 12 + 5 exports including the closing
`Dark mode` stories); both story specs pass unchanged. `src/harness-ui/README.md` gained an
additive sentence naming both converted screens while the remaining-inline parity statement
stays true. `evidence/index.md` records every gate command and its real output;
`REPORT.md` carries this section and the live-scenario prose. No screenshots produced
(`POLICY.md`).

### Data shape

Unchanged: both components are presentation-only; only the file locations and the styling
source moved. `harness-memory.types.ts` (33 tests) and `harness-recovery.types.ts`
(13 tests) were not touched, and every selector, input default, output payload, public
signal/method, data-testid, i18n key and accessibility attribute is preserved.

### Deviations from the plan

- The mandated theme-contract, `IDecafComponent` and dark-mode assertions landed as new
  spec cases, so the lib run covers 19 memory tests and 7 recoverable tests instead of the
  15 + 4 the plan lists as the existing suite; the original 15 + 4 are kept unchanged.
- The plan's file list names no theme `type` export; `theme.ts` also exports
  `HarnessMemoryBadgeState` (the four-state key union the template needs), which the
  contract gate does not inspect.
- No library build was run (owner economy rules); the change adds no package export beyond
  the two moved entry paths already covered by the entry `public-api.ts`.

### Difficulties

- `npm run test:fast` reports the pre-existing `NG0956` "track by identity" warnings from
  the unchanged template `@for` expressions; they are warnings, not failures, and predate
  this slice (the loops and their `track` keys are byte-identical to the previous
  template).
- Lint must run through `rtk proxy npm run lint`; a bare `npm run lint` is rewritten by the
  rtk hook into a repo-wide run that is not the gate.

### DECISION FLAGGED FOR REVIEW

- Separate spec cases for the theme/contract/dark assertions (memory 15 -> 19, recoverable
  4 -> 7) vs folding them into the existing cases to keep the literal test counts of
  AC 20 — separate cases were chosen because AC 5/9/13/15 require the assertions and a
  named failing case is the repository's spec style; the old cases are untouched.
- Checkbox focus ring expressed as `focus-within:*` on the existing `toggle` slot (the
  label) vs adding a theme slot for the raw checkbox — no slot was added; the visible ring
  is preserved on the label when its checkbox is focused, and the 39-slot contract stays
  exactly as planned.
- Table/description-list cell styling via Tailwind child variants (`[&_th]:p-2`,
  `[&_td]:border-b`, `[&_dt]:font-semibold`) vs new per-cell theme slots or component SCSS
  — child variants were chosen because criterion 2 restricts the `.scss` to the host
  display rule and criterion 5 fixes the slot names; the variants are palette utilities
  inside the `table`/`facts` slots.

### Changed files

```text
src/harness-ui/memory/harness-memory-skills/harness-memory-skills.component.ts   (moved)
src/harness-ui/memory/harness-memory-skills/harness-memory-skills.component.html (new)
src/harness-ui/memory/harness-memory-skills/harness-memory-skills.component.scss (new)
src/harness-ui/memory/harness-memory-skills/harness-memory-skills.component.spec.ts (moved)
src/harness-ui/memory/harness-memory-skills/theme.ts                             (new)
src/harness-ui/memory/harness-memory-skills/README.md                            (new)
src/harness-ui/memory/harness-memory-skills.component.ts                         (deleted)
src/harness-ui/memory/harness-memory-skills.component.spec.ts                    (deleted)
src/harness-ui/recovery/harness-recoverable-group/harness-recoverable-group.component.ts   (moved)
src/harness-ui/recovery/harness-recoverable-group/harness-recoverable-group.component.html (new)
src/harness-ui/recovery/harness-recoverable-group/harness-recoverable-group.component.scss (new)
src/harness-ui/recovery/harness-recoverable-group/harness-recoverable-group.component.spec.ts (moved)
src/harness-ui/recovery/harness-recoverable-group/theme.ts                       (new)
src/harness-ui/recovery/harness-recoverable-group/README.md                      (new)
src/harness-ui/recovery/harness-recoverable-group.component.ts                   (deleted)
src/harness-ui/recovery/harness-recoverable-group.component.spec.ts              (deleted)
src/harness-ui/public-api.ts                                                     (two export paths)
src/app/pages/harness/memory-skills/memory-skills.page.ts                        (import path)
src/app/pages/harness/memory-skills/memory-skills.page.spec.ts                   (import path)
src/harness-ui/README.md                                                         (additive statement)
workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery/evidence/index.md
workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery/REPORT.md
```

### Gate results at the final code HEAD

| Gate | Result |
| --- | --- |
| Scoped lib unit | 4 files, 32 tests passed (19 + 3 + 7 + 3) |
| Scoped app unit | 75 files, 439 tests passed |
| Lint (`rtk proxy npm run lint`) | `All files pass linting.` |
| Spec typecheck | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `TypeScript: No errors found`, exit 0 |
| Contract gate default | `rows 5 and 6 assigned to this spec`, exit 0 |
| Contract gate `--contract` | `rows 5 and 6 assigned to this spec, contract green`, exit 0 |
| Parent roadmap gate | `check-roadmap: 173 rows, 48 ported, 80 pending, 3 done, 5 in spec, 37 excluded`, exit 0 |

## Complexity

**7/10** — two components (one 1144-line with five panels, 40 testids and 15 tests; one 155-line
with 4 tests) move into folders and are rebuilt on 39 + 6 theme slots with four keyed badge states,
gain `IDecafComponent`/`@Dynamic()`/dark-mode wiring, two new READMEs and theme-contract spec
assertions, while keeping the preview/confirmation/settings/history surface and the demo-page
behavior intact, and recording the gate commands in the evidence index; no route, persistence or
public symbol change.

## Tokens

- planner: not available
- implementer: not available (the harness exposes no token counts for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the two-row scope, folder moves, additive hooks and `uid` inputs are flagged above
for the owner and do not stop the deliverable.
