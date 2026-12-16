# Entry component contract port — gen-ui slice: panel dock

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap row 121 of the shared `entry-component-contract-port` inventory, the last
`pending` gen-ui row after the in-flight gen-ui rows 102-104 and 110-120 (rows 105-109 and 122
belong to the `agent` entry and are out of this planner's scope; the graph editor is excluded):

- `GenuiPanelDockComponent` (`ngx-decaf-genui-panel-dock`, added 2026-11-20 in `24097fad`, roadmap
  row 121): 64-line class at `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.ts`
  with an external template (`genui-panel-dock.component.html`, 19 lines), stylesheet
  (`genui-panel-dock.component.scss`, 61 lines) and a 3-test spec (74 lines). It has no `theme.ts`,
  no folder `README.md`, no `@Dynamic()` and no `IDecafComponent`; it declares `styleUrls` (line 26)
  instead of `styleUrl`. The class reads the session panel spec through
  `panels.forSession(this.context().sessionId)` (line 54) and clears it on `close()` (lines 60-63);
  the template renders the localized title fallback, badge, close button and the docked
  `ngx-decaf-genui-block` or the localized empty paragraph. Its stylesheet carries off-palette hex
  `#d9dee8` (line 12), `#e5e7eb` (line 24), `#eef2ff` (line 31), `#3730a3` (line 32) and `#6b7280`
  (line 60), plus the allowed `#fff`. It already has a dedicated story set
  (`src/stories/gen-ui/genui-panel-dock.stories.ts`, 169 lines, five exports ending in `Dark mode`,
  four plays) and a 3-test story spec, so the roadmap records no story gap. The entry README
  (`src/gen-ui/README.md`) never names the class, its tag or its folder.

What is missing is the contract surface itself: `theme.ts` slot maps (7 class hooks) bound through
the template with `elementClass()` on the existing root `aside`, `@Dynamic()` + `IDecafComponent` +
the media-service dark toggle, a folder README, deterministic contract proofs on top of the 3
behavior tests, palette-only stylesheet with zero off-palette hex, and the additive entry-README
text.

When this ships, the panel dock lives the contract the gen-ui entry already delivers in
`genui-visual`: its class hooks come from `theme.ts` byte for byte, its stylesheet compiles
`_genui-palette.scss` and resolves colours through the token chain with no literal hex, it renders
through `templateUrl`/`styleUrl`, implements `IDecafComponent`, carries `@Dynamic()` and follows the
media service's dark palette, it has a folder README and deterministic contract proofs, the entry
README names the class and folder, and every existing selector, input, output, public member, class
hook, i18n key and rendered behavior stays byte-identical.

## Shape

This reuses the contract pattern already delivered in the `gen-ui` entry by
`src/gen-ui/components/genui-visual/` (`theme.ts` slots, external template and stylesheet,
`IDecafComponent`, `@Dynamic()`, media-service dark toggle inside `untracked`, folder README) and
the in-flight gen-ui slices `entry-component-contract-port-genui-gantt-schedule/`,
`entry-component-contract-port-genui-social-diagram/`,
`entry-component-contract-port-genui-echart-map/`,
`entry-component-contract-port-genui-mermaid-plot/`,
`entry-component-contract-port-genui-scene3d-svg/`,
`entry-component-contract-port-genui-action-provenance-block/` and
`entry-component-contract-port-genui-fence-node/`. No new abstraction is introduced. The rules
that change an outcome stay where they are: the session panel store and its merge in
`GenuiPanelService` (`src/gen-ui/genui-panel.service.ts`), the panel spec merge in
`src/gen-ui/panel.ts`, the render context in `src/gen-ui/render-context.ts`, the docked block in
`GenuiBlockComponent`, the i18n catalogs in `src/gen-ui/i18n/genui-i18n.ts` and the palette mixin
in `src/gen-ui/components/_genui-palette.scss`, all unchanged.

1. `GenuiPanelDockComponent` (exists) keeps its folder and renders through
   `genui-panel-dock.component.html`/`.scss` (exists), binding the slots of
   `genui-panel-dock/theme.ts` (new) with `elementClass()` on the existing root `aside`; it keeps
   reading `panels.forSession(context().sessionId)`, re-emitting `action`/`openLink` and clearing
   the session panel on `close()`.
2. `GenuiPanelService` (exists) keeps `forSession`/`clear` unchanged; it is the in-memory panel
   store the dock reads.
3. `GenuiBlockComponent` (exists) keeps rendering the docked `spec` and re-emitting its outputs
   into the dock; unchanged.
4. The class (exists) gains `@Dynamic()`, the `IDecafComponent` surface and the `NgxMediaService`
   dark toggle inside `untracked`, plus `README.md` (new) and extended spec proofs.
5. `src/gen-ui/README.md` (exists) names the class and its folder additively.
6. out: the story set (`src/stories/gen-ui/genui-panel-dock.stories.ts` and its story spec) stays
   as it is and keeps pinning the external-template render; every selector, input, output, public
   member, class hook, i18n key and rendered behavior stays identical.

```mermaid
flowchart LR
    A["GenuiPanelDockComponent (exists)"] --> B["genui-panel-dock.component.html (exists, edited)"]
    B --> C["genui-panel-dock/theme.ts (new)"]
    A --> D["genui-panel-dock.component.scss (exists, edited)"]
    D --> E["_genui-palette.scss (exists)"]
    A --> F["GenuiPanelService.forSession/clear (exists)"]
    A --> G["GenuiBlockComponent (exists)"]
    A --> H["GenuiI18nService panel.* keys (exists)"]
    A --> I["NgxMediaService (exists)"]
    J["src/gen-ui/index.ts (exists, unchanged)"] --> A
    K["src/gen-ui/genui.module.ts (exists, unchanged)"] --> A
    L["genui-palette.spec.ts (exists, unchanged)"] --> A
    M["genui-panel-dock.stories.ts (exists, unchanged)"] --> A
    N["genui-visual-wiring.spec.ts (exists, unchanged)"] --> A
    O["src/gen-ui/README.md (exists, edited)"] --> A
    P["genui-panel-dock.component.spec.ts (exists, extended)"] --> A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - the selector, the `context` input, the `action`/`openLink`/`closed` outputs, the `title`/`emptyText`/`closeLabel`/`badge` fields, the `spec` computed and `close()` keep their names, types and behavior; the class gains the contract members |
| stored data | nothing to migrate - the dock stores nothing; the session panel lives in the `GenuiPanelService` signal and is unchanged; the dock continues to clear it on close |
| readers | `src/gen-ui/index.ts:38`, `src/gen-ui/genui.module.ts:7,17`, `src/gen-ui/components/genui-palette.spec.ts:10,41` and `src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts:10,39-44` keep importing the class from its folder; the story set, its story spec and the entry README are the new readers of the contract text |
| palette | the stylesheet loses `#d9dee8`, `#e5e7eb`, `#eef2ff`, `#3730a3` and `#6b7280`: borders, surface and muted text resolve through `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` with keyword terminals, the badge fill becomes a tint of `--dcf-color-secondary` (e.g. `color-mix(...)` with `transparent`) and the badge text resolves through `--dsl-g-accent` → `--decaf-accent-color` → `--dcf-color-secondary` with a keyword terminal; `theme.ts` holds class hooks only; no token is added to `_genui-palette.scss` |

Data: none - the dock renders the in-memory session panel spec published by fences and keeps no
storage of its own; nothing is fetched, migrated or seeded by this slice.

## Surface

None - nothing consumed outside changes: no route, service, fetch or persisted shape is added. The
selector `ngx-decaf-genui-panel-dock`, the exported class name, the `context` input, the
`action`/`openLink`/`closed` outputs, the public `title`/`emptyText`/`closeLabel`/`badge`/`spec`
members, the `close()` method and every class hook keep their names and types. The only
public-contract additions are the shared `IDecafComponent` members (`className`, `uid`, `locale`,
`refreshing`, `enableDarkMode`, `elementClass`) plus the `@Dynamic()` registry registration that
every gen-ui renderer already publishes.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts` pattern,
`@Dynamic()`, `IDecafComponent`, the `_genui-palette.scss` mixin, the secondary entry's exports,
the `GenuiSpec`/`GenuiRenderContext` shapes and the story utilities already exist in the repository.

## Slices

Two slices, sequentially dependent: S2 records the delivered HEAD, so the single implementer runs
S1 and then S2 (the slice order is not a parallel opportunity).

Across specs, this spec runs **after** the in-flight gen-ui rows 102-104 and 110-120
(`entry-component-contract-port-genui-gantt-schedule/` rows 102-103,
`entry-component-contract-port-genui-social-diagram/` rows 104 and 110,
`entry-component-contract-port-genui-echart-map/` rows 111-112,
`entry-component-contract-port-genui-mermaid-plot/` rows 113-114,
`entry-component-contract-port-genui-scene3d-svg/` rows 115-116,
`entry-component-contract-port-genui-action-provenance-block/` rows 117-118 and
`entry-component-contract-port-genui-fence-node/` rows 119-120) land at `src/gen-ui/README.md`,
which they also edit: this spec edits only the entry README among the shared gen-ui files, and
does **not** edit `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts`,
`src/gen-ui/components/genui-palette.spec.ts` or any other component folder (the dock is already
exported, module-listed and palette-tested). No product file is shared with the in-flight
harness-ui rows: those touch `src/harness-ui/**`, `src/harness-ui/README.md` and
`src/stories/harness-ui/**` only.

1. **S1 — panel-dock contract.** Create `src/gen-ui/components/genui-panel-dock/theme.ts` (7 class
   slots: `root`, `header`, `badge`, `title`, `close`, `body`, `empty`) and `README.md`; switch
   `styleUrls` to `styleUrl`; bind the root through `elementClass()` and the six other slots through
   `theme` in the template; de-literalise the stylesheet to the token chain; add `@Dynamic()`, the
   six `IDecafComponent` members and the media-service dark toggle; extend
   `genui-panel-dock.component.spec.ts` (7 theme slots through the DOM, contract surface, uid
   default, caller-class merge, dark reaction and registry registration, Portuguese labels) while
   keeping its 3 behavior tests. Verification: the scoped lib unit run and the contract gate.
2. **S2 — entry README, evidence, roadmap and gates.** Update `src/gen-ui/README.md` once for the
   component, fill the evidence index with the real gate output, keep the shared roadmap state
   current, and run every gate.

## Criteria

### S1: GenuiPanelDockComponent (P1)

The panel dock reaches the contract layout, palette-only styling and registration surface while
keeping its panel read, empty state, close behavior and output re-emission unchanged.

**Acceptance Criteria**

1. The system SHALL keep `GenuiPanelDockComponent` in
   `src/gen-ui/components/genui-panel-dock/` with `genui-panel-dock.component.ts`,
   `genui-panel-dock.component.html`, `genui-panel-dock.component.scss`, `theme.ts`,
   `genui-panel-dock.component.spec.ts` and `README.md`; the class SHALL render through
   `templateUrl` and `styleUrl` (singular) with no inline `template:` or `styles:` property and no
   `styleUrls`; `src/gen-ui/index.ts:38` SHALL keep exporting the class from
   `./components/genui-panel-dock/genui-panel-dock.component`; `src/gen-ui/genui.module.ts:7,17`
   SHALL keep importing and listing it; `src/gen-ui/components/genui-palette.spec.ts:10,41` and
   `src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts:10,39-44` SHALL keep importing it
   from that folder; and no file SHALL import another path for it.
2. The component SHALL keep its public contract: selector `ngx-decaf-genui-panel-dock`; input
   `context` (`GenuiRenderContext`, default `EMPTY_GENUI_CONTEXT`); outputs `action`
   (`GenuiActionRequest`), `openLink` (`GenuiOpenLinkEvent`) and `closed` (`void`); the public
   fields `title`, `emptyText`, `closeLabel` and `badge` resolving the `panel.title`, `panel.empty`,
   `panel.close` and `panel.badge` keys; the `spec` computed returning
   `this.panels.forSession(this.context().sessionId)`; and `close()` resolving to
   `this.panels.clear(this.context().sessionId)` followed by `this.closed.emit()`; no
   `ChangeDetectionStrategy` added (POLICY); `src/gen-ui/genui-panel.service.ts`,
   `src/gen-ui/panel.ts`, `src/gen-ui/render-context.ts` and the i18n catalogs SHALL stay
   unchanged.
3. The `.html` SHALL keep the root `aside` with `[attr.aria-label]="title"` and `elementClass()`,
   the `header` with the badge, the title heading rendering `{{ spec()?.title ?? title }}` and the
   `type="button"` close button carrying `[attr.aria-label]="closeLabel"` and `(click)="close()"`,
   the body container, the `@if (spec(); as panelSpec)` branch rendering
   `<ngx-decaf-genui-block [spec]="panelSpec" [context]="context()" ...>` with
   `(action)="action.emit($event)"` and `(openLink)="openLink.emit($event)"`, and the `@else` branch
   rendering the localized `emptyText` paragraph; every non-root element SHALL bind its hook
   through `theme.<slot>`.
4. The system SHALL expose `IGenuiPanelDockTheme` and `genuiPanelDockTheme`
   (`as const satisfies`) in `theme.ts` with the 7 slots `root`, `header`, `badge`, `title`, `close`,
   `body` and `empty` holding `genui-panel`, `genui-panel__header`, `genui-panel__badge`,
   `genui-panel__title`, `genui-panel__close`, `genui-panel__body` and `genui-panel__empty` byte for
   byte; the component SHALL expose `protected readonly theme: IGenuiPanelDockTheme =
   genuiPanelDockTheme`; and the spec SHALL walk every slot through the rendered DOM reading each
   class string from the theme constant.
5. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-genui-panel-dock-<generated value>`, a `locale` model, a `refreshing` model,
   an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root
   slot with caller classes; the root `aside` SHALL bind `elementClass()`; the class SHALL carry
   `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
   `NgxMediaService.isDarkModeSignal()` inside `untracked` using an injected host `ElementRef`
   that SHALL NOT replace any existing member;
   `NgxRenderingEngine.components('ngx-decaf-genui-panel-dock').constructor` SHALL resolve to the
   class.
6. The dock `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values (every
   hex except `#fff`, `#ffffff`, `#000`, `#000000`; the current `#d9dee8`, `#e5e7eb`, `#eef2ff`,
   `#3730a3` and `#6b7280` included), zero `rgb()`/`rgba()`/`hsl()`/`hsla()` literal other than
   pure black or white alpha, and zero relative `src/lib` imports; the stylesheet SHALL start with
   `@use "../genui-palette";` and `@include genui-palette.dark-palette;`, SHALL keep the `:host`
   block rule, the `aside` flex column with its 1px border, 14px radius, surface background,
   `max-height: 100%` and `min-height: 0`, the header flex/gap/padding/border-bottom, the badge
   font-size/uppercase/letter-spacing/radius/padding, the title margin/font-size/flex, the close
   border/background-transparent/cursor/font-size/line-height, the body padding/overflow/
   min-height and the empty margin/font-size, and SHALL resolve its border, surface, muted and
   badge accent colours through the token chain with keyword terminals or pure white/black, so
   `src/gen-ui/components/genui-palette.spec.ts` keeps finding the 12 dark `--decaf-*` tokens and
   none outside `.dcf-palette-dark`.
7. The extended deterministic spec `genui-panel-dock.component.spec.ts` SHALL keep its 3 existing
   behavior tests green (empty state, published title and body, close clears the session and emits
   `closed`) and SHALL add: one assertion per theme slot through the DOM from `genuiPanelDockTheme`
   (an empty fixture for `root`, `header`, `badge`, `title`, `close`, `body` and `empty`, plus a
   published fixture for `body`); the `IDecafComponent` surface, the `dcf-genui-panel-dock-` uid
   default, the `elementClass` caller merge and the `enableDarkMode`/media-signal dark toggle using
   a stub `NgxMediaService` (the `isDarkModeSignal` signal plus a `toggleClass` that toggles the
   host class); the renderable registration asserted through `NgxRenderingEngine`; and the
   Portuguese `panel.title`, `panel.empty`, `panel.close` and `panel.badge` labels after
   `GenuiI18nService.setLocale('pt')`.
8. The system SHALL keep `src/stories/gen-ui/genui-panel-dock.stories.ts` with the
   `Components/Gen UI/Panel Dock` meta, `component: GenuiPanelDockComponent`, the module JSDoc
   summary, the `getStoryMeta`/`provideGenui({ autoRelay: false })` providers, the meta args
   `context`/`action`/`openLink`/`closed`, and the exports `Default` (with play), `Empty` (with
   play), `Tabs` (with play), `Close` (with play) and `Dark mode`; and
   `genui-panel-dock.stories.spec.ts` SHALL keep its 3 tests pinning the meta, the args and outputs
   and every export and play.
9. The folder `README.md` SHALL document what it is, the Consumer API (`context` input,
   `action`/`openLink`/`closed` outputs, `title`/`emptyText`/`closeLabel`/`badge`/`spec` members,
   the `close()` method and the contract members), the behavior contracts (published vs empty
   panel, title fallback, close clears the session and emits), the theme-slot class contract, the
   dark mixin, the gotchas (the root hook is `genui-panel`; the dock reads the service signal so a
   published panel renders reactively; `close()` clears the session panel, it does not hide the
   dock) and the scoped spec command.

### S2: entry README, evidence, roadmap and gates (P1)

The dock is proven by the contract gate, the deterministic specs and the recorded gate commands,
with the entry README and the series guide kept current.

**Acceptance Criteria**

10. The system SHALL update `src/gen-ui/README.md` to name `GenuiPanelDockComponent`
    (`components/genui-panel-dock/`) additively, keeping every existing statement in the
    quick-start, additive-renderers, theming, visual, security and i18n sections true and not
    rewording another slice's text.
11. The evidence index SHALL record the scoped lib unit run, lint, the spec typecheck, the lib
    typecheck, both contract-gate modes and the parent roadmap gate with their exit status at the
    reviewed HEAD, plus the 20 sibling rows restored on 2026-12-16 and this spec's own row 121
    assignment.
12. The shared roadmap row 121 SHALL read
    `in spec entry-component-contract-port-genui-panel-dock` in `roadmap.md` (status and spec
    column) and in `evidence/inventory.tsv` (status column); row 101 SHALL stay `excluded`; every
    other row SHALL keep a valid status and its own spec assignment; and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`, this
    spec's gate in default mode and every sibling `check-*.mjs` in default mode SHALL exit 0.
13. The scoped lib unit run SHALL pass the dock component spec, the dock story spec, the
    visual-wiring spec and the palette spec with the dock in its component table; the lint gate and
    the two TypeScript gates SHALL pass; and
    `node workdocs/ai/specs/features/entry-component-contract-port-genui-panel-dock/check-genui-panel-dock-contract.mjs --contract`
    SHALL exit 0 at the reviewed HEAD, proving the six artifacts, the 7 theme slots bound through
    the template, `@Dynamic()`, `IDecafComponent`, the palette-only sources, the
    index/module/palette-spec wiring, the story set with its `Default` play and the entry README
    names.

## Out of scope

| Excluded | Why |
| --- | --- |
| Row 122 (`DcfChatComposerComponent`) and rows 105-109 (`agent` entry) | The dispatch named rows 121-122, but row 122 is the `agent` entry's `DcfChatComposerComponent`, already `ported` with no gaps, and rows 105-109 belong to another entry; the only remaining `pending` gen-ui row is 121 (single component, far below the 1144-line solo benchmark) |
| Rows 102-104 and 110-120 and their specs | In flight; this spec runs after them at the entry README and never edits their files or spec folders |
| The graph editor rows (`src/diagrams/components/graph/**`) | Program scope excludes the graph editor (owner decision 2026-12-16, "nao pow, nao inclui graph!") |
| Moving the component into a new folder or editing `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts` or `src/gen-ui/components/genui-palette.spec.ts` | The dock already lives in its folder and is already exported, module-listed and palette-tested; no wiring change is due |
| Rewriting `src/stories/gen-ui/genui-panel-dock.stories.ts` or its story spec | The story set is already dedicated, has four plays and a closing `Dark mode`; the roadmap records no story gap and the set stays as it is |
| Changing `GenuiPanelService`, `mergePanelSpecs`, `GenuiBlockComponent`, the `GenuiSpec`/`GenuiRenderContext` types or the i18n catalogs | They are the proven behavior contracts; the dock keeps importing them unchanged |
| Renaming the `genui-panel*` class hooks or changing the `role`, `aria-*`, `type` or `data-*` attributes | They are the published selector and accessibility contract used by the existing specs and the story plays |
| Adding a colour token to `_genui-palette.scss` or a new semantic token | The 12 dark tokens are the entry contract; the badge accent resolves through the existing core `--dcf-color-secondary` token; no new token is invented |
| Adding `ChangeDetectionStrategy.OnPush` | Program policy: an existing component that lacks it stays as-is |
| Adding i18n keys or changing copy | Every visible string resolves through the existing `panel.title`, `panel.empty`, `panel.close` and `panel.badge` keys |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, lint and the two typechecks settle this delivery |
| Screenshots of any state | Program evidence policy (2026-12-16): no PNG evidence; a visual check is prose in `REPORT.md` |
| Adding seed data or fixtures | The dock persists nothing |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Rows in this spec | One row: 121 (`GenuiPanelDockComponent`, 64 class lines), two slices | The dispatch names rows 121-122 but "takes what remains": row 122 is the `agent` entry's `DcfChatComposerComponent`, already `ported` with no gaps, and rows 105-109 are `agent` too; row 121 is the last `pending` gen-ui row and sits far below the program's 1144-line solo benchmark | n |
| Slice order | S1 (contract) then S2 (entry README, evidence, roadmap, gates) | S2 records the delivered HEAD and the entry README edit is a single file after the contract; the slices are sequentially dependent | n |
| Shared-file sequencing against in-flight gen-ui rows 102-104 and 110-120 | This spec runs after all of them land at `src/gen-ui/README.md` | Those specs append their entry-README text; this spec appends its own text after them and edits no other shared gen-ui file (the dock is already wired) | y |
| Shared files against in-flight harness-ui rows | No shared file: those rows touch `src/harness-ui/**`, `src/harness-ui/README.md` and `src/stories/harness-ui/**` only | Different secondary entry; the gen-ui entry is untouched by those slices | y |
| Folder layout | Keep `src/gen-ui/components/genui-panel-dock/` | The component already lives in its folder with template, stylesheet and spec; only `theme.ts` and the README are missing | n |
| Theme shape | 7 class-name slots (`root` `genui-panel`, `header`, `badge`, `title`, `close`, `body`, `empty`) holding the current hooks byte for byte; colours stay in token-based SCSS compiled with `_genui-palette.scss` | Matches the delivered `genui-visual` precedent; the hooks are the selectors the existing specs and story plays query; the component already has a root `aside`, so `elementClass()` binds there and no wrapper is added | n |
| Palette conversion | Replace the off-palette literals with the `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` chain and keyword terminals; the badge fill becomes a tint of `--dcf-color-secondary` and its text resolves through the accent chain; `#fff` stays allowed | The component skill's palette rule allows reading core tokens with their own local fallback, and `genui-visual` already resolves `--dcf-color-danger` with a `currentColor` terminal; the audit flags the current literals as off-palette | n |
| Story set | Keep `genui-panel-dock.stories.ts` and its 3-test story spec as they are | The set is already dedicated with `Default`, `Empty`, `Tabs`, `Close` and the closing `Dark mode`, four plays and the meta/args pinned; the roadmap records no story gap | n |
| `GenuiModule` registration | The component stays listed exactly as today; the module is not edited | It is already in `GenuiModule`; no new export is added | n |
| Neighbour gate state | None relaxed: the fence-node gate's `outside` list includes row 121 but only requires a valid status that is not its own assignment, and this spec's `in spec entry-component-contract-port-genui-panel-dock` status passes it. All 20 sibling rows restored on 2026-12-16 (80, 82-90, 104, 110-118) are flagged in `REPORT.md` and `evidence/index.md` | Every `check-*.mjs` was run in default mode on 2026-12-16 before and after the restorations; the gate outputs name each expected assignment, and the restored rows are status/spec-column only | y |
| `saaskit/angular` counterpart | None; the reference checkout was searched on 2026-12-16 for the class, tag and folder name (0 matches) | The owner asked to inspect the counterpart before porting; the roadmap records `saaskit: none` for row 121 | y |

**Parallel safety.** One component, one product slice: no parallel workstream to split. Across
specs, no in-flight harness-ui row shares a file; the in-flight gen-ui rows 102-104 and 110-120
sequence before this spec only at the entry README, which this spec edits additively after them.

**Open questions:** none blocking - the single-row decision, the slice order, the theme shape, the
palette conversion, the story decision and the neighbour gate state are recorded above and do not
stop the deliverable.

## Differences from the source

None - no visual design source binds this change; the current component is the evidence, and the
contract in `decaf-angular-component`, the `genui-visual` precedent and the styling skill's palette
define the target.

## Sources

- Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Scope instruction, 2026-12-16 (verbatim, as relayed): "Scope: ONLY harness-ui and gen-ui entries. Remaining: gen-ui rows 121-122 (last of the gen-ui block). Graph excluded; other entries out of scope." and "Task: invoke spec-lean and write the spec for the last pending gen-ui rows (currently 121 and 122; take what remains; one component only if above the 1144-line solo benchmark). Spec folder: workdocs/ai/specs/features/entry-component-contract-port-<slug>."
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` row 121, `evidence/inventory.tsv`); the freshest sliced templates `entry-component-contract-port-genui-fence-node/` (rows 119-120) and `entry-component-contract-port-genui-action-provenance-block/` (rows 117-118).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract, README, secondary-entry isolation), `decaf-angular-styling` (palette, dark, hook naming), `decaf-angular-storybook` (canonical set, closing `Dark mode`, plays), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state: `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.ts` (64 lines; imports 1-10, class JSDoc 12-22, `@Component` 23-29 with selector 24, `templateUrl` 25, `styleUrls` 26, imports 27, standalone 28; class 30, injected `panels` 31 and `i18n` 32, `context` 35, `action` 38, `openLink` 40, `closed` 42, `title` 45, `emptyText` 47, `closeLabel` 49, `badge` 51, `spec` 54, `close` 60-63); template 19 lines (aside 1, header 2, badge 3, title 4, close 5, body 7, block branch 8-14, empty 16); stylesheet 61 lines (palette 1-3, host 5-7, aside 9-17 with `#d9dee8` at 12 and `#fff` at 14, header 19-25 with `#e5e7eb` at 24, badge 27-35 with `#eef2ff` at 31 and `#3730a3` at 32, title 37-41, close 43-49, body 51-55, empty 57-61 with `#6b7280` at 60); spec 74 lines, 3 tests at 42, 49, 61.
- Consumers and wiring: `src/gen-ui/index.ts:38`; `src/gen-ui/genui.module.ts:7,17`; `src/gen-ui/components/genui-palette.spec.ts:10,41` with the 12 `DARK_TOKENS` at 21-34; `src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts:10,39-44` mounts the dock; `src/gen-ui/genui-panel.service.ts:30-41` (`forSession`) and `:56-64` (`clear`); the panel keys at `src/gen-ui/i18n/genui-i18n.ts:64-67` (English) and `:183-186` (Portuguese).
- Stories and story spec: `src/stories/gen-ui/genui-panel-dock.stories.ts` (169 lines; JSDoc 16-24, meta 72-87 with title `Components/Gen UI/Panel Dock` at 73 and `component` at 74, args 79-84, `Default` 90-110 with play, `Empty` 112-123 with play, `Tabs` 125-136 with play, `Close` 138-148 with play, `DarkMode` 150-169) plus its 3-test `genui-panel-dock.stories.spec.ts` (43 lines, tests at 12, 22, 30); story helpers `src/stories/utils/story-meta.ts` (`getStoryMeta`) and `src/stories/utils/dark-mode.ts` (`darkModeTemplate`).
- Entry README: `src/gen-ui/README.md` quick start 7-29, additive renderers 31-104, theming and dark palette 106-118, freeform visual 120-150, security boundaries 152-164, heavy engines 166-171, i18n 173-177; it names neither the dock class nor its folder.
- Palette and tokens: `src/gen-ui/components/_genui-palette.scss` (12 dark `--decaf-*` tokens under `.dcf-palette-dark`, accent mapped from `--dcf-color-secondary` at line 23); core tokens in `src/assets/theme/variables.scss:131-166` (`--dcf-color-primary`, `-secondary`, `-success`, `-warning`, `-danger` with shade/tint steps) and the `--dcf-color-gray-0..10` scale at `:203-212`; accepted chain example `src/gen-ui/components/genui-visual/genui-visual.component.scss:27,32`.
- Shared contracts: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`), `src/lib/services/media/media.service.ts:98` (`isDarkModeSignal`), `:812` (`toggleClass`), `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`), `src/lib/shared/helpers.ts:352` (`generateRandomValue`), `src/lib/engine/index.ts:18` re-export of `NgxRenderingEngine`, `src/lib/components/card/card.component.spec.ts:306` registry assertion pattern.
- Contract analog: `src/gen-ui/components/genui-visual/` (component `@Dynamic()` at 89, `@Component` 90-96, `implements IDecafComponent` at 96, `theme` at 98, host `ElementRef` 102, media service 103, `className` 111, `uid` 113, `locale` 115, `refreshing` 117, `enableDarkMode` 119, `elementClass` 130, dark effect 160-164; `theme.ts:25`/`:43`; `.scss:1-3` palette chain and `:27,32` token terminals; `.html:2,4,8,26` slot hooks; README structure). Media-service stub and contract-surface assertion pattern: `genui-visual.component.spec.ts:71-80` and `:166-184`.
- Unchanged dependencies: `src/gen-ui/genui-panel.service.ts` (`forSession`/`clear`/`publish`), `src/gen-ui/panel.ts` (`mergePanelSpecs`), `src/gen-ui/render-context.ts` (`EMPTY_GENUI_CONTEXT`, `GenuiRenderContext`), `src/gen-ui/types.ts` (`GenuiSpec`), the i18n catalogs and `_genui-palette.scss`.
- The `saaskit/angular` reference checkout at `/home/demerson/development/saaskit/angular` holds no counterpart (searched 2026-12-16 for `GenuiPanelDock`, `genui-panel-dock` and `ngx-decaf-genui-panel-dock` across `src/` and `tests/`; 0 matches).
