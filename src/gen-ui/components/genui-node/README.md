# GenuiNodeComponent (`ngx-decaf-genui-node`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The single renderer switch of the gen-ui entry (`src/gen-ui`, `@decaf-ts/for-angular/gen-ui`).
It switches on `node.type` across the whole whitelisted GenUI vocabulary — text, layout, card,
callout, badge, hero, charts, tables, fields, choices, quiz, submit and the engine delegations — and
recurses into child nodes up to `GENUI_LIMITS.maxDepth`. It reads conditions and field values from
the caller-owned `GenuiBlockState`, applies `safeHref`/`safeMediaSrc` to links and media, and fires
model-defined actions through `state.fire`. The component takes its class hooks from
`genuiNodeTheme` (`theme.ts`), implements `IDecafComponent`, carries `@Dynamic()` and follows the
media service's dark palette; its stylesheet compiles the entry's `_genui-palette.scss` dark mixin.

## Consumer API

```html
<ngx-decaf-genui-node
  [node]="node"     <!-- required GenuiNode -->
  [state]="state"   <!-- required GenuiBlockState -->
  [depth]="0"       <!-- number; default 0 -->
/>
```

| Member | Default | Contract |
| --- | --- | --- |
| `node` | - | Required input; the node to render. |
| `state` | - | Required input; the shared block state (fields, answers, multi-answers, locked). |
| `depth` | `0` | Input; current nesting depth, compared against `GENUI_LIMITS.maxDepth`. |
| `tabIndex` | `0` | Signal; active tab/radio index. |
| `quizChoice` | `null` | Signal; selected quiz option index. |
| `grade` | `null` | Signal; local quiz grade after submission. |
| `selectedChoices` | `[]` | Signal; ungrouped choices selection. |
| `openPanels` | `Set()` | Signal; open accordion/detail panels by index. |
| `copied` | `null` | Signal; key of the most recently copied value. |
| `localRadio` | `null` | Signal; ungrouped radio selection. |
| `uid` | Generated | `dcf-genui-node-<random>` `IDecafComponent` instance id. |
| `className` | `''` | Caller classes appended to the root slot. |
| `elementClass` | Computed | Root slot plus caller classes, bound on the root `div`. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

Helpers, grouped by concern: localization (`t`); node inspection (`asNode`, `n`, `children`,
`listItems`, `listText`, `isNodeItem`); conditions (`visible`, `enabled`, `gated`, `withinDepth`);
actions and fields (`fire`, `fieldValue`, `numericValue`, `onText`, `onNumber`, `onSelect`,
`onSegmented`, `onToggle`); choices (`isGroupedMulti`, `hasGroup`, `selectedChoiceLabels`,
`selectedChoiceCount`, `toggleChoice`, `isChosen`, `submittedChoices`, `answerValue`, `selectRadio`,
`isLocalRadio`, `chooseLocal`, `defaultSelected`); panels (`togglePanel`, `isPanelOpen`); tabs
(`tabItems`); library-primitive tone mapping (`calloutColor`, `badgeColor`); links and media (`safeUrl`, `href`, `onLink`); presentation (`initials`, `iconText`,
`sparkPoints`, `sparkArea`, `chartData`, `chartMax`, `barWidth`, `donutGradient`, `linePath`,
`tableRows`, `tableCellClass`, `cellText`, `cellBar`, `cellSpark`, `tableTotal`, `copy`,
`tableMarkdown`, `tableCsv`, `answerOption`, `gradeQuiz`, `answeredCount`, `canSubmit`, `submit`,
`resetPaper`, `stepState`, `stringify`, `fileTreeChildren`, `blockCellText`, `blockCellSub`,
`blockCellTone`, `blockCellColor`, `blockRows`).

## Behavior contracts (do not weaken)

- **Visibility and enablement:** a node whose `when` is unmet renders nothing; a node whose
  `enableWhen` is unmet still renders but is gated — the reason line shows and the root carries
  `inert` and `aria-disabled="true"`.
