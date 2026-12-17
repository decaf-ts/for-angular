# Entry component contract port — primitives slice: badge and model

**Approved**: 2026-12-16 - user: "eh pra seguir com a spec, só saia se eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos stories. passa a lista e segue a spec, 4 lanes por vez"

## Problem

This spec takes roadmap rows 95 (`PrimitiveBadgeComponent`, `ngx-decaf-primitive-badge`) and 96
(`PrimitiveModelComponent`, `ngx-decaf-primitive-model`) of the shared `entry-component-contract-port`
inventory, entry `primitives`. Both rows are already assigned to
`entry-component-contract-port-primitive-badge-model` in `roadmap.md` and `evidence/inventory.tsv`
(other lanes write the same files; this spec does not edit them).

Today both components are flat single files at the entry root:
`src/primitives/primitive-badge.component.ts` (97 lines) and
`src/primitives/primitive-model.component.ts` (135 lines). Each carries an inline `template` and
inline `styles`, `@Input` properties only, no `@Dynamic()`, no `IDecafComponent` or base directive,
no `theme.ts`, no `.html`, no `.scss`, and off-palette hex fallbacks inside the inline CSS
(`#15803d`, `#1d4ed8`, `#374151`, `#6b7280`, `#e5e7eb`, and the tone surfaces of the badge). The
badge has no spec; the model has a two-test spec that proves only the empty-state label. The story
at `src/stories/primitives/primitives.stories.ts` already covers both components and ends with a
`Dark mode` entry, so the audit note "no story" on row 96 is stale (re-verified in
`evidence/index.md`).

The cost is a contract that reads as delivered but is not: the two components cannot carry the six
artifact contract, the theme classes live in inline styles no test can read, and the off-palette
hex breaks the palette rule of 2026-12-16. When this ships, each component has its own folder with
`theme.ts`, external template and stylesheet, a spec that proves every theme slot and every tone
through the rendered DOM, a README, `@Dynamic()` and the `IDecafComponent` surface; the entry barrel
exports the same classes under the same selectors and inputs, and the story keeps working unchanged.

## Shape

Both components are small and share no component file; they share the entry barrel, the entry's
`types.ts`/`field-projection.ts` and the story, which this spec touches or reads but does not
duplicate. Two slices of one spec: S1 the badge, S2 the model plus the shared gates.

1. `src/primitives/primitive-badge/` (new) holds the badge's six artifacts:
   `primitive-badge.component.ts`, `primitive-badge.component.html`,
   `primitive-badge.component.scss`, `theme.ts`, `primitive-badge.component.spec.ts` and
   `README.md`. The flat `src/primitives/primitive-badge.component.ts` is deleted.
2. `src/primitives/primitive-model/` (new) holds the model's six artifacts with the same names;
   the flat `primitive-model.component.ts` and `primitive-model.component.spec.ts` are deleted
   after the move.
3. `src/primitives/public-api.ts` (exists) re-exports both classes from the new folder paths; the
   exported symbol names, selectors and inputs stay the same.
4. `src/primitives/types.ts` (exists) stays the entry's shared types module (`PrimitiveTone`,
   `PrimitiveField`, `primitiveKindForTag`, `primitiveTextOf`, `primitiveToneOf`), and
   `src/primitives/field-projection.ts` (exists) stays the pure projection module; both components
   import them through relative paths inside the entry.
5. `src/stories/primitives/primitives.stories.ts` (exists) keeps importing both components from
   `@decaf-ts/for-angular/primitives` and keeps its `Dark mode` entry; no story edit is planned.
6. `src/primitives/primitive-text.component.ts` (exists), `src/primitives/primitive-stack.component.ts`
   (exists) and `src/primitives/primitive-surface.component.ts` (exists) stay flat and untouched;
   rows 97-100 belong to the next wave, and the model keeps composing them.

