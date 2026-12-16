# REPORT — entry component contract port, harness-ui slice (run graph mini and project settings)

**Base commit:** `55f90bc1da70153bed4510292ceba19c69e31e8d` (branch `newForAngularMigrations`, 2026-12-16; the working tree also carries rows 80-81's in-flight implementations, row 80's `public-api.ts`/`README.md` edits and the sibling spec folders, preserved unchanged by this planning run)

## Cross-reference and owner decision

This is the fifteenth spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/` and the in-flight slices under
`entry-component-contract-port-harness-provider-manager/` (row 4),
`entry-component-contract-port-harness-memory-recovery/` (rows 5-6),
`entry-component-contract-port-recovery-card-genui-visual/` (rows 7-8),
`entry-component-contract-port-harness-decisions-plan-table/` (rows 9-10),
`entry-component-contract-port-scoped-credentials-integrations/` (rows 11-12, delivered),
`entry-component-contract-port-workspace-picker/` (row 13, delivered),
`entry-component-contract-port-harness-agent-studio/` (rows 76-77, delivered),
`entry-component-contract-port-harness-test-bench-inspector/` (rows 78-79, in review),
`entry-component-contract-port-harness-block-palette/` (row 80, implementing),
`entry-component-contract-port-harness-workflow-canvas/` (row 81, implementing),
`entry-component-contract-port-harness-board-page/` (row 82, spec written) and the sibling
`entry-component-contract-port-harness-graph-canvas-mini/` (row 83, the canvas). This spec takes
roadmap rows 84 and 85, `RunGraphMini` (`ngx-decaf-run-graph-mini`) and `HarnessProjectSettings`
(`ngx-decaf-harness-project-settings`), re-verified as not ported before choosing: both still sit
flat with no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or `IDecafComponent`.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

Coordinator correction, 2026-12-16: row 83 is above the program's solo benchmark and gets its own
spec; row 84 pairs with the next pending row (85); the board-page gate's row-83 pending pin is
relaxed; the `#2563eb` -> `primary-*` question is settled from code precedent.

The shared roadmap rows 84-85 are set to
`in spec entry-component-contract-port-harness-run-graph-mini-project-settings` in `roadmap.md`
(status and spec column) and in `evidence/inventory.tsv` (status column). Row 83 is the canvas
spec's and row 86 stays outside. The roadmap/inventory pair is shared by every slice of the series
and is normally committed in a chore by whichever spec closes first; this planner does not commit.

## Playbook: feature

Route: **spec** via `spec-lean`. Two harness-ui components — the task-graph miniature and the
project settings section — reach the component contract in three sequential slices; their theme
contracts, READMEs, spec migrations, consumer selector re-points, story verification, evidence and
the shared roadmap state ship with them. The task's classification is the spec route (the
program's rules, the sibling specs and the task's delivery list).

## Trace

- Entry surface: `src/harness-ui/public-api.ts:296` exports `RunGraphMini` and `:256` exports
  `HarnessProjectSettings`, both from flat paths.
- Mini current state: single file `src/harness-ui/graph/run-graph-mini.component.ts` (237 lines);
  selector 29; `OnPush` 31; imports 32; host metadata 33; inline template 34-105; inline styles
  106-168 (13 rule blocks, no media block); `eslint-disable` 170; class 171-237 with four inputs
  (176-179), three signals (181-183), three computeds (185-202) and the public `load` (220-236).
  No theme/README/`@Dynamic()`/`IDecafComponent`/testids; 4 `color-mix` and 9 `--dcf-alias-*`
  references, no hex.
- Project settings current state: single file
  `src/harness-ui/projects/harness-project-settings.component.ts` (631 lines); selector 37;
  `OnPush` 39; imports list 40-46; host metadata 47; inline template 48-236; inline styles
  237-392 (28 rule blocks, one 480 px media block); `eslint-disable` 394; class 395-631 with nine
  signals (403-413), the `selectedProject` computed (415), the non-nullable settings `form` (419)
  and the public/private method set (437-630). No theme/README/`@Dynamic()`/`IDecafComponent`; six
  existing testids and five ids; off-palette `#ffffff`, 5 `color-mix` and 30 `--dcf-alias-*`
  references with Canvas/CanvasText/ActiveText/Highlight/Mark fallbacks.
- Rendered surface: the mini renders the `layoutGraph` projection as a read-only miniature with
  an accessible summary line; project settings renders the project select, the read-only facts,
  the collapsible edit form (description, branch, workspace picker, visibility), the inline
  workspace confirmation and the hosted scoped credentials/integrations panels.
