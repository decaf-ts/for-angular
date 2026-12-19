# DcfAgentChatComponent

## What it is

`DcfAgentChatComponent` composes the agent chat header, conversation, history, composer, attachments,
knowledge base, telemetry, and message actions into one surface. Its selector is
`ngx-decaf-agent-chat`. It is the composition root of the `agent` entry: the child components render
the conversation signals owned by `AgentChatService`, while this component owns the transient UI
state (draft, attachments, drawers, inline edit, selectors) and forwards user actions back to the
service and transport.

## Usage

Import `DcfAgentChatComponent` from `@decaf-ts/for-angular/agent`. Provide an agent transport and optional history or knowledge source through the corresponding tokens.

```html
<ngx-decaf-agent-chat
  [workflowId]="workflowId"
  [models]="models"
  [knowledgeSources]="knowledgeSources"
  (downloadEvent)="saveTranscript($event)"
  (messageActionEvent)="runAction($event)"
/>
```

## API

Signal inputs are `workflow`, `workflowId`, `sessionId`, `headerTitleKey`, `headerTitleFallback`, `knowledgeSources`, `suggestions`, `slashCommands`, `models`, `defaultModelId`, `visibility`, `showHistory`, and `showKnowledgeBase`. `defaultModelId` selects the matching catalogue entry initially. Model entries can include `reasoning.efforts` and `reasoning.defaultEffort`; model and effort selections are sent with the next run. `downloadEvent` emits transcript markdown and `historySelectedEvent` emits the selected history entry. `className`, `uid`, `locale`, `refreshing`, and `enableDarkMode` implement `IDecafComponent`.

`theme.ts` defines all visual slots and message-role variants. Component SCSS only sizes the host. The
spec (43 tests) keeps the upstream behavioral proofs and walks every theme slot, the `elementClass`
join and the dark palette through the DOM.

The footer projects attachment intake into the composer's `chatComposerStart` slot, with model and visibility selectors in `chatComposerEnd`. Suggested actions, slash commands, and staged attachment previews stay above the composer card.

Content marked `agentChatTrailing` is projected inside `ngx-decaf-chat-conversation`, after the thinking indicator, so a host can append its own trailing status row to the transcript (`agent-chat.component.spec.ts`, the `agentChatTrailing` test).

## Consumer API

| Name | Default | Purpose |
| --- | --- | --- |
| `className` | `''` | Caller classes joined to the theme root slot in `elementClass`. |
| `uid` | `''` | Unique component instance id; unlike the DSW shells it defaults to the empty string. |
| `locale` | `''` | Application locale (model input). |
| `refreshing` | `false` | Refreshing state (model input). |
| `enableDarkMode` | `true` | Follows the shared dark palette class through `NgxMediaService`. |
| `workflow` | `null` | Inline workflow document; overrides `workflowId` when set. |
| `workflowId` | `null` | Backend workflow id used when no inline document is provided. |
| `sessionId` | `null` | Explicit conversation session id; generated per service when omitted. |
| `headerTitleKey` | `agent.chat.title` | i18n key of the header title. |
| `headerTitleFallback` | `'Agent chat'` | Fallback header title. |
| `knowledgeSources` | `[]` | Knowledge-base entries offered by the composer selector. |
| `suggestions` | `[]` | Suggested prompts shown on an empty transcript. |
| `slashCommands` | `[]` | Slash commands offered by the composer popover. |
| `models` | `[]` | Models offered by the composer selector, with optional reasoning efforts. |
| `defaultModelId` | `null` | Model selected when it exists in the initial catalogue. |
| `visibility` | `'private'` | Initial conversation visibility. |
| `showHistory` | `true` | Whether the history rail is shown. |
| `showKnowledgeBase` | `true` | Whether the knowledge-base selector is available. |
| `messageActions` | `[]` | Contributed per-message actions in each message's overflow menu. |
| `downloadEvent` | — | Emits the transcript download payload (markdown) from the conversation toolbar. |
| `historySelectedEvent` | — | Emits the selected history entry. |
| `messageActionEvent` | — | Emits a contributed message action the user selected. |

Computed: `elementClass` (theme root plus `className`).

Injected API: the component provides its own `AgentChatService` instance; `AGENT_CHAT_TRANSPORT`
supplies the run transport, `AGENT_CHAT_HISTORY_SOURCE` the history entries and
`AGENT_CHAT_KNOWLEDGE_BASE_SOURCE` the knowledge-base entries.

## Behavior contracts

- Conversation state (messages, running flag, error, structured object, telemetry) lives in
  `AgentChatService`, provided by this component per instance; the child components project those
  signals and never own the conversation.
- A send runs through the injected `AGENT_CHAT_TRANSPORT` with the selected model and reasoning
  effort; `workflow` overrides `workflowId` for that run.
- Attachments are metadata only: the component stages file metadata (plus an optional original file
  for previews) and forwards them with the next run; it never uploads or persists file content.
- The error banner renders while `AgentChatService.error` is set; the empty state renders while the
  transcript is empty.
- Inline edit, telemetry, history and knowledge-base drawers are transient local state; the public
  inputs above only set their initial values.
- `enableDarkMode` toggles the shared dark palette class through `NgxMediaService`; `false` ignores
  the media signal.

## Gotchas

- The `uid` input defaults to the empty string (`''`), unlike the DSW shells, which generate a
  per-instance default. A host that needs a stable id for repeated elements must pass it.
- Attachments are metadata only; do not expect the transport to receive file bytes.
- Conversation state is not an input: to seed or replace a transcript, drive the injected service
  (the spec replaces its signals), not a component binding.
- The component SCSS only sizes the host. Every visual slot lives in `theme.ts`; do not add
  presentation rules to the stylesheet.

## Testing

```bash
npm run test:fast -- --include='**/agent-chat.component.spec.ts'
```

The spec renders the component for real with a fake transport and proves the send/receive roundtrip,
the structured-object and telemetry flows, the error roundtrip, the selectors and attachments, the
accessibility contract, the theme root join, every theme slot through a dynamic walk and the dark
palette toggle.
