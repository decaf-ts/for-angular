# `DcfChatSuggestionDialogComponent`

Modal dialog that presents an AI-generated suggestion for review. The user can apply or ignore the suggestion, dismiss it with Escape, or apply it with Enter while the dialog is focused or Ctrl/Cmd+Enter from anywhere.

Selector: `<ngx-decaf-chat-suggestion-dialog>`.

## Import

```ts
import { DcfChatSuggestionDialogComponent } from '@decaf-ts/for-angular/agent';
```

## Inputs and outputs

| Member | Type | Default | Purpose |
| --- | --- | --- | --- |
| `open` | `boolean` | `false` | Controls dialog visibility. |
| `suggestion` | `string` | `''` | Text presented for review. |
| `title` | `string \| null` | `null` | Optional translated title override. |
| `description` | `string \| null` | `null` | Optional translated description override. |
| `className` | `string` | `''` | Appended to root overlay classes. |
| `uid` | `string` | generated | Per-instance component identifier. |
| `locale` | `string` model | `''` | Shared locale state. |
| `refreshing` | `boolean` model | `false` | Shared refreshing state. |
| `enableDarkMode` | `boolean` | `true` | Follows the media service dark palette when enabled. |
| `applyEvent` | `string` output | — | Emits the suggestion when it is non-empty and applied. |
| `ignoreEvent` | `void` output | — | Emits when dismissed or ignored. |

## Behavior and accessibility

The dialog focuses itself when opened, labels the dialog with its title and description, and uses library buttons for close, ignore and apply actions. The apply action is disabled when the trimmed suggestion is empty. Clicking the backdrop ignores the suggestion; clicking inside the dialog does not.

## Translation keys

The English and Portuguese catalogs define `component.agent.suggestion_dialog.title`, `description`, `close`, `ignoreEvent` and `applyEvent`.

## Theme

`chatSuggestionDialogTheme` in `theme.ts` owns overlay, panel, text and action classes. The SCSS file contains only the host display rule.
