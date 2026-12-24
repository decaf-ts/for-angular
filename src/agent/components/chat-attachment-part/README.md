# DcfChatAttachmentPartComponent

`DcfChatAttachmentPartComponent` renders a single attachment in an agent chat
message. It keeps the upstream selector `ngx-decaf-chat-attachment-part` and is
exported through `@decaf-ts/for-angular/agent`.

## Usage

```ts
import { DcfChatAttachmentPartComponent } from '@decaf-ts/for-angular/agent';
import type { AgentChatAttachment } from '@decaf-ts/for-angular/agent';

readonly attachment: AgentChatAttachment = {
  id: 'file-1',
  name: 'notes.txt',
  mime: 'text/plain',
  size: 256,
  textPreview: 'Meeting notes',
};
```

```html
<ngx-decaf-chat-attachment-part [attachment]="attachment" />
```

## Inputs

| Input | Default | Contract |
| --- | --- | --- |
| `attachment` | `null` | Attachment to render; `null` renders no element. |
| `text` | `null` | Decoded text override. The attachment preview is used when omitted. |
| `maxTextLength` | `0` | Positive values truncate text; zero leaves it unbounded. |
| `ariaLabel` | translated | Accessible name for the figure; a supplied value takes precedence. |
| `className` | `''` | Caller classes joined to the root theme slot. |
| `uid` | generated | Stable per-instance identifier from the shared component contract. |
| `locale` | `''` | Shared locale model. |
| `refreshing` | `false` | Shared refresh model. |
| `enableDarkMode` | `true` | Follows the palette managed by `NgxMediaService`. |

There are no outputs. The component does not mutate attachments or fetch files.

## Rendering behavior

- Image MIME types render an image only when `safeMediaUrl` accepts the URL.
- An image with a missing or rejected URL renders a named fallback chip.
- Text MIME types include `text/*`, JSON, XML and JavaScript. The explicit
  `text` input wins over `attachment.textPreview`.
- A text attachment with no preview uses `ngx-decaf-empty-state` with a translated
  message. Other MIME types render a file chip with the name and MIME type.
- User-provided names and text are interpolated as text. Image URLs continue to
  pass through the shared allowlist helper.

## Accessibility and theme

The attachment is a named `group`; image alt text uses the attachment name, and
decorative chat glyphs are hidden from assistive technology. No focusable control
is rendered. `chatAttachmentPartTheme` contains the root, content, caption, chip,
empty-state and per-kind utility slots. The `image`, `text` and `file` surfaces
use one state background each, with dark variants following the root palette
class. The host keeps only its block layout in SCSS.

## Verification

`chat-attachment-part.component.spec.ts` covers all upstream rendering and URL
allowlist cases, the theme slots, state styles resolved against `src/assets/core.css`,
the dark palette, translation override, library empty state and signal contract.
`src/agent/components/chat-attachment-part/chat-attachment-part.stories.ts` retains the upstream `image`, `text`,
`fallbackFile` and `imageWithoutUrl` stories, plus `Default`, empty preview and dark
mode.

## Do not regress

- Keep unsafe or scheme-less image URLs out of `src`.
- Preserve text override precedence and the zero-means-unbounded truncation rule.
- Keep the empty preview on `ngx-decaf-empty-state` and keep all visible copy translated.
- Keep all theme utility strings in `theme.ts`; do not add native controls or hand-made state UI.
