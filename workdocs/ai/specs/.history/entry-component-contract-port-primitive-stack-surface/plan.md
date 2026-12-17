# Entry component contract port — primitives slice: stack and surface

**Approved**: 2026-12-17 - user: "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes"

## Problem

This spec takes roadmap rows 97 (`PrimitiveStackComponent`, `ngx-decaf-primitive-stack`) and 98
(`PrimitiveSurfaceComponent`, `ngx-decaf-primitive-surface`) of the shared
`entry-component-contract-port` inventory, entry `primitives`. Both rows are already assigned to
`entry-component-contract-port-primitive-stack-surface` in `roadmap.md` and
`evidence/inventory.tsv` (other lanes write the same files; this spec does not edit them).

Today both components are flat single files at the entry root:
`src/primitives/primitive-stack.component.ts` (81 lines) and
`src/primitives/primitive-surface.component.ts` (102 lines). Each carries an inline `template` and
inline `styles`, `@Input` properties only, no `@Dynamic()`, no `IDecafComponent` or base directive,
no `theme.ts`, no `.html`, no `.scss` and no spec. The surface also carries off-palette hex
fallbacks in its inline CSS (`#e5e7eb`, `#ffffff`, `#111827`, `#bfdbfe`, `#f8fbff`, `#f9fafb`,
`#6b7280`). Row 97 records the same gap list without the hex. `PrimitiveTextComponent` (row 99) is
the sibling still flat and stays outside this spec.

The cost is a contract that reads as delivered but is not: neither component can carry the six
artifact contract, its classes live in inline styles no test can read, both are untested (a later
change to either breaks `PrimitiveModelComponent` silently), and the surface's off-palette hex
breaks the palette rule of 2026-12-16. When this ships, each component has its own folder with
`theme.ts`, external template and stylesheet, a spec that proves every theme slot and every tone
through the rendered DOM, a README, `@Dynamic()` and the `IDecafComponent` surface; the entry
barrel exports the same classes under the same selectors and inputs; and
`PrimitiveModelComponent`, which composes both, keeps its behavior and its 11-test spec
byte-identical.

## Shape

Both components are small and share no component file; they share the entry barrel, the entry's
`types.ts` and the story, which this spec touches or reads but does not duplicate. The shipped
selectors, input names and defaults stay the same; the only additions are the standard
`IDecafComponent` members. Two slices of one spec: S1 the stack, S2 the surface plus the model
preservation and the shared gates.

1. `src/primitives/primitive-stack/` (new) holds the stack's six artifacts:
   `primitive-stack.component.ts`, `primitive-stack.component.html`,
   `primitive-stack.component.scss`, `theme.ts`, `primitive-stack.component.spec.ts` and
   `README.md`. The flat `src/primitives/primitive-stack.component.ts` is deleted.
2. `src/primitives/primitive-surface/` (new) holds the surface's six artifacts with the same
   names. The flat `src/primitives/primitive-surface.component.ts` is deleted.
3. `src/primitives/public-api.ts` (exists) re-exports both classes from the new folder paths; the
   exported symbol names, selectors and inputs stay the same.
4. `src/primitives/primitive-model/primitive-model.component.ts` (exists) keeps its behavior
   byte-identical: only the two import lines that reference the moved modules change
   (`./../primitive-stack.component` and `./../primitive-surface.component`).
5. `src/primitives/types.ts` (exists) stays the entry's shared types module (`PrimitiveTone`,
   `PrimitiveField`, `primitiveKindForTag`, `primitiveTextOf`, `primitiveToneOf`) and
   `src/primitives/field-projection.ts` (exists) stays the pure projection module; both keep the
   byte-identical file they have at the base commit.
6. `src/stories/primitives/primitives.stories.ts` (exists) keeps importing the entry barrel and
   keeps its `Surface and stack` and `Dark mode` entries; no story edit is planned.
7. `src/primitives/primitive-text.component.ts` (exists, row 99) stays flat and untouched;
   `src/primitives/primitive-badge/` and `src/primitives/primitive-model/` (both delivered in rows
   95/96) are read-only in this spec.

