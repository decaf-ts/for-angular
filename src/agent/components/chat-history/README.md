# DcfChatHistoryComponent

`DcfChatHistoryComponent` renders the conversation history as an inline panel or overlay drawer. It preserves `ngx-decaf-chat-history` and composes `DcfChatHistoryItemComponent` for each row.

## Usage

```html
<ngx-decaf-chat-history
  [entries]="entries()"
  [activeId]="activeId()"
  (selectChat)="openConversation($event)"
  (delete)="deleteConversation($event)"
  (newChat)="startConversation()"
/>
```

Import `DcfChatHistoryComponent` from `@decaf-ts/for-angular/agent`. The host can provide entries directly, an `entries$` observable, a fallback `routes$` observable, or the injected `AGENT_CHAT_HISTORY_SOURCE`.

## Inputs

| Input | Default | Contract |
| --- | --- | --- |
| `entries` | `null` | Direct records; `null` delegates to a stream or source. |
| `entries$` | `null` | Preferred observable stream. |
| `routes$` | `null` | Fallback observable stream. |
| `activeId` | `null` | Active conversation id. |
| `loading` | `false` | External busy state. |
| `variant` | `panel` | `panel` or `drawer` layout. |
| `open` | `true` | Controlled drawer visibility. |
| `pageSize` | `6` | Number of locally visible or source requested entries per page. |
| `skeletonRows` | `4` | Number of loading placeholders. |
| `title` | `null` | Optional heading and navigation name. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | Shared defaults | `IDecafComponent` signals. |

## Outputs

| Output | Payload |
| --- | --- |
| `selectChat` | Selected history entry. |
| `delete` | Deleted entry after local removal. |
| `newChat` | New conversation request. |
| `loadMore` | Request for another page. |
| `openChange` | Requested drawer state. |

## Behavior and accessibility

Observable `entries$` takes precedence over `routes$`; either stream takes precedence over the injected source. Loading, empty, drawer, local pagination, source pagination, source errors, and deletion are covered by the component spec. The drawer does not mutate its `open` input; the host applies `openChange`.

Actions use `ngx-decaf-button`; icons, loading states, and empty results use `ngx-decaf-icon`, `ngx-decaf-spinner`, and `ngx-decaf-empty-state`. Loading is announced through a status spinner and the list's `aria-busy`. Closed drawers are inert and hidden from assistive technology. Every label is translated under `component.agent.history`.

## Theme and tests

`theme.ts` contains the panel/drawer, open/closed, loading, empty, list, and action slots. SCSS contains only host sizing. `chat-history.component.spec.ts` keeps the 26 upstream test titles and adds the signal, theme, computed-style, dark-mode, library-control, accessible-state, and target-size proofs.

## Do not regress

- Preserve source precedence: `entries$`, then `routes$`, then the injected source.
- Keep local page growth and remote page append behavior separate.
- Remove entries immediately and emit deletion once.
- Do not replace library buttons, spinner, or empty state with native or hand-made controls.
