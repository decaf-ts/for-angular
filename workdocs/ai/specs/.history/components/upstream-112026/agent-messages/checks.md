# Agent messages family checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/agent/components/{chat-message,chat-message-actions,chat-message-editor,chat-thinking-message,chat-reasoning,chat-greeting,chat-code-block,chat-structured-object,chat-suggested-actions,chat-progress}/*.spec.ts'`
Plan: `workdocs/ai/specs/components/upstream-112026/agent-messages/plan.md`

80 checks in 4 slices · 0 one-way doors · 0 open

## Checks

### S1 - structure and contract

**C1** - Every rebuilt class and theme is exported and no old class name remains (AC 1)
Proof: `for n in DcfChatMessageComponent DcfChatMessageActionsComponent DcfChatMessageEditorComponent DcfChatThinkingMessageComponent DcfChatReasoningComponent DcfChatGreetingComponent DcfChatCodeBlockComponent DcfChatStructuredObjectComponent DcfChatSuggestedActionsComponent DcfChatProgressComponent; do grep -rqE "export class $n\b" src/agent/components || { echo "missing $n"; exit 1; }; done; for f in chat-message chat-message-actions chat-message-editor chat-thinking-message chat-reasoning chat-greeting chat-code-block chat-structured-object chat-suggested-actions chat-progress; do grep -q "components/$f/theme" src/agent/index.ts || { echo "theme not exported $f"; exit 1; }; done; ! grep -rnE "\b(ChatMessageComponent|ChatMessageActionsComponent|ChatMessageEditorComponent|ChatThinkingMessageComponent|ChatReasoningComponent|ChatGreetingComponent|ChatCodeBlockComponent|ChatStructuredObjectComponent|ChatSuggestedActionsComponent|ChatProgressComponent)\b" src --include=*.ts --include=*.html --include=*.md | grep -v "Dcf\w*"`

**C2** - Each folder holds only the contract files plus its pre-existing helpers (AC 2)
Proof: `for f in chat-message chat-message-actions chat-message-editor chat-thinking-message chat-reasoning chat-greeting chat-code-block chat-structured-object chat-suggested-actions chat-progress; do D=src/agent/components/$f; for e in component.ts component.html component.scss component.spec.ts; do test -f $D/$f.$e || { echo "missing $f.$e"; exit 1; }; done; test -f $D/theme.ts && test -f $D/README.md || { echo "missing theme or README $f"; exit 1; }; grep -q templateUrl $D/$f.component.ts && grep -q styleUrl $D/$f.component.ts && grep -q CommonModule $D/$f.component.ts && ! grep -qE '^\s*host:' $D/$f.component.ts && ! grep -qE '@(Input|Output)\(' $D/$f.component.ts || { echo "contract $f"; exit 1; }; done`

**C3** - Class, selector, @Dynamic, OnPush and the signals API are in place for every component (AC 3)
Proof: `F=src/agent/components/chat-message/chat-message.component.ts; grep -q "export class DcfChatMessageComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-message['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-message"; exit 1; }; F=src/agent/components/chat-message-actions/chat-message-actions.component.ts; grep -q "export class DcfChatMessageActionsComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-message-actions['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-message-actions"; exit 1; }; F=src/agent/components/chat-message-editor/chat-message-editor.component.ts; grep -q "export class DcfChatMessageEditorComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-message-editor['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-message-editor"; exit 1; }; F=src/agent/components/chat-thinking-message/chat-thinking-message.component.ts; grep -q "export class DcfChatThinkingMessageComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-thinking-message['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-thinking-message"; exit 1; }; F=src/agent/components/chat-reasoning/chat-reasoning.component.ts; grep -q "export class DcfChatReasoningComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-reasoning['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-reasoning"; exit 1; }; F=src/agent/components/chat-greeting/chat-greeting.component.ts; grep -q "export class DcfChatGreetingComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-greeting['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-greeting"; exit 1; }; F=src/agent/components/chat-code-block/chat-code-block.component.ts; grep -q "export class DcfChatCodeBlockComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-code-block['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-code-block"; exit 1; }; F=src/agent/components/chat-structured-object/chat-structured-object.component.ts; grep -q "export class DcfChatStructuredObjectComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-structured-object['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-structured-object"; exit 1; }; F=src/agent/components/chat-suggested-actions/chat-suggested-actions.component.ts; grep -q "export class DcfChatSuggestedActionsComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-suggested-actions['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-suggested-actions"; exit 1; }; F=src/agent/components/chat-progress/chat-progress.component.ts; grep -q "export class DcfChatProgressComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-progress['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-progress"; exit 1; }`

