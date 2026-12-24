# DcfChatComposerComponent

`DcfChatComposerComponent` is the prompt entry point for agent chat. It keeps a controlled draft, sends on Enter, preserves Shift+Enter line breaks, and exposes slash-command queries for the surrounding chat UI.

## Import

```ts
import { DcfChatComposerComponent } from "@decaf-ts/for-angular/agent";
```

## Usage

```html
<ngx-decaf-chat-composer
  [value]="draft"
  [running]="isRunning"
  (valueChange)="draft = $event"
  (sendEvent)="sendPrompt($event)"
  (stopEvent)="stopResponse()"
  (slashQueryEvent)="showCommands($event)"
/>
```

The input is rendered by the library `DcfTextAreaComponent`; send and stop actions use `DcfButtonComponent`. The textarea is labelled by a translated label, and both actions carry translated accessible names mirrored as `title` tooltips.

The composer owns the rounded card and bottom action row. Project an attachment control into `[chatComposerStart]` and model or visibility controls into `[chatComposerEnd]`. Unmatched projected content remains after the row for compatibility. Send and stop render as icon-only buttons with translated screen-reader names.

## Inputs

| Input | Type | Default | Purpose |
| --- | --- | --- | --- |
| `value` | `string` | `''` | Initial or externally controlled draft. |
| `running` | `boolean` | `false` | Show stop action and disable sending. |
| `disabled` | `boolean` | `false` | Disable text input and actions. |
| `disabledWhileRunning` | `boolean` | `true` | Lock the text field while a response runs. |
| `clearOnSend` | `boolean` | `true` | Clear the draft after emitting a prompt. |
| `refocusOnSend` | `boolean` | `true` | Focus the text area after sending. |
| `placeholder` | `string \| null` | translated default | Override the placeholder. |
| `minRows`, `maxRows` | `number` | `1`, `6` | Set initial rows and auto-grow ceiling. |
| `uid`, `locale`, `refreshing`, `enableDarkMode`, `className` | shared component inputs | — | Shared runtime, palette, and styling contract. |
| `ariaLabel` | `string` | translated default | Override the composer label. |
| `atFileEnabled` | `boolean` | `false` | Enables the `@path` picker query treating `@` tokens as workspace references. |

## Outputs

| Output | Type | Purpose |
| --- | --- | --- |
| `valueChange` | `string` | Draft changes, including a clear after send. |
| `sendEvent` | `string` | Trimmed prompt ready for submission. |
| `stopEvent` | `void` | User requested the active response to stop. |
| `slashQueryEvent` | `string \| null` | Current leading slash query, or `null` outside a query. |
| `atQueryEvent` | `string \| null` | Active `@path` query without the leading `@`, or `null` outside a mention. |
| `atNavigateEvent` | `number` | Host should move the `@path` picker selection (`1` down, `-1` up). |
| `atPickEvent` | `void` | Host should accept the active `@path` candidate. |
| `atDismissEvent` | `void` | Host should dismiss the `@path` picker. |

## Behavior

- Enter sends a non-empty draft. Shift+Enter inserts a line break, and IME composition Enter is ignored.
- Sending trims the emitted value. The draft clears and regains focus according to the corresponding inputs.
- While running, the send action becomes stop. The text area can remain editable by setting `disabledWhileRunning` to `false`.
- Slash input emits its query until whitespace is entered. `acceptSlashCommand` inserts a command and focuses the field.
- With `atFileEnabled`, an active `@` token emits `atQueryEvent`; ArrowDown/ArrowUp/Escape/Enter drive the `@path` picker through `atNavigateEvent`, `atDismissEvent` and `atPickEvent`. `acceptAtFileReference`, `setDraft`, `removeAtFileToken`, `insertAtCursor`, `clearAtQuery` and `focus` are exposed for host integrations.
- The textarea grows to `maxRows`, then scrolls internally.
- Caller classes are appended to the root theme slot. `enableDarkMode` follows the media service palette when enabled.

Visible labels and status text use the `component.agent.composer` English and Portuguese catalog entries. The prompt placeholder uses `promptPlaceholder`. Focus indicators and action target sizes are included in the component theme.

## Testing

The spec checks the signal contract, both projected slots and the default slot, send/stop click and Enter behavior, every theme slot, dark mode, accessible names, and focus targets.