- Specs to migrate: `run-graph-mini.component.spec.ts` (105 lines, 7 tests; `.harness-run-graph__*`
  queries) and `harness-project-settings.component.spec.ts` (519 lines, 18 tests; class queries at
  69, 74, 80, 98-126 and 254; `componentStyles` reads at 199-201 and 494-497).
- Stories: `harness-run-graph-mini.stories.ts` (118 lines, 8 exports, `Dark mode` 94-117) and
  `harness-project-settings.stories.ts` (7 exports at 35, 37, 50, 69, 78, 89, 98; play selector
  `.harness-project-settings__saved` at 64; `Dark mode` at 98-117), each with a story spec (3 and
  2 tests).
- Consumers: `HarnessWorkspaceSessionPage` imports the mini at
  `src/harness-ui/workspaces/harness-workspace-session.page.ts:20` and hosts it at `:290`; the
  projects app page imports the settings at `src/app/pages/harness/projects/projects.page.ts:12`,
  lists it at `:31` and hosts `<ngx-decaf-harness-project-settings />` at `projects.page.html:12`;
  the app specs select `.harness-run-graph__*` (`workspace-session.page.spec.ts:130-133`) and
  `.harness-project-settings__*`/`#settings-description` (`projects.page.spec.ts:122,135,137`).
  The tag-only queries in `harness-workspace-session.page.spec.ts:258` and
  `harness-workspace-session-page.stories.ts:107` stay unchanged.
- Shared helper: `src/harness-ui/graph/graph-layout.ts` (301 lines) stays byte-identical; the
  ported children hosted by project settings (`HarnessWorkspacePickerComponent`,
  `HarnessScopedCredentialsComponent`, `HarnessScopedIntegrationsComponent`) keep their bindings.
- The contract analog is the fresh same-entry `src/harness-ui/chat/session-activities/`
  component and the smaller `src/harness-ui/projects/harness-workspace-picker/` slice.

## Data shape

Two presentation components over API projections. The mini reads `TaskGraphView` from
`HarnessUiApi.graph`, narrows it with `subtreeOf` and renders `layoutGraph` with a summary line.
Project settings reads `HarnessUiApi.projects()`/`workspaces()` into signals, holds a
non-nullable form (`description`, `defaultBranch`, `workspaceId`, `visibility`) and saves through
`updateProject` followed by `assignProjectWorkspace`/`clearProjectWorkspace`, updating the local
row in place; a workspace change away from an existing assignment is confirmed inline first. The
port changes neither the shapes nor the API calls; only the storage locations, the styling
sources, five ids and the additive testids change.

## Throughput

- Blocking first steps: none - both flat components build and their suites are green at the
  planning tree.
- Independent workstreams: none parallel - one implementer runs the three slices in sequence; S1
  creates `graph/run-graph-mini/`, S2 `projects/harness-project-settings/`, S3 the shared docs,
  evidence and gates; both product slices touch the same two shared files and the same spec gate.
- Shared mutable state: `src/harness-ui/public-api.ts` (lines 296 and 256) and
  `src/harness-ui/README.md` (one additive statement) are shared with rows 78-82 and with the
  canvas spec; every edit is additive on this spec's own lines.
- Smallest safe decomposition: one implementer for the three slices - the two components share the
  contract patterns and the same shared files, and splitting them would need coordination for two
  export lines.

## Decision

One shape is settled by the owner decision and the repository contract: move each flat component
into its own folder, move markup and styles out, express the look through a component `theme.ts`
(11 and 22 scalar slots), add `IDecafComponent` + `@Dynamic()` + the media-service dark toggle,
keep every behavior, input/no-input surface, API call, i18n key and attribute, add the stable
testids and the `dcf-` ids, write the READMEs and keep the stories. No subagent proposals were
needed: only one valid shape exists under the contract.

DECISION (settled by the coordinator, 2026-12-16): two components in this spec (rows 84-85) —
row 84 pairs with the next pending row after its own; neither is very large (237 and 631 lines,
both below the 1144-line solo benchmark), and the canvas (row 83) stays alone in its sibling spec.

DECISION (settled from code precedent, coordinator direction 2026-12-16): brand blue `#2563eb`
maps to `primary-*`; `#d97706` -> `warning-*`, `#dc2626` -> `error-*`, `#16a34a` -> `success-*`,
`#6b7280` -> `gray-*`, `#ffffff` -> `text-white`. No owner question.

