# Agent shell and services checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/agent/components/{agent-chat,chat-conversation,chat-header,chat-history,chat-history-item,chat-notification}/*.spec.ts'`
Plan: `workdocs/ai/specs/components/upstream-112026/agent-shell/plan.md`

53 checks in 4 slices · 0 one-way doors · 0 open

## Checks

### S1 - structure and contract

**C1** - Every rebuilt class and theme is exported and no old class name remains (AC 1)
Proof: `for n in DcfAgentChatComponent DcfChatConversationComponent DcfChatHeaderComponent DcfChatHistoryComponent DcfChatHistoryItemComponent DcfChatNotificationComponent; do grep -rqE "export class $n\b" src/agent/components || { echo "missing $n"; exit 1; }; done; for f in agent-chat chat-conversation chat-header chat-history chat-history-item chat-notification; do grep -q "components/$f/theme" src/agent/index.ts || { echo "theme not exported $f"; exit 1; }; done; ! grep -rnE "\b(AgentChatComponent|ChatConversationComponent|ChatHeaderComponent|ChatHistoryComponent|ChatHistoryItemComponent|ChatNotificationComponent)\b" src --include=*.ts --include=*.html --include=*.md | grep -v "Dcf\w*"`

**C2** - Each folder holds only the contract files plus its pre-existing helpers (AC 2)
Proof: `for f in agent-chat chat-conversation chat-header chat-history chat-history-item chat-notification; do D=src/agent/components/$f; for e in component.ts component.html component.scss component.spec.ts; do test -f $D/$f.$e || { echo "missing $f.$e"; exit 1; }; done; test -f $D/theme.ts && test -f $D/README.md || { echo "missing theme or README $f"; exit 1; }; grep -q templateUrl $D/$f.component.ts && grep -q styleUrl $D/$f.component.ts && grep -q CommonModule $D/$f.component.ts && ! grep -qE '^\s*host:' $D/$f.component.ts && ! grep -qE '@(Input|Output)\(' $D/$f.component.ts || { echo "contract $f"; exit 1; }; done`

**C3** - Class, selector, @Dynamic, OnPush and the signals API are in place for every component (AC 3)
Proof: `F=src/agent/components/agent-chat/agent-chat.component.ts; grep -q "export class DcfAgentChatComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-agent-chat['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract agent-chat"; exit 1; }; F=src/agent/components/chat-conversation/chat-conversation.component.ts; grep -q "export class DcfChatConversationComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-conversation['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-conversation"; exit 1; }; F=src/agent/components/chat-header/chat-header.component.ts; grep -q "export class DcfChatHeaderComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-header['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-header"; exit 1; }; F=src/agent/components/chat-history/chat-history.component.ts; grep -q "export class DcfChatHistoryComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-history['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-history"; exit 1; }; F=src/agent/components/chat-history-item/chat-history-item.component.ts; grep -q "export class DcfChatHistoryItemComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-history-item['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-history-item"; exit 1; }; F=src/agent/components/chat-notification/chat-notification.component.ts; grep -q "export class DcfChatNotificationComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-notification['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-notification"; exit 1; }`

**C4** - `DcfAgentChatComponent` exposes its API as signals (workflow, workflowId, sessionId, headerTitleKey, headerTitleFallback, knowledgeSources, suggestions, slashCommands, models, visibility, showHistory, showKnowledgeBase, download, historySelected) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfAgentChatComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfAgentChatComponent > joins the theme root classes with the caller className in elementClass

**C5** - `DcfChatConversationComponent` exposes its API as signals (messages, running, autoscroll, downloadFilename, downloadTitle, downloadText, downloadEnabled, emptyMessage, showEmptyMessage, scrollThreshold, download) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatConversationComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatConversationComponent > joins the theme root classes with the caller className in elementClass

**C6** - `DcfChatHeaderComponent` exposes its API as signals (titleKey, titleFallback, namespaces, showHistory, showKnowledgeBase, historyOpen, knowledgeOpen, telemetryOpen, selectedKnowledgeCount, historyToggle, knowledgeBaseOpen, telemetryToggle) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatHeaderComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatHeaderComponent > joins the theme root classes with the caller className in elementClass

