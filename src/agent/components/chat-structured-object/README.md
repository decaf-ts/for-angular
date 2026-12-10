# DcfChatStructuredObjectComponent

`DcfChatStructuredObjectComponent` displays JSON-like values as flattened fields or delegates raw rendering to the shared graph I/O viewer. While a value streams, it marks the region busy and announces its preview state. When streaming finishes, it records a committed entry.

## Usage

```html
<ngx-decaf-chat-structured-object
  [value]="response"
  [streaming]="isStreaming"
  [history]="previousRuns"
  (committed)="saveSnapshot($event)"
  (historySelected)="restoreRun($event)"
/>
```

## Inputs and outputs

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
| `committed`, `historySelected` | — | Emit a completed snapshot or selected history entry. |

Rows expose their JSON path, nesting depth and value kind. Object keys and array indices remain ordered. Flattening stops after eight nested levels, and display summaries are truncated to 120 characters.

The history action uses the shared Decaf button with an accessible name containing the run and summary. The section sets `aria-busy` during streaming, uses a labelled list for fields and politely announces when it awaits more data. Theme classes live in `theme.ts`; component SCSS carries palette and state details. Translation keys are under `component.agent.structuredObject`.

The component skips an initial commit on first render. A committed snapshot includes its run id, value and commit timestamp; supplied history is displayed after locally committed entries.

## Accessibility and styling

- The section receives an accessible name from the translated title or `title` input.
- `aria-busy` is true for both `partial` and `streaming` states.
- The field list is labelled and exposes row depth and kind as data attributes.
- History entries are library buttons with accessible names that include both run and summary.
- The empty explanatory variant is a note, while the compact variant is plain text.
- The dark palette class is synchronized from the shared media service and can be disabled per instance.

Raw mode delegates to the graph viewer, preserving the library's JSON inspection behavior. Values are displayed as text and are never injected as HTML.
