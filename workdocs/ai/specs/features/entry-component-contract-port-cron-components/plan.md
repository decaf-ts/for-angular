# Entry component contract port — cron builder and cron selector field

**Approved**: 2026-12-17 - user: "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows **154** (`DcfCronBuilderComponent`, `ngx-decaf-cron-builder`) and
**159** (`DcfCronSelectorFieldComponent`, `ngx-decaf-cron-selector-field`) of the shared
`entry-component-contract-port` inventory. Both rows record the same gap: "no IDecafComponent/base".

- `DcfCronBuilderComponent` at
  `src/cron/components/cron-builder/cron-builder.component.ts` (924 lines; selector 66, `@Dynamic()`
  64, `class ... implements OnInit` 73, `theme` 81, `className` 100, `uid` 107, `enableDarkMode` 114,
  `formControl` 120, `changeEvent` 125, `handlers`/`events` models 128/131, inputs `cron` 137,
  `label` 142, `isReadOnlyOperation` 147, `fields` 153, `describeCron` 164, `disabled` 169,
  `hideDaily` 174, `hideInterval` 179, `hideWeekly` 184, `multiple` 190, `hideFields` 196,
  `compact` 203, `displayedSchedule` model 211, computed `currentCron` 272, `elementClass` getter
  283, media dark effect 342-346) already carries most of the contract: a 28-slot `theme.ts`
  (`root`, `rootDisabled`, `readonlyGroup`, `readonlyLabel`, `readonlyCode`, `readonlyDescription`,
  `presetsTitle`, `presetsGrid`, `presetCard`, `presetCardCompact`, `everyToggle`,
  `everyToggleActive`, `presetInput`, `stepper`, `stepperButton`, `presetHint`, `fieldsGrid`,
  `fieldLabel`, `fieldInput`, `resultBlock`, `expressionRow`, `expressionCode`, `description`,
  `accumulatedList`, `accumulatedRow`, `accumulatedIconWrap`, `accumulatedReadable`,
  `accumulatedControls`), an external 310-line template binding `[class]="elementClass"`,
  a host-only `.scss`, a 47-test spec, a 4-test lazy spec, `@Dynamic()`, `className`/`uid`/
  `enableDarkMode`, the `handlers`/`events` registries and the `NgxMediaService` dark effect.
  What it lacks: the class declares only `implements OnInit` while its class JSDoc (line 56)
  already claims `Implements {@link IDecafComponent}` — a stale claim — and it has no `locale` or
  `refreshing` model, the two members every delivered port declares. Its spec has no
  `IDecafComponent` or dark-palette proof and its theme walk never renders `presetsGrid`,
  `presetCardCompact` or `readonlyDescription`. Its `README.md` (16 lines) has no Consumer API,
  Gotchas or Testing sections. Its story (`Libraries/Cron/Cron Builder`, 90 lines, `getStoryMeta`
  plus `fn()` already wired) hand-rolls the dark decorator in `DarkMode` (lines 75-90) and has no
  story spec.
- `DcfCronSelectorFieldComponent` at
  `src/cron/components/cron-selector-field/cron-selector-field.component.ts` (218 lines; `@Dynamic()`
  37, selector 39, `ChangeDetectionStrategy.OnPush` 44, `extends DcfCrudFieldComponent` 46, `theme`
  override getter 54, `allowEmpty` 68, `collapsable` 74, `effectiveAllowEmpty` 80, `hideDaily` 85,
  `hideInterval` 90, `hideWeekly` 95, `hideFields` 100, `compact` 105, `describeCron` 111,
  `multiple` override 117, `isReadOnlyOperation` 129, `hasCronValue` 136, `cronValue` 145,
  `showSelector` 158, `toggleLabel` 163, `ngOnInit` 174, `handleToggleVisibility` 191,
  `clearValue` 202, `handleCronChange` 213) extends the root `DcfCrudFieldComponent`, so
  `className`, `uid`, `locale`, `refreshing` and `elementClass` are inherited from
  `DcfBaseDirective` (base `className` 145, `uid` 242, `locale` 284, `refreshing` 298,
  `elementClass` 583-585). It already carries a 6-slot `theme.ts` (`field`, `header`, `label`,
  `labelFixed`, `body`, `requiredMark`), a 69-line template, a host-only `.scss`, a 28-test spec
  with a theme contract block, and a five-section README. What it lacks: the class never declares
  `implements IDecafComponent` (the recorded gap) and its root composes
  `theme.field + operation() + className()` inline (template line 4) instead of the inherited
  `elementClass`, so `baseClassName` never reaches the DOM. Its spec has no naming-contract proof
  beyond the theme walk. Its story (`Libraries/Cron/Cron Selector Field`, 285 lines) hand-rolls the
  dark decorator (lines 219-236), has no story spec and names one export `alwaysOpen`, the only
  non-canonical story name in the set.
