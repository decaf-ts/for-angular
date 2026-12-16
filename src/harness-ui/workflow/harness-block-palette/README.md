# HarnessBlockPalette (`ngx-decaf-harness-block-palette`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Block palette of the harness workflow editor (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). It renders the nine `BLOCK_PALETTE` entries grouped by
block class and emits the chosen `BlockKind`; it fetches nothing, persists nothing and holds no
state beyond the shared `IDecafComponent` surface and the media-driven dark class. Styling comes
from `harnessBlockPaletteTheme` (`theme.ts`); the component implements `IDecafComponent`, carries
`@Dynamic()` and OnPush, and follows the media service's dark palette. It keeps its own native
`<button type="button">` items; no library primitive replaces them.

## Consumer API

```html
<ngx-decaf-harness-block-palette
  (add)="addBlock($event)"          <!-- BlockKind; the hosting canvas inserts the block -->
  [className]="extra"               <!-- appended to the root slot -->
  [enableDarkMode]="true"           <!-- follows NgxMediaService.isDarkModeSignal() when true -->
></ngx-decaf-harness-block-palette>
```

| Member | Default | Contract |
| --- | --- | --- |
| `add` | no emission | Output; emits the clicked entry's `BlockKind` (`trigger`, `llm`, `agent`, `human`, `command`, `branch`, `parallel`, `merge`, `notify`). |
| `palette` | `BLOCK_PALETTE` | Readonly property; the nine rendered entries in declared order. |
| `uid` | Generated | Input; unique `IDecafComponent` instance identifier, `dcf-harness-block-palette-<value>`. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `className` | `''` | Caller classes appended to the root theme slot. |
| `elementClass` | Computed | Root slot plus caller classes. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

No inputs select or reorder the entries; the palette always renders all nine.

## `BLOCK_PALETTE`

`BLOCK_PALETTE` lives in `src/harness-ui/api/types.ts` and is not changed by this component.
Each entry is `{ kind, class, labelKey, descriptionKey }`; the rendering order is the declared
order: `trigger`, `llm`, `agent`, `human`, `command`, `branch`, `parallel`, `merge`, `notify`.

| Kind | Block class | Left border |
| --- | --- | --- |
| `trigger`, `human`, `parallel`, `merge` | `control` | none |
| `llm`, `agent` | `llm` | `border-l-primary-500 dark:border-l-primary-400` |
| `command`, `branch`, `notify` | `deterministic` | `border-l-success-500 dark:border-l-success-400` |

Every item shows the `+` affordance, the translated label, the translated description and the
translated block-class tag. The block-class borders are expressed through
`harnessBlockPaletteTheme.itemClass`, keyed by every `BlockClass`.

## i18n keys

The palette renders 24 `harness.workflow.*` keys, all already present in
`src/lib/i18n/data/{en,pt}.json`; this component adds none:

- `harness.workflow.palette.title` (section `aria-label` and `h2`), `.hint`;
- `harness.workflow.palette.add` (composed into every item `aria-label` with the label);
- one `harness.workflow.palette.<kind>.label` and `.description` per kind (nine kinds);
- `harness.workflow.class.{control,llm,deterministic}` for the class tag.

## data-testid contract

| Hook | Where | Use |
| --- | --- | --- |
| `block-palette` | root `section` | Section query, `aria-label` target. |
| `block-palette-item-<kind>` | item `button` | Click a specific block kind in specs, stories and page tests. |

The kept `data-block-kind` and `data-block-class` attributes mirror the entry and stay as a
secondary hook (e.g. the order assertion over every button).

Accessibility wiring is part of the contract: the section carries the translated `aria-label`,
the list has `role="list"`, the `+` is `aria-hidden="true"`, and every button carries the
translated `Add block <label>` name.

## Gotchas

- The former `.harness-palette__*` class names belonged to this component and collided with
  `HarnessCommandPaletteComponent` (a different component, row 89, which keeps them). This
  component's hooks are now the `block-palette*` testids; do not reintroduce `.harness-palette__*`
  selectors for it.
- The palette is styled to stay sticky and scroll within the workflow editor's left column; the
  sticky rule lives in the hosting canvas (`harness-workflow-canvas.component.ts`), never here.
  The `:host` block in the `.scss` only sets `display: block` and `min-width: 12rem`.
- No off-palette hex, `color-mix` literal, `--dcf-alias-*` fallback or `Canvas`/`Highlight`
  keyword. Colours are palette Tailwind utilities with `dark:` counterparts; muted text is
  `text-gray-500 dark:text-gray-400`.
- Do not add inputs beyond the `IDecafComponent` members or rename `add`/`palette`: they are the
  proven public contract.

## Spec

`harness-block-palette.component.spec.ts` beside the component covers the nine entries in order,
the `data-block-*` attributes and testids, the translated labels, the `add` emission, the
accessible list, every `theme.ts` slot through the DOM, the `IDecafComponent` surface, the dark
palette reaction and axe WCAG A/AA.

```bash
npm run test:fast -- --include='**/harness-block-palette*.spec.ts' --include='**/workflow/i18n.spec.ts'
```

The contract gate for this slice:
`node workdocs/ai/specs/features/entry-component-contract-port-harness-block-palette/check-harness-block-palette-contract.mjs --contract`.
