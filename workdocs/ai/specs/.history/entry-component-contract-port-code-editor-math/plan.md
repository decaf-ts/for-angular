# Entry component contract port — code editor and math input

**Approved**: 2026-12-17 - user: "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows **161** (`DcfCodeEditorComponent`, `ngx-decaf-code-editor`) and
**136** (`DcfMathInputComponent`, `ngx-decaf-math-input`) of the shared
`entry-component-contract-port` inventory, both assigned to
`entry-component-contract-port-code-editor-math`. The inventory audit (2026-12-16) records
"no IDecafComponent/base; off-palette hex ..." for both; the first gap no longer exists on the
current tree and the palette gap does.

- `DcfCodeEditorComponent` at `src/code-editor/components/code-editor/code-editor.component.ts`
  (369 lines; `@Dynamic()` 144, class 154 `implements AfterViewInit, OnDestroy, IDecafComponent`,
  selector, `templateUrl`/`styleUrl` singular). Models `mode` 157 and `code` 160; inputs
  `placeholder` 163, `ariaLabel` 166, `className` 169, `height` 172, `minHeight` 175, `uid` 178,
  `locale` 181, `refreshing` 184, `handlers` 187, `events` 190, `enableDarkMode` 192; signal
  `showFallback` 195; `theme` member 198; `elementClass` getter 253; dark-palette effect 237;
  `loadCodeMirror` 70. The folder holds `.html`, `.scss`, `theme.ts` (5 slots), a 34-test spec and
  a README. It satisfies `@Dynamic()` and `IDecafComponent` today.
- The off-palette gap is the `contrastSafeTokens` map inside `loadCodeMirror` (lines 82-85):
  `#c678dd`→`#d99bec`, `#e06c75`→`#ff8a93`, `#7d8799`→`#9aa4b1`. Those are One Dark syntax token
  colours recoloured for contrast; they cannot be Tailwind utilities while they are style
  properties, and the palette rule forbids hex in the entry's own sources. The package exports its
  colours as `color` (`violet`, `coral`, `stone`, ...), so the mapping can be keyed by
  `themeMod.color.violet|coral|stone` with no hex literal in our code, and `HighlightStyle` accepts
  a `class` per `TagStyle` for externally styled tokens (`@codemirror/language` `TagStyle.class`,
  "maps the tags to a fixed class name").
- Its documentation is stale against the code: the JSDoc (line 130), the component README (line 45
  `enableDarkMode` row, lines 63-65 theme bullet) and the entry README (lines 47-49) state that the
  editor follows the app palette and that `enableDarkMode: false` keeps it light. The code applies
  One Dark unconditionally by design (`themeExtensions` ignores the flag; the spec pins
  `EditorView.darkTheme === true` in both schemes and with `enableDarkMode: false`); the flag only
  gates the host `dcf-palette-dark` class.
- Its component README has no `Gotchas` heading and no `Testing` section (the mechanical README
  contract requires both).
- Its story `src/stories/code-editor/code-editor.stories.ts` (83 lines, title
  `Libraries/Code Editor`, exports `Default`, `CodeWithSyntaxError`, `Formula`, `Empty`,
  `CallerClasses`, `DarkMode`) hand-rolls the dark decorator instead of `enterDarkMode()`, has no
  `CustomHeight` coverage for the `height`/`minHeight` inputs, no `play`, and no story spec.
- `DcfMathInputComponent` at `src/math/components/math-input/math-input.component.ts` (236 lines;
  `@Dynamic()` 66, class 76 `extends DcfInputFieldComponent implements AfterViewInit`, `size`
  override 85, `theme` getter 94, `elementClass` 166). The folder holds `.html`, `.scss`,
  `theme.ts` (1 slot plus the `IMathfieldElementLike` structural type), a 13-test spec and a README
  with Consumer API, Gotchas and Testing. It satisfies the contract through its base class.