**C7** - `DcfChatHistoryComponent` exposes its API as signals (entries, activeId, loading, variant, open, pageSize, skeletonRows, title, selectChat, delete, newChat, loadMore, openChange) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatHistoryComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatHistoryComponent > joins the theme root classes with the caller className in elementClass

**C8** - `DcfChatHistoryItemComponent` exposes its API as signals (active, confirmDelete, deleting, open, delete, confirmChange) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatHistoryItemComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatHistoryItemComponent > joins the theme root classes with the caller className in elementClass

**C9** - `DcfChatNotificationComponent` exposes its API as signals (notifications, autoDismissMs, dismissible, dismissed, action) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatNotificationComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatNotificationComponent > joins the theme root classes with the caller className in elementClass

**C10** - The family imports the root lib through the package and never by relative path (AC 4)
Proof: `! grep -rnE "from '(\.\./)+(lib|shared|services|engine|pipes|directives)" src/agent/components/agent-chat src/agent/components/chat-conversation src/agent/components/chat-header src/agent/components/chat-history src/agent/components/chat-history-item src/agent/components/chat-notification && grep -rq "from '@decaf-ts/for-angular'" src/agent/components/agent-chat src/agent/components/chat-conversation src/agent/components/chat-header src/agent/components/chat-history src/agent/components/chat-history-item src/agent/components/chat-notification`

### S2 - theme and styling

**C11** - Every component has `I<Name>Theme` and `<name>Theme` declared as const satisfies and the class holds logic only (AC 5)
Proof: `T=src/agent/components/agent-chat/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme agent-chat"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/agent-chat/agent-chat.component.html || { echo "inline classes agent-chat"; exit 1; }; T=src/agent/components/chat-conversation/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-conversation"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-conversation/chat-conversation.component.html || { echo "inline classes chat-conversation"; exit 1; }; T=src/agent/components/chat-header/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-header"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-header/chat-header.component.html || { echo "inline classes chat-header"; exit 1; }; T=src/agent/components/chat-history/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-history"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-history/chat-history.component.html || { echo "inline classes chat-history"; exit 1; }; T=src/agent/components/chat-history-item/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-history-item"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-history-item/chat-history-item.component.html || { echo "inline classes chat-history-item"; exit 1; }; T=src/agent/components/chat-notification/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-notification"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-notification/chat-notification.component.html || { echo "inline classes chat-notification"; exit 1; }`

**C12** - `DcfAgentChatComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfAgentChatComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfAgentChatComponent > keeps one state class over its base slot in computed style with core.css loaded

**C13** - `DcfChatConversationComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatConversationComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatConversationComponent > keeps one state class over its base slot in computed style with core.css loaded

**C14** - `DcfChatHeaderComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatHeaderComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatHeaderComponent > keeps one state class over its base slot in computed style with core.css loaded

**C15** - `DcfChatHistoryComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatHistoryComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatHistoryComponent > keeps one state class over its base slot in computed style with core.css loaded

**C16** - `DcfChatHistoryItemComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatHistoryItemComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatHistoryItemComponent > keeps one state class over its base slot in computed style with core.css loaded

**C17** - `DcfChatNotificationComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatNotificationComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatNotificationComponent > keeps one state class over its base slot in computed style with core.css loaded

**C18** - `DcfAgentChatComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfAgentChatComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C19** - `DcfChatConversationComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatConversationComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C20** - `DcfChatHeaderComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatHeaderComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C21** - `DcfChatHistoryComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatHistoryComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C22** - `DcfChatHistoryItemComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatHistoryItemComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C23** - `DcfChatNotificationComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatNotificationComponent > receives the dark palette class and ignores it when enableDarkMode is false

### S3 - library components and accessibility

**C24** - No native control, hand-made spinner or empty state remains in the family templates (AC 9)
Proof: `! grep -rnE "<(button|select|input|textarea)\b" --include=*.html src/agent/components/agent-chat src/agent/components/chat-conversation src/agent/components/chat-header src/agent/components/chat-history src/agent/components/chat-history-item src/agent/components/chat-notification`

**C25** - `DcfAgentChatComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfAgentChatComponent > renders library components for every control and state

**C26** - `DcfChatConversationComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatConversationComponent > renders library components for every control and state

