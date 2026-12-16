# REPORT — entry component contract port, harness-ui slice (agent studio: editor and library)

**Base commit:** `ba71e815f114934189127f8317771fab340e74a0` (branch `newForAngularMigrations`, 2026-12-16; the planning baselines first ran at `0a1938c5` and were re-run green at this HEAD, which the sibling rows 9-10 closing commit landed on during the run; the working tree carries the rows 11-12 implementation in flight - the scoped-credentials move, `public-api.ts`, the projects page pair and the panel-contrast spec - which this planner preserved unchanged)

## Cross-reference and owner decision

This is the tenth spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2) and
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3), and the in-flight
slices under `entry-component-contract-port-harness-provider-manager/` (row 4),
`entry-component-contract-port-harness-memory-recovery/` (rows 5-6),
`entry-component-contract-port-recovery-card-genui-visual/` (rows 7-8),
`entry-component-contract-port-harness-decisions-plan-table/` (rows 9-10),
`entry-component-contract-port-scoped-credentials-integrations/` (rows 11-12) and
`entry-component-contract-port-workspace-picker/` (row 13). This spec takes the next two `pending`
in-scope rows in roadmap order: 76 (`HarnessAgentEditor`) and 77 (`HarnessAgentLibrary`), the first
rows of the big harness-ui block. Row 78 (`HarnessAgentTestBench`) stays outside.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui,
atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap rows 76-77 are set to `in spec entry-component-contract-port-harness-agent-studio`
in `roadmap.md` (status and spec column) and in `evidence/inventory.tsv` (the parent gate compares
the two files, so both move together). Row 78 stays untouched.

## Playbook: feature

Route: **spec** via `spec-lean`. Two coupled harness-ui studio screens reach the component contract
in three sequential slices; their theme contracts, READMEs, stories, evidence and the shared roadmap
state ship with them. The task's classification is the spec route (the program's own rules, the
sibling specs and the task's delivery list: plan, checks, report, prompts, frontend prompt, evidence
and the contract gate).

## Trace

- Entry surface: `src/harness-ui/public-api.ts:309-310` export `HarnessAgentLibrary` and
  `HarnessAgentEditor` from the flat `./studio/harness-agent-*.component` paths.
- Current state - editor: single file `src/harness-ui/studio/harness-agent-editor.component.ts` (556
  lines) with an inline template at line 18 (233 lines), inline styles at line 251 (230 lines) and
  the class at line 483; no `theme.ts`, no README, no `@Dynamic()` and no `IDecafComponent`;
  `OnPush` already set at line 16; no `host` metadata; the styles use `--dcf-alias-*` custom
  properties with `color-mix` fallbacks and off-palette hex `#2563eb`/`#15803d`/`#6b7280`/`#9ca3af`,
  plus `#fff` at lines 275, 426 and 468.
- Current state - library: single file `src/harness-ui/studio/harness-agent-library.component.ts`
  (521 lines) with `host` class metadata at line 23, an inline template at line 24 (129 lines),
  inline styles at line 153 (235 lines) and the class at line 390; no `theme.ts`, no README, no
  `@Dynamic()` and no `IDecafComponent`; `OnPush` already set at line 21; the same alias fallbacks
  with `color-mix` at lines 195, 219, 236, 277, 286 and 350 and `#fff` at line 287.
- Public contract - editor: selector `ngx-decaf-harness-agent-editor` (line 14); input `agent`
  (`AgentProfileView | undefined`, default `undefined`, line 484); outputs `save`
  (`AgentProfileRequest`, line 485) and `publish` (line 486); ten field signals (488-497); computeds
  `initials` (499-507) and `toolList` (509-514); `setting(key)` (516-521); the constructor effect
  that repopulates the signals from `agent` (523-537); `onSubmit()` (539-555). 13 data-testids.
- Public contract - library: selector `ngx-decaf-harness-agent-library` (line 19); no product inputs
  or outputs; signals `loading`, `error`, `message`, `agents`, `selected`, `versions`, `search`
  (394-400); computeds `selectedId` (402) and `filteredAgents` (404-413); methods `onSearch`
  (415-417), `initials` (419-427), `ngOnInit`/`load` (429-451), `select` (453-458), `createNew`
  (460-465), `loadVersions` (467-475, private), `save` (477-495, `Saved` at 487), `publish`
  (497-520, `Published v<revision>` at 505); it hosts the editor (line 125) and the test bench
  (line 148) and issues `HarnessUiApi` `agents`/`agentVersions`/`createAgent`/`updateAgent`/
  `publishAgent` calls.
