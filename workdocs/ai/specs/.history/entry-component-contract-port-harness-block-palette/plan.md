# Entry component contract port — harness-ui slice: block palette

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap row 80 of the shared `entry-component-contract-port` inventory, the
`HarnessBlockPalette` (`ngx-decaf-harness-block-palette`, added 2026-12-09 in `f5e824eb`), the row
the workflow-canvas spec deferred by the big-component rule:

- 142 lines at `src/harness-ui/workflow/harness-block-palette.component.ts`; selector at line 17,
  `OnPush` already declared at 19, imports `[DcfTranslatePipe]` at 20, inline template at 21-55
  (35 lines), inline styles at 56-134 (79 lines, 13 rules plus the `:host` block), the
  `eslint-disable` comment at 136 and the class at 137-142 with two public members: the
  `palette` readonly property (`BLOCK_PALETTE`, nine entries) at 139 and the `add` output of
  `BlockKind` at 141.
- No inputs and one output; no `theme.ts`, no component `README.md`, no `@Dynamic()`, no
  `IDecafComponent`, no data-testids and no external template or stylesheet.
- The styles read `--dcf-alias-*` custom properties with fallbacks at 75 (`--dcf-alias-text-secondary,
  #6b7280`), 94 (`--dcf-alias-border-default, color-mix(...)`), 96 (`Canvas`), 97 (`CanvasText`),
  100 (`--dcf-alias-brand-primary, #2563eb`), 103 (`--dcf-alias-border-focus, Highlight`), 107
  (`#2563eb`), 110 (`--dcf-alias-state-success, #16a34a`), 121 (`#2563eb`), 125 and 131
  (`#6b7280`); off-palette hex `#6b7280`, `#2563eb`, `#16a34a`.
- It renders the nine `BLOCK_PALETTE` entries grouped by block class through the
  `harness.workflow.palette.*` and `harness.workflow.class.*` translation keys (24 keys, all
  already in `src/lib/i18n/data/{en,pt}.json`), with a translated section `aria-label`, a
  `role="list"` list, an `aria-hidden` `+` affordance and a translated per-item `aria-label`.
- Its spec (`harness-block-palette.component.spec.ts`, 61 lines, 3 tests) selects
  `.harness-palette`, `.harness-palette__item`, `.harness-palette__list` and
  `.harness-palette__title`; the workflow canvas hosts the palette by tag
  (`harness-workflow-canvas.component.ts:159`) and its story play
  (`harness-workflow-canvas.stories.ts:58`) and app page spec
  (`workflow-canvas.page.spec.ts:89`) select `.harness-palette__item[data-block-kind="llm"]`.
  Its story (`src/stories/harness-ui/harness-block-palette.stories.ts`, 47 lines) already carries
  `Default` and the closing `Dark mode` with the in-canvas toggle, and its 2-test story spec
  passes today.
- The hooks also collide by name with the command palette (`HarnessCommandPaletteComponent`, row
  89), which uses `.harness-palette__*` for a different component; renaming this component's
  hooks to `dcf-harness-block-palette__*` ends the collision, and the command palette keeps its
  own classes untouched.

It cannot be themed through the shared class-slot contract, registered through the decaf dynamic
registry, or follow the media service's dark palette like every other contract-compliant
component.

When this ships, the block palette lives in its own folder with the six contract artifacts, its
look comes from component `theme.ts` slots with palette-only Tailwind classes in light and dark,
it registers and reacts to the dark palette like the rest of the library, its own spec, the canvas
story and the canvas app page spec select stable `block-palette*` testids, and its README
documents the API, the behavior rules and the gotchas.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in
every harness-ui slice delivered or in flight before this one (`workspaces/harness-file-preview/`,
`chat/harness-rewind-confirm/`, `chat/session-activities/`,
`providers/harness-provider-manager/`, `memory/harness-memory-skills/` +
`recovery/harness-recoverable-group/`, `recovery/harness-recovery-card/` +
`gen-ui/components/genui-visual/`, `chat/harness-decisions/` + `chat/harness-plan-table/`,
`projects/harness-scoped-credentials/` + `projects/harness-scoped-integrations/`,
`projects/harness-workspace-picker/`, and the planned `studio/harness-agent-editor/` +
`studio/harness-agent-library/`, `workflow/harness-block-inspector/` and
`workflow/harness-workflow-canvas/`): external template and styles, `theme.ts` class slots,
`IDecafComponent`, `@Dynamic()`, README and the canonical story with the closing `Dark mode`
story. No new abstraction is introduced. The rules that change an outcome stay in the component
class: the rendered `BLOCK_PALETTE` order and the `add` emission of the chosen kind.

