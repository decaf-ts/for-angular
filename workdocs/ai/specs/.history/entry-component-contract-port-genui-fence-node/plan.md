# Entry component contract port — gen-ui slice: fence and node

**Approved**: 2026-12-16 - user: "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 119 and 120 of the shared `entry-component-contract-port` inventory,
the next two `pending` gen-ui rows in roadmap order after the in-flight gen-ui rows 102-118 (rows
105-109 belong to the `agent` entry and are out of this planner's scope; the graph editor is
excluded):

- `GenuiFenceComponent` (`ngx-decaf-genui-fence`, added 2026-11-20 in `24097fad`, roadmap row 119):
  66-line class at `src/gen-ui/components/genui-fence/genui-fence.component.ts` with an external
  template (`genui-fence.component.html`, 18 lines), stylesheet (`genui-fence.component.scss`, 29
  lines) and a 7-test spec (113 lines). It has no `theme.ts`, no folder `README.md`, no
  `@Dynamic()` and no `IDecafComponent`; it declares `styleUrls` (line 29) instead of `styleUrl`.
  The class splits `text` through `splitGenuiFences` into `segments` and publishes `panel: true`
  specs once per `sessionId`/append/replace/`JSON.stringify(spec)` fingerprint to
  `GenuiPanelService.publish` inside an effect (lines 54-65); the template re-emits the block's
  `action`/`openLink` outputs and renders plain text, a localized panel hint (`block.panelFallback`)
  or an unresolved-fence `<pre>`. Its stylesheet carries off-palette hex `#6b7280` (line 18) and
  `#f7f8fb` (line 26) as `var()` fallbacks. Its story `src/stories/gen-ui/genui-fence.stories.ts`
  (171 lines, six exports ending in `Dark mode`, with a `Default` play) and its 3-test story spec
  already name the class and tag, so the roadmap records no story gap; `src/gen-ui/README.md` names
  the tag in the quick-start snippet (line 21) and in prose (line 28) but neither the class nor the
  folder. The class renders no root element: the host is styled through `:host`, so no hook exists
  for `elementClass()` to bind.
- `GenuiNodeComponent` (`ngx-decaf-genui-node`, added 2026-11-20 in `24097fad`, roadmap row 120):
  1009-line class at `src/gen-ui/components/genui-node/genui-node.component.ts` with an external
  template (`genui-node.component.html`, 804 lines), stylesheet (`genui-node.component.scss`, 1049
  lines) and a 10-test spec (163 lines). It has no `theme.ts`, no folder `README.md`, no story, no
  `@Dynamic()` and no `IDecafComponent`; it declares `styleUrls` (line 45) instead of `styleUrl`.
  It is the entry's renderer switch: `node`/`state`/`depth` inputs, seven local signals, and the
  whole whitelisted vocabulary (`text`, layout, `card`, `callout`, `badge`, `hero`, charts, tables,
  fields, choices, quiz, submit, engine delegations) rendered through the template at depth
  `GENUI_LIMITS.maxDepth`, with conditions (`isNodeVisible`/`isNodeEnabled`), `safeHref`/
  `safeMediaSrc` sinks, a secret-excluding submit and a local quiz grade. Its stylesheet carries 122
  hex occurrences of 29 distinct off-palette values (`#6b7280` ×21, `#3b5bdb` ×17, `#16a34a` ×10,
  `#dc2626` ×8, `#d9dee8` ×8, `#d97706` ×6 and 23 more including `#111827` and `#1f2430`), and its
  `donutGradient` helper holds a six-hex series palette at line 637. Its imports of the engine and
  renderer components (lines 9-19) are the lines the in-flight move slices update; no story names
  the class and no file outside its folder and the entry wiring imports it directly.

Both components already sit in per-component folders and are already exported by
`src/gen-ui/index.ts:37`/`:38` (fence, node), listed by `src/gen-ui/genui.module.ts:4-5,14-15` and
by the palette contract spec (`src/gen-ui/components/genui-palette.spec.ts:8-9,39-40`), so no move
or wiring change is due. What is missing is the contract surface itself: `theme.ts` slot maps bound
through the templates (with a root hook for the fence), `@Dynamic()` + `IDecafComponent` + the
media-service dark toggle, folder READMEs, a fence root wrapper, the deterministic spec proofs for
both components (the fence extended, the node extended), a dedicated light/dark node story with its
story spec, and palette-only stylesheets with zero off-palette hex.

When this ships, both components live the contract the gen-ui entry already delivers in
`genui-visual`: their class hooks come from `theme.ts` byte for byte, their stylesheets compile
`_genui-palette.scss` and resolve colours through the token chain with no literal hex, each renders
through `templateUrl`/`styleUrl`, implements `IDecafComponent`, carries `@Dynamic()` and follows the
media service's dark palette, each has a folder README and a deterministic component spec, the node
gains a dedicated light/dark story set with plays, the entry README names both classes and folders,
and every existing selector, input, output, public member, class hook, i18n key and rendered
behavior stays byte-identical (the only added hook is the fence root `genui-fence` on a new
wrapper).

## Shape

This reuses the contract pattern already delivered in the `gen-ui` entry by
`src/gen-ui/components/genui-visual/` (`theme.ts` slots, external template and stylesheet,
`IDecafComponent`, `@Dynamic()`, media-service dark toggle inside `untracked`, folder README) and
the in-flight gen-ui slices `entry-component-contract-port-genui-gantt-schedule/`,
`entry-component-contract-port-genui-social-diagram/`,
`entry-component-contract-port-genui-echart-map/`,
`entry-component-contract-port-genui-mermaid-plot/`,
`entry-component-contract-port-genui-scene3d-svg/` and
`entry-component-contract-port-genui-action-provenance-block/`. No new abstraction is introduced.
The rules that change an outcome stay where they are: the fence splitter in `src/gen-ui/fence.ts`,
the panel merge in `src/gen-ui/genui-panel.service.ts`, the condition evaluators in
`src/gen-ui/conditions.ts`, the sanitizers in `src/gen-ui/sanitize.ts`, the limits in
`src/gen-ui/limits.ts`, `GenuiBlockState` in `src/gen-ui/render-context.ts`, the node payloads in
`src/gen-ui/types.ts`, the i18n catalogs in `src/gen-ui/i18n/genui-i18n.ts` and the palette mixin in
`src/gen-ui/components/_genui-palette.scss`, all unchanged.

