# Agent input family checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/agent/components/{chat-composer,chat-attachment-input,chat-attachment-part,chat-attachment-preview,chat-slash-commands,chat-suggestion-dialog,chat-model-selector,chat-visibility-selector,chat-knowledge-base-selector}/*.spec.ts'`
Plan: `workdocs/ai/specs/components/upstream-112026/agent-input/plan.md`

73 checks in 4 slices · 0 one-way doors · 0 open

## Checks

### S1 - structure and contract

**C1** - Every rebuilt class and theme is exported and no old class name remains (AC 1)
Proof: `for n in DcfChatComposerComponent DcfChatAttachmentInputComponent DcfChatAttachmentPartComponent DcfChatAttachmentPreviewComponent DcfChatSlashCommandsComponent DcfChatSuggestionDialogComponent DcfChatModelSelectorComponent DcfChatVisibilitySelectorComponent DcfChatKnowledgeBaseSelectorComponent; do grep -rqE "export class $n\b" src/agent/components || { echo "missing $n"; exit 1; }; done; for f in chat-composer chat-attachment-input chat-attachment-part chat-attachment-preview chat-slash-commands chat-suggestion-dialog chat-model-selector chat-visibility-selector chat-knowledge-base-selector; do grep -q "components/$f/theme" src/agent/index.ts || { echo "theme not exported $f"; exit 1; }; done; ! grep -rnE "\b(ChatComposerComponent|ChatAttachmentInputComponent|ChatAttachmentPartComponent|ChatAttachmentPreviewComponent|ChatSlashCommandsComponent|ChatSuggestionDialogComponent|ChatModelSelectorComponent|ChatVisibilitySelectorComponent|ChatKnowledgeBaseSelectorComponent)\b" src --include=*.ts --include=*.html --include=*.md | grep -v "Dcf\w*"`

**C2** - Each folder holds only the contract files plus its pre-existing helpers (AC 2)
Proof: `for f in chat-composer chat-attachment-input chat-attachment-part chat-attachment-preview chat-slash-commands chat-suggestion-dialog chat-model-selector chat-visibility-selector chat-knowledge-base-selector; do D=src/agent/components/$f; for e in component.ts component.html component.scss component.spec.ts; do test -f $D/$f.$e || { echo "missing $f.$e"; exit 1; }; done; test -f $D/theme.ts && test -f $D/README.md || { echo "missing theme or README $f"; exit 1; }; grep -q templateUrl $D/$f.component.ts && grep -q styleUrl $D/$f.component.ts && grep -q CommonModule $D/$f.component.ts && ! grep -qE '^\s*host:' $D/$f.component.ts && ! grep -qE '@(Input|Output)\(' $D/$f.component.ts || { echo "contract $f"; exit 1; }; done`

**C3** - Class, selector, @Dynamic, OnPush and the signals API are in place for every component (AC 3)
Proof: `F=src/agent/components/chat-composer/chat-composer.component.ts; grep -q "export class DcfChatComposerComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-composer['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-composer"; exit 1; }; F=src/agent/components/chat-attachment-input/chat-attachment-input.component.ts; grep -q "export class DcfChatAttachmentInputComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-attachment-input['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-attachment-input"; exit 1; }; F=src/agent/components/chat-attachment-part/chat-attachment-part.component.ts; grep -q "export class DcfChatAttachmentPartComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-attachment-part['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-attachment-part"; exit 1; }; F=src/agent/components/chat-attachment-preview/chat-attachment-preview.component.ts; grep -q "export class DcfChatAttachmentPreviewComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-attachment-preview['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-attachment-preview"; exit 1; }; F=src/agent/components/chat-slash-commands/chat-slash-commands.component.ts; grep -q "export class DcfChatSlashCommandsComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-slash-commands['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-slash-commands"; exit 1; }; F=src/agent/components/chat-suggestion-dialog/chat-suggestion-dialog.component.ts; grep -q "export class DcfChatSuggestionDialogComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-suggestion-dialog['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-suggestion-dialog"; exit 1; }; F=src/agent/components/chat-model-selector/chat-model-selector.component.ts; grep -q "export class DcfChatModelSelectorComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-model-selector['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-model-selector"; exit 1; }; F=src/agent/components/chat-visibility-selector/chat-visibility-selector.component.ts; grep -q "export class DcfChatVisibilitySelectorComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-visibility-selector['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-visibility-selector"; exit 1; }; F=src/agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.ts; grep -q "export class DcfChatKnowledgeBaseSelectorComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-knowledge-base-selector['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-knowledge-base-selector"; exit 1; }`

