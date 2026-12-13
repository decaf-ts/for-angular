# DcfAgentChatComponent

`DcfAgentChatComponent` composes the agent chat header, conversation, history, composer, attachments, knowledge base, telemetry, and message actions into one surface. Its selector remains `ngx-decaf-agent-chat`.

## Usage

Import `DcfAgentChatComponent` from `@decaf-ts/for-angular/agent`. Provide an agent transport and optional history or knowledge source through the corresponding tokens.

## API

Signal inputs are `workflow`, `workflowId`, `sessionId`, `headerTitleKey`, `headerTitleFallback`, `knowledgeSources`, `suggestions`, `slashCommands`, `models`, `defaultModelId`, `visibility`, `showHistory`, and `showKnowledgeBase`. `defaultModelId` selects the matching catalogue entry initially. Model entries can include `reasoning.efforts` and `reasoning.defaultEffort`; model and effort selections are sent with the next run. `download` emits transcript markdown and `historySelected` emits the selected history entry. `className`, `uid`, `locale`, `refreshing`, and `enableDarkMode` implement `IDecafComponent`.

`theme.ts` defines all visual slots and message-role variants. Component SCSS only sizes the host. The spec retains all 28 upstream behavioral tests and adds the eight required contract proofs.

The footer projects attachment intake into the composer's `chatComposerStart` slot, with model and visibility selectors in `chatComposerEnd`. Suggested actions, slash commands, and staged attachment previews stay above the composer card.

Content marked `agentChatTrailing` is projected inside `ngx-decaf-chat-conversation`, after the thinking indicator, so a host can append its own trailing status row to the transcript (`agent-chat.component.spec.ts`, the `agentChatTrailing` test).