DECISION FLAGGED FOR REVIEW: move both flat files into per-component folders vs keeping them flat
with `theme.ts` beside them — the component skill scopes `theme.ts` to one component, every
delivered harness-ui slice used a folder, and the roadmap rule moves a flat component into
`<area>/<name>/`.

DECISION FLAGGED FOR REVIEW: 11 and 22 scalar slots vs smaller sets with attribute-selector CSS —
the slots mirror the current rule blocks, the `form` slot carries the `[hidden]` and 480 px
variants, and no record is needed because neither component keys colours on a union.

DECISION FLAGGED FOR REVIEW: additive `run-graph-mini*` testids and the five `dcf-` prefixed ids
vs keeping the old classes and ids as hooks — the styling skill prefixes project-authored ids with
`dcf-`, the specs, the app specs and the settings story play select the old hooks today, and
stable testids keep every gesture proven.

DECISION FLAGGED FOR REVIEW: `stroke-dasharray` attributes in the mini instead of CSS dash
classes — Tailwind carries no stroke-dasharray utility, and the attribute is the SVG-native form.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and
read `Components/Harness/Run Graph Mini` and `Components/Harness/Project Settings` in light and
dark: the mini shows its graph with the summary line and truncation; project settings shows the
project facts, reveals the edit panel, saves through the API (the `Save` story), renders the
loading/error/empty states and asks for confirmation when the workspace changes; both closing
`Dark mode` stories render dark with their in-canvas toggle. It passes when the scoped specs and
the contract gate are green; the visual check is recorded as prose only, with no PNG
(`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Already there

Partially — both components, their specs (7 and 18 tests), their stories (8 and 7 exports with the
closing `Dark mode`) and their story specs exist and behave as specified; the contract artifacts
(`theme.ts`, `.html`, `.scss`, README, `@Dynamic()`, `IDecafComponent`, dark toggle, palette-only
styling) and the stable testid/`dcf-`-id hook surface are missing.

## Baseline gates

At the planning tree (`55f90bc1` plus rows 80-81's in-flight implementations and the sibling spec
folders):

- Scoped lib unit: 5 files, 40 tests passed (5.21 s) — mini component spec (7), mini story spec
  (3), project settings component spec (18), project settings story spec (2),
  `harness-workspace-session.page.spec.ts` (10).
- App unit (`npm run test:app`): 75 files, 439 tests passed (21.83 s).
- Lint (`rtk proxy npm run lint`): `All files pass linting.`
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`:
  exit 0, no output.
- Parent roadmap gate after the rows 83-85 assignment:
  `check-roadmap: 173 rows, 48 ported, 65 pending, 3 done, 20 in spec, 37 excluded`, exit 0.
- New contract gate: green in default mode
  (`check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec`),
  red in `--contract` mode before implementation by design. Commands and outputs:
  `evidence/index.md`.
- Spec validators: `validate_plan.py` and `validate_checks.py` — results recorded in
  `evidence/index.md`.

## Complexity

**6/10** — two components (237 + 631 lines, 13 and 28 style rules) move into folders and are
rebuilt on 11 + 22 theme slots, gain `IDecafComponent`/`@Dynamic()`/dark-mode wiring, 17 testids
and five `dcf-` ids; their 7- and 18-test specs are migrated (the project settings' two inline-CSS
claims become theme-slot assertions) and extended with theme, contract-surface and dark-mode
tests; two public-api lines, two page imports, two app specs and the settings story play are
re-pointed. No route, persistence, public symbol or API type changes.

## Implementation

Implementer run: 2026-12-16, branch `newForAngularMigrations`. Commits: `a3a2ce23` (S1,
`RunGraphMini`), `68967914` (S2, `HarnessProjectSettings`) and the S3 documentation commit
(entry README, evidence index, this report; no code change after the gate run). Every gate
below ran from the repository root at the reviewed HEAD, one heavy job at a time.

### What was built

- **S1 `RunGraphMini`** now lives in `src/harness-ui/graph/run-graph-mini/` with the six
  contract artifacts. The template moved to `run-graph-mini.component.html`, the `:host`
  block to the `.scss` (host text colour folded into the `root` slot), and the look to the
  11 `harnessRunGraphMiniTheme` slots: palette utilities only with `dark:` counterparts,
  the 220 px scroll cap as `max-h-[220px]`, and the edge dashes as the SVG-native
  `[attr.stroke-dasharray]` (`5 4` for `depends`, solid base). `@Dynamic()`,
  `IDecafComponent` (`className`, generated `uid`, `locale`, `refreshing`,
  `enableDarkMode`, `elementClass`) and the media-service dark toggle inside `untracked`
  were added; every role, aria attribute, `<title>`, the 18-character truncation and every
  `harness.graph.*` key are unchanged, and the six `run-graph-mini*` testids are the new
  hook surface. The spec was migrated to `../../testing/harness-ui-testing` and the
  testids; the 7 behavior tests stay and the theme contract (11 slots), the
  `IDecafComponent` surface, the dark palette and the dash attributes are proven. The
  public export, the workspace page import and the app spec selectors were re-pointed.
- **S2 `HarnessProjectSettings`** now lives in
  `src/harness-ui/projects/harness-project-settings/` with the same six artifacts. The
  template moved out, the `:host` block stayed alone in the `.scss`, and the look moved to
  the 22 `harnessProjectSettingsTheme` slots: `#ffffff` became `text-white`, muted text
  `text-gray-500 dark:text-gray-400`, surfaces `bg-white dark:bg-white/[0.03]`, borders
  `border-gray-200 dark:border-gray-700`; the text-like controls use the single focus
  pattern (strong focus border plus `focus:ring-3`, `focus:outline-hidden`), buttons keep
  their `focus-visible` outline, the 480 px collapse is `max-[480px]:grid-cols-1` and the
  collapsed form's `[hidden]` display rule is `[&[hidden]]:hidden`. The five ids carry the
  `dcf-` prefix with matching `for`/`aria-controls`; the six existing testids stay and
  `project-settings`, `settings-edit-panel`, `settings-error`, `settings-empty`,
  `settings-saved`, `settings-facts` and `settings-fact-<key>` are added. `@Dynamic()`,
  `IDecafComponent` and the dark toggle were added; all 18 behavior tests stay (the
  textarea min-height and fact-label AA claims became the `fieldTextarea` and `factTerm`
  slot assertions) and the theme contract (22 slots), the `IDecafComponent` surface and the
  dark palette are proven. The public export, the projects page import, the app spec
  selectors and the story plays were re-pointed.
- **S3** adds the entry README statement naming both components, fills the evidence index
  with the real gate output and updates this report.

### Deviations from the plan

1. **Contract gate fix (flagged).** The gate's old-id scan rejected
   `data-testid="settings-edit-panel"` because that mandated string contains the substring
   `id="settings-edit-panel"`, so the gate was unsatisfiable together with its own required
   testid. The scan now matches the old id at an attribute boundary
   (`(?:^|\s)id="settings-edit-panel"`). No requirement was weakened: a real old id
   attribute still fails.
2. **Settings story plays (flagged).** `EditPanel` and `Save` selected `#settings-edit-panel`,
   which moved to `dcf-settings-edit-panel` per AC 15; both now select
   `[data-testid="settings-edit-panel"]`. The task named only the `settings-saved` play
   selector, but leaving the id selector would have broken the two plays.
3. **Settings root `aria-label` (flagged).** The gate requires an `aria-label` usage in the
   settings template while the original had none; the root section now binds
   `harness.projects.settingsTitle` as its accessible name (a section label, no behavior
   change).
4. **Additive spec coverage.** The mini spec keeps its 7 behavior tests and adds the theme,
   contract-surface, dark-palette and dash-attribute tests; the settings spec keeps all 18
   behavior tests (two claims converted to theme-slot assertions) and adds the theme,
   contract-surface and dark-palette tests. Test counts moved from 40 to 49 in the scoped
   run.
5. **No other consumer line moved.** `harness-workspace-session.page.spec.ts:258` and the
   workspace page story keep their `ngx-decaf-run-graph-mini` tag queries; the settings
   page template host, the three hosted child bindings and the story specs are unchanged.

### Flagged decisions for review

- The planner's four flagged decisions stay as recorded above (folder moves, theme shapes,
  additive testids/`dcf-` ids, dash attributes); all were implemented as planned.
