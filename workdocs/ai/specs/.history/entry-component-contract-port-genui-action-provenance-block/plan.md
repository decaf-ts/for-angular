# Entry component contract port — gen-ui slice: action provenance and block

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 117 and 118 of the shared `entry-component-contract-port` inventory,
the next two `pending` gen-ui rows in roadmap order after the in-flight gen-ui rows 102-104 and
110-116 (rows 105-109 belong to the `agent` entry and are out of this planner's scope; the graph
editor is excluded):

- `GenuiActionProvenanceComponent` (`ngx-decaf-genui-action-provenance`, added 2026-11-20 in
  `24097fad`, roadmap row 117): 62-line class at
  `src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.ts` with an
  external template (`genui-action-provenance.component.html`, 19 lines) and stylesheet
  (`genui-action-provenance.component.scss`, 66 lines). It has no `theme.ts`, no folder `README.md`,
  no component spec, no story, no `@Dynamic()` and no `IDecafComponent`; it declares
  `styleUrls` (lines 15-16) instead of `styleUrl`. The class reads
  `GenuiActionService.provenance` (line 24), truncates the payload JSON to 157 characters plus `…`
  (lines 26-35), maps `pending`/`failed`/`sent` to the `provenance.*` keys (lines 37-43) and
  pretty-prints the payload for the details view (lines 45-53). Its stylesheet carries off-palette
  hex `#16a34a`, `#4b5563`, `#9ca3af`, `#d97706`, plus `#dc2626` and `#f4f6fb` (the audit's gap
  column caps at four entries). `src/stories/gen-ui/` has no story naming it, and no file outside
  the component's own folder and `src/gen-ui/genui.module.ts`/`index.ts` imports it.
- `GenuiBlockComponent` (`ngx-decaf-genui-block`, added 2026-11-20 in `24097fad`, roadmap row 118):
  100-line class at `src/gen-ui/components/genui-block/genui-block.component.ts` with an external
  template (24 lines), stylesheet (52 lines) and spec (382 lines, 9 tests). It has no `theme.ts` and
  no folder `README.md` (the roadmap gap column omits the README because the audit falls back to
  the entry README, which only names the tag in prose at `src/gen-ui/README.md:29`), and it lacks
  `@Dynamic()` and `IDecafComponent`; it declares `styleUrls` (lines 33-34). The class owns a
  public `GenuiBlockState` (line 57), hydrates from `loadBlockState` and saves through
  `saveBlockState` (constructor effects, lines 63-87), and forwards every action to the `action`
  output plus `GenuiActionService.relay` with the secret ids (lines 89-99). Its stylesheet carries
  off-palette hex `#1f2430`, `#3b5bdb`, `#6b7280`, `#d9dee8` (plus the allowed `#fff`). Its only
  story reference is the shared `src/stories/gen-ui/genui-renderers.stories.ts`, whose meta
  component is the block but which documents the additive schedule/gantt/social renderers and has
  no story spec and no `Default` play.

Both components already sit in per-component folders and are already exported by
`src/gen-ui/index.ts:35`/`:39` (block, provenance), listed by
`src/gen-ui/genui.module.ts:2-3,13,18` and by the palette contract spec
(`src/gen-ui/components/genui-palette.spec.ts:6-7,37-38`), so no move or wiring change is due. What
is missing is the contract surface itself: `theme.ts` slot maps bound through the templates,
`@Dynamic()` + `IDecafComponent` + the media-service dark toggle, folder READMEs, a deterministic
spec for the provenance component, a dedicated story (with a `Default` play and a story spec) for
each component, and palette-only stylesheets with zero off-palette hex.

When this ships, both components live the contract the gen-ui entry already delivers in
`genui-visual`: their class hooks come from `theme.ts` byte for byte, their stylesheets compile
`_genui-palette.scss` and resolve colours through the token chain with no literal hex, each renders
through `templateUrl`/`styleUrl`, implements `IDecafComponent`, carries `@Dynamic()` and follows
the media service's dark palette, each has a folder README, a deterministic component spec and a
dedicated light/dark story set with plays, the entry README names both classes and folders, and
every existing selector, input, output, public member, hook, i18n key, persistence key and
relay behavior stays byte-identical.

## Shape

This reuses the contract pattern already delivered in the `gen-ui` entry by
`src/gen-ui/components/genui-visual/` (`theme.ts` slots, external template and stylesheet,
`IDecafComponent`, `@Dynamic()`, media-service dark toggle inside `untracked`, folder README) and
the in-flight gen-ui slices `entry-component-contract-port-genui-gantt-schedule/`,
`entry-component-contract-port-genui-social-diagram/`,
`entry-component-contract-port-genui-echart-map/`,
`entry-component-contract-port-genui-mermaid-plot/` and
`entry-component-contract-port-genui-scene3d-svg/`. No new abstraction is introduced. The rules
that change an outcome stay where they are: the action relay and its provenance signal in
`src/gen-ui/genui-action.service.ts`, the persistence helpers in `src/gen-ui/interaction-store.ts`,
the secret-field walk in `src/gen-ui/render-context.ts`, `GenuiBlockState`, the i18n catalogs in
`src/gen-ui/i18n/genui-i18n.ts` and the palette mixin in `src/gen-ui/components/_genui-palette.scss`,
all unchanged.