- The entry ships `cronstrue` as an optional peer of `./cron` only
  (`tests/package/bundle-isolation.spec.ts:83` feature specifiers, the optional-peer test at
  `:307-313`, `package.json:140/213`, `src/ng-package.json:109`); the port changes no dependency.
- The owner record in `workdocs/ai/project/instructions.md` still says the fate of the upstream
  `ngx-decaf-cron-selector` (a different component with its own UX and 13 upstream tests) is
  pending the owner's check. Row 159 is the selector-field adapter, which already exists and is
  covered by its own spec; this spec plans its contract work only and changes no selector UX.

When this ships, both components declare the naming contract explicitly, both specs prove the
contract surface and the dark wiring where it exists, both READMEs carry the five sections, both
stories close with `Dark mode` through `enterDarkMode()` and have a story spec, section and
behavior stay byte-identical, and the `cronstrue` peer contract of the entry is unchanged.

## Shape

This reuses the contract pattern already delivered in this repository — `theme.ts` class slots,
`@Dynamic()`, explicit `implements IDecafComponent`, the `NgxMediaService` dark effect inside
`untracked`, a five-section README, a spec proving the contract surface through the DOM, and the
canonical story with the closing `Dark mode` through `enterDarkMode()` plus a story spec — as
implemented by `src/terminal/components/terminal-surface/` and
`src/files/components/at-file-dock/`. The behavior-bearing logic stays untouched: the builder's
preset/step/schedule pipeline and the selector's toggle/default/collapse flow.

1. `DcfCronBuilderComponent` (exists) — gains `implements IDecafComponent`, the `locale` and
   `refreshing` models, and a corrected class JSDoc; selector, inputs, models, output, computeds
   and methods keep their names, types and defaults.
2. `cron-builder/theme.ts` (exists) — unchanged 28 slots; no slot is added, renamed or recoloured.
3. `cron-builder/cron-builder.component.spec.ts` (exists) — keeps its 47 tests and adds the
   `IDecafComponent` surface, the dark on/off reaction and the three missing slot walks
   (`presetsGrid`, `presetCardCompact`, `readonlyDescription`).
4. `cron-builder/README.md` (exists) — rewritten to the five sections.
5. `src/stories/cron/cron-builder.stories.ts` (exists) — canonical `DarkMode` through
   `enterDarkMode()`; `cron-builder.stories.spec.ts` (new) asserts the story contract.
6. `DcfCronSelectorFieldComponent` (exists) — declares `implements IDecafComponent`; the root
   binds the inherited `elementClass`; no decision logic changes.
7. `cron-selector-field.component.spec.ts` (exists) — keeps its 28 tests and adds the naming
   contract surface (inherited signals plus the DOM class join).
8. `cron-selector-field/README.md` (exists) — keeps the five sections, updated for the explicit
   contract and the unchanged behavior.
9. `src/stories/cron/cron-selector-field.stories.ts` (exists) — canonical `DarkMode` through
   `enterDarkMode()`, `alwaysOpen` renamed `AlwaysOpen` (same derived story id);
   `cron-selector-field.stories.spec.ts` (new).
