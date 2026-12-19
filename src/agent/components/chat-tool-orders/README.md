# DcfChatToolOrdersComponent

`ngx-decaf-chat-tool-orders` renders a tool result as an order list. It is
presentation only: callers own order data and selection behavior.

## Consumer API

Import `DcfChatToolOrdersComponent` from `@decaf-ts/for-angular/agent` and add
it to a standalone component's `imports`.

```html
<ngx-decaf-chat-tool-orders
  [orders]="orders()"
  [title]="'Recent orders'"
  (orderSelectEvent)="openOrder($event)"
/>
```

| Member | Kind | Purpose |
| --- | --- | --- |
| `orders` | input signal | Orders rendered in their supplied order. |
| `title` | input signal | Optional title override; an empty value uses the translated default. |
| `orderSelectEvent` | output | Emits the selected `AgentChatOrder` without mutating it. |
| `className` | input signal | Classes appended to the root theme slot. |
| `uid`, `locale`, `refreshing`, `enableDarkMode` | component contract signals | Shared Decaf component integration values. |
| `elementClass` | computed signal | Root theme classes plus caller classes. |

## Rendering contract

- Safe image URLs use `safeMediaUrl`; rejected URLs render the supplied order
  icon or the `box` icon fallback.
- Images use the order name as alternative text. Decorative icons are hidden
  from assistive technology.
- Order rows use `ngx-decaf-button` in unstyled mode so the local theme remains
  in control while native button keyboard and focus behavior stay available.
- An empty result uses `ngx-decaf-empty-state`.
- The title and empty message use `component.agent.chat_tool_orders.*` catalog
  keys. A caller-supplied title takes precedence.
- `NgxMediaService` controls the dark palette class unless `enableDarkMode` is
  false.
- All component utilities live in `theme.ts`; the stylesheet has no active
  declarations.

## Do not regress

- Keep the `orderSelectEvent` output name and emit the original order object.
- Do not render caller image URLs without the shared media allowlist.
- Keep order names as image alternatives and button accessible names.
- Keep the root title as the accessible name of the section.
- Keep the empty state inside the root component's translated presentation.
- Preserve all supplied order fields including optional status and date.

## Verification

The component contract and upstream behavior are covered by
`chat-tool-orders.component.spec.ts`. Run the agent family include command from
`workdocs/ai/specs/components/upstream-112026/agent-tools/checks.md`.
