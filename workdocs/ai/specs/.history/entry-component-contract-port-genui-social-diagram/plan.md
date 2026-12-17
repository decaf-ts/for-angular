# Entry component contract port — gen-ui slice: social post and diagram

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 104 and 110 of the shared `entry-component-contract-port` inventory,
the next two `pending` gen-ui rows in roadmap order after the in-flight gen-ui rows 102-103 (rows
105-109 belong to the `agent` entry and are out of this planner's scope; the graph editor is
excluded):

- `GenuiSocialPostComponent` (`ngx-decaf-genui-social-post`, added 2026-12-03 in `7413bafb`,
  roadmap row 104): 283-line class file, 201-line template, 363-line stylesheet and 278-line spec
  (9 tests), flat inside the shared `src/gen-ui/components/renderers/` folder together with the
  in-flight `GenuiScheduleComponent` and `GenuiGanttComponent`. It has no `theme.ts`, no folder
  `README.md`, no story naming the class or tag, no `@Dynamic()` and no `IDecafComponent`; its
  class carries 9 off-palette hex values (the eight `AVATAR_COLORS` fallbacks at lines 40-47 and
  the `#5b6ee1` fallback at line 53), and its stylesheet carries 24 hex occurrences including the
  20 off-palette values `#0f1419`, `#536471`, `#cfd9de`, `#0f77b8`, `#1d9bf0`, `#ffad1f`,
  `#c98a00`, `#f4212e`, `#0a66c2`, `#667085`, `#b42318`, `#c6ced8` and `#4b5563` (the remaining
  four are `#fff`). The roadmap records `no story` because `genui-renderers.stories.ts` drives the
  block renderer and names neither the class nor the tag; `src/gen-ui/README.md` describes the
  `x-post` and `linkedin-post` kinds at lines 59-69 but names neither the class nor the folder.
- `GenuiDiagramComponent` (`ngx-decaf-genui-diagram`, added 2026-11-20 in `24097fad`, roadmap row
  110): 199-line flat class at `src/gen-ui/components/engines/genui-diagram.component.ts` with an
  inline template at lines 29-83 and inline styles at lines 84-138; it has no `.html`, no `.scss`,
  no `theme.ts`, no README, no component spec, no `@Dynamic()` and no `IDecafComponent`; it
  carries 25 hex occurrences in its `TYPE_STYLE` map (lines 7-15) and inline styles, 24 of them
  off-palette including `#0ca678`, `#1f2430`, `#1f9ed4`, `#3b5bdb`, `#4b5563`, `#6b7280`,
  `#e8590c`, `#f7f8fb` and `#d9dee8`. Its story `src/stories/gen-ui/genui-diagram.stories.ts`
  (156 lines, six exports ending in `Dark mode`) and its 3-test story spec already exist, so the
  roadmap records no story gap; `src/gen-ui/README.md` mentions the `diagram` kind only in the
  heavy-engines paragraph at line 163.

Neither component is registered through the decaf dynamic registry, exposes the shared
`IDecafComponent` surface, or keeps its class hooks in a `theme.ts`; the social post sits in a
folder that hosts three components, so the mandatory per-component `theme.ts` and `README.md`
cannot live beside it; the diagram keeps its markup, styles and category colour literals inside
the class; and both bypass the entry's palette-only token chain even though their styles already
compile `_genui-palette.scss` (social post) or will once extracted (diagram).

When this ships, both components live in their own folder with the six contract artifacts, their
look stays in the entry's token-based SCSS (palette-only, compiled with the dark mixin), their
class hooks come from `theme.ts` slots, they carry `@Dynamic()` and the `IDecafComponent` surface
and follow the media service's dark palette, each has a README and a story set with light and
dark coverage, the avatar fills and diagram category colours become palette token expressions with
no literal hex, and every existing behavior, public member and data hook is proven unchanged by
the deterministic specs.

## Shape

This reuses the contract pattern already implemented in `src/lib`, in the `agent` entry and in
the delivered gen-ui slices `src/gen-ui/components/genui-visual/` (theme slots, external template
and styles, `IDecafComponent`, `@Dynamic()`, media-service dark toggle) and the in-flight
`entry-component-contract-port-genui-gantt-schedule/` (the renderers-folder move). No new
abstraction is introduced. The rules that change an outcome stay where they are: the X counting
and LinkedIn fold helpers in `social-text.ts`, the diagram layout in `diagram-layout.ts`, the
node payloads in `types.ts` and the limits in `limits.ts`, all unchanged in behavior.

1. `GenuiSocialPostComponent` (exists) moves into `src/gen-ui/components/genui-social-post/` and
   renders through `genui-social-post.component.html` (exists, moves), which binds the slots of
   `genui-social-post/theme.ts` (new).