10. `src/cron/README.md` (exists) — stays accurate for both classes and selectors; `src/cron/public-api.ts`
    export lines are unchanged.
11. out: the same selectors, inputs, models, outputs, getters, methods and rendered semantics on
    both components; no visual redesign, no new user-facing string, no dependency change.

```mermaid
flowchart LR
    A["DcfCronBuilderComponent (exists)"] --> B["cron-builder/theme.ts (exists)"]
    A --> C["cron-builder.component.spec.ts (exists, extended)"]
    A --> D["cron-builder/README.md (exists, rewritten)"]
    A --> E["src/stories/cron/cron-builder.stories.ts (exists, canonical)"]
    E --> F["cron-builder.stories.spec.ts (new)"]
    G["DcfCronSelectorFieldComponent (exists)"] --> H["cron-selector-field/theme.ts (exists)"]
    G --> I["cron-selector-field.component.spec.ts (exists, extended)"]
    G --> J["cron-selector-field/README.md (exists)"]
    G --> K["src/stories/cron/cron-selector-field.stories.ts (exists, canonical)"]
    K --> L["cron-selector-field.stories.spec.ts (new)"]
    M["src/cron/public-api.ts (exists, unchanged)"] --> A
    M --> G
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none — both components are presentation-only over a caller-supplied cron string; no term changes meaning |
| stored data | nothing to migrate — no persisted shape, no route and no service is touched |
| readers | `src/cron/public-api.ts` keeps exporting both components from the same paths; the builder gains two members (`locale`, `refreshing`) and the selector root gains the inherited `baseClassName` in its class string (default empty); no existing member changes shape |

Data: none - the builder edits a caller-held cron string and the selector writes it through the
inherited form control; neither stores anything.

## Surface

None - nothing consumed outside. The selectors `ngx-decaf-cron-builder` and
`ngx-decaf-cron-selector-field`, the exported class names, every existing input, model, output,
computed, getter and method keep their names, types and defaults. The builder gains the
`locale` and `refreshing` models (new members, additive); the selector root class string gains the
inherited `baseClassName` value (default empty, so the rendered classes are unchanged for current
consumers). The story rename `alwaysOpen` → `AlwaysOpen` keeps the derived story id
`libraries-cron-cron-selector-field--always-open`.

## Landing

None - no persisted schema, no new dependency, no package-naming change and no consumed signature
change: the `theme.ts` pattern, `@Dynamic()`, `IDecafComponent`, the secondary entry and the
palette convention already exist in the repository.

## Criteria

### S1: DcfCronBuilderComponent (P1)

The builder reaches the naming-contract declaration and the story/README contract without changing
its behavior, and its spec proves the contract surface and the dark wiring.

**Acceptance Criteria**

1. The system SHALL keep `DcfCronBuilderComponent` in
   `src/cron/components/cron-builder/` with its existing `theme.ts`, `.html`, `.scss`, spec, lazy
   spec and `@Dynamic()`; the class SHALL declare `implements IDecafComponent` and SHALL add the
   `locale` model and the `refreshing` model beside the existing `className` and `uid` inputs,
   `enableDarkMode` input, `elementClass` getter and `NgxMediaService` dark effect; the class JSDoc
   SHALL describe the contract the class now declares.
2. The component SHALL keep its public contract: selector `ngx-decaf-cron-builder`; inputs `cron`
   (default `DEFAULT_CRON`), `label` (`''`), `isReadOnlyOperation` (`false`), `fields`
   (`CRON_FIELD_KEYS`), `formControl` (`undefined`), `describeCron` (`true`), `disabled` (`false`),
   `hideDaily`/`hideInterval`/`hideWeekly` (`false`), `multiple` (`false`), `hideFields` (`false`),
   `compact` (`false`), `className` (`''`), `uid` (generated), `enableDarkMode` (`true`); models
   `value`, `displayedSchedule`, `handlers`, `events`; output `changeEvent`; computed `currentCron`
   and signals `accumulatedCrons`, `copied`; methods `getFieldValue`, `setFieldValue`,
   `incrementTime`, `decrementTime`, `isEvery`, `stepValue`, `atValue`, `applyAt`, `clearAt`,
   `applyStep`, `toggleEvery`, `patchValue`, `applyEveryMinutes`, `applyDailyAt`,
   `handleSelectionPreset`, `handleDailyAtPreset`, `applyMonthly`, `isPresetHidden`,
   `handleCopyToClipBoard`, `handleAddAnother`, `handleRemoveAccumulated`,
   `describeAccumulatedCron` and `describeValue`; the added `locale` and `refreshing` models SHALL
   not alter the generated value, the displayed schedule or the emitted events.
3. The `theme.ts` module SHALL keep `ICronBuilderTheme` and `cronBuilderTheme` (`as const
   satisfies`) with exactly the 28 slots `root`, `rootDisabled`, `readonlyGroup`, `readonlyLabel`,
   `readonlyCode`, `readonlyDescription`, `presetsTitle`, `presetsGrid`, `presetCard`,
   `presetCardCompact`, `everyToggle`, `everyToggleActive`, `presetInput`, `stepper`,
   `stepperButton`, `presetHint`, `fieldsGrid`, `fieldLabel`, `fieldInput`, `resultBlock`,
   `expressionRow`, `expressionCode`, `description`, `accumulatedList`, `accumulatedRow`,
   `accumulatedIconWrap`, `accumulatedReadable` and `accumulatedControls`, every slot SHALL stay
   bound in the template (`theme.<slot>`), and the builder spec SHALL walk every slot through the
   rendered DOM reading each class string from `cronBuilderTheme`, including `presetsGrid`,
   `presetCardCompact` (a `compact` render) and `readonlyDescription` (a read-only render with
   `describeCron`).
4. The builder `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values, zero
   `rgba(`/`hsl(`/`color-mix(` colour literals, zero `--dsw-*`/`--ds-*`/`--dcf-alias-*`/`--gx-*`
   token references and zero relative `src/lib` imports; every colour SHALL stay a Tailwind
   palette utility with its `dark:` counterpart.
