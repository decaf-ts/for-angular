# DcfChatHistoryComponent

## What it is

`DcfChatHistoryComponent` (`ngx-decaf-chat-history`) renders the conversation history as an inline
panel or an overlay drawer. It composes `DcfChatHistoryItemComponent` for each row and keeps the
whole visual contract in [`theme.ts`](./theme.ts); SCSS only carries host sizing.

## Consumer API

Import `DcfChatHistoryComponent` from `@decaf-ts/for-angular/agent`. The host can provide entries
directly, an `entries$` observable, a fallback `routes$` observable, or the injected
`AGENT_CHAT_HISTORY_SOURCE`.

```html
<ngx-decaf-chat-history
  [entries]="entries()"
  [activeId]="activeId()"
  (selectChatEvent)="openConversation($event)"
  (deleteEvent)="deleteConversation($event)"
  (newChatEvent)="startConversation()"
/>
```

### Inputs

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

### Outputs

| Output | Payload |
| --- | --- |
| `selectChatEvent` | Selected history entry. |
| `deleteEvent` | Deleted entry after local removal. |
| `newChatEvent` | New conversation request. |
| `loadMoreEvent` | Request for another page. |
| `openChange` | Requested drawer state. |

## Behavior contracts

- Source precedence at initialization is `entries$`, then `routes$`, then direct `entries`, then
  the injected `AGENT_CHAT_HISTORY_SOURCE`. Streams emit a full list; the source pages through
  `list({ page, pageSize })`.
- Local paging grows the visible slice with `pageSize`; source paging appends the next page and
  tracks `sourceHasMore` separately. `handleLoadMore` always emits `loadMoreEvent` first.
- Deleting removes the entry immediately, emits `deleteEvent` once, then delegates to the injected
  source when `usesSource()` is true (no `entries` and no stream) and the source exposes `deleteEvent`.
  An observable delete failure is swallowed, leaving loading flags clean.
- The drawer does not mutate its `open` input: selecting a conversation, requesting a new chat, the
  close button and the backdrop all emit `openChange(false)` for the host to apply. A closed drawer
  emits nothing and is `aria-hidden` plus `inert`.
- Loading is announced through a status spinner and the list's `aria-busy`; the empty state uses
  `ngx-decaf-empty-state`. Actions use `ngx-decaf-button`, icons `ngx-decaf-icon`, loading
  `ngx-decaf-spinner`. Every label is translated under `component.agent.history`.
- `theme.ts` owns every utility class: the panel/drawer container (`variant`), open/closed drawer
  state, backdrop, header, list, entries, pagination, loading skeletons and empty state.

## Gotchas

- Unknown `variant` values fall back to the `panel` container classes in `elementClass`.
- The drawer's open/closed classes are applied by the template, not by the theme constant: the
  component picks `theme.drawerOpen` or `theme.drawerClosed` from `open()`.
- The `more`/`loadMoreEvent` rows render only when `canLoadMore()` is true (local page left or the source
  reported more); a full local page with no source hides the button.
- Do not replace library buttons, spinner or empty state with native or hand-made controls, and do
  not add utility classes to the template — classes live in `theme.ts`.
- Setting `entries` to `null` after initialization does not switch the component to the injected
  source: the linked signal recomputes an empty list (the empty state), and `ngOnInit` runs once.
  The source is read at initialization (when `entries` and both streams are null, via page 1) or
  through load-more in source mode, which asks for `page + 1`.

## Testing

```bash
npm run test:fast -- --include='**/chat-history.component.spec.ts'
```

The 34-test spec preserves the upstream titles and adds the signal contract, the accessible names
and states, the dark palette, the library-control and target-size proofs, and a named
`expectSlotRendered` walk that proves every theme slot and both `variant` union keys through the
rendered DOM in the state that renders it.
