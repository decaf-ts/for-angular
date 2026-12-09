# Agent artifacts family checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/agent/components/{chat-icon,chat-artifact,chat-artifact-console,chat-artifact-diff,chat-artifact-document,chat-artifact-editor,chat-artifact-skeleton,chat-artifact-toolbar,chat-artifact-version-footer}/*.spec.ts'`
Plan: `workdocs/ai/specs/components/upstream-112026/agent-artifacts/plan.md`

73 checks in 4 slices · 0 one-way doors · 0 open

## Checks

### S1 - structure and contract

**C1** - Every rebuilt class and theme is exported and no old class name remains (AC 1)
Proof: `for n in DcfChatIconComponent DcfChatArtifactComponent DcfChatArtifactConsoleComponent DcfChatArtifactDiffComponent DcfChatArtifactDocumentComponent DcfChatArtifactEditorComponent DcfChatArtifactSkeletonComponent DcfChatArtifactToolbarComponent DcfChatArtifactVersionFooterComponent; do grep -rqE "export class $n\b" src/agent/components || { echo "missing $n"; exit 1; }; done; for f in chat-icon chat-artifact chat-artifact-console chat-artifact-diff chat-artifact-document chat-artifact-editor chat-artifact-skeleton chat-artifact-toolbar chat-artifact-version-footer; do grep -q "components/$f/theme" src/agent/index.ts || { echo "theme not exported $f"; exit 1; }; done; ! grep -rnE "\b(ChatIconComponent|ChatArtifactComponent|ChatArtifactConsoleComponent|ChatArtifactDiffComponent|ChatArtifactDocumentComponent|ChatArtifactEditorComponent|ChatArtifactSkeletonComponent|ChatArtifactToolbarComponent|ChatArtifactVersionFooterComponent)\b" src --include=*.ts --include=*.html --include=*.md | grep -v "Dcf\w*"`

**C2** - Each folder holds only the contract files plus its pre-existing helpers (AC 2)
Proof: `for f in chat-icon chat-artifact chat-artifact-console chat-artifact-diff chat-artifact-document chat-artifact-editor chat-artifact-skeleton chat-artifact-toolbar chat-artifact-version-footer; do D=src/agent/components/$f; for e in component.ts component.html component.scss component.spec.ts; do test -f $D/$f.$e || { echo "missing $f.$e"; exit 1; }; done; test -f $D/theme.ts && test -f $D/README.md || { echo "missing theme or README $f"; exit 1; }; grep -q templateUrl $D/$f.component.ts && grep -q styleUrl $D/$f.component.ts && grep -q CommonModule $D/$f.component.ts && ! grep -qE '^\s*host:' $D/$f.component.ts && ! grep -qE '@(Input|Output)\(' $D/$f.component.ts || { echo "contract $f"; exit 1; }; done`

**C3** - Class, selector, @Dynamic, OnPush and the signals API are in place for every component (AC 3)
Proof: `F=src/agent/components/chat-icon/chat-icon.component.ts; grep -q "export class DcfChatIconComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-icon['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-icon"; exit 1; }; F=src/agent/components/chat-artifact/chat-artifact.component.ts; grep -q "export class DcfChatArtifactComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-artifact['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-artifact"; exit 1; }; F=src/agent/components/chat-artifact-console/chat-artifact-console.component.ts; grep -q "export class DcfChatArtifactConsoleComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-artifact-console['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-artifact-console"; exit 1; }; F=src/agent/components/chat-artifact-diff/chat-artifact-diff.component.ts; grep -q "export class DcfChatArtifactDiffComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-artifact-diff['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-artifact-diff"; exit 1; }; F=src/agent/components/chat-artifact-document/chat-artifact-document.component.ts; grep -q "export class DcfChatArtifactDocumentComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-artifact-document['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-artifact-document"; exit 1; }; F=src/agent/components/chat-artifact-editor/chat-artifact-editor.component.ts; grep -q "export class DcfChatArtifactEditorComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-artifact-editor['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-artifact-editor"; exit 1; }; F=src/agent/components/chat-artifact-skeleton/chat-artifact-skeleton.component.ts; grep -q "export class DcfChatArtifactSkeletonComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-artifact-skeleton['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-artifact-skeleton"; exit 1; }; F=src/agent/components/chat-artifact-toolbar/chat-artifact-toolbar.component.ts; grep -q "export class DcfChatArtifactToolbarComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-artifact-toolbar['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-artifact-toolbar"; exit 1; }; F=src/agent/components/chat-artifact-version-footer/chat-artifact-version-footer.component.ts; grep -q "export class DcfChatArtifactVersionFooterComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-artifact-version-footer['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-artifact-version-footer"; exit 1; }`