**C27** - `DcfChatHeaderComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatHeaderComponent > renders library components for every control and state

**C28** - `DcfChatHistoryComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatHistoryComponent > renders library components for every control and state

**C29** - `DcfChatHistoryItemComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatHistoryItemComponent > renders library components for every control and state

**C30** - `DcfChatNotificationComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatNotificationComponent > renders library components for every control and state

**C31** - The `en` and `pt` catalogs carry the same `component.agent.<name>` key set for every component (AC 10)
Proof: `node -e "const k=l=>Object.keys(require('./src/lib/i18n/data/'+l+'.json').component?.agent||{}).sort().join(); const e=k('en'); if(!e||e!==k('pt')) process.exit(1); for (const n of ['agent_chat', 'conversation', 'header', 'history', 'history_item', 'notification']) { const o=require('./src/lib/i18n/data/en.json').component.agent; if(!Object.keys(o).some(x=>x===n||x.startsWith(n))) { console.error('no keys for '+n); process.exit(1);} }"`

**C32** - `DcfAgentChatComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfAgentChatComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfAgentChatComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C33** - `DcfChatConversationComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatConversationComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatConversationComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C34** - `DcfChatHeaderComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatHeaderComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatHeaderComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C35** - `DcfChatHistoryComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatHistoryComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatHistoryComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C36** - `DcfChatHistoryItemComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatHistoryItemComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatHistoryItemComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C37** - `DcfChatNotificationComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatNotificationComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatNotificationComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

### S4 - behaviour preserved, stories and docs

**C53** - The seven service-level specs run as Vitest with no jest API, no test skipped and no test dropped, and no agent exclusion remains (AC 15)
Proof: `for s in services/AgentChatFakeTransport:12 services/AgentChatService:23 services/agentEnvelopeFold:49 services/GraphRunAgentChatTransport:9 models/agent-chat-models:12 utils/agentMediaUrl:1 i18n/agent-translate-fallback.pipe:5; do f=src/agent/${s%%:*}.spec.ts; n=${s##*:}; test -f $f && ! grep -n 'jest\.' $f && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $f && test "$(grep -cE '^\s*it(\.each)?\(' $f)" -ge $n || { echo "spec $f"; exit 1; }; done; ! grep -q 'src/agent' angular.json tsconfig.spec.json`

**C38** - Every upstream test of `DcfAgentChatComponent` runs as Vitest with its title kept (28 tests, AC 12)
Proof: run unit | ✓ DcfAgentChatComponent > renders the empty transcript state before any message
Proof: run unit | ✓ DcfAgentChatComponent > renders the projected chat-greeting in the empty conversation slot until a message exists
Proof: run unit | ✓ DcfAgentChatComponent > renders the configured header title fallback
Proof: run unit | ✓ DcfAgentChatComponent > renders messages with role classes, actions, and attachment chips
Proof: run unit | ✓ DcfAgentChatComponent > renders user attachments as attachment chips in the transcript
Proof: run unit | ✓ DcfAgentChatComponent > replaces the empty state once messages exist and shows the typing indicator while running
Proof: run unit | ✓ DcfAgentChatComponent > renders the error banner when the service carries an error
Proof: run unit | ✓ DcfAgentChatComponent > renders the backend-unavailable banner when the backend is marked unavailable without an error
Proof: run unit | ✓ DcfAgentChatComponent > gates the send button on a non-empty draft and the running state
Proof: run unit | ✓ DcfAgentChatComponent > sends on Enter, keeps the draft on Shift+Enter
Proof: run unit | ✓ DcfAgentChatComponent > adds and removes attachments through the composed attachment input
Proof: run unit | ✓ DcfAgentChatComponent > passes attachments and selected knowledge sources through the send request
Proof: run unit | ✓ DcfAgentChatComponent > toggles the telemetry panel with the header action
Proof: run unit | ✓ DcfAgentChatComponent > wires the structured object panel to the composed structured-object view
Proof: run unit | ✓ DcfAgentChatComponent > renders namespace chips from the workflow document auth metadata
Proof: run unit | ✓ DcfAgentChatComponent > renders no namespace chips when the workflow document carries no auth metadata
Proof: run unit | ✓ DcfAgentChatComponent > scrolls the transcript to the bottom when messages change
Proof: run unit | ✓ DcfAgentChatComponent > cancels the running roundtrip through the composed stop button
Proof: run unit | ✓ DcfAgentChatComponent > renders suggested prompts before the first exchange and sends one on click
Proof: run unit | ✓ DcfAgentChatComponent > opens the slash-command popover and inserts the chosen command
Proof: run unit | ✓ DcfAgentChatComponent > selects a model through the composed model selector
Proof: run unit | ✓ DcfAgentChatComponent > changes conversation visibility through the composed selector
Proof: run unit | ✓ DcfAgentChatComponent > loads the history rail and resets the transcript when an entry is selected
Proof: run unit | ✓ DcfAgentChatComponent > hides the history rail when showHistory is false
Proof: run unit | ✓ DcfAgentChatComponent > edits a user message inline and re-sends the replacement text
Proof: run unit | ✓ DcfAgentChatComponent > records votes and deletes messages through the composed action bar
Proof: run unit | ✓ DcfAgentChatComponent > composes the extracted chat header and wires its title, namespaces, and open state
Proof: run unit | ✓ DcfAgentChatComponent > drives history, knowledge, telemetry, and the knowledge badge from the extracted header actions