```mermaid
flowchart LR
    A["src/primitives/primitive-stack/ (new)"] --> B["src/primitives/public-api.ts (exists)"]
    C["src/primitives/primitive-surface/ (new)"] --> B
    D["src/primitives/primitive-model/primitive-model.component.ts (exists)"] --> A
    D --> C
    D --> E["src/primitives/types.ts (exists)"]
    D --> F["src/primitives/field-projection.ts (exists)"]
    D --> G["src/primitives/primitive-text.component.ts (exists)"]
    H["src/stories/primitives/primitives.stories.ts (exists)"] --> B
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `PrimitiveStackComponent` keeps `direction` (default `'column'`), `gap` (default `'0.375rem'`), `align` (default `'stretch'`), `justify` (default `'flex-start'`) and `wrap` (default `false`) and keeps binding them on the flex element; `PrimitiveSurfaceComponent` keeps `title`, `subtitle` and `tone` (default `'neutral'`) and keeps the `data-tone` attribute. Both convert `@Input` to `input()` with the same names and defaults, add the `IDecafComponent` members (`className`, `elementClass`, `uid`, `locale`, `refreshing`, `enableDarkMode`) and `@Dynamic()` |
| stored data | nothing to migrate - both components render caller-supplied values and classes; no persisted shape moves |
| readers | `src/primitives/public-api.ts` exports the same symbols from the new module paths; the story and any consumer keep importing `@decaf-ts/for-angular/primitives`; `PrimitiveModelComponent` keeps its template, members and spec, and only its two import paths change; the model spec's `.dcf-primitive-stack`, `.dcf-primitive-surface`, `.dcf-primitive-surface__title` and `.dcf-primitive-surface__subtitle` selectors keep matching because those shipped hook classes stay inside the theme slot strings |

Data: none - the change moves class strings, markup and types between modules; it reads and writes
no stored data.

## Surface

None - nothing consumed outside changes shape: the selectors `ngx-decaf-primitive-stack` and
`ngx-decaf-primitive-surface`, the inputs and their defaults, the `data-tone` attribute and the
exported class names stay the same. The only additions are the standard `IDecafComponent` inputs
(`className`, `uid`, `locale`, `refreshing`, `enableDarkMode`) and `elementClass`; the only
internal change is the module path the barrel re-exports from.

## Landing

None - no persisted schema, no new dependency and no external consumer binds to the deep module
file; `@decaf-ts/for-angular/primitives` keeps exporting the same symbols, and the two component
modules stay internal to the entry.

## Criteria

### S1: stack contract (P1)

`PrimitiveStackComponent` reaches the component contract folder with a theme that is proven through
the rendered DOM, without changing its selector, inputs, defaults or rendered layout behavior.

**Acceptance Criteria**

1. The system SHALL place the stack at `src/primitives/primitive-stack/` with the six artifacts (`primitive-stack.component.ts`, `primitive-stack.component.html`, `primitive-stack.component.scss`, `theme.ts`, `primitive-stack.component.spec.ts`, `README.md`), SHALL delete `src/primitives/primitive-stack.component.ts`, and `src/primitives/public-api.ts` SHALL export `PrimitiveStackComponent` from `./primitive-stack/primitive-stack.component`.
2. The stack `theme.ts` (module `primitives/primitive-stack/theme`) SHALL export `IPrimitiveStackTheme` and `primitiveStackTheme` declared `as const satisfies IPrimitiveStackTheme` with exactly the slot `root`, and the `root` slot SHALL carry the shipped `dcf-primitive-stack` hook class plus the flex layout utilities `flex` and `min-w-0`.
3. The component SHALL keep the selector `ngx-decaf-primitive-stack`, `ChangeDetectionStrategy.OnPush`, `@Dynamic()`, the `templateUrl`/`styleUrl` pair and the signal inputs `direction` (default `'column'`), `gap` (default `'0.375rem'`), `align` (default `'stretch'`), `justify` (default `'flex-start'`) and `wrap` (default `false`); it SHALL implement `IDecafComponent` with `className`, `elementClass`, `uid`, `locale`, `refreshing` and `enableDarkMode`, SHALL render `elementClass` on the flex element, SHALL keep the `flex-direction`, `gap`, `align-items`, `justify-content` and `flex-wrap` bindings on that element, and SHALL apply the dark-palette class from `NgxMediaService.isDarkModeSignal()` through `toggleClass`.
4. The stack `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values, zero functional colour literals, zero `color-mix` literals, no inline template or styles metadata, no host class metadata and no relative `src/lib` import; the `.scss` SHALL carry only the `:host` display rule.
5. The stack spec SHALL prove the `root` slot through the rendered DOM with `expectSlotRendered` reading `primitiveStackTheme` (never a hardcoded class string), the five input defaults, each input reaching the flex element (`direction` both values, `gap`, `align-items`, `justify-content`, `wrap` both values), the `IDecafComponent` members through `isSignal` plus `className` merged into the root slot, and the dark-palette toggle; the README SHALL carry What it is, Consumer API, Gotchas and Spec sections, with the Spec section naming the scoped include glob `**/primitive-stack.component.spec.ts`.