**C4** - `DcfChatIconComponent` exposes its API as signals (name, size, strokeWidth, title) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatIconComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatIconComponent > joins the theme root classes with the caller className in elementClass

**C5** - `DcfChatArtifactComponent` exposes its API as signals (title, kind, visibility, streaming, content, imageAlt, closable, close) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatArtifactComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatArtifactComponent > joins the theme root classes with the caller className in elementClass

**C6** - `DcfChatArtifactConsoleComponent` exposes its API as signals (rows, title, initialHeight, minHeight, maxHeight, resizable, showClear, heightChange, cleared) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > joins the theme root classes with the caller className in elementClass

**C7** - `DcfChatArtifactDiffComponent` exposes its API as signals (previous, current, mode, showToggle, modeChange) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatArtifactDiffComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatArtifactDiffComponent > joins the theme root classes with the caller className in elementClass

**C8** - `DcfChatArtifactDocumentComponent` exposes its API as signals (status, documentId, document, loader, error, toolName, loaded, failed, reloadRequested) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > joins the theme root classes with the caller className in elementClass

**C9** - `DcfChatArtifactEditorComponent` exposes its API as signals (kind, content, language, editable, src, imageAlt, placeholder, ariaLabel, contentChange) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatArtifactEditorComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatArtifactEditorComponent > joins the theme root classes with the caller className in elementClass

**C10** - `DcfChatArtifactSkeletonComponent` exposes its API as signals (variant, lines, label) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatArtifactSkeletonComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatArtifactSkeletonComponent > joins the theme root classes with the caller className in elementClass

**C11** - `DcfChatArtifactToolbarComponent` exposes its API as signals (tools, selected, disabled, toolSelected) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatArtifactToolbarComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatArtifactToolbarComponent > joins the theme root classes with the caller className in elementClass

**C12** - `DcfChatArtifactVersionFooterComponent` exposes its API as signals (currentVersion, totalVersions, versions, versionChange) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatArtifactVersionFooterComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatArtifactVersionFooterComponent > joins the theme root classes with the caller className in elementClass

**C13** - The family imports the root lib through the package and never by relative path (AC 4)
Proof: `! grep -rnE "from '(\.\./)+(lib|shared|services|engine|pipes|directives)" src/agent/components/chat-icon src/agent/components/chat-artifact src/agent/components/chat-artifact-console src/agent/components/chat-artifact-diff src/agent/components/chat-artifact-document src/agent/components/chat-artifact-editor src/agent/components/chat-artifact-skeleton src/agent/components/chat-artifact-toolbar src/agent/components/chat-artifact-version-footer && grep -rq "from '@decaf-ts/for-angular'" src/agent/components/chat-icon src/agent/components/chat-artifact src/agent/components/chat-artifact-console src/agent/components/chat-artifact-diff src/agent/components/chat-artifact-document src/agent/components/chat-artifact-editor src/agent/components/chat-artifact-skeleton src/agent/components/chat-artifact-toolbar src/agent/components/chat-artifact-version-footer`

### S2 - theme and styling