**C4** - `DcfChatComposerComponent` exposes its API as signals (value, running, disabled, disabledWhileRunning, clearOnSend, refocusOnSend, placeholder, minRows, maxRows, send, stop, valueChange, slashQuery) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatComposerComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatComposerComponent > joins the theme root classes with the caller className in elementClass

**C5** - `DcfChatAttachmentInputComponent` exposes its API as signals (accept, multiple, disabled, globalPaste, maxSize, filesSelected, rejected, error) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatAttachmentInputComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatAttachmentInputComponent > joins the theme root classes with the caller className in elementClass

**C6** - `DcfChatAttachmentPartComponent` exposes its API as signals (attachment, text, maxTextLength) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatAttachmentPartComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatAttachmentPartComponent > joins the theme root classes with the caller className in elementClass

**C7** - `DcfChatAttachmentPreviewComponent` exposes its API as signals (attachments, maxTextPreview, remove) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > joins the theme root classes with the caller className in elementClass

**C8** - `DcfChatSlashCommandsComponent` exposes its API as signals (commands, query, open, select, close) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatSlashCommandsComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatSlashCommandsComponent > joins the theme root classes with the caller className in elementClass

**C9** - `DcfChatSuggestionDialogComponent` exposes its API as signals (open, suggestion, title, description, apply, ignore) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > joins the theme root classes with the caller className in elementClass

**C10** - `DcfChatModelSelectorComponent` exposes its API as signals (models, model, disabled, modelChange, openChange) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatModelSelectorComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatModelSelectorComponent > joins the theme root classes with the caller className in elementClass

**C11** - `DcfChatVisibilitySelectorComponent` exposes its API as signals (visibility, disabled, optimistic, visibilityChange) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > joins the theme root classes with the caller className in elementClass

**C12** - `DcfChatKnowledgeBaseSelectorComponent` exposes its API as signals (open, entries, sources, selectedIds, loading, uploadEnabled, deleteEnabled, skeletonRows, title, selectionChange, countChange, openChange, entriesChange, upload, remove) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > joins the theme root classes with the caller className in elementClass

**C13** - The family imports the root lib through the package and never by relative path (AC 4)
Proof: `! grep -rnE "from '(\.\./)+(lib|shared|services|engine|pipes|directives)" src/agent/components/chat-composer src/agent/components/chat-attachment-input src/agent/components/chat-attachment-part src/agent/components/chat-attachment-preview src/agent/components/chat-slash-commands src/agent/components/chat-suggestion-dialog src/agent/components/chat-model-selector src/agent/components/chat-visibility-selector src/agent/components/chat-knowledge-base-selector && grep -rq "from '@decaf-ts/for-angular'" src/agent/components/chat-composer src/agent/components/chat-attachment-input src/agent/components/chat-attachment-part src/agent/components/chat-attachment-preview src/agent/components/chat-slash-commands src/agent/components/chat-suggestion-dialog src/agent/components/chat-model-selector src/agent/components/chat-visibility-selector src/agent/components/chat-knowledge-base-selector`

### S2 - theme and styling

**C14** - Every component has `I<Name>Theme` and `<name>Theme` declared as const satisfies and the class holds logic only (AC 5)
Proof: `T=src/agent/components/chat-composer/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-composer"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-composer/chat-composer.component.html || { echo "inline classes chat-composer"; exit 1; }; T=src/agent/components/chat-attachment-input/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-attachment-input"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-attachment-input/chat-attachment-input.component.html || { echo "inline classes chat-attachment-input"; exit 1; }; T=src/agent/components/chat-attachment-part/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-attachment-part"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-attachment-part/chat-attachment-part.component.html || { echo "inline classes chat-attachment-part"; exit 1; }; T=src/agent/components/chat-attachment-preview/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-attachment-preview"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-attachment-preview/chat-attachment-preview.component.html || { echo "inline classes chat-attachment-preview"; exit 1; }; T=src/agent/components/chat-slash-commands/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-slash-commands"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-slash-commands/chat-slash-commands.component.html || { echo "inline classes chat-slash-commands"; exit 1; }; T=src/agent/components/chat-suggestion-dialog/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-suggestion-dialog"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-suggestion-dialog/chat-suggestion-dialog.component.html || { echo "inline classes chat-suggestion-dialog"; exit 1; }; T=src/agent/components/chat-model-selector/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-model-selector"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-model-selector/chat-model-selector.component.html || { echo "inline classes chat-model-selector"; exit 1; }; T=src/agent/components/chat-visibility-selector/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-visibility-selector"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-visibility-selector/chat-visibility-selector.component.html || { echo "inline classes chat-visibility-selector"; exit 1; }; T=src/agent/components/chat-knowledge-base-selector/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-knowledge-base-selector"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.html || { echo "inline classes chat-knowledge-base-selector"; exit 1; }`

