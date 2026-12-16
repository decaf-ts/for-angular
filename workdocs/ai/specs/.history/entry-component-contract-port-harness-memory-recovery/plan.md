# Entry component contract port — harness-ui slice: memory skills and recoverable group

**Approved**: 2026-12-16 - user: "com stories, 3 lanes" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 5 and 6 of the shared `entry-component-contract-port` inventory, the
next two `pending` rows in newest-to-oldest order (row 4 is already `in spec
entry-component-contract-port-harness-provider-manager`):

- `HarnessMemorySkillsComponent` (`ngx-decaf-harness-memory-skills`, added 2026-12-13 in
  `34d57d6e`): 1144 lines; inline template at line 48 (511 lines), inline styles at line 560
  (272 lines), class at line 834; seven inputs and five outputs; 40 data-testids; 15 component
  tests, a 3-test story spec and a 5-test demo-page spec. Its styles hard-code five off-palette hex
  fallbacks inside `var(--dcf-alias-*, <hex>)`: `#b91c1c` at lines 642, 647, 671 and 758, and
  `#15803d` at line 737.
- `HarnessRecoverableGroupComponent` (`ngx-decaf-harness-recoverable-group`, added 2026-12-13 in
  `34d57d6e`): 155 lines; inline template at line 36, inline styles at line 63, class at line 141;
  one input and one output; two data-testid families; 4 component tests and a 3-test story spec.
  Its styles hard-code two off-palette hex fallbacks: `#d4a72c` at line 130 and `#9a6700` at line
  133.

Neither component meets the repository component contract: no external template, no external
stylesheet, no `theme.ts`, no component `README.md`, no `@Dynamic()` and no `IDecafComponent`. They
cannot be themed through the shared class-slot contract, registered through the decaf dynamic
registry, or follow the media service's dark palette like every other contract-compliant component.
Both stories already exist with a closing `Dark mode` story and an in-canvas toggle and are kept
current; per the program evidence policy no screenshot is required.

When this ships, both components live in their own folders with the six contract artifacts, their
look comes from `theme.ts` slots with palette-only Tailwind classes in light and dark, they
register and react to the dark palette like the rest of the library, their READMEs document the API
and the data-testid contract, and their stories keep proving every state in light and dark.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in the
four harness-ui slices delivered before this one (`workspaces/harness-file-preview/`,
`chat/harness-rewind-confirm/`, `chat/session-activities/` and the in-flight
`providers/harness-provider-manager/`): external template and styles, `theme.ts` class slots,
`IDecafComponent`, `@Dynamic()`, README and the canonical story with the closing `Dark mode` story.
No new abstraction is introduced. The rules that change an outcome stay in the component classes:
the memory preview builders and validation in `harness-memory.types.ts` (unchanged), the panel and
confirmation state in the memory component, and the empty/title/badge rendering in the recoverable
group.

1. `HarnessMemorySkillsComponent` (exists) renders its seven inputs and five outputs through
   `harness-memory-skills.component.html` (new), which binds the class slots of `theme.ts` (new).
2. `HarnessMemorySkillsComponent` (exists) keeps importing its view types and preview helpers from
   `harness-memory.types.ts` (exists), which stays where it is and unchanged.
3. `HarnessRecoverableGroupComponent` (exists) renders through
   `harness-recoverable-group.component.html` (new) and its own `theme.ts` (new), keeping
   `harness-recovery.types.ts` (exists) as the source of `SessionAutoResumeItem`.
4. `public-api.ts` (exists) re-exports both classes from their new folders;
   `memory-skills.page.ts` (exists) and its spec update their one relative import each.
5. out: the two Storybook stories and every host rendering the two tags keep the same behavior with
   the contract artifacts in place.