**C14** - Every component has `I<Name>Theme` and `<name>Theme` declared as const satisfies and the class holds logic only (AC 5)
Proof: `T=src/agent/components/chat-icon/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-icon"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-icon/chat-icon.component.html || { echo "inline classes chat-icon"; exit 1; }; T=src/agent/components/chat-artifact/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-artifact"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-artifact/chat-artifact.component.html || { echo "inline classes chat-artifact"; exit 1; }; T=src/agent/components/chat-artifact-console/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-artifact-console"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-artifact-console/chat-artifact-console.component.html || { echo "inline classes chat-artifact-console"; exit 1; }; T=src/agent/components/chat-artifact-diff/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-artifact-diff"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-artifact-diff/chat-artifact-diff.component.html || { echo "inline classes chat-artifact-diff"; exit 1; }; T=src/agent/components/chat-artifact-document/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-artifact-document"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-artifact-document/chat-artifact-document.component.html || { echo "inline classes chat-artifact-document"; exit 1; }; T=src/agent/components/chat-artifact-editor/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-artifact-editor"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-artifact-editor/chat-artifact-editor.component.html || { echo "inline classes chat-artifact-editor"; exit 1; }; T=src/agent/components/chat-artifact-skeleton/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-artifact-skeleton"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-artifact-skeleton/chat-artifact-skeleton.component.html || { echo "inline classes chat-artifact-skeleton"; exit 1; }; T=src/agent/components/chat-artifact-toolbar/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-artifact-toolbar"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-artifact-toolbar/chat-artifact-toolbar.component.html || { echo "inline classes chat-artifact-toolbar"; exit 1; }; T=src/agent/components/chat-artifact-version-footer/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-artifact-version-footer"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-artifact-version-footer/chat-artifact-version-footer.component.html || { echo "inline classes chat-artifact-version-footer"; exit 1; }`

**C15** - `DcfChatIconComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatIconComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatIconComponent > keeps one state class over its base slot in computed style with core.css loaded

**C16** - `DcfChatArtifactComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatArtifactComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatArtifactComponent > keeps one state class over its base slot in computed style with core.css loaded

**C17** - `DcfChatArtifactConsoleComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > keeps one state class over its base slot in computed style with core.css loaded

**C18** - `DcfChatArtifactDiffComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatArtifactDiffComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatArtifactDiffComponent > keeps one state class over its base slot in computed style with core.css loaded

**C19** - `DcfChatArtifactDocumentComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > keeps one state class over its base slot in computed style with core.css loaded

**C20** - `DcfChatArtifactEditorComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatArtifactEditorComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatArtifactEditorComponent > keeps one state class over its base slot in computed style with core.css loaded

**C21** - `DcfChatArtifactSkeletonComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatArtifactSkeletonComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatArtifactSkeletonComponent > keeps one state class over its base slot in computed style with core.css loaded

**C22** - `DcfChatArtifactToolbarComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatArtifactToolbarComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatArtifactToolbarComponent > keeps one state class over its base slot in computed style with core.css loaded

**C23** - `DcfChatArtifactVersionFooterComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatArtifactVersionFooterComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatArtifactVersionFooterComponent > keeps one state class over its base slot in computed style with core.css loaded

**C24** - `DcfChatIconComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatIconComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C25** - `DcfChatArtifactComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatArtifactComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C26** - `DcfChatArtifactConsoleComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C27** - `DcfChatArtifactDiffComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatArtifactDiffComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C28** - `DcfChatArtifactDocumentComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C29** - `DcfChatArtifactEditorComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatArtifactEditorComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C30** - `DcfChatArtifactSkeletonComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatArtifactSkeletonComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C31** - `DcfChatArtifactToolbarComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatArtifactToolbarComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C32** - `DcfChatArtifactVersionFooterComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatArtifactVersionFooterComponent > receives the dark palette class and ignores it when enableDarkMode is false

### S3 - library components and accessibility

**C33** - No native control, hand-made spinner or empty state remains in the family templates (AC 9)
Proof: `! grep -rnE "<(button|select|input|textarea)\b" --include=*.html src/agent/components/chat-icon src/agent/components/chat-artifact src/agent/components/chat-artifact-console src/agent/components/chat-artifact-diff src/agent/components/chat-artifact-document src/agent/components/chat-artifact-editor src/agent/components/chat-artifact-skeleton src/agent/components/chat-artifact-toolbar src/agent/components/chat-artifact-version-footer`

**C34** - `DcfChatIconComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatIconComponent > renders library components for every control and state

**C35** - `DcfChatArtifactComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatArtifactComponent > renders library components for every control and state

**C36** - `DcfChatArtifactConsoleComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > renders library components for every control and state

**C37** - `DcfChatArtifactDiffComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatArtifactDiffComponent > renders library components for every control and state

**C38** - `DcfChatArtifactDocumentComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > renders library components for every control and state

**C39** - `DcfChatArtifactEditorComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatArtifactEditorComponent > renders library components for every control and state

**C40** - `DcfChatArtifactSkeletonComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatArtifactSkeletonComponent > renders library components for every control and state

**C41** - `DcfChatArtifactToolbarComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatArtifactToolbarComponent > renders library components for every control and state

**C42** - `DcfChatArtifactVersionFooterComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatArtifactVersionFooterComponent > renders library components for every control and state

**C43** - The `en` and `pt` catalogs carry the same `component.agent.<name>` key set for every component (AC 10)
Proof: `node -e "const k=l=>Object.keys(require('./src/lib/i18n/data/'+l+'.json').component?.agent||{}).sort().join(); const e=k('en'); if(!e||e!==k('pt')) process.exit(1); for (const n of ['icon', 'artifact', 'artifact_console', 'artifact_diff', 'artifact_document', 'artifact_editor', 'artifact_skeleton', 'artifact_toolbar', 'artifact_version_footer']) { const o=require('./src/lib/i18n/data/en.json').component.agent; if(!Object.keys(o).some(x=>x===n||x.startsWith(n))) { console.error('no keys for '+n); process.exit(1);} }"`

**C44** - `DcfChatIconComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatIconComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatIconComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C45** - `DcfChatArtifactComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatArtifactComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatArtifactComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C46** - `DcfChatArtifactConsoleComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C47** - `DcfChatArtifactDiffComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatArtifactDiffComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatArtifactDiffComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C48** - `DcfChatArtifactDocumentComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C49** - `DcfChatArtifactEditorComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatArtifactEditorComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatArtifactEditorComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C50** - `DcfChatArtifactSkeletonComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatArtifactSkeletonComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatArtifactSkeletonComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C51** - `DcfChatArtifactToolbarComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatArtifactToolbarComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatArtifactToolbarComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C52** - `DcfChatArtifactVersionFooterComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatArtifactVersionFooterComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatArtifactVersionFooterComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

### S4 - behaviour preserved, stories and docs

**C53** - Every upstream test of `DcfChatIconComponent` runs as Vitest with its title kept (6 tests, AC 12)
Proof: run unit | ✓ DcfChatIconComponent > renders a non-empty glyph for every declared icon name
Proof: run unit | ✓ DcfChatIconComponent > binds size and strokeWidth to the svg attributes
Proof: run unit | ✓ DcfChatIconComponent > is decorative by default (aria-hidden, no role, no title)
Proof: run unit | ✓ DcfChatIconComponent > switches to role=img with a title element when a title is supplied
Proof: run unit | ✓ DcfChatIconComponent > adds the spin class for the loader icon only
Proof: run unit | ✓ DcfChatIconComponent > falls back to the info glyph for an unknown name

**C54** - Every upstream test of `DcfChatArtifactComponent` runs as Vitest with its title kept (7 tests, AC 12)
Proof: run unit | ✓ DcfChatArtifactComponent > renders the title, kind badge, and visibility indicator
Proof: run unit | ✓ DcfChatArtifactComponent > falls back to the untitled label
Proof: run unit | ✓ DcfChatArtifactComponent > renders text content with the streaming state and footer
Proof: run unit | ✓ DcfChatArtifactComponent > renders image artifacts as an image preview
Proof: run unit | ✓ DcfChatArtifactComponent > emits close when the close button is clicked
Proof: run unit | ✓ DcfChatArtifactComponent > hides the close button when closable is false
Proof: run unit | ✓ DcfChatArtifactComponent > projects the actions slot and the default body

**C55** - Every upstream test of `DcfChatArtifactConsoleComponent` runs as Vitest with its title kept (10 tests, AC 12)
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > renders the output rows in a live log region
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > renders the empty output state
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > applies the initial height with clamping
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > clamps heights to the configured bounds
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > resizes by dragging the handle and emits the new height
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > stops resizing after the pointer is released
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > never resizes outside the min/max bounds
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > supports keyboard resizing on the separator handle
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > emits cleared when the clear button is clicked
Proof: run unit | ✓ DcfChatArtifactConsoleComponent > hides the resize handle and clear action when not requested

