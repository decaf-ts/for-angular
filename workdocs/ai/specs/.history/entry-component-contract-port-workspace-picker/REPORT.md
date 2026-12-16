# REPORT — entry component contract port, harness-ui slice (workspace picker)

**Base commit:** `b85fa7b57c28e1bb43b7294f4d349c6ca8af39c3` (branch `newForAngularMigrations`, 2026-12-16; the sibling rows 9-10 slice was mid-move in the same working tree during this planning run and its changes are preserved unchanged)

## Cross-reference and owner decision

This is the ninth spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2) and
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3), and the in-flight
slices under `entry-component-contract-port-harness-provider-manager/` (row 4),
`entry-component-contract-port-harness-memory-recovery/` (rows 5-6),
`entry-component-contract-port-recovery-card-genui-visual/` (rows 7-8),
`entry-component-contract-port-harness-decisions-plan-table/` (rows 9-10) and
`entry-component-contract-port-scoped-credentials-integrations/` (rows 11-12). This spec takes the
next `pending` in-scope row, 13 (`HarnessWorkspacePickerComponent`). Row 14 is `DcfBarcodeComponent`
(a `barcode` row, `ported`, and outside the harness-ui/gen-ui program scope); row 76
(`HarnessAgentEditor`) starts the next in-scope block.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap row 13 is set to `in spec entry-component-contract-port-workspace-picker` in
`roadmap.md` (status and spec column) and in `evidence/inventory.tsv` (the parent gate compares the
two files, so both move together). Row 14 stays untouched.

DECISION FLAGGED FOR REVIEW: one component in this spec vs pairing row 13 with the next in-scope
row (row 76, `HarnessAgentEditor`) — row 13 is the last pending in-scope row before the big
harness-ui block, the planning dispatch's "only one remains before the big block" rule applies, the
natural pair (rows 11-12, same commit `1745882c`, same `projects/` folder) already has its own
spec, and row 76 is better paired with its row 77 sibling. The component is 213 lines, small enough
that a dedicated spec is cheap and keeps the series guide's one-row-per-spec rule simple.

## Playbook: feature

Route: **spec** via `spec-lean`. One harness-ui form-control component reaches the component
contract in two sequential slices; its theme contract, story, README, evidence and the shared
roadmap state ship with it. The task's classification is the spec route (the program's own rules,
the sibling specs and the task's delivery list: plan, checks, report, prompts, frontend prompt,
evidence and the contract gate).

## Trace

- Entry surface: `src/harness-ui/public-api.ts:257` exports `HarnessWorkspacePickerComponent` from
  the flat `./projects/harness-workspace-picker.component` path.
- Current state: single file `src/harness-ui/projects/harness-workspace-picker.component.ts` (213
  lines) with a `host` class at line 29, an inline template at line 30 (55 lines), inline styles at
  line 85 (48 lines) and the class at line 134; no `theme.ts`, no README, no `@Dynamic()` and no
  `IDecafComponent`; `OnPush` already set at line 20; the styles use `--dcf-alias-*` custom
  properties with `color-mix` fallbacks at lines 101, 103, 109, 115 and 118 and a local `.sr-only`
  rule at lines 120-130; no off-palette hex (the roadmap row carries no hex gap).
- Public contract: selector `ngx-decaf-harness-workspace-picker` (line 18); inputs `workspaces`
  (`WorkspaceView[]`, default `[]`, line 136), `controlId` (default `'workspace-picker'`, line 138)
  and `testIdPrefix` (default `'workspace-picker'`, line 140); no outputs; signals `value` (142),
  `disabled` (143) and `search` (144); `onTouchedFn` (147); computeds `options` (149-178, search
  filter plus current-selection and unknown-id rules) and `isUnknown` (180-184); CVA methods
  `writeValue` (186), `registerOnChange` (190), `registerOnTouched` (194), `setDisabledState`
  (198), `onSearch` (202) and `onSelect` (206).
- Spec to migrate: `harness-workspace-picker.component.spec.ts` (10 tests; imports the component
  through the entry barrel at line 5; relative imports at lines 6-12 become
  `../../testing/harness-ui-testing`; queries testids and the axe harness only).