**C4** - `DcfChatMessageComponent` exposes its API as signals (role, content, createdAt, attachments, parts, actions, streaming, pending, avatar, avatarIcon, roleLabel) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatMessageComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatMessageComponent > joins the theme root classes with the caller className in elementClass

**C5** - `DcfChatMessageActionsComponent` exposes its API as signals (messageId, role, copyText, running, vote, canCopy, canVote, canEdit, canDelete, persistent, copy, voteChange, edit, deleteMessage) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatMessageActionsComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatMessageActionsComponent > joins the theme root classes with the caller className in elementClass

**C6** - `DcfChatMessageEditorComponent` exposes its API as signals (message, messageId, initialText, running, autoFocus, save, cancel) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatMessageEditorComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatMessageEditorComponent > joins the theme root classes with the caller className in elementClass

**C7** - `DcfChatThinkingMessageComponent` exposes its API as signals (label, lines, animated, showAvatar, avatarIcon) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatThinkingMessageComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatThinkingMessageComponent > joins the theme root classes with the caller className in elementClass

**C8** - `DcfChatReasoningComponent` exposes its API as signals (title, content, open, streaming, inline, meta, toggle) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatReasoningComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatReasoningComponent > joins the theme root classes with the caller className in elementClass

**C9** - `DcfChatGreetingComponent` exposes its API as signals (variant, title, message, icon, iconSize, linkHref, linkLabel, animated, linkClick) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatGreetingComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatGreetingComponent > joins the theme root classes with the caller className in elementClass

**C10** - `DcfChatCodeBlockComponent` exposes its API as signals (code, language, filename, title, copyable, highlight, showHeader, copy) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatCodeBlockComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatCodeBlockComponent > joins the theme root classes with the caller className in elementClass

**C11** - `DcfChatStructuredObjectComponent` exposes its API as signals (value, partial, streaming, runId, history, rawMode, title, showHistory, emptyVariant, committed, historySelected) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatStructuredObjectComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatStructuredObjectComponent > joins the theme root classes with the caller className in elementClass

**C12** - `DcfChatSuggestedActionsComponent` exposes its API as signals (suggestions, empty, title, disabled, select) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatSuggestedActionsComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatSuggestedActionsComponent > joins the theme root classes with the caller className in elementClass

**C13** - `DcfChatProgressComponent` exposes its API as signals (events) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatProgressComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatProgressComponent > joins the theme root classes with the caller className in elementClass

**C14** - The family imports the root lib through the package and never by relative path (AC 4)
Proof: `! grep -rnE "from '(\.\./)+(lib|shared|services|engine|pipes|directives)" src/agent/components/chat-message src/agent/components/chat-message-actions src/agent/components/chat-message-editor src/agent/components/chat-thinking-message src/agent/components/chat-reasoning src/agent/components/chat-greeting src/agent/components/chat-code-block src/agent/components/chat-structured-object src/agent/components/chat-suggested-actions src/agent/components/chat-progress && grep -rq "from '@decaf-ts/for-angular'" src/agent/components/chat-message src/agent/components/chat-message-actions src/agent/components/chat-message-editor src/agent/components/chat-thinking-message src/agent/components/chat-reasoning src/agent/components/chat-greeting src/agent/components/chat-code-block src/agent/components/chat-structured-object src/agent/components/chat-suggested-actions src/agent/components/chat-progress`

### S2 - theme and styling

