# DcfChatAttachmentInputComponent

`DcfChatAttachmentInputComponent` provides the chat attachment intake control. It validates selected, pasted, and dropped files, then emits accepted files and structured rejection details.

## Import

```ts
import { DcfChatAttachmentInputComponent } from "@decaf-ts/for-angular/agent";
```

## Usage

```html
<ngx-decaf-chat-attachment-input
  [accept]="['image/*', 'text/*']"
  [multiple]="true"
  [maxSize]="5_000_000"
  (filesSelectedEvent)="attach($event)"
  (rejectedEvent)="handleRejections($event)"
/>
```

The file picker is rendered through the library `DcfFileInputComponent`; its native input remains within the library component; it passes `[selectionPreview]="false"` so the input stays in the DOM after a choice (the picker is invisible and clicked from the trigger). The trigger uses `DcfButtonComponent` with a plus icon and a translated screen-reader name. The paste hint remains available to assistive technology without taking space in the composer row.

## Inputs

| Input | Type | Default | Purpose |
| --- | --- | --- | --- |
| `accept` | `string[]` | `['image/*', 'text/*']` | MIME patterns or filename extensions to accept. |
| `multiple` | `boolean` | `true` | Accept more than one file per selection. |
| `disabled` | `boolean` | `false` | Disable intake handling and picker access. |
| `globalPaste` | `boolean` | `false` | Handle file paste events outside this component. |
| `maxSize` | `number \| null` | `null` | Maximum allowed file size in bytes. |
| `uid`, `locale`, `refreshing`, `enableDarkMode`, `className` | shared component inputs | — | Shared runtime, palette, and styling contract. |
| `ariaLabel` | `string \| undefined` | translated default | Override the trigger accessible name. |

## Outputs

| Output | Type | Purpose |
| --- | --- | --- |
| `filesSelectedEvent` | `File[]` | Files that passed MIME and size validation. |
| `rejectedEvent` | `AgentChatAttachmentRejection[]` | Rejected file details and reason (`mime` or `size`). |
| `errorEvent` | `string` | Translation key for the rejection message. |

## Behavior

- The native file picker accepts the configured MIME patterns and allows multiple files when enabled.
- File size is measured in bytes; size rejection takes precedence over MIME rejection.
- Pasted files are accepted inside the host. Set `globalPaste` to include paste events elsewhere in the document.
- A window overlay appears while files are dragged and accepts a drop. Nested drag events keep it visible until the final leave.
- The file input is cleared after selection so the same file can be selected again.
- Disabled components ignore selection, paste, and drop events.
- Caller `className` values are appended to the root theme classes. `enableDarkMode` controls the shared dark palette class.

All visible strings use `component.agent.attachment_input` catalog keys in English and Portuguese. Every visible action has a translated accessible name and visible keyboard focus styling.

## Accessibility

The trigger is a 40 pixel square library button with an expanded hit area, visible keyboard focus, and a translated name. The library file input has a translated label and remains programmatically opened by the trigger. Rejection feedback is announced through an alert region.

## Testing

The spec preserves the upstream behavior tests and adds the shared component, theme-slot, compiled-style, dark-mode, library-control, accessibility, and focus-target checks.
