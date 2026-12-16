# Entry component contract port — harness-ui recovery card and gen-ui visual

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 7 and 8 of the shared `entry-component-contract-port` inventory, the
next two `pending` rows in newest-to-oldest order (rows 4-6 are already `in spec`):

- `HarnessRecoveryCardComponent` (`ngx-decaf-harness-recovery-card`, added 2026-12-13 in
  `34d57d6e`): 627 lines; inline template at line 80, inline styles at line 259, class at line
  457; three inputs and five outputs; 16 data-testid ids/families; 15 component tests and a 3-test
  story spec. Its styles hard-code the off-palette hex fallbacks `#d4a72c` at line 270, `#9a6700`
  at lines 271, 285, 325 and 381, and `#cf222e` at lines 331 and 376 inside `var(--dcf-alias-*, <hex>)`.
- `GenuiVisualComponent` (`ngx-decaf-genui-visual`, added 2026-12-13 in `cbde8821`): 263 lines;
  inline template at line 77, inline styles at line 101, class at line 132; two inputs, three
  public computed values and two public signals; one off-palette hex fallback, `#b42318` at line
  126; 23 component tests, a 4-test wiring spec inside `src/gen-ui`, a 3-test story spec, and its
  styles are not compiled into the gen-ui dark palette (`_genui-palette.scss`) the way every
  other gen-ui stylesheet is.

Neither component meets the repository component contract: no external template or stylesheet, no
`theme.ts`, no component `README.md`, no `@Dynamic()` and no `IDecafComponent`. They cannot be
themed through the shared class-slot contract, registered through the decaf dynamic registry, or
follow the media service's dark palette like every other contract-compliant component. The gen-ui
component additionally carries a published CSS hook set (`genui-visual*`) that the gen-ui wiring
spec and the story play functions query, and a security boundary (sandboxed `srcdoc` iframe,
source- and origin-checked `postMessage` bridge) that this port must not disturb.

When this ships, both components live in their own folders with the six contract artifacts, their
look comes from `theme.ts` slots plus the entry's palette (Tailwind palette utilities in harness-ui;
the token-based `--dsl-g-*`/`--decaf-*`/`--dcf-color-*` chain and the `_genui-palette.scss` dark
mixin in gen-ui), they register and react to the dark palette like the rest of the library, their
READMEs document the API, and their stories keep proving every state in light and dark.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in the
harness-ui slices delivered before this one (`workspaces/harness-file-preview/`,
`chat/harness-rewind-confirm/`, `chat/session-activities/`, `providers/harness-provider-manager/`):
external template and styles, `theme.ts` class slots, `IDecafComponent`, `@Dynamic()`, README and
the canonical story with the closing `Dark mode` story. No new abstraction is introduced. The
rules that change an outcome stay where they are: the view projection, selection limit, crash-loop
and policy math in `harness-recovery.types.ts` (unchanged) and the bridge validation, height clamp,
error slicing and rejection logic in `GenuiVisualComponent` and `visual-document.ts` (unchanged).

1. `HarnessRecoveryCardComponent` (exists) renders through `harness-recovery-card.component.html`
   (new), which binds the class slots of `theme.ts` (new).
2. `HarnessRecoveryCardComponent` (exists) keeps importing its view types and helpers from
   `harness-recovery.types.ts` (exists), which stays where it is and unchanged.
3. `GenuiVisualComponent` (exists) renders through `genui-visual.component.html` (new) and
   `genui-visual.component.scss` (new), which compiles the `_genui-palette.scss` (exists) dark
   mixin; it binds the class slots of `theme.ts` (new).
4. `src/harness-ui/public-api.ts` (exists) re-exports the recovery card from its new folder;
   `src/gen-ui/index.ts` (exists) re-exports the visual from its new folder, and
   `src/gen-ui/genui.module.ts` (exists) plus `src/gen-ui/components/genui-node/genui-node.component.ts`
   (exists) update one relative import each.
5. `NgxMediaService` (exists) drives `AngularEngineKeys.DARK_PALETTE_CLASS` on both hosts.
6. out: the two story sets and every host rendering the two tags keep the same behavior with the
   contract artifacts in place.