**C15** - Every component has `I<Name>Theme` and `<name>Theme` declared as const satisfies and the class holds logic only (AC 5)
Proof: `T=src/agent/components/chat-message/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-message"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-message/chat-message.component.html || { echo "inline classes chat-message"; exit 1; }; T=src/agent/components/chat-message-actions/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-message-actions"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-message-actions/chat-message-actions.component.html || { echo "inline classes chat-message-actions"; exit 1; }; T=src/agent/components/chat-message-editor/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-message-editor"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-message-editor/chat-message-editor.component.html || { echo "inline classes chat-message-editor"; exit 1; }; T=src/agent/components/chat-thinking-message/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-thinking-message"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-thinking-message/chat-thinking-message.component.html || { echo "inline classes chat-thinking-message"; exit 1; }; T=src/agent/components/chat-reasoning/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-reasoning"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-reasoning/chat-reasoning.component.html || { echo "inline classes chat-reasoning"; exit 1; }; T=src/agent/components/chat-greeting/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-greeting"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-greeting/chat-greeting.component.html || { echo "inline classes chat-greeting"; exit 1; }; T=src/agent/components/chat-code-block/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-code-block"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-code-block/chat-code-block.component.html || { echo "inline classes chat-code-block"; exit 1; }; T=src/agent/components/chat-structured-object/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-structured-object"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-structured-object/chat-structured-object.component.html || { echo "inline classes chat-structured-object"; exit 1; }; T=src/agent/components/chat-suggested-actions/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-suggested-actions"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-suggested-actions/chat-suggested-actions.component.html || { echo "inline classes chat-suggested-actions"; exit 1; }; T=src/agent/components/chat-progress/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-progress"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-progress/chat-progress.component.html || { echo "inline classes chat-progress"; exit 1; }`

**C16** - `DcfChatMessageComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatMessageComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatMessageComponent > keeps one state class over its base slot in computed style with core.css loaded

**C17** - `DcfChatMessageActionsComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatMessageActionsComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatMessageActionsComponent > keeps one state class over its base slot in computed style with core.css loaded

**C18** - `DcfChatMessageEditorComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatMessageEditorComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatMessageEditorComponent > keeps one state class over its base slot in computed style with core.css loaded

**C19** - `DcfChatThinkingMessageComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatThinkingMessageComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatThinkingMessageComponent > keeps one state class over its base slot in computed style with core.css loaded

**C20** - `DcfChatReasoningComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatReasoningComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatReasoningComponent > keeps one state class over its base slot in computed style with core.css loaded

**C21** - `DcfChatGreetingComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatGreetingComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatGreetingComponent > keeps one state class over its base slot in computed style with core.css loaded

**C22** - `DcfChatCodeBlockComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatCodeBlockComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatCodeBlockComponent > keeps one state class over its base slot in computed style with core.css loaded

**C23** - `DcfChatStructuredObjectComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatStructuredObjectComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatStructuredObjectComponent > keeps one state class over its base slot in computed style with core.css loaded

**C24** - `DcfChatSuggestedActionsComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatSuggestedActionsComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatSuggestedActionsComponent > keeps one state class over its base slot in computed style with core.css loaded

**C25** - `DcfChatProgressComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatProgressComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatProgressComponent > keeps one state class over its base slot in computed style with core.css loaded

**C26** - `DcfChatMessageComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatMessageComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C27** - `DcfChatMessageActionsComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatMessageActionsComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C28** - `DcfChatMessageEditorComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatMessageEditorComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C29** - `DcfChatThinkingMessageComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatThinkingMessageComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C30** - `DcfChatReasoningComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatReasoningComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C31** - `DcfChatGreetingComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatGreetingComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C32** - `DcfChatCodeBlockComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatCodeBlockComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C33** - `DcfChatStructuredObjectComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatStructuredObjectComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C34** - `DcfChatSuggestedActionsComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatSuggestedActionsComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C35** - `DcfChatProgressComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatProgressComponent > receives the dark palette class and ignores it when enableDarkMode is false

### S3 - library components and accessibility

**C36** - No native control, hand-made spinner or empty state remains in the family templates (AC 9)
Proof: `! grep -rnE "<(button|select|input|textarea)\b" --include=*.html src/agent/components/chat-message src/agent/components/chat-message-actions src/agent/components/chat-message-editor src/agent/components/chat-thinking-message src/agent/components/chat-reasoning src/agent/components/chat-greeting src/agent/components/chat-code-block src/agent/components/chat-structured-object src/agent/components/chat-suggested-actions src/agent/components/chat-progress`

**C37** - `DcfChatMessageComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatMessageComponent > renders library components for every control and state

**C38** - `DcfChatMessageActionsComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatMessageActionsComponent > renders library components for every control and state

