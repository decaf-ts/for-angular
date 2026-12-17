# Entry component contract port — primitive text and storyboard tutorial

**Approved**: 2026-12-17 - user: "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows **99** (`PrimitiveTextComponent`, `ngx-decaf-primitive-text`) and
**137** (`DcfStoryboardTutorialComponent`, `ngx-decaf-storyboard-tutorial`) of the shared
`entry-component-contract-port` inventory. Both rows are already assigned to
`entry-component-contract-port-primitive-text-storyboard` in `roadmap.md` and
`evidence/inventory.tsv` (other lanes write those files; this spec does not edit them).

- `PrimitiveTextComponent` is the last flat primitive of the `primitives` entry:
  `src/primitives/primitive-text.component.ts` (106 lines; inline `template` at 24-36, inline
  `styles` at 38-79, `@Input` only at 87/93/99/105). It has no `theme.ts`, no `.html`, no `.scss`,
  no spec, no README, no `@Dynamic()` and no `IDecafComponent`/base, and its inline styles carry
  off-palette hex (`#6b7280`, `#2563eb`, `#15803d`, `#b45309`, `#b91c1c`). Rows 95-98 delivered the
  same contract shape for the sibling primitives (`primitive-badge/`, `primitive-model/`,
  `primitive-stack/`, `primitive-surface/`); the text primitive is the remaining gap and the story
  of the entry renders it (`TextTones`), while `PrimitiveModelComponent` composes it in its
  `@default` and empty-state branches.
- `DcfStoryboardTutorialComponent` already carries the six artifacts
  (`src/storyboard/components/storyboard-tutorial/`) with `@Dynamic()`, `IDecafComponent`,
  `theme.ts` (hook classes, not a visual class map), a 51-test spec and a README. Its two
  remaining gaps are visual: the component SCSS keeps four off-palette hex values as CSS-variable
  fallbacks (`#111827` at 223/275, `#5b2ecc` at 265, `#030712` at 270, `#f3f4f6` at 274), and the
  story `src/stories/storyboard/storyboard-tutorial.stories.ts` (982 lines, 18 story exports) has
  no closing `Dark mode` story.
- `#5b2ecc` is this library's own primary default (`--dcf-color-primary`, `src/assets/tailwind.theme.css:24`),
  not a foreign colour: the component skill sanctions `var(--dcf-color-primary, #5b2ecc)` as the
  raw-value-with-local-fallback pattern. It stays as that fallback; the three gray hexes are
  redundant fallbacks of Tailwind runtime tokens and are removed.
- The `saaskit/angular` counterpart of the storyboard entry carries the same four hexes and no
  dark story (checked 2026-12-17), so there is no partial migration to carry over. The primitives
  counterpart does not exist (`/home/demerson/development/saaskit/angular/src/primitives` absent),
  matching the roadmap's `saaskit: none`.

When this ships, `PrimitiveTextComponent` lives in its own contract folder with the six artifacts,
a palette-only `theme.ts`, the signals API, `IDecafComponent`, `@Dynamic()` and a spec that proves
every theme slot through the rendered DOM; its consumer `PrimitiveModelComponent` keeps its
behaviour byte-identical apart from one import line, and the primitives story stays untouched. The
storyboard tutorial loses its redundant off-palette gray fallbacks and gains the closing
`Dark mode` story, which enters dark through `enterDarkMode()` and carries the in-canvas theme
toggle. No behaviour, selector or input changes in either component.

## Shape

The reshape reuses the contract pattern delivered by the sibling primitives and the repository's
canonical dark-story pattern. One component file moves; one stylesheet loses redundant fallbacks;
one story gains its closing dark entry and two READMEs state the result.

1. `src/primitives/primitive-text/` (new) — the text primitive's six artifacts:
   `primitive-text.component.ts`, `primitive-text.component.html`,
   `primitive-text.component.scss`, `theme.ts`, `primitive-text.component.spec.ts` and `README.md`.
   The flat `src/primitives/primitive-text.component.ts` is deleted.
