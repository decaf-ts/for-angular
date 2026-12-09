# ../components/upstream-112026/code-editor proofs

**HEAD**: 5214908
**Tree**: clean
**Shell**: /bin/sh
**Result**: 47 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `grep -q "selector: 'ngx-decaf-code-editor'" src/code-editor/components/code-editor/code-editor.component.ts &&` | pass |
| C2 | `test "$(ls src/code-editor/components/code-editor / LC_ALL=C sort / tr '\n' ' ')" = "README.md code-editor.com` | pass |
| C3 | `run unit / ✓ DcfCodeEditorComponent > exposes the IDecafComponent contract members as signals` | pass |
| C3 | `run unit / ✓ DcfCodeEditorComponent > joins the theme host classes with the caller className in elementClass` | pass |
| C4 | `F=src/code-editor/components/code-editor/code-editor.component.ts && ! grep -nE "from '\.\./\.\./\.\./lib/from` | pass |
| C5 | `run unit / ✓ DcfCodeEditorComponent > defaults to code mode with an empty document` | pass |
| C5 | `run unit / ✓ DcfCodeEditorComponent > mounts a real CodeMirror editor into the host` | pass |
| C5 | `run unit / ✓ DcfCodeEditorComponent > seeds the editor with the initial code input` | pass |
| C6 | `run unit / ✓ DcfCodeEditorComponent > adds line numbers and the lint gutter in code mode` | pass |
| C6 | `run unit / ✓ DcfCodeEditorComponent > skips line numbers and the lint gutter in formula mode` | pass |
| C6 | `run unit / ✓ DcfCodeEditorComponent > marks the host as formula in formula mode only` | pass |
| C7 | `run unit / ✓ DcfCodeEditorComponent > emits codeChange when the document changes in the editor` | pass |
| C7 | `run unit / ✓ DcfCodeEditorComponent > syncs a changed code input into the existing editor view` | pass |
| C7 | `run unit / ✓ DcfCodeEditorComponent > does not dispatch an echo of its own emission` | pass |
| C8 | `run unit / ✓ DcfCodeEditorComponent > reports a Syntax diagnostic for invalid code` | pass |
| C8 | `run unit / ✓ DcfCodeEditorComponent > reports no diagnostic for empty or whitespace code` | pass |
| C9 | `run unit / ✓ DcfCodeEditorComponent > renders the textarea fallback when CodeMirror cannot load` | pass |
| C9 | `run unit / ✓ DcfCodeEditorComponent > sizes the fallback by mode` | pass |
| C9 | `run unit / ✓ DcfCodeEditorComponent > emits codeChange from the textarea fallback` | pass |
| C10 | `run unit / ✓ DcfCodeEditorComponent > destroys the editor view without throwing when never mounted` | pass |
| C10 | `run unit / ✓ DcfCodeEditorComponent > destroys the mounted editor view on destroy` | pass |
| C11 | `run unit / ✓ DcfCodeEditorComponent > names the editor content with the ariaLabel input` | pass |
| C11 | `run unit / ✓ DcfCodeEditorComponent > names the editor content with the translated default` | pass |
| C11 | `node -e "for (const l of ['en','pt']) { const j=require('./src/lib/i18n/data/'+l+'.json'); if(!j.component?.co` | pass |
| C12 | `run unit / ✓ DcfCodeEditorComponent > uses the One Dark theme while the palette is dark` | pass |
| C12 | `run unit / ✓ DcfCodeEditorComponent > uses the default theme while the palette is light` | pass |
| C12 | `run unit / ✓ DcfCodeEditorComponent > reconfigures the live view when the palette changes` | pass |
| C12 | `run unit / ✓ DcfCodeEditorComponent > ignores the media service when enableDarkMode is false` | pass |
| C13 | `run unit / ✓ DcfCodeEditorComponent > renders every theme slot` | pass |
| C14 | `F=src/stories/code-editor.stories.ts && grep -q "@decaf-ts/for-angular/code-editor" $F && grep -q "getStoryMet` | pass |
| C15 | `R=src/code-editor/components/code-editor/README.md && n=$(wc -l < $R) && test $n -ge 60 && test $n -le 120 && ` | pass |
| C16 | `grep -q 'DcfCodeEditorComponent' src/agent/components/chat-artifact-editor/chat-artifact-editor.component.ts &` | pass |
| C17 | `! grep -n 'src/code-editor' angular.json tsconfig.spec.json` | pass |
| C18 | `NO_COLOR=1 npx ng test app --watch=false` | pass |
| C19 | `node -e "if(!require('./dist/lib/package.json').exports['./code-editor']) process.exit(1)" && grep -q DcfCodeE` | pass |
| C20 | `run unit / ✓ DcfCodeEditorComponent > falls back to the textarea when a CodeMirror module fails to load` | pass |
| C21 | `run unit / ✓ DcfCodeEditorComponent > binds code, placeholder and ariaLabel on the fallback textarea` | pass |
| C22 | `run unit / ✓ DcfCodeEditorComponent > auto-grows the fallback in formula mode only` | pass |
| C22 | `! grep -rn 'dcf-code-editor-fallback--formula' src/code-editor` | pass |
| C23 | `run unit / ✓ DcfCodeEditorComponent > updates the editor name when the language changes` | pass |
| C24 | `run unit / ✓ DcfCodeEditorComponent > reconfigures the live view when the mode changes` | pass |
| C24 | `run unit / ✓ DcfCodeEditorComponent > toggles the dark palette class on the host with the media service` | pass |
| C25 | `test "$(git diff -U0 b61c10d HEAD -- src/agent/components/chat-artifact-editor / grep -E '^[+-]' / grep -vE '^` | pass |
| Build | `npx tsc -p tsconfig.spec.json --noEmit` | pass |
| Build | `npm run lint` | pass |
| Build | `npm run build:lib` | pass |
| Build | `npm run storybook:build` | pass |