```mermaid
flowchart LR
    A["HarnessRecoveryCardComponent (exists)"] --> B["harness-recovery-card.component.html (new)"]
    B --> C["harness-recovery-card theme.ts (new)"]
    A --> D["harness-recovery.types.ts (exists)"]
    A --> E["NgxMediaService (exists)"]
    F["harness-ui public-api.ts (exists)"] --> A
    G["harness-recovery-card.component.scss (new)"] --> A
    H["GenuiVisualComponent (exists)"] --> I["genui-visual.component.html (new)"]
    I --> J["genui-visual theme.ts (new)"]
    H --> K["genui-visual.component.scss (new)"]
    K --> L["_genui-palette.scss (exists)"]
    H --> M["visual-document.ts (exists)"]
    H --> E
    N["gen-ui index.ts (exists)"] --> H
    O["genui.module.ts (exists)"] --> H
    P["genui-node.component.ts (exists)"] --> H
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none — both selectors, every input with its default, every output, the public signals/computeds and methods, the generated DOM ids and the gen-ui published CSS hooks stay identical; only the file locations, the styling source and the registration metadata change |
| stored data | nothing to migrate — both components are presentation-only: they render host-supplied data, keep local signals and emit intent |
| readers | `src/harness-ui/public-api.ts` and `src/gen-ui/index.ts` re-export the same classes from their folder paths; `genui.module.ts` and `genui-node.component.ts` update one relative import each; the component specs, the gen-ui wiring spec, the palette spec and the two story specs stay green |

Data: none - both components read their inputs, keep local UI state in memory and emit outputs;
nothing is persisted, fetched or seeded by this slice.

## Surface

None - nothing consumed outside: no route, service, fetch or persisted shape is added; both
selectors, every input/output, the public signals and methods and the `GenuiVisualComponent` CSS
hooks keep their names and types. The only public-contract detail that moves is the module path of
the two classes, which each entry re-exports unchanged.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts` pattern,
`@Dynamic()`, `IDecafComponent`, the gen-ui palette mixin and both secondary entries already exist
in the repository.

## Slices

Three slices, each independently verifiable and committed separately. S1 and S2 are
**parallel-safe**: their product files are disjoint, they edit different entry surfaces
(`src/harness-ui/public-api.ts` versus `src/gen-ui/index.ts` plus two gen-ui imports), their
stories live in different folders and their styling systems do not overlap. S3 runs after both.
The two in-flight specs (rows 4 and 5-6) share `src/harness-ui/public-api.ts` and
`src/harness-ui/README.md` with S1, so this spec runs after them or sequences at those two files;
row 8 shares no file with either.

1. **S1 — recovery card contract.** Move the flat component and its spec into
   `src/harness-ui/recovery/harness-recovery-card/`, create the external template, the host `.scss`
   and `theme.ts` (25 slots), wire every slot, add `@Dynamic()`, `IDecafComponent` and the
   dark-palette effect, write the component README, replace the spec's class queries with
   testid/role queries and extend it with the theme-contract assertion, update the export path,
   and keep the story current. Verification: the scoped lib unit run (recovery card spec and story
   spec).
2. **S2 — gen-ui visual contract.** Move the visual component and its spec from
   `src/gen-ui/components/engines/` into `src/gen-ui/components/genui-visual/`, create the external
   template, the `.scss` (palette mixin included) and `theme.ts` (five slots), delete the `#b42318`
   fallback, add `@Dynamic()`, `IDecafComponent` and the dark-palette effect, write the component
   README, add the component to the palette contract spec, update `index.ts`, `genui.module.ts` and
   the gen-ui node import, and keep the story current. Verification: the scoped lib unit run
   (visual component, wiring and palette specs plus the visual story spec).
3. **S3 — stories, entry README, evidence, roadmap and gates.** Confirm both story sets and their
   module JSDoc characteristics, update `src/harness-ui/README.md` once for the recovery card
   (`src/gen-ui/README.md` already documents the visual renderer and changes only if it becomes
   false), fill the evidence index with the real gate output, keep the shared roadmap rows current,
   and run every gate. Verification: all `checks.md` proofs green at the reviewed HEAD.

## Criteria

### S1: HarnessRecoveryCardComponent (P1)

The interrupted-session recovery card reaches the contract layout, styling source and registration
contract without changing its behavior.

**Acceptance Criteria**

1. The system SHALL place `HarnessRecoveryCardComponent` in
   `src/harness-ui/recovery/harness-recovery-card/` with
   `harness-recovery-card.component.ts`, `harness-recovery-card.component.html`,
   `harness-recovery-card.component.scss`, `theme.ts`,
   `harness-recovery-card.component.spec.ts` and `README.md`; the flat
   `src/harness-ui/recovery/harness-recovery-card.component.{ts,spec.ts}` SHALL be gone and
   `src/harness-ui/public-api.ts` SHALL export the class from
   `./recovery/harness-recovery-card/harness-recovery-card.component` (current export at line 230).
2. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline
   `template:` or `styles:` property; the `.scss` SHALL hold only the host display rule.
3. The component SHALL keep its public contract: selector `ngx-decaf-harness-recovery-card`; the
   inputs `view` (default `null`), `busy` (default `false`) and `error` (default `null`); the
   outputs `resumeRequested` (`string`), `dismissRequested` (`string`), `resumeAllRequested`
   (`void`), `dismissAllRequested` (`void`) and `acknowledgeRequested` (`string`); the
   already-declared `OnPush` strategy (kept, never added by this port); the public computeds
   `policy`, `undecided`, `rows`, `hiddenUndecided`, `policyLabelKey` and `policyLabelFallback`,
   the `recoveryHasWork` re-export, the public `displayTitle`/`statusKey`/`statusFallback`/
   `onResume`/`onDismiss`/`onResumeAll`/`onDismissAll`/`onAcknowledge` methods, and the
   per-instance `titleId` built from the monotonic sequence so multiple cards never share an aria
   id.
4. The module SHALL keep importing `recoveryEffectivePolicy`, `recoveryHasWork`,
   `recoveryStatusLabel`, `recoveryUndecidedItems` and the four view types from
   `../harness-recovery.types`, SHALL keep the `HarnessRecoveryDecision` alias export, and that
   types module plus its spec SHALL stay unchanged.
5. The `theme.ts` module SHALL expose `IHarnessRecoveryCardTheme` and `harnessRecoveryCardTheme`
   (`as const satisfies`) with the slots root, header, icon, heading, title, subtitle, policy,
   crash, error, list, row, rowMain, rowTitle, rowMeta, rowError, rowNote, rowActions, button,
   buttonPrimary, actions, more, earlier, earlierTitle, earlierRun and earlierMeta; the component
   SHALL expose `protected readonly theme: IHarnessRecoveryCardTheme = harnessRecoveryCardTheme`;
   the component spec SHALL assert every slot through the rendered DOM, reading each class string
   from the theme constant and never hardcoding it.
6. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values
   (the seven `#d4a72c`/`#9a6700`/`#cf222e` fallbacks at current lines 270, 271, 285, 325, 331, 376
   and 381), no off-palette `rgb()`/`hsl()` literal (the `rgb(212 167 44 / 14%)` fallback at current
   line 324) and zero relative `src/lib` imports; every colour SHALL be a Tailwind palette utility
   with its `dark:` counterpart in the same class string.
7. The template SHALL keep the 16 current data-testid ids/families — `recovery-card`,
   `recovery-policy-chip`, `recovery-crash-loop`, `recovery-error`, `recovery-row-<sessionId>`,
   `recovery-row-meta`, `recovery-row-crash-note`, `recovery-resume-<sessionId>`,
   `recovery-dismiss-<sessionId>`, `recovery-clear-<sessionId>`, `recovery-more`,
   `recovery-resume-all`, `recovery-dismiss-all`, `recovery-earlier`,
   `recovery-earlier-<runId>` and `recovery-ack-<runId>` — and SHALL add the stable hooks
   `recovery-title`, `recovery-row-list`, `recovery-row-title` and `recovery-row-error`; the
   component spec SHALL query testids and roles only, replacing its class queries (`.rc-title`,
   `.rc-row__title`, `.rc-row__meta`, `.rc-row__error`, `li.rc-row`, `button.rc-btn` at current
   lines 65-68, 116, 126-127, 206-207, 235, 354).
8. The component SHALL preserve every behavior: the null/empty-view gate, the five row statuses
   and their actions, the crash-loop note and effective `resume|ask|off` policy chip, the failed
   row diagnostic, the `selectionLimit` cap with the negative-limit no-cap case and the
   `recovery-more` note, earlier-run acknowledgement, and the busy lockout that emits nothing; the
   existing 15 component tests SHALL pass with testid/role assertions only.
9. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to a generated per-instance id, a `locale` model, a `refreshing` model, an
   `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root
   slot with caller classes; the component SHALL carry `@Dynamic()` and SHALL toggle
   `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
   `untracked`.
10. The component README SHALL document what it is, the consumer API (selector, inputs, outputs,
    the alias type), the row-state and policy rules, the selection limit, the data-testid contract,
    the gotchas and the scoped spec command.