2. `src/primitives/primitive-text/theme.ts` (new) — `IPrimitiveTextTheme` +
   `primitiveTextTheme` (`as const satisfies`) with slots `root`, `label`, `value`, `strong` and
   `tone` (`Readonly<Record<PrimitiveTone, string>>`), plus the `PrimitiveTextVariant` type. Every
   slot string keeps its shipped `dcf-primitive-text*` hook inside the class string.
3. `src/primitives/public-api.ts` (exists) — the text export line repoints to
   `./primitive-text/primitive-text.component`; same exported symbol.
4. `src/primitives/primitive-model/primitive-model.component.ts` (exists) — only the import line
   of the text primitive changes (`./../primitive-text.component` →
   `./../primitive-text/primitive-text.component`); its template, members and spec stay
   byte-identical to the base commit `89c017af`.
5. `src/stories/primitives/primitives.stories.ts` (exists) — stays byte-identical to the base; it
   imports the entry barrel, so the move behind the barrel is transparent.
6. `src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.scss` (exists) —
   the `#111827`, `#030712` and `#f3f4f6` fallbacks are removed; the `--color-gray-*` tokens stay,
   the `var(--dcf-color-primary, #5b2ecc)` fallback stays, every rule and `color-mix` expression
   stays otherwise identical.
7. `src/stories/storyboard/storyboard-tutorial.stories.ts` (exists) — gains the closing
   `DarkMode` story (alias `Dark mode`) using `enterDarkMode()` and
   `darkModeTemplate(..., { frame: false })` with a running placement scenario, and the docs
   matrix gains its row; the 18 existing stories keep their names and args. The meta imports the
   theme-toggle component.
8. `src/storyboard/components/storyboard-tutorial/README.md` (exists) — the story bullet names the
   dark entry and the Gotchas record the palette rule (no gray hex fallbacks; `#5b2ecc` stays as
   the sanctioned primary fallback).
9. out: unchanged selectors `ngx-decaf-primitive-text` and `ngx-decaf-storyboard-tutorial`,
   unchanged inputs and defaults on both components, unchanged rendered hooks
   (`dcf-primitive-text`, `__label`, `__value`, `__value--strong`), no dependency change.