1. `GenuiFenceComponent` (exists) keeps its folder and renders through
   `genui-fence.component.html`/`.scss` (exists), binding the slots of `genui-fence/theme.ts`
   (new) inside a new root `div` that carries `elementClass()`; it keeps splitting `text`, its
   outputs and its publish-once panel effect.
2. The fence class (exists) gains `@Dynamic()`, the `IDecafComponent` surface, the `NgxMediaService`
   dark toggle inside `untracked`, `genui-fence.component.spec.ts` extensions (new contract proofs
   on top of its 7 behavior tests) and `README.md` (new).
3. `GenuiNodeComponent` (exists) keeps its folder and renders through
   `genui-node.component.html`/`.scss` (exists), binding the slots of `genui-node/theme.ts` (new);
   it keeps the whole vocabulary switch, the condition gate, the sanitizer sinks, the form/choices/
   quiz/submit behavior and the engine delegations.
4. The node class (exists) gains `@Dynamic()`, the `IDecafComponent` surface, the dark toggle,
   `genui-node.component.spec.ts` extensions (new contract proofs on top of its 10 behavior tests)
   and `README.md` (new).
5. `src/stories/gen-ui/genui-node.stories.ts` (new) and `genui-node.stories.spec.ts` (new) give the
   node a dedicated light/dark story set with plays; the existing fence story set and its 3-test
   story spec stay.
6. `src/gen-ui/README.md` (exists) names both classes and folders additively.
7. out: every selector, input, output, public member, class hook, i18n key and rendered behavior
   stays identical; the `theme.ts` slots, the fence root wrapper hook, `IDecafComponent` surface,
   palette-only styles, READMEs, spec extensions, node stories and registry registrations are the
   new observable surface.

```mermaid
flowchart LR
    A["GenuiFenceComponent (exists)"] --> B["genui-fence.component.html (exists, edited)"]
    B --> C["genui-fence/theme.ts (new)"]
    A --> D["genui-fence.component.scss (exists, edited)"]
    D --> E["_genui-palette.scss (exists)"]
    A --> F["splitGenuiFences (exists)"]
    A --> G["GenuiPanelService (exists)"]
    A --> H["GenuiBlockComponent (exists)"]
    A --> I["NgxMediaService (exists)"]
    J["GenuiNodeComponent (exists)"] --> K["genui-node.component.html (exists, edited)"]
    K --> L["genui-node/theme.ts (new)"]
    J --> M["genui-node.component.scss (exists, edited)"]
    M --> E
    J --> N["conditions.ts (exists)"]
    J --> O["sanitize.ts (exists)"]
    J --> P["GENUI_LIMITS (exists)"]
    J --> Q["GenuiBlockState (exists)"]
    J --> I
    R["src/gen-ui/index.ts (exists, unchanged)"] --> A
    R --> J
    S["src/gen-ui/genui.module.ts (exists, unchanged)"] --> A
    S --> J
    T["genui-palette.spec.ts (exists, unchanged)"] --> A
    T --> J
    U["genui-fence.stories.ts (exists, unchanged)"] --> A
    V["genui-node.stories.ts (new)"] --> J
    V2["genui-node.stories.spec.ts (new)"] --> V
    W["src/gen-ui/README.md (exists)"] --> A
    W --> J
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - both selectors, the fence `text`/`context` inputs, `action`/`openLink` outputs and `segments`/`panelHint`, and the node `node`/`state`/`depth` inputs, seven signals, every helper method, condition branch, sanitizer call, i18n key and the engine imports keep their names, types and behavior; both gain the contract members |
| stored data | nothing to migrate - the fence keeps its publish-once panel fingerprint and the node keeps no storage; interaction values stay in the caller's `GenuiBlockState` |
| readers | `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts`, `src/gen-ui/components/genui-palette.spec.ts`, `src/agent/components/chat-message/chat-message.component.ts:18,55`, `src/gen-ui/components/genui-block/genui-block.component.ts:35` (and its template tag) and `genui-visual-wiring.spec.ts` keep importing the classes from their folders; the fence story, the new node story files and the entry README are the new readers |
| palette | the fence loses `#6b7280`/`#f7f8fb`, the node loses all 122 hex occurrences (29 distinct) including the `donutGradient` series array; colours resolve through `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` with keyword terminals (`inherit`, `currentColor`, `transparent`) or pure white/black, tints through `color-mix(...)`, statuses through `--dcf-color-success`/`-warning`/`-danger`/`-primary`; `theme.ts` holds class hooks only; no token is added to `_genui-palette.scss` |

Data: none - both components render caller-supplied data and keep local UI state; nothing is
persisted, fetched or seeded by this slice (the node delegates engines to the existing lazy asset
loader, unchanged; the fence reads the panel service only).

## Surface