### S2: GenuiVisualComponent (P1)

The sandboxed freeform visual renderer reaches the contract layout, styling source and registration
contract without changing its security boundary or its behavior.

**Acceptance Criteria**

11. The system SHALL place `GenuiVisualComponent` in `src/gen-ui/components/genui-visual/` with
    `genui-visual.component.ts`, `genui-visual.component.html`, `genui-visual.component.scss`,
    `theme.ts`, `genui-visual.component.spec.ts` and `README.md`; the flat
    `src/gen-ui/components/engines/genui-visual.component.{ts,spec.ts}` SHALL be gone and
    `src/gen-ui/index.ts` SHALL export the class from
    `./components/genui-visual/genui-visual.component` (current export at line 41);
    `src/gen-ui/genui.module.ts` (current import at line 6) and
    `src/gen-ui/components/genui-node/genui-node.component.ts` (current import at line 16) SHALL
    import the class from that folder.
12. The component SHALL render through `templateUrl` and `styleUrl` with no inline `template:` or
    `styles:` property; the `.scss` SHALL hold the component rules and SHALL start with
    `@use "../genui-palette";` and `@include genui-palette.dark-palette;`, so the compiled
    stylesheet carries the dark `--decaf-*` vocabulary like every other gen-ui stylesheet.
13. The component SHALL keep its public contract: selector `ngx-decaf-genui-visual`; the inputs
    `html` (default `''`, type `unknown`) and `title` (default `null`); the public signals `height`
    and `error`; the public computeds `limit`, `renderable`, `frameTitle` and `document`; the public
    methods `t` and `sendTheme`; `OnInit`/`OnDestroy` registering and removing the `message`
    listener; and the bridge rules: only reports whose `source` is the frame's `contentWindow`,
    whose `origin` is `"null"` and whose `bridge` is `GENUI_VISUAL_BRIDGE` are accepted, heights are
    clamped to `MAX_VISUAL_FRAME_HEIGHT`, errors are sliced to `MAX_VISUAL_ERROR_LENGTH`, and blank,
    non-string or over-`GENUI_LIMITS.maxCode` input renders the localized rejection without an
    iframe; the existing 23 component tests SHALL pass.
14. The `theme.ts` module SHALL expose `IGenuiVisualTheme` and `genuiVisualTheme` (`as const
    satisfies`) with the slots root, title, frame, error and invalid, holding the published class
    hooks `genui-visual`, `genui-visual__title`, `genui-visual__frame`, `genui-visual__error` and
    `genui-visual__invalid`; the component SHALL expose
    `protected readonly theme: IGenuiVisualTheme = genuiVisualTheme`, SHALL bind the root slot
    joined with caller classes through `elementClass`, and the component spec SHALL assert every
    slot through the rendered DOM, reading each class string from the theme constant.
15. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values
    (the `#b42318` fallback at current line 126 SHALL be gone) and zero relative `src/lib` imports;
    every colour SHALL resolve through the entry's token chain (`--dsl-g-*`, then `--decaf-*` or
    `--dcf-color-*`), never a literal; `src/gen-ui/components/genui-palette.spec.ts` SHALL include
    `GenuiVisualComponent` in its component table, so its stylesheet is proven to define all 12
    dark `--decaf-*` tokens under `.dcf-palette-dark` and no `--decaf-*` token outside it.
16. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
    defaulting to a generated per-instance id, a `locale` model, a `refreshing` model, an
    `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root
    slot with caller classes; the component SHALL carry `@Dynamic()` and SHALL toggle
    `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
    `untracked`.
17. The component README SHALL document what it is, the consumer API (selector, inputs, public
    signals/computeds), the sandbox/CSP/bridge contract, the input bounds, the data-hook/class
    contract, the gotchas and the scoped spec command; `src/gen-ui/README.md` SHALL keep its
    `visual` renderer section true (lines 113-142), changing only if a statement becomes false.
18. The system SHALL keep every current story export — recovery card: Default, Crash loop, Selection
    limit, Earlier runs, Busy, Error, Empty and the closing `Dark mode`; visual: Default, No title,
    Invalid blank, Invalid type, Oversized, Reported error and the closing `Dark mode` — and each
    `Dark mode` story SHALL enter dark and carry the in-canvas theme toggle; both module JSDoc
    blocks SHALL keep enumerating the story characteristics, and both story specs SHALL pass,
    changing only if a gate proves a change is required.