**C39** - `DcfChatMessageEditorComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatMessageEditorComponent > renders library components for every control and state

**C40** - `DcfChatThinkingMessageComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatThinkingMessageComponent > renders library components for every control and state

**C41** - `DcfChatReasoningComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatReasoningComponent > renders library components for every control and state

**C42** - `DcfChatGreetingComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatGreetingComponent > renders library components for every control and state

**C43** - `DcfChatCodeBlockComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatCodeBlockComponent > renders library components for every control and state

**C44** - `DcfChatStructuredObjectComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatStructuredObjectComponent > renders library components for every control and state

**C45** - `DcfChatSuggestedActionsComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatSuggestedActionsComponent > renders library components for every control and state

**C46** - `DcfChatProgressComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatProgressComponent > renders library components for every control and state

**C47** - The `en` and `pt` catalogs carry the same `component.agent.<name>` key set for every component (AC 10)
Proof: `node -e "const k=l=>Object.keys(require('./src/lib/i18n/data/'+l+'.json').component?.agent||{}).sort().join(); const e=k('en'); if(!e||e!==k('pt')) process.exit(1); for (const n of ['message', 'message_actions', 'message_editor', 'thinking_message', 'reasoning', 'greeting', 'code_block', 'structured_object', 'suggested_actions', 'progress']) { const o=require('./src/lib/i18n/data/en.json').component.agent; if(!Object.keys(o).some(x=>x===n||x.startsWith(n))) { console.error('no keys for '+n); process.exit(1);} }"`

**C48** - `DcfChatMessageComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatMessageComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatMessageComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C49** - `DcfChatMessageActionsComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatMessageActionsComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatMessageActionsComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C50** - `DcfChatMessageEditorComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatMessageEditorComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatMessageEditorComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C51** - `DcfChatThinkingMessageComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatThinkingMessageComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatThinkingMessageComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C52** - `DcfChatReasoningComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatReasoningComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatReasoningComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C53** - `DcfChatGreetingComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatGreetingComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatGreetingComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C54** - `DcfChatCodeBlockComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatCodeBlockComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatCodeBlockComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C55** - `DcfChatStructuredObjectComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatStructuredObjectComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatStructuredObjectComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C56** - `DcfChatSuggestedActionsComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatSuggestedActionsComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatSuggestedActionsComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C57** - `DcfChatProgressComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatProgressComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatProgressComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

### S4 - behaviour preserved, stories and docs

**C58** - Every upstream test of `DcfChatMessageComponent` runs as Vitest with its title kept (13 tests, AC 12)
Proof: run unit | ✓ DcfChatMessageComponent > applies the role class and data-role for every role
Proof: run unit | ✓ DcfChatMessageComponent > renders the roleLabel override
Proof: run unit | ✓ DcfChatMessageComponent > renders createdAt as a time element
Proof: run unit | ✓ DcfChatMessageComponent > renders the default avatar icon per role
Proof: run unit | ✓ DcfChatMessageComponent > honours the avatarIcon override
Proof: run unit | ✓ DcfChatMessageComponent > renders the content fallback when there are no parts
Proof: run unit | ✓ DcfChatMessageComponent > renders every nested part kind
Proof: run unit | ✓ DcfChatMessageComponent > suppresses the content fallback when parts are present
Proof: run unit | ✓ DcfChatMessageComponent > renders attachment chips only when no attachment part exists
Proof: run unit | ✓ DcfChatMessageComponent > renders action chips with an accessible label
Proof: run unit | ✓ DcfChatMessageComponent > renders the streaming caret, label, and aria-busy state
Proof: run unit | ✓ DcfChatMessageComponent > marks pending messages busy without a streaming caret
Proof: run unit | ✓ DcfChatMessageComponent > projects content and avatar slots and supports avatar=none