- The off-palette gap is the stylesheet `math-input.component.scss`: `var(--dcf-color-primary,
  #5b2ecc)` six times (16, 19, 32, 33, 43, 67, 73), `var(--color-primary-shade, #4c25b8)` (30),
  `var(--color-primary-tint, #f0eaff)` (72), `var(--dcf-color-gray-5, #6a7282)` (25), `#6b7280`
  (38) and `#9ca3af` (78), plus a raw `rgb(255 255 255 / 50%)` dark placeholder. Every one names a
  value the library palette already owns: `#5b2ecc` is `--dcf-color-primary`, `#4c25b8` is
  `--color-primary-shade`, `#f0eaff` is `--color-primary-tint`, `#6a7282`/`#6b7280` are gray-500
  (`--dcf-color-gray-5`) and `#9ca3af` is gray-400 (`--dcf-color-gray-4`). They are this library's
  own palette values, not foreign colours; the fix maps them to the tokens and says so.
- Its story `src/stories/math/math-input.stories.ts` (68 lines, title `Libraries/Math/Math Input`,
  exports `Default`, `Empty`, `Disabled`, `CallerClasses`, `DarkMode`) hand-rolls the dark
  decorator, covers no `size`, `error`, `success`, `readonly` or label/hint state, and has no story
  spec.

When this ships, both entries carry the six contract artifacts, their sources carry zero
off-palette colour values (palette tokens only), their documentation states the real behaviour,
their stories are the canonical set closed by `Dark mode` through `enterDarkMode()` plus a
three-test story spec, and every existing behaviour keeps its current proof.

## Shape

This reuses the contract pattern already delivered in this repository — external template and
styles, `theme.ts` class slots, `IDecafComponent` (direct or through a base), `@Dynamic()`, the
`NgxMediaService` dark effect, README with the five sections, and the canonical story closed by
`Dark mode` via `enterDarkMode()` plus a story spec — as implemented by
`src/terminal/components/terminal-surface/` and `src/files/components/at-file-dock/`. The rules
that change an outcome stay in the component classes: the code editor's lazy load, fallback,
mode compartments and echo suppression, and the math input's MathLive load and imperative value
and attribute sync.

1. `DcfCodeEditorComponent` (exists) — keeps selector, models, inputs, lifecycle and helpers;
   the syntax-token contrast map becomes a palette class map.
2. `code-editor/theme.ts` (exists) — keeps `ICodeEditorTheme`/`codeEditorTheme` (5 slots) and
   adds `ICodeEditorSyntaxTokens`/`codeEditorSyntaxTokens` with exactly three palette classes.
3. `code-editor.component.ts` (exists) — `loadCodeMirror` keys the map by `themeMod.color` and
   derives `oneDarkHighlightStyle` with the `class` field; the spec adds the DOM proofs.
4. `code-editor.component.spec.ts` (exists) — 34 tests kept; new palette-class proofs.
5. `code-editor/README.md` (exists) and `code-editor/README.md` (entry, exists) — corrected to the
   real One Dark behavior; the component README gains the `Gotchas` heading and `Testing`.
6. `src/stories/code-editor/code-editor.stories.ts` (exists) — canonical rewrite keeping the
   title and exports, adding `CustomHeight`, the `Default` play and `enterDarkMode()`;
   `code-editor.stories.spec.ts` (new) asserts the story contract.
7. `DcfMathInputComponent` (exists) — keeps selector, inherited inputs, `size` default, theme
   composition, value/attribute sync; no code change beyond what the palette mapping requires.
8. `math-input/math-input.component.scss` (exists) — colour sources become palette tokens; rules,
   parts, geometry and dark block unchanged otherwise.
9. `math-input/README.md` (exists) — styling paragraph and Gotchas updated with the token mapping.
10. `src/stories/math/math-input.stories.ts` (exists) — canonical rewrite keeping the title and
    exports, adding `Sizes` and `States` galleries and `enterDarkMode()`;
    `math-input.stories.spec.ts` (new) asserts the story contract.
11. out: the same selectors, inputs, models, outputs, methods and rendered semantics on both
    components; no visual redesign, no new user-facing string, no dependency change.

