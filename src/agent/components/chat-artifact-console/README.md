# Chat artifact console

`DcfChatArtifactConsoleComponent` displays console rows in a live log region. It uses `DcfEmptyStateComponent` when no output is available. It supports bounded pointer and keyboard resizing and emits a clear request for consumers to handle.

## Usage

```html
<ngx-decaf-chat-artifact-console
  [rows]="runOutput"
  title="Build output"
  (clearedEvent)="clearRunOutput()"
/>
```

## Inputs and outputs

| Name | Type | Default | Purpose |
| --- | --- | --- | --- |
| `rows` | `AgentChatConsoleRow[]` | `[]` | Lines with optional id, level and timestamp. |
| `title` | `string \| null` | `null` | Panel title and accessible name override. |
| `initialHeight` | `number` | `200` | Requested starting height in pixels. |
| `minHeight` | `number` | `120` | Lower resize bound. |
| `maxHeight` | `number` | `560` | Upper resize bound. |
| `resizable` | `boolean` | `true` | Shows the separator resize handle. |
| `showClear` | `boolean` | `true` | Shows the library clear button. |
| `heightChangeEvent` | `number` output | — | Emits each accepted new height. |
| `clearedEvent` | `void` output | — | Signals that the clear action was activated. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | shared component signals | — | `IDecafComponent` contract members. |

The effective bounds remain ordered even if callers supply inverted values. Heights are rounded and clamped; pointer capture is released when the gesture ends. Arrow Up and Down resize by 16 pixels; Home and End select the bounds.

If resizing should be disabled for a fixed layout, set `resizable` to false. This removes the separator from both the DOM and tab order. Setting `showClear` to false removes the clear action without changing the rows or their live-region behavior.

Rows default to the `log` level when no level is supplied. Stable row ids are preferred; rows without ids are tracked by their index and text.

## Rendering and accessibility

The clear action is `DcfButtonComponent`, and its glyph uses `DcfChatIconComponent`. The output container uses `role="log"` with polite announcements. The resize handle uses a horizontal separator with a keyboard focus target, current height and min/max values. Its focus outline is visible, and the clear target is at least 44 by 44 pixels.

Severity colors are independent theme states for `log`, `info`, `warn`, `error` and `debug`. All labels and the empty message come from `component.agent.artifact_console` in the English and Portuguese catalogs.

## Stories and tests

The Storybook entry includes `output`, `empty`, `tallConsole`, `fixedHeight`, `errorsOnly`, and dark mode. The Vitest spec preserves all upstream test titles and covers resizing bounds, keyboard controls, clear output, translated accessible names and the library button.
