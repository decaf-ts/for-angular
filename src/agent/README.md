# `@decaf-ts/for-angular/agent`

Agent conversation UI for a graph workflow run. The entry point ships the
standalone `ngx-decaf-agent-chat` component, its injectable transport contract
and the default SSE-backed transport, the Decaf composer/message models, the
event-envelope fold with its `UIMessageChunk` producer, and the translation
fallback pipe. The conversation itself runs on the `@ai-sdk/angular` `Chat`
state machine (optional peer): `Chat` owns transcript and streaming state from
the transport seam onward, and `AgentChatService` projects it into the
component read model.

The component composes the graph I/O viewer from
[`/diagrams`](../diagrams) and the artifact editor from
[`/code-editor`](../code-editor), through their public entry-point specifiers.
Structured message rendering composes from [`/gen-ui`](../gen-ui):
`DcfChatMessageComponent` expands `dsh-ui` fences inside text parts through
`ngx-decaf-genui-fence` (driven by `hasGenui`) and renders a `render_ui` tool
result carrying a repaired spec under `meta` or `meta.presentationMeta` through
`ngx-decaf-genui-block` (driven by `presentationSpec`). The `sessionId` input
scopes every inline GenUI context for action provenance and interaction state.

## Install

```bash
npm install @decaf-ts/for-angular @decaf-ts/as-graph@^0.6.0 ng-diagram@^1.4.0 @ai-sdk/angular@^3.0.166
```

`@decaf-ts/as-graph`, `ng-diagram` and `@ai-sdk/angular` are **optional peer
dependencies** of `@decaf-ts/for-angular`. `/agent` reuses the `/diagrams`
transcript viewer, so it needs the same optional peers as that entry point,
plus `@ai-sdk/angular@^3.0.166`, which backs the `Chat` state machine driving
the conversation. It also uses the required
root peers: `@angular/*`, `@ionic/angular`, `@ngx-translate/core`, `rxjs`,
`@decaf-ts/core`, `@decaf-ts/db-decorators`, `@decaf-ts/decorator-validation`
and `@decaf-ts/ui-decorators`.

### Compatibility

| Package | Tested range |
| --- | --- |
| `@angular/*` | `21.2.17` – `21.2.25` |
| `@decaf-ts/as-graph` | `^0.6.0` (optional peer) |
| `ng-diagram` | `^1.4.0` (optional peer) |
| `@ai-sdk/angular` | `^3.0.166` (optional peer) |
| `@decaf-ts/for-angular` | `0.11.x` |

`@decaf-ts/as-graph` is MIT-licensed; `ng-diagram` is Apache-2.0. See the
package `NOTICE` and the [`/diagrams` install note](../diagrams/README.md)
for the shared optional-peer guidance.

## Usage

```ts
import { Component } from '@angular/core';
import {
  AGENT_CHAT_TRANSPORT,
  DcfAgentChatComponent,
  AgentChatTransport,
} from '@decaf-ts/for-angular/agent';

@Component({
  standalone: true,
  imports: [DcfAgentChatComponent],
  template: `
    <ngx-decaf-agent-chat
      [workflowId]="workflowId"
      [knowledgeSources]="knowledgeSources"
    />
  `,
})
export class WorkflowChatComponent {
  readonly workflowId = 'my-workflow';
  readonly knowledgeSources = [];
}

// Optional: replace the default graph transport with a scripted or
// application-specific implementation.
export const transportProvider = {
  provide: AGENT_CHAT_TRANSPORT,
  useFactory: (): AgentChatTransport => new MyTransport(),
};
```

A transport that implements the legacy envelope-callback `AgentChatTransport`
contract is bridged onto the SDK `ChatTransport` seam automatically
(`AgentChatLegacyChatTransportAdapter`); a transport implementing the SDK seam
directly (`AgentChatSdkTransport`) is used as-is.

### API

| Member | Type | Purpose |
| --- | --- | --- |
| `workflow` | `GraphWorkflowDocument \| null` (input) | Inline workflow document; overrides `workflowId`. |
| `workflowId` | `string \| null` (input) | Backend workflow id used when no inline document is set. |
| `sessionId` | `string \| null` (input) | Conversation session id; generated per service when omitted. |
| `headerTitleKey` | `string` (input) | i18n key for the header title. |
| `headerTitleFallback` | `string` (input) | Fallback header title. |
| `knowledgeSources` | `AgentChatKnowledgeSource[]` (input) | Knowledge-base options in the composer. |

Selector: `<ngx-decaf-agent-chat>`.

### Exported surface

- `DcfAgentChatComponent`
- `AgentChatTransport`, `AgentChatTransportHandlers`, `AgentChatRunDescriptor`,
  `AgentChatSendRequest`, `AgentChatModelSelection`, `AgentChatModelReasoning`,
  `AgentChatModelEffort`, and the supporting view/attachment types
- `AgentChatSdkTransport`, `AgentChatUIMessage` (with its metadata/data
  types), `AgentChatSideChannelHandlers`, `AgentChatSideChannelSource`