```mermaid
flowchart LR
    A["HarnessMemorySkillsComponent (exists)"] --> B["harness-memory-skills.component.html (new)"]
    B --> C["theme.ts (new)"]
    A --> D["harness-memory.types.ts (exists)"]
    E["HarnessRecoverableGroupComponent (exists)"] --> F["harness-recoverable-group.component.html (new)"]
    F --> C
    E --> G["harness-recovery.types.ts (exists)"]
    H["public-api.ts (exists)"] --> A
    H --> E
    I["memory-skills.page.ts (exists)"] --> A
    J["harness-memory-skills.component.scss (new)"] --> A
    K["harness-recoverable-group.component.scss (new)"] --> E
    L["NgxMediaService (exists)"] --> A
    L --> E
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none — both selectors, every input with its default, every output, the public signals/methods and the generated DOM ids stay identical; only the file locations and the styling source change |
| stored data | nothing to migrate — both components are presentation-only: they render host-supplied data, keep local panel/draft state in signals and emit intent |
| readers | `src/harness-ui/public-api.ts` re-exports the same two classes from their folder paths; `memory-skills.page.ts` and its spec update one relative import each; the component specs, the demo page spec and the two story specs stay green |

Data: none - both components read their inputs, keep local UI state in memory and emit outputs;
nothing is persisted, fetched or seeded by this slice.

## Surface

None consumed outside - no route, service, fetch or persisted shape is added; the two selectors,
every input/output, the public signals and methods and the entry's helper exports keep their names
and types. The only public-contract detail that moves is the module path of the two classes, which
the entry re-exports unchanged.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts` pattern,
`@Dynamic()`, `IDecafComponent` and both secondary entries already exist in the repository.

## Slices

Three slices, each independently verifiable and committed separately. S1 and S2 are sequential
because both edit `src/harness-ui/public-api.ts`; the one shared prose file,
`src/harness-ui/README.md`, is edited once in S3.

1. **S1 — memory skills contract.** Move the flat component and its spec into
   `src/harness-ui/memory/harness-memory-skills/`, create the external template, the host `.scss`
   and `theme.ts`, wire every slot, add `@Dynamic()`, `IDecafComponent` and the dark-palette
   effect, write the component README, extend the component spec with the theme-contract and
   dark-mode assertions, add the `memory-field-error` hook and replace the one class query, update
   the export path, the demo page import and the demo page spec import, and keep the story current.
   Verification: the scoped lib unit run (component spec and story spec).
2. **S2 — recoverable group contract.** Move the flat component and its spec into
   `src/harness-ui/recovery/harness-recoverable-group/`, create the external template, the host
   `.scss` and `theme.ts`, add `@Dynamic()`, `IDecafComponent` and the dark-palette effect, write
   the component README, add the three stable hooks and replace the class queries, add the
   theme-contract and dark-mode assertions, update the export path, and keep the story current.
   Verification: the scoped lib unit run (component spec and story spec).
3. **S3 — stories, entry README, evidence, roadmap and gates.** Confirm both story sets and their
   module JSDoc characteristics, update the entry README once for both screens, fill the evidence
   index with the real gate output, keep the shared roadmap rows current, and run every gate.
   Verification: all `checks.md` proofs green at the reviewed HEAD.

## Criteria

### S1: HarnessMemorySkillsComponent (P1)

The memory-skill management surface reaches the contract layout, styling source and registration
contract without changing its behavior.

**Acceptance Criteria**

1. The system SHALL place `HarnessMemorySkillsComponent` in
   `src/harness-ui/memory/harness-memory-skills/` with `harness-memory-skills.component.ts`,
   `harness-memory-skills.component.html`, `harness-memory-skills.component.scss`, `theme.ts`,
   `harness-memory-skills.component.spec.ts` and `README.md`; the flat
   `src/harness-ui/memory/harness-memory-skills.component.{ts,spec.ts}` SHALL be gone and
   `src/harness-ui/public-api.ts` SHALL export the class and the alias from
   `./memory/harness-memory-skills/harness-memory-skills.component`;
   `src/app/pages/harness/memory-skills/memory-skills.page.ts` and
   `memory-skills.page.spec.ts` SHALL import the class from that folder.
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property; the `.scss` SHALL hold only the host display rule.
3. The component SHALL keep its public contract: selector `ngx-decaf-harness-memory-skills`; the
   inputs `available` (default `true`), `skills` (`[]`), `links` (`[]`), `settings` (`null`),
   `history` (`[]`), `busy` (`false`) and `error` (`null`); the outputs `applyRequest`,
   `historyRequest`, `settingsSave`, `discoveryRefresh` and `undoRequest` with their payload
   types; the already-declared `OnPush` strategy (kept, never added by this port); the public
   signals and methods the template and consumers use; and the per-instance DOM ids built from
   `uid` (`headingId`, `fieldId`, `fieldHintId`) SHALL stay unique.