```mermaid
flowchart LR
    A["src/primitives/primitive-badge/ (new)"] --> B["src/primitives/public-api.ts (exists)"]
    C["src/primitives/primitive-model/ (new)"] --> B
    C --> D["src/primitives/primitive-badge/ (new)"]
    C --> E["src/primitives/types.ts (exists)"]
    C --> F["src/primitives/field-projection.ts (exists)"]
    C --> G["src/primitives/primitive-stack.component.ts (exists)"]
    C --> H["src/primitives/primitive-surface.component.ts (exists)"]
    C --> I["src/primitives/primitive-text.component.ts (exists)"]
    J["src/stories/primitives/primitives.stories.ts (exists)"] --> B
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `PrimitiveBadgeComponent` keeps `label`, `value` (default `''`) and `tone` (default `neutral`); `PrimitiveModelComponent` keeps `model` (required), `title`, `subtitle` and `tone` (default `neutral`) plus the derived `fields`, `heading` and `emptyLabel`. Both convert `@Input`/`ngOnChanges` to `input()`/`computed()` with the same names and defaults, add the `IDecafComponent` members (`className`, `elementClass`, `uid`, `locale`, `refreshing`, `enableDarkMode`) and `@Dynamic()` |
| stored data | nothing to migrate - the projection is derived from decoration metadata at render time; no persisted shape moves |
| readers | `src/primitives/public-api.ts` exports the same symbols from the new module paths; the story and any consumer keep importing `@decaf-ts/for-angular/primitives`; the two specs import `./theme` from inside their folders |

Data: none - the change moves class strings, markup and types between modules; it reads and writes no stored data.

## Surface

None - nothing consumed outside changes shape: the selectors `ngx-decaf-primitive-badge` and
`ngx-decaf-primitive-model`, the inputs and their defaults, and the exported class names stay the
same. The only additions are the standard `IDecafComponent` inputs (`className`, `uid`, `locale`,
`refreshing`, `enableDarkMode`) and `elementClass`; the only internal change is the module path the
barrel re-exports from.

## Landing

None - no persisted schema, no new dependency and no external consumer binds to the deep module
file; `@decaf-ts/for-angular/primitives` keeps exporting the same symbols, and the two component
modules stay internal to the entry.

## Criteria

### S1: badge contract (P1)

`PrimitiveBadgeComponent` reaches the component contract folder with a theme that is proven through
the rendered DOM, without changing its selector, inputs or defaults.

**Acceptance Criteria**

1. The system SHALL place the badge at `src/primitives/primitive-badge/` with the six artifacts
   (`primitive-badge.component.ts`, `.component.html`, `.component.scss`, `theme.ts`, `.component.spec.ts`,
   `README.md`), SHALL delete `src/primitives/primitive-badge.component.ts`, and
   `src/primitives/public-api.ts` SHALL export `PrimitiveBadgeComponent` from
   `./primitive-badge/primitive-badge.component`.
2. The badge `theme.ts` (module `primitives/primitive-badge/theme`) SHALL export
   `IPrimitiveBadgeTheme` and `primitiveBadgeTheme` declared `as const satisfies IPrimitiveBadgeTheme`,
   with exactly the slots `root`, `label` and `tone`, where `tone` is
   `Readonly<Record<PrimitiveTone, string>>` covering `neutral`, `accent`, `success`, `warning`,
   `danger` and `muted`.
3. The component SHALL keep the selector `ngx-decaf-primitive-badge`, `ChangeDetectionStrategy.OnPush`,
   `@Dynamic()`, the `templateUrl`/`styleUrl` pair and inputs `label` (optional), `value` (default
   `''`) and `tone` (default `neutral`) as signals; it SHALL implement `IDecafComponent` with
   `className`, `elementClass`, `uid`, `locale`, `refreshing` and `enableDarkMode`, and SHALL apply
   the dark-palette class from `NgxMediaService.isDarkModeSignal()` through `toggleClass`; the label
   SHALL render only while `label` is a non-empty string.
4. WHERE a badge theme slot or tone entry is declared, the template SHALL render its class tokens on
   one element of the badge; the badge `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero
   off-palette hex values, zero functional colour literals, zero `color-mix` literals, no inline
   template or styles metadata, no host class metadata and no relative `src/lib` import.
