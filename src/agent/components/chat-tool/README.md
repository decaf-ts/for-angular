# DcfChatToolComponent

`ngx-decaf-chat-tool` renders a tool call with its lifecycle state and optional payload details.
The component owns disclosure presentation; the caller owns tool execution and the supplied data.

## Consumer API

Import `DcfChatToolComponent` from `@decaf-ts/for-angular/agent`.

| Member | Kind | Purpose |
| --- | --- | --- |
| `name`, `title` | input signals | Tool name and optional heading override. |
| `state` | input signal | `input-streaming`, `input-available`, `output-available`, `output-error` or `output-denied`. |
| `toolInput`, `toolOutput`, `error` | input signals | Optional serialized payloads and visible error text. |
| `open` | input signal | Initial and externally synchronized disclosure state. |
| `toggleEvent` | output | Emits the new expanded state once per activation. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | component contract signals | Shared Decaf component values. |

## Rendering and accessibility

- State, tone, status icon, and labels come from the validated `theme.ts` and translated catalog.
- The details action uses `ngx-decaf-button` and `ngx-decaf-icon`; its accessible name,
  expanded state, and controls reference reach the inner button.
- Payload panes use keyboard-scrollable `pre` elements. Errors remain visible when collapsed.
- `NgxMediaService` synchronizes the host palette unless `enableDarkMode` is false.
- Visual styles use Tailwind classes from `theme.ts`; the component stylesheet has no active rules.

## Do not regress

- Keep every upstream state name and the controlled `open`/`toggleEvent` behavior.
- Keep an error visible even while the details disclosure is closed.
- Omit empty panes and the disclosure action when no details exist.
- Keep all defaults under `component.agent.chat_tool` in both catalogs.

## Verification

`chat-tool.component.spec.ts` preserves the 12 upstream behavior tests and adds the eight generic
component checks for signals, theme slots, computed styles, dark palette, library controls,
translated names, focus, and target size. `src/agent/components/chat-tool/chat-tool.stories.ts` ports all six
upstream stories and includes state and dark mode coverage.