1. `HarnessBlockPalette` (exists) renders through `harness-block-palette.component.html` (new),
   which binds the class slots of `harness-block-palette/theme.ts` (new) and the
   `elementClass()` root string.
2. `harness-block-palette.component.scss` (new) holds only the current `:host` layout block
   (display and min-width).
3. `src/harness-ui/public-api.ts` (exists) re-exports the class from the new folder path;
   `HarnessWorkflowCanvas` (exists, flat before its own slice or moved after it) imports the
   moved palette from its folder path.
4. out: the same selector, the same `add` output of `BlockKind`, the same `palette` property, the
   same DOM order, roles, aria attributes, `data-block-kind`/`data-block-class` attributes and
   the same 24 `harness.workflow.*` translation keys; the additive `block-palette` and
   `block-palette-item-<kind>` testids are the new hook surface.

```mermaid
flowchart LR
    A["HarnessBlockPalette (exists)"] --> B["harness-block-palette.component.html (new)"]
    B --> C["harness-block-palette/theme.ts (new)"]
    A --> D["harness-block-palette.component.scss (new)"]
    A --> E["BLOCK_PALETTE (exists)"]
    F["src/harness-ui/public-api.ts (exists)"] --> A
    G["HarnessWorkflowCanvas (exists)"] --> A
    H["harness-block-palette.component.spec.ts (exists)"] --> C
    I["src/stories/harness-ui/harness-block-palette.stories.ts (exists)"] --> A
    J["src/stories/harness-ui/harness-workflow-canvas.stories.ts (exists)"] --> A
    K["workflow-canvas.page.spec.ts (exists)"] --> A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - the selector, the `palette` property, the `add` output, the nine rendered entries, the DOM order, the roles, the aria attributes and the `data-block-*` attributes keep their names, types and behavior; only the file locations, the styling source and the hook surface change |
| stored data | nothing to migrate - the palette persists nothing and issues no request; it renders the `BLOCK_PALETTE` constant |
| readers | `src/harness-ui/public-api.ts` re-exports the same class from the folder path; the canvas imports the removed flat path from the folder instead; the canvas story play and the canvas app page spec select the new item testid; `workflow/i18n.spec.ts` keeps mounting the canvas through the entry barrel |

Data: none - the palette renders the `BLOCK_PALETTE` constant from
`src/harness-ui/api/types.ts` and persists or fetches nothing.

## Surface

None - nothing is consumed outside: no route, service, fetch or persisted shape is added; the
selector `ngx-decaf-harness-block-palette`, the absence of inputs beyond the shared
`IDecafComponent` members, the `add` output of `BlockKind`, the exported class and the 24
`harness.workflow.*` translation keys keep their names and types. The only public-contract detail
that moves is the module path of the class, which the entry re-exports unchanged and every
in-repo importer updates in the same slice; the additive testids are the new hook surface.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts`
pattern, `@Dynamic()`, `IDecafComponent`, the secondary entry and the stable-testid convention
already exist in the repository.

## Slices

Two slices, each independently verifiable and committed separately.