## Output

`Run unit` - exit 0

```
   Duration  3.11s (transform 1.09s, setup 189ms, import 1.69s, tests 858ms, environment 271ms)

The 'buildTarget' is configured to use '@angular-builders/custom-esbuild:application', which is not supported. The 'unit-test' builder is designed to work with '@angular/build:application' or '@angular/build:ng-packagr'. Unexpected behavior or build failures may occur.
▲ [WARNING] NG8113: DcfCardComponent is not used within the template of DashboardPage [plugin angular-compiler]

    src/app/pages/dashboard/dashboard.page.ts:19:24:
      19 │   imports: [IonContent, DcfCardComponent, DcfCardTitleComponent, D...
         ╵                         ~~~~~~~~~~~~~~~~


▲ [WARNING] NG8113: DcfCardComponent is not used within the template of DcfLayoutComponent [plugin angular-compiler]

    src/lib/components/layout/layout.component.ts:45:4:
      45 │     DcfCardComponent,
         ╵     ~~~~~~~~~~~~~~~~
```

`grep -q "selector: 'ngx-decaf-code-editor'" src/code-editor/components/code-editor/code-editor.component.ts &&` - exit 0

```
(no output)
```

`test "$(ls src/code-editor/components/code-editor / LC_ALL=C sort / tr '\n' ' ')" = "README.md code-editor.com` - exit 0

```
(no output)
```

`F=src/code-editor/components/code-editor/code-editor.component.ts && ! grep -nE "from '\.\./\.\./\.\./lib/from` - exit 0

```
(no output)
```

`node -e "for (const l of ['en','pt']) { const j=require('./src/lib/i18n/data/'+l+'.json'); if(!j.component?.co` - exit 0

```
(no output)
```

`F=src/stories/code-editor.stories.ts && grep -q "@decaf-ts/for-angular/code-editor" $F && grep -q "getStoryMet` - exit 0

```
(no output)
```

`R=src/code-editor/components/code-editor/README.md && n=$(wc -l < $R) && test $n -ge 60 && test $n -le 120 && ` - exit 0

```
(no output)
```

`grep -q 'DcfCodeEditorComponent' src/agent/components/chat-artifact-editor/chat-artifact-editor.component.ts &` - exit 0

```
(no output)
```

`! grep -n 'src/code-editor' angular.json tsconfig.spec.json` - exit 0

```
(no output)
```

`NO_COLOR=1 npx ng test app --watch=false` - exit 0

```
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
```

`node -e "if(!require('./dist/lib/package.json').exports['./code-editor']) process.exit(1)" && grep -q DcfCodeE` - exit 0

```
(no output)
```

`! grep -rn 'dcf-code-editor-fallback--formula' src/code-editor` - exit 0

```
(no output)
```

`test "$(git diff -U0 b61c10d HEAD -- src/agent/components/chat-artifact-editor / grep -E '^[+-]' / grep -vE '^` - exit 0

```
(no output)
```