2. `GenuiSocialPostComponent` keeps importing `social-text.ts` (exists); its stylesheet
   `genui-social-post.component.scss` (exists, moves) keeps `_genui-palette.scss` (exists) and
   becomes palette-only, and the avatar fill list becomes palette token expressions.
3. `GenuiDiagramComponent` (exists) moves into `src/gen-ui/components/genui-diagram/`, renders
   through `genui-diagram.component.html` (new) and binds the slots of `genui-diagram/theme.ts`
   (new); its `genui-diagram.component.scss` (new) compiles `_genui-palette.scss` (exists) and the
   `TYPE_STYLE` map becomes palette token expressions.
4. `GenuiDiagramComponent` keeps delegating geometry to `diagram-layout.ts` (exists) and keeps its
   `styleFor(type)` contract; both components gain `@Dynamic()`, `IDecafComponent` and the
   `NgxMediaService` (exists) dark toggle inside `untracked`.
5. `src/gen-ui/index.ts` (exists), `src/gen-ui/genui.module.ts` (exists),
   `src/gen-ui/components/genui-node/genui-node.component.ts` (exists) and
   `src/gen-ui/components/genui-palette.spec.ts` (exists) update their imports, and the palette
   spec adds `GenuiDiagramComponent` to its component table.
6. `src/stories/gen-ui/genui-social-post.stories.ts` (new) adds the social story set with a
   3-test story spec; `src/stories/gen-ui/genui-diagram.stories.ts` (exists) keeps its story set
   with a `Default` play; `src/gen-ui/README.md` (exists) names both components additively.
7. out: every selector, input, public signal/computed/method, `data-genui-*`/`data-*` hook, i18n
   key and rendered behavior stays identical; the folders, the `theme.ts` slots, the
   `IDecafComponent` surface, the palette-only styles, the stories and the READMEs are the new
   observable surface.

```mermaid
flowchart LR
    A["GenuiSocialPostComponent (exists)"] --> B["genui-social-post.component.html (exists, moves)"]
    B --> C["genui-social-post/theme.ts (new)"]
    A --> D["genui-social-post.component.scss (exists, moves)"]
    D --> E["_genui-palette.scss (exists)"]
    A --> F["social-text.ts (exists)"]
    G["GenuiDiagramComponent (exists)"] --> H["genui-diagram.component.html (new)"]
    H --> I["genui-diagram/theme.ts (new)"]
    G --> J["genui-diagram.component.scss (new)"]
    J --> E
    G --> K["diagram-layout.ts (exists)"]
    G --> L["NgxMediaService (exists)"]
    M["src/gen-ui/index.ts (exists)"] --> A
    M --> G
    N["src/gen-ui/genui.module.ts (exists)"] --> A
    O["src/gen-ui/components/genui-node/genui-node.component.ts (exists)"] --> A
    O --> G
    P["src/gen-ui/components/genui-palette.spec.ts (exists)"] --> A
    P --> G
    Q["src/stories/gen-ui/genui-social-post.stories.ts (new)"] --> A
    R["src/stories/gen-ui/genui-diagram.stories.ts (exists)"] --> G
    S["src/gen-ui/README.md (exists)"] --> A
    S --> G
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both selectors, the `node`/`state` inputs, every public signal/computed/method, every `data-genui-*`/`data-*` attribute, every `aria-*` binding and the i18n keys keep their names, types and behavior; only the file locations, the styling source, the token expressions and the registration metadata change |
| stored data | nothing to migrate - both components are presentation-only: they read a validated `GenuiXPost`/`GenuiLinkedInPost`/`GenuiDiagram` node, keep local UI signals and render the caller's content |
| readers | `src/gen-ui/index.ts` and `src/gen-ui/genui.module.ts` re-export the same classes from their folder paths; `genui-node.component.ts` imports them from the folder; `genui-palette.spec.ts` imports them from the folder and the diagram joins its component table; the moved/new specs read their new stylesheet paths; the two story sets and specs are the new readers |

Data: none - both components render caller-supplied node data and keep only local UI state;
nothing is persisted, fetched or seeded by this slice.

## Surface

None - nothing consumed outside: no route, service, fetch or persisted shape is added. The
selectors `ngx-decaf-genui-social-post` and `ngx-decaf-genui-diagram`, the exported class names,
the `node`/`state` inputs, every public signal/computed/method and the `data-genui-*`/`data-*`
hooks keep their names and types. The only public-contract detail that moves is the module path of
the two classes, which the entry re-exports unchanged.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts`
pattern, `@Dynamic()`, `IDecafComponent`, the `_genui-palette.scss` mixin, both secondary entries,
the `GenuiBlockState` state and the story utilities already exist in the repository.

## Slices

