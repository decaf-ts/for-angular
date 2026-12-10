# DcfChatNestedAgentComponent

`ngx-decaf-chat-nested-agent` renders a nested agent run with its status,
ancestry, streamed text and tool errors. It only presents a host supplied
snapshot and does not own or mutate the run.

## Consumer API

Import `DcfChatNestedAgentComponent` from `@decaf-ts/for-angular/agent`.

| Member | Kind | Purpose |
| --- | --- | --- |
| `name` | input signal | Display name with a translated fallback. |
| `runId` | input signal | Optional nested run identifier. |
| `depth` | input signal | Indentation depth, clamped to zero through eight. |
| `ancestry` | input signal | Parent names from outermost to innermost. |
| `text` | input signal | Current streamed text. |
| `streaming` | input signal | Shows the streaming caret while text is present. |
| `status` | input signal | Workflow status, with unknown values falling back to waiting. |
| `toolErrors` | input signal | Errors rendered as separate alerts. |
| `className` | input signal | Caller classes appended to the theme root. |
| `uid`, `locale`, `refreshing`, `enableDarkMode` | component contract signals | Shared Decaf values. |

## Rendering contract

- The root remains a named `role="group"` with `data-tool-agent` and
  `data-tool-agent-step` markers. It does not add `aria-level`.
- Depth is represented by Tailwind padding classes, one rem per level, up to
  eight levels. Negative depths resolve to zero.
- The ancestry breadcrumb is joined with `›` and repeated as its title.
- Status names, default title and error-group label use
  `component.agent.chat_nested_agent.*` translations.
- Running and waiting states use `ngx-decaf-spinner`; settled states and
  decorative error marks use `ngx-decaf-icon`.
- Tool messages remain text interpolation. The streaming caret respects reduced
  motion. `NgxMediaService` controls the dark palette unless disabled.

## Do not regress

- Keep the exact status and run data attributes consumed by the transcript.
- Preserve the depth clamp and 16px step size without inline styles.
- Do not render a text block or caret when text is empty.
- Keep tool errors grouped under a translated accessible name and each message
  exposed as an alert.
- Keep caller text and error messages as escaped text, never inserted markup.

## Verification

`chat-nested-agent.component.spec.ts` covers status, ancestry, depth, streaming,
errors, theme slots, accessible naming and dark-palette behavior. Run the agent
family include command in `workdocs/ai/specs/components/upstream-112026/agent-tools/checks.md`.