- `AgentChatLegacyChatTransportAdapter`, `AgentChatEnvelopeChunkProducer`
- `AGENT_CHAT_TRANSPORT`, `AGENT_CHAT_SESSION_PREFIX`
- `AgentChatService`, `GraphRunAgentChatTransport`, `agentChatFoldEnvelope`
- `AgentChatComposerModel`, `AgentChatMessageModel`
- `AgentTranslateFallbackPipe`
- `DcfChatMessageComponent`, `DcfChatMessageActionsComponent`
- `DcfChatMessageEditorComponent`, `DcfChatThinkingMessageComponent`, `DcfChatReasoningComponent`, `DcfChatGreetingComponent`
- `DcfChatSuggestedActionsComponent`, `DcfChatStructuredObjectComponent`
- `DcfChatProgressComponent`, `DcfChatCodeBlockComponent`
- `DcfChatIconComponent` and `chatIconTheme`
- `DcfChatArtifactComponent` and `chatArtifactTheme`
- `DcfChatArtifactEditorComponent` and `chatArtifactEditorTheme`
- `DcfChatArtifactConsoleComponent` and `chatArtifactConsoleTheme`
- `DcfChatArtifactDiffComponent` and `chatArtifactDiffTheme`
- `DcfChatArtifactDocumentComponent` and `chatArtifactDocumentTheme`
- `DcfChatArtifactSkeletonComponent` and `chatArtifactSkeletonTheme`
- `DcfChatArtifactToolbarComponent` and `chatArtifactToolbarTheme`
- `DcfChatArtifactVersionFooterComponent` and `chatArtifactVersionFooterTheme`

## Controlled-view contract

The component owns only presentation state. Conversation state lives in
`AgentChatService` on top of the `@ai-sdk/angular` `Chat` state machine, and
every run is delegated to the injected `AGENT_CHAT_TRANSPORT`. `send`/`replay`
schedule the roundtrip and return; failures surface on the service's `error`
signal. File attachments are metadata only — their contents are
never read. Override `AGENT_CHAT_TRANSPORT` to plug in a scripted or
application-specific transport.

## Agent tool presentation components

The `@decaf-ts/for-angular/agent` entry point also exports these standalone
tool and run-state renderers:

- `DcfChatToolComponent`
- `DcfChatToolOrdersComponent`
- `DcfChatToolTrackerComponent`
- `DcfChatToolWeatherComponent`
- `DcfChatApprovalComponent`
- `DcfChatAgentStepComponent`
- `DcfChatNestedAgentComponent`
- `DcfChatWorkflowStatusComponent`
- `DcfChatTelemetryComponent`

## Chat input components

The entry point exports these standalone chat input and selector components:

- `DcfChatAttachmentPartComponent`
- `DcfChatVisibilitySelectorComponent`
- `DcfChatSlashCommandsComponent`
- `DcfChatSuggestionDialogComponent`
- `DcfChatAttachmentPreviewComponent`
- `DcfChatModelSelectorComponent`
- `DcfChatAttachmentInputComponent`
- `DcfChatComposerComponent`
- `DcfChatKnowledgeBaseSelectorComponent`

Each component README documents its inputs, outputs and accessibility
contracts. Their unit specs run with the `agent` component family include.

## Agent message presentation components

- `DcfChatMessageComponent`
- `DcfChatMessageActionsComponent`
- `DcfChatMessageEditorComponent`
- `DcfChatThinkingMessageComponent`
- `DcfChatReasoningComponent`
- `DcfChatGreetingComponent`
- `DcfChatCodeBlockComponent`
- `DcfChatStructuredObjectComponent`
- `DcfChatSuggestedActionsComponent`
- `DcfChatProgressComponent`

Each message component has its own README, translated labels, and Storybook stories. The editor and
reasoning specs are enabled individually with the completed message family checks.

## License

`@decaf-ts/as-graph` and `ng-diagram` are external optional peers and are not
vendored.

## Reference and skill rows, DSW shells

- `ngx-decaf-chat-reference-text` renders user text with `@path`, `@folder/` and `/skill` chips
  (`parseReferenceTokens`, `hasReferenceTokens`); `ngx-decaf-chat-message` uses it for user text only.
- `ngx-decaf-chat-skill-row` renders a `skill` tool call as a disclosure row (`resolveSkillRowView`).
- `DcfChatComposerComponent` accepts an `@path` picker from the host: `atFileEnabled`, outputs `atQueryEvent`,
  `atNavigateEvent`, `atPickEvent`, `atDismissEvent`, and the methods `acceptAtFileReference`, `setDraft`,
  `removeAtFileToken`, `insertAtCursor`, `clearAtQuery`.
- `ngx-decaf-dsw-sidebar`, `-session-header`, `-settings-drawer` and `-composer-shell` are layout shells
  for the DSW harness; their stylesheets read `--dsw-alias-*` tokens supplied by the host application.