```mermaid
flowchart LR
    A["DcfCodeEditorComponent (exists)"] --> B["code-editor/theme.ts (exists, +3 syntax classes)"]
    B --> C["loadCodeMirror palette class mapping (exists, changed)"]
    A --> D["code-editor.component.spec.ts (exists, extended)"]
    A --> E["code-editor/README.md + entry README (exists, corrected)"]
    A --> F["src/stories/code-editor/code-editor.stories.ts (exists, canonical)"]
    F --> G["code-editor.stories.spec.ts (new)"]
    H["DcfMathInputComponent (exists)"] --> I["math-input.component.scss (exists, palette tokens)"]
    H --> J["math-input/README.md (exists, updated)"]
    H --> K["math-input.component.spec.ts (exists, kept)"]
    H --> L["src/stories/math/math-input.stories.ts (exists, canonical)"]
    L --> M["math-input.stories.spec.ts (new)"]
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none — both components are presentation-only over caller strings (document text, LaTeX); no term changes meaning |
| stored data | nothing to migrate — no persisted shape, no route and no service is touched |
| readers | none — the selectors, entry exports (`@decaf-ts/for-angular/code-editor`, `@decaf-ts/for-angular/math`) and binding names stay identical; the exported `codeEditorTheme`/`ICodeEditorTheme`/`CodeEditorMode` and `mathInputTheme`/`IMathInputTheme` keep their names, and the new syntax-token interface and constant are additive exports of the `code-editor` entry |

Data: none - the editor renders a caller string and the math input renders a caller LaTeX string;
neither stores anything.

## Surface

None - nothing consumed outside. The selectors `ngx-decaf-code-editor` and `ngx-decaf-math-input`,
the exported class names, every model, input, output, computed and method keep their names, types
and defaults. The additive `ICodeEditorSyntaxTokens` and `codeEditorSyntaxTokens` exports and the
palette classes applied to CodeMirror token spans are the only surface that grows. The published
entry points and their optional peer allowlists do not change.

## Landing

None - no persisted schema, no new dependency, no package-naming change and no consumed signature
change: the palette-token pattern, `@Dynamic()`, `IDecafComponent`, the secondary entries and the
story helpers already exist in the repository.

## Criteria

### S1: DcfCodeEditorComponent (P1)

The editor reaches the contract documentation and palette states without changing behaviour, and
its spec and story prove it.

**Acceptance Criteria**

1. The system SHALL keep `DcfCodeEditorComponent` in
   `src/code-editor/components/code-editor/` with its component, template, stylesheet, `theme.ts`,
   spec and `README.md`; the class SHALL render through `templateUrl` and `styleUrl` (singular),
   SHALL carry no inline `template:` or `styles:` property and no `host` metadata, and the
   `.scss` SHALL keep only the current CodeMirror descendant rules scoped under the
   `dcf-code-editor-host` hook.
2. The `theme.ts` module SHALL keep `ICodeEditorTheme` and `codeEditorTheme` with exactly the five
   slots `host`, `hostSized`, `hostFormula`, `fallback` and `fallbackFormula`, and SHALL add
   `ICodeEditorSyntaxTokens` and `codeEditorSyntaxTokens` (`as const satisfies`) with exactly three
   entries: `violet: 'text-primary-300'`, `coral: 'text-error-300'` and
   `stone: 'text-gray-400'`; the component SHALL keep `protected readonly theme: ICodeEditorTheme`
   and its `elementClass` getter.
3. The system SHALL build the syntax map in `loadCodeMirror` from the package's exported colours
   (`themeMod.color.violet`, `themeMod.color.coral`, `themeMod.color.stone`), SHALL derive
   `oneDarkHighlightStyle` by replacing each matched `TagStyle` style with its palette `class` and
   leaving every other `TagStyle` untouched, and SHALL NOT carry the `contrastSafeTokens` hex map
   or any hex literal; the editor surface SHALL stay One Dark in both app palettes and with
   `enableDarkMode` false, exactly as today.
4. The component `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values
   (the only allowed literals are `#fff`, `#ffffff`, `#000` and `#000000`), zero `rgb(`/`rgba(`/
   `hsl(`/`hsla(` colour literals and zero relative `src/lib` imports; every class string SHALL be
   a Tailwind utility or the existing `dcf-code-editor-*` hook.
5. The component SHALL keep its public contract: selector `ngx-decaf-code-editor`; the models
   `mode` (default `'code'`) and `code` (default `''`); the inputs `placeholder`, `ariaLabel`,
   `className`, `height`, `minHeight`, `uid`, `enableDarkMode` (default `true`), the models
   `locale`, `refreshing`, `handlers` and `events`; the signal `showFallback`, the method
   `handleFallbackChange`, the lifecycle `ngAfterViewInit`/`ngOnDestroy` and the class and member
   JSDoc, which SHALL state the One Dark behaviour.