- Story already carries the closing `Dark mode` export with the in-canvas toggle:
  `src/stories/harness-ui/harness-workspace-picker.stories.ts` (meta at 35-48, seven exports -
  Default, Empty, Selected, Unknown, Disabled, Long content, Dark mode at 90-108; module JSDoc at
  9-14); `harness-workspace-picker.stories.spec.ts` asserts the meta, default args and per-story
  args (3 tests) and imports through the entry barrel.
- In-repo importers: `src/harness-ui/projects/harness-project-settings.component.ts:17` (renders
  the tag at 148-153 with `controlId="settings-workspace"` and
  `testIdPrefix="settings-workspace-picker"`) and
  `src/harness-ui/projects/harness-projects-page.component.ts:19` (renders it at 507-512 with
  `testIdPrefix="project-workspace-picker"`). The project settings spec queries
  `settings-workspace-picker-search` at line 302; the demo app page
  `src/app/pages/harness/projects/projects.page.spec.ts` renders both consumers, so the app run
  exercises the picker through them.
- The contract analog is the fresh same-entry `src/harness-ui/chat/session-activities/` (component,
  theme, template, README, spec), the theme-slot proof helper at its spec line 64 and, behind them,
  `src/lib/shared/interfaces.ts:194` (`IDecafComponent`), `src/lib/services/media/media.service.ts:39`
  (`NgxMediaService`) and `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`).
- i18n keys are already in `src/lib/i18n/data/en.json`: `harness.projects.workspace.search`,
  `.none`, `.unknown`, `.noneRegistered` and `harness.projects.field.workspace`; no key is added.

## Data shape

One form-control presentation component. It renders the `workspaces` input as a searchable
`<select>` with an empty option and an explicit invalid option for an unknown stored id, and it
exchanges values with the parent form through the `ControlValueAccessor` pair. The port changes
neither the emitted values nor the DOM structure nor the types in `src/harness-ui/api/types.ts`;
only the storage location (folder) and the styling source (theme slots) change.

## Throughput

- One component, one implementer, two sequential slices: S1 picker contract, S2
  README/story/entry README/evidence/roadmap/gates.
- Parallel safety: this spec touches `src/harness-ui/public-api.ts` (one export line) and
  `src/harness-ui/README.md` (one additive statement), the two files every in-flight sibling slice
  also touches; every edit is additive on this component's own lines. It also touches
  `harness-project-settings.component.ts` line 17 only (the scoped-credentials sibling edits lines
  18-19); `harness-projects-page.component.ts`, the picker spec, the story and the story spec are
  this spec's own files.
- The scoped unit command runs once (6 files, 54 baseline tests) and the app suite runs once (75
  files, 439 baseline tests).

## Decision

One shape is settled by the owner decision and the repository contract: move the flat component
into `src/harness-ui/projects/harness-workspace-picker/`, move markup and styles out of the class,
express the look through component `theme.ts` slots with palette-only Tailwind classes, add
`IDecafComponent` + `@Dynamic()` + the media-service dark toggle, keep every behavior, testid and
i18n key, write the README and keep the story. No subagent proposals were needed: only one valid
shape exists under the contract.

DECISION FLAGGED FOR REVIEW: one component in one spec vs pairing it with the next in-scope row —
the dispatch's only-one-before-the-block rule and the natural pairing argument above.

DECISION FLAGGED FOR REVIEW: move the flat file into a per-component folder vs keeping it flat
with `theme.ts` beside it — the component skill scopes `theme.ts` to one component and every
delivered harness-ui slice used a folder.

DECISION FLAGGED FOR REVIEW: replace the local `.sr-only` rule with the Tailwind `sr-only`
utility vs carrying it into the new `.scss` — the rule is a stock accessibility utility, the
styling skill prefers native/utility classes, and the contract gate rejects the old component
rules in the host stylesheet.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Harness/Workspace Picker` in light and dark: the default list, the empty registry
hint, a selected workspace, the unknown stored id with its invalid option and status hint, the
disabled control and the long-name layout; the `Dark mode` story enters dark with the in-canvas
toggle. It passes when the scoped spec runs and the contract gate are green; the visual check is
recorded as prose only, with no PNG
(`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Implementation

