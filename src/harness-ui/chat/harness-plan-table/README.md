# HarnessPlanTableComponent (`ngx-decaf-harness-plan-table`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The prioritized plan table for the harness chat transcript (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). It renders the session's durable todo list as a numbered,
prioritized table with a per-step state pill. Purely presentational and honest: an empty plan
renders an explicit empty state instead of a fabricated table. Styling comes from
`harnessPlanTableTheme` (`theme.ts`); the component implements `IDecafComponent`, carries
`@Dynamic()` and OnPush, and follows the media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-plan-table
  [steps]="steps"          <!-- readonly HarnessPlanStep[]; default [] -->
  [className]="extra"      <!-- appended to the root slot -->
  [enableDarkMode]="true"  <!-- follows NgxMediaService.isDarkModeSignal() when true -->
/>
```

| Member | Default | Contract |
| --- | --- | --- |
| `steps` | `[]` | Input; rendered in array order, numbered from 1. |
| `uid` | Generated | Unique `IDecafComponent` instance identifier. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `className` | `''` | Caller classes appended to the root theme slot. |
| `elementClass` | Computed | Root slot plus caller classes. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

No outputs. The exported types are unchanged:

```ts
type HarnessPlanStepStatus = 'pending' | 'in_progress' | 'completed';

interface HarnessPlanStep {
  id: string;
  label: string;
  status: HarnessPlanStepStatus;
}
```

## Empty, numbering and status rules

- An empty `steps` input renders the explicit empty state (`role="status"`) and no `<table>`;
  nothing is fabricated.
- A non-empty input renders a semantic table: `thead` with `th scope="col"`, one row per step
  in input order, numbered `1..n` in the first column.
- Each row carries `data-status` = step status, and its pill paints the tone keyed by that
  status: `pending` neutral, `in_progress` brand, `completed` success.
- The pill label comes from the dynamic i18n key `harness.chat.plan.state.<status>`; the
  table never shows a raw enum value.

## i18n keys

The component translates through `DcfTranslatePipe`; the keys are library-owned:

| Key | Use |
| --- | --- |
| `harness.chat.plan.title` | Header title |
| `harness.chat.plan.step` | Step column header |
| `harness.chat.plan.stateLabel` | State column header |
| `harness.chat.plan.state.<status>` | Per-step pill label (dynamic prefix: `pending`, `in_progress`, `completed`) |
| `harness.chat.plan.empty` | Empty state |

No new key is introduced by the contract port.

## data-testid contract (do not regress)

| testid | Element |
| --- | --- |
| `chat-plan-table` | Root section (also carries the caller classes). |
| `chat-plan-count` | Step count. |
| `chat-plan-step-<index>` | One body row with `data-status` = step status. |
| `chat-plan-state-<index>` | State pill of the row. |
| `chat-plan-empty` | Empty state with `role="status"`. |

The table keeps `thead` with `th scope="col"`; no interactive control is added.

## Gotchas

- **The dark palette comes from the media service, not from CSS alone.** Without the
  `IDecafComponent` effect the `dark:` utilities never match; the effect toggles
  `dcf-palette-dark` on the host (asserted by the spec).
- **Keep every data-testid, `data-status` and `th scope="col"`.** The story `play` functions
  and downstream verification query them.
- **Every visual class comes from `theme.ts`** — the `dcf-harness-plan-table__*` hook classes
  ride along in the slot strings. Do not reintroduce the old `.plan-*` selectors.
- **`row` and `cell` are shared slots**; the old descendant `td` rule (padding, border,
  last-row border removal) now lives in those two slots, so a new cell uses
  `cellClass(theme.<column>)` instead of adding its own padding.
- **No off-palette hex and no `color-mix` literals.** Colors come from the Tailwind palette
  utilities in `theme.ts`, each with its `dark:` counterpart.
- **No consumer in `src/app` yet.** Story coverage is the surface; wiring the tag into a
  chat page is a separate task.

## Spec

```bash
npm run test:fast -- --include='**/harness-plan-table*.spec.ts'
```

`harness-plan-table.component.spec.ts` proves the empty state, the ordered numbered rows, the
state tones, every theme slot and `stateTone` key through the DOM, the `IDecafComponent`
surface and the dark palette reaction; `src/stories/harness-ui/harness-plan-table.stories.spec.ts`
proves the story contract.
