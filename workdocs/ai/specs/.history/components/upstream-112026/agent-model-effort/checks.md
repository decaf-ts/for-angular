# Agent chat model and effort selection checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build -- --output-dir /tmp/agent-model-effort-sb`
Run selector: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/chat-model-selector/**/*.spec.ts'`
Run chat: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/agent-chat/**/*.spec.ts'`
Run service: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/agent/services/AgentChatService.spec.ts' --include='**/agent/services/GraphRunAgentChatTransport.spec.ts'`

**Approved**: 2026-11-17 - user: "e resolve do lado do agents mesmo, pra nao alterar ainda mais o dropdown na lib"

## Intent

The chat composer shows a model selector, but today the choice is decoration: `DcfAgentChatComponent.selectedModel` is set and never read, `AgentChatService.send(message, attachments, knowledgeSourceIds)` and `AgentChatSendRequest` carry no model, and `GraphRunAgentChatTransport` posts run inputs without one. There is no reasoning effort anywhere in the entry. The owner's reference is the selector of the `dsh` harness (`/home/demerson/development/saaskit/harness/dsh/src/web-components/ModelSelect.tsx`): a trigger with the current model name and a chevron, opening a two-level menu: a root with a "Model" row and an "Effort" row (each showing its current value), the Model row drilling into a search field plus the models grouped by provider with a check on the selected one, the Effort row drilling into the effort levels of the current model; Escape goes back one level, then closes. This round makes that selector real end to end inside `src/agent` only: the model catalogue gains per-model reasoning efforts, the selector offers model and effort, `agent-chat` keeps the selection and sends it, and the service and transport carry it to the run inputs. The library `ngx-decaf-dropdown` is NOT changed and NOT used: it closes on every menu item click and returns focus to the trigger, so a drill-in menu cannot be built on it without editing it, which the owner ruled out; the selector keeps its own panel (decision flagged for review). Out of scope: any `src/lib` change except nothing, persisting the selection, the visibility selector, a "Web Search" control.

## Design (decided)

- Types in `src/agent/types.ts`, additive: `AgentChatModelEffort { id; name }`, `AgentChatModelReasoning { efforts: AgentChatModelEffort[]; defaultEffort?: string }`, `AgentChatModel.reasoning?: AgentChatModelReasoning`, `AgentChatModelSelection { provider?: string; model: string; reasoningEffort?: string }`, `AgentChatSendRequest.modelSelection?: AgentChatModelSelection`. `AgentChatModel.provider` is both the group key and the group header text.
- `AgentChatService.send(message, attachments, knowledgeSourceIds, modelSelection?)`: the new fourth parameter is optional and copied into the transport request only when present.
- `GraphRunAgentChatTransport` run inputs gain `model`, `provider` and `reasoningEffort`, each present only when defined (names flagged: the backend contract is not known to this repository).
- `DcfAgentChatComponent`: new input `defaultModelId` (seeds `selectedModel` from `models()` when set and found), new signal `selectedEffort`; `onModelChange` sets the model and resets the effort to that model's `reasoning.defaultEffort`; new `onEffortChange`; `send` builds `{ provider, model: id, reasoningEffort }` from them and passes it to the service; nothing is passed when no model is selected.
- `DcfChatModelSelectorComponent`: new input `effort: string | null`, new output `effortChange: string | undefined`; `modelChange` unchanged. Panel state `root | model | effort`; panel opens upward; the trigger shows only the model name (bolt icon, chevron) and keeps the placeholder when none is selected.
- Root pane: row "Model" with the current model name, row "Effort" with the current effort name, or the localized "Provider default" when the current model has `reasoning` but no `defaultEffort` and none is chosen; the Effort row is hidden when the current model has no `reasoning`.
- Model pane: search field (library input) on top, then groups by provider in order of first appearance in `models()`, models without a provider under a localized "Other" group last, group header non-interactive (`role="group"` with `aria-label`), model order kept, a check mark and `aria-current="true"` on the selected model. Search filters name, id and description across groups and hides empty groups; empty state when nothing matches. No automatic-selection entry exists.
- Effort pane: the efforts of the current model in order, "Provider default" first when the model has no `defaultEffort`, a check and `aria-current="true"` on the effective effort.
- Keyboard: ArrowDown/ArrowUp move focus among the visible rows (search field included, wrap); Escape in a pane returns to the root pane, Escape at the root closes and returns focus to the trigger; Tab and an outside click close; Home/End and Space inside the search field keep editing text. Choosing a model or an effort emits and closes with focus returned to the trigger.
- Roles: trigger `aria-haspopup="menu"`, `aria-expanded`; panel `role="menu"` with an accessible name; rows `role="menuitem"`.
- i18n keys added under `model_selector` in `en.json` and `pt.json`: `model`, `effort`, `provider_default`, `other`, `no_matching`; `trigger` stays the placeholder.