4. The module SHALL keep exporting `HarnessMemorySkillsComponent` and the alias
   `HarnessMemorySkills`; it SHALL keep importing `HarnessMemoryApplyRequest`,
   `HarnessMemoryConfirmation`, `HarnessMemoryDiscoveryLink`, `HarnessMemoryHistoryEntry`,
   `HarnessMemoryPreview`, `HarnessMemorySkillSettings`, `HarnessMemorySkillSettingsUpdate`,
   `HarnessMemorySkillView`, `buildMemoryMergePreview`, `buildMemoryRenamePreview`,
   `canApplyMemoryPreview`, `emptyMemoryConfirmation`, `isValidMemorySkillRoot`,
   `memoryPreviewBlockers` and `toMemoryApplyRequest` from `../harness-memory.types`; that types
   module and its 33-test spec SHALL stay unchanged, and the entry's helper exports SHALL keep
   their names and behavior.
5. The `theme.ts` module SHALL expose `IHarnessMemorySkillsTheme` and
   `harnessMemorySkillsTheme` (`as const satisfies`) with the slots root, header, heading, title,
   hint, actions, button, buttonPrimary, buttonDanger, error, panel, panelTitle, field, fieldset,
   label, input, inputInvalid, fieldHint, fieldError, toggle, dedupe, listInline, code, codeAfter,
   preview, previewHeader, blockers, facts, ledger, ledgerRow, ledgerName, badge, badgeState,
   table, tableCompact, skillName, muted, empty and visuallyHidden; `badgeState` SHALL be keyed by
   all four rendered states changed, unchanged, readOnly and optOut; the component SHALL expose
   `protected readonly theme: IHarnessMemorySkillsTheme = harnessMemorySkillsTheme`; the component
   spec SHALL assert every slot and every state key through the rendered DOM, reading each class
   string from the theme constant and never hardcoding it.
6. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values
   and zero relative `src/lib` imports; every colour SHALL be a Tailwind palette utility with its
   `dark:` counterpart in the same class string, and the five hex fallbacks (`#b91c1c` at current
   lines 642, 647, 671 and 758; `#15803d` at current line 737) SHALL be gone.
7. The template SHALL keep every current data-testid — the 36 constant ids (`memory-skills`,
   `memory-discovery-refresh`, `memory-root-open`, `memory-skills-error`, `memory-root-panel`,
   `memory-root-input`, `memory-evolution-toggle`, `memory-root-save`, `memory-root-cancel`,
   `memory-rename-panel`, `memory-rename-name`, `memory-rename-confirm-root`,
   `memory-rename-apply`, `memory-rename-cancel`, `memory-merge-panel`, `memory-merge-scope`,
   `memory-merge-eval`, `memory-merge-confirm-scope`, `memory-merge-confirm-eval`,
   `memory-merge-confirm-evolution`, `memory-merge-confirm-root`, `memory-merge-apply`,
   `memory-merge-cancel`, `memory-history-panel`, `memory-history-empty`, `memory-history-entry`,
   `memory-undo`, `memory-history-close`, `memory-skills-empty`, `memory-skills-table`,
   `memory-skill-row`, `memory-rewrite-preview`, `memory-preview-empty`, `memory-preview-row`,
   `memory-preview-blocked`, `memory-apply-blockers`) plus the four per-id families
   `memory-rename-<id>`, `memory-merge-<id>`, `memory-history-<id>` and
   `memory-merge-source-<id>`, and SHALL add `memory-field-error` on both inline field errors; the
   component spec SHALL query only testids and roles, replacing its `.hms__field-error` query
   (current spec line 225).
8. The component SHALL preserve every behavior: the `available` gate (no surface when false), the
   skill table with the evolution opt-out badge, the empty state, discovery refresh, the rename
   preview with before/after link rewrites and the blocker-gated Apply, the merge panel with
   source selection and the scope/eval/evolution/root confirmations, the history ledger with undo
   for reversible rows, the custom-root validation and save, the global evolution toggle, time
   formatting, and the panel open/close reset; the existing 15 component tests SHALL pass with
   testid/role assertions only.
9. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to the generated per-instance id so `headingId`/`fieldId`/`fieldHintId` keep
   working, a `locale` model, a `refreshing` model, an `enableDarkMode` input defaulting to
   `true`, and an `elementClass` computed joining the root slot with caller classes; the component
   SHALL carry `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
   `NgxMediaService.isDarkModeSignal()` inside `untracked`.
10. The component README SHALL document what it is, the consumer API (selector, inputs, outputs,
    alias), the preview and confirmation rules, the custom-root and evolution settings, the i18n
    keys with their translation params, the data-testid contract, the gotchas and the scoped spec
    command.

### S2: HarnessRecoverableGroupComponent (P1)

The sidebar recoverable group reaches the same contract without changing its behavior.

**Acceptance Criteria**

11. The system SHALL place `HarnessRecoverableGroupComponent` in
    `src/harness-ui/recovery/harness-recoverable-group/` with
    `harness-recoverable-group.component.ts`, `harness-recoverable-group.component.html`,
    `harness-recoverable-group.component.scss`, `theme.ts`,
    `harness-recoverable-group.component.spec.ts` and `README.md`; the flat
    `src/harness-ui/recovery/harness-recoverable-group.component.{ts,spec.ts}` SHALL be gone and
    `src/harness-ui/public-api.ts` SHALL export the class from
    `./recovery/harness-recoverable-group/harness-recoverable-group.component`.
12. The component SHALL render through `templateUrl` and `styleUrl` with no inline `template:` or
    `styles:` property and SHALL keep its public contract: selector
    `ngx-decaf-harness-recoverable-group`, the `items` input defaulting to `[]`, the `openSession`
    output emitting the chosen session id, and the already-declared `OnPush` strategy (kept, never
    added by this port); IF `items` is empty THEN it SHALL render nothing; the title SHALL fall
    back to the session id for a blank or missing title, and each row SHALL stay a native
    `<button type="button">` with the full title as its `title` attribute and its focus-visible
    ring.
13. The `theme.ts` module SHALL expose `IHarnessRecoverableGroupTheme` and
    `harnessRecoverableGroupTheme` (`as const satisfies`) with the slots root, label, list, item,
    itemTitle and badge; the component SHALL expose
    `protected readonly theme: IHarnessRecoverableGroupTheme = harnessRecoverableGroupTheme`; the
    component spec SHALL assert every slot through the rendered DOM; every colour SHALL be a
    Tailwind palette utility with its `dark:` counterpart in the same class string, the two hex
    fallbacks (`#d4a72c` at current line 130 and `#9a6700` at current line 133) SHALL be gone, and
    the component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values
    and zero relative `src/lib` imports.
14. The template SHALL keep `recoverable-group` and the per-row `recoverable-<sessionId>` testids
    and SHALL add the stable hooks `recoverable-label`, `recoverable-title` and
    `recoverable-badge`; the component spec SHALL replace its class queries (`.rcg-label`,
    `button.rcg-item`, `.rcg-item__title`, `.rcg-badge` at current spec lines 55-73) with
    testid/role assertions and keep its 4 tests.
15. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input with a
    generated default, a `locale` model, a `refreshing` model, an `enableDarkMode` input
    defaulting to `true`, and an `elementClass` computed joining the root slot with caller
    classes; the component SHALL carry `@Dynamic()` and SHALL toggle
    `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
    `untracked`; the component README SHALL document what it is, the consumer API, the
    empty/title/badge rules, the i18n keys with their literal fallbacks, the data-testid contract,
    the gotchas and the scoped spec command.

### S3: Stories, entry README, evidence, shared roadmap and gates (P1)

Both components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the series guide kept current.

**Acceptance Criteria**

16. The system SHALL keep every current story export in
    `src/stories/harness-ui/harness-memory-skills.stories.ts` and
    `src/stories/harness-ui/harness-recoverable-group.stories.ts` — memory skills: Default,
    Unavailable, Empty, Busy, Error, Rename apply, Rename validation, Merge apply, Settings,
    History and undo, Refresh; recoverable group: Default, Empty, Untitled, Long content — and
    each story set SHALL close with a `Dark mode` story that enters dark and carries the in-canvas
    theme toggle; both module JSDoc blocks SHALL keep enumerating the story characteristics, and
    both story specs SHALL pass unchanged unless a gate proves an update is required.
17. The entry `src/harness-ui/README.md` SHALL name the memory skills surface and the recoverable
    group among the components converted to the `theme.ts` contract while keeping the
    remaining-inline parity statement true; the edit SHALL be additive and SHALL NOT reword
    another slice's statement.
18. The evidence index SHALL record the scoped lib unit run, the scoped app unit run, lint, the
    spec typecheck and the lib typecheck commands with their exit status at the reviewed HEAD,
    plus both contract-gate modes and the parent roadmap gate.
19. The shared roadmap rows 5 and 6 SHALL read
    `in spec entry-component-contract-port-harness-memory-recovery` in `roadmap.md` and
    `evidence/inventory.tsv`; row 7 SHALL stay outside this spec; and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery/check-harness-memory-recovery-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
20. The scoped unit runs SHALL pass: the lib run covers the memory skills component spec (15
    tests), the memory skills story spec (3 tests), the recoverable group component spec (4
    tests) and the recoverable group story spec (3 tests); the app run covers
    `memory-skills.page.spec.ts` (5 tests).
21. The lint gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `HarnessRecoveryCardComponent` (roadmap row 7) | The next pending row; it keeps its own contract slice under `src/harness-ui/recovery/` |
| Other harness-ui or entry components | Each takes its own spec from the roadmap rows |
| Moving or changing `harness-memory.types.ts` / `harness-recovery.types.ts` | They are shared logic/types modules proving the preserved behavior; the components keep importing them by a relative path |
| Changing preview, validation, payload or rendering behavior | These are proven contracts; the slices only move the styling source and the markup location |
| Replacing the native `input`/`select`/`textarea`/`table`/`button` controls with library primitives | The native controls and table carry the proven interaction, labels, `aria-*` contract, table semantics and story play functions; a primitive swap would change behavior without a contract need |
| Replacing `DcfTranslatePipe` / `AgentTranslateFallbackPipe` or the `harness.memory.*` / `resume.recoverable.*` keys | The keys and literal fallbacks are the proven i18n contract |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib and app unit runs, lint and the two typechecks settle this slice; the reviewer may run a wider gate |
| Adding seed data or fixtures | The components persist nothing |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two components in this spec | Rows 5 (`HarnessMemorySkillsComponent`, 1144 lines) and 6 (`HarnessRecoverableGroupComponent`, 155 lines), sequential in three slices | The task names rows 5 and 6; they are the next pending rows; their product files are disjoint, and the only shared files (`public-api.ts`, the entry README) are edited in sequence. The recoverable group is too small to justify a spec of its own | n |
| Folder moves | `src/harness-ui/memory/harness-memory-skills/` and `src/harness-ui/recovery/harness-recoverable-group/` | The component skill places `theme.ts` per component and the delivered harness-ui slices already moved their flat files into folders; each move costs one export line and one import line (plus the demo page and its spec for memory skills) | n |
| Theme slot names | The 39 names of criterion 5 plus the four `badgeState` keys, and the six names of criterion 13 | Derived from the current `.hms__*` and `.rcg*` selectors; the implementer may add a slot but never rename or drop one | n |
| Structure preservation | Keep the DOM structure, every data-testid and every behavior; only the class source and the markup location move | The contract is alignment, not a redesign; no design source binds this change | n |
| Additive test hooks | `memory-field-error`; `recoverable-label`, `recoverable-title`, `recoverable-badge` | The specs query styling classes today (`.hms__field-error`; `.rcg-label`, `.rcg-item__title`, `.rcg-badge`, `button.rcg-item`); class selectors break with the theme conversion, testids do not | n |
| `uid` input | A public `uid` input defaulting to the existing generated per-instance id in both components | One value must feed both the DOM ids and the `IDecafComponent` member; the input default preserves the generated ids and adds an opt-in override | n |
| Native controls | Keep the native `input`, `select`, `textarea`, `table`, `button` and `label` elements | The proven accessibility contract (labels, `aria-invalid`, `aria-describedby`, table caption, native button title) and the story play functions depend on them | n |
| Palette mapping | Tailwind palette utilities with `dark:` counterparts; danger uses `error-*`, success uses `success-*`, warning uses `warning-*`, surfaces use `gray-*`/`white`, brand uses `primary-*`; no new colour | `decaf-angular-styling` requires palette-only Tailwind class strings; the converted harness-ui siblings are the fresh analog | n |
| `saaskit/angular` counterpart | None; the reference checkout was searched on 2026-12-16 for both class names, tags and feature strings (0 matches) | The owner asked to check before porting; the roadmap records `saaskit: none` for both rows | y |

**Parallel safety.** The slice runs alone in its own checkout/worktree. S1 and S2 are sequential
because both edit `src/harness-ui/public-api.ts` (one export line each) and, for S1, the demo page
and its spec; their product folders are disjoint (`memory/harness-memory-skills/` versus
`recovery/harness-recoverable-group/`). The one shared prose file, `src/harness-ui/README.md`, is
edited once in S3, additively: name both screens among the converted ones, never reword another
slice's statement. Row 4's in-flight provider-manager slice owns `providers/`; row 7's future
slice owns `harness-recovery-card.component.ts` and shares only the row/file name prefix with S2.

**Open questions:** none — the two-row scope, the folder moves, the additive test hooks and the
`uid` input are flagged above for the owner's review and do not block.

## Differences from the source

None - no visual design source binds this change; the current component state is evidence, and the
contract in `decaf-angular-component` defines the target.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "com stories, 3 lanes".
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - from row 4 onward no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 5-6, `evidence/inventory.tsv`); the delivered contract rules and slice templates under `workdocs/ai/specs/.history/entry-component-contract-port/` and `workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/`.
- Previous slice (same shape, one very large component): `workdocs/ai/specs/features/entry-component-contract-port-harness-provider-manager/` (`plan.md`, `checks.md`, `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, `check-harness-provider-manager-contract.mjs`).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract and secondary-entry rules), `decaf-angular-storybook`, `decaf-angular-testing` (theme slot proof via `expectSlotRendered`), `decaf-angular-styling` (palette and dark rules).
- Current state: `src/harness-ui/memory/harness-memory-skills.component.ts` (inline template at line 48, styles at line 560, class at line 834, inputs at 843-855, outputs at 858-866, private uid at 835, alias at 1143, hex at 642/647/671/737/758); `src/harness-ui/memory/harness-memory-skills.component.spec.ts` (15 tests, class query at line 225); `src/harness-ui/recovery/harness-recoverable-group.component.ts` (inline template at line 36, styles at line 63, class at line 141, hex at 130/133); `src/harness-ui/recovery/harness-recoverable-group.component.spec.ts` (4 tests, class queries at lines 55-73); `src/harness-ui/public-api.ts:133` and `:231`; `src/app/pages/harness/memory-skills/memory-skills.page.ts:12` and `:162`, `memory-skills.page.spec.ts:15` and its 5 tests; `src/harness-ui/README.md:10-16`.
- Contract analog: `src/agent/components/chat-greeting/chat-greeting.component.ts:41` (`@Dynamic()`), `:46`/`:47` (`templateUrl`/`styleUrl`), `:50` (`implements IDecafComponent`), `:52`/`:53` (injects), `:72` (`className`), `:74` (`uid`), `:76` (`locale`), `:78` (`refreshing`), `:80` (`enableDarkMode`), `:89` (`elementClass`), `:94-100` (dark toggle inside `untracked`).
- Fresh same-entry analogs: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49-97`, `theme.ts:35` (interface) and `:57` (const); `src/harness-ui/chat/harness-rewind-confirm/harness-rewind-confirm.component.ts:51-132`, `theme.ts:29` and `:52`; `src/harness-ui/workspaces/harness-file-preview/harness-file-preview.component.ts:346-388`.
- Story analogs: `src/stories/button.stories.ts:1` (module JSDoc characteristics) and the shared `src/stories/utils/dark-mode.ts` / `src/stories/utils/story-meta.ts`; the two target stories already carry the closing `Dark mode` export (`harness-memory-skills.stories.ts:166`, `harness-recoverable-group.stories.ts:73`).
- The `saaskit/angular` reference checkout at `/home/demerson/development/saaskit/angular` holds no counterpart (searched 2026-12-16 for `HarnessMemorySkills`, `harness-memory-skills`, `HarnessRecoverableGroup` and `harness-recoverable-group`; 0 matches).
