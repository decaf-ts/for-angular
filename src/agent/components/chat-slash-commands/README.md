# `DcfChatSlashCommandsComponent`

Filterable slash-command list used by the chat composer. It matches command names and aliases, supports arrow-key navigation, Home/End, Enter and Escape, and emits the selected command followed by `close`.

## Import

```ts
import { DcfChatSlashCommandsComponent } from '@decaf-ts/for-angular/agent';
```

## Inputs and outputs

| Member | Type | Default | Purpose |
| --- | --- | --- | --- |
| `commands` | `AgentChatSlashCommand[]` | `[]` | Commands, optional descriptions, aliases, `id`, `pluginId` and `builtin`. |
| `query` | `string` | `''` | Filters by a name or alias prefix, ignoring an optional leading slash. |
| `open` | `boolean` | `true` | Controls whether the popover is rendered. |
| `ariaLabel` | `string` | `''` | Optional accessible name override for the list. |
| `className` | `string` | `''` | Appended to root theme classes. |
| `uid` | `string` | generated | Per-instance component identifier. |
| `locale` | `string` model | `''` | Shared locale state. |
| `refreshing` | `boolean` model | `false` | Shared refreshing state. |
| `enableDarkMode` | `boolean` | `true` | Follows the media service dark palette when enabled. |
| `select` | `AgentChatSlashCommand` output | — | Emits the chosen command. |
| `close` | `void` output | — | Requests that the composer close the popover. |

## Keyboard and accessibility

The list keeps DOM focus and exposes the active option with `aria-activedescendant`. Arrow keys wrap,
Home/End jump to boundaries, Enter selects, and Escape requests closure. Native buttons carry the
upstream `role="option"`, `aria-selected`, id and `tabindex`; the empty-results message uses the
library empty-state component. The command list does not render when `open` is false.

A command carrying `pluginId` renders that id as an owner badge (`data-plugin` on the badge, the id
also in `title`). Every option carries `data-testid="chat-slash-command-<name>"` and the list
`data-testid="chat-slash-commands"`; the empty state carries `data-testid="chat-slash-empty"`.

## Native-element exception

Native option buttons preserve the upstream role and selected state on the actual button. The button
component has no role input in
[button.component.ts](file:///home/demerson/development/saaskit/angular/.claude/worktrees/native-fix/src/lib/components/button/button.component.ts#L151),
and the inner button template does not forward a role in
[button.component.html](file:///home/demerson/development/saaskit/angular/.claude/worktrees/native-fix/src/lib/components/button/button.component.html#L37).
The option theme slots keep focus outlines, target size, palette colors and forced-colors behavior.

## Translation keys

The English and Portuguese catalogs define `component.agent.slash_commands.label` and `component.agent.slash_commands.empty`.

## Theme

`chatSlashCommandsTheme` in `theme.ts` owns list, active and inactive option, text, empty-state and root classes. The SCSS file contains only the host display rule.