1. `GenuiBlockComponent` (exists) keeps its folder and renders through
   `genui-block.component.html`/`.scss` (exists), binding the slots of `genui-block/theme.ts`
   (new); it keeps its public `GenuiBlockState`, persistence, secret filtering and dispatch/relay.
2. `GenuiActionProvenanceComponent` (exists) keeps its folder and renders through
   `genui-action-provenance.component.html`/`.scss` (exists), binding the slots of
   `genui-action-provenance/theme.ts` (new); it keeps reading `GenuiActionService.provenance` and
   renders nothing before the first action.
3. Both classes (exist) gain `@Dynamic()`, the `IDecafComponent` surface and the `NgxMediaService`
   dark toggle inside `untracked`, and each gains a folder `README.md` (new).
4. `genui-action-provenance.component.spec.ts` (new) and the extended
   `genui-block.component.spec.ts` (exists) prove the contract surfaces, the theme slots through
   the DOM and the preserved behavior.
5. `src/stories/gen-ui/genui-block.stories.ts` (new) and
   `src/stories/gen-ui/genui-action-provenance.stories.ts` (new), with their
   `.stories.spec.ts` (new) each, give both components a dedicated light/dark story set with plays.
6. `src/gen-ui/README.md` (exists) names both classes and folders additively.
7. out: every selector, input, output, public member, class hook, i18n key, persistence key and
   rendered behavior stays identical; the `theme.ts` slots, `IDecafComponent` surface, palette-only
   styles, READMEs, specs, stories and registry registrations are the new observable surface.

```mermaid
flowchart LR
    A["GenuiBlockComponent (exists)"] --> B["genui-block.component.html (exists)"]
    B --> C["genui-block/theme.ts (new)"]
    A --> D["genui-block.component.scss (exists)"]
    D --> E["_genui-palette.scss (exists)"]
    A --> F["GenuiBlockState (exists)"]
    A --> G["loadBlockState/saveBlockState (exists)"]
    A --> H["GenuiActionService (exists)"]
    A --> I["NgxMediaService (exists)"]
    J["GenuiActionProvenanceComponent (exists)"] --> K["genui-action-provenance.component.html (exists)"]
    K --> L["genui-action-provenance/theme.ts (new)"]
    J --> M["genui-action-provenance.component.scss (exists)"]
    M --> E
    J --> H
    J --> I
    N["src/gen-ui/index.ts (exists, unchanged)"] --> A
    N --> J
    O["src/gen-ui/genui.module.ts (exists, unchanged)"] --> A
    O --> J
    P["genui-palette.spec.ts (exists, unchanged)"] --> A
    P --> J
    Q["genui-block.stories.ts (new)"] --> A
    R["genui-action-provenance.stories.ts (new)"] --> J
    U["genui-block.component.spec.ts (exists, extended)"] --> A
    V["genui-action-provenance.component.spec.ts (new)"] --> J
    S["src/gen-ui/README.md (exists)"] --> A
    S --> J
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both selectors, every input/output, `GenuiBlockState`, `dispatch`, `t`, the provenance computeds and every i18n key keep their names, types and behavior; both gain the contract members |
| stored data | nothing to migrate - the block keeps the `decaf.genui.state:<sessionId>:<blockId>:<specId>` key and the same snapshot shape; secret fields stay filtered on load and save; the provenance component stores nothing |
| readers | `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts`, `src/gen-ui/components/genui-palette.spec.ts`, `GenuiFenceComponent`, `GenuiPanelDockComponent`, `DcfChatMessageComponent` and `genui-visual-wiring.spec.ts` keep importing the classes from their folders; the new story files and the entry README are the new readers |
| palette | both stylesheets compile `_genui-palette.scss` and lose every off-palette literal: block `#1f2430`/`#3b5bdb`/`#6b7280`/`#d9dee8` and provenance `#16a34a`/`#4b5563`/`#9ca3af`/`#d97706`/`#dc2626`/`#f4f6fb` resolve through `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` with keyword terminals (`inherit`, `currentColor`, `transparent`) or pure white/black; the semantic status dot reads `--dcf-color-success`/`-warning`/`-danger`; `theme.ts` holds class hooks only; no token is added to `_genui-palette.scss` |

Data: none - both components render caller-supplied state and keep local UI state. The block
persists interaction state to `localStorage` through the existing helpers and key (unchanged); the
provenance component reads `GenuiActionService.provenance`. Nothing is fetched as data, migrated or
seeded by this slice.

## Surface