**C39** - Every upstream test of `DcfChatConversationComponent` runs as Vitest with its title kept (11 tests, AC 12)
Proof: run unit | ✓ DcfChatConversationComponent > renders an aria-live log and reflects the running state in aria-busy
Proof: run unit | ✓ DcfChatConversationComponent > renders the default empty message when there are no messages
Proof: run unit | ✓ DcfChatConversationComponent > honours the emptyMessage override
Proof: run unit | ✓ DcfChatConversationComponent > suppresses the default empty text with showEmptyMessage=false
Proof: run unit | ✓ DcfChatConversationComponent > projects a custom empty slot and hides the empty state once messages exist
Proof: run unit | ✓ DcfChatConversationComponent > autoscrolls the transcript when messages arrive
Proof: run unit | ✓ DcfChatConversationComponent > shows the scroll-to-bottom button when scrolled up and scrolls down on click
Proof: run unit | ✓ DcfChatConversationComponent > emits a markdown transcript with the configured filename and title
Proof: run unit | ✓ DcfChatConversationComponent > prefers downloadText over the generated transcript
Proof: run unit | ✓ DcfChatConversationComponent > creates and revokes an object URL when the browser supports it
Proof: run unit | ✓ DcfChatConversationComponent > hides the download toolbar when downloadEnabled is false

**C40** - Every upstream test of `DcfChatHeaderComponent` runs as Vitest with its title kept (16 tests, AC 12)
Proof: run unit | ✓ DcfChatHeaderComponent > renders the h2 title from the fallback when the key is missing
Proof: run unit | ✓ DcfChatHeaderComponent > resolves a custom title key through AgentTranslateFallbackPipe
Proof: run unit | ✓ DcfChatHeaderComponent > renders a custom fallback when the key is missing
Proof: run unit | ✓ DcfChatHeaderComponent > renders no namespace chips when the namespace list is empty
Proof: run unit | ✓ DcfChatHeaderComponent > renders one chip per namespace with the namespaces label
Proof: run unit | ✓ DcfChatHeaderComponent > resolves the namespaces label through AgentTranslateFallbackPipe
Proof: run unit | ✓ DcfChatHeaderComponent > always renders the telemetry action
Proof: run unit | ✓ DcfChatHeaderComponent > gates the history action on showHistory
Proof: run unit | ✓ DcfChatHeaderComponent > gates the knowledge action on showKnowledgeBase
Proof: run unit | ✓ DcfChatHeaderComponent > reflects the history open state through aria-expanded and aria-pressed
Proof: run unit | ✓ DcfChatHeaderComponent > reflects the telemetry open state through aria-expanded and aria-pressed
Proof: run unit | ✓ DcfChatHeaderComponent > reflects the knowledge open state through aria-expanded
Proof: run unit | ✓ DcfChatHeaderComponent > renders the knowledge badge only when a selection exists
Proof: run unit | ✓ DcfChatHeaderComponent > emits historyToggle when the history action is clicked
Proof: run unit | ✓ DcfChatHeaderComponent > emits knowledgeBaseOpen when the knowledge action is clicked
Proof: run unit | ✓ DcfChatHeaderComponent > emits telemetryToggle when the telemetry action is clicked

