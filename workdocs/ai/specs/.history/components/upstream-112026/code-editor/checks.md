# Code editor checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/components/code-editor/*.spec.ts'`
Plan: `workdocs/ai/specs/components/upstream-112026/code-editor/plan.md`

19 checks in 4 slices · 2 one-way doors · 0 open

## Checks

### S1 - structure and contract

**C1** - `DcfCodeEditorComponent` (selector `ngx-decaf-code-editor`, `@Dynamic()`, OnPush, `IDecafComponent`) and `codeEditorTheme`, `ICodeEditorTheme`, `CodeEditorMode` are exported; no upstream names remain in `src/code-editor/**` (AC 1)
Proof: `grep -q "selector: 'ngx-decaf-code-editor'" src/code-editor/components/code-editor/code-editor.component.ts && grep -q '@Dynamic()' src/code-editor/components/code-editor/code-editor.component.ts && grep -q 'ChangeDetectionStrategy.OnPush' src/code-editor/components/code-editor/code-editor.component.ts && grep -q 'IDecafComponent' src/code-editor/components/code-editor/code-editor.component.ts && grep -q 'code-editor/theme' src/code-editor/public-api.ts && grep -q 'export const codeEditorTheme' src/code-editor/components/code-editor/theme.ts && grep -q 'export interface ICodeEditorTheme' src/code-editor/components/code-editor/theme.ts && grep -q 'export type CodeEditorMode' src/code-editor/components/code-editor/theme.ts && ! grep -rnP '(?<![\w-])(CodeEditorComponent|app-code-editor)\b' src/code-editor`

**C2** - The folder holds exactly the six contract files; templateUrl/styleUrl, no inline template/styles, no decorator-style inputs, no Ionic, `CommonModule` imported (AC 2)
Proof: `test "$(ls src/code-editor/components/code-editor | LC_ALL=C sort | tr '\n' ' ')" = "README.md code-editor.component.html code-editor.component.scss code-editor.component.spec.ts code-editor.component.ts theme.ts " && F=src/code-editor/components/code-editor/code-editor.component.ts && grep -q "templateUrl: './code-editor.component.html'" $F && grep -q "styleUrl: './code-editor.component.scss'" $F && ! grep -nE "^\s*(template|styles):|@Input|@Output|@ViewChild|EventEmitter|@ionic/angular" $F && grep -q 'CommonModule' $F`

**C3** - Signal members `mode`, `placeholder`, `ariaLabel`, model `code`, and `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass` (AC 3, 14)
Proof: run unit | ✓ DcfCodeEditorComponent > exposes the IDecafComponent contract members as signals
Proof: run unit | ✓ DcfCodeEditorComponent > joins the theme host classes with the caller className in elementClass

**C4** - Root imports use the package path and CodeMirror stays lazy (AC 4)
Proof: `F=src/code-editor/components/code-editor/code-editor.component.ts && ! grep -nE "from '\.\./\.\./\.\./lib|from '\.\./\.\./\.\./\.\./lib|from '(\.\./)+(shared|services|engine|pipes)" $F && grep -q "from '@decaf-ts/for-angular'" $F && ! grep -nE "^import .* from '@codemirror" $F && grep -q "import('@codemirror/state')" $F`

### S2 - behaviour preserved from upstream

**C5** - Defaults, mounts a real `.cm-editor`, seeds from `code` (AC 5)
Proof: run unit | ✓ DcfCodeEditorComponent > defaults to code mode with an empty document
Proof: run unit | ✓ DcfCodeEditorComponent > mounts a real CodeMirror editor into the host
Proof: run unit | ✓ DcfCodeEditorComponent > seeds the editor with the initial code input

**C6** - Code mode shows line numbers and lint gutter; formula mode neither; the formula host slot only in formula mode (AC 6)
Proof: run unit | ✓ DcfCodeEditorComponent > adds line numbers and the lint gutter in code mode
Proof: run unit | ✓ DcfCodeEditorComponent > skips line numbers and the lint gutter in formula mode
Proof: run unit | ✓ DcfCodeEditorComponent > marks the host as formula in formula mode only