```mermaid
flowchart LR
    A["src/primitives/primitive-text/ (new)"] --> B["src/primitives/public-api.ts (exists)"]
    B --> C["src/stories/primitives/primitives.stories.ts (exists, untouched)"]
    D["src/primitives/primitive-model/primitive-model.component.ts (exists, import only)"] --> A
    D --> E["src/primitives/types.ts (exists, untouched)"]
    F["src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.scss (exists, palette fallbacks removed)"] --> G["src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.ts (exists, untouched)"]
    H["src/stories/storyboard/storyboard-tutorial.stories.ts (exists, +Dark mode)"] --> G
    H --> I["src/stories/utils/dark-mode.ts (exists, enterDarkMode/darkModeTemplate)"]
    H --> J["src/lib/components/utils/theme-toggle/theme-toggle-button.component.ts (exists)"]
    F --> K["src/assets/tailwind.theme.css (exists, --color-gray-* and --dcf-color-primary tokens)"]
    L["src/storyboard/components/storyboard-tutorial/README.md (exists, updated)"] --> G
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none — both components are presentational; the text primitive renders caller strings, the tutorial renders a caller scenario; no term changes meaning |
| stored data | nothing to migrate — no persisted shape, route or service is touched; the tutorial's sessionStorage snapshot stays as it is |
| readers | `src/primitives/public-api.ts` exports the same symbols from the new module path; `PrimitiveModelComponent` changes one import line and keeps its template, members and spec; the primitives story and any consumer keep importing `@decaf-ts/for-angular/primitives`; the model spec's `.dcf-primitive-text__value` queries (67, 169) keep matching because the hook stays inside the value slot string; the storyboard story keeps its title and 19 stories and gains one |

Data: none - the change moves class strings, markup and types between modules, removes redundant
CSS fallbacks and adds a story; nothing reads or writes stored data.

## Surface

None - nothing consumed outside changes shape: the selectors `ngx-decaf-primitive-text` and
`ngx-decaf-storyboard-tutorial`, every input and default, the `data-tone` attribute, the rendered
hook classes, the entry barrels and every existing story name stay identical. The additions are
the standard `IDecafComponent` members on the text primitive (as in its delivered siblings), one
story export and one docs-matrix row.

## Landing

None - no persisted schema, no new dependency, no route and no external consumer binds to the deep
module file; `@decaf-ts/for-angular/primitives` keeps exporting the same symbols, and the text
module stays internal to the entry.

## Criteria

### S1: primitive text contract and consumer preservation (P1)

`PrimitiveTextComponent` reaches the component contract folder with a theme proven through the
rendered DOM, without changing its selector, inputs, defaults or rendered markup behaviour.

**Acceptance Criteria**

1. The system SHALL place the text primitive at `src/primitives/primitive-text/` with the six artifacts (`primitive-text.component.ts`, `primitive-text.component.html`, `primitive-text.component.scss`, `theme.ts`, `primitive-text.component.spec.ts`, `README.md`), SHALL delete `src/primitives/primitive-text.component.ts`, and `src/primitives/public-api.ts` SHALL export `PrimitiveTextComponent` from `./primitive-text/primitive-text.component`.
2. The text `theme.ts` (module `primitives/primitive-text/theme`) SHALL export `IPrimitiveTextTheme` and `primitiveTextTheme` declared `as const satisfies IPrimitiveTextTheme` with exactly the slots `root`, `label`, `value`, `strong` and `tone`, where `tone` is `Readonly<Record<PrimitiveTone, string>>` covering `neutral`, `accent`, `success`, `warning`, `danger` and `muted`; the slot strings SHALL keep the shipped `dcf-primitive-text`, `dcf-primitive-text__label`, `dcf-primitive-text__value` and `dcf-primitive-text__value--strong` hook classes, and SHALL also export the `PrimitiveTextVariant` type (`'text' | 'code' | 'strong'`).
3. The component SHALL keep the selector `ngx-decaf-primitive-text`, `ChangeDetectionStrategy.OnPush`, the `templateUrl`/`styleUrl` pair and the signal inputs `label` (optional), `value` (default `''`), `tone` (default `'neutral'`) and `variant` (default `'text'`); it SHALL declare `@Dynamic()`, SHALL implement `IDecafComponent` with `className`, `elementClass`, `uid`, `locale`, `refreshing` and `enableDarkMode`, SHALL render `elementClass` on the root element, SHALL keep the `[attr.data-tone]` attribute, the label gate, the `code` branch and the `strong` class branch, and SHALL apply the `NgxMediaService.isDarkModeSignal()` dark-palette class through `toggleClass`.
4. The text `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values, zero functional colour literals, zero `color-mix` literals, no inline template or styles metadata, no host class metadata and no relative `src/lib` import; the `.scss` SHALL carry only the `:host` display rule.
5. The text spec SHALL prove the `root`, `label`, `value` and `strong` slots through the rendered DOM with `expectSlotRendered` reading `primitiveTextTheme` (never a hardcoded class string), the four input defaults, the label gate (absent, empty, present), the `code` variant rendering a `code` element and no `strong` class, the `strong` variant adding the strong slot, every tone through `[data-tone]` plus the class walk of the five filled tones, the `IDecafComponent` members through `isSignal` plus `className` merged into the root, and the dark-palette toggle; the README SHALL carry What it is, Consumer API, Gotchas and Spec sections, with the Spec section naming the scoped include glob `**/primitive-text.component.spec.ts`.
6. The system SHALL keep `PrimitiveModelComponent` behaviour byte-identical to `89c017af`: only its text-primitive import line SHALL differ, and its template and `src/primitives/primitive-model/primitive-model.component.spec.ts` SHALL stay byte-identical with its 11 tests green; `src/stories/primitives/primitives.stories.ts`, `src/primitives/types.ts`, `src/primitives/field-projection.ts` and `src/primitives/README.md` SHALL stay byte-identical to `89c017af`.