**C15** - `DcfChatComposerComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatComposerComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatComposerComponent > keeps one state class over its base slot in computed style with core.css loaded

**C16** - `DcfChatAttachmentInputComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatAttachmentInputComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatAttachmentInputComponent > keeps one state class over its base slot in computed style with core.css loaded

**C17** - `DcfChatAttachmentPartComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatAttachmentPartComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatAttachmentPartComponent > keeps one state class over its base slot in computed style with core.css loaded

**C18** - `DcfChatAttachmentPreviewComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > keeps one state class over its base slot in computed style with core.css loaded

**C19** - `DcfChatSlashCommandsComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatSlashCommandsComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatSlashCommandsComponent > keeps one state class over its base slot in computed style with core.css loaded

**C20** - `DcfChatSuggestionDialogComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > keeps one state class over its base slot in computed style with core.css loaded

**C21** - `DcfChatModelSelectorComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatModelSelectorComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatModelSelectorComponent > keeps one state class over its base slot in computed style with core.css loaded

**C22** - `DcfChatVisibilitySelectorComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > keeps one state class over its base slot in computed style with core.css loaded

**C23** - `DcfChatKnowledgeBaseSelectorComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > keeps one state class over its base slot in computed style with core.css loaded

**C24** - `DcfChatComposerComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatComposerComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C25** - `DcfChatAttachmentInputComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatAttachmentInputComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C26** - `DcfChatAttachmentPartComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatAttachmentPartComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C27** - `DcfChatAttachmentPreviewComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C28** - `DcfChatSlashCommandsComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatSlashCommandsComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C29** - `DcfChatSuggestionDialogComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C30** - `DcfChatModelSelectorComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatModelSelectorComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C31** - `DcfChatVisibilitySelectorComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C32** - `DcfChatKnowledgeBaseSelectorComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > receives the dark palette class and ignores it when enableDarkMode is false

### S3 - library components and accessibility

**C33** - No native control, hand-made spinner or empty state remains in the family templates (AC 9)
Proof: `! grep -rnE "<(button|select|input|textarea)\b" --include=*.html src/agent/components/chat-composer src/agent/components/chat-attachment-input src/agent/components/chat-attachment-part src/agent/components/chat-attachment-preview src/agent/components/chat-slash-commands src/agent/components/chat-suggestion-dialog src/agent/components/chat-model-selector src/agent/components/chat-visibility-selector src/agent/components/chat-knowledge-base-selector`

**C34** - `DcfChatComposerComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatComposerComponent > renders library components for every control and state

**C35** - `DcfChatAttachmentInputComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatAttachmentInputComponent > renders library components for every control and state

**C36** - `DcfChatAttachmentPartComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatAttachmentPartComponent > renders library components for every control and state

**C37** - `DcfChatAttachmentPreviewComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > renders library components for every control and state

**C38** - `DcfChatSlashCommandsComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatSlashCommandsComponent > renders library components for every control and state

**C39** - `DcfChatSuggestionDialogComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > renders library components for every control and state

**C40** - `DcfChatModelSelectorComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatModelSelectorComponent > renders library components for every control and state

**C41** - `DcfChatVisibilitySelectorComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > renders library components for every control and state