- Specs to migrate: editor spec (4 tests; two class queries on `__title`/`__revision` at 34, 41, 75,
  77), library spec (9 tests; class queries at 42, 51, 71, 90, 109, 114, 140, 153, 173, 176, 183),
  both importing the testing helpers from `../testing/harness-ui-testing` (becomes `../../testing/`).
- Stories already carry the closing `Dark mode` export with the in-canvas toggle
  (`harness-agent-editor.stories.ts:85-103`, seven exports; `harness-agent-library.stories.ts:153-170`,
  ten exports) and their story specs (3 and 2 tests) import through the entry barrel; the library
  story's plays query the old `.harness-studio-agents__*` classes at 48/59/65/102/117.
- The barrel-only consumer `src/harness-ui/workflow/i18n.spec.ts` mounts the library and asserts no
  raw `harness.studio.*` key renders (4 tests); it needs no edit.
- No app route or demo page hosts either component: the app pages `agent-hierarchy` and
  `agentic-run` mount their own `HarnessAgent*Page` components, and no file under `src/app` imports
  the editor or the library.
- The contract analog is the fresh same-entry `src/harness-ui/chat/session-activities/` (component,
  theme, template, README, spec; `@Dynamic()` at 49, `templateUrl`/`styleUrl` at 55-56,
  `IDecafComponent` at 58, the shared inputs at 65-73, `elementClass` at 93, dark effect at 95-100)
  and the `[class]="theme.slot"` convention at
  `src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.html:1-9`.
- i18n keys are already in `src/lib/i18n/data/{en,pt}.json`: every rendered `harness.studio.*` key
  (31 editor keys, 11 library keys); no key is added.

## Data shape

Two presentation screens. The editor maps its `agent` input into ten field signals and emits a
normalized `AgentProfileRequest` (blank optionals become `undefined`, tools are a trimmed list) or a
publish request; the library owns the screen state (loading, error, message, agent list, selection,
versions, search) and forwards create/update/publish requests to `HarnessUiApi`, reloading the list
and the selected profile's versions. The port changes neither the emitted requests nor the API
payloads nor the types in `src/harness-ui/api/types.ts`; only the storage location (folders), the
styling source (theme slots) and three additive testids plus one additive `aria-pressed` state
change.

## Throughput

- Two components, one implementer, three sequential slices: S1 editor contract, S2 library contract,
  S3 stories/entry README/evidence/roadmap/gates.
- Parallel safety: this spec touches `src/harness-ui/public-api.ts` (one export line per slice) and
  `src/harness-ui/README.md` (one additive statement, once in S3), the two files every in-flight
  sibling slice also touches; every edit is additive on this spec's own lines. S2 depends on S1's
  moved editor path. The two product folders (`studio/harness-agent-editor/`,
  `studio/harness-agent-library/`) are disjoint from every sibling folder. The only cross-spec file
  under `studio/` is `harness-agent-test-bench.component.ts` (row 78), which stays flat and
  untouched; the row 78 spec will later edit the library's bench import line.
- The scoped unit command runs once (5 files, 22 baseline tests); no app run is needed because no
  app page hosts either component.

## Decision

One shape is settled by the owner decision and the repository contract: move both flat components
into their own folders, move markup and styles out, express the look through component `theme.ts`
slots with palette-only Tailwind classes, add `IDecafComponent` + `@Dynamic()` + the media-service
dark toggle, keep every behavior, testid, i18n key and API call, write the READMEs and keep the
stories. No subagent proposals were needed: only one valid shape exists under the contract.

DECISION FLAGGED FOR REVIEW: two components in one spec vs separate specs — both are below the
established size ceiling (556 and 521 lines against the 1144-line precedent and the 801/856-line
pair), they are tightly coupled (the library hosts the editor and imports it), and their product
folders are disjoint; the shared files (`public-api.ts`, entry README) are edited in sequence.

DECISION FLAGGED FOR REVIEW: move the flat files into per-component folders vs keeping them flat
with `theme.ts` beside them — the component skill scopes `theme.ts` to one component and every
delivered harness-ui slice used a folder.