**C7** - Edits emit the full document; a changed `code` input updates the view; an echo of the emitted value dispatches nothing (AC 7)
Proof: run unit | ✓ DcfCodeEditorComponent > emits codeChange when the document changes in the editor
Proof: run unit | ✓ DcfCodeEditorComponent > syncs a changed code input into the existing editor view
Proof: run unit | ✓ DcfCodeEditorComponent > does not dispatch an echo of its own emission

**C8** - `return $input.value * ;` yields a `Syntax:` diagnostic; empty or whitespace yields none (AC 8)
Proof: run unit | ✓ DcfCodeEditorComponent > reports a Syntax diagnostic for invalid code
Proof: run unit | ✓ DcfCodeEditorComponent > reports no diagnostic for empty or whitespace code

**C9** - Fallback textarea renders (1 row auto-grow in formula, 8 rows in code) and emits `codeChange` (AC 9)
Proof: run unit | ✓ DcfCodeEditorComponent > renders the textarea fallback when CodeMirror cannot load
Proof: run unit | ✓ DcfCodeEditorComponent > sizes the fallback by mode
Proof: run unit | ✓ DcfCodeEditorComponent > emits codeChange from the textarea fallback

**C10** - Destroy never throws, mounted or not (AC 10)
Proof: run unit | ✓ DcfCodeEditorComponent > destroys the editor view without throwing when never mounted
Proof: run unit | ✓ DcfCodeEditorComponent > destroys the mounted editor view on destroy

### S3 - our contracts

**C11** - Content element and fallback carry the `ariaLabel` or the translated default; both i18n keys exist (AC 11)
Proof: run unit | ✓ DcfCodeEditorComponent > names the editor content with the ariaLabel input
Proof: run unit | ✓ DcfCodeEditorComponent > names the editor content with the translated default
Proof: `node -e "for (const l of ['en','pt']) { const j=require('./src/lib/i18n/data/'+l+'.json'); if(!j.component?.code_editor?.aria_label) process.exit(1) }"`

**C12** - Dark theme in dark, default theme in light, live reconfigure, `enableDarkMode` false ignores the palette (AC 12)
Proof: run unit | ✓ DcfCodeEditorComponent > uses the One Dark theme while the palette is dark
Proof: run unit | ✓ DcfCodeEditorComponent > uses the default theme while the palette is light
Proof: run unit | ✓ DcfCodeEditorComponent > reconfigures the live view when the palette changes
Proof: run unit | ✓ DcfCodeEditorComponent > ignores the media service when enableDarkMode is false

**C13** - Every theme slot renders through the DOM (AC 13)
Proof: run unit | ✓ DcfCodeEditorComponent > renders every theme slot

### S4 - stories, docs, consumers, gates

**C14** - The story file exists with the canonical set and the four upstream stories (AC 15)
Proof: `F=src/stories/code-editor.stories.ts && grep -q "@decaf-ts/for-angular/code-editor" $F && grep -q "getStoryMeta" $F && grep -q "title: 'Components/Code Editor'" $F && for s in Default CodeWithSyntaxError Formula Empty CallerClasses DarkMode; do grep -q "export const $s" $F || { echo "missing $s"; exit 1; }; done`

**C15** - Component README (60-120 lines) and entry README use the new names (AC 16)
Proof: `R=src/code-editor/components/code-editor/README.md && n=$(wc -l < $R) && test $n -ge 60 && test $n -le 120 && grep -q 'ngx-decaf-code-editor' $R && grep -q 'ngx-decaf-code-editor\|DcfCodeEditorComponent' src/code-editor/README.md && ! grep -n 'app-code-editor\|CodeEditorComponent' src/code-editor/README.md | grep -v DcfCodeEditorComponent`

**C16** - `chat-artifact-editor` uses the new class and tag (AC 17; its Jest-era spec stays excluded and is converted by the agent spec, pendings P-001)
Proof: `grep -q 'DcfCodeEditorComponent' src/agent/components/chat-artifact-editor/chat-artifact-editor.component.ts && grep -q '<ngx-decaf-code-editor' src/agent/components/chat-artifact-editor/chat-artifact-editor.component.html && ! grep -rn 'app-code-editor' src/agent`

