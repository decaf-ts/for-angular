# DcfChatTelemetryComponent

`ngx-decaf-chat-telemetry` presents per-run duration, status, node counts and available generation
metadata. It is a disclosure for telemetry supplied by the caller and performs no I/O.

## Consumer API

Import `DcfChatTelemetryComponent` from `@decaf-ts/for-angular/agent`.

| Member | Kind | Purpose |
| --- | --- | --- |
| `roundtrips` | input signal | Telemetry rows to display. |
| `open` | input signal | Initial and externally synchronized expanded state. |
| `title` | input signal | Optional visible and accessible heading override. |
| `toggleEvent` | output | Emits the expanded state after each trigger activation. |
| `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` | component contract signals | Shared Decaf component values. |

## Rendering and accessibility

- The trigger is `ngx-decaf-button`; its name, `aria-expanded`, and `aria-controls` are forwarded
  to the rendered button. Icons and the empty state use root library components.
- Each row keeps its run id, duration, node counts, status, replay marker, errors, token metadata,
  trace data and runtime context when present.
- Durations use milliseconds below one second and one decimal second otherwise; timestamp pairs
  are used when `durationMs` is absent.
- All labels use `component.agent.chat_telemetry` translations in English and Portuguese.
- `NgxMediaService` controls the dark palette; Tailwind classes live in `theme.ts`.

## Do not regress

- Preserve `durationMs` precedence and ignore invalid or incomplete timestamp pairs.
- Keep optional metadata absent when the row provides no corresponding values.
- Keep the empty result in `ngx-decaf-empty-state` and keep row errors as alerts.
- Do not remove the caller's title override or collapse/expand output.

## Verification

`chat-telemetry.component.spec.ts` preserves all 13 upstream tests and adds the eight generic
component checks. `src/agent/components/chat-telemetry/chat-telemetry.stories.ts` ports collapsed, expanded, single-run and
empty states, with Controls, status coverage and dark mode.