S1 `51c5e40` — `DECAF-26 feat(harness-ui): port the workspace picker to the component contract`
(`Spec: entry-component-contract-port-workspace-picker, slice 1 of 2`, `Status: in progress`):

- Moved `harness-workspace-picker.component.ts` and its spec into
  `src/harness-ui/projects/harness-workspace-picker/` (git rename), externalized the template and
  the styles, and created `theme.ts` with the seven frozen slots (`root`, `search`, `searchLabel`,
  `input`, `select`, `hint`, `hintWarn`).
- Added `@Dynamic()`, `IDecafComponent` (`className`, generated `uid`
  `dcf-harness-workspace-picker-<generated>`, `locale` model, `refreshing` model, `enableDarkMode`
  input, `elementClass` computed joining the root slot with caller classes) and the media-service
  dark effect inside `untracked`. `OnPush` is kept; no output and no behavior changed.
- Replaced every `--dcf-alias-*` fallback and every `color-mix` literal with palette utilities with
  `dark:` pairs, and replaced the local `.sr-only` rule with the Tailwind `sr-only` utility. The
  host stylesheet holds only `:host { display: block; }`.
- Re-pointed `src/harness-ui/public-api.ts` and the two in-repo importers
  (`harness-project-settings.component.ts`, `harness-projects-page.component.ts`).
- Spec: the 10 behavior tests are unchanged; added 4 tests (the seven-slot declaration, the
  every-slot DOM walk reading each class string from the theme constant, the `IDecafComponent`
  surface with caller classes on the root slot, and the dark-palette reaction through an
  `NgxMediaService` stub). 14 tests total.

S2 (this commit) — component README, entry README sentence, evidence index, gates:

- Component README documents what it is, the Consumer API, the CVA behavior, the search and
  unknown-id rules, the five i18n keys, the data-testid contract, the gotchas and the scoped spec
  command.
- `src/harness-ui/README.md` gained one additive sentence naming `HarnessWorkspacePickerComponent`;
  every sibling statement and the remaining-inline parity sentence are untouched.
- No story or story-spec change was required: the seven exports (`Default`, `Empty`, `Selected`,
  `Unknown`, `Disabled`, `Long content`, `Dark mode`), the in-canvas toggle, the closing `Dark mode`
  entry and the module JSDoc characteristics already satisfy criterion 10, and the 3-test story spec
  passed unchanged.

Reference Map (frontend prompt): target `src/harness-ui/projects/harness-workspace-picker/`
(component/theme/template/styles/spec); analog `src/harness-ui/chat/session-activities/`
(`harness-session-activities.component.ts:49` `@Dynamic()`, `:55` `templateUrl`, `:56` `styleUrl`,
`:58` `implements IDecafComponent`, `:93` `elementClass`, `:95-100` dark effect;
`theme.ts:57` slot object; `harness-session-activities.component.html:4` root binding;
`harness-session-activities.component.scss` host rule only; spec `:64` `expectSlotRendered`, `:75-91`
media stub); kit primitives kept: native `input`/`select`/`option`/`label`, `DcfTranslatePipe`,
`IDecafComponent`, `NgxMediaService`, `AngularEngineKeys.DARK_PALETTE_CLASS`, `generateRandomValue`;
styles from `theme.ts` slots with the palette pairs of
`harness-scoped-credentials/theme.ts:113-118` (text-field focus pattern) and the muted pairing
`text-gray-500 dark:text-gray-400`; rules applied: `POLICY.md` (no screenshots, `OnPush` kept),
`decaf-angular-component` (theme.ts, folder, README, `@Dynamic()`, media effect),
`decaf-angular-styling` (palette only, dark counterparts, `dcf-` hooks, muted pairing),
`decaf-angular-testing` (slot proof through the DOM), `prompt-frontend.md`; gaps: none.

Quality checklist: decoration n/a beyond native form controls (verified); states verified in the
stories and specs (empty registry, unknown stored id, selected, disabled, long content, dark);
accessibility verified (axe WCAG A/AA test green, `aria-label`/`aria-invalid`/`aria-describedby` and
`role="status"` kept, `sr-only` label preserved through the utility, focus ring through the
text-field pattern, 36 px minimum control height).

