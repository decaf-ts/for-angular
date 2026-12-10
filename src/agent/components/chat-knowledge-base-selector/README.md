# DcfChatKnowledgeBaseSelectorComponent

`DcfChatKnowledgeBaseSelectorComponent` presents available knowledge sources, manages selected entries, and handles upload and deletion requests through the injected knowledge base source.

## Import

```ts
import { DcfChatKnowledgeBaseSelectorComponent } from "@decaf-ts/for-angular/agent";
```

## Usage

```html
<ngx-decaf-chat-knowledge-base-selector
  [open]="knowledgeOpen"
  [entries]="documents"
  [selectedIds]="selectedIds"
  (selectionChange)="selectedIds = $event"
  (openChange)="knowledgeOpen = $event"
/>
```

The dialog uses library button, checkbox, file-input, and empty-state components, except that each
knowledge row uses the upstream native checkbox to preserve its distinct “Select: <name>” accessible
name. When `entries` and `sources` are both `null`, it loads from `AGENT_CHAT_KNOWLEDGE_BASE_SOURCE` if provided.

## Inputs

| Input | Type | Default | Purpose |
| --- | --- | --- | --- |
| `open` | `boolean` | `true` | Show or hide the dialog. |
| `entries` | `AgentChatKnowledgeBaseEntry[] \| null` | `null` | Direct entry list; `null` allows fallback behavior. |
| `sources` | `AgentChatKnowledgeSource[] \| null` | `null` | Sources mapped into selectable entries. |
| `selectedIds` | `string[]` | `[]` | Initially selected entry ids. |
| `loading` | `boolean` | `false` | External loading state. |
| `uploadEnabled`, `deleteEnabled` | `boolean` | `true` | Show upload and deletion actions. |
| `skeletonRows` | `number` | `3` | Number of loading placeholders. |
| `title` | `string \| null` | translated default | Dialog heading and accessible name. |
| `uid`, `locale`, `refreshing`, `enableDarkMode`, `className` | shared component inputs | — | Shared runtime, palette, and styling contract. |

## Outputs

| Output | Type | Purpose |
| --- | --- | --- |
| `selectionChange` | `string[]` | Current selected ids. |
| `countChange` | `number` | Selected item count. |
| `openChange` | `boolean` | Requested dialog open state. |
| `entriesChange` | `AgentChatKnowledgeBaseEntry[]` | Entries after upload or deletion. |
| `upload` | `AgentChatKnowledgeUpload` | Upload queue row updates. |
| `remove` | `AgentChatKnowledgeBaseEntry` | Entry requested for deletion. |

## Behavior

- Select all toggles between every entry and no entries. Selection is limited to ids still present in the list.
- Loading displays the configured number of skeleton rows. Empty results display the library empty-state component.
- Uploads are queued serially. The queue reports queued, uploading, complete, and error states and allows completed rows to be dismissed.
- Source upload and delete operations may return promises or observables. A rejected delete leaves the item visible; successful deletes update selection and counts.
- Escape and outside clicks request close. A caller can disable upload and delete actions independently.
- The file input is rendered through the library component and is opened programmatically from accessible button controls.
- All visible strings use `component.agent.knowledge_base_selector` translations in English and Portuguese.

## Accessibility

The panel is a labelled modal dialog with a busy status, translated action buttons, named row checkboxes,
and visible focus outlines. The row checkbox's `aria-label` is the translated `knowledge_base_selector.select` key + ": <name>"; the separate select-all
control remains a library checkbox.

## Native-element exception

The native row checkbox preserves the upstream distinct `aria-label`, built from the translated select key. Icon-only controls (header upload/close, per-row upload/delete) carry a `title` tooltip mirroring their accessible name. The library checkbox renders its
internal input with `aria-labelledby` and does not bind an `aria-label` override in
[checkbox.component.html](file:///home/demerson/development/saaskit/angular/.claude/worktrees/native-fix/src/lib/components/form-elements/checkbox/checkbox.component.html#L279).
The checkbox's Tailwind slot provides its target size, focus outline, palette color and forced-colors
fallback.

## Testing

The spec retains the upstream behavior test titles and checks the shared signal contract, theme slots, compiled styles, dark palette, library controls, accessible names, and focus targets.