6. The documentation SHALL state the real behaviour: the class JSDoc summary, the component README
   (`enableDarkMode` row and theme bullet) and the entry README SHALL say that the editor surface
   is statically One Dark and that `enableDarkMode` only gates the host `dcf-palette-dark` class;
   the component README SHALL gain a `Gotchas (do not regress)` heading and a `Testing` section
   naming the scoped spec include.
7. IF the editor is rendered in code mode THEN the spec SHALL keep its 34 existing tests and SHALL
   prove through the rendered DOM that a keyword token span carries `text-primary-300` and a
   comment token span carries `text-gray-400`, and that `codeEditorSyntaxTokens` names exactly the
   three palette classes (AC 2, AC 3).
8. The system SHALL rewrite `src/stories/code-editor/code-editor.stories.ts` to the canonical
   shape: title `Libraries/Code Editor` and the exports `Default`, `CodeWithSyntaxError`,
   `Formula`, `Empty`, `CallerClasses` and the closing `DarkMode` keep their names and behaviour,
   `CustomHeight` is added covering `height`/`minHeight`, `Default` gains a `play` that types into
   the editor and asserts the `codeChange` spy, `DarkMode` uses `decorators: [enterDarkMode()]`
   plus `darkModeTemplate`, the JSDoc `@summary` records the deliberate omissions
   (`enableDarkMode` has no visual effect; `handlers`, `events`, `locale`, `refreshing` and `uid`
   are contract registries), and `src/stories/code-editor/code-editor.stories.spec.ts` SHALL assert
   the meta title, the component class, every story, the meta args and output spy, the per-story
   args, the `Dark mode` decorator and the `Default` play (AC 8).
9. The surface folder SHALL carry a README documenting what it is, the Consumer API, the behaviour
   contracts, the DOM and selector contract, gotchas and the scoped spec command; the `code-editor`
   entry README SHALL keep its accurate API table; `evidence/index.md` SHALL record every gate
   command with its real output; `roadmap.md` and `evidence/inventory.tsv` SHALL NOT be edited
   (rows 136 and 161 stay `in spec entry-component-contract-port-code-editor-math` for the
   orchestrator to fold); and the scoped run of the component spec and its story spec SHALL pass.

### S2: DcfMathInputComponent (P1)

The math input reaches the palette contract with the smallest honest change (colour sources only)
and gets its canonical story and story spec, keeping every behaviour.

**Acceptance Criteria**

10. The system SHALL keep `DcfMathInputComponent` in `src/math/components/math-input/` with its
    component, template, stylesheet, `theme.ts`, spec and `README.md`; the class SHALL keep
    `extends DcfInputFieldComponent` (the base carries the `IDecafComponent` contract), `@Dynamic()`,
    `templateUrl`/`styleUrl` (singular), the `theme` getter composing `inputFieldTheme` with
    `mathInputTheme`, the `size` override defaulting to `large`, and no inline `template:`/`styles:`
    or `host` metadata.
