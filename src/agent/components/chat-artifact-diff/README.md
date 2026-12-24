# Chat artifact diff

`DcfChatArtifactDiffComponent` computes a line-level comparison for two artifact versions and renders it side by side or inline. The component pairs adjacent removals and additions as changed rows and switches to a bounded whole-block replacement for very large inputs.

## Usage

```html
<ngx-decaf-chat-artifact-diff
  [previous]="oldText"
  [current]="newText"
  [(mode)]="displayMode"
/>
```

## Inputs and output

| Name | Type | Default | Purpose |
| --- | --- | --- | --- |
| `previous` | `string` | empty | Previous artifact content. |
| `current` | `string` | empty | Current artifact content. |
| `mode` | `ChatArtifactDiffMode \| null` | `null` | Controlled mode; null uses the internal mode. |
| `showToggle` | `boolean` | `true` | Shows the mode buttons. |
| `modeChange` | `ChatArtifactDiffMode` output | — | Emits selected mode changes. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | shared component signals | — | `IDecafComponent` contract members. |

The component also implements the standard `IDecafComponent` signals. Its `elementClass` joins the theme root with caller `className`; `enableDarkMode` controls host palette synchronization.

## Diff helpers

`diffAgentChatArtifactText(previous, current)` returns numbered rows of kind `equal`, `added`, `removed`, or `changed`. `hasAgentChatArtifactChanges(rows)` identifies whether any row differs. Both helpers are exported with the component. Rows preserve independent line numbering for both versions.

An empty input produces no rows. Identical content has no changes, while trailing newline behavior follows JavaScript line splitting and is therefore represented as an empty final line.

The LCS table is limited to 250,000 cells. Larger inputs avoid quadratic memory use by returning a whole-block replacement made of removed and added lines.
That limit is an implementation guard; the component API and row shape stay the same on either path.

## Rendering and accessibility

Mode controls use `DcfButtonComponent`, with `aria-pressed` reflecting the active mode. `DcfEmptyStateComponent` renders identical content. Added and removed statistics and each changed line have translated accessible labels. Added and removed inline rows include visually hidden descriptions. The two mode controls have visible focus outlines and targets above 24 by 24 pixels; colors adapt to dark mode and forced colors.

All component strings are in `component.agent.artifact_diff` in both shipped locale catalogs. Storybook covers side-by-side, inline, unchanged, long-document, toggle-free and dark-mode states. Vitest retains the upstream titles for both algorithm and component behavior.