None - nothing consumed outside: no route, service, fetch or persisted shape is added. The
selectors `ngx-decaf-genui-fence` and `ngx-decaf-genui-node`, the exported class names, the inputs,
outputs, public signals and helpers, every existing class hook and every i18n key keep their names
and types. The only public-contract additions are the shared `IDecafComponent` members (`className`,
`uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), the `@Dynamic()` registry
registration that every gen-ui renderer already publishes, and the additive fence root hook
`genui-fence` on the new inner wrapper.

## Landing

None - no persisted schema, no new dependency and no package-naming change; the `theme.ts` pattern,
`@Dynamic()`, `IDecafComponent`, the `_genui-palette.scss` mixin, the secondary entry's exports,
the `GenuiNode`/`GenuiSpec` payloads and the story utilities already exist in the repository.

## Slices

Three slices, each independently verifiable and committed separately. S1 (fence) and S2 (node) are
**disjoint, so parallel-safe**: they share no product folder, spec, story or wiring file (both
components are already exported, module-listed and palette-tested, so neither slice edits a wiring
file). The single implementer runs S1 then S2; S3 waits for both.

Across specs, this spec runs **after** the in-flight gen-ui rows 102-118
(`entry-component-contract-port-genui-gantt-schedule/` rows 102-103,
`entry-component-contract-port-genui-social-diagram/` rows 104 and 110,
`entry-component-contract-port-genui-echart-map/` rows 111-112,
`entry-component-contract-port-genui-mermaid-plot/` rows 113-114,
`entry-component-contract-port-genui-scene3d-svg/` rows 115-116 and
`entry-component-contract-port-genui-action-provenance-block/` rows 117-118) because S2 edits
`src/gen-ui/components/genui-node/genui-node.component.ts`, the same file whose import lines (9-19)
those move slices update, and S3 appends to `src/gen-ui/README.md`, which they also edit. This spec
does **not** edit `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts` or
`src/gen-ui/components/genui-palette.spec.ts` (both classes are already wired), and the fence folder
and story are touched by no other in-flight slice. No product file is shared with the in-flight
harness-ui rows: those touch `src/harness-ui/**`, `src/harness-ui/README.md` and
`src/stories/harness-ui/**` only.

1. **S1 — fence contract.** Add the root wrapper and `theme.ts` (4 class slots: `root`, `text`,
   `panel`, `fallback`); switch `styleUrls` to `styleUrl`; bind the slots through the template with
   `elementClass()` on the wrapper; de-literalise the stylesheet (`#6b7280`, `#f7f8fb`) to the token
   chain; add `@Dynamic()`, the six `IDecafComponent` members and the dark toggle; extend
   `genui-fence.component.spec.ts` (four theme slots through the DOM, contract surface, uid default,
   caller-class merge, dark reaction and registry registration) while keeping its 7 behavior tests;
   write the folder `README.md`. Verification: the scoped lib unit run and the contract gate.
2. **S2 — node contract.** Switch `styleUrls` to `styleUrl`; create `theme.ts` (3 class slots:
   `root`, `gate`, `fallback`); bind the gate and fallback slots through the template and the root
   through `elementClass()`; de-literalise the 1049-line stylesheet and the `donutGradient` series
   palette to the token chain; add `@Dynamic()`, the six `IDecafComponent` members and the dark
   toggle; extend `genui-node.component.spec.ts` (text render, gate branch, unknown-type fallback,
   three theme slots through the DOM, contract surface, uid default, caller-class merge, dark
   reaction and registry registration) while keeping its 10 behavior tests; write the folder
   `README.md`; create `src/stories/gen-ui/genui-node.stories.ts` and its 3-test
   `.stories.spec.ts`. Runs after S1. Verification: the scoped lib unit run and the contract gate.
3. **S3 — entry README, evidence and gates.** Update `src/gen-ui/README.md` once for both
   components, fill the evidence index with the real gate output, keep the shared roadmap rows
   current, and run every gate.

## Criteria

### S1: GenuiFenceComponent (P1)

The fence renderer reaches the contract layout, palette-only styling and registration surface while
keeping its segment splitting, panel publishing and output re-emission unchanged.

**Acceptance Criteria**

1. The system SHALL keep `GenuiFenceComponent` in `src/gen-ui/components/genui-fence/` with
   `genui-fence.component.ts`, `genui-fence.component.html`, `genui-fence.component.scss`,
   `theme.ts`, `genui-fence.component.spec.ts` and `README.md`; the class SHALL render through
   `templateUrl` and `styleUrl` (singular) with no inline `template:` or `styles:` property and no
   `styleUrls`; `src/gen-ui/index.ts:37` SHALL keep exporting the class from
   `./components/genui-fence/genui-fence.component`; `src/gen-ui/genui.module.ts:4,14` and
   `src/gen-ui/components/genui-palette.spec.ts:8,39` SHALL keep importing and listing it;
   `src/agent/components/chat-message/chat-message.component.ts:18,55` SHALL keep importing it from
   that folder; and no file SHALL import another path for it.
2. The component SHALL keep its public contract: selector `ngx-decaf-genui-fence`; required input
   `text` (`string`); input `context` (`GenuiRenderContext`, default `EMPTY_GENUI_CONTEXT`);
   outputs `action` (`GenuiActionRequest`) and `openLink` (`GenuiOpenLinkEvent`); the `panelHint`
   field resolving `block.panelFallback`; the `segments` computed calling `splitGenuiFences(this.text())`;
   no `ChangeDetectionStrategy` added (POLICY). The constructor effect SHALL keep publishing each
   `panel: true` spec exactly once per `${context.sessionId}:${append|replace}:${JSON.stringify(spec)}`
   fingerprint through `GenuiPanelService.publish(context.sessionId, spec)` and SHALL keep skipping
   text segments, unresolved specs and non-panel specs; `src/gen-ui/fence.ts`,
   `src/gen-ui/genui-panel.service.ts` and the i18n catalogs SHALL stay unchanged.
3. The emitted markup SHALL keep the segment order and branches: a trimmed text segment renders a
   `span` with the `text` slot (empty segments skipped); a `panel: true` segment renders a `span`
   with the `panel` slot and `{{ panelHint }}` and no block; any other resolved segment renders
   `<ngx-decaf-genui-block [spec] [context] (action) (openLink)>` re-emitting both outputs; an
   unresolved segment renders a `pre` with the `fallback` slot holding `{{ segment.raw }}`. The
   segments SHALL render inside ONE new root `div` that binds `elementClass()`; `:host` SHALL keep
   `display: block` and `white-space: pre-wrap` and no rendered text, branch or output changes.
4. The system SHALL expose `IGenuiFenceTheme` and `genuiFenceTheme` (`as const satisfies`) in
   `theme.ts` with the 4 slots `root`, `text`, `panel` and `fallback` holding `genui-fence`,
   `genui-fence__text`, `genui-fence__panel` and `genui-fence__fallback` (the three existing hooks
   byte for byte, the root hook additive on the new wrapper); the component SHALL expose
   `protected readonly theme: IGenuiFenceTheme = genuiFenceTheme`; the template SHALL bind the
   root through `elementClass()` and the other three slots through `theme.<slot>`; and the spec
   SHALL walk every slot through the rendered DOM reading each class string from the theme
   constant.
5. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-genui-fence-<generated value>`, a `locale` model, a `refreshing` model, an
   `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root slot
   with caller classes; the root wrapper SHALL bind `elementClass()`; the class SHALL carry
   `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
   `NgxMediaService.isDarkModeSignal()` inside `untracked` using an injected host `ElementRef` that
   SHALL NOT replace any existing member; `NgxRenderingEngine.components('ngx-decaf-genui-fence').constructor`
   SHALL resolve to the class.
6. The fence `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values (every
   hex except `#fff`, `#ffffff`, `#000`, `#000000`), zero `rgb()`/`rgba()`/`hsl()`/`hsla()` literal
   other than pure black or white alpha, and zero relative `src/lib` imports; the stylesheet SHALL
   start with `@use "../genui-palette";` and `@include genui-palette.dark-palette;`, SHALL keep the
   `:host` block/`white-space` rules, the text `white-space: pre-wrap` rule, the panel
   `display: inline-block`/margin/font-size rules and the fallback margin/padding/border-radius/
   overflow/font-size/font-family rules, and SHALL resolve its muted and surface-alt colours through
   the token chain with keyword terminals in place of `#6b7280` and `#f7f8fb`, so
   `src/gen-ui/components/genui-palette.spec.ts` keeps finding the 12 dark `--decaf-*` tokens and
   none outside `.dcf-palette-dark`.
7. The extended deterministic spec `genui-fence.component.spec.ts` SHALL keep its 7 behavior tests
   green (plain text, inline spec, non-genui fence as text, unresolved `<pre>`, panel publish and
   hint, action forwarding, multiple segments in order) and SHALL add: one assertion per theme slot
   through the DOM from `genuiFenceTheme` (with a panel and an unresolved fixture, plus the root on
   a plain message); the `IDecafComponent` surface, the `dcf-genui-fence-` uid default, the
   `elementClass` caller merge and the `enableDarkMode`/media-signal dark toggle using a stub
   `NgxMediaService` (the `isDarkModeSignal` signal plus a `toggleClass` that toggles the host
   class); and the renderable registration asserted through `NgxRenderingEngine`.
8. The system SHALL keep `src/stories/gen-ui/genui-fence.stories.ts` with the
   `Components/Gen UI/Fence` meta, `component: GenuiFenceComponent`, the module JSDoc summary, the
   HTTP/`provideGenui({ autoRelay: false })` providers and the six exports `Default` (with its
   play), `Plain text`, `Multiple fences`, `Panel routed` (with play), `Unresolved` (with play) and
   `Dark mode`; `src/stories/gen-ui/genui-fence.stories.spec.ts` SHALL keep its 3 tests pinning the
   meta, the args and every export and play.
9. The folder `README.md` SHALL document what it is, the Consumer API (`text`/`context` inputs,
   `action`/`openLink` outputs, `segments`/`panelHint` members and the contract members), the
   fence-splitting and publish-once panel contract, the unresolved `<pre>` fallback, the
   block re-emission, the theme-slot class contract, the dark mixin, the gotchas (panel specs are
   published, never rendered inline; a non-genui fence stays text; the root hook is additive) and
   the scoped spec command.

### S2: GenuiNodeComponent (P1)

The node renderer reaches the contract layout, palette-only styling and registration surface while
keeping the whole vocabulary switch, conditions, sanitizer sinks, form/quiz/submit behavior and
engine delegations unchanged.

**Acceptance Criteria**

10. The system SHALL keep `GenuiNodeComponent` in `src/gen-ui/components/genui-node/` with
    `genui-node.component.ts`, `genui-node.component.html`, `genui-node.component.scss`, `theme.ts`,
    `genui-node.component.spec.ts` and `README.md`; the class SHALL render through `templateUrl` and
    `styleUrl` (singular) with no inline `template:` or `styles:` property and no `styleUrls`;
    `src/gen-ui/index.ts:38` SHALL keep exporting the class from
    `./components/genui-node/genui-node.component`; `src/gen-ui/genui.module.ts:5,15` and
    `src/gen-ui/components/genui-palette.spec.ts:9,40` SHALL keep importing and listing it; and the
    `imports` array entries and import specifiers for `GenuiDiagramComponent`, `GenuiEchartComponent`,
    `GenuiMapComponent`, `GenuiMermaidComponent`, `GenuiPlotComponent`, `GenuiScene3dComponent`,
    `GenuiSvgComponent`, `GenuiVisualComponent`, `GenuiScheduleComponent`, `GenuiGanttComponent`
    and `GenuiSocialPostComponent` SHALL keep resolving to the component paths the in-flight move
    slices land (this spec does not own those lines).
11. The component SHALL keep its public contract: selector `ngx-decaf-genui-node`; required inputs
    `node` (`GenuiNode`) and `state` (`GenuiBlockState`); input `depth` (`number`, default `0`); the
    seven local signals `tabIndex`, `quizChoice`, `grade`, `selectedChoices`, `openPanels`, `copied`
    and `localRadio`; and every public helper (`t`, `asNode`, `n`, `children`, `listItems`,
    `listText`, `isNodeItem`, `visible`, `enabled`, `gated`, `withinDepth`, `fire`, `fieldValue`,
    `numericValue`, `onText`, `onNumber`, `onSelect`, `onSegmented`, `onToggle`, `isGroupedMulti`,
    `hasGroup`, `selectedChoiceLabels`, `selectedChoiceCount`, `toggleChoice`, `isChosen`,
    `submittedChoices`, `answerValue`, `selectRadio`, `isLocalRadio`, `chooseLocal`,
    `defaultSelected`, `togglePanel`, `isPanelOpen`, `selectTab`, `safeUrl`, `href`, `onLink`,
    `initials`, `iconText`, `sparkPoints`, `sparkArea`, `chartData`, `chartMax`, `barWidth`,
    `donutGradient`, `linePath`, `tableRows`, `tableCellClass`, `cellText`, `cellBar`, `cellSpark`,
    `tableTotal`, `copy`, `tableMarkdown`, `tableCsv`, `answerOption`, `gradeQuiz`, `answeredCount`,
    `canSubmit`, `submit`, `resetPaper`, `stepState`, `stringify`, `fileTreeChildren`,
    `blockCellText`, `blockCellSub`, `blockCellTone`, `blockCellColor`, `blockRows`); no
    `ChangeDetectionStrategy` added (POLICY). The behavior SHALL stay identical: `isNodeVisible`/
    `isNodeEnabled` conditions, `GENUI_LIMITS.maxDepth`/`maxTableRows` caps, `safeHref`/
    `safeMediaSrc` sinks, the secret-excluding `submit` with its radio-only branch, the local
    `gradeQuiz`, and the `state.fields`/`answers`/`multiAnswers` interactions;
    `src/gen-ui/conditions.ts`, `src/gen-ui/sanitize.ts`, `src/gen-ui/limits.ts`,
    `src/gen-ui/render-context.ts`, `src/gen-ui/types.ts` and the i18n catalogs SHALL stay unchanged.
12. The template SHALL keep the whole whitelisted switch, the recursion
    `<ngx-decaf-genui-node [node]="child" [state]="state()" [depth]="depth() + 1" />`, the
    `visible(node())` outer guard, the `withinDepth()` guard, the `data-genui-type` root attribute
    and every `role`/`aria-*`/`data-*` binding it carries today; the root `div` SHALL bind
    `elementClass()` plus the existing `[class.genui-node--gated]`, `[attr.inert]` and
    `[attr.aria-disabled]` bindings; the gate `p` SHALL bind the `gate` slot and keep
    `{{ n().disabledReason || t("block.gateReason") }}`; the default branch `p` SHALL bind the
    `fallback` slot and keep `{{ t("block.fallback", { type: n().type }) }}`; the root hook, the
    gate hook and the fallback hook SHALL stay byte for byte.
13. The system SHALL expose `IGenuiNodeTheme` and `genuiNodeTheme` (`as const satisfies`) in
    `theme.ts` with the 3 slots `root`, `gate` and `fallback` holding `genui-node`,
    `genui-node__gate` and `genui-fallback` byte for byte; the component SHALL expose
    `protected readonly theme: IGenuiNodeTheme = genuiNodeTheme`; the root SHALL bind through
    `elementClass()` and the gate/fallback slots through `theme.<slot>`; the per-type vocabulary
    hooks (`genui-text`, `genui-card`, `genui-table`, `genui-button` and the rest) SHALL stay
    literal in the template and stylesheet as the node vocabulary, not theme slots; and the spec
    SHALL walk the three slots through the rendered DOM reading each class string from the theme
    constant.
14. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
    defaulting to `dcf-genui-node-<generated value>`, a `locale` model, a `refreshing` model, an
    `enableDarkMode` input defaulting to `true`, and an `elementClass` computed joining the root slot
    with caller classes; the root `div` SHALL bind `elementClass()`; the class SHALL carry
    `@Dynamic()` and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
    `NgxMediaService.isDarkModeSignal()` inside `untracked`;
    `NgxRenderingEngine.components('ngx-decaf-genui-node').constructor` SHALL resolve to the class.
15. The node `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values (every
    hex except `#fff`, `#ffffff`, `#000`, `#000000`), zero `rgb()`/`rgba()`/`hsl()`/`hsla()` literal
    other than pure black or white alpha, and zero relative `src/lib` imports; the stylesheet SHALL
    start with `@use "../genui-palette";` and `@include genui-palette.dark-palette;` and SHALL keep
    every layout/shape rule it carries today (host block/min-width; node relative/gated opacity;
    text sizes and tones; row/col/grid; card/callout/badge; hero; spark/stat/progress; divider/
    avatar/arrow/icon/blocks; list/table/meter/ring/bars/donut/chart/legend; tabs/steps/keyvalue/
    timeline/tree/diff/json/code; field/segmented/radio/choices/submit/button/link; image/compare/
    media/carousel/entity/popover/quiz; empty/fallback), with colours resolving through the
    `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` chain: neutrals through the
    `--decaf-*` vocabulary, statuses through `--dcf-color-success`/`-warning`/`-danger`/`-primary`,
    tinted fills through `color-mix(...)` with `transparent`, and keyword terminals or pure
    white/black at every chain end; the `donutGradient` series palette SHALL resolve through
    `var(--dcf-color-*)`/`var(--decaf-*)` tokens (a model-supplied `color` still wins); and
    `genui-palette.spec.ts` SHALL keep finding the 12 dark `--decaf-*` tokens and none outside
    `.dcf-palette-dark`.
16. The extended deterministic spec `genui-node.component.spec.ts` SHALL keep its 10 behavior tests
    green (8 grouped-choices + 2 stepState) and SHALL add TestBed render proofs (stub
    `NgxMediaService`, no engine load, no network): a `text` node renders `.genui-text`; a
    `card` container renders its children through the node tag at `depth + 1`; a node with an
    unmet `enableWhen` renders the gate line with the localized `block.gateReason` (and the
    `disabledReason` when given) plus `aria-disabled`; an unknown `type` renders the fallback with
    the localized `block.fallback` message carrying the type; the three theme slots through the DOM
    from `genuiNodeTheme`; the `IDecafComponent` surface, the `dcf-genui-node-` uid default, the
    `elementClass` caller merge and the `enableDarkMode`/media-signal dark toggle; and the
    renderable registration through `NgxRenderingEngine`.
17. The system SHALL add `src/stories/gen-ui/genui-node.stories.ts` with the
    `Components/Gen UI/Node` meta, `component: GenuiNodeComponent`, the module JSDoc summary,
    `provideHttpClient()` plus `provideGenui({ autoRelay: false })` providers, meta args `node`,
    `state` (a fresh `GenuiBlockState`) and `depth: 0`, and the exports `Default` (text node, with a
    play asserting `.genui-text` content), `Container` (card with child nodes proving recursion),
    `Gated` (unmet `enableWhen`, with a play asserting `.genui-node__gate`, the localized reason and
    `aria-disabled="true"`), `Fallback` (unknown type, with a play asserting `.genui-fallback` and
    the type in the message) and `Dark mode` (decorator entering dark plus the in-canvas toggle);
    and it SHALL add `genui-node.stories.spec.ts` with 3 tests pinning the meta, the args and every
    export and play.
18. The folder `README.md` SHALL document what it is (the single renderer switch over the
    whitelisted vocabulary), the Consumer API (`node`/`state`/`depth` inputs, the seven signals and
    the helper surface grouped by concern), the behavior contracts (visibility/enablement,
    `GENUI_LIMITS` depth/table caps, `safeHref`/`safeMediaSrc` sinks, submit excluding secrets, the
    radio-only gradeable branch, the local quiz grade), the theme-slot class contract, the dark
    mixin, the gotchas (unknown types render `block.fallback`; per-type hooks are vocabulary, not
    theme slots; engine nodes stay lazy) and the scoped spec command.

### S3: entry README, evidence, roadmap and gates (P1)

Both components are proven by the contract gate, the deterministic specs and the recorded gate
commands, with the entry README and the series guide kept current.

**Acceptance Criteria**

19. The system SHALL update `src/gen-ui/README.md` to name `GenuiFenceComponent`
    (`components/genui-fence/`) and `GenuiNodeComponent` (`components/genui-node/`) additively,
    keeping every existing statement in the quick-start, theming, additive-renderers, security and
    i18n sections true and not rewording another slice's text.
20. The evidence index SHALL record the scoped lib unit run, lint, the spec typecheck, the lib
    typecheck, both contract-gate modes and the parent roadmap gate with their exit status at the
    reviewed HEAD.
21. The shared roadmap rows 119 and 120 SHALL read
    `in spec entry-component-contract-port-genui-fence-node` in `roadmap.md` (status and spec
    column) and in `evidence/inventory.tsv` (status column); row 101 SHALL stay `excluded`; rows
    102-118 and row 121 SHALL stay outside this spec; and at the reviewed HEAD
    `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` and
    `node workdocs/ai/specs/features/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs`
    SHALL exit 0 in default mode (the planner relaxed the in-flight action-provenance-block gate's
    `outside` list so row 119 may leave `pending`; that relaxation is recorded and flagged).
22. The scoped lib unit run SHALL pass the fence component spec, the node component spec, the fence
    and node 3-test story specs, the visual-wiring spec and the palette spec with both components in
    its table; the lint gate and the two TypeScript gates SHALL pass.
23. The system SHALL have
    `node workdocs/ai/specs/features/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs --contract`
    exit 0 at the reviewed HEAD, proving the six artifacts per component, the 4 + 3 theme slots
    bound through the templates, `@Dynamic()`, `IDecafComponent`, the palette-only sources, the
    index/module/palette-spec wiring, the fence story set and the node story set with their `Default`
    plays, and the entry README names.

## Out of scope

| Excluded | Why |
| --- | --- |
| Rows 102-118 (`GenuiGanttComponent`, `GenuiScheduleComponent`, `GenuiSocialPostComponent`, `GenuiDiagramComponent`, `GenuiEchartComponent`, `GenuiMapComponent`, `GenuiMermaidComponent`, `GenuiPlotComponent`, `GenuiScene3dComponent`, `GenuiSvgComponent`, `GenuiActionProvenanceComponent`, `GenuiBlockComponent`) and their specs | In flight; this spec runs after them at `genui-node.component.ts` and the entry README and never edits their files or spec folders |
| Rows 105-109 (agent entry), row 121 and every later row | Rows 105-109 belong to another entry; row 121 is the next gen-ui row after this pair; this planner's scope is harness-ui and gen-ui entries, taking rows 119 and 120 in roadmap order |
| The graph editor rows (`src/diagrams/components/graph/**`) | Program scope excludes the graph editor (owner decision 2026-12-16, "nao pow, nao inclui graph!") |
| Moving either component into a new folder or editing `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts` or `src/gen-ui/components/genui-palette.spec.ts` | Both already live in per-component folders and are already exported, module-listed and palette-tested; no wiring change is due |
| Changing `splitGenuiFences`, `GenuiPanelService`, `GenuiBlockState`, `conditions.ts`, `sanitize.ts`, `limits.ts`, `types.ts` or the i18n catalogs | They are the proven behavior contracts; the components keep importing them unchanged |
| Moving the per-type vocabulary hooks (`genui-text` … `genui-quiz`) into `theme.ts` | They are the node's rendering vocabulary, not the component wrapper contract; the theme carries only `root`/`gate`/`fallback` |
| Renaming the `genui-fence*`/`genui-node*` class hooks or changing the `role`, `aria-*`, `data-*` or `inert` bindings | They are the published selector and accessibility contract used by the specs and the stories |
| Adding a colour token to `_genui-palette.scss` or a new semantic token | The 12 dark tokens are the entry contract; statuses resolve through the core `--dcf-color-*` tokens; no new token is invented |
| Adding `ChangeDetectionStrategy.OnPush` | Program policy: an existing component that lacks it stays as-is |
| Changing the node engine `imports` lines (9-19) or any engine component | The in-flight move slices own those paths; this spec preserves whatever resolves at its dispatch HEAD |
| Adding i18n keys or changing copy | Both components resolve every visible string through existing keys (`block.panelFallback`, `block.gateReason`, `block.fallback`, …); no new key is invented |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped lib run, lint and the two typechecks settle this delivery |
| Screenshots of any state | Program evidence policy (2026-12-16): no PNG evidence; a visual check is prose in `REPORT.md` |
| Adding seed data or fixtures | The components persist nothing |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two rows in this spec | Rows 119 (`GenuiFenceComponent`, 66 class lines) and 120 (`GenuiNodeComponent`, 1009 class lines), three slices | Both are the next `pending` gen-ui rows in roadmap order; the node is below the program's 1144-line solo benchmark (1009 including JSDoc), the fence far below, and they share no product file | n |
| Slice order | S1 (fence) then S2 (node); S3 after both | The slices are technically disjoint (no shared wiring file), but one implementer runs them in order and S3 owns the single entry-README edit; the folder `README.md` landing early in S1 proves the documentation format for S2 | n |
| Shared-file sequencing against in-flight gen-ui rows 102-118 | This spec runs after all of them land at `src/gen-ui/components/genui-node/genui-node.component.ts` (imports 9-19), `src/gen-ui/index.ts`, `src/gen-ui/genui.module.ts`, `src/gen-ui/components/genui-palette.spec.ts` and `src/gen-ui/README.md` | S2 edits the same node file whose import lines their move slices update, and S3 appends to the same README; the fence folder/story share no file with them; this spec leaves the index/module/palette files untouched because both classes are already wired | y |
| Shared files against in-flight harness-ui rows | No shared file: those rows touch `src/harness-ui/**`, `src/harness-ui/README.md` and `src/stories/harness-ui/**` only | Different secondary entry; the gen-ui entry is untouched by those slices | y |
| Folder layout | Keep `src/gen-ui/components/genui-fence/` and `src/gen-ui/components/genui-node/` | Both already live in per-component folders with template, stylesheet and spec; only `theme.ts`, the README and the node story are missing | n |
| Fence root hook | Add a root `div` with the new `genui-fence` hook bound through `elementClass()`, versus binding `elementClass()` on the host | The fence renders segments with no root element today; the analog (`genui-visual`, block, provenance) binds `elementClass()` on an inner root, and a host class binding risks clobbering consumer classes; the wrapper keeps rendered text and branches identical | n |
| Theme shape | Class-name slots (4 fence, 3 node) whose values are the current hooks byte for byte; colours stay in token-based SCSS compiled with `_genui-palette.scss` | Matches the delivered `genui-visual` precedent; the fence's three existing hooks and the node's root/gate/fallback are the hooks the specs and consumers select; the ~100 per-type node hooks stay vocabulary | n |
| Node palette conversion | Replace the 122 hex occurrences (29 distinct) and the `donutGradient` series array with the `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` chain, `color-mix` tints and keyword terminals; `#fff` stays allowed | The component skill's palette rule allows reading core tokens with their own local fallback, and `genui-visual` already resolves `--dcf-color-danger` with a `currentColor` terminal; the audit flags the current literals as off-palette | n |
| Node series colours | `donutGradient` defaults resolve through `var(--dcf-color-*)`/`var(--decaf-*)` tokens; a model-supplied `datum.color` still wins | The palette must leave the source; the model colour is caller data, not a literal; the token chain keeps light/dark working | n |
| Fence story strengthening | Keep the existing story file and its six exports as-is (it already has a `Default` play and a 3-test story spec) | The roadmap records no story gap for the fence; adding redundant plays would re-state behavior already pinned | n |
| Node story set | New `genui-node.stories.ts` with `Default`, `Container`, `Gated`, `Fallback` and the closing `Dark mode`, plus a 3-test story spec | The node has no story today; the storybook skill gives every component its own canonical file with a `Default` play and a closing dark story | n |
| `GenuiModule` registration | Both components stay listed exactly as today; the module is not edited | They are already in `GenuiModule`; no new export is added | n |
| Neighbour gate relaxation | Remove row 119 from the `outside` list of the in-flight `check-genui-action-provenance-block-contract.mjs` | That gate requires row 119 to stay outside its spec but only as a valid status; this spec's `in spec` assignment would otherwise fail it. Recorded in `checks.md`, `evidence/index.md` and `REPORT.md` as the one relaxation applied | y |
| `saaskit/angular` counterpart | None; the reference checkout was searched on 2026-12-16 for both classes, tags and feature strings (0 matches) | The owner asked to inspect the counterpart before porting; the roadmap records `saaskit: none` for both rows | y |

**Parallel safety.** S1 and S2 are disjoint: the fence folder, its spec and its story share no file
with the node folder, its spec or the new node stories; neither edits a wiring file. The single
implementer runs them in order, then S3 for the single entry-README edit, the evidence and the gates.
Across specs, no in-flight harness-ui row shares a file; the in-flight gen-ui rows 102-118 sequence
before this spec at the node import lines and the entry README; the next gen-ui row (121) shares no
file with this slice.

**Open questions:** none blocking - the pairing, the slice order, the fence root wrapper, the theme
shapes, the node palette conversion and series tokens, the node story set and the one neighbour gate
relaxation are recorded above and do not stop the deliverable.

## Differences from the source

None - no visual design source binds this change; the current components are the evidence, and the
contract in `decaf-angular-component`, the `genui-visual` precedent and the styling skill's palette
define the target.

## Sources

- Owner instruction, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".
- Scope instruction, 2026-12-16 (verbatim, as relayed): only harness-ui and gen-ui entries; next pending gen-ui rows after 118 are 119 then 120; rows 105-109 and 121+ are out of scope; graph excluded; one component only if above the 1144-line solo benchmark.
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no before/after screenshots; evidence is the mechanical contract gate plus deterministic specs and the recorded gate commands; `OnPush` is not required on an existing component; the graph editor is excluded.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 119 and 120, `evidence/inventory.tsv`); the freshest sliced templates `entry-component-contract-port-genui-action-provenance-block/` (rows 117-118) and `entry-component-contract-port-genui-scene3d-svg/` (rows 115-116).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract, README, secondary-entry isolation), `decaf-angular-styling` (palette, dark, hook naming), `decaf-angular-storybook` (canonical set, closing `Dark mode`, `getStoryMeta`, plays), `decaf-angular-testing` (theme slot proof through the DOM).
- Current state - fence: `src/gen-ui/components/genui-fence/genui-fence.component.ts` (66 lines; imports 1-11, class JSDoc 13-25, `@Component` 26-32 with selector 27, `templateUrl` 28, `styleUrls` 29, imports 30, standalone 31; class 33, injected `panels` 34 and `i18n` 35, `published` 36, `panelHint` 39, `text` 42, `context` 44, `action` 47, `openLink` 49, `segments` 52, constructor 54-65 with the publish effect 55-64); template 18 lines (loop 1, text 2-5 with span 4, panel 6-7 with span 7, block 8-14, fallback 15-17 with pre 16); stylesheet 29 lines (palette 1-3, host 5-8, text 10-12, panel 14-19 with `#6b7280` at 18, fallback 21-29 with `#f7f8fb` at 26); spec 113 lines, 7 tests at 40, 47, 56, 64, 74, 92, 102.
- Current state - node: `src/gen-ui/components/genui-node/genui-node.component.ts` (1009 lines; imports 1-19, `QuizGrade` 21-26, class JSDoc 28-41, `@Component` 42-62 with selector 43, `templateUrl` 44, `styleUrls` 45, imports 46-60, standalone 61; class 63, injected `i18n` 64, `node` 67, `state` 69, `depth` 71, `tabIndex` 74, `quizChoice` 76, `grade` 78, `selectedChoices` 80, `openPanels` 82, `copied` 84, `t` 92-94, `asNode` 101-103, `n` 110-112, `children` 119-124, `listItems` 131-135, `listText` 142-146, `isNodeItem` 153-155, `visible` 162-164, `enabled` 171-173, `gated` 180-182, `withinDepth` 188-190, `fire` 198-200, `fieldValue` 207-209, `numericValue` 217-222, `onText` 231-235, `onNumber` 244-248, `onSelect` 257-261, `onSegmented` 270-273, `onToggle` 285-292, `isGroupedMulti` 300-303, `hasGroup` 309-311, `selectedChoiceLabels` 317-323, `selectedChoiceCount` 329-331, `toggleChoice` 344-363, `isChosen` 373-375, `submittedChoices` 385-400, `answerValue` 408-410, `selectRadio` 420-424, `localRadio` 428, `isLocalRadio` 435-437, `chooseLocal` 445-448, `defaultSelected` 453-456, `togglePanel` 463-470, `isPanelOpen` 477-479, `selectTab` 486-488, `safeUrl` 495-497, `href` 504-506, `onLink` 516-523, `initials` 530-537, `iconText` 544-558, `sparkPoints` 565-575, `sparkArea` 582-586, `chartData` 593-605, `chartMax` 612-615, `barWidth` 623-625, `donutGradient` 632-645 with the six-hex palette at 637, `linePath` 652-665, `tableRows` 672-675, `tableCellClass` 683-691, `cellText` 698-700, `cellBar` 707-710, `cellSpark` 717-724, `tableTotal` 732-739, `copy` 747-755, `tableMarkdown` 762-771, `tableCsv` 778-782, `answerOption` 792-802, `gradeQuiz` 810-818, `answeredCount` 827-844, `canSubmit` 853-857, `submit` 867-904, `resetPaper` 911-917, `stepState` 925-930, `stringify` 937-943, `fileTreeChildren` 950-956, `blockCellText` 963-967, `blockCellSub` 974-976, `blockCellTone` 983-985, `blockCellColor` 992-994, `blockRows` 1001-1008); template 804 lines (root div 1-8 with the gated/inert/aria bindings 4-6 and `data-genui-type` 7, gate `p` 9-11, depth guard 12, vocabulary switch 13-802, fallback `p` near 800, closing 803-804); stylesheet 1049 lines with 122 hex occurrences of 29 distinct values and 8 allowed `#fff`; spec 163 lines, 8 grouped-choices tests 53-146 and 2 stepState tests 148-163; `genui-visual-wiring.spec.ts` 112 lines mounts the block/panel, not the node directly.
- Consumers and wiring: `src/gen-ui/index.ts:37` (fence) and `:38` (node); `src/gen-ui/genui.module.ts:4` (fence import), `:5` (node import), `:14` (fence in `COMPONENTS`), `:15` (node in `COMPONENTS`); `src/gen-ui/components/genui-palette.spec.ts:8` (fence import), `:9` (node import), `:39`/`:40` (component table) with the 12 `DARK_TOKENS` at 21-34; `src/agent/components/chat-message/chat-message.component.ts:18,55` (fence import and imports entry); `src/gen-ui/components/genui-block/genui-block.component.ts:19,35` (node import and imports entry) plus the `ngx-decaf-genui-node` tags in its template; `schema.ts:7` and `conditions.ts:104` reference the class only in JSDoc.
- Stories and story specs: `src/stories/gen-ui/genui-fence.stories.ts` (171 lines; JSDoc 13-21, meta 58-77, title `Components/Gen UI/Fence` 59, `Default` 81-100 with play, `PlainText` 102, `MultipleFences` 117, `PanelRouted` 124 with play, `Unresolved` 142 with play, `DarkMode` 153-171) plus its 3-test `genui-fence.stories.spec.ts` (49 lines); no story names `GenuiNodeComponent`. Story helpers `src/stories/utils/story-meta.ts` (`getStoryMeta`) and `src/stories/utils/dark-mode.ts` (`darkModeTemplate`).
- Entry README: `src/gen-ui/README.md` quick start 7-29 (fence tag at 21 and prose at 28), additive renderers from 31, theming 99-115, security boundaries 145-157, heavy engines 159-164 (the node's engines in prose), i18n 166-169; it names neither class nor folder and never names the node.
- Contract analog: `src/gen-ui/components/genui-visual/` (component `@Dynamic()` at 89, `@Component` 90-96, `implements IDecafComponent` at 96, `theme` at 98, host `ElementRef` 102, media service 103, `className` 111, `uid` 113, `locale` 115, `refreshing` 117, `enableDarkMode` 119, `elementClass` 130, dark effect 160-164; `theme.ts:25`/`:43`; `.scss:1-3` palette chain and `:27,32` token terminals; `.html:2,4,8,26` slot bindings; README structure at 6/18/46/61/74/90). Media-service stub and contract-surface assertion pattern: `genui-visual.component.spec.ts:71-80` and `:166-184`; registry assertion pattern: `src/lib/components/card/card.component.spec.ts:306`.
- Palette and tokens: `src/gen-ui/components/_genui-palette.scss` (12 dark `--decaf-*` tokens under `.dcf-palette-dark`); core tokens in `src/assets/theme/variables.scss:131-166` (`--dcf-color-primary`, `-secondary`, `-success`, `-warning`, `-danger` with `-shade`/`-tint` steps) and the `--dcf-color-gray-0..9` scale; accepted chain example `src/gen-ui/components/genui-visual/genui-visual.component.scss:27,32`.
- Shared contracts: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`), `src/lib/services/media/media.service.ts:98` (`isDarkModeSignal`), `:812` (`toggleClass`), `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS`), `src/lib/shared/helpers.ts:352` (`generateRandomValue`), `src/lib/engine/index.ts:18` re-export of `NgxRenderingEngine`.
- Unchanged dependencies: `src/gen-ui/fence.ts` (`splitGenuiFences`), `src/gen-ui/genui-panel.service.ts` (`publish`/`forSession`), `src/gen-ui/conditions.ts:95-114` (`isNodeVisible`/`isNodeEnabled`), `src/gen-ui/sanitize.ts` (`safeHref`/`safeMediaSrc`), `src/gen-ui/limits.ts` (`maxDepth`, `maxTableRows`), `src/gen-ui/render-context.ts:103-340` (`GenuiBlockState`) and `:351-374` (`collectSecretIds`), `src/gen-ui/types.ts`, `src/gen-ui/i18n/genui-i18n.ts` (`block.panelFallback`, `block.gateReason`, `block.fallback` and the quiz/table keys).
- The `saaskit/angular` reference checkout at `/home/demerson/development/saaskit/angular` holds no counterpart (searched 2026-12-16 for `GenuiFence`, `GenuiNode`, `genui-fence` and `genui-node` across `src/` and `tests/`; 0 matches).
