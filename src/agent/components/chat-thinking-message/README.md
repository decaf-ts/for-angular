# DcfChatThinkingMessageComponent

`DcfChatThinkingMessageComponent` announces that the agent is working and shows an optional avatar with a configurable set of skeleton lines.

## Usage

```html
<ngx-decaf-chat-thinking-message [lines]="3" label="Searching the knowledge base…" />
```

## Inputs

| Input | Default | Purpose |
| --- | --- | --- |
| `label` | `null` | Replaces the translated status and visible label. |
| `lines` | `2` | Number of skeleton lines; values below one still render one. |
| `animated` | `true` | Enables the pulse animation, subject to reduced-motion preferences. |
| `showAvatar` | `true` | Shows the decorative avatar. |
| `avatarIcon` | `bot` | Icon used by the avatar. |
| `className` | `''` | Extra classes on the themed root. |
| `uid`, `locale`, `refreshing`, `enableDarkMode` | generated / empty / false / true | Shared Decaf component state. |

The root has `role="status"` and a polite live announcement. Skeleton lines and avatar are decorative. The component has no interactive controls. Styling lives in `theme.ts`; its SCSS is limited to host layout and reduced-motion-aware animation.

Translation key: `component.agent.thinking.label`.

## Behaviour notes

- `lines` is floored to an integer and clamped to at least one line.
- The first line is full width; each next line narrows by twenty percentage points, down to thirty-five percent.
- The default avatar is hidden from assistive technology so its icon is not announced twice.
- The status label uses the translated key unless the caller supplies `label`.
- The host follows `NgxMediaService` when `enableDarkMode` is true.
- Set `animated` to false to keep a static placeholder; reduced-motion users also receive a static presentation.

This component has no event outputs because it represents passive work state. The parent chat owns when it appears and disappears.
