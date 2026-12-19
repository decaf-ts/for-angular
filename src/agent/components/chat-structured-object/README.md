# DcfChatStructuredObjectComponent

## What it is

`DcfChatStructuredObjectComponent` (`ngx-decaf-chat-structured-object`) displays JSON-like values
from an agent response as flattened fields, or delegates raw rendering to the shared graph I/O
viewer. While a value streams it marks the region busy and announces a preview state; when streaming
finishes it records a committed entry. The module lives in the `agent` secondary entry.

## Consumer API

```html
<ngx-decaf-chat-structured-object
  [value]="response"
  [streaming]="isStreaming"
  [history]="previousRuns"
  (committedEvent)="saveSnapshot($event)"
  (historySelectedEvent)="restoreRun($event)"
/>
```

| Name | Default | Purpose |
| --- | --- | --- |
| `value` | `null` | Current structured value. |
| `partial`, `streaming` | `false` | Mark a streaming preview. |
| `runId` | `''` | Run identifier attached to committed entries. |
| `history` | `[]` | Entries supplied by the consumer. |
| `rawMode` | `false` | Shows the graph viewer instead of flattened rows. |
| `title` | `null` | Accessible title override. |
| `showHistory` | `true` | Shows available committed values. |
| `emptyVariant` | `true` | Chooses the explanatory or compact empty state. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | — | `IDecafComponent` members; `className` is joined to the root slot. |
| `committedEvent`, `historySelectedEvent` | — | Emit a completed snapshot or the selected history entry. |

Exports beside the component: `flattenAgentChatStructuredObject` and
`summarizeAgentChatStructuredValue` (flattening and summary helpers).

## Behavior contracts

- Rows expose their JSON path, nesting depth and value kind. Object keys and array indices remain
  ordered; flattening stops after eight nested levels.
- Display summaries are truncated to 120 characters with an ellipsis.
- The commit effect skips the initial render. A committed snapshot carries its run id, value and
  commit timestamp; locally committed entries are displayed before supplied `history`.
- The section receives an accessible name from `title` or the translated default, and sets
  `aria-busy` for both `partial` and `streaming`.
- The field list is a labelled `role="list"`; rows expose `data-depth` and `data-kind`; the waiting
  line is a polite live region.
- History entries are library buttons with accessible names that include run and summary; select an
  entry to emit `historySelectedEvent`.
- The explanatory empty variant is a `role="note"` block; the compact variant is a plain line.
- The dark palette class is synchronized from `NgxMediaService` and can be disabled per instance.
- Every user-visible string is a `component.agent.structuredObject.*` translation key (present in
  both `en` and `pt` catalogs).
- Presentation lives only in `theme.ts` (palette utilities with `dark:` pairs); the stylesheet
  carries the `:host` box rule only.

## Gotchas

- Do not regress the `.dcf-chat-structured-object__row` hook: `agent-chat.component.spec.ts` selects
  it to observe streamed rows.
- Do not regress the single `rounded-lg` on the root: a second radius utility changes the computed
  root radius (spec: "keeps one state class over its base slot").
- `rowsGhost` and `container` carry their tint in their own class strings because the value span
  inherits its colour from the row; adding a colour to `value` would break both states at once.
- Raw mode delegates to the graph viewer, preserving the library's JSON inspection behavior. Values
  are displayed as text and are never injected as HTML.
- `partial` and `streaming` are equivalent for the ghost state and for the commit transition.

## Testing

```bash
npm run test:fast -- --include='**/chat-structured-object.component.spec.ts'
```

The spec keeps the behaviour table (flattening, commit-on-stream-end, history, raw mode, empty
variants, accessibility) plus a named `expectSlotRendered` walk over every theme slot and every
`state` key in a state that renders it.