**C59** - Every upstream test of `DcfChatMessageActionsComponent` runs as Vitest with its title kept (13 tests, AC 12)
Proof: run unit | ✓ DcfChatMessageActionsComponent > renders a labelled toolbar
Proof: run unit | ✓ DcfChatMessageActionsComponent > shows copy, votes, and delete for assistant messages
Proof: run unit | ✓ DcfChatMessageActionsComponent > shows copy, edit, and delete but no votes for user messages
Proof: run unit | ✓ DcfChatMessageActionsComponent > shows only delete for system messages
Proof: run unit | ✓ DcfChatMessageActionsComponent > honours explicit canCopy/canVote/canEdit/canDelete overrides
Proof: run unit | ✓ DcfChatMessageActionsComponent > copies the text, emits the copy event, and marks itself active
Proof: run unit | ✓ DcfChatMessageActionsComponent > still emits the copy event when the clipboard is unavailable
Proof: run unit | ✓ DcfChatMessageActionsComponent > still emits the copy event when the clipboard write rejects
Proof: run unit | ✓ DcfChatMessageActionsComponent > toggles a vote on, off, and switches direction
Proof: run unit | ✓ DcfChatMessageActionsComponent > seeds the active vote from the vote input
Proof: run unit | ✓ DcfChatMessageActionsComponent > emits edit and delete with the message id
Proof: run unit | ✓ DcfChatMessageActionsComponent > disables every action and suppresses emissions while running
Proof: run unit | ✓ DcfChatMessageActionsComponent > applies the persistent class

**C60** - Every upstream test of `DcfChatMessageEditorComponent` runs as Vitest with its title kept (11 tests, AC 12)
Proof: run unit | ✓ DcfChatMessageEditorComponent > prefills the textarea from message.content
Proof: run unit | ✓ DcfChatMessageEditorComponent > prefills the textarea from initialText when no message is supplied
Proof: run unit | ✓ DcfChatMessageEditorComponent > associates the label with the textarea and exposes the placeholder
Proof: run unit | ✓ DcfChatMessageEditorComponent > disables save for blank text and while running
Proof: run unit | ✓ DcfChatMessageEditorComponent > emits the edited payload on save
Proof: run unit | ✓ DcfChatMessageEditorComponent > restores the original text and emits cancel
Proof: run unit | ✓ DcfChatMessageEditorComponent > cancels on Escape
Proof: run unit | ✓ DcfChatMessageEditorComponent > saves on Ctrl+Enter and Cmd+Enter
Proof: run unit | ✓ DcfChatMessageEditorComponent > surfaces the rejection when the chat service rejects the edit
Proof: run unit | ✓ DcfChatMessageEditorComponent > truncates and re-sends through the real chat service
Proof: run unit | ✓ DcfChatMessageEditorComponent > does not autofocus the textarea when autoFocus is false

**C61** - Every upstream test of `DcfChatThinkingMessageComponent` runs as Vitest with its title kept (7 tests, AC 12)
Proof: run unit | ✓ DcfChatThinkingMessageComponent > exposes a live status region with the default label
Proof: run unit | ✓ DcfChatThinkingMessageComponent > renders and labels a custom message
Proof: run unit | ✓ DcfChatThinkingMessageComponent > renders the requested number of descending-width lines
Proof: run unit | ✓ DcfChatThinkingMessageComponent > defaults to two lines
Proof: run unit | ✓ DcfChatThinkingMessageComponent > toggles the animated class
Proof: run unit | ✓ DcfChatThinkingMessageComponent > shows the avatar icon by default and honours avatarIcon
Proof: run unit | ✓ DcfChatThinkingMessageComponent > hides the avatar when showAvatar is false

**C62** - Every upstream test of `DcfChatReasoningComponent` runs as Vitest with its title kept (6 tests, AC 12)
Proof: run unit | ✓ DcfChatReasoningComponent > is collapsed by default and wires aria-expanded/aria-controls
Proof: run unit | ✓ DcfChatReasoningComponent > expands and collapses on trigger clicks, emitting toggle
Proof: run unit | ✓ DcfChatReasoningComponent > keeps the open input in sync
Proof: run unit | ✓ DcfChatReasoningComponent > renders the streaming label and meta text
Proof: run unit | ✓ DcfChatReasoningComponent > distinguishes inline from standalone layouts
Proof: run unit | ✓ DcfChatReasoningComponent > renders projected content inside the expanded region