### S2: storyboard palette, dark story and shared gates (P1)

`DcfStoryboardTutorialComponent` loses its redundant off-palette fallbacks, its story gains the
closing dark entry, and the shared roadmap and mechanical gates are green at the reviewed HEAD.

**Acceptance Criteria**

7. The system SHALL keep the storyboard stylesheet `src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.scss` free of `#111827`, `#030712` or `#f3f4f6`, SHALL keep every `--color-gray-*` token reference, SHALL keep `#5b2ecc` only inside the `var(--dcf-color-primary, #5b2ecc)` fallback, SHALL introduce no other colour value, and SHALL keep every rule, selector and `color-mix` expression otherwise unchanged.
8. The storyboard story SHALL add the closing `DarkMode` export (alias `Dark mode`) with `decorators: [enterDarkMode()]`, rendering the tutorial host through `darkModeTemplate(..., 'Storyboard tutorial', { frame: false })` with `placementScenario()` and `autoStart` on, and the story meta SHALL import `DcfThemeToggleButtonComponent`; the docs matrix SHALL gain its `DarkMode` row; the 18 existing story exports (`Placements`, `TimeoutCompletion`, `ClickAction`, `InputAction`, `KeysAction`, `DragAction`, `MinTimeFloor`, `CombinedCompletion`, `AutoStart`, `ManualStart`, `PersistEnabled`, `PersistDisabled`, `CustomFocusStrategy`, `CustomMessageStrategy`, `CustomLabels`, `OutputsLifecycle`, `ComplexWalkthrough`, `AbortFlow`) SHALL keep their names and args.
9. The storyboard component `.ts`, its service, engine, completion, focus, message and types modules, and its five specs SHALL stay byte-identical to `89c017af`; the folder README SHALL name the dark story in its Specs and story section and record the palette rule in Gotchas.
10. The system SHALL ship `check-primitive-text-storyboard-contract.mjs` in the spec folder: default mode SHALL validate that roadmap rows 99 and 137 read `in spec entry-component-contract-port-primitive-text-storyboard` in `roadmap.md` and `evidence/inventory.tsv`, with rows 98 and 138 outside; `--contract` mode SHALL validate the text contract of AC 1-5, the consumer preservation of AC 6, the storyboard palette and dark story of AC 7-9, and SHALL fail when an image file appears under the spec folder.
11. The single scoped unit run SHALL pass the text, model and storyboard tutorial component specs (the command is the `Run unit-lane` line of `checks.md`), and `rtk proxy npm run lint`, `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` SHALL pass.
12. The story change SHALL be proven by the Storybook build: `npm run storybook:build` SHALL exit 0 at the reviewed HEAD, and `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` plus the new contract gate SHALL exit 0 in both modes; no screenshot SHALL be produced or stored.

## Out of scope