**C56** - Every upstream test of `DcfChatArtifactDiffComponent` runs as Vitest with its title kept (12 tests, AC 12)
Proof: run unit | ✓ DcfChatArtifactDiffComponent > returns no rows for two empty texts
Proof: run unit | ✓ DcfChatArtifactDiffComponent > keeps identical lines as equal rows with both line numbers
Proof: run unit | ✓ DcfChatArtifactDiffComponent > pairs a replaced line as a changed row
Proof: run unit | ✓ DcfChatArtifactDiffComponent > detects pure additions and removals
Proof: run unit | ✓ DcfChatArtifactDiffComponent > numbers lines independently on each side
Proof: run unit | ✓ DcfChatArtifactDiffComponent > handles a non-trivial edit in the middle of the document
Proof: run unit | ✓ DcfChatArtifactDiffComponent > renders a side-by-side diff by default with stats
Proof: run unit | ✓ DcfChatArtifactDiffComponent > renders the no-changes state when content matches
Proof: run unit | ✓ DcfChatArtifactDiffComponent > marks changed side cells with the row kind
Proof: run unit | ✓ DcfChatArtifactDiffComponent > switches to inline mode when the mode toggle is clicked
Proof: run unit | ✓ DcfChatArtifactDiffComponent > honours a controlled inline mode and hides the toggle when disabled
Proof: run unit | ✓ DcfChatArtifactDiffComponent > renders screen-reader labels for added and removed lines

**C57** - Every upstream test of `DcfChatArtifactDocumentComponent` runs as Vitest with its title kept (10 tests, AC 12)
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > renders the tool-call placeholder while pending
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > renders the loading skeleton while the document is fetched
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > fetches a referenced document through the loader and emits it
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > does not refetch the same document id
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > renders a failed load and retries the loader
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > renders a directly supplied document without invoking a loader
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > truncates long previews
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > renders an image document preview
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > blocks an unsafe content image source and renders the empty state
Proof: run unit | ✓ DcfChatArtifactDocumentComponent > renders an error alert with an explicit error input

**C58** - Every upstream test of `DcfChatArtifactEditorComponent` runs as Vitest with its title kept (8 tests, AC 12)
Proof: run unit | ✓ DcfChatArtifactEditorComponent > renders the code editor for code artifacts and emits changes
Proof: run unit | ✓ DcfChatArtifactEditorComponent > uses the formula surface for prose and sheet artifacts
Proof: run unit | ✓ DcfChatArtifactEditorComponent > forwards placeholder and accessible label inputs to the editor
Proof: run unit | ✓ DcfChatArtifactEditorComponent > renders a static preview when not editable
Proof: run unit | ✓ DcfChatArtifactEditorComponent > renders an image artifact from the src input
Proof: run unit | ✓ DcfChatArtifactEditorComponent > accepts an image data URL from the content input
Proof: run unit | ✓ DcfChatArtifactEditorComponent > renders an empty image state when no usable source exists
Proof: run unit | ✓ DcfChatArtifactEditorComponent > labels the section and shows the kind

**C59** - Every upstream test of `DcfChatArtifactSkeletonComponent` runs as Vitest with its title kept (5 tests, AC 12)
Proof: run unit | ✓ DcfChatArtifactSkeletonComponent > renders the full-panel skeleton with a header and default four lines
Proof: run unit | ✓ DcfChatArtifactSkeletonComponent > honours the requested number of lines
Proof: run unit | ✓ DcfChatArtifactSkeletonComponent > clamps non-positive line counts to one
Proof: run unit | ✓ DcfChatArtifactSkeletonComponent > renders the inline variant with its label
Proof: run unit | ✓ DcfChatArtifactSkeletonComponent > lets callers override the accessible label