**C63** - Every upstream test of `DcfChatGreetingComponent` runs as Vitest with its title kept (7 tests, AC 12)
Proof: run unit | ✓ DcfChatGreetingComponent > renders the greeting variant, defaults, and no info icon
Proof: run unit | ✓ DcfChatGreetingComponent > renders the info variant with the configured icon
Proof: run unit | ✓ DcfChatGreetingComponent > renders title and message overrides
Proof: run unit | ✓ DcfChatGreetingComponent > projects custom content into the card
Proof: run unit | ✓ DcfChatGreetingComponent > renders a link only when linkHref is provided and emits linkClick
Proof: run unit | ✓ DcfChatGreetingComponent > falls back to the default link label
Proof: run unit | ✓ DcfChatGreetingComponent > toggles the animated class

**C64** - Every upstream test of `DcfChatCodeBlockComponent` runs as Vitest with its title kept (8 tests, AC 12)
Proof: run unit | ✓ DcfChatCodeBlockComponent > prefers title over filename over language over the default label
Proof: run unit | ✓ DcfChatCodeBlockComponent > hides the header when showHeader is false
Proof: run unit | ✓ DcfChatCodeBlockComponent > hides the copy button when copyable is false
Proof: run unit | ✓ DcfChatCodeBlockComponent > tokenizes TypeScript keywords, numbers, literals, strings, comments, and punctuation
Proof: run unit | ✓ DcfChatCodeBlockComponent > tokenizes Python keywords, hash comments, and strings
Proof: run unit | ✓ DcfChatCodeBlockComponent > yields a single plain token when highlight is false
Proof: run unit | ✓ DcfChatCodeBlockComponent > handles escaped and unterminated strings in the tokenizer
Proof: run unit | ✓ DcfChatCodeBlockComponent > copies the raw code, emits it, and toggles the copied state

**C65** - Every upstream test of `DcfChatStructuredObjectComponent` runs as Vitest with its title kept (13 tests, AC 12)
Proof: run unit | ✓ DcfChatStructuredObjectComponent > returns no rows for nullish values
Proof: run unit | ✓ DcfChatStructuredObjectComponent > flattens nested objects and arrays with stable paths
Proof: run unit | ✓ DcfChatStructuredObjectComponent > renders empty containers explicitly
Proof: run unit | ✓ DcfChatStructuredObjectComponent > summarizes long values with an ellipsis
Proof: run unit | ✓ DcfChatStructuredObjectComponent > renders the info empty state when no value is available
Proof: run unit | ✓ DcfChatStructuredObjectComponent > renders a compact empty line when the info variant is disabled
Proof: run unit | ✓ DcfChatStructuredObjectComponent > renders the streamed fields as a reduced-opacity ghost preview
Proof: run unit | ✓ DcfChatStructuredObjectComponent > commits the streamed object and prepends it to the history on finish
Proof: run unit | ✓ DcfChatStructuredObjectComponent > does not commit on the initial render even when a completed value is set
Proof: run unit | ✓ DcfChatStructuredObjectComponent > renders the supplied history and emits the selected entry
Proof: run unit | ✓ DcfChatStructuredObjectComponent > hides the history section when disabled
Proof: run unit | ✓ DcfChatStructuredObjectComponent > reuses the graph I/O viewer in raw mode
Proof: run unit | ✓ DcfChatStructuredObjectComponent > honours a custom title override

**C66** - Every upstream test of `DcfChatSuggestedActionsComponent` runs as Vitest with its title kept (6 tests, AC 12)
Proof: run unit | ✓ DcfChatSuggestedActionsComponent > renders the suggestion grid in the empty state
Proof: run unit | ✓ DcfChatSuggestedActionsComponent > hides when the conversation is no longer empty
Proof: run unit | ✓ DcfChatSuggestedActionsComponent > hides when there are no suggestions
Proof: run unit | ✓ DcfChatSuggestedActionsComponent > uses a custom title
Proof: run unit | ✓ DcfChatSuggestedActionsComponent > emits the selected prompt
Proof: run unit | ✓ DcfChatSuggestedActionsComponent > does not render or emit while disabled