DECISION FLAGGED FOR REVIEW: four additive stable hooks (`agent-title`, `studio-agent-search`,
`studio-agent-row`, `studio-agent-status`) plus `aria-pressed` on the selected card vs keeping the
old BEM class names as the theme hook classes — the styling contract prefixes project-authored hooks
with `dcf-`, and the specs and library story plays currently query the old names; stable testids and
an accessible selected state keep those gestures proven without tying them to a style string.
Precedent: the stable form hooks added by the rows 11-12 slice.

DECISION FLAGGED FOR REVIEW: keep the library's hardcoded `Saved` and `Published v<revision>`
messages verbatim vs routing them through new `harness.studio.*` keys — the port is alignment, not a
redesign; a new key changes the catalog contract and the i18n proofs in the same slice, so the
behavior stays and the README records it as a gotcha.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Harness/Agent Editor` and `Components/Harness/Agent Library` in light and dark: the
editor's new-profile form with publish disabled, the draft and published pills, the validation and
save/publish plays; the library's three-column default, selection (editor populated, `aria-pressed`
on the card), the filter, new profile, save and publish status lines, and the loading, error and
empty states; both `Dark mode` stories enter dark with the in-canvas toggle. It passes when the
scoped specs and the contract gate are green; the visual check is recorded as prose only, with no
PNG (`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

**Result (implementer, 2026-12-16):** walked on the already-running Storybook server (port 6006,
not started by this run). Editor Default/Draft/Dark mode: header with the published/draft pill, the
panel grid, the four stacked rows at a 390 px viewport, the white tool-switch knobs and the active
memory segment render in light and dark; the Dark mode story enters dark with the in-canvas toggle.
Library Default/Selection/Filter agents/Save/Publish/Dark mode: three columns wide, one column at
390 px, the selected card tinted with the brand border, `aria-pressed="true"` after the Selection
play, the filter play narrows to one `studio-agent-row`, and the Save/Publish plays write `Saved`
and `Published v5` through `studio-agent-status`; dark renders dark. No screenshot saved.

## Already there

Partially — both components, their specs and their stories exist and behave as specified; the
contract artifacts (`theme.ts`, `.html`, `.scss`, README, `@Dynamic()`, `IDecafComponent`, dark
toggle, palette-only styling) are missing, and the library still carries `host` class metadata.

## Baseline gates

At the planning tree (`ba71e815` plus the in-flight rows 11-12 working-tree changes; the first
measurements ran at `0a1938c5` and were re-run green at this HEAD):

- Scoped lib unit: 5 files, 22 tests passed (6.77 s at this HEAD; 5.06 s before the sibling commit) -
  editor component spec (4), editor story spec (3), library component spec (9), library story spec
  (2), `workflow/i18n.spec.ts` (4).
- App unit: not run - no app page or demo route hosts either component; the slice does not reach
  `src/app`.