Three slices, each independently verifiable and committed separately. S1 and S2 are **sequential,
not parallel**: their product folders are disjoint, but they edit the same four wiring files
(`src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts`,
`src/gen-ui/components/genui-node/genui-node.component.ts`, `src/gen-ui/components/genui-palette.spec.ts`),
and moving a class without its import updates turns the tree-wide spec typecheck red. S3 waits
for both. Across specs, this spec runs **after** the in-flight `entry-component-contract-port-genui-gantt-schedule/`
(rows 102-103), which edits the same four wiring files, moves its classes out of
`components/renderers/` and updates `src/gen-ui/README.md`; no product file is shared and the
slices sequence at those five files. The in-flight harness-ui rows 86-92 share no file: they touch
`src/harness-ui/**`, `src/harness-ui/README.md` and `src/stories/harness-ui/**` only.

1. **S1 — social post contract.** Move
   `genui-social-post.component.{ts,html,scss,spec.ts}` into
   `src/gen-ui/components/genui-social-post/`, create `theme.ts` (39 class slots) and `README.md`,
   bind every slot, convert the stylesheet and the avatar fill list to palette tokens, add
   `@Dynamic()`, `IDecafComponent` and the dark-palette effect, extend the 9 existing tests in
   place with the theme, avatar-palette, contract-surface and dark-mode proofs, update the four
   wiring imports and the spec's stylesheet path, add the story set and its 3-test story spec.
   Verification: the scoped lib unit run and the contract gate.
2. **S2 — diagram contract.** Move `genui-diagram.component.ts` into
   `src/gen-ui/components/genui-diagram/`, create the external template and `.scss` (palette
   mixin included), `theme.ts` (10 class slots), `README.md` and the component spec; convert
   `TYPE_STYLE` and the styles to palette tokens; add `@Dynamic()`, `IDecafComponent` and the
   dark-palette effect; update the three wiring imports and add the component to the palette
   spec table; strengthen the existing story with a `Default` play and its story spec. Runs after
   S1. Verification: the scoped lib unit run and the contract gate.
3. **S3 — entry README, evidence, roadmap and gates.** Update `src/gen-ui/README.md` once for both
   components, fill the evidence index with the real gate output, keep the shared roadmap rows
   current, and run every gate.

## Criteria

### S1: GenuiSocialPostComponent (P1)

The social post renderer reaches the contract layout, styling source and registration contract
without changing its X and LinkedIn rendering behavior.

**Acceptance Criteria**

