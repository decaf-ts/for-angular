# `DcfChatVisibilitySelectorComponent`

`DcfChatVisibilitySelectorComponent` renders the current conversation visibility and lets a user request a private or shared conversation. The `visibility` input is the parent's current value. The component displays a local optimistic value by default, and `visibilityChange` reports requested changes to the parent.

## Import

```ts
import { DcfChatVisibilitySelectorComponent } from '@decaf-ts/for-angular/agent';

@Component({
  standalone: true,
  imports: [DcfChatVisibilitySelectorComponent],
  template: `<ngx-decaf-chat-visibility-selector
    [visibility]="visibility"
    (visibilityChange)="visibility = $event"
  />`,
})
export class ConversationHeader {
  visibility: AgentChatVisibility = 'private';
}
```

## Inputs and outputs

| Member | Type | Default | Purpose |
| --- | --- | --- | --- |
| `visibility` | `AgentChatVisibility` | `'private'` | Parent-confirmed conversation visibility. |
| `disabled` | `boolean` | `false` | Disables the trigger and selection actions. |
| `optimistic` | `boolean` | `true` | Updates the displayed value before parent confirmation. |
| `ariaLabel` | `string` | `''` | Optional accessible name override for the trigger. |
| `className` | `string` | `''` | Appended to the root theme classes. |
| `uid` | `string` | generated | Per-instance component identifier. |
| `locale` | `string` model | `''` | Shared locale state. |
| `refreshing` | `boolean` model | `false` | Shared refreshing state. |
| `enableDarkMode` | `boolean` | `true` | Follows the media service dark palette when enabled. |
| `visibilityChange` | `AgentChatVisibility` output | — | Emits a requested value when it differs from the displayed value. |

The selector exposes `toggle()`, `close()`, `select(value)`, and `rollback()` for host integrations. `rollback()` restores the current `visibility` input after a failed optimistic update. A parent that handles requests asynchronously should update `visibility` after success and call `rollback()` after failure.

## Display and accessibility

The trigger is a borderless pill that shows the translated “Conversation visibility” label and current value. It opens an upward panel. It exposes
`aria-haspopup="listbox"` and `aria-expanded`; when open, a labelled listbox presents native button
options with `role="option"` and `aria-selected`, plus their explanatory hints.

## Native-element exception

The native trigger and options preserve upstream listbox semantics. The button component API has no
`aria-haspopup` or `role` forwarding input in
[button.component.ts](file:///home/demerson/development/saaskit/angular/.claude/worktrees/native-fix/src/lib/components/button/button.component.ts#L151),
and its inner button template forwards expanded/pressed state but not popup or option roles in
[button.component.html](file:///home/demerson/development/saaskit/angular/.claude/worktrees/native-fix/src/lib/components/button/button.component.html#L37).
Theme slots retain palette-based focus outlines, target sizing and forced-colors behavior.

## Translation keys

Translations are provided in English and Portuguese under `component.agent.visibility_selector`:

- `label`
- `private` and `shared`
- `private_hint` and `shared_hint`

## Theme

`chatVisibilitySelectorTheme` in `theme.ts` owns the root, trigger, labels, panel, option states and hint classes. Override the rendered surface with `className`; the selector joins it with the root class contract. The component adds the shared dark-palette class when `enableDarkMode` is true.

## Testing

The component spec covers its upstream interaction contract, signal inputs and outputs, every theme slot, selected state styling, dark mode, native listbox attributes and accessible names.
