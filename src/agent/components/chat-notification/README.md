# DcfChatNotificationComponent

`DcfChatNotificationComponent` renders a stack of agent notifications. It preserves the upstream selector `ngx-decaf-chat-notification` and exports through `@decaf-ts/for-angular/agent`.

## Usage

```html
<ngx-decaf-chat-notification
  [notifications]="notifications()"
  [autoDismissMs]="6000"
  (dismissedEvent)="removeNotification($event)"
  (actionEvent)="handleNotificationAction($event)"
/>
```

The host owns the notification records. The component filters dismissed ids for its lifetime and emits each id so the host can update its own collection.

## Inputs

| Input | Default | Contract |
| --- | --- | --- |
| `notifications` | `[]` | Notifications to display, tracked by id. |
| `autoDismissMs` | `6000` | Default delay; zero disables automatic dismissal. |
| `dismissible` | `true` | Shows or hides each manual dismiss action. |
| `className` | `''` | Caller classes appended to the root theme slot. |
| `uid` | Generated | Per-instance identity. |
| `locale` | `''` | Shared locale model. |
| `refreshing` | `false` | Shared refresh model. |
| `enableDarkMode` | `true` | Follows the media service palette. |

## Outputs

| Output | Payload |
| --- | --- |
| `dismissedEvent` | Notification id dismissed manually or by its timer. |
| `actionEvent` | Notification id whose action label was activated. |

## Behavior

Severity defaults to `info` and maps to the corresponding icon and theme slot. A per-notification delay overrides the component default. Dismissal clears its timer and emits at most once. Timers are also removed when a notification leaves the input or when the component is destroyed.

## Accessibility and theme

The stack is a polite live region. Action and close controls use `ngx-decaf-button`; severity glyphs use `ngx-decaf-icon`. The close button has a translated accessible name. The English and Portuguese catalogs provide `component.agent.notification.label` and `component.agent.notification.dismiss`.

The Tailwind classes are centralized in `theme.ts`; only host layout remains in SCSS. Severity classes are mutually exclusive, and focus indicators use a two pixel outline with an offset. Motion is reduced by the shared Tailwind reduced-motion variant.

## Do not regress

- Preserve per-notification delay precedence over `autoDismissMs`.
- Clear timers for removed, dismissed, and destroyed notifications.
- Do not emit `dismissedEvent` more than once for an id.
- Keep the library controls and translated close name; do not reintroduce native buttons.

## Tests

`chat-notification.component.spec.ts` retains the nine upstream cases and adds signal, theme, palette, library-control, accessible-name and target-size proofs.
