# DcfChatReasoningComponent

`ngx-decaf-chat-reasoning` provides a disclosure for reasoning text, streamed status and optional
metadata. It supports inline and standalone layouts plus a named projection slot.

## Consumer API

Import `DcfChatReasoningComponent` from `@decaf-ts/for-angular/agent`.

| Member | Kind | Purpose |
| --- | --- | --- |
| `title`, `content`, `meta` | input signals | Optional heading, reasoning text and metadata. |
| `open` | input signal | Initial and externally synchronized disclosure state. |
| `streaming`, `inline` | input signals | Streaming announcement and inline layout state. |
| `toggleEvent` | output | Emits the new expanded state once per activation. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | component contract signals | Shared Decaf component values. |

Projected content may use `[chatReasoningContent]` and appears inside the expanded region.

## Rendering and accessibility

- The disclosure trigger is `ngx-decaf-button`, with translated accessible name, expanded state
  and a unique controls id. Decorative glyphs use `ngx-decaf-icon`.
- The expanded content is a labelled region. Streaming text and default title use catalog keys.
- Tailwind slots live in `theme.ts`; `NgxMediaService` applies the active palette.

## Do not regress

- Keep the caller-controlled `open` state synchronized with the effective disclosure state.
- Preserve the projection selector and render projected content only while expanded.
- Preserve the `inline` layout and streaming metadata states.

- `open` remains externally controlled while click interactions update the rendered state.
- Keep this component presentation-only; callers decide which reasoning content to disclose.

## Verification

`chat-reasoning.component.spec.ts` retains all six upstream behavior tests and adds the eight
generic component checks. `src/agent/components/chat-reasoning/chat-reasoning.stories.ts` ports collapsed, expanded,
streaming and inline stories, plus the canonical state gallery and dark mode.