1. **S1 - palette contract.** Move the flat component and its spec into
   `src/harness-ui/workflow/harness-block-palette/`; create the external template, the host
   `.scss` and `theme.ts`; bind every class through the theme and the root through
   `elementClass()`; delete every `--dcf-alias-*` fallback, `color-mix` literal, Canvas/Highlight
   keyword and off-palette hex; add the stable testids and keep every role, aria attribute,
   `data-block-*` attribute and translation key; add `@Dynamic()`, `IDecafComponent` and the
   dark-palette effect; update the spec (folder path, theme-contract and dark-mode tests, testid
   selectors) and every consumer of the palette (export line, the canvas import line in whichever
   state the tree carries, the canvas story play, the canvas app page spec), and keep the canvas
   slice's gate green and its implementer prompt truthful by updating their palette-related lines.
   Verification: the scoped lib run, the app run and the contract gate.
2. **S2 - README, story, entry README, evidence, roadmap and gates.** Write the component README,
   confirm the story set (`Default` plus the closing `Dark mode` with the in-canvas toggle) and
   its module JSDoc characteristics, update the entry README additively, fill the evidence index
   with the real gate output, keep the shared roadmap row current, and run every gate.
   Verification: all `checks.md` proofs green at the reviewed HEAD.

**Sequence at the shared files.** `src/harness-ui/public-api.ts` (the palette export line) and
`src/harness-ui/README.md` (one additive statement) are shared with the sibling slices: rows 76-77
(agent studio) are being implemented in this checkout right now and the canvas slice (row 81) has
its spec written. Every edit here is additive on this spec's own lines - replace only the palette
export line, add only the palette name - and never reword, reorder or revert another slice's line.
If a sibling's change is present, it stays.

Two cross-spec edges are explicit. First, the canvas slice deferred this row and its plan records
that "a later slice moves the palette and updates that import line"; this spec is that slice, so it
updates, in whichever state the tree carries it, the canvas palette import
(`./harness-block-palette.component` or `../harness-block-palette.component` becomes the folder
path), the canvas story play and the canvas app page spec palette selector (`.harness-palette__item`
becomes the `block-palette-item-llm` testid), and the palette-state expectations of the canvas gate
(`check-harness-workflow-canvas-contract.mjs`: row 80 stops being `pending`, the flat palette file
becomes the folder, and the canvas palette-import expectation follows the tree state) so both gates
stay green at the reviewed HEAD; the same change corrects the palette lines of the canvas slice's
`IMPLEMENTER-PROMPT.md`, which still instructs the flat import, so the canvas deliverable cannot
reintroduce the removed path. Second, `HarnessCommandPaletteComponent` (row 89) keeps its own
`.harness-palette__*` classes and is untouched; only this component's hooks change.

## Criteria

### S1: HarnessBlockPalette (P1)

The block palette reaches the contract layout, styling source and registration contract without
changing its behavior, and its consumers select stable hooks.

**Acceptance Criteria**

1. The system SHALL place `HarnessBlockPalette` in
   `src/harness-ui/workflow/harness-block-palette/` with
   `harness-block-palette.component.ts`, `harness-block-palette.component.html`,
   `harness-block-palette.component.scss`, `theme.ts`, `harness-block-palette.component.spec.ts`
   and `README.md`; the flat
   `src/harness-ui/workflow/harness-block-palette.component.{ts,spec.ts}` SHALL be gone and
   `src/harness-ui/public-api.ts` SHALL export `HarnessBlockPalette` from
   `./workflow/harness-block-palette/harness-block-palette.component`.
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property and no `host` metadata; the `.scss` SHALL hold only the
   current `:host` block (`display: block` and `min-width: 12rem`) and no component class rule,
   media query or keyframes block.
3. The component SHALL keep its public contract: selector `ngx-decaf-harness-block-palette`; one
   `add` output of `BlockKind` emitted with the chosen entry's kind; the `palette` readonly
   property carrying the nine `BLOCK_PALETTE` entries in their declared order; no inputs other
   than the `IDecafComponent` members; the kept `OnPush` strategy (already declared, never added
   or removed by this port); the class and member JSDoc SHALL stay current, and the three
   existing behavior tests SHALL stay and drive the palette through the rendered DOM.