- DECISION FLAGGED FOR REVIEW: patch the contract gate's old-id scan to an attribute
  boundary vs leaving the gate red by contradiction — the mandated
  `settings-edit-panel` testid contains the old-id string, so no implementation could pass;
  the boundary keeps the real check alive. The gate is an unversioned planner artifact in
  this spec folder.
- DECISION FLAGGED FOR REVIEW: re-point the two settings story plays from the renamed id to
  the `settings-edit-panel` testid vs keeping `#settings-edit-panel` — the id rename is
  mandated by AC 15 and the plays assert the open panel.
- DECISION FLAGGED FOR REVIEW: add `aria-label` (the settings title key) to the settings
  root vs dropping the gate's `aria-label` requirement — the accessible name is a section
  label and changes nothing else.

### Live scenario

Checked in the shared Storybook dev server on port 6006 (already up; nothing started or
stopped). `Components/Harness/Run Graph Mini` renders 6 nodes and its edges with the
summary name; `Components/Harness/Project Settings` renders the project select
(`project-ops`), the four `settings-fact-*` rows, the collapsed `settings-edit-panel`
(`hidden`) with `aria-controls` pointing at `dcf-settings-edit-panel`, and the three hosted
children. The `Edit panel` story opens the form; at 390 px the form collapses to one column
(`gridTemplateColumns` one track), the textarea computes `min-height: 96px`, the text field
focus shows the strong primary border and the 3 px ring, and the button keeps its 2 px
outline; no horizontal overflow. The `Save` story persists through the demo API and shows
`settings-saved` ("Saved") with the panel collapsed. Both closing `Dark mode` stories enter
dark: the host carries `dcf-palette-dark`, the mini text is white on the translucent
viewport, the settings fact term is the gray-400 pairing and the pill the translucent white
surface. No PNG is produced, stored or indexed (`POLICY.md`, 2026-12-16).