| Excluded | Why |
| --- | --- |
| Reshaping the storyboard tutorial into a visual `theme.ts` class map | Its `theme.ts` holds the stable `dcf-*` hook selectors and its styling lives in the component SCSS under the `ViewEncapsulation.None` exception its README documents; the row names only the palette hex and the missing dark story, and the port contract does not require a second styling model |
| Rewriting the storyboard story in the canonical meta shape | The dispatch asks for the missing dark story only; the existing 19 stories and the host keep their behavior, and the storybook skill forbids dropping carried content in a format rewrite |
| Restyling the storyboard story's mock app (its inline host styles) | It is story-local mock markup, not component styling; the row audits the component SCSS, and the dark story proves the overlay/bubble palette that the component owns |
| Adding text coverage to the primitives story dark entry | The dispatch requires the text primitive's consumers byte-identical and the row does not record a dark-story gap; the entry's `Dark mode` story already exists and the text `dark:` pairs are proven by the theme-slot assertions |
| Moving `PrimitiveTone`, `PrimitiveField` or the `primitive*` helpers out of `src/primitives/types.ts` | They are shared by four components of the entry; the component contract keeps shared code in the entry's shared module |
| Editing `roadmap.md` or `evidence/inventory.tsv` | Rows 99/137 are already assigned to this spec; other lanes write the same files and the orchestrator folds the status at close |
| Adding `ChangeDetectionStrategy.OnPush` to the storyboard tutorial | It already declares it; POLICY 2026-12-16 keeps an existing one and never adds one that is missing |
| Screenshots or capture files | POLICY 2026-12-16: none produced, stored or indexed; the contract gate fails if an image appears in the spec folder |
| `npm run build:lib` | Not packaging-visible: the primitives entry keeps its export names and the storyboard entry is untouched; the text module path is internal to the barrel |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Rows in this spec | Rows 99 and 137 together, two slices, primitive text first | The dispatch assigned both to this spec and they share no component file; the text slice carries the larger reshape and lands first so the model consumer compiles early | y (orchestrator binding instruction) |
| Folder layout | `src/primitives/primitive-text/` | The roadmap states a flat component file is moved into its own `<area>/<name>/` folder by its spec so the six artifacts live together; rows 95-98 are the precedent | n |
| Signals conversion | Convert the text primitive from `@Input` to `input()` with the same names and defaults | The component skill bans `@Input`; the port rewrites the file anyway and the delivered siblings use signals with identical names and defaults | n |
| Text slots | `root`, `label`, `value`, `strong`, `tone` (record over `PrimitiveTone`) | Mirrors the shipped markup (root wrapper, optional label, value span or code, strong class, `data-tone` colouring) and the badge/surface theme shape, so every slot and tone is provable through the DOM | n |
| Text tone fills | `accent` maps to the `primary` family, `success`/`warning`/`danger` to the `success`/`warning`/`error` families, `muted` to gray, `neutral` = base look (empty string) | The delivered badge and surface themes use the same families and `PrimitiveTone` names; the current `#2563eb` accent is the secondary/info token, and keeping it would make `accent` mean two different families across the entry's primitives | n |
| Shipped hooks | Keep `dcf-primitive-text`, `dcf-primitive-text__label`, `dcf-primitive-text__value` and `dcf-primitive-text__value--strong` inside the slot strings | The untouched model spec queries `.dcf-primitive-text__value` (67, 169), so they are live selectors a consumer already relies on | y |
| Model preservation | The model changes only its one import line; its component body, template and spec stay byte-identical to `89c017af` | The dispatch requires the text primitive's consumers byte-identical; the contract gate proves it by diffing against the base commit | y (dispatch instruction) |
| Primitives story | No change; the contract gate resolves it byte-identical to `89c017af` | The story imports the entry barrel and already renders the text primitive in `TextTones`; a move behind the barrel is transparent | n |
| Storyboard `#5b2ecc` | Keep it as the `var(--dcf-color-primary, #5b2ecc)` local fallback; remove only the three gray hex fallbacks | The dispatch states `#5b2ecc` is our own primary token, and the component skill sanctions exactly this raw-value-with-local-fallback pattern; the gray fallbacks duplicate Tailwind runtime tokens the stylesheet already reads | y (dispatch instruction) |
| Storyboard dark story | Closing `DarkMode` with `enterDarkMode()` + `darkModeTemplate(..., { frame: false })`, a running placement scenario (`placementScenario()`, `autoStart`) and the theme-toggle import | The storybook skill's canonical closing story; the tutorial is a full-viewport overlay, so the full-bleed layout applies, and the placement scenario renders the bubble plus overlay the dark rules target | n |
| Storyboard storyboard spec | No new spec; the 51-test component spec is the pin and stays unchanged | The SCSS change is styling with no spec-observable behavior; the story is proven by `storybook:build` and the mechanical gate | n |
| `saaskit/angular` counterpart | The storyboard counterpart has the same four hexes and no dark story, so nothing is carried from it; the primitives counterpart does not exist | Checked 2026-12-17; roadmap records `saaskit: none` for row 99 and the counterpart path for row 137 | y |
| Contract gate | A new `check-primitive-text-storyboard-contract.mjs` in the spec folder, default mode validating the roadmap assignment and `--contract` validating code, preservation, palette and story | The program pattern (every spec ships its gate; the roadmap gate audits `ported` rows only, not `in spec` rows) | n |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual or data source binds this change; the contract is defined by the program policy,
the component and styling skills, the storybook skill and the roadmap rows.