**C42** - `DcfChatKnowledgeBaseSelectorComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > renders library components for every control and state

**C43** - The `en` and `pt` catalogs carry the same `component.agent.<name>` key set for every component (AC 10)
Proof: `node -e "const k=l=>Object.keys(require('./src/lib/i18n/data/'+l+'.json').component?.agent||{}).sort().join(); const e=k('en'); if(!e||e!==k('pt')) process.exit(1); for (const n of ['composer', 'attachment_input', 'attachment_part', 'attachment_preview', 'slash_commands', 'suggestion_dialog', 'model_selector', 'visibility_selector', 'knowledge_base_selector']) { const o=require('./src/lib/i18n/data/en.json').component.agent; if(!Object.keys(o).some(x=>x===n||x.startsWith(n))) { console.error('no keys for '+n); process.exit(1);} }"`

**C44** - `DcfChatComposerComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatComposerComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatComposerComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C45** - `DcfChatAttachmentInputComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatAttachmentInputComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatAttachmentInputComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C46** - `DcfChatAttachmentPartComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatAttachmentPartComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatAttachmentPartComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C47** - `DcfChatAttachmentPreviewComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C48** - `DcfChatSlashCommandsComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatSlashCommandsComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatSlashCommandsComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C49** - `DcfChatSuggestionDialogComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C50** - `DcfChatModelSelectorComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatModelSelectorComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatModelSelectorComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C51** - `DcfChatVisibilitySelectorComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C52** - `DcfChatKnowledgeBaseSelectorComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

### S4 - behaviour preserved, stories and docs

**C53** - Every upstream test of `DcfChatComposerComponent` runs as Vitest with its title kept (18 tests, AC 12)
Proof: run unit | ✓ DcfChatComposerComponent > renders a labelled textarea and the send action
Proof: run unit | ✓ DcfChatComposerComponent > uses an explicit placeholder when provided
Proof: run unit | ✓ DcfChatComposerComponent > emits valueChange and keeps the draft in sync while typing
Proof: run unit | ✓ DcfChatComposerComponent > sends on Enter, clears the draft, and refocuses the textarea
Proof: run unit | ✓ DcfChatComposerComponent > ignores Enter while an IME composition is active
Proof: run unit | ✓ DcfChatComposerComponent > does not send Shift+Enter (newline)
Proof: run unit | ✓ DcfChatComposerComponent > does not send blank drafts or while running
Proof: run unit | ✓ DcfChatComposerComponent > shows a stop action while running and emits stop
Proof: run unit | ✓ DcfChatComposerComponent > keeps the textarea editable while running when disabledWhileRunning is false
Proof: run unit | ✓ DcfChatComposerComponent > disables the textarea and actions when disabled
Proof: run unit | ✓ DcfChatComposerComponent > retains the draft when clearOnSend is false
Proof: run unit | ✓ DcfChatComposerComponent > emits slash queries for a leading slash without spaces
Proof: run unit | ✓ DcfChatComposerComponent > accepts a slash command into the draft
Proof: run unit | ✓ DcfChatComposerComponent > auto-grows the textarea up to maxRows
Proof: run unit | ✓ DcfChatComposerComponent > switches the hint to the running state while a response is in flight
Proof: run unit | ✓ DcfChatComposerComponent > does not refocus after a send when refocusOnSend is false
Proof: run unit | ✓ DcfChatComposerComponent > keeps the textarea scroll-hidden when content fits within maxRows
Proof: run unit | ✓ DcfChatComposerComponent > prevents native form submission and sends the draft