**C67** - Every upstream test of `DcfChatProgressComponent` runs as Vitest with its title kept (12 tests, AC 12)
Proof: run unit | ✓ DcfChatProgressComponent > exposes the live status accessibility contract
Proof: run unit | ✓ DcfChatProgressComponent > renders only the latest event
Proof: run unit | ✓ DcfChatProgressComponent > rounds the percentage and clamps it to 0..100
Proof: run unit | ✓ DcfChatProgressComponent > renders no progress bar when total is missing or zero
Proof: run unit | ✓ DcfChatProgressComponent > wires the progressbar range attributes
Proof: run unit | ✓ DcfChatProgressComponent > derives the progressbar aria-label from the resolved event label
Proof: run unit | ✓ DcfChatProgressComponent > shows a spinner until done and a check afterwards
Proof: run unit | ✓ DcfChatProgressComponent > treats 100 percent as done even without the done flag
Proof: run unit | ✓ DcfChatProgressComponent > resolves the label key through AgentTranslateFallbackPipe
Proof: run unit | ✓ DcfChatProgressComponent > falls back to the event label when the key is missing
Proof: run unit | ✓ DcfChatProgressComponent > renders the empty state with no events
Proof: run unit | ✓ DcfChatProgressComponent > resolves the empty state through AgentTranslateFallbackPipe

**C68** - No jest API remains in the family specs, no test is skipped, the test count did not drop and the exclusion entries of the family are gone (AC 12)
Proof: `S=src/agent/components/chat-message/chat-message.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 13 || { echo "spec chat-message"; exit 1; }; ! grep -q "components/chat-message/" angular.json tsconfig.spec.json; S=src/agent/components/chat-message-actions/chat-message-actions.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 13 || { echo "spec chat-message-actions"; exit 1; }; ! grep -q "components/chat-message-actions/" angular.json tsconfig.spec.json; S=src/agent/components/chat-message-editor/chat-message-editor.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 11 || { echo "spec chat-message-editor"; exit 1; }; ! grep -q "components/chat-message-editor/" angular.json tsconfig.spec.json; S=src/agent/components/chat-thinking-message/chat-thinking-message.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 7 || { echo "spec chat-thinking-message"; exit 1; }; ! grep -q "components/chat-thinking-message/" angular.json tsconfig.spec.json; S=src/agent/components/chat-reasoning/chat-reasoning.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 6 || { echo "spec chat-reasoning"; exit 1; }; ! grep -q "components/chat-reasoning/" angular.json tsconfig.spec.json; S=src/agent/components/chat-greeting/chat-greeting.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 7 || { echo "spec chat-greeting"; exit 1; }; ! grep -q "components/chat-greeting/" angular.json tsconfig.spec.json; S=src/agent/components/chat-code-block/chat-code-block.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 8 || { echo "spec chat-code-block"; exit 1; }; ! grep -q "components/chat-code-block/" angular.json tsconfig.spec.json; S=src/agent/components/chat-structured-object/chat-structured-object.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 13 || { echo "spec chat-structured-object"; exit 1; }; ! grep -q "components/chat-structured-object/" angular.json tsconfig.spec.json; S=src/agent/components/chat-suggested-actions/chat-suggested-actions.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 6 || { echo "spec chat-suggested-actions"; exit 1; }; ! grep -q "components/chat-suggested-actions/" angular.json tsconfig.spec.json; S=src/agent/components/chat-progress/chat-progress.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 12 || { echo "spec chat-progress"; exit 1; }; ! grep -q "components/chat-progress/" angular.json tsconfig.spec.json; ! grep -q 'src/agent/\*\*/\*.spec.ts' angular.json tsconfig.spec.json`