5. The badge spec SHALL prove every theme slot and every tone of `primitiveBadgeTheme` through the
   rendered DOM with `expectSlotRendered` reading the theme constant (never a hardcoded class
   string), the label gate, the default `value` and `tone`, the `IDecafComponent` members and the
   dark-palette toggle; the README SHALL carry What it is, Consumer API, Gotchas and Spec sections
   and name the scoped `npm run test:fast` command.

### S2: model contract, proof and gates (P1)

`PrimitiveModelComponent` reaches the same contract folder, keeps its projection behavior, and the
shared roadmap and mechanical gates are green at the reviewed HEAD.

**Acceptance Criteria**

6. The system SHALL place the model at `src/primitives/primitive-model/` with the six artifacts
   (`primitive-model.component.ts`, `.component.html`, `.component.scss`, `theme.ts`,
   `.component.spec.ts`, `README.md`), SHALL delete the flat
   `src/primitives/primitive-model.component.ts` and `src/primitives/primitive-model.component.spec.ts`,
   and `src/primitives/public-api.ts` SHALL export `PrimitiveModelComponent` from
   `./primitive-model/primitive-model.component`.
7. The model `theme.ts` (module `primitives/primitive-model/theme`) SHALL export
   `IPrimitiveModelTheme` and `primitiveModelTheme` declared `as const satisfies IPrimitiveModelTheme`,
   with exactly the slots `root` (host classes joined with `className` through `elementClass`) and
   `divider` (the rule rendered for a divider field).
8. The component SHALL keep the selector `ngx-decaf-primitive-model`, `OnPush`, `@Dynamic()` and the
   `templateUrl`/`styleUrl` pair; `model` SHALL be a required signal input, `title` and `subtitle`
   optional signals, `tone` a signal defaulting to `neutral`; `fields`, `heading` and `emptyLabel`
   SHALL be derived without `ngOnChanges`; the model SHALL implement `IDecafComponent` and the
   `NgxMediaService` dark toggle; the template SHALL keep the divider/badge/text switch and the
   empty-state branch, passing `title`, `subtitle` and `tone` to `ngx-decaf-primitive-surface`.
9. The model spec SHALL keep the two empty-state tests (English fallback without a translate
   service; translated label through the service) without weakening them, and SHALL add: projection
   of a decorated fixture in declaration order with `order` refinement, the humanized label
   fallback, the badge, divider and text kinds, the hidden-property drop, the heading precedence
   (explicit title, then `@uimodel` title, then the humanized class name), the surface passthrough,
   every theme slot through the rendered DOM with `expectSlotRendered`, the `IDecafComponent`
   members and the dark-palette toggle.
10. The entry barrel SHALL export the same symbol names from the new paths, the story SHALL keep
    resolving both components with its `Dark mode` entry without an edit, and
    `src/primitives/types.ts`, `src/primitives/field-projection.ts`,
    `src/primitives/primitive-text.component.ts`, `src/primitives/primitive-stack.component.ts` and
    `src/primitives/primitive-surface.component.ts` SHALL stay byte-identical.