- Lint (`rtk proxy npm run lint`): `All files pass linting.`
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`:
  exit 0, no diagnostics.
- Parent roadmap gate after the rows 76-77 assignment:
  `check-roadmap: 173 rows, 48 ported, 73 pending, 3 done, 12 in spec, 37 excluded`, exit 0.
- New contract gate: green in default mode, red in `--contract` mode before implementation by
  design (6 errors: both flat files still present, both folders missing, and the entry README does
  not name the two components). Commands and outputs: `evidence/index.md`.
- Spec validators: `validate_plan.py` 0 errors / 0 warnings; `validate_checks.py` 0 errors / 0
  warnings.

## Implementation (implementer, 2026-12-16)

Commit: S1 `a895654` (editor), S2 `1e384eb` (library), S3 `eef1c89` (stories, entry README,
evidence, this report) and `4da0d06` (evidence refresh recording the S3-HEAD re-runs). Branch
`newForAngularMigrations`; no push, no branch switch.

### What was built

- **S1 - editor.** `src/harness-ui/studio/harness-agent-editor/` now holds the component, its
  external template and `:host` only stylesheet, `theme.ts` (32 slots; `pillSuccess`,
  `scopeItemActive` and `buttonPrimary` repeat their base slot classes), the spec and the README.
  The template binds `[class]="theme.slot"` per element, adds the `agent-title` hook, renders the
  memory mark through `scopeItemActive`, keeps every existing testid, role, `aria-*` and
  `harness.studio.*` key, and moves the sub-640 px stacking to `sm:` utilities. The class gains
  `@Dynamic()`, `IDecafComponent` (`className`, generated `uid`, `locale`, `refreshing`,
  `enableDarkMode`, `elementClass`) and the media-service dark toggle inside `untracked`; every
  behavior (agent projection, `initials`, `toolList`, `setting`, `onSubmit`, publish-disabled)
  is unchanged. The spec keeps its 4 behavior tests through the testids and adds the 32-slot
  theme-contract, `IDecafComponent` and dark-palette tests (8 tests).
- **S2 - library.** `src/harness-ui/studio/harness-agent-library/` holds the same six artifacts;
  the `host` class metadata is gone (root section binds `elementClass()`), `theme.ts` has 30 slots
  (`cardActive`, `cardPublishDraft` compose their base slots), the studio grid is
  `grid-cols-1 / md:grid-cols-[...] / xl:grid-cols-[...]` with the bench spanning below `xl`, and
  the template adds `studio-agent-search`, `studio-agent-row`, `studio-agent-status` and the
  `aria-pressed` selected state. The component gains the same `IDecafComponent` surface and dark
  effect; every signal, computed, public method, private `load`/`loadVersions`, role, i18n key and
  `HarnessUiApi` call is unchanged. The spec keeps its 9 behavior tests through the new hooks and
  adds the 30-slot theme-contract, `IDecafComponent` and dark-palette tests (13 tests).
- **S3 - stories, entry README, evidence.** The library story's Selection play asserts
  `aria-pressed`, Filter uses `studio-agent-search`/`studio-agent-row`, Save and Publish use
  `studio-agent-status`; all story exports, the closing `Dark mode` entries and the module JSDoc
  characteristics are untouched, as are both story specs. The entry README names
  `HarnessAgentEditor` and `HarnessAgentLibrary` additively. `evidence/index.md` carries every gate
  command and its real output.

### Deviations from the plan

- The S1 commit also rewrites the flat `studio/harness-agent-library.component.ts` editor import to
  the moved folder, a file outside S1's own list: without it the tree does not compile once the
  flat editor disappears. S2 then moves that file and changes the import to
  `../harness-agent-editor/harness-agent-editor.component` as planned.
- The former `#fff` toggle-knob background is expressed `after:bg-white` (the knob is a background,
  not text) instead of the criterion's blanket `text-white`; the other two `#fff` occurrences are
  `text-white`. This is a palette utility either way and the contract gate's palette check passes.
- The `input`/`search` slots use the library focus pattern (`focus:border-primary-500`,
  `focus:ring-3`, `focus:outline-hidden`) rather than porting the old outline-none border colors,
  per `decaf-angular-styling`; buttons/cards keep `focus-visible` outlines.
