# DcfChatMessageEditorComponent

`ngx-decaf-chat-message-editor` edits a message draft, saves it through the optional
`AgentChatService`, and emits the edit payload for the caller. Escape restores the original text;
Ctrl+Enter and Cmd+Enter save it.

## Consumer API

Import `DcfChatMessageEditorComponent` from `@decaf-ts/for-angular/agent`.

| Member | Kind | Purpose |
| --- | --- | --- |
| `message`, `messageId`, `initialText` | input signals | Message identity and source text for the draft. |
| `running`, `autoFocus` | input signals | Prevent saves while running and focus the editor when it appears (`autoFocus` defaults to `true`). |
| `saveEvent` | output | Emits `{messageId, text}` after a successful save. |
| `cancelEvent` | output | Emits the target message id after restoring the original text. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | component contract signals | Shared Decaf component values. |

## Rendering and accessibility

- Text entry uses `ngx-decaf-text-area`; save and cancel use `ngx-decaf-button`; icons use
  `ngx-decaf-icon`. The textarea label and placeholder are translated.
- The editor inherits the root textarea focus behavior through its `autofocus` input.
- Saving is unavailable for blank drafts and while running or a save request is active. Rejections
  render as alerts and preserve the draft for correction.
- Tailwind classes live in `theme.ts`; the host palette follows `NgxMediaService`.

## Do not regress

- Preserve the optional service path and emit only after `editMessage` resolves successfully.
- Trim text only for the emitted/sent payload; keep the editable draft unchanged until saved.
- Keep Escape cancel and Ctrl/Cmd+Enter save behavior.
- Preserve the original message content when cancel is requested.

- The editor is suitable for both existing messages and an initial draft without a message object.
- Callers can provide `uid` to make the label and textarea id stable across renders.

## Verification

`chat-message-editor.component.spec.ts` preserves all 11 upstream tests, including service success,
failure and truncation cases, and adds the eight generic component checks and autofocus-true proof.
`src/agent/components/chat-message-editor/chat-message-editor.stories.ts` ports the three upstream stories without a host class.
