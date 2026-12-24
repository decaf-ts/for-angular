# DcfChatMessageActionsComponent

`DcfChatMessageActionsComponent` renders message actions according to the author role and explicit capability overrides. It copies text, emits vote changes, and requests edits or deletion. Every control is the shared library button; the decorative symbols continue to use the agent icon component.

## Usage

```html
<ngx-decaf-chat-message-actions
  [messageId]="message.id"
  [role]="message.role"
  [copyText]="message.content"
  (voteChange)="saveVote($event)"
  (editEvent)="editMessage($event)"
  (deleteMessageEvent)="deleteMessage($event)"
/>
```

## Inputs and outputs

| Name | Default | Purpose |
| --- | --- | --- |
| `messageId` | `''` | Message id attached to emitted changes. |
| `role` | `assistant` | Role-based default action capabilities. |
| `copyText` | `''` | Text copied and emitted. |
| `running` | `false` | Disables every action while a response streams. |
| `vote` | `null` | Initial `up` or `down` vote. |
| `canCopy`, `canVote`, `canEdit`, `canDelete` | `null` | Optional capability overrides. |
| `persistent` | `false` | Keeps the action bar visible. |
| `messageActions` | `AgentChatMessageAction[]` | `[]` | Contributed actions shown in the overflow menu, filtered by role and ordered by `order` then id. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | shared component defaults | `IDecafComponent` signals. |
| `copyEvent`, `voteChange`, `editEvent`, `deleteMessageEvent` | — | Emit copied text, vote changes, or message ids. |
| `messageActionEvent` | `AgentChatMessageActionEvent` output | Emits the contributed action selected from the overflow menu. |

The component uses `role="toolbar"`; each button has a translated accessible name mirrored as a `title` tooltip, and pressed state where applicable. Keyboard focus and target size come from the theme classes in `theme.ts`. Clipboard failures still emit the copy event. A temporary copied state resets after two seconds, and its timer is cleared on destroy.

Translation keys are under `component.agent.messageActions` for the toolbar and each action.

## Role defaults

- Assistant messages offer copy, vote and delete.
- User messages offer copy, edit and delete.
- System and error messages offer delete by default.
- Each nullable `can*` input overrides only its matching role default.
- When `running` is true, all actions are disabled and every handler returns without emitting.
- An existing vote initializes the pressed state; selecting it again clears the vote.

The component reports intent only. Its consumer decides whether an edit or deletion is allowed and persists the resulting state.