**C60** - Every upstream test of `DcfChatArtifactToolbarComponent` runs as Vitest with its title kept (6 tests, AC 12)
Proof: run unit | ✓ DcfChatArtifactToolbarComponent > renders the default per-kind tools inside a labelled toolbar
Proof: run unit | ✓ DcfChatArtifactToolbarComponent > exposes the default tool inventory
Proof: run unit | ✓ DcfChatArtifactToolbarComponent > reflects the controlled selected tool with aria-pressed
Proof: run unit | ✓ DcfChatArtifactToolbarComponent > selects a tool and emits its kind
Proof: run unit | ✓ DcfChatArtifactToolbarComponent > does not select when disabled
Proof: run unit | ✓ DcfChatArtifactToolbarComponent > honours per-tool disabled flags and custom labels

**C61** - Every upstream test of `DcfChatArtifactVersionFooterComponent` runs as Vitest with its title kept (7 tests, AC 12)
Proof: run unit | ✓ DcfChatArtifactVersionFooterComponent > renders the current position inside a labelled navigation footer
Proof: run unit | ✓ DcfChatArtifactVersionFooterComponent > disables older navigation on the first version
Proof: run unit | ✓ DcfChatArtifactVersionFooterComponent > disables newer navigation on the latest version
Proof: run unit | ✓ DcfChatArtifactVersionFooterComponent > emits the older and newer versions
Proof: run unit | ✓ DcfChatArtifactVersionFooterComponent > does not emit when navigation is disabled
Proof: run unit | ✓ DcfChatArtifactVersionFooterComponent > clamps out-of-range versions to the available window
Proof: run unit | ✓ DcfChatArtifactVersionFooterComponent > derives the total and label from a version list

**C62** - No jest API remains in the family specs, no test is skipped, the test count did not drop and the exclusion entries of the family are gone (AC 12)
Proof: `S=src/agent/components/chat-icon/chat-icon.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 6 || { echo "spec chat-icon"; exit 1; }; ! grep -q "components/chat-icon/" angular.json tsconfig.spec.json; S=src/agent/components/chat-artifact/chat-artifact.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 7 || { echo "spec chat-artifact"; exit 1; }; ! grep -q "components/chat-artifact/" angular.json tsconfig.spec.json; S=src/agent/components/chat-artifact-console/chat-artifact-console.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 10 || { echo "spec chat-artifact-console"; exit 1; }; ! grep -q "components/chat-artifact-console/" angular.json tsconfig.spec.json; S=src/agent/components/chat-artifact-diff/chat-artifact-diff.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 12 || { echo "spec chat-artifact-diff"; exit 1; }; ! grep -q "components/chat-artifact-diff/" angular.json tsconfig.spec.json; S=src/agent/components/chat-artifact-document/chat-artifact-document.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 10 || { echo "spec chat-artifact-document"; exit 1; }; ! grep -q "components/chat-artifact-document/" angular.json tsconfig.spec.json; S=src/agent/components/chat-artifact-editor/chat-artifact-editor.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 8 || { echo "spec chat-artifact-editor"; exit 1; }; ! grep -q "components/chat-artifact-editor/" angular.json tsconfig.spec.json; S=src/agent/components/chat-artifact-skeleton/chat-artifact-skeleton.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 5 || { echo "spec chat-artifact-skeleton"; exit 1; }; ! grep -q "components/chat-artifact-skeleton/" angular.json tsconfig.spec.json; S=src/agent/components/chat-artifact-toolbar/chat-artifact-toolbar.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 6 || { echo "spec chat-artifact-toolbar"; exit 1; }; ! grep -q "components/chat-artifact-toolbar/" angular.json tsconfig.spec.json; S=src/agent/components/chat-artifact-version-footer/chat-artifact-version-footer.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 7 || { echo "spec chat-artifact-version-footer"; exit 1; }; ! grep -q "components/chat-artifact-version-footer/" angular.json tsconfig.spec.json; ! grep -q 'src/agent/\*\*/\*.spec.ts' angular.json tsconfig.spec.json`