4. The `theme.ts` module SHALL expose `IHarnessBlockPaletteTheme` and
   `harnessBlockPaletteTheme` (`as const satisfies`) with the eight scalar slots `root`, `title`,
   `hint`, `list`, `label`, `plus`, `description` and `blockClass`, plus the `itemClass` record
   keyed by `BlockClass` with its three entries `control`, `llm` and `deterministic`; every
   record entry SHALL repeat the base item classes it composes; the component SHALL expose
   `protected readonly theme: IHarnessBlockPaletteTheme = harnessBlockPaletteTheme`; the
   component spec SHALL walk every scalar slot and every record entry through the rendered DOM,
   reading each class string from the theme constant and never hardcoding it.
5. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values
   (`#6b7280`, `#2563eb` and `#16a34a` included), zero `color-mix` literals, zero Canvas,
   CanvasText or Highlight keywords, zero `--dcf-alias-*` fallbacks and zero relative `src/lib`
   imports; every colour SHALL be a Tailwind palette utility with its `dark:` counterpart in the
   same class string, muted text SHALL be `text-gray-500 dark:text-gray-400`, surfaces
   `bg-white dark:bg-white/[0.03]`, borders `border-gray-200 dark:border-gray-700`, the llm item
   SHALL carry a `border-l-primary-500 dark:border-l-primary-400` left border and the
   deterministic item a `border-l-success-500 dark:border-l-success-400` left border.
6. The template SHALL keep the translated section `aria-label`, the `role="list"` list, the
   `aria-hidden` `+` affordance, the translated per-item `aria-label`, the `data-block-kind` and
   `data-block-class` attributes and all 24 `harness.workflow.*` translation keys, and SHALL add
   the stable hooks `data-testid="block-palette"` on the root section and the dynamic
   `block-palette-item-<kind>` testid on every item button.
7. The component SHALL preserve every behavior: the nine entries render in `BLOCK_PALETTE` order
   with their translated label, description and block-class tag; clicking any item emits its
   kind through `add` (the three-click sequence `llm`, `human`, `branch` emits exactly that
   list); hover, focus-visible and the two block-class left-border states remain expressible
   through the theme slots; and the palette spec's three behavior tests pass.
8. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-harness-block-palette-<generated value>`, a `locale` model, a `refreshing`
   model, an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining
   the root slot with caller classes; the component SHALL carry `@Dynamic()` and SHALL toggle
   `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
   `untracked`.
9. The system SHALL update every in-repo consumer of the palette to the moved component:
   `src/harness-ui/public-api.ts` SHALL export it from the folder path;
   `HarnessWorkflowCanvas` SHALL import it from the folder path in whichever state the tree
   carries it (`./harness-block-palette/harness-block-palette.component` while the canvas is
   flat, `../harness-block-palette/harness-block-palette.component` after its own move);
   `src/stories/harness-ui/harness-workflow-canvas.stories.ts` and
   `src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts` SHALL select the
   `block-palette-item-llm` testid instead of `.harness-palette__item`; the palette mentions of
   the canvas slice's `IMPLEMENTER-PROMPT.md` SHALL name the moved component's folder path so the
   canvas deliverable cannot reintroduce the flat import; no file SHALL import the flat palette
   path or select `.harness-palette__*` for this component; the command palette's own files SHALL
   stay untouched.
10. The moved palette spec SHALL import its helpers from `../../testing/harness-ui-testing`, its
    theme from `./theme` and its media stub from `NgxMediaService`, SHALL select the new testids,
    attributes and theme constant instead of the old `.harness-palette__*` classes, and SHALL add
    the theme-contract, `IDecafComponent`-surface and dark-mode tests to the three behavior
    tests.
11. The palette-related expectations of the canvas slice's gate SHALL stay true in the tree state
    the implementation finds: `check-harness-workflow-canvas-contract.mjs` SHALL accept row 80 as
    assigned to this spec (it stays outside the canvas spec), SHALL expect the palette folder
    instead of the flat palette file, and SHALL expect the canvas palette import from the folder
    path; at the reviewed HEAD the canvas gate SHALL exit 0 in default mode (and in `--contract`
    mode when the canvas folder exists).