- The spec test counts grew from 22 to 30 (the two new theme-contract tests carry several
  assertions each; editor 8, library 13), twice the criterion 24's "4 + theme + dark" reading allows
  for since one extra test asserts the exact slot key set (the analog's precedent).

### Difficulties

- The checkout is shared: sibling planners were assigning roadmap rows while this run executed, so
  `check-roadmap` now reports `70 pending, 15 in spec` instead of the planner's `73/12`. This run
  did not edit `roadmap.md` or `evidence/inventory.tsv`; rows 76-77 remain
  `in spec entry-component-contract-port-harness-agent-studio` and row 78 outside, which both
  contract-gate modes assert green.
- The Storybook server already on port 6006 was reused; no second server started, nothing stopped.
  Screenshots taken by the browser tool live only in the tool's scratch folder and are not staged.
- The repository's lefthook `pre-commit` graphify job regenerates `graphify-out/graph.json` and
  `GRAPH_REPORT.md` and stages them into every commit it runs for, so the four slice commits above
  carry the regenerated graph alongside the slice files; the graph is machine-generated and was not
  hand-edited. Sibling sessions also landed three commits (`8eed55ff`, `5125ab06`, `7e6c379c`)
  beneath this run while it executed, which is why the roadmap counts move between gate runs.

### Changed files

```text
src/harness-ui/studio/harness-agent-editor/harness-agent-editor.component.ts     (new, moved)
src/harness-ui/studio/harness-agent-editor/harness-agent-editor.component.html   (new)
src/harness-ui/studio/harness-agent-editor/harness-agent-editor.component.scss   (new)
src/harness-ui/studio/harness-agent-editor/harness-agent-editor.component.spec.ts (new, moved + extended)
src/harness-ui/studio/harness-agent-editor/theme.ts                              (new)
src/harness-ui/studio/harness-agent-editor/README.md                             (new)
src/harness-ui/studio/harness-agent-editor.component.ts                          (deleted)
src/harness-ui/studio/harness-agent-editor.component.spec.ts                     (deleted)
src/harness-ui/studio/harness-agent-library/harness-agent-library.component.ts   (new, moved)
src/harness-ui/studio/harness-agent-library/harness-agent-library.component.html (new)
src/harness-ui/studio/harness-agent-library/harness-agent-library.component.scss (new)
src/harness-ui/studio/harness-agent-library/harness-agent-library.component.spec.ts (new, moved + extended)
src/harness-ui/studio/harness-agent-library/theme.ts                             (new)
src/harness-ui/studio/harness-agent-library/README.md                            (new)
src/harness-ui/studio/harness-agent-library.component.ts                         (deleted after the move)
src/harness-ui/studio/harness-agent-library.component.spec.ts                    (deleted after the move)
src/harness-ui/public-api.ts                                                     (the two export lines)
src/harness-ui/README.md                                                         (additive statement)
src/stories/harness-ui/harness-agent-library.stories.ts                          (play selectors only)
workdocs/ai/specs/features/entry-component-contract-port-harness-agent-studio/evidence/index.md
workdocs/ai/specs/features/entry-component-contract-port-harness-agent-studio/REPORT.md
```

The editor story, both story specs, `src/harness-ui/workflow/i18n.spec.ts`, the i18n catalogs, the
API files, the test bench and the roadmap/inventory needed no edit.

### Gate results

Run at the S2 tree (`1e384eb`); lint, both contract-gate modes and the roadmap gate were re-run
green at the S3 HEAD after the story-play edit.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-agent-editor*.spec.ts' --include='**/harness-agent-library*.spec.ts' --include='**/workflow/i18n.spec.ts'` | 5 files, 30 tests passed, 5.14 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, `TypeScript: No errors found` |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, `TypeScript: No errors found` |
| Contract state | `node .../check-harness-agent-studio-contract.mjs` | `rows 76-77 assigned to this spec`, exit 0 |
| Contract gate | `node .../check-harness-agent-studio-contract.mjs --contract` | `rows 76-77 assigned to this spec, contract green`, exit 0 (was 6 errors before the implementation) |
| Parent roadmap | `node .../check-roadmap.mjs` | `173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded`, exit 0 (HEAD re-run: `69 pending, 16 in spec`, exit 0; sibling assignments only) |

### Flagged decisions (implementation)

- DECISION FLAGGED FOR REVIEW: `after:bg-white` for the toggle knob vs the criterion's literal
  `text-white` for every former `#fff` — a background cannot be a text utility; the knob stays a
  palette utility.
- DECISION FLAGGED FOR REVIEW: the S1 commit touching the flat library file's one editor import vs
  leaving the tree non-compiling between slices — the import is rewritten in S1 and again in S2,
  and only that line.

### Frontend notes

- Reference map: analog `src/harness-ui/chat/session-activities/` (component/theme/template/spec);
  binding convention `src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.html:1-9`;
  input/focus pattern `src/harness-ui/projects/harness-scoped-credentials/theme.ts:98`; palette
  `src/tailwind.theme.css`; contract `src/lib/shared/interfaces.ts:194`.
- Quality checklist: kitchen-sink decoration (verified none added - same panels, cards, badges);
  states (verified - published/draft pills, tool empty line, scope mark, loading/error/empty,
  versions, save/publish messages); accessibility (verified - roles, translated labels,
  `aria-pressed`, focus patterns, axe green in both specs); visual check (verified per the Live
  scenario result above, light/dark/390 px).
- Kit findings worth a ticket: none found; the native controls were kept intentionally.

## Complexity

**6/10** — two coupled screens (1077 lines combined, 465 of them inline styles) move into folders
and are rebuilt on 62 theme slots (32 + 30, with three variant pairs each on the editor and two on
the library) with palette-only Tailwind classes and responsive variants, gain
`IDecafComponent`/`@Dynamic()`/dark-mode wiring, two READMEs and theme/dark spec assertions; the
library must follow the editor's moved path in sequence, four additive test hooks and one
`aria-pressed` state keep the existing specs and story plays honest, and the full public contract
(editor input/outputs/signals/computeds, library signals/computeds/methods, 25 data-testid hooks
across the two screens, 42 i18n keys and every `HarnessUiApi` call) stays intact; no route,
consumer, persistence or public symbol change.

## Tokens

- planner: not available
- implementer: not available (this harness exposes no input/output token counts)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the two-row scope, the folder moves, the additive hooks and the hardcoded-message
decision are flagged above for the owner and do not stop the deliverable.
