# DcfChatConversationComponent

## What it is

`DcfChatConversationComponent` (`ngx-decaf-chat-conversation`) renders the scrollable transcript,
empty message, scroll-to-bottom action, and markdown download action. Messages themselves are
projected content, so the consumer chooses the message component.

## Consumer API

Import `DcfChatConversationComponent` from `@decaf-ts/for-angular/agent` and project message
components into its content. Use `chatConversationEmpty` for optional content inside the empty
state.

```html
<ngx-decaf-chat-conversation [messages]="messages()" [running]="running()">
  @for (message of messages(); track message.id) {
    <ngx-decaf-chat-message
      [role]="message.role"
      [content]="message.content"
      [parts]="message.parts ?? []"
      [createdAt]="message.createdAt"
    />
  }
</ngx-decaf-chat-conversation>
```

Signal inputs: `messages`, `running`, `autoscroll`, `downloadFilename`, `downloadTitle`,
`downloadText`, `downloadEnabled`, `emptyMessage`, `showEmptyMessage`, `scrollThreshold`.
The `downloadEvent` output emits the filename and the generated markdown.
`className`, `uid`, `locale`, `refreshing`, and `enableDarkMode` implement `IDecafComponent`.

## Behavior contracts

- The transcript is an `aria-live="polite"` log (`role="log"`, `aria-relevant="additions"`) and
  reflects the streaming state in `aria-busy`.
- The empty state renders while `isEmpty()` is true (no messages and not running); the projected
  `chatConversationEmpty` slot sits above the optional default message.
- `autoscroll` follows new content unless the reader scrolled above `scrollThreshold`; the
  scroll-to-bottom button appears only when scrolled up and returns to the newest message.
- `handleDownloadTranscript` emits `{ filename, markdown }`: `downloadText` wins over the
  `agentChatTranscriptMarkdown` generation of `messages`, and the object URL is revoked after the
  download click.
- `theme.ts` owns utility classes and state variants. SCSS only defines host sizing.

## Gotchas

- The scroll affordance and the download toolbar are separate states: `[downloadEnabled]="false"`
  removes the toolbar, while the scroll button is driven by `scrolledUp()`.
- The transcript scroll flow is unchanged from upstream: the tests drive `scrollTop`/`scrollHeight`
  manually because the browser layout is not exercised in unit tests.
- When `URL.createObjectURL` is unavailable the download still emits the payload; only the anchor
  click is skipped.
- Every user-visible string resolves through a `component.agent.conversation.*` translation key in
  both `en` and `pt`; this component adds no hard-coded label.

## Testing

```bash
npm run test:fast -- --include='**/chat-conversation.component.spec.ts'
```

The spec preserves the upstream test titles and proves the signal inputs, the empty and scroll
states, the transcript export, the dark palette, the library controls, the accessibility contract
and every theme slot by name through the DOM.
