# Chat artifact editor

`DcfChatArtifactEditorComponent` selects an editing or preview surface from the artifact kind. It is exported from the agent package and rendered as `ngx-decaf-chat-artifact-editor`.

## Usage

```html
<ngx-decaf-chat-artifact-editor
  kind="code"
  [content]="source"
  language="ts"
  (contentChange)="source = $event"
/>
```

## Inputs and output

| Name | Type | Default | Purpose |
| --- | --- | --- | --- |
| `kind` | `AgentChatArtifactKind` | `text` | Selects text, code, image or sheet behavior. |
| `content` | `string` | empty | Editor text or a fallback image URL. |
| `language` | `string \| null` | `null` | Optional language label in the header. |
| `editable` | `boolean` | `true` | Shows the code editor or a read-only preview. |
| `src` | `string \| null` | `null` | Explicit image URL, preferred over `content`. |
| `imageAlt` | `string \| null` | `null` | Image alternative text. |
| `placeholder` | `string \| null` | `null` | Code editor placeholder override. |
| `ariaLabel` | `string \| null` | `null` | Accessible name override for the region and editor. |
| `contentChange` | `string` output | — | Emits edits from the shared code editor. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | shared component signals | — | `IDecafComponent` contract members. |

## Rendering

Code artifacts use `DcfCodeEditorComponent` in code mode. Text and sheet artifacts use the same library component in formula mode. A non-editable artifact uses a focusable `pre` preview. Image sources pass through the shared safe-media URL allowlist; rejected or absent sources use `DcfEmptyStateComponent`.

The `chatArtifactEditorTheme` map owns the component’s Tailwind classes. The host stylesheet only establishes block layout. Dark palette synchronization follows the shared media service and can be disabled with `enableDarkMode`.

## Accessibility and localization

The editor region, code editor and static preview receive a translated accessible name unless `ariaLabel` overrides it. The preview has a visible focus outline. Image alternative text and the kind, editability and empty-image labels come from `component.agent.artifact_editor` in both shipped catalogs.

## Stories and tests

The Storybook entry covers `codeEditor`, `textEditor`, `sheetEditor`, `readOnly`, `imageEditor`, `emptyImage`, and dark mode. The Vitest spec retains the upstream test titles, covers safe and blocked image URLs, and proves the shared code-editor consumer.