**C69** - `src/stories/chat-message.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (assistant, user, streaming, withNestedParts, withAttachments, system, error, pending) (AC 13)
Proof: `F=src/stories/chat-message.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in assistant user streaming withNestedParts withAttachments system error pending; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C70** - `src/stories/chat-message-actions.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (assistant, user, disabledWhileRunning, hoverOnly) (AC 13)
Proof: `F=src/stories/chat-message-actions.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in assistant user disabledWhileRunning hoverOnly; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C71** - `src/stories/chat-message-editor.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (editingUserMessage, withoutMessage, disabledWhileRunning) (AC 13)
Proof: `F=src/stories/chat-message-editor.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in editingUserMessage withoutMessage disabledWhileRunning; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C72** - `src/stories/chat-thinking-message.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (typing, singleLine, labelled, reducedMotion) (AC 13)
Proof: `F=src/stories/chat-thinking-message.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in typing singleLine labelled reducedMotion; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C73** - `src/stories/chat-reasoning.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (collapsed, expanded, streaming, inline) (AC 13)
Proof: `F=src/stories/chat-reasoning.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in collapsed expanded streaming inline; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C74** - `src/stories/chat-greeting.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (greeting, infoCard, infoCardWithLink, staticCard) (AC 13)
Proof: `F=src/stories/chat-greeting.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in greeting infoCard infoCardWithLink staticCard; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C75** - `src/stories/chat-code-block.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (typescript, python, languageOnly, plainText, readOnly) (AC 13)
Proof: `F=src/stories/chat-code-block.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in typescript python languageOnly plainText readOnly; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C76** - `src/stories/chat-structured-object.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (committed, streamingGhost, withHistory, rawJson, empty, compactEmpty) (AC 13)
Proof: `F=src/stories/chat-structured-object.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in committed streamingGhost withHistory rawJson empty compactEmpty; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C77** - `src/stories/chat-suggested-actions.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (defaultState, customTitle, conversationStarted) (AC 13)
Proof: `F=src/stories/chat-suggested-actions.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in defaultState customTitle conversationStarted; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C78** - `src/stories/chat-progress.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (running, done, indeterminate, empty) (AC 13)
Proof: `F=src/stories/chat-progress.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in running done indeterminate empty; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C79** - Each component has a README of 40 to 120 lines and the entry README lists the family with the new class names (AC 14)
Proof: `for f in chat-message chat-message-actions chat-message-editor chat-thinking-message chat-reasoning chat-greeting chat-code-block chat-structured-object chat-suggested-actions chat-progress; do n=$(wc -l < src/agent/components/$f/README.md); test $n -ge 40 && test $n -le 120 || { echo "README size $f"; exit 1; }; done; for n in DcfChatMessageComponent DcfChatMessageActionsComponent DcfChatMessageEditorComponent DcfChatThinkingMessageComponent DcfChatReasoningComponent DcfChatGreetingComponent DcfChatCodeBlockComponent DcfChatStructuredObjectComponent DcfChatSuggestedActionsComponent DcfChatProgressComponent; do grep -q "$n" src/agent/README.md || { echo "entry README misses $n"; exit 1; }; done`

**C80** - The build gates pass and `dist/lib` exposes `./agent` (AC 15)
Proof: `npx tsc -p tsconfig.spec.json --noEmit && npm run lint && npm run build:lib && node -e "const p=require('./dist/lib/package.json'); if(!p.exports['./agent']) process.exit(1)"`
Proof: `NO_COLOR=1 npx ng test app --watch=false`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| components (10) | chat-message C4 · chat-message-actions C5 · chat-message-editor C6 · chat-thinking-message C7 · chat-reasoning C8 · chat-greeting C9 · chat-code-block C10 · chat-structured-object C11 · chat-suggested-actions C12 · chat-progress C13 | - |
| generic obligations per component (8) | signals C4 · root class C4 · slots C16 · computed style C16 · dark palette C26 · library components C37 · accessible names C48 · focus and target size C48 | - |
| components with upstream tests (10) | chat-message C58 · chat-message-actions C59 · chat-message-editor C60 · chat-thinking-message C61 · chat-reasoning C62 · chat-greeting C63 · chat-code-block C64 · chat-structured-object C65 · chat-suggested-actions C66 · chat-progress C67 | - |
| components with upstream stories (10) | chat-message C69 · chat-message-actions C70 · chat-message-editor C71 · chat-thinking-message C72 · chat-reasoning C73 · chat-greeting C74 · chat-code-block C75 · chat-structured-object C76 · chat-suggested-actions C77 · chat-progress C78 | - |
| acceptance criteria (15) | AC1 C1 · AC2 C2 · AC3 C3 · AC4 C14 · AC5 C15 · AC6 C16 · AC7 C16 · AC8 C26 · AC9 C36 · AC10 C47 · AC11 C48 · AC12 C68 · AC13 C69 · AC14 C79 · AC15 C80 | - |

## Swept

- validation: n/a - presentation components, inputs are rendered as text
- failure modes: n/a - no I/O in the family
- idempotency: n/a - stateless rendering
- authorization: n/a - client components
- concurrency: n/a - synchronous rendering
- data lifecycle: n/a - no stored data
- dependency failure: n/a - no remote dependency
- state transitions: C14 (theme state slots)
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** none
- **Dispatched:** none yet
- **Boundary:** none yet
- **Abandoned:** none
- **Walked:** n/a - no capture binds
