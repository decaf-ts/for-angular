# DcfChatAgentStepComponent

`ngx-decaf-chat-agent-step` renders one workflow-agent step, including its name,
optional identifier, status, error and expandable input/output payloads.
The host owns execution and all payload data.

## Consumer API

Import `DcfChatAgentStepComponent` from `@decaf-ts/for-angular/agent`.

| Member | Kind | Purpose |
| --- | --- | --- |
| `name` | input signal | Display name included in the region's accessible name. |
| `agentId` | input signal | Optional stable agent identifier. |
| `status` | input signal | `running`, `success`, `failed`, `suspended` or `waiting`. Unknown values fall back to waiting. |
| `stepInput`, `stepOutput` | input signals | Optional JSON-serializable payloads shown in native disclosure panels. |
| `error` | input signal | Optional failure text rendered as an alert. |
| `className` | input signal | Classes appended to the root theme classes. |
| `uid`, `locale`, `refreshing`, `enableDarkMode` | component contract signals | Shared Decaf integration values. |
| `elementClass` | computed signal | Current root and status classes combined with caller classes. |

## Rendering contract

- The section preserves `data-network="true"` and exposes the resolved status in
  `data-status`.
- Status labels and default accessible title use
  `component.agent.chat_agent_step.*` keys in both language catalogs.
- Running and waiting states use `ngx-decaf-spinner`; settled states use
  `ngx-decaf-icon`.
- Error content is a `role="alert"`. Input/output panes render only when their
  values are not `undefined`; `null` is intentionally rendered as JSON `null`.
- Payloads use pretty JSON, with `String(value)` as the cyclic-data fallback.
- `NgxMediaService` synchronizes the dark palette unless explicitly disabled.
- Tailwind classes live in `theme.ts`; SCSS has no active styling.

## Do not regress

- Preserve status-specific labels, icons and busy behavior.
- Keep the root's accessible name tied to the step name.
- Do not render an absent payload pane, and do render a provided `null` payload.
- Keep errors visible to assistive technology through the alert role.
- Keep details summaries keyboard-operable with visible focus and a 24px target.
- Do not serialize caller data into HTML; payloads are text in a `pre` element.

## Verification

`chat-agent-step.component.spec.ts` covers upstream status and payload behavior,
inputs, theme slots, accessible naming and the dark palette. Run the agent family
include command in `workdocs/ai/specs/components/upstream-112026/agent-tools/checks.md`.
