# Chat artifact document

`DcfChatArtifactDocumentComponent` owns the loading lifecycle for a document produced by a tool. It can render a supplied document or load one by id, then expose pending, loading, failed and succeeded states.

## Usage

```html
<ngx-decaf-chat-artifact-document
  documentId="report-17"
  [loader]="loadDocument"
  (loadedEvent)="onDocument($event)"
  (failedEvent)="onFailure($event)"
/>
```

## Inputs and outputs

| Name | Type | Default | Purpose |
| --- | --- | --- | --- |
| `status` | `AgentChatArtifactDocumentStatus` | `pending` | External lifecycle status. |
| `documentId` | `string \| null` | `null` | Identifier passed to the loader. |
| `document` | `AgentChatArtifactDocument \| null` | `null` | Preloaded document; skips the loader. |
| `loader` | `(id: string) => Promise<AgentChatArtifactDocument> \| null` | `null` | Async document source. |
| `error` | `string \| null` | `null` | Explicit error message override. |
| `toolName` | `string \| null` | `null` | Name of the producing tool. |
| `loadedEvent` | document output | — | Emits successful results. |
| `failedEvent` | string output | — | Emits the failure message. |
| `reloadRequestedEvent` | id output | — | Emits the id when retry starts. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | shared component signals | — | `IDecafComponent` contract members. |

The loader runs once per document id. The retry action starts another load and emits `reloadRequestedEvent`. Preloaded documents take precedence over loader state. Long text previews are limited to 240 characters.

## Rendering and accessibility

Loading uses `DcfChatArtifactSkeletonComponent`; retry uses `DcfButtonComponent`; empty previews use `DcfEmptyStateComponent`; status glyphs use `DcfChatIconComponent`. A failed request is announced as an alert, pending work uses a status region, and loading sets `aria-busy`. Image URLs are checked by the shared safe-media allowlist before rendering. The retry button has a visible focus outline and a 44 by 44 pixel target.

The status badge and artifact kind use exclusive theme states. Labels and status messages are localized under `component.agent.artifact_document` in English and Portuguese. Palette synchronization follows the shared media service and respects `enableDarkMode`.

## Stories and tests

Storybook includes `fetched`, `pendingToolCall`, `loading`, `resultPreview`, `failedEvent`, `imageDocument` and dark mode. Vitest preserves the upstream test titles and covers the loading lifecycle, retry, preview truncation and safe image URL handling.