11. The shared roadmap SHALL keep rows 95 and 96 reading `in spec entry-component-contract-port-primitive-badge-model`
    in `roadmap.md` and `evidence/inventory.tsv` with rows 94 and 97 outside the spec, and at the
    reviewed HEAD `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
    and `node workdocs/ai/specs/features/entry-component-contract-port-primitive-badge-model/check-primitive-badge-model-contract.mjs`
    SHALL exit 0 in default mode and in `--contract` mode.
12. The single scoped run SHALL pass both specs in one command with two `--include` globs, and
    `rtk proxy npm run lint`, `npx tsc -p tsconfig.spec.json --noEmit` and
    `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` SHALL pass; the app suite,
    `npm run storybook:build` and `npm run build:lib` are outside this change (no app consumer, no
    story edit, not packaging-visible), and no screenshot SHALL be produced or stored.

## Out of scope

| Excluded | Why |
| --- | --- |
| Rows 97-100 (`PrimitiveStackComponent`, `PrimitiveSurfaceComponent`, `PrimitiveTextComponent`, the slots outlet row) | They belong to the next wave of this lane; the model keeps composing the flat stack/surface/text components unchanged |
| Moving `PrimitiveTone`, `PrimitiveField`, `PrimitiveFieldKind` or the `primitive*` helpers out of `src/primitives/types.ts` | They are shared by four components of the entry; the component contract keeps shared code in the entry's shared module, and moving them per component would duplicate them |
| Moving `projectDecoratedModel`/`resolveDecoratedModelHeading` out of `src/primitives/field-projection.ts` | Pure projection shared by the model and verifiable without a renderer; no program gap names it |
| Changing the projected field semantics (order, tone derivation, label fallback, stringification) | The change is contract alignment; the projection functions stay byte-identical |
| Editing the story or adding a story spec entry | The story already covers both components' inputs and ends with `Dark mode`; the audit note "no story" for row 96 is stale (verified in `evidence/index.md`) |
| Adding catalog entries for `primitives.noUiProperties` or switching the empty-state label to `DcfTranslatePipe` | Pre-existing behavior with its own tests; the key is absent from `src/lib/i18n/data/en.json`/`pt.json`, which is a catalogs gap outside this row's contract gaps (flagged in `REPORT.md`) |
| Editing `roadmap.md` or `evidence/inventory.tsv` | Rows 95/96 are already assigned to this spec; other lanes write the same files and the orchestrator folds the status at close |
| Adding `ChangeDetectionStrategy.OnPush` | Both components already declare it; POLICY 2026-12-16 keeps an existing one and never adds one that is missing |
| Screenshots or capture files | POLICY 2026-12-16: none produced, stored or indexed; the contract gate fails if an image appears in the spec folder |
| Running the app suite, `storybook:build`, `build:lib` or Playwright | Owner test economy: no app consumer imports the entry, the story is untouched and the change is not packaging-visible |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Rows in this spec | Rows 95 and 96 together, two slices | Both are small presentational components, the orchestrator assigned both to this spec, and they share only the entry barrel, the shared types/projection modules and the story - no component file | y (orchestrator binding instruction) |
| Folder layout | `src/primitives/primitive-badge/` and `src/primitives/primitive-model/` | The roadmap states a flat component file is moved into its own `<area>/<name>/` folder by its spec so the six artifacts live together; the folder name is the file base name (row 1 precedent: `src/harness-ui/workspaces/harness-file-preview/`) | n |
| Signals conversion | Convert both components from `@Input`/`ngOnChanges` to `input()`/`computed()` with the same names and defaults | The component skill bans `@Input` and `ngOnChanges`; the port rewrites these files anyway, and the delivered port shape (`src/harness-ui/workspaces/harness-file-preview/`) uses signals. Template bindings keep working | n |
| Class strings | Rebuild the inline CSS as Tailwind utilities with `dark:` pairs in `theme.ts`, keeping the shipped `dcf-primitive-*` hook classes inside the slot strings and dropping the `--dcf-badge-*`/`--dcf-surface-*` custom-property fallbacks | The styling decision of 2026-12-16 makes utilities the vocabulary and keeps an existing `dcf-*` hook for shipped consumers/tests; the off-palette hex gap must close, and no consumer outside the story imports the entry (verified by grep) | n |
| Badge slots | `root`, `label`, `tone` (record over `PrimitiveTone`) | Mirrors the current markup (pill, optional label, tone attribute) and the lib badge theme's color-map shape; every slot and tone is then provable through the DOM | n |
| Model slots | `root`, `divider` | The model's own markup is a host wrapper and the divider rule; the surface, text and badge appearance belongs to the sibling primitives' themes | n |
| Hidden-property fixture | `@hideOn(OperationKeys.CREATE)` on an `@uielement` property | `Model.uiIsHidden` reads the `HIDDEN` metadata that `@hideOn` writes (verified in the installed `@decaf-ts/ui-decorators` overrides), so the drop is provable without an operation context | n |
| Empty-state label | Keep the optional `TranslateService` lookup with the English `No UI properties` fallback and its two tests | Preserves the shipped behavior and its tests; switching to the translate pipe needs catalog keys that do not exist yet (out of scope, flagged) | n |
| Story | No change; the contract gate resolves it and its dark entry | The story already imports the entry barrel, covers both components' inputs and ends with `Dark mode`; a move behind the barrel is transparent | n |
| `saaskit/angular` counterpart | None for both rows | `/home/demerson/development/saaskit/angular/src/primitives` does not exist (checked 2026-12-16); the roadmap records `saaskit: none` for rows 95/96 | y |
| Contract gate | A new `check-primitive-badge-model-contract.mjs` in the spec folder, default mode validating the roadmap assignment and `--contract` validating the code | The program pattern (every spec ships its gate; the roadmap gate audits `ported` rows only, not `in spec` rows) | n |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual or data source binds this change; the contract is defined by the program policy,
the component skill, the styling decision of 2026-12-16 and the roadmap rows.

## Sources

- Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "eh pra seguir com a spec, só saia se eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos stories. passa a lista e segue a spec, 4 lanes por vez".
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 95 and 96, `evidence/inventory.tsv` rows 95 and 96; rows 94 and 97 outside).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and the recorded gate commands; `OnPush` is neither added nor removed; the graph editor is excluded.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme.ts contract, six artifacts, secondary-entry isolation, signals API), `decaf-angular-styling` (palette, dark pairs, OOCSS/utility vocabulary), `decaf-angular-testing` (theme slot proof through the DOM, scoped run), `decaf-angular-storybook` (story location and dark entry).
- Delivered slices of the same shape: `src/harness-ui/workspaces/harness-file-preview/` (theme.ts, every-slot DOM walk, `IDecafComponent`, media-service dark toggle) and `workdocs/ai/specs/.history/entry-component-contract-port-builder-dashboard/` (plan, checks, contract gate, evidence index).
- Current state: `src/primitives/primitive-badge.component.ts` (97 lines; inline template at 24, inline styles at 32, `@Input` at 84/90/96, tones at 56-75); `src/primitives/primitive-model.component.ts` (135 lines; inline template at 33, inline styles at 54, `@Input` at 74/80/86/92, `ngOnChanges` at 114, `resolveEmptyLabel` at 128); `src/primitives/primitive-model.component.spec.ts` (51 lines, 2 tests); `src/primitives/types.ts` (`PrimitiveTone` at 15, `PrimitiveField` at 27, helpers at 50/72/100); `src/primitives/field-projection.ts` (`projectDecoratedModel` at 83, `resolveDecoratedModelHeading` at 115); `src/primitives/public-api.ts` (exports at 10-23); `src/primitives/README.md` (component table at 21-27).
- Story: `src/stories/primitives/primitives.stories.ts` (141 lines; meta title `Libraries/Primitives/Model` at 45, `Default` at 59, `Empty` at 66, `Badge tones` at 88, `Dark mode` at 119), importing both components from `@decaf-ts/for-angular/primitives` at 13-18.
- Contract analogs: `src/lib/components/badge/theme.ts` (`IBadgeTheme`, `as const satisfies`, `Readonly<Record<BadgeColor, string>>` under `light` fill) and `src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.spec.ts:31-37` (`expectSlotRendered`).
- i18n: `primitives.noUiProperties` is absent from `src/lib/i18n/data/en.json` and `pt.json` (grep 2026-12-16); the component's fallback keeps the rendered text today.
- `saaskit/angular` reference checkout: `/home/demerson/development/saaskit/angular/src/primitives` does not exist; roadmap `saaskit: none` for both rows.