### S2: README, story, entry README, evidence, roadmap and gates (P1)

The palette is proven by the contract gate, the deterministic specs and the recorded gate
commands, with the shared prose files and the series guide kept current.

12. The component README SHALL document what it is, the consumer API (selector, the `add` output,
    the `palette` property and the shared `IDecafComponent` members), the `BLOCK_PALETTE` data and
    its nine entries, the `harness.workflow.palette.*` / `harness.workflow.class.*` i18n keys, the
    data-testid contract (`block-palette`, `block-palette-item-<kind>`) and the
    `data-block-kind`/`data-block-class` attributes, the gotchas (the former
    `.harness-palette__*` collision with the command palette, the sticky host note, no
    off-palette hex) and the scoped spec command.
13. The palette story SHALL keep its `Default` and closing `Dark mode` exports with the in-canvas
    toggle, its module JSDoc SHALL keep enumerating the story characteristics, its `add` arg
    SHALL stay wired with `fn()`, and its 2-test story spec SHALL pass unchanged; no new story is
    required because the component has no inputs or variant unions and `Default` renders every
    entry.
14. The entry `src/harness-ui/README.md` SHALL name `HarnessBlockPalette` among the components
    converted to the `theme.ts` contract while keeping the remaining-inline parity statement
    true; the edit SHALL be additive on this slice's lines and SHALL NOT reword or revert another
    slice's statement.
15. The evidence index SHALL record the scoped lib unit run, the app unit run, lint, the spec
    typecheck, the lib typecheck, both contract-gate modes and the parent roadmap gate with their
    exit status at the reviewed HEAD.
16. The shared roadmap row 80 SHALL read
    `in spec entry-component-contract-port-harness-block-palette` in `roadmap.md` and
    `evidence/inventory.tsv`, row 81 SHALL stay assigned to the canvas spec, row 82 SHALL stay
    outside this spec, and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-harness-block-palette/check-harness-block-palette-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
17. The scoped lib unit run SHALL pass the moved palette component spec (the three behavior tests
    plus the theme-contract, `IDecafComponent`-surface and dark-mode tests), the palette story
    spec (2 tests) and `src/harness-ui/workflow/i18n.spec.ts` (4 tests), and the app unit run
    SHALL pass with the re-pointed `workflow-canvas.page.spec.ts`.