**C54** - Every upstream test of `DcfChatAttachmentInputComponent` runs as Vitest with its title kept (19 tests, AC 12)
Proof: run unit | ✓ DcfChatAttachmentInputComponent > renders the paperclip trigger and a hidden multi-file input
Proof: run unit | ✓ DcfChatAttachmentInputComponent > restricts the input to one file when multiple is false
Proof: run unit | ✓ DcfChatAttachmentInputComponent > opens the hidden picker when the trigger is clicked
Proof: run unit | ✓ DcfChatAttachmentInputComponent > emits accepted image and text files
Proof: run unit | ✓ DcfChatAttachmentInputComponent > rejects unsupported MIME types and emits the i18n error key
Proof: run unit | ✓ DcfChatAttachmentInputComponent > rejects files above maxSize
Proof: run unit | ✓ DcfChatAttachmentInputComponent > honours explicit MIME and extension patterns
Proof: run unit | ✓ DcfChatAttachmentInputComponent > keeps only the first file when multiple is false
Proof: run unit | ✓ DcfChatAttachmentInputComponent > shows the full-screen overlay while dragging and hides it on drop
Proof: run unit | ✓ DcfChatAttachmentInputComponent > hides the overlay when the drag leaves the window
Proof: run unit | ✓ DcfChatAttachmentInputComponent > prevents the default drag action and marks a copy effect on dragover
Proof: run unit | ✓ DcfChatAttachmentInputComponent > ignores drag events that carry no files
Proof: run unit | ✓ DcfChatAttachmentInputComponent > keeps the overlay while a nested drag is still active
Proof: run unit | ✓ DcfChatAttachmentInputComponent > accepts any MIME type for a */* wildcard
Proof: run unit | ✓ DcfChatAttachmentInputComponent > accepts pasted files inside the host
Proof: run unit | ✓ DcfChatAttachmentInputComponent > ignores pasted files outside the host unless globalPaste is set
Proof: run unit | ✓ DcfChatAttachmentInputComponent > ignores a paste with no files
Proof: run unit | ✓ DcfChatAttachmentInputComponent > ignores intake while disabled
Proof: run unit | ✓ DcfChatAttachmentInputComponent > clears the native input value after a change so the same file can be reselected

**C55** - Every upstream test of `DcfChatAttachmentPartComponent` runs as Vitest with its title kept (10 tests, AC 12)
Proof: run unit | ✓ DcfChatAttachmentPartComponent > renders nothing without an attachment
Proof: run unit | ✓ DcfChatAttachmentPartComponent > renders an image from the attachment URL
Proof: run unit | ✓ DcfChatAttachmentPartComponent > falls back to a named chip for an image without a URL
Proof: run unit | ✓ DcfChatAttachmentPartComponent > renders the decoded text box from attachment.textPreview
Proof: run unit | ✓ DcfChatAttachmentPartComponent > prefers an explicit text input over the attachment preview
Proof: run unit | ✓ DcfChatAttachmentPartComponent > truncates long text when maxTextLength is set
Proof: run unit | ✓ DcfChatAttachmentPartComponent > shows an empty-preview message when no text is available
Proof: run unit | ✓ DcfChatAttachmentPartComponent > treats JSON as text
Proof: run unit | ✓ DcfChatAttachmentPartComponent > treats XML and JavaScript payloads as text
Proof: run unit | ✓ DcfChatAttachmentPartComponent > renders a fallback chip for other MIME types

**C56** - Every upstream test of `DcfChatAttachmentPreviewComponent` runs as Vitest with its title kept (18 tests, AC 12)
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > renders nothing when no attachments are staged
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > renders an image thumbnail from an object URL derived from the file
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > prefers an existing attachment url over creating a new object URL
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > renders an allowed data:image/png thumbnail URL
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > revokes the object URL when an attachment is removed
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > renders a truncated 100-character text preview card
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > honours a custom maxTextPreview
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > decodes a text file when no preview text is provided
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > renders a fallback chip for unsupported MIME types
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > formats byte sizes and renders the MIME chip
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > renders the image fallback icon when no object URL can be created
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > treats XML and JavaScript payloads as text
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > renders nothing in the preview when maxTextPreview is zero
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > swallows text decode failures without breaking the card
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > formats kilobyte sizes
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > returns 0 B for non-finite sizes
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > emits the removed attachment id
Proof: run unit | ✓ DcfChatAttachmentPreviewComponent > revokes every live object URL on destroy

**C57** - Every upstream test of `DcfChatSlashCommandsComponent` runs as Vitest with its title kept (15 tests, AC 12)
Proof: run unit | ✓ DcfChatSlashCommandsComponent > renders every command with its slash name and description
Proof: run unit | ✓ DcfChatSlashCommandsComponent > filters by prefix, with or without the leading slash
Proof: run unit | ✓ DcfChatSlashCommandsComponent > matches aliases
Proof: run unit | ✓ DcfChatSlashCommandsComponent > renders the empty state when nothing matches
Proof: run unit | ✓ DcfChatSlashCommandsComponent > does not render while closed
Proof: run unit | ✓ DcfChatSlashCommandsComponent > moves the highlight with arrow keys and wraps
Proof: run unit | ✓ DcfChatSlashCommandsComponent > jumps to the first and last command with Home/End
Proof: run unit | ✓ DcfChatSlashCommandsComponent > selects the highlighted command with Enter and closes
Proof: run unit | ✓ DcfChatSlashCommandsComponent > does not select on Enter when nothing matches
Proof: run unit | ✓ DcfChatSlashCommandsComponent > ignores unmapped keys
Proof: run unit | ✓ DcfChatSlashCommandsComponent > closes on Escape
Proof: run unit | ✓ DcfChatSlashCommandsComponent > selects a clicked command
Proof: run unit | ✓ DcfChatSlashCommandsComponent > scrolls the active option into view
Proof: run unit | ✓ DcfChatSlashCommandsComponent > resets the highlight when the query changes
Proof: run unit | ✓ DcfChatSlashCommandsComponent > highlights an option on mouse move

**C58** - Every upstream test of `DcfChatSuggestionDialogComponent` runs as Vitest with its title kept (13 tests, AC 12)
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > renders nothing while closed
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > renders a labelled modal with the suggestion and actions
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > uses a custom title and description
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > emits the suggestion when applied
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > disables apply when the suggestion is blank
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > emits ignore from the button, close button, and backdrop
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > does not ignore when the dialog panel itself is clicked
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > ignores on Escape
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > applies on Enter when the dialog is focused
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > applies on Ctrl/Cmd+Enter from anywhere
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > does not emit apply or ignore directly while closed
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > ignores a plain Enter outside the dialog
Proof: run unit | ✓ DcfChatSuggestionDialogComponent > ignores keyboard events while closed

**C59** - Every upstream test of `DcfChatModelSelectorComponent` runs as Vitest with its title kept (14 tests, AC 12)
Proof: run unit | ✓ DcfChatModelSelectorComponent > renders a closed trigger with the placeholder when no model is selected
Proof: run unit | ✓ DcfChatModelSelectorComponent > shows the current model and provider
Proof: run unit | ✓ DcfChatModelSelectorComponent > resolves a current model object
Proof: run unit | ✓ DcfChatModelSelectorComponent > opens the panel, emits openChange, and focuses the search field
Proof: run unit | ✓ DcfChatModelSelectorComponent > filters models by name, provider, id, and description
Proof: run unit | ✓ DcfChatModelSelectorComponent > renders an empty-result state
Proof: run unit | ✓ DcfChatModelSelectorComponent > emits the selected model and closes the panel
Proof: run unit | ✓ DcfChatModelSelectorComponent > navigates with arrow keys and selects with Enter
Proof: run unit | ✓ DcfChatModelSelectorComponent > closes on Escape
Proof: run unit | ✓ DcfChatModelSelectorComponent > closes when clicking outside the component
Proof: run unit | ✓ DcfChatModelSelectorComponent > stays open when clicking inside the component
Proof: run unit | ✓ DcfChatModelSelectorComponent > highlights an option on mouse move
Proof: run unit | ✓ DcfChatModelSelectorComponent > ignores out-of-range highlights and unmapped keys
Proof: run unit | ✓ DcfChatModelSelectorComponent > does not open while disabled

**C60** - Every upstream test of `DcfChatVisibilitySelectorComponent` runs as Vitest with its title kept (11 tests, AC 12)
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > renders the current visibility on the trigger
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > opens a dropdown with both options and their hints
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > optimistically switches to shared and emits the change
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > keeps the previous value when optimistic is false
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > follows the visibility input when the parent confirms
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > does not emit when selecting the current visibility
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > rolls back an optimistic change
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > does not select while disabled
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > closes the dropdown directly without emitting
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > does not open while disabled
Proof: run unit | ✓ DcfChatVisibilitySelectorComponent > closes on outside clicks and stays open on inside clicks

**C61** - Every upstream test of `DcfChatKnowledgeBaseSelectorComponent` runs as Vitest with its title kept (31 tests, AC 12)
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > rendering > renders nothing while closed
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > rendering > renders an accessible modal dialog with the title and count badge
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > rendering > renders a custom title on the heading and dialog label
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > rendering > renders one row per entry with labels, metadata, and select labels
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > rendering > renders skeleton rows while loading and marks the body busy
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > rendering > renders the empty state with an upload action
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > rendering > hides the header and empty-state upload affordances when uploadEnabled is false
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > rendering > hides per-row upload affordances when uploadEnabled is false
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > rendering > hides delete controls when deleteEnabled is false
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > selection > toggles a single entry and emits selection and count
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > selection > selects and clears every entry from the select-all control
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > selection > shows the select-all control as indeterminate for a partial selection
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > selection > clears the selection from the clear action
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > selection > ignores selected ids that are not in the entry list
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > close behaviour > closes from the close button
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > close behaviour > closes from the Done action and the backdrop
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > close behaviour > closes on Escape
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > close behaviour > closes on an outside document click and stays open on an inside click
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > close behaviour > does not emit close signals while already closed
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > delete > removes an entry, drops it from the selection, and emits changes
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > delete > removes through the injected source before updating the list
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > delete > keeps the entry and clears the deleting state when removal fails
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > delete > ignores delete requests while deleteEnabled is false
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > upload > opens the file picker from the header and empty state
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > upload > does not open the file picker when uploadEnabled is false
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > upload > keeps the row entry id when queueing a per-row upload
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > upload > transitions a queued upload through uploading to done
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > upload > marks a failed upload as an error and allows dismissing it
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > sources compatibility and injected source > maps legacy sources to entries without mutating the source token
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > sources compatibility and injected source > loads entries from the injected source when no entries or sources are given
Proof: run unit | ✓ DcfChatKnowledgeBaseSelectorComponent > sources compatibility and injected source > clears loading and renders the empty state when the source fails

**C62** - No jest API remains in the family specs, no test is skipped, the test count did not drop and the exclusion entries of the family are gone (AC 12)
Proof: `S=src/agent/components/chat-composer/chat-composer.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 18 || { echo "spec chat-composer"; exit 1; }; ! grep -q "components/chat-composer/" angular.json tsconfig.spec.json; S=src/agent/components/chat-attachment-input/chat-attachment-input.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 19 || { echo "spec chat-attachment-input"; exit 1; }; ! grep -q "components/chat-attachment-input/" angular.json tsconfig.spec.json; S=src/agent/components/chat-attachment-part/chat-attachment-part.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 10 || { echo "spec chat-attachment-part"; exit 1; }; ! grep -q "components/chat-attachment-part/" angular.json tsconfig.spec.json; S=src/agent/components/chat-attachment-preview/chat-attachment-preview.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 18 || { echo "spec chat-attachment-preview"; exit 1; }; ! grep -q "components/chat-attachment-preview/" angular.json tsconfig.spec.json; S=src/agent/components/chat-slash-commands/chat-slash-commands.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 15 || { echo "spec chat-slash-commands"; exit 1; }; ! grep -q "components/chat-slash-commands/" angular.json tsconfig.spec.json; S=src/agent/components/chat-suggestion-dialog/chat-suggestion-dialog.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 13 || { echo "spec chat-suggestion-dialog"; exit 1; }; ! grep -q "components/chat-suggestion-dialog/" angular.json tsconfig.spec.json; S=src/agent/components/chat-model-selector/chat-model-selector.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 14 || { echo "spec chat-model-selector"; exit 1; }; ! grep -q "components/chat-model-selector/" angular.json tsconfig.spec.json; S=src/agent/components/chat-visibility-selector/chat-visibility-selector.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 11 || { echo "spec chat-visibility-selector"; exit 1; }; ! grep -q "components/chat-visibility-selector/" angular.json tsconfig.spec.json; S=src/agent/components/chat-knowledge-base-selector/chat-knowledge-base-selector.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 31 || { echo "spec chat-knowledge-base-selector"; exit 1; }; ! grep -q "components/chat-knowledge-base-selector/" angular.json tsconfig.spec.json; ! grep -q 'src/agent/\*\*/\*.spec.ts' angular.json tsconfig.spec.json`