## Checks

**C1** - The types exist and are exported from the entry: `AgentChatModel.reasoning`, `AgentChatModelReasoning`, `AgentChatModelEffort`, `AgentChatModelSelection`, `AgentChatSendRequest.modelSelection`
Proof: `grep -q "AgentChatModelSelection" src/agent/types.ts && grep -q "reasoning?:" src/agent/types.ts && grep -q "modelSelection?:" src/agent/types.ts && grep -q "types" src/agent/index.ts`

**C2** - The trigger shows only the model name with a chevron (no provider text), shows the localized placeholder without a selection, opens upward, and does not open while disabled
Proof: run selector | ✓ DcfChatModelSelectorComponent > trigger > shows the model name and the placeholder without a selection
Proof: run selector | ✓ DcfChatModelSelectorComponent > trigger > opens upward and ignores clicks while disabled

**C3** - Opening shows the root pane with a Model row carrying the current model name and an Effort row carrying the current effort, the Effort row only when the current model has `reasoning`; a model without a default effort and no choice shows "Provider default"
Proof: run selector | ✓ DcfChatModelSelectorComponent > root pane > shows the model row and the effort row only for models with reasoning
Proof: run selector | ✓ DcfChatModelSelectorComponent > root pane > shows the provider default label when no effort is set

**C4** - The Model row opens the model pane with the search field focused, the models grouped by provider in order of first appearance, an "Other" group last for models without provider, group headers non-interactive, and a check with `aria-current` on the selected model
Proof: run selector | ✓ DcfChatModelSelectorComponent > model pane > groups by provider with an Other group last and marks the selected model
Proof: run selector | ✓ DcfChatModelSelectorComponent > model pane > focuses the search field on open

**C5** - The search filters name, id and description across groups, hides groups with no match, restores everything when cleared, and shows the empty state when nothing matches
Proof: run selector | ✓ DcfChatModelSelectorComponent > model pane > filters across groups and hides empty groups
Proof: run selector | ✓ DcfChatModelSelectorComponent > model pane > shows the empty state when nothing matches

**C6** - The Effort row opens the effort pane listing the current model's efforts in order, with "Provider default" first when the model has no default effort, and a check with `aria-current` on the effective effort
Proof: run selector | ✓ DcfChatModelSelectorComponent > effort pane > lists the efforts of the current model and marks the effective one

**C7** - Choosing a model emits `modelChange` with it and closes the panel; choosing an effort emits `effortChange` with its id (undefined for "Provider default") and closes; focus returns to the trigger in both
Proof: run selector | ✓ DcfChatModelSelectorComponent > choosing > emits the model and closes with focus on the trigger
Proof: run selector | ✓ DcfChatModelSelectorComponent > choosing > emits the effort and closes with focus on the trigger

**C8** - Escape in a pane returns to the root pane, Escape at the root closes and returns focus to the trigger, Tab and an outside click close, ArrowDown and ArrowUp move focus among the visible rows with wrap, and Home, End and Space keep editing text in the search field
Proof: run selector | ✓ DcfChatModelSelectorComponent > keyboard > goes back one level with Escape and closes at the root
Proof: run selector | ✓ DcfChatModelSelectorComponent > keyboard > moves focus with the arrow keys and leaves Home End and Space to the search field
Proof: run selector | ✓ DcfChatModelSelectorComponent > keyboard > closes on Tab and on an outside click