11. The stylesheet SHALL carry zero off-palette hex values and zero `rgb(`/`rgba(`/`hsl(`/`hsla(`
    colour literals; every colour SHALL read a library palette token: `var(--dcf-color-primary)`
    replaces `var(--dcf-color-primary, #5b2ecc)` (the fallback IS this library's primary value),
    `var(--color-primary-shade)` replaces `var(--color-primary-shade, #4c25b8)`,
    `var(--color-primary-tint)` replaces `var(--color-primary-tint, #f0eaff)`,
    `var(--dcf-color-gray-5)` replaces `#6a7282` and `#6b7280`, `var(--dcf-color-gray-4)` replaces
    `#9ca3af`, and the dark placeholder `rgb(255 255 255 / 50%)` becomes
    `var(--dcf-color-gray-4)`; every other declaration, selector, `color-mix(` expression, part
    rule and size block keeps its current structure.
12. The component SHALL keep its public contract: selector `ngx-decaf-math-input`; the inherited
    inputs and models (`value`, `placeholder`, `disabled`, `readonly`, `required`, `label`, `hint`,
    `helperText`, `name`, `error`, `success`, `className`, `uid`, `locale`, `refreshing`,
    `enableDarkMode`, `translatable`), the `size` default `large`, `elementClass`, `handleInput`,
    the `inputEvent` output, `ngAfterViewInit`/`ngOnDestroy`, the MathLive load and the imperative
    value/attribute sync; the class and member JSDoc and the `MIGRATION NOTES` block SHALL stay
    current.
13. The math input folder README SHALL state that the stylesheet reads library palette tokens
    (`--dcf-color-primary`, `--color-primary-shade`, `--color-primary-tint`,
    `--dcf-color-gray-5`, `--dcf-color-gray-4`) with no hex fallback, and its `Gotchas` section
    SHALL record that a hex or rgb value is not to be reintroduced there; the `Testing` section
    SHALL name the component spec and the story spec; the `math` entry README statements SHALL be
    re-checked against the code and corrected if stale.
14. The system SHALL rewrite `src/stories/math/math-input.stories.ts` to the canonical shape:
    title `Libraries/Math/Math Input` and the exports `Default`, `Empty`, `Disabled`,
    `CallerClasses` and the closing `DarkMode` keep their names and behaviour, a `Sizes` gallery
    covers `small`, `default` and `large`, a `States` gallery covers `error`, `success` and
    `readonly`, `DarkMode` uses `decorators: [enterDarkMode()]` plus `darkModeTemplate`, the JSDoc
    `@summary` records the deliberate omissions (`uid`, `locale`, `refreshing` are contract
    members), and `src/stories/math/math-input.stories.spec.ts` SHALL assert the meta title, the
    component class, every story, the meta args and `valueChange` spy, the per-story args and the
    `Dark mode` decorator.
15. The system SHALL keep the 13 existing component tests and SHALL prove through them that the
    palette change altered no behaviour (LaTeX input and two-way value, placeholder/disabled sync,
    translated placeholder keys, theme composition with `className`, translated `aria-label`,
    inherited `IDecafComponent` signals and dark-palette wiring) (AC 12).
16. The delivery SHALL NOT change the optional-peer allowlists: `package.json` keeps the
    CodeMirror packages and `mathlive` as they are declared today, and
    `tests/package/bundle-isolation.spec.ts` keeps the `'./code-editor'` and `'./math'`
    `FEATURE_SPECIFIERS` entries unchanged; no dependency is promoted, so the owner's single
    bug/ticket exception (a dependency that must become a peer dependency) is not triggered.
17. The lane SHALL close green: the scoped run of both component specs and both story specs, `rtk
    proxy npm run lint`, both `tsc --noEmit` gates, `npm run storybook:build`, the lane contract
    gate in both modes and the parent roadmap gate; `evidence/index.md` SHALL record each command
    with its real output, and the delivery SHALL add no `BUG-*.md` or `TICKET-*.md` (owner
    directive).

## Out of scope

| Excluded | Why |
| --- | --- |
| Every other entry and lane (charts, agent, cron, primitives, ...) | Other lanes own their entries; do not touch them |
| Reintroducing upstream CodeMirror theming or ported upstream styles | The styling skill forbids porting upstream styles; the One Dark surface is the existing behaviour and stays |
| Making the code editor follow the app palette (`enableDarkMode` painting a light editor) | The current behaviour is pinned by 34 tests and matches upstream; this spec corrects the documentation, not the behaviour |
| Renaming selectors, models, inputs, methods (`handleFallbackChange`, `handleInput`, `loadMathlive`) or the `MATHLIVE`/CodeMirror dynamic import shapes | Shipped public contract and the lazy-load isolation the entry depends on |
| Adding `ChangeDetectionStrategy` to either component or removing the existing one | POLICY 2026-12-16 keeps an existing one and adds none; the code editor already declares `OnPush`, the math input inherits the input-field strategy |
| Changing `theme.ts` slot names or adding theme slots beyond the three syntax-token classes | The slots already describe every rendered surface; adding more would invent a surface |
| Changing `package.json`, `ng-package.json`, `public-api.ts` files or the bundle-isolation allowlists | The optional peer model is settled (AC 16) |
| Editing `roadmap.md` or `evidence/inventory.tsv` | Rows 136/161 are already assigned; the orchestrator folds status at close |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots; a Storybook visit is prose in `REPORT.md` |
| Running the full suite, `npm run build:lib`, `build:prod` or Playwright | Owner test economy: the scoped runs, lint, both typechecks and `storybook:build` settle this delivery |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two components in this spec | Rows 161 and 136 only | The dispatch assigns both rows to this spec as two sequential slices | y |
| Slices | One slice per component, committed separately | Each component is independently verifiable and their files are disjoint | y |
| Code-editor syntax colours | Palette classes `text-primary-300`, `text-error-300`, `text-gray-400` applied through `TagStyle.class` | `HighlightStyle` styles tokens it generates itself; `class` is the documented external-styling path. The step-300 utilities keep the hue families of the replaced hexes on the permanent dark surface (the chat-code-block precedent mapped comment/string/number/keyword the same way) | n |
| One Dark source colours keyed without hex | `themeMod.color.violet/coral/stone` from the package's exported `color` map | The package exports its palette; keying by the exported values removes the hex literals without guessing which tag is which | n |
| One Dark always, docs corrected | Keep the unconditional dark surface; fix the JSDoc and both READMEs | The code comment and 34 tests pin it as the intended behaviour ("Upstream applies One Dark unconditionally"); changing it would redesign the editor | y |
| Math palette values are the library's own | `#5b2ecc`/`#4c25b8`/`#f0eaff` = primary/shade/tint tokens; `#6a7282`/`#6b7280` = gray-500; `#9ca3af` = gray-400 | `src/assets/theme/variables.scss:20-22,203-208` and `src/tailwind.theme.css:29-30` define exactly these values; the dispatch says to map a matching hex to the token, not treat it as foreign | y |
| Math dark placeholder | `var(--dcf-color-gray-4)` instead of `rgb(255 255 255 / 50%)` | Muted-text pairing rule (gray-500 light / gray-400 dark); avoids an rgb literal the palette rule forbids | n |
| Math input base | Keep `extends DcfInputFieldComponent`; add no redundant `implements IDecafComponent` | The base already implements the interface and the program's audit rule accepts a base class; a redundant clause adds noise | y |
| Theme member name | Code editor keeps `theme`; math keeps the `theme` getter override | Both are existing shipped members and match the skill's `theme` rule | y |
| Story shape | Code editor keeps its title/exports and adds `CustomHeight` + `Default` play; math keeps its title/exports and adds `Sizes`/`States`; both close with `Dark mode` via `enterDarkMode()` and gain a story spec | Storybook skill: keep the original behaviour when migrating an existing story; add what the coverage rule requires; the closing dark entry uses the helper | y |
| Story spec shape | Three tests: meta/stories, meta args and output spy, per-story args and dark decorator | The program's delivered story-spec shape (`at-file-dock.stories.spec.ts`, `terminal.stories.spec.ts`) | y |
| `@decaf-ts/for-angular` counterpart | No source change adopted | The roadmap records counterparts but this delivery changes only palette values and documentation, not structure; no upstream visual is imported | y |
| No dependency promotion | No `BUG-*.md`/`TICKET-*.md` | Both packages are already optional peers with intact allowlists (AC 16) | y |
| No neighbour gate relaxation | No neighbouring spec's gate pins rows 136/161 or an importer path | The series gates name other rows and folders; the lane gate owns rows 136/161 | n |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual design source binds this change; the current components and the repository
palette tokens are the evidence, and the contract in `decaf-angular-component` plus the delivered
lanes define the target.

## Sources

- Owner decision, 2026-12-17 (verbatim, as relayed with this planning task): "pode adicionar __pycache__ ao ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes"; every delivery report lists the delivered components with their story links.
- Lane dispatch (ai-memory page `prompts/wave6-lane4-codeeditor-math-planner.md`, page id 01a282a6-4010-7903-98d9-8d09c4b3c0b5): lane 4 of four, `code-editor` and `math` entries only, rows 161 and 136, two slices; preserve the `ENTRY_EXTRA_ALLOWED`/`FEATURE_SPECIFIERS` allowlists; `#5b2ecc` maps to the token because it is the library's own primary.
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no screenshots; `OnPush` not required and never removed; evidence is the contract gate plus deterministic specs and the recorded gate commands.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 136/161 at lines 170/195, `evidence/inventory.tsv` rows 136/161 at lines 137/162, `check-roadmap.mjs`).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract, signals API, secondary-entry rules, README with Gotchas/Testing), `decaf-angular-styling` (palette-only vocabulary, `--dcf-color-*` tokens, muted-text pairing, no hex/rgb), `decaf-angular-storybook` (canonical set, `getStoryMeta`, `enterDarkMode`, output spies, coverage rule), `decaf-angular-testing` (theme slot proof through the DOM, scoped run economy).
- Current state: `src/code-editor/components/code-editor/code-editor.component.ts` (`@Dynamic()` 144, class 154, `contrastSafeTokens` 82-85, derived style 87-90, `theme` 198, dark effect 237, `elementClass` 253, stale JSDoc 130); `theme.ts` (`CodeEditorMode` 15, `ICodeEditorTheme` 29, `codeEditorTheme` 45); `README.md` 45/63-65/111; entry README 47-49/89; spec (34 tests, `expectSlotRendered`, One Dark tests); story (title `Libraries/Code Editor`, 83 lines, hand-rolled decorator).
- Current state: `src/math/components/math-input/math-input.component.ts` (`@Dynamic()` 66, class 76 `extends DcfInputFieldComponent`, `size` 85, `theme` 94, `elementClass` 166); `math-input.component.scss` (hex at 16, 19, 25, 30, 32, 33, 38, 43, 67, 72, 73, 78; rgb at the dark placeholder); `theme.ts` (`IMathInputTheme` 17, `IMathfieldElementLike` 28, `mathInputTheme` 46); spec (13 tests); README (What it is/Consumer API/Gotchas/Testing); story (title `Libraries/Math/Math Input`, 68 lines, hand-rolled decorator).
- Palette sources: `src/assets/theme/variables.scss:20-48` (`$dcf-color-primary: #5b2ecc`, shade `#4c25b8`, tint `#f0eaff`, danger `#dc2626`) and `:203-208` (`--dcf-color-gray-4/5` from the Tailwind gray scale); `src/tailwind.theme.css:29-30` (`--color-primary-shade`, `--color-primary-tint` runtime tokens); `src/tailwind.css:9-11` (`@source` covers `src/**/*.ts`, so the palette class strings in `theme.ts` generate utilities).
- One Dark package: `node_modules/@codemirror/theme-one-dark/dist/index.js:9-31` (exported `color` map: `violet #c678dd`, `coral #e06c75`, `stone #7d8799`, already brightened in the package) and `dist/index.d.ts:7-24`; `node_modules/@codemirror/language/dist/index.d.ts:916-932` (`TagStyle.class` is the external-styling path).
- Contract analog and helpers: `src/terminal/components/terminal-surface/theme.ts` and `terminal-surface.component.ts` (contract wiring), `src/files/components/at-file-dock/theme.ts:1-48` and `at-file-dock.component.spec.ts` (`expectSlotRendered`), `src/stories/files/at-file-dock.stories.ts:24-78` (`fn()` spies, `Default` play, `enterDarkMode()`), `at-file-dock.stories.spec.ts:1-40` (three-test story contract), `src/stories/utils/dark-mode.ts:22-73` (`darkModeTemplate`, `enterDarkMode`), `src/stories/utils/story-meta.ts:38-70` (`getStoryMeta`).
- Shared contracts: `IDecafComponent` (`src/lib/shared/interfaces.ts:194-230`), `NgxMediaService` (`src/lib/services/media/media.service.ts:98,812`), `AngularEngineKeys.DARK_PALETTE_CLASS`, `DcfInputFieldComponent` (theme and input contract the math input composes).
- Allowlists and peers: `tests/package/bundle-isolation.spec.ts:63-94` (`FEATURE_SPECIFIERS` `'./code-editor'` with the nine CodeMirror specifiers and `'./math': ['mathlive']`), `package.json` (peerDependencies/peerDependenciesMeta for both families).
- Precedent for palette-only syntax tokens: `workdocs/ai/specs/.history/entry-component-contract-port-chat-code-block-conversation/plan.md` (AC 1 and the palette-mapping assumption).