**C41** - Every upstream test of `DcfChatHistoryComponent` runs as Vitest with its title kept (26 tests, AC 12)
Proof: run unit | ✓ DcfChatHistoryComponent > rendering > renders the title, accessible label, and new-chat action fallbacks
Proof: run unit | ✓ DcfChatHistoryComponent > rendering > renders a custom title on the heading and navigation label
Proof: run unit | ✓ DcfChatHistoryComponent > rendering > renders the list as a ul whose direct children are li in populated, loading, and empty states
Proof: run unit | ✓ DcfChatHistoryComponent > rendering > renders one item per visible entry and marks the active conversation
Proof: run unit | ✓ DcfChatHistoryComponent > rendering > renders the panel variant without drawer chrome
Proof: run unit | ✓ DcfChatHistoryComponent > rendering > hides a closed drawer with aria-hidden and inert
Proof: run unit | ✓ DcfChatHistoryComponent > rendering > renders an open drawer with backdrop and close action
Proof: run unit | ✓ DcfChatHistoryComponent > loading, empty, and pagination > renders skeleton rows while loading and marks the list busy
Proof: run unit | ✓ DcfChatHistoryComponent > loading, empty, and pagination > honours the skeletonRows input
Proof: run unit | ✓ DcfChatHistoryComponent > loading, empty, and pagination > renders the empty state with a new-chat action
Proof: run unit | ✓ DcfChatHistoryComponent > loading, empty, and pagination > pages entries locally with pageSize and emits loadMore per page
Proof: run unit | ✓ DcfChatHistoryComponent > outputs and interactions > emits selectChat without closing the panel
Proof: run unit | ✓ DcfChatHistoryComponent > outputs and interactions > emits newChat from the header without closing the panel
Proof: run unit | ✓ DcfChatHistoryComponent > outputs and interactions > closes the drawer after selecting a conversation
Proof: run unit | ✓ DcfChatHistoryComponent > outputs and interactions > closes the drawer on new chat, close button, and backdrop
Proof: run unit | ✓ DcfChatHistoryComponent > outputs and interactions > does not emit openChange when a closed drawer is asked to close
Proof: run unit | ✓ DcfChatHistoryComponent > outputs and interactions > removes a deleted entry and emits delete
Proof: run unit | ✓ DcfChatHistoryComponent > observable streams > loads and clears loading from entries$
Proof: run unit | ✓ DcfChatHistoryComponent > observable streams > falls back to routes$ when entries$ is absent
Proof: run unit | ✓ DcfChatHistoryComponent > observable streams > prefers entries$ over routes$ when both are provided
Proof: run unit | ✓ DcfChatHistoryComponent > observable streams > clears loading when the stream errors
Proof: run unit | ✓ DcfChatHistoryComponent > injected source > loads the first page from the injected source
Proof: run unit | ✓ DcfChatHistoryComponent > injected source > requests and appends the next source page via load more
Proof: run unit | ✓ DcfChatHistoryComponent > injected source > deletes through the injected source
Proof: run unit | ✓ DcfChatHistoryComponent > injected source > uses the default in-memory source when one is not provided
Proof: run unit | ✓ DcfChatHistoryComponent > injected source > clears loading when the source page fails