**C9** - `agent-chat` keeps the selection: `defaultModelId` seeds the model, choosing a model resets the effort to that model's default, choosing an effort stores it, and the selector receives `model` and `effort`
Proof: run chat | ✓ DcfAgentChatComponent > model selection > seeds the model from defaultModelId
Proof: run chat | ✓ DcfAgentChatComponent > model selection > resets the effort to the model default when the model changes
Proof: run chat | ✓ DcfAgentChatComponent > model selection > stores the chosen effort

**C10** - Sending from the chat passes `{ provider, model, reasoningEffort }` to `AgentChatService.send` as its fourth argument, and nothing when no model is selected
Proof: run chat | ✓ DcfAgentChatComponent > model selection > sends the selected model, provider and effort with the message
Proof: run chat | ✓ DcfAgentChatComponent > model selection > sends no selection when no model is chosen

**C11** - The service copies the selection into the transport request, and the Graph run transport posts `model`, `provider` and `reasoningEffort` as run inputs only when defined; the existing run inputs are unchanged
Proof: run service | ✓ AgentChatService > send > forwards the model selection to the transport request
Proof: run service | ✓ GraphRunAgentChatTransport > send > posts model provider and reasoningEffort only when defined

**C12** - The library dropdown and every other `src/lib` file except the i18n catalogs are untouched
Proof: `test -z "$(git status --porcelain | cut -c4- | grep '^src/lib/' | grep -vE '^src/lib/i18n/data/')"`

**C13** - The selector has no automatic-selection entry and the catalogs carry the new keys in both languages
Proof: `! grep -rniE "auto select|best model" src/agent/components/chat-model-selector src/lib/i18n/data/en.json src/lib/i18n/data/pt.json src/stories/chat-model-selector.stories.ts`
Proof: `for k in provider_default other no_matching effort; do grep -q "\"$k\"" src/lib/i18n/data/en.json && grep -q "\"$k\"" src/lib/i18n/data/pt.json || exit 1; done`

**C14** - Docs and stories: the selector README documents the two-level menu, `effort`, `effortChange` and the reasoning shape; the model-selector story and the agent-chat story show at least 3 providers with reasoning efforts on some models and an initial selection
Proof: `grep -q "effortChange" src/agent/components/chat-model-selector/README.md && grep -q "reasoning" src/agent/components/chat-model-selector/README.md && grep -q "reasoning" src/stories/chat-model-selector.stories.ts && grep -q "reasoning" src/stories/agent-chat.stories.ts`

**C15** - Scope and gates: only `src/agent`, the three stories, the i18n catalogs and this spec change, and the full suite passes
Proof: `test -z "$(git status --porcelain | cut -c4- | grep -vE '^(src/agent/|src/stories/(agent-chat|chat-model-selector|chat-composer)\.stories\.ts$|src/lib/i18n/data/|src/assets/core\.css$|workdocs/|graphify-out/|PROMPT-baseline)')"`
Proof: `NO_COLOR=1 npx ng test app --watch=false`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| selector panes (3) | root C3 · model C4 · effort C6 | - |
| selector keys (6) | ArrowDown C8 · ArrowUp C8 · Escape C8 · Tab C8 · Home C8 · End C8 | - |
| selection outputs (2) | modelChange C7 · effortChange C7 | - |
| run input fields (3) | model C11 · provider C11 · reasoningEffort C11 | - |
| chat selection states (3) | seeded C9 · effort reset C9 · none selected C10 | - |

## Swept

- validation: C5 (search matched as plain text, case-insensitive), C3 (effort row only when the model has reasoning)
- failure modes: C5 (nothing matches), C4 (empty `models()` shows the empty state in the model pane)
- idempotency: n/a - choosing the already selected model or effort emits once and closes; nothing is retried
- authorization: n/a - presentational selection, the backend decides what a model or effort means
- concurrency: n/a - single UI thread; the send passes a snapshot of the selection at call time (C10)
- data lifecycle: n/a - the selection lives in component signals only and is not persisted (out of scope)
- dependency failure: n/a - no external call in these components; transport behavior is C11
- state transitions: C3, C4, C6, C7, C8 (root, model, effort panes, open, closed)
- observability: n/a - no logging or metrics are emitted by these components

## Handoff

**Dispatched:** none yet