1. The system SHALL place `GenuiSocialPostComponent` in `src/gen-ui/components/genui-social-post/` with `genui-social-post.component.ts`, `genui-social-post.component.html`, `genui-social-post.component.scss`, `theme.ts`, `genui-social-post.component.spec.ts` and `README.md`; the four flat `src/gen-ui/components/renderers/genui-social-post.component.{ts,html,scss,spec.ts}` files SHALL be gone; `src/gen-ui/index.ts:53` SHALL export the class from `./components/genui-social-post/genui-social-post.component`; `src/gen-ui/genui.module.ts:10` and `src/gen-ui/components/genui-node/genui-node.component.ts:19` SHALL import it from that folder; `src/gen-ui/components/genui-palette.spec.ts:14` SHALL import it from that folder and keep the class in its component table; the moved spec's stylesheet path SHALL read `src/gen-ui/components/genui-social-post/genui-social-post.component.scss`; and no file SHALL import the old `renderers/genui-social-post.component` path.
2. The component SHALL render through `templateUrl` and `styleUrl` with no inline `template:` or `styles:` property; the `.scss` SHALL keep `@use "../genui-palette";` and `@include genui-palette.dark-palette;` as its first two rules, so the compiled stylesheet carries the 12 dark `--decaf-*` tokens under `.dcf-palette-dark`.
3. The component SHALL keep its public contract: selector `ngx-decaf-genui-social-post`; the required inputs `node` (`GenuiNode`) and `state` (`GenuiBlockState`); the public signals `deviceOverride` and `expanded`; the public fields `devices` (`readonly LinkedInDevice[]`) and `linkedInLimit`; the computeds `isX`, `xPost`, `linkedIn`, `xLimit`, `xPosts`, `xHandle`, `xRejected`, `device`, `fold` and `linkedInTotal`; the methods `t`, `mediaSrc`, `mediaSources`, `avatar`, `avatarBackground`, `avatarInitials`, `handle`, `xImages`, `linkedInImages`, `textParts`, `charStatus`, `charLabel`, `charText`, `charDash`, `charCircumference`, `linkedInFoldNote`, `linkedInOver`, `setDevice`, `toggleExpanded` and `xUrlWeight`; no `ChangeDetectionStrategy` SHALL be added (POLICY); and the 9 existing behavior tests SHALL stay.
4. The `theme.ts` module SHALL expose `IGenuiSocialPostTheme` and `genuiSocialPostTheme` (`as const satisfies`) with the 39 slots `root`, `rootX`, `rootLinkedIn`, `xPost`, `xGutter`, `avatar`, `threadLine`, `xBody`, `xHeader`, `xName`, `verified`, `xMeta`, `xText`, `media`, `xMedia`, `xQuote`, `xQuoteText`, `xFooter`, `counter`, `counterTrack`, `counterFill`, `counterText`, `summary`, `liWrap`, `liHeader`, `liAuthor`, `liName`, `liHeadline`, `liMeta`, `globe`, `liText`, `liInline`, `seeMore`, `liMedia`, `liActions`, `foldBar`, `foldNote`, `deviceSwitch` and `entity`, whose values SHALL be the current `genui-social` / `genui-social--*` / `genui-social__*` class hooks byte for byte; the component SHALL expose `protected readonly theme: IGenuiSocialPostTheme = genuiSocialPostTheme`, the template SHALL bind every slot, and the component spec SHALL walk every slot through the rendered DOM reading each class string from the theme constant, never hardcoded.
5. The `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values (every hex except `#fff`, `#ffffff`, `#000`, `#000000`; the 9 class-file occurrences and the 20 off-palette stylesheet occurrences including `#0a66c2`, `#0f77b8`, `#1d9bf0`, `#0f1419`, `#536471`, `#cfd9de`, `#ffad1f`, `#c98a00`, `#f4212e`, `#667085`, `#b42318`, `#c6ced8` and `#4b5563` must be resolved), zero `rgb()`/`rgba()`/`hsl()`/`hsla()` literal other than pure black or white alpha, and zero relative `src/lib` imports; every colour SHALL resolve through the entry token chain (`--dsl-g-*`, then `--dsw-alias-*`, then `--decaf-*`) ending in a `--dcf-color-*` token or an inherited keyword (`currentColor`, `inherit`, `transparent`).
6. The avatar fill list SHALL resolve every entry through `var(--dsw-static-<name>, var(--dcf-color-<token>))` with no literal hex, and the component spec SHALL resolve each token from the palette source (`src/assets/theme/variables.scss`) and prove every fill keeps the white initials at 4.5:1 or better, exercising at least 6 distinct fills.
7. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input defaulting to `dcf-genui-social-post-<generated value>`, a `locale` model, a `refreshing` model, an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root slot, the active variant modifier and caller classes; the root `article` SHALL bind `elementClass()`; the component SHALL carry `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside `untracked`.
8. The component SHALL preserve every behavior and data hook: the `data-genui-x-post` and `data-genui-linkedin-post` roots; `data-thread`, `data-count`, `data-level`, `data-valid`, `data-device`, `data-truncated` and `data-url`; the X thread cards with weighted counters, verified badge, quote block, auto-linked URL and entity spans and thread rejection summary; the X limit clamp to `[1, 25000]`; the LinkedIn desktop/mobile fold with see-more/show-less toggle, fold note, over-limit note and device switch; the `safeMediaSrc` filtering for avatars and images; the four additive kinds in `GenuiBlockComponent` rendering without fallback text; and the `social.*` i18n keys unchanged.
9. The system SHALL add `src/stories/gen-ui/genui-social-post.stories.ts` with meta title `Components/Gen UI/Social Post` and `component: GenuiSocialPostComponent`, meta `args` carrying the node and a `GenuiBlockState` instance, exporting `Default` (an X thread with three posts, a quote and weighted counters, with a play asserting the three cards under the `data-genui-x-post` root and the counter texts), `Single` (one X post), `LinkedIn` (a long folded post, with a play expanding the fold and switching to `mobile`, asserting `data-device` and the see-more label) and the closing `Dark mode` that enters dark with the in-canvas theme toggle; the module JSDoc SHALL enumerate the story characteristics; and `src/stories/gen-ui/genui-social-post.stories.spec.ts` SHALL pin the meta, every export and the wired args in 3 tests.
10. The folder `README.md` SHALL document what it is, the Consumer API (inputs, public signals/computeds/methods), the X-post and LinkedIn-post behavior, the `safeMediaSrc` filtering, the X limit clamp, the fold budgets, the i18n keys, the theme-slot class contract, the data hooks, the gotchas and the scoped spec command.

### S2: GenuiDiagramComponent (P1)

The diagram renderer reaches the contract layout, styling source and registration contract without
changing its SVG layout, category styles or empty-state behavior.

**Acceptance Criteria**

11. The system SHALL place `GenuiDiagramComponent` in `src/gen-ui/components/genui-diagram/` with `genui-diagram.component.ts`, `genui-diagram.component.html`, `genui-diagram.component.scss`, `theme.ts`, `genui-diagram.component.spec.ts` and `README.md`; the flat `src/gen-ui/components/engines/genui-diagram.component.ts` SHALL be gone; `src/gen-ui/index.ts:48` SHALL export the class from `./components/genui-diagram/genui-diagram.component`; `src/gen-ui/components/genui-node/genui-node.component.ts:9` SHALL import it from `../genui-diagram/genui-diagram.component`; `src/gen-ui/components/genui-palette.spec.ts` SHALL import it from `./genui-diagram/genui-diagram.component` and add `GenuiDiagramComponent` to its component table; and no file SHALL import the old `engines/genui-diagram.component` path.
12. The component SHALL render through `templateUrl` and `styleUrl` with no inline `template:` or `styles:` property; the `.scss` SHALL keep `@use "../genui-palette";` and `@include genui-palette.dark-palette;` as its first two rules, so the compiled stylesheet carries the 12 dark `--decaf-*` tokens under `.dcf-palette-dark`.
13. The component SHALL keep its public contract: selector `ngx-decaf-genui-diagram`; the required input `node` (`GenuiNode`); the public field `emptyText`; the computeds `title`, `variant`, `layout`, `boxes`, `edges`, `viewBox` and `zones`; the method `styleFor(type)`; no `ChangeDetectionStrategy` SHALL be added (POLICY); and `src/gen-ui/diagram-layout.ts` SHALL stay unchanged.
14. The `theme.ts` module SHALL expose `IGenuiDiagramTheme` and `genuiDiagramTheme` (`as const satisfies`) with the 10 slots `root`, `title`, `empty`, `zone`, `edge`, `edgeLabel`, `node`, `label`, `sub` and `tag`, whose values SHALL be the current `genui-diagram` / `genui-empty` / `genui-diagram__*` class hooks byte for byte; the component SHALL expose `protected readonly theme: IGenuiDiagramTheme = genuiDiagramTheme`, the template SHALL bind every slot, and the component spec SHALL walk every slot through the rendered DOM reading each class string from the theme constant, never hardcoded.
15. The `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values (every hex except `#fff`, `#ffffff`, `#000`, `#000000`; the 24 off-palette occurrences in the current class file — the `TYPE_STYLE` map and inline style colours including `#0ca678`, `#1f2430`, `#1f9ed4`, `#3b5bdb`, `#4b5563`, `#6b7280`, `#e8590c`, `#f7f8fb` and `#d9dee8` — must be resolved), zero `rgb()`/`rgba()`/`hsl()`/`hsla()` literal other than pure black or white alpha, and zero relative `src/lib` imports; every colour SHALL resolve through the entry token chain (`--dsl-g-*`, then `--dsw-alias-*`, then `--decaf-*`) ending in a `--dcf-color-*` token or an inherited keyword (`currentColor`, `inherit`, `transparent`); `styleFor(type)` SHALL return `{ fill, stroke }` values that are palette token expressions and SHALL still default unknown types to `backend`.
16. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input defaulting to `dcf-genui-diagram-<generated value>`, a `locale` model, a `refreshing` model, an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root slot with caller classes; the root `figure` SHALL bind `elementClass()`; the component SHALL carry `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside `untracked`.
17. The component SHALL preserve every behavior and data hook: the `data-variant` figure and `genui-empty` empty state with the localized `diagram.empty` text; the SVG `role="img"` with the `aria-label` from `title` or `diagram`; every zone rectangle and label; every edge path with its `data-kind` and optional label; every node group with its `data-type`, fitted label lines, sub lines and corner tag; `styleFor` covering each of the seven category types and defaulting unknown types to `backend`; and the `GENUI_LIMITS` clamps for nodes, edges and zones.
18. The existing `src/stories/gen-ui/genui-diagram.stories.ts` SHALL keep meta title `Components/Gen UI/Diagram`, `component: GenuiDiagramComponent`, its module JSDoc `@summary`, and the `Default`, `Empty`, `Variants`, `NodeTypes`, `LongLabels` and closing `Dark mode` exports (the dark story entering dark with the in-canvas theme toggle); a `Default` play SHALL assert the rendered `svg[role="img"]` carries `aria-label="Release pipeline"` and that the seven node categories render; and `src/stories/gen-ui/genui-diagram.stories.spec.ts` SHALL keep its 3 tests pinning the meta, exports, wired args and the play.
19. The folder `README.md` SHALL document what it is, the Consumer API (input, public field, computeds and method), the layout delegation to `diagram-layout.ts`, the seven category types and `styleFor` fallback, the variant attribute, the limits, the i18n key, the theme-slot class contract, the data hooks, the gotchas and the scoped spec command.

### S3: entry README, evidence, roadmap and gates (P1)

Both components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the entry README and the series guide kept current.

**Acceptance Criteria**

20. The system SHALL update `src/gen-ui/README.md` to name `GenuiSocialPostComponent` (`components/genui-social-post/`) and `GenuiDiagramComponent` (`components/genui-diagram/`) additively, keeping every existing statement in the additive-renderers, theming and heavy-engines sections true and not rewording another slice's text.
21. The evidence index SHALL record the scoped lib unit run, lint, the spec typecheck, the lib typecheck, both contract-gate modes and the parent roadmap gate with their exit status at the reviewed HEAD.
22. The shared roadmap rows 104 and 110 SHALL read `in spec entry-component-contract-port-genui-social-diagram` in `roadmap.md` (status and spec column) and in `evidence/inventory.tsv` (status column); row 101 SHALL stay `excluded`; rows 102-103 and 105-109 SHALL not be assigned to this spec; and at the reviewed HEAD `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and `node workdocs/ai/specs/features/entry-component-contract-port-genui-social-diagram/check-genui-social-diagram-contract.mjs` SHALL exit 0 in default mode and in `--contract` mode.
23. The scoped lib unit run SHALL pass the moved social post spec (9 behavior tests plus the theme, avatar-palette, contract-surface and dark-mode proofs), the new diagram spec (theme, contract-surface, palette and dark-mode proofs), the two 3-test story specs and the palette spec (covering both components); the lint gate and the two TypeScript gates SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| Rows 102-103 (`GenuiGanttComponent`, `GenuiScheduleComponent`) and their spec | In flight; this spec runs after them at the four shared wiring files and never edits their files or spec folder |
| Rows 105-109 (agent entry) and every later gen-ui row | Rows 105-109 belong to another entry; this planner's scope is harness-ui and gen-ui entries, with row 111 and later following from the roadmap |
| The graph editor rows (`src/diagrams/components/graph/**`) | Program scope excludes the graph editor (owner decision 2026-12-16, "nao pow, nao inclui graph!") |
| Adding `GenuiDiagramComponent` to `src/gen-ui/genui.module.ts` | The diagram is not in `GenuiModule` today; it is exported by the entry and imported directly by `GenuiNodeComponent`, and adding a new NgModule export is an unrequested public API change |
| The combined `src/stories/gen-ui/genui-renderers.stories.ts` | It exercises the block-level renderer path; the per-component stories are additive, and rewording the renderers story risks another slice's proof |
| Changing the `node`/`state` inputs, the `GenuiXPost`/`GenuiLinkedInPost`/`GenuiDiagram` types, `social-text.ts`, `diagram-layout.ts`, `limits.ts` or the i18n catalogs | They are the proven behavior contracts; the components keep importing them unchanged |
| Renaming the `genui-social*`/`genui-diagram*` class hooks, `genui-empty`, or the `data-genui-*`/`data-*` attributes | They are the published selector contract used by the component specs, the story plays and the ancestor social-post spec |
| Adding `ChangeDetectionStrategy.OnPush` | Program policy: an existing component that lacks it stays as-is |
| Moving `theme.ts` slots into Tailwind utilities or renaming hooks to `dcf-*` | The entry's published styling system is token-based SCSS with the dark mixin; the gen-ui precedent keeps the hook names byte for byte |
| Adding i18n keys or changing copy | Both components already resolve every visible string through `diagram.empty`/`social.*`; no new key is invented |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, lint and the two typechecks settle this delivery |
| Screenshots of any state | Program evidence policy (2026-12-16): no PNG evidence; a visual check is prose in `REPORT.md` |
| Adding seed data or fixtures | The components persist nothing |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two rows in this spec | Rows 104 (`GenuiSocialPostComponent`, 283 class lines; 842 lines of template, style and spec beside it) and 110 (`GenuiDiagramComponent`, 199 lines with inline template and styles), three slices | The task names rows 104 and 110; both are the next `pending` gen-ui rows and both sit below the program's 1144-line solo benchmark; they share no product file | n |
| Sequential slices | S1 (social post) then S2 (diagram); S3 after both | Both slices edit the same four wiring files (`src/gen-ui/index.ts`, `genui.module.ts`, `genui-node.component.ts`, `genui-palette.spec.ts`); moving a class without its import updates turns the tree-wide spec typecheck red | n |
| Shared-file sequencing against in-flight rows 102-103 | This spec runs after `entry-component-contract-port-genui-gantt-schedule` lands at the four wiring files and `src/gen-ui/README.md` | Both specs edit the same five files (different lines) and both move classes out of `components/renderers/`; running them concurrently would conflict and leave the typecheck red mid-move | y |
| Shared files against in-flight harness-ui rows 86-92 | No shared file: rows 86-92 touch `src/harness-ui/**`, `src/harness-ui/README.md` and `src/stories/harness-ui/**` only | Different secondary entry; the gen-ui entry is untouched by those slices | y |
| Folder layout | `src/gen-ui/components/genui-social-post/` and `src/gen-ui/components/genui-diagram/` | The roadmap rule moves a flat component into its own `<area>/<name>/` folder so `theme.ts` and the README live with it; `renderers/` becomes empty once rows 102-104 move and `engines/` keeps the other engine components | n |
| Theme shape | Class-name slots (39 social post, 10 diagram) whose values are the current hooks byte for byte; colours stay in token-based SCSS compiled with `_genui-palette.scss` | Matches the delivered `genui-visual` precedent: gen-ui styling is design-system token SCSS, not Tailwind utilities; the slots are the hooks the specs and consumers already select | n |
| Palette conversion | Chain ends resolve to `--dcf-color-*` tokens or inherited keywords; black/white alpha stays; the social avatar fills become `var(--dsw-static-<name>, var(--dcf-color-<token>))`; the diagram `TYPE_STYLE` entries become token expressions | The program's palette-only rule is enforced as zero off-palette hex/literals through the token chain; the avatar contrast proof resolves the token values from `src/assets/theme/variables.scss` | n |
| Diagram colour map location | `TYPE_STYLE` stays local to the component as palette-token expressions; `theme.ts` holds only the class slots | Matches the gen-ui precedent (colours are not carried in `theme.ts`); the map feeds the template's `[attr.fill]`/`[attr.stroke]` bindings through `styleFor(type)`, which stays a public method | n |
| `GenuiModule` registration | The diagram is not added to `src/gen-ui/genui.module.ts`; the social post stays in the module with its import updated | The diagram is not in the NgModule today; the entry re-export and `GenuiNodeComponent` import are its consumers, and adding a new module export is an unrequested public API change | n |
| Stories | New `genui-social-post.stories.ts` with `Default`, `Single`, `LinkedIn`, `Dark mode` and a 3-test story spec; existing `genui-diagram.stories.ts` kept with its six exports, a `Default` play added and its 3-test story spec updated | The roadmap reads row 104 as `no story` because `genui-renderers.stories.ts` names neither class nor tag; row 110 already has a story that names the class and closes with `Dark mode`, so it is kept and strengthened rather than replaced | n |
| Kept class hooks and data attributes | Byte-for-byte, including `genui-empty` and the `genui-social__*` hooks | The component specs, the story plays and the entry README select them; renaming is a public selector change nobody asked for | n |
| `uid` inputs | A public `uid` input defaulting to `dcf-genui-social-post-<generated>` / `dcf-genui-diagram-<generated>` | One value feeds the `IDecafComponent` member; the input default preserves an opt-in override, following `genui-visual` | n |
| Neighbour gate relaxation | `entry-component-contract-port-genui-gantt-schedule/check-genui-gantt-schedule-contract.mjs` row-104 `pending` pin relaxed to accept any valid status | Row 104 moves to this spec; the in-flight gate pinned it `pending` only as the next untouched row, and the relaxation is flagged in `REPORT.md` and `evidence/index.md` | y |
| `saaskit/angular` counterpart | None; the reference checkout was searched on 2026-12-16 for both classes, tags and feature strings (0 matches) | The owner asked to inspect the counterpart before porting; the roadmap records `saaskit: none` for both rows | y |