**C42** - Every upstream test of `DcfChatHistoryItemComponent` runs as Vitest with its title kept (18 tests, AC 12)
Proof: run unit | ✓ DcfChatHistoryItemComponent > rendering > renders the title, preview, time, count, and visibility
Proof: run unit | ✓ DcfChatHistoryItemComponent > rendering > falls back to the preview when the title is blank
Proof: run unit | ✓ DcfChatHistoryItemComponent > rendering > falls back to the untitled label when title and preview are blank
Proof: run unit | ✓ DcfChatHistoryItemComponent > rendering > hides the preview when it duplicates the title
Proof: run unit | ✓ DcfChatHistoryItemComponent > rendering > pluralizes the message count
Proof: run unit | ✓ DcfChatHistoryItemComponent > rendering > marks shared visibility and lists the shared names in the title
Proof: run unit | ✓ DcfChatHistoryItemComponent > rendering > renders public visibility
Proof: run unit | ✓ DcfChatHistoryItemComponent > rendering > applies the active class and aria-current when active
Proof: run unit | ✓ DcfChatHistoryItemComponent > rendering > omits active chrome when inactive
Proof: run unit | ✓ DcfChatHistoryItemComponent > outputs > emits open with the entry when the row is clicked
Proof: run unit | ✓ DcfChatHistoryItemComponent > outputs > requires inline confirmation before emitting delete
Proof: run unit | ✓ DcfChatHistoryItemComponent > outputs > confirms the delete from the inline dialog
Proof: run unit | ✓ DcfChatHistoryItemComponent > outputs > confirms the delete on a second delete click
Proof: run unit | ✓ DcfChatHistoryItemComponent > outputs > cancels the pending delete
Proof: run unit | ✓ DcfChatHistoryItemComponent > outputs > cancels instead of opening when the row is clicked while confirming
Proof: run unit | ✓ DcfChatHistoryItemComponent > outputs > deletes immediately when confirmDelete is false
Proof: run unit | ✓ DcfChatHistoryItemComponent > deleting state > disables the delete button and swaps in the loader
Proof: run unit | ✓ DcfChatHistoryItemComponent > deleting state > ignores delete and confirm calls while deleting

**C43** - Every upstream test of `DcfChatNotificationComponent` runs as Vitest with its title kept (9 tests, AC 12)
Proof: run unit | ✓ DcfChatNotificationComponent > renders a polite live region with stacked notifications
Proof: run unit | ✓ DcfChatNotificationComponent > renders severity, title, message, and action affordances
Proof: run unit | ✓ DcfChatNotificationComponent > emits the action id when the action button is clicked
Proof: run unit | ✓ DcfChatNotificationComponent > dismisses on close and emits the id
Proof: run unit | ✓ DcfChatNotificationComponent > auto-dismisses after the per-notification delay
Proof: run unit | ✓ DcfChatNotificationComponent > falls back to the component auto-dismiss delay
Proof: run unit | ✓ DcfChatNotificationComponent > does not auto-dismiss when the delay is zero
Proof: run unit | ✓ DcfChatNotificationComponent > hides the close affordance when not dismissible
Proof: run unit | ✓ DcfChatNotificationComponent > clears pending timers when a notification leaves the input

**C44** - No jest API remains in the family specs, no test is skipped, the test count did not drop and the exclusion entries of the family are gone (AC 12)
Proof: `S=src/agent/components/agent-chat/agent-chat.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 28 || { echo "spec agent-chat"; exit 1; }; ! grep -q "components/agent-chat/" angular.json tsconfig.spec.json; S=src/agent/components/chat-conversation/chat-conversation.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 11 || { echo "spec chat-conversation"; exit 1; }; ! grep -q "components/chat-conversation/" angular.json tsconfig.spec.json; S=src/agent/components/chat-header/chat-header.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 16 || { echo "spec chat-header"; exit 1; }; ! grep -q "components/chat-header/" angular.json tsconfig.spec.json; S=src/agent/components/chat-history/chat-history.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 26 || { echo "spec chat-history"; exit 1; }; ! grep -q "components/chat-history/" angular.json tsconfig.spec.json; S=src/agent/components/chat-history-item/chat-history-item.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 18 || { echo "spec chat-history-item"; exit 1; }; ! grep -q "components/chat-history-item/" angular.json tsconfig.spec.json; S=src/agent/components/chat-notification/chat-notification.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 9 || { echo "spec chat-notification"; exit 1; }; ! grep -q "components/chat-notification/" angular.json tsconfig.spec.json; ! grep -q 'src/agent/\*\*/\*.spec.ts' angular.json tsconfig.spec.json`

