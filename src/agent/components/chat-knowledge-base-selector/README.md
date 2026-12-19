# DcfChatKnowledgeBaseSelectorComponent

## What it is

`DcfChatKnowledgeBaseSelectorComponent` (`ngx-decaf-chat-knowledge-base-selector`) is the knowledge
base selection dialog: it lists the available knowledge sources, manages the selected entries, and
handles upload and deletion requests through the injected knowledge base source. The visual
contract lives in [`theme.ts`](./theme.ts); SCSS only carries host sizing.

## Consumer API

```ts
import { DcfChatKnowledgeBaseSelectorComponent } from "@decaf-ts/for-angular/agent";
```

```html
<ngx-decaf-chat-knowledge-base-selector
  [open]="knowledgeOpen"
  [entries]="documents"
  [selectedIds]="selectedIds"
  (selectionChangeEvent)="selectedIds = $event"
  (openChange)="knowledgeOpen = $event"
/>
```

When `entries` and `sources` are both `null`, the component loads from
`AGENT_CHAT_KNOWLEDGE_BASE_SOURCE` if provided.

### Inputs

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

### Outputs

| Output | Type | Purpose |
| --- | --- | --- |
| `selectionChangeEvent` | `string[]` | Current selected ids. |
| `countChangeEvent` | `number` | Selected item count. |
| `openChange` | `boolean` | Requested dialog open state. |
| `entriesChange` | `AgentChatKnowledgeBaseEntry[]` | Entries after upload or deletion. |
| `uploadEvent` | `AgentChatKnowledgeUpload` | Upload queue row updates. |
| `removeEvent` | `AgentChatKnowledgeBaseEntry` | Entry requested for deletion. |

## Behavior contracts

- Select all toggles between every entry and no entries. Selection is limited to ids still present
  in the list; the clear action appears only while the selection is non-empty.
- Loading displays the configured number of skeleton rows and a translated status line. Empty
  results display the library empty-state component plus the empty text and upload action.
- Uploads are queued serially. The queue reports queued, uploading, complete, and error states and
  allows completed rows to be dismissed.
- Source upload and delete operations may return promises or observables. A rejected delete leaves
  the item visible; successful deletes update selection and counts.
- Escape and outside clicks request close. A caller can disable upload and delete actions
  independently.
- The file input is rendered through the library component and is opened programmatically from
  accessible button controls.
- All visible strings use `component.agent.knowledge_base_selector` translations in English and
  Portuguese.

### Accessibility

The panel is a labelled modal dialog with a busy status, translated action buttons, named row
checkboxes, and visible focus outlines. The row checkbox's `aria-label` is the translated
`knowledge_base_selector.select` key + ": <name>"; the separate select-all control remains a library
checkbox.

## Gotchas

- The dialog renders nothing while `open` is false; `open` is not mutated by the component — Escape,
  the backdrop, the close button and the Done action emit `openChange(false)` for the host.
- Native-element exception: the knowledge row uses a native checkbox to preserve the upstream
  distinct "Select: <name>" accessible name. The library checkbox renders its internal input with
  `aria-labelledby` and does not bind an `aria-label` override, so replacing the row checkbox with
  the library control would lose that name.
- The checkbox's Tailwind slot provides its target size, focus outline, palette color and
  forced-colors fallback; do not add utility classes to the template — classes live in `theme.ts`.
- Control gating: the header upload control is gated by `uploadEnabled`, the header close control
  renders whenever the dialog is open, per-row upload is gated by `uploadEnabled` and per-row
  delete by `deleteEnabled`. Icon-only controls carry a `title` tooltip mirroring their accessible
  name.
- Completed or failed upload rows expose the dismiss action; queued and uploading rows do not.

## Testing

```bash
npm run test:fast -- --include='**/chat-knowledge-base-selector.component.spec.ts'
```

The 42-test spec preserves the upstream behavior titles and checks the shared signal contract, the
compiled styles, the dark palette, the library controls, the accessible names and focus targets, and
a named `expectSlotRendered` walk that proves all 42 theme slots through the rendered DOM in the
loading, empty, populated-with-selection and upload-queue states.