## Sources

- Owner decision (verbatim, as relayed with this planning task): "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes".
- Owner directive (as relayed with this planning task): run the program to completion; no `BUG-*.md`/`TICKET-*.md` except a dependency that must become a peer dependency; every delivery report lists the delivered components with their story links.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 99 and 137, `evidence/inventory.tsv` rows 99 and 137; rows 98 and 138 outside).
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate, the deterministic specs and the recorded gate commands; `OnPush` is neither added nor removed; the graph editor is excluded.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme.ts contract, six artifacts, secondary-entry isolation, signals API, palette fallback rule at 99), `decaf-angular-styling` (palette tokens, dark pairs, OOCSS/utility vocabulary), `decaf-angular-testing` (theme slot proof through the DOM, scoped run), `decaf-angular-storybook` (closing `Dark mode` entry, `enterDarkMode()` and `darkModeTemplate`).
- Current text state: `src/primitives/primitive-text.component.ts` (106 lines; inline template at 24-36, inline styles at 38-79 with the off-palette hex at 51/65/68/71/74/77, `@Input` at 87/93/99/105); `src/primitives/public-api.ts` (text export at 10); `src/primitives/primitive-model/primitive-model.component.ts` (text import at 22; imports array at 39); `src/primitives/primitive-model/primitive-model.component.html` (text use at 17 and 21); `src/primitives/primitive-model/primitive-model.component.spec.ts` (`.dcf-primitive-text__value` at 67 and 169; 11 tests).
- Delivered slices of the same shape in this entry: `src/primitives/primitive-badge/` and `src/primitives/primitive-surface/` (theme.ts class maps, `expectSlotRendered` walk, `IDecafComponent`, media-service dark toggle, folder READMEs) and their archived specs `workdocs/ai/specs/.history/entry-component-contract-port-primitive-badge-model/` and `.../entry-component-contract-port-primitive-stack-surface/`.
- Story: `src/stories/primitives/primitives.stories.ts` (141 lines; entry import at 13-18, `TextTones` at 71-86, `DarkMode` at 119-141), the only importer of `@decaf-ts/for-angular/primitives` outside the entry (grep 2026-12-17).
- Current storyboard state: `src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.scss` (276 lines; hex at 223/265/270/274/275); `src/storyboard/components/storyboard-tutorial/README.md` (Specs and story at 118-124, Gotchas at 97-116); `src/stories/storyboard/storyboard-tutorial.stories.ts` (982 lines; meta at 772-796, matrix at 747-770, 18 story exports at 800-982); `src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.spec.ts` (51 tests, baseline green).
- Story pattern: `src/stories/terminal/terminal-question.stories.ts` (`DarkMode` at 92-103 with `enterDarkMode()` and `darkModeTemplate(..., { frame: false })`); `src/stories/utils/dark-mode.ts` (`darkModeTemplate`, `enterDarkMode`); `src/lib/components/utils/theme-toggle/theme-toggle-button.component.ts` (`ngx-decaf-theme-toggle-button`).
- Palette tokens: `src/assets/tailwind.theme.css` (`--color-primary: #5b2ecc` at 24; `@theme inline` scales; grays are Tailwind runtime tokens read as `var(--color-gray-*)` in SCSS).
- `saaskit/angular` reference checkout: `src/storyboard/components/storyboard-tutorial/` carries the same four hexes and no dark story; `src/primitives` does not exist (checked 2026-12-17).