None - nothing consumed outside changes: no route, service, fetch or persisted shape is added. The
selectors `ngx-decaf-genui-block` and `ngx-decaf-genui-action-provenance`, the exported class
names, the `spec`/`context`/`stateKey`/`persist` inputs, the `action`/`openLink` outputs, the public
`state` field, the `t` function, the provenance computeds and every class hook keep their names and
types. The only public-contract additions are the shared `IDecafComponent` members (`className`,
`uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`) plus the `@Dynamic()` registry
registration that every gen-ui renderer already publishes.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts` pattern,
`@Dynamic()`, `IDecafComponent`, the `_genui-palette.scss` mixin, the secondary entry's exports, the
`GenuiSpec`/`GenuiActionProvenance` shapes and the story utilities already exist in the repository.

## Slices

Three slices, each independently verifiable and committed separately. S1 and S2 are **disjoint, so
parallel-safe**: their product folders, specs and story files share no file, and neither edits a
wiring file (both classes are already exported and registered from their folders). The single
implementer runs S1 then S2; S3 waits for both. Across specs, this spec runs **after** the in-flight
`entry-component-contract-port-genui-gantt-schedule/` (rows 102-103),
`entry-component-contract-port-genui-social-diagram/` (rows 104 and 110),
`entry-component-contract-port-genui-echart-map/` (rows 111-112),
`entry-component-contract-port-genui-mermaid-plot/` (rows 113-114) and
`entry-component-contract-port-genui-scene3d-svg/` (rows 115-116) land at
`src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts`,
`src/gen-ui/components/genui-node/genui-node.component.ts`,
`src/gen-ui/components/genui-palette.spec.ts` and `src/gen-ui/README.md`: this spec does **not**
edit the first four (their current content already satisfies this spec's criteria) and only appends
its entry-README text after them. No product file is shared with the in-flight harness-ui rows:
those touch `src/harness-ui/**`, `src/harness-ui/README.md` and `src/stories/harness-ui/**` only.

1. **S1 — block contract.** Create `src/gen-ui/components/genui-block/theme.ts` (6 class slots:
   `root`, `header`, `badge`, `title`, `items`, `panelHint`) and `README.md`; switch to `styleUrl`
   and bind the slots through the template with `elementClass()` on the root; de-literalise the
   stylesheet to the token chain; add `@Dynamic()`, the six `IDecafComponent` members and the dark
   toggle; extend `genui-block.component.spec.ts` (title/badge header, panel-hint branch, gap
   binding, every theme slot through the DOM, contract surface, caller-class merge, dark reaction
   and registry registration) while keeping its 9 existing behavior tests; create
   `src/stories/gen-ui/genui-block.stories.ts` and its 3-test `.stories.spec.ts`. Verification: the
   scoped lib unit run and the contract gate.
2. **S2 — action-provenance contract.** Create
   `src/gen-ui/components/genui-action-provenance/theme.ts` (9 class slots: `root`, `dot`, `label`,
   `name`, `status`, `details`, `json`, `empty`, `summary`) and `README.md`; switch to `styleUrl`
   and bind the slots through the template with `elementClass()` on the root; de-literalise the
   stylesheet including the three status colours; add `@Dynamic()`, the `IDecafComponent` members
   and the dark toggle; create `genui-action-provenance.component.spec.ts` (null state, pending/
   sent/failed labels, 157+`…` truncation, circular-payload fallback, pretty details, Portuguese
   locale, every theme slot through the DOM, contract surface, dark reaction and registry
   registration); create `src/stories/gen-ui/genui-action-provenance.stories.ts` and its 3-test
   `.stories.spec.ts`. Runs after S1. Verification: the scoped lib unit run and the contract gate.
3. **S3 — entry README, evidence and gates.** Update `src/gen-ui/README.md` once for both
   components, fill the evidence index with the real gate output, keep the shared roadmap rows
   current, and run every gate.

## Criteria

### S1: GenuiBlockComponent (P1)

The block renderer reaches the contract layout, palette-only styling and registration surface while
keeping its state, persistence, secret filtering and dispatch/relay behavior unchanged.

**Acceptance Criteria**

1. The system SHALL keep `GenuiBlockComponent` in `src/gen-ui/components/genui-block/` with
   `genui-block.component.ts`, `genui-block.component.html`, `genui-block.component.scss`,
   `theme.ts`, `genui-block.component.spec.ts` and `README.md`; the class SHALL render through
   `templateUrl` and `styleUrl` (singular) with no inline `template:` or `styles:` property and no
   `styleUrls`; `src/gen-ui/index.ts:35` SHALL keep exporting the class from
   `./components/genui-block/genui-block.component`; `src/gen-ui/genui.module.ts:3,13` SHALL keep
   importing and listing it; `src/gen-ui/components/genui-fence/genui-fence.component.ts:11,30`,
   `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.ts:10,27`,
   `src/agent/components/chat-message/chat-message.component.ts:17,56`,
   `src/gen-ui/components/genui-palette.spec.ts:7,38` and
   `src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts:9,31` SHALL keep importing it from
   that folder; and no file SHALL import another path for it.
2. The component SHALL keep its public contract: selector `ngx-decaf-genui-block`; inputs `spec`
   (`GenuiSpec`, required), `context` (`GenuiRenderContext`, default `EMPTY_GENUI_CONTEXT`),
   `stateKey` (`string | null`, default `null`), `persist` (`boolean`, default `true`); outputs
   `action` (`GenuiActionRequest`) and `openLink` (`GenuiOpenLinkEvent`); public
   `state: GenuiBlockState`; public `t` function delegating to `GenuiI18nService.t`; no
   `ChangeDetectionStrategy` added (POLICY). The render behavior SHALL stay identical:
   `state.configure(spec, context, collectSecretIds(spec))` on every spec/context change; the
   persisted key `${sessionId}:${blockId}:${specId}` tracked so state hydrates once from
   `loadBlockState(context, secretIds)` when `persist()` is true; the save effect SHALL skip while
   `persist()` is false or while `sessionId === ''` and `blockId` is the empty-context default, and
   otherwise write `saveBlockState(context, snapshot, secretIds)`; `dispatch(name, payload)` SHALL
   emit `{ name, payload, blockId, specId }` on `action` and SHALL relay `{ ...request, sessionId }`
   to `GenuiActionService.relay` with `state.secretIds()`; `src/gen-ui/genui-action.service.ts`,
   `src/gen-ui/interaction-store.ts`, `src/gen-ui/render-context.ts` and the i18n catalogs SHALL
   stay unchanged.
3. The `.html` SHALL keep the root `section` with `[attr.data-genui-block]="state.context().blockId"`,
   `[attr.data-genui-spec]="state.context().specId"` and `elementClass()`; the header SHALL render
   only when `spec().title` is truthy, carrying the localized `panel.badge` badge and the
   `spec().title` heading; WHEN `spec().panel` is true the template SHALL render the localized
   `block.panelFallback` paragraph and no items container; otherwise it SHALL render the items
   container with `[style.gap.px]="spec().gap ?? 16"` and one
   `<ngx-decaf-genui-node [node]="item" [state]="state" [depth]="0" />` per item; the template SHALL
   always end with `<ngx-decaf-genui-action-provenance />`.
4. The system SHALL expose `IGenuiBlockTheme` and `genuiBlockTheme` (`as const satisfies`) in
   `theme.ts` with the 6 slots `root`, `header`, `badge`, `title`, `items` and `panelHint` holding
   `genui-block`, `genui-block__header`, `genui-block__badge`, `genui-block__title`,
   `genui-block__items` and `genui-block__panel-hint` byte for byte; the component SHALL expose
   `protected readonly theme: IGenuiBlockTheme = genuiBlockTheme`; the template SHALL bind every
   non-root slot through `theme.<slot>` and the root through `elementClass()`; and the spec SHALL
   walk every slot through the rendered DOM reading each class string from the theme constant.
5. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-genui-block-<generated value>`, a `locale` model, a `refreshing` model, an
   `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root slot
   with caller classes; the root `section` SHALL bind `elementClass()`; the class SHALL carry
   `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
   `NgxMediaService.isDarkModeSignal()` inside `untracked` using an injected host `ElementRef`;
   `NgxRenderingEngine.components('ngx-decaf-genui-block').constructor` SHALL resolve to the class.
6. The block `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values (every
   hex except `#fff`, `#ffffff`, `#000`, `#000000`), zero `rgb()`/`rgba()`/`hsl()`/`hsla()`
   literal other than pure black or white alpha, and zero relative `src/lib` imports; the stylesheet
   SHALL start with `@use "../genui-palette";` and `@include genui-palette.dark-palette;`, SHALL keep
   the root flex column layout, border, radius, padding, background and font rules and the badge
   accent fill, and SHALL resolve its text, surface, border, accent and muted colours through the
   `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` chain with keyword terminals or
   pure white/black, so `src/gen-ui/components/genui-palette.spec.ts` keeps finding the 12 dark
   `--decaf-*` tokens and none outside `.dcf-palette-dark`.
7. The extended deterministic spec `genui-block.component.spec.ts` SHALL keep its 9 existing
   behavior tests green and SHALL add: the title header with the `Panel` badge and the heading,
   absence of the header without a title; the `block.panelFallback` branch with no items and no
   node; the items gap from `spec.gap` (24px) and the 16px default; one assertion per theme slot
   through the DOM from `genuiBlockTheme`; the `IDecafComponent` surface, the `dcf-genui-block-`
   uid default, `elementClass` caller merge and the `enableDarkMode`/media-signal dark toggle; and
   the renderable registration.
8. The system SHALL add `src/stories/gen-ui/genui-block.stories.ts` with the
   `Components/Gen UI/Block` meta, `component: GenuiBlockComponent`, the module JSDoc summary,
   `provideHttpClient()` plus `provideGenui({ autoRelay: false })` providers, meta args
   `context`/`persist: false`/`action`/`openLink`, and the exports `Default` (with a play asserting
   the title header, the `Panel` badge and a rendered `.genui-text` node and no provenance), `Panel`
   (with a play asserting the panel hint and no items), `Action provenance` (with a play clicking a
   `.genui-button` and waiting for `.genui-provenance` with `data-status="sent"` and the action
   name), `Empty` (empty items) and `Dark mode` (decorator entering dark plus the in-canvas
   toggle); and it SHALL add `genui-block.stories.spec.ts` with 3 tests pinning the meta, the args
   and outputs, every export and the plays.

### S2: GenuiActionProvenanceComponent (P1)

The provenance renderer reaches the contract layout, palette-only styling and registration surface
while keeping its service-driven states, truncation and localized labels unchanged.

**Acceptance Criteria**

9. The system SHALL keep `GenuiActionProvenanceComponent` in
   `src/gen-ui/components/genui-action-provenance/` with
   `genui-action-provenance.component.ts`, `.html`, `.scss`, `theme.ts`,
   `genui-action-provenance.component.spec.ts` and `README.md`; the class SHALL render through
   `templateUrl` and `styleUrl` (singular) with no inline `template:` or `styles:` property and no
   `styleUrls`; `src/gen-ui/index.ts:39` SHALL keep exporting the class and
   `src/gen-ui/genui.module.ts:2,18` SHALL keep importing and listing it; and no file SHALL import
   another path for it.
10. The component SHALL keep its public contract: selector
    `ngx-decaf-genui-action-provenance`; the `provenance` signal read from `GenuiActionService`;
    `summary` computing `JSON.stringify(payload)` truncated to `slice(0, 157)` plus `…` when longer
    than 160 characters and `''` on a throw; `statusLabel` resolving `provenance.pending`,
    `provenance.failed` and `provenance.sent`; `details` pretty-printing the payload with
    `JSON.stringify(payload, null, 2)` and returning `''` on a throw; and the `title`,
    `actionLabel`, `payloadLabel` and `emptyLabel` fields resolving `provenance.title`,
    `block.actionName`, `block.payload` and `block.noPayload`; no `ChangeDetectionStrategy` added
    (POLICY); with `provenance() === null` the template SHALL render nothing.
11. The `.html` SHALL keep the root `div` with `role="status"`, `[attr.data-status]="current.status"`
    and `[attr.aria-label]="title"`, the `aria-hidden` dot, the `{{ actionLabel }}:` label, the
    `current.name` code, the `statusLabel()` span, the details element labelled `{{ payloadLabel }}`
    with the `details()` pre or the `emptyLabel` span, and the `aria-hidden` truncated summary code;
    the root SHALL bind `elementClass()` and every other element SHALL bind its hook through
    `theme.<slot>`.
12. The system SHALL expose `IGenuiActionProvenanceTheme` and `genuiActionProvenanceTheme`
    (`as const satisfies`) in `theme.ts` with the 9 slots `root`, `dot`, `label`, `name`, `status`,
    `details`, `json`, `empty` and `summary` holding `genui-provenance`,
    `genui-provenance__dot`, `genui-provenance__label`, `genui-provenance__name`,
    `genui-provenance__status`, `genui-provenance__details`, `genui-provenance__json`,
    `genui-provenance__empty` and `genui-provenance__summary` byte for byte; the component SHALL
    expose `protected readonly theme: IGenuiActionProvenanceTheme = genuiActionProvenanceTheme`; the
    template SHALL bind every non-root slot through `theme.<slot>`; and the spec SHALL walk every
    slot through the rendered DOM reading each class string from the theme constant.
13. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
    defaulting to `dcf-genui-action-provenance-<generated value>`, a `locale` model, a `refreshing`
    model, an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining
    the root slot with caller classes; the root `div` SHALL bind `elementClass()`; the class SHALL
    carry `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
    `NgxMediaService.isDarkModeSignal()` inside `untracked` using an injected host `ElementRef`;
    `NgxRenderingEngine.components('ngx-decaf-genui-action-provenance').constructor` SHALL resolve
    to the class.
14. The provenance `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values
    (every hex except `#fff`, `#ffffff`, `#000`, `#000000`), zero `rgb()`/`rgba()`/`hsl()`/`hsla()`
    literal other than pure black or white alpha, and zero relative `src/lib` imports; the
    stylesheet SHALL start with `@use "../genui-palette";` and
    `@include genui-palette.dark-palette;`, SHALL keep the flex row layout, gap, margin, padding,
    radius, font-size rules and the details/pre block, and SHALL resolve its surfaces, borders,
    muted text and the three status dot colours through the token chain (`--dsl-g-*` →
    `--dsw-alias-*` → `--decaf-*` → `--dcf-color-success`/`-warning`/`-danger`) with keyword
    terminals or pure white/black, so `genui-palette.spec.ts` keeps finding the 12 dark `--decaf-*`
    tokens and none outside `.dcf-palette-dark`.
15. The new deterministic spec `genui-action-provenance.component.spec.ts` SHALL use TestBed with
    `provideHttpClient()` and `provideHttpClientTesting()` (no network) and SHALL prove: nothing
    renders while `provenance()` is null; the pending, sent and failed status labels with their
    `data-status` values; the action name, `Action:` label and pretty-printed details JSON; the
    161+-character payload summary truncated to 157 characters plus `…`; a circular payload
    rendering `block.noPayload` with no pre and no summary; the Portuguese locale labels; one
    assertion per theme slot through the DOM from the theme constant; the `IDecafComponent`
    surface, the `dcf-genui-action-provenance-` uid default, the caller-class merge and the
    `enableDarkMode`/media-signal dark toggle; and the renderable registration.
16. The system SHALL add `src/stories/gen-ui/genui-action-provenance.stories.ts` with the
    `Components/Gen UI/Action provenance` meta, `component: GenuiActionProvenanceComponent`, the
    module JSDoc summary, a deterministic `GenuiActionService` stub (`useValue` exposing a
    `provenance` signal), and the exports `Default` (sent record, with a play asserting the root,
    `data-status="sent"`, the action name and the details JSON), `Pending`, `Failed`, `Empty` (null
    record) and `Dark mode` (decorator entering dark plus the in-canvas toggle); and it SHALL add
    `genui-action-provenance.stories.spec.ts` with 3 tests pinning the meta, the stub records and
    every export and play.

### S3: entry README, evidence, roadmap and gates (P1)

Both components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the entry README and the series guide kept current.

**Acceptance Criteria**

17. The system SHALL update `src/gen-ui/README.md` to name `GenuiBlockComponent`
    (`components/genui-block/`) and `GenuiActionProvenanceComponent`
    (`components/genui-action-provenance/`) additively, keeping every existing statement in the
    quick-start, theming, security and i18n sections true and not rewording another slice's text.
18. The evidence index SHALL record the scoped lib unit run, lint, the spec typecheck, the lib
    typecheck, both contract-gate modes and the parent roadmap gate with their exit status at the
    reviewed HEAD.
19. The shared roadmap rows 117 and 118 SHALL read
    `in spec entry-component-contract-port-genui-action-provenance-block` in `roadmap.md` (status
    and spec column) and in `evidence/inventory.tsv` (status column); row 101 SHALL stay `excluded`;
    rows 102-116 and row 119 SHALL stay outside this spec; and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs`
    SHALL exit 0 in default mode.
20. The scoped lib unit run SHALL pass the block component spec, the provenance component spec,
    both 3-test story specs, the visual-wiring spec and the palette spec with both components in
    its table; the lint gate and the two TypeScript gates SHALL pass; and
    `node workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs --contract`
    SHALL exit 0 at the reviewed HEAD, proving the six artifacts per component, the 6 + 9 theme
    slots bound through the templates, `@Dynamic()`, `IDecafComponent`, the palette-only sources,
    the index/module/palette-spec wiring, both stories with their `Default` plays and the entry
    README names.

## Out of scope

| Excluded | Why |
| --- | --- |
| Rows 102-116 (`GenuiGanttComponent`, `GenuiScheduleComponent`, `GenuiSocialPostComponent`, `GenuiDiagramComponent`, `GenuiEchartComponent`, `GenuiMapComponent`, `GenuiMermaidComponent`, `GenuiPlotComponent`, `GenuiScene3dComponent`, `GenuiSvgComponent`) and their specs | In flight; this spec runs after them at the entry README and never edits their files or spec folders |
| Rows 105-109 and 119-121 (agent entry, fence, node, panel dock) and every later row | Rows 105-109 belong to another entry; row 119 is the next gen-ui row after this pair; this planner's scope is harness-ui and gen-ui entries, taking rows 117 and 118 in roadmap order |
| The graph editor rows (`src/diagrams/components/graph/**`) | Program scope excludes the graph editor (owner decision 2026-12-16, "nao pow, nao inclui graph!") |
| Moving either component into a new folder or editing `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts` or `src/gen-ui/components/genui-palette.spec.ts` | Both already live in per-component folders and are already exported, module-listed and palette-tested; no wiring change is due |
| Rewriting `src/stories/gen-ui/genui-renderers.stories.ts` or adding a spec for it | It documents the additive schedule/gantt/social renderers through the block; this slice adds dedicated per-component stories instead |
| Changing `GenuiActionService`, the `GenuiActionProvenance` shape, `GenuiBlockState`, `loadBlockState`/`saveBlockState`, `collectSecretIds`, `dispatch`/relay semantics, the persistence key or the `GenuiSpec`/`GenuiRenderContext` types | They are the proven behavior contracts; the components keep importing them unchanged |
| Renaming the `genui-block*`/`genui-provenance*` class hooks or changing the `data-genui-*`, `role`, `aria-*` bindings | They are the published selector and accessibility contract used by the existing specs and the stories |
| Adding a colour token to `_genui-palette.scss` or a new semantic token | The 12 dark tokens are the entry contract; the status dot resolves through the core `--dcf-color-success`/`-warning`/`-danger` tokens; no new token is invented |
| Adding `ChangeDetectionStrategy.OnPush` | Program policy: an existing component that lacks it stays as-is |
| Adding i18n keys or changing copy | Every visible string resolves through existing `panel.badge`, `block.panelFallback`, `provenance.*`, `block.actionName`, `block.payload` and `block.noPayload` keys |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, lint and the two typechecks settle this delivery |
| Screenshots of any state | Program evidence policy (2026-12-16): no PNG evidence; a visual check is prose in `REPORT.md` |
| Adding seed data or fixtures | Both components persist nothing beyond the block's existing interaction snapshot |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two rows in this spec | Rows 117 (`GenuiActionProvenanceComponent`, 62 class lines) and 118 (`GenuiBlockComponent`, 100 lines), three slices | Both are the next `pending` gen-ui rows in roadmap order, both sit far below the program's 1144-line solo benchmark, and they share no product file | n |
| Slice order | S1 (block) then S2 (provenance); S3 after both | The slices are technically disjoint (no shared wiring), but one implementer runs them in order and the palette/contract pattern is identical; S3 owns the single entry-README edit | n |
| Shared-file sequencing against in-flight gen-ui rows 102-116 | This spec runs after `entry-component-contract-port-genui-gantt-schedule`, `genui-social-diagram`, `genui-echart-map`, `genui-mermaid-plot` and `genui-scene3d-svg` land at `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts`, `src/gen-ui/components/genui-node/genui-node.component.ts`, `src/gen-ui/components/genui-palette.spec.ts` and `src/gen-ui/README.md` | Those specs edit those files; this spec edits only the entry README (additively) and none of the other four, so running concurrently would conflict only on the README text | y |
| Shared files against in-flight harness-ui rows | No shared file: those rows touch `src/harness-ui/**`, `src/harness-ui/README.md` and `src/stories/harness-ui/**` only | Different secondary entry; the gen-ui entry is untouched by those slices | y |
| Folder layout | Keep `src/gen-ui/components/genui-block/` and `src/gen-ui/components/genui-action-provenance/` | Both already live in per-component folders with their template and stylesheet; only `theme.ts`, the README, the spec and the story are missing | n |
| Theme shape | Class-name slots (6 block, 9 provenance) whose values are the current hooks byte for byte; colours stay in token-based SCSS compiled with `_genui-palette.scss` | Matches the delivered `genui-visual` precedent: gen-ui styling is design-system token SCSS, not Tailwind utilities; the slots are the hooks the specs and consumers already select | n |
| Palette conversion | Replace the off-palette literals with the `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` chain and keyword terminals; the status dot reads `--dcf-color-success`/`-warning`/`-danger` with `currentColor` as terminal; `#fff` stays allowed | The component skill's palette rule allows reading core tokens with their own local fallback, and `genui-visual` already resolves `--dcf-color-danger` with a keyword terminal; the audit flags the current Tailwind-gray literals as off-palette | n |
| Block title/empty branches | Keep the header conditional on `spec().title`, and the panel/items branch on `spec().panel`; the provenance child always renders | Current behavior; the stories and the extended spec pin both branches | n |
| Provenance uid prefix | `dcf-genui-action-provenance-<generated>` | Mirrors the chat-message convention (tag minus `ngx-` becomes `dcf-`); the tag itself is unchanged | n |
| Block gap binding | Keep `[style.gap.px]="spec().gap ?? 16"` as behavior, not styling | It applies model-authored spacing per spec; the component skill forbids static style attributes, not data-driven bindings (the `genui-visual` height binding is the same case) | n |
| Dedicated stories | Add `genui-block.stories.ts` and `genui-action-provenance.stories.ts` rather than extending `genui-renderers.stories.ts` | The storybook skill gives every component its own file with the canonical set and a `Default` play; the shared renderers story exercises additive renderers through the block and has no story spec | n |
| `GenuiModule` registration | Both components stay listed exactly as today; the module is not edited | They are already in `GenuiModule`; no new export is added | n |
| Neighbour gate relaxation | None needed | Every `check-*.mjs` was scanned on 2026-12-16: the only match for rows 117/118 is the scene3d-svg gate's list of rows whose status must stay valid and not be assigned to its spec; this spec's assignment keeps row 117 valid. No gate pins row 117/118, either class, either tag or either folder | y |
| `saaskit/angular` counterpart | None; the reference checkout was searched on 2026-12-16 for both classes, tags and folder names (0 matches) | The owner asked to inspect the counterpart before porting; the roadmap records `saaskit: none` for both rows | y |

**Parallel safety.** S1 and S2 are disjoint (product folders, specs and story files) and share no
wiring file, so they are parallel-safe; the single implementer runs them in order and S3 follows.
Across specs, no in-flight harness-ui row shares a file; the in-flight gen-ui rows 102-116 sequence
before this spec only at the entry README, which this spec edits additively after them; the next
gen-ui row (119) shares no file.

**Open questions:** none blocking - the pairing, the slice order, the folder layout, the theme
shapes, the palette conversion, the branch preservation, the uid prefix, the dedicated stories and
the module decision are recorded above and do not stop the deliverable.

## Differences from the source

None - no visual design source binds this change; the current components are the evidence, and the
contract in `decaf-angular-component`, the `genui-visual` precedent, the `chat-message` contract
surface and the styling skill's palette define the target.

## Sources

- Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Scope instruction, 2026-12-16 (verbatim, as relayed): only harness-ui and gen-ui entries; next pending gen-ui rows after 116 are 117 then 118; rows 105-109 belong to other entries; graph excluded; one component only if above the 1144-line solo benchmark.
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 117 and 118, `evidence/inventory.tsv`); the freshest sliced templates `entry-component-contract-port-genui-scene3d-svg/` (rows 115-116) and `entry-component-contract-port-genui-mermaid-plot/` (rows 113-114).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract, README, secondary-entry isolation), `decaf-angular-styling` (palette, dark, hook naming), `decaf-angular-storybook` (canonical set, closing `Dark mode`, `getStoryMeta`, plays), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state - block: `src/gen-ui/components/genui-block/genui-block.component.ts` (100 lines; imports 1-15, class JSDoc 17-30, `@Component` 31-37 with selector 32, `templateUrl` 33, `styleUrls` 34, imports 35, standalone 36; class 38, injected `actions` 39 and `i18n` 40, `spec` 43, `context` 45, `stateKey` 47, `persist` 49, `action` 52, `openLink` 54, `state` 57, `t` 59, `configuredKey` 61, constructor 63-87 with the configure/hydrate effect 64-77 and the save effect 79-86, `dispatch` 89-99); `genui-block.component.html` (24 lines; root 1-5, header 7-10, badge 8, title 9, panel hint 13-14, items 16-20, provenance child 23); `genui-block.component.scss` (52 lines; palette 1-3, host 5-9, root 11-19, header 21-25, badge 27-35, title 37-41, items 43-46, panel hint 48-52); `genui-block.component.spec.ts` (382 lines, 9 tests at 127, 188, 200, 223, 250, 275, 285, 292, 330).
- Current state - provenance: `src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.ts` (62 lines; imports 1-3, class JSDoc 5-12, `@Component` 13-18 with selector 14, `templateUrl` 15, `styleUrls` 16, standalone 17; class 19, injected `actions` 20 and `i18n` 21, `provenance` 24, `summary` 26-35, `statusLabel` 37-43, `details` 45-53, `title` 55, `actionLabel` 57, `payloadLabel` 59, `emptyLabel` 61); `.html` (19 lines; root 2, dot 3, label 4, name 5, status 6, details 7, summary 8, pre 10, empty 12, summary code 16); `.scss` (66 lines; palette 1-3, host 5-7, root 9-20, dot 22-27, sent 29-31, failed 33-35, pending 37-39, name 41-43, summary 45-51, details 53-55, json 57-65).
- Consumers and wiring: `src/gen-ui/index.ts:35` (block) and `:39` (provenance); `src/gen-ui/genui.module.ts:2` (provenance import), `:3` (block import), `:13` (block in `COMPONENTS`), `:18` (provenance in `COMPONENTS`); `src/gen-ui/components/genui-fence/genui-fence.component.ts:11,30` and `.html:9`; `src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.ts:10,27`; `src/agent/components/chat-message/chat-message.component.ts:17,56`; `src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts:9,30-31`; `src/gen-ui/components/genui-palette.spec.ts:6-7,37-38` with the 12 `DARK_TOKENS` at 21-34.
- Stories: `src/stories/gen-ui/genui-renderers.stories.ts` (162 lines; meta 18-27 with `title: 'Components/Gen UI/Renderers'` at 19 and `component: GenuiBlockComponent` at 20; schedule/gantt/x-post/linkedin stories 31-140; closing `DarkMode` 142-161); no `.stories.spec.ts`; no story names the provenance class.
- Entry README: `src/gen-ui/README.md` quick start 7-29 (`ngx-decaf-genui-block` at 29), theming 99-111, security boundaries 145-157 (`provenance` at 154), heavy engines 159-164, i18n 166-169; it names neither class nor folder.
- Palette and tokens: `src/gen-ui/components/_genui-palette.scss` (12 dark `--decaf-*` tokens under `.dcf-palette-dark`); core tokens in `src/assets/theme/variables.scss:152` (`--dcf-color-success`), `:159` (`--dcf-color-warning`), `:166` (`--dcf-color-danger`), `:203-212` (`--dcf-color-gray-0..9`); accepted chain example `src/gen-ui/components/genui-visual/genui-visual.component.scss:27,32`.
- Shared contracts: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`), `src/lib/services/media/media.service.ts:98` (`isDarkModeSignal`), `:812` (`toggleClass`), `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`), `src/lib/shared/helpers.ts:352` (`generateRandomValue`), `src/lib/engine/index.ts:18` re-export of `NgxRenderingEngine`, `src/lib/components/card/card.component.spec.ts:306` registry assertion pattern.
- Unchanged dependencies: `src/gen-ui/genui-action.service.ts:76-115` (`relay` and the provenance signal), `src/gen-ui/interaction-store.ts:62`/`:100` (`loadBlockState`/`saveBlockState`), `src/gen-ui/render-context.ts:103-340` (`GenuiBlockState`) and `:351-374` (`collectSecretIds`), `src/gen-ui/types.ts:140-147` (`GenuiSpec`), `src/gen-ui/i18n/genui-i18n.ts:21-24`/`:67-71`/`:139-142`/`:186-190` (`block.actionName`, `block.payload`, `block.noPayload`, `panel.badge`, `block.panelFallback`, `provenance.title`, `provenance.pending`, `provenance.sent`, `provenance.failed`).
- The `saaskit/angular` reference checkout at `/home/demerson/development/saaskit/angular` holds no counterpart (searched 2026-12-16 for `GenuiBlock`, `GenuiActionProvenance`, `genui-block` and `genui-action-provenance` across `src/` and `tests/`; 0 matches).