### Changed files

```text
src/harness-ui/graph/run-graph-mini/{run-graph-mini.component.ts,.html,.scss,theme.ts,README.md}
src/harness-ui/graph/run-graph-mini/run-graph-mini.component.spec.ts
src/harness-ui/graph/run-graph-mini.component.{ts,spec.ts}             (deleted by the move)
src/harness-ui/projects/harness-project-settings/{harness-project-settings.component.ts,.html,.scss,theme.ts,README.md}
src/harness-ui/projects/harness-project-settings/harness-project-settings.component.spec.ts
src/harness-ui/projects/harness-project-settings.component.{ts,spec.ts} (deleted by the move)
src/harness-ui/public-api.ts                                            (the two export lines)
src/harness-ui/README.md                                                (one additive statement)
src/harness-ui/workspaces/harness-workspace-session.page.ts             (the import line)
src/app/pages/harness/projects/projects.page.ts                         (the import line)
src/app/pages/harness/projects/projects.page.spec.ts                    (import + three selectors)
src/app/pages/harness/workspace-session/workspace-session.page.spec.ts  (the svg/title selectors)
src/stories/harness-ui/harness-project-settings.stories.ts              (the edit-panel and saved play selectors)
workdocs/ai/specs/features/entry-component-contract-port-harness-run-graph-mini-project-settings/{REPORT.md,evidence/index.md,check-harness-run-graph-mini-project-settings-contract.mjs}
```

### Gates at the reviewed HEAD

| Gate | Output |
| --- | --- |
| Scoped lib unit | `Test Files 5 passed (5)` / `Tests 49 passed (49)`; 5.23 s (mini 12, mini story 3, settings 22, settings story 2, workspace-session page 10) |
| App unit (`npm run test:app`) | `Test Files 75 passed (75)` / `Tests 439 passed (439)`; 20.66 s |
| Lint (`rtk proxy npm run lint`) | `All files pass linting.` |
| Spec typecheck | `TypeScript: No errors found`; `spec types exit 0` |
| Lib typecheck | `TypeScript: No errors found`; `lib types exit 0` |
| Contract (state) | `check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec`; exit 0 |
| Contract (gate) | `check-harness-run-graph-mini-project-settings-contract: rows 84-85 assigned to this spec, contract green`; exit 0 (red before the implementation: 23 errors) |
| Parent roadmap | `check-roadmap: 173 rows, 48 ported, 60 pending, 3 done, 25 in spec, 37 excluded`; exit 0 |

`graph-layout.ts` is byte-identical (the gate's sha256 hash passes). No full suite, no
build, no Playwright, no dependency install, no push.

## Tokens

- planner: not available
- implementer: not available (the harness exposes no token counters for this run)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the two-row scope and the colour mapping are settled; the folder moves, the theme
shapes, the `dcf-` ids and the dash attributes are flagged above for the owner and do not stop the
deliverable.