18. The lint gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `HarnessBoardPage` (row 82) and every other harness-ui or gen-ui row | Row 82 is 1726 lines, above the program's largest delivered component (1144 lines), so it takes its own spec; the other rows follow from the roadmap |
| The graph editor rows (`src/diagrams/components/graph/**`, rows 101/130-131/134/138-159/162-173) | Program scope excludes the graph editor (owner decision 2026-12-16, "nao pow, nao inclui graph!"); it keeps its own rules |
| Changing `BLOCK_PALETTE`, `BlockKind`, `BlockClass` or any API type | The palette renders the existing constant; the contract is alignment, not a redesign |
| Renaming the `add` output or the `palette` property | They are the proven public contract; the port preserves names, types and behavior |
| Replacing the native `<button>` items with a library primitive | The native button carries the proven interaction, focus and accessibility contract and the story surface; every converted harness-ui sibling kept its native controls |
| The command palette (`HarnessCommandPaletteComponent`, row 89) and its `.harness-palette__*` classes | A different component with its own row; only this component's hooks are renamed |
| Adding `ChangeDetectionStrategy.OnPush` | The component already declares it; POLICY 2026-12-16 makes it optional on existing components and this port keeps it |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, the app run, lint and the two typechecks settle this slice; the reviewer may run a wider gate |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots; evidence is the gates and the deterministic specs |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| One component in this spec | Only row 80 (`HarnessBlockPalette`, 142 lines) | The next pending in-scope row after the canvas is row 82 (`HarnessBoardPage`, 1726 lines); the program rules give a very large component a spec of its own, and the task allows the palette alone when the next row is very large | n |
| Folder move | `src/harness-ui/workflow/harness-block-palette/` | The component skill scopes `theme.ts` to one component; every delivered harness-ui slice moved its flat files into folders (`chat/session-activities/`, `providers/harness-provider-manager/`, `projects/harness-workspace-picker/`), and the sibling workflow rows move the neighbouring files the same way | n |
| Theme shape | Eight scalar slots plus the `itemClass` record over `BlockClass` (3 entries) | Derived rule by rule from the current stylesheet (13 rules including the two `data-block-class` variants); the record repeats the base item classes so one class binding renders every item and the compiler enforces all three block classes | n |
| Additive testids | `block-palette` root and `block-palette-item-<kind>` per item, plus the kept `data-block-kind`/`data-block-class` attributes | The palette spec, the canvas story play and the canvas app page spec select `.harness-palette__*` today; stable testids keep every gesture proven without tying it to a style string. Precedent: the testid families of the picker and session-activities slices | n |
| Structure preservation | Keep the DOM structure, the nine entries, the roles, the aria wiring, the `data-block-*` attributes and every behavior; only the class source, the markup location and the hook surface change | The contract is alignment, not a redesign; no design source binds this change | n |
| Native button kept | The palette keeps its native `<button type="button">` items; no library primitive replaces them | The native control carries the proven click, focus-visible and accessibility contract, and the canvas hosts the palette by tag | n |
| `uid` input | A public `uid` input defaulting to `dcf-harness-block-palette-<generated value>` | The `IDecafComponent` member; there is no existing id to collapse, so a generated default adds an opt-in override without changing behavior | n |
| Canvas sequencing | Update the canvas palette import, the canvas story play and app page spec palette selectors, and the canvas gate's palette-state expectations in whichever state the tree carries | The canvas plan records that "a later slice moves the palette and updates that import line"; that slice is this one. Both landing orders work because the palette slice owns the canvas-side palette lines and the canvas gate's palette expectations | n |
| App run scope | `npm run test:app` proves the re-pointed `workflow-canvas.page.spec.ts` | The canvas page spec is the app surface that clicks a palette item; the owner rule names `npm run test:app` as the app command, and the suite is green at the planning tree | n |
| `@decaf-ts/for-angular` counterpart | None with source; the reference checkout names the class only in its README/how-to catalog tables with the same tag | The owner asked to check before porting; the checkout was searched on 2026-12-16 and holds no source file for this component, so there is no partially migrated implementation to compare | y |

**Parallel safety.** The slice runs in this checkout, where rows 76-77 (agent studio) are being
implemented and the canvas slice (row 81) has its spec written; every slice touches
`src/harness-ui/public-api.ts` and `src/harness-ui/README.md`, which this spec edits once each,
additively on its own lines. The product folder `workflow/harness-block-palette/` is disjoint from
every sibling folder; `studio/`, `chat/`, `memory/`, `recovery/`, `providers/`, `projects/`,
`board/`, `command-palette/` and `src/gen-ui` stay untouched. The canvas-owned lines this spec
updates are limited to the palette import and the palette selectors, which that slice's plan
already assigned to the later palette move.

**Open questions:** none blocking - the one-row scope, the folder move, the theme/testid contract,
the native button and the canvas sequencing are flagged above for the owner's review and do not
stop the deliverable.

## Differences from the source