### S3: Evidence, shared roadmap and gates (P1)

Both components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the series guide kept current.

**Acceptance Criteria**

19. The evidence index SHALL record the scoped lib unit run, lint, the spec typecheck and the lib
    typecheck commands with their exit status at the reviewed HEAD, plus both contract-gate modes
    and the parent roadmap gate.
20. The shared roadmap rows 7 and 8 SHALL read
    `in spec entry-component-contract-port-recovery-card-genui-visual` in `roadmap.md` and
    `evidence/inventory.tsv`; row 9 SHALL stay outside this spec; and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-recovery-card-genui-visual/check-recovery-genui-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
21. The scoped lib unit run SHALL pass: the recovery card component spec (15 tests), the recovery
    card story spec (3 tests), the gen-ui visual component spec (23 tests), the gen-ui visual
    wiring spec (4 tests), the gen-ui palette spec (one row per gen-ui component with a stylesheet,
    `GenuiVisualComponent` included) and the gen-ui visual story spec (3 tests).
22. The lint gate and the two TypeScript gates (spec and lib) SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `HarnessDecisionsComponent` and every later roadmap row | Each takes its own spec from the roadmap rows; row 9 stays `pending` |
| Moving or changing `harness-recovery.types.ts`, `visual-document.ts`, `limits.ts` or the i18n catalogs | They are shared logic and contracts proving the preserved behavior; the components keep importing them unchanged |
| Changing the sandbox, CSP or `postMessage` bridge behavior | The boundary is proven by the existing 23 tests and is a merge gate; this port moves files, styles and registration only |
| Replacing the native buttons or the inline `role="alert"` notices with library primitives | `ngx-decaf-alert` owns a dismiss/visibility/animation lifecycle and a different role contract; no primitive covers the sandboxed iframe; a swap would change behavior without a contract need |
| Adding `ChangeDetectionStrategy.OnPush` to `GenuiVisualComponent` | Program policy: an existing component that lacks it stays as-is |
| Renaming the published `genui-visual*` CSS hooks | They are the published selector contract used by the gen-ui wiring spec and the story play functions; no consumer asked for a rename |
| Changing message copy, i18n keys or the `harness.memory.*`/`resume.*`/`genui.*` namespaces | The keys and fallbacks are the proven i18n contract |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib unit run, lint and the two typechecks settle this slice; the reviewer may run a wider gate |
| Screenshots of any state | Program evidence policy (2026-12-16): no PNG evidence; a visual check is prose in `REPORT.md` |
| Adding seed data or fixtures | The components persist nothing |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two rows in this spec | Rows 7 (`HarnessRecoveryCardComponent`, 627 lines) and 8 (`GenuiVisualComponent`, 263 lines), three slices | The task names rows 7 and 8; they are the next `pending` rows; their product files, entry indexes, stories and styling systems are disjoint, so S1 and S2 are parallel-safe | n |
| Folder moves | `src/harness-ui/recovery/harness-recovery-card/` and `src/gen-ui/components/genui-visual/` | The component skill puts `theme.ts` and the README per component; `engines/` hosts seven gen-ui components and cannot own one component's `theme.ts`, and the delivered harness-ui slices already moved their flat files | n |
| Parallel safety | S1 and S2 run in parallel; S3 after both; the spec runs after the in-flight rows 4-6 slices at `src/harness-ui/public-api.ts` and `src/harness-ui/README.md` | The only share between the two lanes is the spec folder itself; across specs the harness entry surface and README are shared with rows 4-5-6, so those files sequence | n |
| Gen-ui theme shape | `theme.ts` holds the five class-name slots; colours live in the token-based `.scss` compiled with `_genui-palette.scss` | Gen-ui's published styling system is design-system token SCSS, not Tailwind utilities; the palette mixin is the entry's dark mechanism, and the policy's palette-only rule is enforced as zero off-palette hex through the token chain | n |
| Recovery card theme shape | Tailwind palette utilities per slot with `dark:` counterparts; hook classes renamed to `dcf-harness-recovery-card*` | Matches the delivered harness-ui conversions and `decaf-angular-styling`; the spec's class queries move to the stable testid/role contract | n |
| Kept `genui-visual*` class hooks | Keep the published class names byte for byte | The wiring spec (`genui-visual-wiring.spec.ts:72-95`) and the story play functions query them; renaming is a public selector change nobody asked for | n |
| Additive test hooks (recovery card) | `recovery-title`, `recovery-row-list`, `recovery-row-title`, `recovery-row-error` | The spec queries styling classes today; class selectors break with the theme conversion, testids do not | n |
| `uid` inputs | A public `uid` input defaulting to a generated per-instance id in both components | One value must feed both the DOM ids and the `IDecafComponent` member; the input default preserves the generated ids and adds an opt-in override | n |
| `saaskit/angular` counterpart | None; the reference checkout was searched on 2026-12-16 for both class names, tags and feature strings (0 matches) | The owner asked to inspect the counterpart before porting; the roadmap records `saaskit: none` for both rows | y |