**C63** - `src/stories/chat-icon.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (bot, user, attachment, loader, labelled) (AC 13)
Proof: `F=src/stories/chat-icon.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in bot user attachment loader labelled; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C64** - `src/stories/chat-artifact.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (textArtifact, codeArtifact, streamingArtifact, sharedImageArtifact, publicSheet) (AC 13)
Proof: `F=src/stories/chat-artifact.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in textArtifact codeArtifact streamingArtifact sharedImageArtifact publicSheet; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C65** - `src/stories/chat-artifact-console.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (output, empty, tallConsole, fixedHeight, errorsOnly) (AC 13)
Proof: `F=src/stories/chat-artifact-console.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in output empty tallConsole fixedHeight errorsOnly; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C66** - `src/stories/chat-artifact-diff.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (sideBySide, inline, unchanged, longDocument, withoutToggle) (AC 13)
Proof: `F=src/stories/chat-artifact-diff.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in sideBySide inline unchanged longDocument withoutToggle; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C67** - `src/stories/chat-artifact-document.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (fetched, pendingToolCall, loading, resultPreview, failed, imageDocument) (AC 13)
Proof: `F=src/stories/chat-artifact-document.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in fetched pendingToolCall loading resultPreview failed imageDocument; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C68** - `src/stories/chat-artifact-editor.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (codeEditor, textEditor, sheetEditor, readOnly, imageEditor, emptyImage) (AC 13)
Proof: `F=src/stories/chat-artifact-editor.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in codeEditor textEditor sheetEditor readOnly imageEditor emptyImage; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C69** - `src/stories/chat-artifact-skeleton.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (fullPanel, inline, longDocument, customLabel) (AC 13)
Proof: `F=src/stories/chat-artifact-skeleton.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in fullPanel inline longDocument customLabel; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C70** - `src/stories/chat-artifact-toolbar.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (allTools, codeSelected, imageSelected, disabled, customTools) (AC 13)
Proof: `F=src/stories/chat-artifact-toolbar.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in allTools codeSelected imageSelected disabled customTools; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C71** - `src/stories/chat-artifact-version-footer.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (middleVersion, firstVersion, latestVersion, singleVersion, labelledVersions) (AC 13)
Proof: `F=src/stories/chat-artifact-version-footer.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in middleVersion firstVersion latestVersion singleVersion labelledVersions; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C72** - Each component has a README of 40 to 120 lines and the entry README lists the family with the new class names (AC 14)
Proof: `for f in chat-icon chat-artifact chat-artifact-console chat-artifact-diff chat-artifact-document chat-artifact-editor chat-artifact-skeleton chat-artifact-toolbar chat-artifact-version-footer; do n=$(wc -l < src/agent/components/$f/README.md); test $n -ge 40 && test $n -le 120 || { echo "README size $f"; exit 1; }; done; for n in DcfChatIconComponent DcfChatArtifactComponent DcfChatArtifactConsoleComponent DcfChatArtifactDiffComponent DcfChatArtifactDocumentComponent DcfChatArtifactEditorComponent DcfChatArtifactSkeletonComponent DcfChatArtifactToolbarComponent DcfChatArtifactVersionFooterComponent; do grep -q "$n" src/agent/README.md || { echo "entry README misses $n"; exit 1; }; done`

**C73** - The build gates pass and `dist/lib` exposes `./agent` (AC 15)
Proof: `npx tsc -p tsconfig.spec.json --noEmit && npm run lint && npm run build:lib && node -e "const p=require('./dist/lib/package.json'); if(!p.exports['./agent']) process.exit(1)"`
Proof: `NO_COLOR=1 npx ng test app --watch=false`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| components (9) | chat-icon C4 · chat-artifact C5 · chat-artifact-console C6 · chat-artifact-diff C7 · chat-artifact-document C8 · chat-artifact-editor C9 · chat-artifact-skeleton C10 · chat-artifact-toolbar C11 · chat-artifact-version-footer C12 | - |
| generic obligations per component (8) | signals C4 · root class C4 · slots C15 · computed style C15 · dark palette C24 · library components C34 · accessible names C44 · focus and target size C44 | - |
| components with upstream tests (9) | chat-icon C53 · chat-artifact C54 · chat-artifact-console C55 · chat-artifact-diff C56 · chat-artifact-document C57 · chat-artifact-editor C58 · chat-artifact-skeleton C59 · chat-artifact-toolbar C60 · chat-artifact-version-footer C61 | - |
| components with upstream stories (9) | chat-icon C63 · chat-artifact C64 · chat-artifact-console C65 · chat-artifact-diff C66 · chat-artifact-document C67 · chat-artifact-editor C68 · chat-artifact-skeleton C69 · chat-artifact-toolbar C70 · chat-artifact-version-footer C71 | - |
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
