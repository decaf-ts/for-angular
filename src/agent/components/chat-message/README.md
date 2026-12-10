# DcfChatMessageComponent

`DcfChatMessageComponent` renders one conversation turn. It supports role-specific layout, timestamps, streamed and pending states, attachments, action chips and typed message parts. Text is rendered as text; tool payloads are serialized for display and are never interpreted as markup.

## Usage

```html
<ngx-decaf-chat-message
  [role]="message.role"
  [content]="message.content"
  [parts]="message.parts"
  [createdAt]="message.createdAt"
/>
```

## Inputs

| Name | Default | Purpose |
| --- | --- | --- |
| `role` | `assistant` | Selects role style and translated role name. |
| `content` | `''` | Plain text body when there are no structured parts. |
| `createdAt` | `null` | ISO timestamp shown in a `<time>` element. |
| `attachments`, `parts`, `actions` | `[]` | Attachments, ordered typed parts, and action labels. |
| `streaming`, `pending` | `false` | Busy state, streaming label and caret. |
| `avatar` | `default` | Shows or omits the decorative role avatar. |
| `avatarIcon`, `roleLabel` | `null` | Overrides the icon name or translated role label. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | shared component defaults | Decaf component API. |

Text, tool, attachment, reasoning and code parts render in input order. Reasoning and code blocks delegate to their agent components. Attachments display their name, MIME type and size. Tool error messages use `role="alert"`; expandable tool details retain native disclosure semantics and have a visible keyboard focus indicator.

The message article sets `aria-busy` while pending or streaming. Avatar art is hidden from assistive technology, and the body can receive projected avatar and content slots. Theme tokens are in `theme.ts`; the SCSS applies the palette and status treatment. English and Portuguese labels live under `component.agent.message`.

## Structured parts

- `text` parts preserve streamed text and its streaming marker.
- `attachment` parts show a compact file chip.
- `tool` parts show the tool name, translated status, errors and optional input/output JSON.
- `reasoning` parts delegate to the collapsible reasoning component.
- `code` parts delegate syntax highlighting and copy behavior to the code-block component.

When `parts` contains an attachment, the standalone `attachments` list is suppressed to avoid duplicate files. When parts are absent, non-empty `content` is shown as a single paragraph. A cyclic tool payload falls back to its string representation instead of throwing.