### S2: surface contract, model preservation and gates (P1)

`PrimitiveSurfaceComponent` reaches the same contract folder, `PrimitiveModelComponent` keeps its
behavior byte-identical, and the shared roadmap and mechanical gates are green at the reviewed
HEAD.

**Acceptance Criteria**

6. The system SHALL place the surface at `src/primitives/primitive-surface/` with the six artifacts (`primitive-surface.component.ts`, `primitive-surface.component.html`, `primitive-surface.component.scss`, `theme.ts`, `primitive-surface.component.spec.ts`, `README.md`), SHALL delete `src/primitives/primitive-surface.component.ts`, and `src/primitives/public-api.ts` SHALL export `PrimitiveSurfaceComponent` from `./primitive-surface/primitive-surface.component`.
7. The surface `theme.ts` (module `primitives/primitive-surface/theme`) SHALL export `IPrimitiveSurfaceTheme` and `primitiveSurfaceTheme` declared `as const satisfies IPrimitiveSurfaceTheme` with exactly the slots `root`, `tone`, `header`, `title` and `subtitle`, where `tone` is `Readonly<Record<PrimitiveTone, string>>` covering `neutral`, `accent`, `success`, `warning`, `danger` and `muted`; the slot strings SHALL keep the shipped `dcf-primitive-surface`, `dcf-primitive-surface__header`, `dcf-primitive-surface__title` and `dcf-primitive-surface__subtitle` hook classes.
8. The component SHALL keep the selector `ngx-decaf-primitive-surface`, `OnPush`, `@Dynamic()` and the `templateUrl`/`styleUrl` pair; `title` and `subtitle` SHALL be optional signal inputs, `tone` a signal defaulting to `'neutral'`; the template SHALL keep the `[attr.data-tone]` attribute, the header gate on `title() || subtitle()`, the title gate and the subtitle gate; the component SHALL implement `IDecafComponent` with the six members, SHALL render `elementClass` on the surface element and SHALL apply the `NgxMediaService` dark toggle.
9. The surface spec SHALL prove every theme slot and every tone of `primitiveSurfaceTheme` through the rendered DOM with `expectSlotRendered` reading the theme constant (never a hardcoded class string), the header absent when both texts are empty, title-only and subtitle-only states, the default `tone`, the `IDecafComponent` members and the dark-palette toggle; the README SHALL carry What it is, Consumer API, Gotchas and Spec sections, with the Spec section naming the scoped include glob `**/primitive-surface.component.spec.ts`.
10. The system SHALL keep `PrimitiveModelComponent` behavior byte-identical: only the two import lines that reference the moved modules SHALL differ from the base commit `abba34bc`, its template, members and `src/primitives/primitive-model/primitive-model.component.spec.ts` SHALL stay byte-identical to that commit, and the model spec SHALL stay green with its 11 tests.
11. The system SHALL keep `src/stories/primitives/primitives.stories.ts` byte-identical to the base commit, and the story SHALL still resolve both components through the `Surface and stack` and `Dark mode` entries under `src/stories/primitives/`.
12. The shared roadmap SHALL keep rows 97 and 98 reading `in spec entry-component-contract-port-primitive-stack-surface` in `roadmap.md` and `evidence/inventory.tsv` with rows 96 and 99 outside the spec, and at the reviewed HEAD `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and `node workdocs/ai/specs/features/entry-component-contract-port-primitive-stack-surface/check-primitive-stack-surface-contract.mjs` SHALL exit 0 in default mode and in `--contract` mode.
13. The single scoped run SHALL pass the stack, surface and model specs in one command with three `--include` globs, and `rtk proxy npm run lint`, `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` SHALL pass; the app suite, `npm run storybook:build` and `npm run build:lib` stay outside this change (no app consumer, no story edit, not packaging-visible), and no screenshot SHALL be produced or stored.

## Out of scope

| Excluded | Why |
| --- | --- |
| Row 99 (`PrimitiveTextComponent`) and row 100 (slots outlet) | They belong to the next wave of this lane; the text primitive stays flat and untouched, and the flat text/stack/surface trio the model composes keeps its other member unchanged |
| Moving `PrimitiveTone`, `PrimitiveField`, `PrimitiveFieldKind` or the `primitive*` helpers out of `src/primitives/types.ts` | They are shared by four components of the entry; the component contract keeps shared code in the entry's shared module, and moving them per component would duplicate them |
| Changing the model projection or heading behavior | The model is a consumer here; `projectDecoratedModel` and `resolveDecoratedModelHeading` stay byte-identical and its spec stays unchanged |
| Editing the story or adding a story spec entry | The story already renders both components (`Surface and stack`, `Dark mode`) and imports them from the entry barrel; a move behind the barrel is transparent |
| Converting the stack layout inputs to Tailwind class maps | `gap`, `align` and `justify` accept free caller CSS values; a class map would change the public API, while the shipped dynamic bindings are the repository's own pattern for caller-sized geometry |
| Editing `roadmap.md` or `evidence/inventory.tsv` | Rows 97/98 are already assigned to this spec; other lanes write the same files and the orchestrator folds the status at close |
| Adding `ChangeDetectionStrategy.OnPush` | Both components already declare it; POLICY 2026-12-16 keeps an existing one and never adds one that is missing |
| Screenshots or capture files | POLICY 2026-12-16: none produced, stored or indexed; the contract gate fails if an image appears in the spec folder |
| Running the app suite, `storybook:build`, `build:lib` or Playwright | Owner test economy: no app consumer imports the entry, the story is untouched and the change is not packaging-visible |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Rows in this spec | Rows 97 and 98 together, two slices, stack first | Both are small presentational components, the dispatch assigned both to this spec, and they share only the entry barrel, the shared types/projection modules and the story - no component file | y (orchestrator binding instruction) |
| Folder layout | `src/primitives/primitive-stack/` and `src/primitives/primitive-surface/` | The roadmap states a flat component file is moved into its own `<area>/<name>/` folder by its spec so the six artifacts live together; the folder name is the file base name (rows 95/96 precedent) | n |
| Signals conversion | Convert both components from `@Input` to `input()` with the same names and defaults | The component skill bans `@Input`; the port rewrites these files anyway, and the delivered port shape (`primitive-badge`, `primitive-model`) uses signals. Template bindings keep working | n |
| Stack slots | `root` only | The stack's own markup is one wrapper element; direction, gap, align, justify and wrap are caller values bound as style properties, not a class map, so the theme carries the base layout classes and the kept hook | n |
| Stack layout bindings | Keep the dynamic `[style.flex-direction]`, `[style.gap]`, `[style.align-items]`, `[style.justify-content]` and `[style.flex-wrap]` bindings on the flex element | Free caller CSS values cannot be expressed as a fixed class map without changing the public API; the repository binds caller-sized geometry the same way (`icon`, `progress`, `offcanvas`) | n |
| Surface slots | `root`, `tone` (record over `PrimitiveTone`), `header`, `title`, `subtitle` | Mirrors the current markup (section, header, title, subtitle) and the lib badge theme's color-map shape; every slot and tone is then provable through the DOM | n |
| Surface tone fills | Every tone gets a palette fill; `neutral` equals the current base look, `accent` maps to the `primary` family, `muted` to the gray surface, and `success`/`warning`/`danger` get the same semantic fills the badge ships | The theme contract forces every `PrimitiveTone` member to be covered with an inspectable class string; today only `accent` and `muted` were styled, so the other tones gain a fill - a visual superset of the shipped behavior, with no API change | n |
| Shipped hook classes | Keep `dcf-primitive-stack`, `dcf-primitive-surface`, `dcf-primitive-surface__header`, `dcf-primitive-surface__title` and `dcf-primitive-surface__subtitle` inside the slot strings | The untouched model spec queries the stack and the surface title/subtitle hooks (`primitive-model.component.spec.ts` at 165, 203-205, 257), so they are live selectors a consumer already relies on | y |
| Model preservation | The model changes only its two import paths; its component body and its spec stay byte-identical to `abba34bc` | The dispatch requires the model behavior byte-identical; the contract gate proves it by diffing both files against the base commit | y (dispatch instruction) |
| Story | No change; the contract gate resolves it and its dark entry | The story already renders both components and imports the entry barrel; a move behind the barrel is transparent | n |
| `saaskit/angular` counterpart | None for both rows | `/home/demerson/development/saaskit/angular/src/primitives` does not exist (checked 2026-12-17); the roadmap records `saaskit: none` for rows 97/98 | y |
| Contract gate | A new `check-primitive-stack-surface-contract.mjs` in the spec folder, default mode validating the roadmap assignment and `--contract` validating the code, the model preservation and the story | The program pattern (every spec ships its gate; the roadmap gate audits `ported` rows only, not `in spec` rows) | n |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual or data source binds this change; the contract is defined by the program policy,
the component skill, the styling decision of 2026-12-16 and the roadmap rows.

## Sources

- Owner decision (verbatim, as relayed with this planning task): "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes".
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 97 and 98, `evidence/inventory.tsv` rows 97 and 98; rows 96 and 99 outside).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and the recorded gate commands; `OnPush` is neither added nor removed; the graph editor is excluded.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme.ts contract, six artifacts, secondary-entry isolation, signals API), `decaf-angular-styling` (palette, dark pairs, OOCSS/utility vocabulary), `decaf-angular-testing` (theme slot proof through the DOM, scoped run), `decaf-angular-storybook` (story location and dark entry).
- Delivered slices of the same shape in this entry: `src/primitives/primitive-badge/` and `src/primitives/primitive-model/` (theme.ts class maps, `expectSlotRendered` walk, `IDecafComponent`, media-service dark toggle, folder READMEs) and their archived spec `workdocs/ai/specs/.history/entry-component-contract-port-primitive-badge-model/`.
- Current state: `src/primitives/primitive-stack.component.ts` (81 lines; inline template at 26-37, inline styles at 38-48, `@Input` at 55/61/67/73/79); `src/primitives/primitive-surface.component.ts` (102 lines; inline template at 27-43, inline styles at 44-81 with the off-palette hex at 52-55/58-59/62/77, `@Input` at 88/94/100); `src/primitives/public-api.ts` (stack export at 12, surface export at 13); `src/primitives/types.ts` (`PrimitiveTone` at 15); `src/primitives/README.md` (component table at 21-27).
- Model consumer: `src/primitives/primitive-model/primitive-model.component.ts` (stack import at 20, surface import at 21, template use at `primitive-model.component.html:1-7`); its spec `src/primitives/primitive-model/primitive-model.component.spec.ts` (11 tests at 119-253; `.dcf-primitive-stack` at 165; `.dcf-primitive-surface__title` at 203/257; `__subtitle` at 204; `.dcf-primitive-surface` and `data-tone` at 205).
- Story: `src/stories/primitives/primitives.stories.ts` (entry import at 13-18, meta title `Libraries/Primitives/Model` at 45, `Surface and stack` at 103-116 using both components, `Dark mode` at 119-141 using the stack), the only importer of `@decaf-ts/for-angular/primitives` outside the entry (grep 2026-12-17).
- Contract analog: `src/primitives/primitive-badge/theme.ts` (`IBadgeTheme`-style `as const satisfies`, shipped hooks inside the slot strings) and its spec's `expectSlotRendered` at 12-18.
- `saaskit/angular` reference checkout: `/home/demerson/development/saaskit/angular/src/primitives` does not exist; roadmap `saaskit: none` for both rows.