Visual check (prose only, no PNG, `POLICY.md` 2026-12-16): reused the Storybook dev server already
answering on port 6006 and walked `Components/Harness/Workspace Picker` - the default list, the
empty-registry hint, a selected workspace, the unknown stored id with its explicit invalid option,
`aria-invalid`/`aria-describedby` and `role="status"` hint, the disabled controls (`not-allowed`
cursor, 50 percent opacity), the long-name layout at 390 px (search above select, no horizontal
overflow) and the closing `Dark mode` story (document, host, input and select render dark; the
in-canvas toggle is present). Zero console errors. Not checked: keyboard-only traversal beyond the
native tab order of the two controls.

Kit findings: none worth a ticket.

### Implementation deviations and flagged decisions

- README authored in S1 instead of S2: criterion 1 lists it among the six artifacts the S1 folder
  must carry and the contract gate checks its sections; S2 only verifies it.
- DECISION FLAGGED FOR REVIEW: focus treatment - the old 2 px `outline` was replaced by the
  repository text-field pattern (`focus:border-primary-500` + `focus:ring-3` +
  `focus:outline-hidden`, dark pairs) used by the converted siblings, because the styling skill
  reserves the outline for buttons/checks. Alternative: keep the old outline look in the `input`
  and `select` slots.
- DECISION FLAGGED FOR REVIEW: `cursor-pointer` added to the select slot only (clickable control),
  not to the text input; `disabled:cursor-not-allowed` on both.
- DECISION FLAGGED FOR REVIEW: `graphify-out/` - the shared checkout already carried a staged
  graphify snapshot when this run started, and the pathspec commits picked it up, so both slice
  commits include `graphify-out/graph.json` and `graphify-out/GRAPH_REPORT.md`. This matches the
  global graphify-commit rule and the sibling slice commits (which also carry graphify snapshots),
  and it changes no source file outside this spec's list. Alternative: strip the generated snapshot
  from the two commits if the reviewer prefers scope-pure diffs.

## Already there

Partially — the component, its spec and its story exist and behave as specified; the contract
artifacts (`theme.ts`, `.html`, `.scss`, README, `@Dynamic()`, `IDecafComponent`, dark toggle,
palette-only styling) are missing.

## Baseline gates

At the planning tree (`b85fa7b5` plus the in-flight sibling working-tree changes):

- Scoped lib unit: 6 files, 54 tests passed (6.68 s) - picker component spec (10),
  picker story spec (3), project-settings component spec (18), project-settings story spec (2),
  projects-page component spec (19), projects-page story spec (2).
- App unit: 75 files, 439 tests passed (22.14 s).
- Lint (`rtk proxy npm run lint`): `All files pass linting.`
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`:
  exit 0, no diagnostics. A first measurement caught the rows 9-10 sibling mid-move (TS6053 and
  TS2307 on the half-moved plan-table files); the re-run after its move settled is green.
- Parent roadmap gate after the row 13 assignment:
  `check-roadmap: 173 rows, 48 ported, 75 pending, 3 done, 10 in spec, 37 excluded`, exit 0.
- New contract gate: green in default mode, red in `--contract` mode before implementation by
  design (3 errors: the flat file is still present, the folder is missing, and the entry README
  does not name the picker). Commands and outputs: `evidence/index.md`.
- Spec validators: `validate_plan.py` 0 errors / 0 warnings; `validate_checks.py` 0 errors /
  0 warnings.

## Complexity

**3/10** — one small component (213 lines, 48 of them inline styles) moves into a folder and is
rebuilt on seven theme slots with palette-only Tailwind classes, gains
`IDecafComponent`/`@Dynamic()`/dark-mode wiring, a README and theme/dark spec assertions; three
importer files follow the move, the story, its module JSDoc and the story spec are kept, and the
CVA behavior, testid family and aria contract stay intact; no route, consumer, persistence or
public symbol change.

## Tokens

- planner: not available
- implementer: not available (the harness exposes no input/output token counters for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the one-row scope, the folder move and the `sr-only` treatment are flagged above
for the owner and do not stop the deliverable.