**C17** - The spec exclusion is gone and the spec runs (AC 18)
Proof: `! grep -n 'src/code-editor' angular.json tsconfig.spec.json`

**C18** - The full suite passes (AC 19)
Proof: `NO_COLOR=1 npx ng test app --watch=false`

**C19** - `dist/lib` exposes `./code-editor` with the component and the root fesm has none of it (AC 19)
Proof: `node -e "if(!require('./dist/lib/package.json').exports['./code-editor']) process.exit(1)" && grep -q DcfCodeEditorComponent dist/lib/fesm2022/decaf-ts-for-angular-code-editor.mjs && ! grep -l DcfCodeEditorComponent dist/lib/fesm2022/decaf-ts-for-angular.mjs`

**C20** - IF CodeMirror cannot load (the dynamic import of a `@codemirror/*` module rejects) THEN `showFallback` becomes true without any manual set (Verifier finding 1)
Proof: run unit | ✓ DcfCodeEditorComponent > falls back to the textarea when a CodeMirror module fails to load

**C21** - The fallback textarea shows `code`, applies `placeholder` and takes its name from the `ariaLabel` input when set (findings 2)
Proof: run unit | ✓ DcfCodeEditorComponent > binds code, placeholder and ariaLabel on the fallback textarea

**C22** - Auto-grow (`field-sizing-content`) applies to the fallback only in formula mode and never in code mode (findings 3, 4)
Proof: run unit | ✓ DcfCodeEditorComponent > auto-grows the fallback in formula mode only
Proof: `! grep -rn 'dcf-code-editor-fallback--formula' src/code-editor`

**C23** - The default editor name follows a language switch: after `TranslateService` changes language the `.cm-content` aria-label updates (finding 5)
Proof: run unit | ✓ DcfCodeEditorComponent > updates the editor name when the language changes

**C24** - Switching `mode` after mount reconfigures the live view (gutters appear/disappear), and the dark palette toggles the dark class on the host (finding 7)
Proof: run unit | ✓ DcfCodeEditorComponent > reconfigures the live view when the mode changes
Proof: run unit | ✓ DcfCodeEditorComponent > toggles the dark palette class on the host with the media service

**C25** - The `chat-artifact-editor` diff against b61c10d is limited to the rename (no formatting-only changes) (finding 9)
Proof: `test "$(git diff -U0 b61c10d HEAD -- src/agent/components/chat-artifact-editor | grep -E '^[+-]' | grep -vE '^(\+\+\+|---)' | wc -l)" -le 16`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| signal members (10) | mode C3 · placeholder C3 · ariaLabel C3 · code C3 · className C3 · uid C3 · locale C3 · refreshing C3 · enableDarkMode C3 · elementClass C3 | - |
| upstream behaviours (6) | mount C5 · modes C6 · emit/sync/echo C7 · lint C8 · fallback C9 · destroy C10 | - |
| upstream stories (4) | code C14 · codeWithSyntaxError C14 · formula C14 · empty C14 | - |
| theme slots (4) | host C13 · host formula C13 · fallback C13 · fallback formula C22 | - |
| palette states (4) | dark C12 · light C12 · live change C12 · enableDarkMode false C12 | - |
| consumers (1) | chat-artifact-editor C16 | - |
| doors (2) | rename without alias C1 · code as model C3 | - |
| spec exclusions (2) | angular.json C17 · tsconfig.spec.json C17 | - |

## Swept

- validation: existing - the editor emits text; the consumer owns validation
- failure modes: C9 (CodeMirror load failure)
- idempotency: n/a - no retries
- authorization: n/a - client component
- concurrency: C7 (echo guard between parent input and editor emission)
- data lifecycle: C7 (code input round trips through the editor unchanged)
- dependency failure: C9
- state transitions: C6 C12 (mode and palette changes)
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** none
- **Dispatched:** Verifier at HEAD 3f26d1c (diff 7f8ae5d..3f26d1c)
- **Boundary:** C1-C19 closed at 3f26d1c; check_proofs 39 pass
- **Abandoned:** none
- **Walked:** n/a - no capture binds
