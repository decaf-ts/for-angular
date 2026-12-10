# DcfChatConversationComponent

`DcfChatConversationComponent` renders the scrollable transcript, empty message, scroll-to-bottom action, and markdown download action. Its selector remains `ngx-decaf-chat-conversation`.

## Usage

Import `DcfChatConversationComponent` from `@decaf-ts/for-angular/agent` and project message components into its content. Use `chatConversationEmpty` for optional content inside the empty state.

```html
<ngx-decaf-chat-conversation [messages]="messages()" [running]="running()">
  @for (message of messages(); track message.id) {
    <ngx-decaf-chat-message [message]="message" />
  }
</ngx-decaf-chat-conversation>
```

## API

Signal inputs include `messages`, `running`, `autoscroll`, `downloadFilename`, `downloadTitle`, `downloadText`, `downloadEnabled`, `emptyMessage`, `showEmptyMessage`, and `scrollThreshold`. The `download` output emits the filename and generated markdown. `className`, `uid`, `locale`, `refreshing`, and `enableDarkMode` implement `IDecafComponent`.

`theme.ts` owns utility classes and state variants. SCSS only defines host sizing. The spec preserves upstream test titles and includes the required signal, theme, dark palette, library control, accessibility, and target size proofs.