None - no visual design source binds this change; the current component state is evidence, and the
contract in `decaf-angular-component` defines the target.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` row 80, `evidence/inventory.tsv` row 80, `check-roadmap.mjs`); the delivered slice templates under `workdocs/ai/specs/.history/entry-component-contract-port/` and `workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/`.
- Previous slices (same shape): `workdocs/ai/specs/features/entry-component-contract-port-workspace-picker/`, `entry-component-contract-port-harness-workflow-canvas/`, `entry-component-contract-port-harness-test-bench-inspector/` and `entry-component-contract-port-harness-agent-studio/` (`plan.md`, `checks.md`, `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, their contract gates).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract, secondary-entry rules, native-control reuse, README), `decaf-angular-styling` (palette, dark, `dcf-` hooks, reduced motion), `decaf-angular-storybook` (closing `Dark mode`, module JSDoc characteristics), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state: `src/harness-ui/workflow/harness-block-palette.component.ts` (142 lines; selector 17, `OnPush` 19, imports list 20, inline template 21-55, inline styles 56-134, class 137-142; `:host` 58-61; 13 style rules; off-palette hex `#6b7280`/`#2563eb`/`#16a34a`; `--dcf-alias-*` and Canvas/CanvasText/Highlight fallbacks at 75, 94, 96, 97, 100, 103, 107, 110, 121, 125, 131); spec `harness-block-palette.component.spec.ts` (61 lines, 3 tests; `.harness-palette__item` queries at 28 and 45; the `.harness-palette`, `ul.harness-palette__list` and `h2.harness-palette__title` queries at 54, 56 and 57); story `src/stories/harness-ui/harness-block-palette.stories.ts` (47 lines, `Default` at 28, `Dark mode` at 30-46 via `darkModeTemplate`, `add: fn()` at 20) and its 2-test story spec; `BLOCK_PALETTE` and the `BlockKind`/`BlockClass`/`BlockPaletteEntry` types in `src/harness-ui/api/types.ts` (BLOCK_KINDS at 874, `BLOCK_PALETTE` at 1304-1359).
- Consumers: `src/harness-ui/public-api.ts:332`; `src/harness-ui/workflow/harness-workflow-canvas.component.ts:38` (import) and `:73` (imports list) hosting `<ngx-decaf-harness-block-palette (add)="addBlock($event)" />` at `:159`; `src/stories/harness-ui/harness-workflow-canvas.stories.ts:58`; `src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts:89`; `src/harness-ui/workflow/i18n.spec.ts:5,59,91` (barrel-only, unchanged).
- Contract analog: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49-100` (`@Dynamic()`, `templateUrl`/`styleUrl`, `implements IDecafComponent`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`, dark effect inside `untracked`); `theme.ts:35`/`:57` (interface/const, `dcf-` hooks plus palette utilities with `dark:` pairs); `harness-session-activities.component.html:4` (`[class]="elementClass()"`); `harness-session-activities.component.scss` (host rule only); `README.md` (section shape); `src/harness-ui/projects/harness-workspace-picker/theme.ts` (a small theme with `sr-only` and the text-field focus pattern) and its spec `:31-37` (`expectSlotRendered`), `:39-52` (`mediaProvider`) and `:225-256` (contract surface and dark-mode tests); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`); `src/lib/services/media/media.service.ts:39` (`NgxMediaService`); `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`); `src/stories/utils/dark-mode.ts:1` (`darkModeTemplate`); the testing helpers `harnessTestProviders` (`:118`), `mountHarness` (`:151`), `harnessRoot` (`:168`), `normalizeText` (`:199`) and `expectNoAxeViolations` (`:256`) in `src/harness-ui/testing/harness-ui-testing.ts`.
- i18n catalogs: `src/lib/i18n/data/en.json` and `pt.json` already hold the 24 rendered keys - `harness.workflow.palette.title`, `.hint`, `.add`, the nine per-kind `label`/`description` pairs (trigger, llm, agent, human, command, branch, parallel, merge, notify) and `harness.workflow.class.{control,llm,deterministic}`; en and pt share the key set; no key is added by this slice.
- `@decaf-ts/for-angular` reference checkout: searched on 2026-12-16 for `HarnessBlockPalette`, `harness-block-palette` and `ngx-decaf-harness-block-palette`; matches only in its `README.md` and `workdocs/5-HowToUse.md` catalog tables (same tag), no component source, so there is no partially migrated counterpart.