**Parallel safety.** Rows 7 and 8 are parallel-safe: `src/harness-ui/recovery/harness-recovery-card/`
versus `src/gen-ui/components/genui-visual/`, `src/harness-ui/public-api.ts` versus
`src/gen-ui/index.ts` plus two gen-ui imports, `src/stories/harness-ui/` versus
`src/stories/gen-ui/`, and Tailwind slots versus the gen-ui token SCSS never meet. The shared files
are the spec folder (S3) and, across specs, `src/harness-ui/public-api.ts` and
`src/harness-ui/README.md`, which the in-flight rows 4-6 slices also edit; this spec sequences
behind them at those two files. Row 8 (`gen-ui`) shares no file with any in-flight slice.

**Open questions:** none — the two-row scope, the folder moves, the gen-ui theme shape, the kept
class hooks and the `uid` inputs are flagged above for the owner's review and do not block.

## Differences from the source

None - no visual design source binds this change; the current component state is evidence, and the
contract in `decaf-angular-component` defines the target.

## Sources

- Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 7-8, `evidence/inventory.tsv`); the delivered contract rules and slice templates under `workdocs/ai/specs/.history/entry-component-contract-port/` and `workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/`, and the in-flight slice `workdocs/ai/specs/features/entry-component-contract-port-harness-memory-recovery/`.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract and secondary-entry rules), `decaf-angular-storybook`, `decaf-angular-testing`, `decaf-angular-styling` (palette and dark rules).
- Current state — recovery card: `src/harness-ui/recovery/harness-recovery-card.component.ts` (template at line 80, styles at 259, class at 457, inputs at 459-463, outputs at 469-481, computed `policy` at 488, `titleId` at 548, methods at 586-622, alias at 626; hex at 270, 271, 285, 325, 331, 376 and 381); `harness-recovery-card.component.spec.ts` (15 tests, class queries at 65-68, 116, 126-127, 206-207, 235, 354); `src/harness-ui/recovery/harness-recovery.types.ts` plus its 13-test spec; `src/harness-ui/public-api.ts:230`; `src/stories/harness-ui/harness-recovery-card.stories.ts` (8 exports, `Dark mode` at 120, story spec 3 tests).
- Current state — gen-ui visual: `src/gen-ui/components/engines/genui-visual.component.ts` (template at 77, styles at 101, class at 132, inputs at 139/141, signals at 144/146, `limit` at 149, computeds at 152-168, lifecycle at 180-190, `t` at 201, `sendTheme` at 213, `onMessage` at 224, `observeTheme` at 248, hex at 126); `genui-visual.component.spec.ts` (23 tests); `src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts` (4 tests, class queries at 72-95); `src/gen-ui/components/genui-palette.spec.ts` (12 dark tokens, component table at 35-44, 10 tests); `src/gen-ui/components/_genui-palette.scss` (mixin at 14); `src/gen-ui/index.ts:41`; `src/gen-ui/genui.module.ts:6`; `src/gen-ui/components/genui-node/genui-node.component.ts:16` and template line 759; `src/stories/gen-ui/genui-visual.stories.ts` (7 exports, `Dark mode` at 112, story spec 3 tests).
- Contract analog: `src/agent/components/chat-greeting/` and the fresh same-entry analogs `src/harness-ui/chat/session-activities/` (component at 49-101, `theme.ts:35` and `:57`), `src/harness-ui/chat/harness-rewind-confirm/` and `src/harness-ui/workspaces/harness-file-preview/`; the gen-ui component shape analog is `src/gen-ui/components/genui-block/` (external template/styles, `_genui-palette.scss` import).
- The `saaskit/angular` reference checkout at `/home/demerson/development/saaskit/angular` holds no counterpart (searched 2026-12-16 for `HarnessRecoveryCard`, `harness-recovery-card`, `GenuiVisual` and `genui-visual`; 0 matches).