- **Depth:** child nodes render at `depth + 1`; nothing renders past `GENUI_LIMITS.maxDepth`.
- **Tables:** rows are capped at `GENUI_LIMITS.maxTableRows`.
- **Sanitizers:** links go through `safeHref`, media through `safeMediaSrc`; rejected values render
  the localized failure line.
- **Submit:** the persisted payload excludes secret (`inputType: "password"`) field ids; a grouped
  radio/choice question is gradeable only as a single choice.
- **Quiz:** grading is local (`gradeQuiz`), never persisted.
- **Unknown type:** renders the localized `block.fallback` message carrying the type.

## Library primitives (do not re-implement)

The node reuses the published library components instead of bespoke markup:

| Node | Library component | Tone mapping |
| --- | --- | --- |
| `callout` | `ngx-decaf-alert` (`closable`/`animated` off, `borders` on) | `info`/`success`/`warning`/`error` → `info`/`success`/`warning`/`danger`; `data-tone` keeps the authored tone on the host. |
| `badge` | `ngx-decaf-badge` (light fill, small size) | `accent`/`success`/`warn`/`danger` → `primary`/`success`/`warning`/`error`; `data-tone` keeps the authored tone on the host. |
| `tabs` | `ngx-decaf-tab` (one items entry per authored `label`; the authored node tree of the active tab is projected as the panel) | - |

The tab titles go through the translation pipe, which returns the authored label unchanged when no
key exists; the tab component owns the `role="tablist"`/`role="tab"`/`role="tabpanel"` markup and
the keyboard navigation.

The alert and badge hosts carry no styling of their own; the look comes from the library theme. The
tab panel body keeps one local layout class, `genui-tabs__panel` (`display: flex`, column, `0.5rem`
gap — per-type vocabulary in the stylesheet, not a theme slot), so the projected nodes stack like
the old tab panel.

## Class hook contract (do not regress)

| Hook | Element |
| --- | --- |
| `genui-node` | Root `div`, joined with `className`; carries the gated class and the a11y bindings. |
| `genui-node__gate` | Gated-node reason line. |
| `genui-fallback` | Unknown-type fallback line. |

The per-type hooks (`genui-text`, `genui-card`, `genui-table`, `genui-button`, `genui-tabs__panel`,
…) are the node's rendering vocabulary, not theme slots: they stay literal in the template and
stylesheet. The three slot values are the published selectors the node spec and the block renderer
query verbatim.

## Gotchas

- **The root keeps `data-genui-type`.** Observability and specs depend on it; it is not styling.
- **Per-type hooks are vocabulary, not theme slots.** Do not move them into `theme.ts`.
- **Colors live in the stylesheet, not in `theme.ts`.** The `.scss` resolves colors through
  `--dsl-g-*` → `--decaf-*` / `--dcf-color-*`, tints through `color-mix`, and compiles
  `_genui-palette.scss`. A literal hex is a palette violation.
- **Engine nodes stay lazy.** `diagram`/`mermaid`/`echart`/`scene3d`/`map`/`plot` delegate through
  their own components and lazy asset loaders; the node never loads an engine itself.
- **The dark palette comes from the media service.** The `IDecafComponent` effect toggles
  `dcf-palette-dark` on the host; `:host-context(.dcf-palette-dark)` reacts to it.

## Spec

```bash
npm run test:fast -- --include='**/genui-node*.spec.ts' --include='**/genui-palette.spec.ts'
```

`genui-node.component.spec.ts` proves the grouped-choices and `stepState` helpers, the text render,
the card recursion, the gate line and `aria-disabled`, the unknown-type fallback, the three theme
slots through the DOM, the `IDecafComponent` surface and uid default, the caller-class merge, the
dark palette reaction and the engine registration. `genui-palette.spec.ts` proves this component's
compiled stylesheet defines all 12 dark `--decaf-*` tokens under `.dcf-palette-dark` and none
outside it.