**C63** - `src/stories/chat-composer.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (defaultState, withDraft, running, disabled, keepsDraft) (AC 13)
Proof: `F=src/stories/chat-composer.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in defaultState withDraft running disabled keepsDraft; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C64** - `src/stories/chat-attachment-input.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (defaultState, imagesOnly, singleFile, disabled) (AC 13)
Proof: `F=src/stories/chat-attachment-input.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in defaultState imagesOnly singleFile disabled; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C65** - `src/stories/chat-attachment-part.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (image, text, fallbackFile, imageWithoutUrl) (AC 13)
Proof: `F=src/stories/chat-attachment-part.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in image text fallbackFile imageWithoutUrl; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C66** - `src/stories/chat-attachment-preview.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (defaultState, imagesOnly, textOnly, empty) (AC 13)
Proof: `F=src/stories/chat-attachment-preview.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in defaultState imagesOnly textOnly empty; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C67** - `src/stories/chat-slash-commands.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (defaultState, filtered, emptyResults, closed) (AC 13)
Proof: `F=src/stories/chat-slash-commands.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in defaultState filtered emptyResults closed; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C68** - `src/stories/chat-suggestion-dialog.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (openSuggestion, customCopy) (AC 13)
Proof: `F=src/stories/chat-suggestion-dialog.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in openSuggestion customCopy; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C69** - `src/stories/chat-model-selector.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (defaultState, noSelection, noModels) (AC 13)
Proof: `F=src/stories/chat-model-selector.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in defaultState noSelection noModels; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C70** - `src/stories/chat-visibility-selector.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (privateConversation, sharedConversation, disabled) (AC 13)
Proof: `F=src/stories/chat-visibility-selector.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in privateConversation sharedConversation disabled; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C71** - `src/stories/chat-knowledge-base-selector.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (documents, preselected, loading, empty, sourcesCompatibility, readOnly, closed) (AC 13)
Proof: `F=src/stories/chat-knowledge-base-selector.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in documents preselected loading empty sourcesCompatibility readOnly closed; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C72** - Each component has a README of 40 to 120 lines and the entry README lists the family with the new class names (AC 14)
Proof: `for f in chat-composer chat-attachment-input chat-attachment-part chat-attachment-preview chat-slash-commands chat-suggestion-dialog chat-model-selector chat-visibility-selector chat-knowledge-base-selector; do n=$(wc -l < src/agent/components/$f/README.md); test $n -ge 40 && test $n -le 120 || { echo "README size $f"; exit 1; }; done; for n in DcfChatComposerComponent DcfChatAttachmentInputComponent DcfChatAttachmentPartComponent DcfChatAttachmentPreviewComponent DcfChatSlashCommandsComponent DcfChatSuggestionDialogComponent DcfChatModelSelectorComponent DcfChatVisibilitySelectorComponent DcfChatKnowledgeBaseSelectorComponent; do grep -q "$n" src/agent/README.md || { echo "entry README misses $n"; exit 1; }; done`