**Parallel safety.** S1 and S2 are sequential because of the four shared wiring files; their
product folders and story files are disjoint. S3 touches `src/gen-ui/README.md`, the spec folder
and the two shared roadmap files. Across specs, no in-flight harness-ui row (86-92) shares a file
with this slice; the in-flight rows 102-103 sequence before this spec at the four wiring files and
the entry README, and the next gen-ui row (111) shares no file.

**Open questions:** none blocking - the pairing, the sequential slices, the folder layout, the
theme shapes, the palette conversion, the diagram colour-map location and the stories are
recorded above and do not stop the deliverable.

## Differences from the source

None - no visual design source binds this change; the current components are the evidence, and the
contract in `decaf-angular-component`, the `genui-visual` precedent and the styling skill's palette
define the target.

## Sources

- Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Scope instruction, 2026-12-16 (verbatim, as relayed): only harness-ui and gen-ui entries; next pending gen-ui rows after 103 are 104 then 110; rows 105-109 belong to other entries; graph excluded.
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 104 and 110, `evidence/inventory.tsv`); the freshest sliced templates `entry-component-contract-port-genui-gantt-schedule/` (rows 102-103, the renderers move) and `entry-component-contract-port-harness-rail-shell/`.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract and secondary-entry rules), `decaf-angular-styling` (palette, dark, hook naming), `decaf-angular-storybook` (closing `Dark mode`, module JSDoc, plays), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state - social post: `src/gen-ui/components/renderers/genui-social-post.component.ts` (283 lines; interfaces 24-29, `AVATAR_COLORS` 39-48, `avatarColor` fallback 53, `@Component` 79-85, inputs 90/92, signals 95/97, fields 100/102, computeds 105-141, methods 149-282); `.html` (201 lines; X root `data-genui-x-post` 4-5, X cards 8-108, counter 76-97, summary 103-107, LinkedIn root 111-184, `data-genui-linkedin-post` 113, inlineText template 187-201); `.scss` (363 lines; palette 1-3; 24 hex occurrences with 20 off-palette at lines 8, 9, 10, 76, 83, 186, 189, 192, 195, 199, 202, 208, 223, 291, 298, 333, 341, 346, 354, 360; black-alpha `rgb(0 0 0 / 4%)` 49); spec (278 lines, 9 tests, avatar contrast helper 39-63, stylesheet read absent, `GenuiBlockComponent` dispatch 243-277).
- Current state - diagram: `src/gen-ui/components/engines/genui-diagram.component.ts` (199 lines; `TYPE_STYLE` 7-15, class JSDoc 17-26, `@Component` 27-140 with inline template 29-83 and inline styles 84-138, class 141, `node` 145, `emptyText` 146, `title` 147, `variant` 148, `raw` 155-166, `layout` 169, `boxes` 172, `edges` 174, `viewBox` 176, `zones` 179-189, `styleFor` 196-198); 25 hex occurrences, 24 off-palette (lines 8-14, 89, 94, 99, 104, 111, 114, 118, 124, 128, 132, 135).
- Consumers and wiring: `src/gen-ui/index.ts:48` (diagram) and `:53` (social post); `src/gen-ui/genui.module.ts:10` and `:21` (social post only); `src/gen-ui/components/genui-node/genui-node.component.ts:9`/`:49` (diagram) and `:19`/`:59` (social post), rendered at `genui-node.component.html:787`/`:791` and `:795`; `src/gen-ui/components/genui-palette.spec.ts` imports `:14` (social post) and table `:45`, with no diagram entry today.
- Stories: `src/stories/gen-ui/genui-renderers.stories.ts` (161 lines; `XPost` `:106`, `LinkedInPost` `:131`, closing `Dark mode` `:143`) drives the block renderer and names neither social class nor tag; `src/stories/gen-ui/genui-diagram.stories.ts` (156 lines; meta 40-52, `Default` 55, `Empty` 57, `Variants` 64, `NodeTypes` 102, `LongLabels` 122, `Dark mode` 137-155) and its 3-test `genui-diagram.stories.spec.ts`; the per-component precedent is `src/stories/gen-ui/genui-visual.stories.ts` plus its 3-test story spec.
- Entry README: `src/gen-ui/README.md` (additive renderers `:31-97` with the `x-post`/`linkedin-post` bullets at `:59-69`, theming `:99-116`, visual renderer from `:117`, heavy engines `:159-165` with the `diagram` mention at `:163`).
- Contract analog: `src/gen-ui/components/genui-visual/` (component `:89` `@Dynamic()`, `:96` `implements IDecafComponent`, `:103` media service, `:111-119` contract inputs, `:130` `elementClass`, `:161-164` dark effect; `theme.ts:25`/`:43`; `.scss:1-3` palette and token chain; README); `src/lib/shared/interfaces.ts:194` (`IDecafComponent`), `src/lib/services/media/media.service.ts:98` (`isDarkModeSignal`), `:812` (`toggleClass`), `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`), `src/lib/shared/helpers.ts:352` (`generateRandomValue`).
- Unchanged dependencies: `src/gen-ui/social-text.ts` (`X_POST_LIMIT` `:27`, `X_URL_WEIGHT` `:38`, `LINKEDIN_POST_LIMIT` `:49`, `normalizeXText` `:64`, `findXUrls` `:93`, `xDisplayUrl` `:108`, `xCharStatus` `:154`, `LINKEDIN_FOLD` `:197`, `countLinkedInChars` `:239`, `linkedInFold` `:263`); `src/gen-ui/diagram-layout.ts:442` (`layoutDiagram`); `src/gen-ui/limits.ts:123-126` (social caps) and `:136-140` (diagram caps); `src/gen-ui/types.ts:1480-1592` (`GenuiDiagram*`) and `:1698-1795` (`GenuiSocialAuthor`/`GenuiXPost*`/`GenuiLinkedInPost`); `src/gen-ui/i18n/genui-i18n.ts:52` (`diagram.empty`) and `:90-119` (`social.*`); `src/gen-ui/render-context.ts:103` (`GenuiBlockState`); `src/gen-ui/components/_genui-palette.scss:14-35`; `src/assets/theme/variables.scss` (palette token hexes).
- The `saaskit/angular` reference checkout at `/home/demerson/development/saaskit/angular` holds no counterpart (searched 2026-12-16 for `GenuiSocialPost`, `GenuiDiagram`, `genui-social-post` and `genui-diagram` across `src/` and `tests/`; 0 matches).