5. The component SHALL keep `ChangeDetectionStrategy.OnPush` (POLICY section "Change detection
   strategy", 2026-12-16) and the media effect SHALL keep toggling
   `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
   `untracked`.
6. IF the builder is mounted THEN its spec SHALL prove, through the rendered DOM, the
   `IDecafComponent` surface (`isSignal` on `className`, `uid`, `locale`, `refreshing` and
   `enableDarkMode`, `uid()` matching `^dcf-cron-builder-`, `enableDarkMode()` defaulting to
   `true`, and `elementClass` joining `theme.root` with caller classes) and the dark reaction (the
   media signal on adds `dcf-palette-dark` to the host, `enableDarkMode: false` removes it), and
   SHALL keep every existing test of the suite.
7. The builder `README.md` SHALL document what it is, the Consumer API (every input, the models,
   `changeEvent`, the `IDecafComponent` members and the `handlers`/`events` registries), the
   behavior contracts (presets, raw fields, accumulate workflow, blank value, lazy description),
   gotchas (the locale module loads only on demand, a cron without a time stays empty) and the
   scoped spec command `npm run test:fast -- --include='**/cron-builder.component.spec.ts'
   --include='**/cron-builder.lazy.spec.ts'`.
8. The system SHALL keep `src/stories/cron/cron-builder.stories.ts` at title
   `Libraries/Cron/Cron Builder` with the exports `Default`, `MultipleExpressions`,
   `LimitedPresets`, `Disabled`, `ReadOnly` and the closing `DarkMode` and their args, SHALL build
   the meta through `getStoryMeta`, SHALL keep `changeEvent` wired with `fn()`, and SHALL move
   `DarkMode` onto `decorators: [enterDarkMode()]` plus `darkModeTemplate`;
   `src/stories/cron/cron-builder.stories.spec.ts` SHALL assert the meta title, the component
   class, every story, the meta args (spy included) and the per-story args.
9. The `cron` entry SHALL keep `cronstrue` an optional peer of `./cron` only (no
   `package.json`, `src/ng-package.json` or bundle-isolation change), `src/cron/public-api.ts`
   SHALL keep its export lines, `src/cron/README.md` SHALL stay accurate for both classes, and the
   scoped run, `rtk proxy npm run lint`, both `tsc --noEmit` gates, the contract gate in both
   modes, the parent roadmap gate and `npm run storybook:build` SHALL pass.

### S2: DcfCronSelectorFieldComponent (P1)

The selector field declares the naming contract it inherits, keeps its UX byte-identical and gets
the canonical story plus a story spec.

**Acceptance Criteria**

10. The system SHALL keep `DcfCronSelectorFieldComponent` in
    `src/cron/components/cron-selector-field/` extending `DcfCrudFieldComponent` with its existing
    `theme.ts`, `.html`, `.scss`, spec, `@Dynamic()` and `ChangeDetectionStrategy.OnPush`, and the
    class SHALL declare `implements IDecafComponent`; the inherited `className` input, `uid` input,
    `locale` model, `refreshing` model and `elementClass` getter SHALL satisfy the contract without
    a renamed or redeclared member.
11. The root element SHALL join the inherited `elementClass` with the field slot and the active
    operation (`theme.field`, `operation()`), so caller `className` and `baseClassName` reach the
    rendered class string; with default inputs the rendered classes SHALL be the same set the
    component renders today.
12. The component SHALL keep its public contract: selector `ngx-decaf-cron-selector-field`;
    inputs `allowEmpty` (`false`), `collapsable` (`true`), `hideDaily`/`hideInterval`/`hideWeekly`/
    `hideFields` (`false`), `compact` (`false`), `describeCron` (`false`), `multiple` (`true`) plus
    the inherited form-field inputs; getters `isReadOnlyOperation`, `hasCronValue`, `cronValue`,
    `showSelector`, `toggleLabel`; methods `handleToggleVisibility`, `clearValue`,
    `handleCronChange`; the default-cron seeding, the eye toggle, the clear action and the
    read-only suppression SHALL behave as they do today.
13. The selector spec SHALL keep its theme walk of all 6 slots and SHALL add the naming-contract
    proof: `isSignal` on the inherited `className`, `uid`, `locale`, `refreshing` and
    `enableDarkMode`, a generated `uid`, and `elementClass` joining `baseClassName` and
    `className` on the root; it SHALL keep every existing test of the suite.
14. The selector `README.md` SHALL keep its five sections (what it is, Consumer API, behavior
    contracts, Gotchas, Testing) accurate to the declared contract, including the inherited
    `IDecafComponent` members and the scoped spec command
    `npm run test:fast -- --include='**/cron-selector-field.component.spec.ts'`.
15. The system SHALL keep `src/stories/cron/cron-selector-field.stories.ts` at title
    `Libraries/Cron/Cron Selector Field` with the exports `Default`, `WithValue`,
    `DescribeCronEnabled`, `Optional`, `ReadOnly`, `LimitedOptions`, `States`, `DarkMode` and the
    renamed `AlwaysOpen` (was `alwaysOpen`, same derived story id), SHALL build the meta through
    `getStoryMeta`, and SHALL move `DarkMode` onto `decorators: [enterDarkMode()]` plus
    `darkModeTemplate`; `src/stories/cron/cron-selector-field.stories.spec.ts` SHALL assert the
    meta title, the component class, every story including `AlwaysOpen`, and the meta and
    per-story args.
16. The `cron` entry SHALL keep `cronstrue` an optional peer of `./cron` only, the i18n keys
    `component.cron_builder.*` and `component.cron_selector.*` SHALL stay in
    `src/lib/i18n/data/en.json` and `pt.json` with no key added and no literal introduced, and the
    scoped run, `rtk proxy npm run lint`, both `tsc --noEmit` gates, the contract gate in both
    modes, the parent roadmap gate and `npm run storybook:build` SHALL pass with
    `evidence/index.md` recording every gate command and its real output.

## Out of scope

| Excluded | Why |
| --- | --- |
| Every other entry and lane (`charts`, `agent`, `code-editor`, `math`) | Other lanes own their entries; do not touch them |
| The upstream `ngx-decaf-cron-selector` component (its own UX and 13 upstream tests) | The owner record in `workdocs/ai/project/instructions.md` still says its fate is pending the owner's check; no component is created or ported here |
| Changing the builder or selector UX, layout, copy or interaction | Structure preservation: the port aligns the declaration, evidence and story contract, not the behavior |
| Renaming the selectors, class names, inputs, models, outputs, getters or methods (including `label`, `apply*`, `handle*`) | They are the proven public contract; the style guide's `handle*` rule applies to new code, not to shipped names |
| Adding `locale`/`refreshing` (or any member) to the selector | The base already provides them; redeclaring them would shadow the inherited contract |
| Adding `ChangeDetectionStrategy` to either component or removing it | Both already declare `OnPush`; POLICY 2026-12-16 keeps an existing one and adds none |
| Adding or editing i18n keys (`component.cron_builder.*`, `component.cron_selector.*`) | The keys and their locale data already exist (`src/lib/i18n/data/en.json:792`, `:1138`; `pt.json` same lines); no copy is invented |
| A dependency addition or a `package.json` / `src/ng-package.json` edit | `cronstrue` stays an optional peer of `./cron` only; the port needs no dependency work |
| Editing `roadmap.md` or `evidence/inventory.tsv` | Rows 154/159 are already assigned; the orchestrator folds status at close |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots; a Storybook visit is prose in `REPORT.md` |
| Running the full suite, `npm run build:lib`, `build:prod` or Playwright | Owner test economy: the scoped runs, lint, both typechecks and `storybook:build` settle this delivery |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two components in this spec | Rows 154 and 159 only | The dispatch assigns both rows to this spec as two sequential slices | y |
| Slices | One slice per component, committed separately | Each component is independently verifiable and their files are disjoint | y |
| Builder contract gap | The missing `implements IDecafComponent` declaration plus the `locale`/`refreshing` models | The class JSDoc already claims the interface and every delivered port declares the six members | n |
| Builder theme | Keep the 28 existing slots; add none | The slot map already covers every template branch; only three walks are missing | y |
| Selector contract gap | Explicit `implements IDecafComponent` declaration (members inherited) plus the root `elementClass` join | The recorded gap is the declaration; the base already supplies every member | n |
| Selector UX | Frozen byte-for-byte | The owner record leaves the upstream `ngx-decaf-cron-selector` fate pending; the field adapter keeps its shipped behavior | y |
| Story rename | `alwaysOpen` → `AlwaysOpen` | Canonical PascalCase export naming; Storybook derives the same id `--always-open` | n |
| Story shape | Keep every title/export, add `fn()` only where an output exists, close with `Dark mode` via `enterDarkMode()`, add the three-test story spec | Storybook skill: canonical set; the builder already wires `changeEvent` with `fn()` | y |
| Selector dark proof | No dark DOM test for the field | The base dark effect targets a `#component` template ref the field template does not declare; adding one would change behavior | n |
| `cronstrue` mechanism | Cite the real code: `tests/package/bundle-isolation.spec.ts:83` and `:307-313`, `package.json:140/213` | The dispatch page's `ENTRY_EXTRA_ALLOWED['./cron']` wording does not match the checkout; the optional-peer contract is real and stronger | y |
| Palette mapping | No colour change at all; both theme files already use palette utilities with `dark:` pairs | The styling contract is already met; the port does not repaint | y |
| `saaskit/angular` counterpart | None needed: the selector field is byte-identical to upstream, the builder is a local evolution | The roadmap records the upstream paths; no upstream rule changes this contract | y |
| No neighbour gate relaxation | `check-roadmap.mjs` audits rows only at `ported` status; the bundle-isolation spec audits peer wiring | No archived gate pins rows 154/159 or a cron importer path | n |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual design source binds this change; the current components and the delivered
contract pattern are the evidence.

## Sources

- Owner decision, 2026-12-17 (verbatim, as relayed with this planning task): "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes"; every delivery report lists the delivered components with their story links.
- Lane dispatch (ai-memory page `prompts/wave6-lane3-cron-planner.md`, page id 01a282a6-2f6e-7a22-921b-eed7c679872d): lane 3 of four, the `cron` entry only, rows 154 and 159, two slices.
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no screenshots; `OnPush` not required and never removed; the graph editor is excluded; evidence is the contract gate plus deterministic specs and the recorded gate commands.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 154/159, `evidence/inventory.tsv` rows 154/159, `check-roadmap.mjs`).
- Owner record on the upstream `ngx-decaf-cron-selector`: `workdocs/ai/project/instructions.md` (Upstream merge row, 2026-11-11) - fate pending the owner's check.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (`theme.ts` contract, `IDecafComponent`, `@Dynamic`, signals API), `decaf-angular-testing` (theme proof through the DOM), `decaf-angular-storybook` (canonical story set, `getStoryMeta`, `enterDarkMode`, output spies), `decaf-angular-styling` (palette-only utilities).
- Current state: `src/cron/components/cron-builder/` (component 924 lines; theme 28 slots; template 310 lines; spec 619 lines/47 tests; lazy spec 105 lines/4 tests; README 16 lines); `src/cron/components/cron-selector-field/` (component 218 lines; theme 6 slots; template 69 lines; spec 364 lines/28 tests; README 67 lines).
- Stories: `src/stories/cron/cron-builder.stories.ts` (title `Libraries/Cron/Cron Builder`, six exports, hand-rolled dark 75-90); `src/stories/cron/cron-selector-field.stories.ts` (title `Libraries/Cron/Cron Selector Field`, nine exports, hand-rolled dark 219-236, `alwaysOpen` 277).
- Shared contracts and helpers: `IDecafComponent` (`src/lib/shared/interfaces.ts:194-230`), `DcfBaseDirective` members (`src/lib/directives/base/base.directive.ts:145` `className`, `:242` `uid`, `:284` `locale`, `:298` `refreshing`, `:583-585` `elementClass`, `:557-560` dark effect, `:1059-1065` `checkDarkMode`), `NgxMediaService.isDarkModeSignal`/`toggleClass`, `AngularEngineKeys.DARK_PALETTE_CLASS`, `generateRandomValue`; story helpers `src/stories/utils/story-meta.ts` and `src/stories/utils/dark-mode.ts` (`darkModeTemplate`, `enterDarkMode`).
- Contract analog and precedent: `src/terminal/components/terminal-surface/` (delivered rows 129/100): theme, component, spec (`expectSlotRendered`, media stub, `isSignal`), README, story spec (`workdocs/ai/specs/.history/entry-component-contract-port-terminal-surface-slot-outlet/`).
- Dependency contract: `tests/package/bundle-isolation.spec.ts:83` (`'./cron': ['cronstrue', 'cronstrue/i18n']`) and `:307-313` (optional peer of `./cron` only); `package.json:140` (peer) and `:213` (optional meta); `src/ng-package.json:109`.
- Locale data: `src/lib/i18n/data/en.json:792` (`component.cron_builder`), `:1138` (`component.cron_selector`); `pt.json` same lines.
- Upstream reference: `/home/demerson/development/saaskit/angular/src/cron/` — the selector-field component is byte-identical to this repository's; the builder is a local evolution (models, theme, dark wiring).
