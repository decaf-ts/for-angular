# DcfChatHistoryItemComponent

`DcfChatHistoryItemComponent` renders one selectable conversation row in the agent history. It keeps the upstream selector `ngx-decaf-chat-history-item` and is exported through the `/agent` entry point.

## Usage

```html
<ngx-decaf-chat-history-item
  [entry]="conversation"
  [active]="conversation.id === activeId"
  (openEvent)="openConversation($event)"
  (deleteEvent)="deleteConversation($event)"
/>
```

Import `DcfChatHistoryItemComponent` from `@decaf-ts/for-angular/agent` and include it in a standalone component's `imports`.

## Inputs

| Input | Default | Contract |
| --- | --- | --- |
| `entry` | Required | Conversation metadata and display strings. |
| `active` | `false` | Exposes the selected row state. |
| `confirmDelete` | `true` | Requires inline confirmation before deletion. |
| `deleting` | `false` | Disables actions and displays the library spinner. |
| `className` | `''` | Additional classes appended to the root theme slot. |
| `uid` | Generated | Stable per-instance identifier. |
| `locale` | `''` | Shared component locale model. |
| `refreshing` | `false` | Shared refresh model. |
| `enableDarkMode` | `true` | Follows `NgxMediaService` palette changes. |

## Outputs

| Output | Payload |
| --- | --- |
| `openEvent` | The selected `AgentChatHistoryEntry`. |
| `deleteEvent` | The entry after immediate deletion or confirmation. |
| `confirmChangeEvent` | `true` when the inline dialog opens and `false` when it closes. |

The title uses the trimmed title, then preview. Duplicate previews are hidden. Updated timestamps use the Angular short date format. Message counts are singularized through i18n, and visibility labels cover private, shared, and public entries.

## Accessible interactions

The row and its actions use `ngx-decaf-button`; the icon, loading indicator, and labels use the root library icon, spinner, and translation pipe. The active state is exposed as `aria-current="true"` on the row element (absent when inactive); the row button carries no `aria-pressed`. Delete actions have translated accessible names and are disabled during deletion. The confirmation is an `alertdialog` with explicit confirm and cancel actions.

Every catalog string is under `component.agent.history_item` in both English and Portuguese. The translated defaults are visible in the template, so application catalogs can replace them and inputs can override the row data.

## Theme and verification

`theme.ts` contains every Tailwind class slot. `chat-history-item.component.spec.ts` retains all upstream behavior cases and adds signal, theme, computed-style, palette, library-control, translated-name, and focus-target proofs.

## Do not regress

- Keep delete confirmation state local and report every transition through `confirmChangeEvent`.
- Opening a row while confirming cancels confirmation instead of opening the conversation.
- A deleting row ignores confirm and delete requests.
- Keep the library controls; native control elements and hand-made loading indicators are prohibited.
