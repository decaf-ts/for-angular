# `DcfChatAttachmentPreviewComponent`

Preview strip for files staged for the next chat message. It renders allowlisted image thumbnails, short text previews, file metadata and a remove action for each attachment.

Selector: `<ngx-decaf-chat-attachment-preview>`.

## Import

```ts
import { DcfChatAttachmentPreviewComponent } from '@decaf-ts/for-angular/agent';
```

## Inputs and outputs

| Member | Type | Default | Purpose |
| --- | --- | --- | --- |
| `attachments` | `AgentChatStagedAttachment[]` | `[]` | Files staged for the next send. |
| `maxTextPreview` | `number` | `100` | Maximum characters in a decoded or supplied text excerpt. |
| `ariaLabel` | `string` | `''` | Optional accessible name override for the preview strip. |
| `className` | `string` | `''` | Appended to the root theme classes. |
| `uid` | `string` | generated | Per-instance component identifier. |
| `locale` | `string` model | `''` | Shared locale state. |
| `refreshing` | `boolean` model | `false` | Shared refreshing state. |
| `enableDarkMode` | `boolean` | `true` | Follows the media service dark palette when enabled. |
| `removeEvent` | `string` output | — | Emits the id of the removed attachment. |

## Rendering and lifecycle

- Image files use an existing URL when supplied or a generated object URL. The shared URL allowlist blocks unsafe schemes; generated object URLs are revoked when attachments leave the input or the component is destroyed.
- Text MIME types include `text/*`, JSON, XML and JavaScript. If no preview is supplied, the component reads the file text and truncates it to `maxTextPreview` characters.
- Other MIME types render as file cards. Sizes are formatted as bytes, kilobytes or megabytes.
- An empty attachment list renders no preview section.

## Translation keys

The English and Portuguese catalogs define `component.agent.attachment_preview.label` and `component.agent.attachment_preview.remove`.

## Theme

`chatAttachmentPreviewTheme` in `theme.ts` owns image, text and file item states, metadata chips, thumbnails and the remove button. The SCSS file contains only the host display rule.