**C73** - The build gates pass and `dist/lib` exposes `./agent` (AC 15)
Proof: `npx tsc -p tsconfig.spec.json --noEmit && npm run lint && npm run build:lib && node -e "const p=require('./dist/lib/package.json'); if(!p.exports['./agent']) process.exit(1)"`
Proof: `NO_COLOR=1 npx ng test app --watch=false`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| components (9) | chat-composer C4 · chat-attachment-input C5 · chat-attachment-part C6 · chat-attachment-preview C7 · chat-slash-commands C8 · chat-suggestion-dialog C9 · chat-model-selector C10 · chat-visibility-selector C11 · chat-knowledge-base-selector C12 | - |
| generic obligations per component (8) | signals C4 · root class C4 · slots C15 · computed style C15 · dark palette C24 · library components C34 · accessible names C44 · focus and target size C44 | - |
| components with upstream tests (9) | chat-composer C53 · chat-attachment-input C54 · chat-attachment-part C55 · chat-attachment-preview C56 · chat-slash-commands C57 · chat-suggestion-dialog C58 · chat-model-selector C59 · chat-visibility-selector C60 · chat-knowledge-base-selector C61 | - |
| components with upstream stories (9) | chat-composer C63 · chat-attachment-input C64 · chat-attachment-part C65 · chat-attachment-preview C66 · chat-slash-commands C67 · chat-suggestion-dialog C68 · chat-model-selector C69 · chat-visibility-selector C70 · chat-knowledge-base-selector C71 | - |
| acceptance criteria (15) | AC1 C1 · AC2 C2 · AC3 C3 · AC4 C13 · AC5 C14 · AC6 C15 · AC7 C15 · AC8 C24 · AC9 C33 · AC10 C43 · AC11 C44 · AC12 C62 · AC13 C63 · AC14 C72 · AC15 C73 | - |

## Swept

- validation: n/a - presentation components, inputs are rendered as text
- failure modes: n/a - no I/O in the family
- idempotency: n/a - stateless rendering
- authorization: n/a - client components
- concurrency: n/a - synchronous rendering
- data lifecycle: n/a - no stored data
- dependency failure: n/a - no remote dependency
- state transitions: C13 (theme state slots)
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** none
- **Dispatched:** none yet
- **Boundary:** none yet
- **Abandoned:** none
- **Walked:** n/a - no capture binds