**C45** - `src/stories/agent-chat.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (conversationThroughTime, structuredObject, knowledgeBase, errorRoundtrip, backendUnavailable, replayConversation, composedSurface, slowRoundtrip) (AC 13)
Proof: `F=src/stories/agent-chat.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in conversationThroughTime structuredObject knowledgeBase errorRoundtrip backendUnavailable replayConversation composedSurface slowRoundtrip; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C46** - `src/stories/chat-conversation.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (conversation, empty, running) (AC 13)
Proof: `F=src/stories/chat-conversation.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in conversation empty running; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C47** - `src/stories/chat-header.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (defaultState, namespaces, telemetryOpen, noActions) (AC 13)
Proof: `F=src/stories/chat-header.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in defaultState namespaces telemetryOpen noActions; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C48** - `src/stories/chat-history.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (conversationList, activeConversation, paginated, drawerOpen, loading, empty) (AC 13)
Proof: `F=src/stories/chat-history.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in conversationList activeConversation paginated drawerOpen loading empty; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C49** - `src/stories/chat-history-item.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (conversation, activeConversation, sharedConversation, publicConversation, previewOnly, deleteWithoutConfirmation, deleting) (AC 13)
Proof: `F=src/stories/chat-history-item.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in conversation activeConversation sharedConversation publicConversation previewOnly deleteWithoutConfirmation deleting; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C50** - `src/stories/chat-notification.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (stacked, singleInfo, success, autoDismiss, nonDismissible) (AC 13)
Proof: `F=src/stories/chat-notification.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in stacked singleInfo success autoDismiss nonDismissible; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C51** - Each component has a README of 40 to 120 lines and the entry README lists the family with the new class names (AC 14)
Proof: `for f in agent-chat chat-conversation chat-header chat-history chat-history-item chat-notification; do n=$(wc -l < src/agent/components/$f/README.md); test $n -ge 40 && test $n -le 120 || { echo "README size $f"; exit 1; }; done; for n in DcfAgentChatComponent DcfChatConversationComponent DcfChatHeaderComponent DcfChatHistoryComponent DcfChatHistoryItemComponent DcfChatNotificationComponent; do grep -q "$n" src/agent/README.md || { echo "entry README misses $n"; exit 1; }; done`

**C52** - The build gates pass and `dist/lib` exposes `./agent` (AC 15)
Proof: `npx tsc -p tsconfig.spec.json --noEmit && npm run lint && npm run build:lib && node -e "const p=require('./dist/lib/package.json'); if(!p.exports['./agent']) process.exit(1)"`
Proof: `NO_COLOR=1 npx ng test app --watch=false`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| components (6) | agent-chat C4 · chat-conversation C5 · chat-header C6 · chat-history C7 · chat-history-item C8 · chat-notification C9 | - |
| generic obligations per component (8) | signals C4 · root class C4 · slots C12 · computed style C12 · dark palette C18 · library components C25 · accessible names C32 · focus and target size C32 | - |
| service-level specs (7) | AgentChatFakeTransport C53 · AgentChatService C53 · agentEnvelopeFold C53 · GraphRunAgentChatTransport C53 · agent-chat-models C53 · agentMediaUrl C53 · agent-translate-fallback.pipe C53 | - |
| components with upstream tests (6) | agent-chat C38 · chat-conversation C39 · chat-header C40 · chat-history C41 · chat-history-item C42 · chat-notification C43 | - |
| components with upstream stories (6) | agent-chat C45 · chat-conversation C46 · chat-header C47 · chat-history C48 · chat-history-item C49 · chat-notification C50 | - |
| acceptance criteria (15) | AC1 C1 · AC2 C2 · AC3 C3 · AC4 C10 · AC5 C11 · AC6 C12 · AC7 C12 · AC8 C18 · AC9 C24 · AC10 C31 · AC11 C32 · AC12 C44 · AC13 C45 · AC14 C51 · AC15 C52 | - |

## Swept

- validation: n/a - presentation components, inputs are rendered as text
- failure modes: n/a - no I/O in the family
- idempotency: n/a - stateless rendering
- authorization: n/a - client components
- concurrency: n/a - synchronous rendering
- data lifecycle: n/a - no stored data
- dependency failure: n/a - no remote dependency
- state transitions: C10 (theme state slots)
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** none
- **Dispatched:** none yet
- **Boundary:** none yet
- **Abandoned:** none
- **Walked:** n/a - no capture binds
