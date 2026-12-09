# entry-points-group1 proofs

**HEAD**: 05a301d
**Tree**: clean
**Shell**: /bin/sh
**Result**: 37 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `grep -q 'math-input.component' src/math/public-api.ts && grep -q "selector: 'ngx-decaf-math-input'" src/math/c` | pass |
| C2 | `! grep -n 'math-input' src/lib/components/index.ts && test ! -e src/lib/components/form-elements/math-input` | pass |
| C3 | `run unit / ✓ DcfMathInputComponent > exposes the IDecafComponent contract members as signals` | pass |
| C3 | `test -f src/math/components/math-input/theme.ts && test -f src/math/components/math-input/README.md` | pass |
| C4 | `run unit / ✓ DcfMathInputComponent > emits the LaTeX value on input` | pass |
| C4 | `run unit / ✓ DcfMathInputComponent > receives the dark palette class from NgxMediaService` | pass |
| C5 | `grep -q 'curve-editor/curve-editor.component' src/charts/public-api.ts && grep -q 'curve-editor/curve-interpol` | pass |
| C6 | `! grep -n 'curve-editor' src/lib/components/index.ts && test ! -e src/lib/components/graphs` | pass |
| C7 | `run unit / ✓ DcfCurveEditorComponent` | pass |
| C7 | `run unit / ✓ curve-interpolation` | pass |
| C8 | `for p in model:points model:formula model:locale model:refreshing input:interpolation input:xRange input:yRang` | pass |
| C9 | `for m in types focus message completion engine service component; do grep -q "storyboard-tutorial.$m" src/stor` | pass |
| C10 | `run unit / ✓ DcfStoryboardTutorialComponent > bubble navigation controls > focuses the bubble, traps Tab, abor` | pass |
| C11 | `run unit / ✓ DcfStoryboardTutorialComponent > bubble accessibility > wraps Tab from the last button to the fir` | pass |
| C11 | `run unit / ✓ DcfStoryboardTutorialComponent > bubble accessibility > wraps Shift+Tab from the first button to ` | pass |
| C11 | `run unit / ✓ DcfStoryboardTutorialComponent > bubble accessibility > moves focus to the first button when Tab ` | pass |
| C20 | `run unit / ✓ DcfStoryboardTutorialComponent > bubble accessibility > keeps Shift+Tab from the bubble itself in` | pass |
| C20 | `run unit / ✓ DcfStoryboardTutorialComponent > bubble accessibility > keeps focus on the bubble when no button ` | pass |
| C12 | `run unit / ✓ DcfStoryboardTutorialComponent > bubble accessibility > aborts on Escape and emits aborted` | pass |
| C13 | `run unit / ✓ DcfStoryboardTutorialComponent > bubble accessibility > restores prior focus on finish` | pass |
| C13 | `run unit / ✓ DcfStoryboardTutorialComponent > bubble accessibility > restores prior focus on abort` | pass |
| C13 | `run unit / ✓ DcfStoryboardTutorialComponent > bubble accessibility > restores prior focus on destroy` | pass |
| C13 | `run unit / ✓ DcfStoryboardTutorialComponent > bubble accessibility > does not focus a disconnected opener` | pass |
| C14 | `! grep -rn 'NgxStorage' src/storyboard` | pass |
| C14 | `run unit / ✓ StoryboardTutorialService > persists the snapshot in sessionStorage in plain text` | pass |
| C14 | `run unit / ✓ StoryboardTutorialService > bind returns the restored state synchronously` | pass |
| C14 | `run unit / ✓ StoryboardTutorialService > runs in memory when sessionStorage throws` | pass |
| C15 | `run unit / ✓ StoryboardTutorialEngine` | pass |
| C15 | `run unit / ✓ resolveTutorialCompletion` | pass |
| C15 | `! grep -nE 'src/(math/storyboard)/' angular.json tsconfig.spec.json && ! grep -nE '"src/charts/\*\*/\*\.spec\.` | pass |
| C16 | `node -e "const e=require('./dist/lib/package.json').exports;for(const k of ['./math','./charts','./storyboard'` | pass |
| C17 | `grep -q "@decaf-ts/for-angular/math" src/stories/math-input.stories.ts && grep -q "@decaf-ts/for-angular/chart` | pass |
| C18 | `NO_COLOR=1 npx ng test app --watch=false` | pass |
| C19 | `test -f src/math/components/math-input/README.md && test -f src/storyboard/components/storyboard-tutorial/READ` | pass |
| Build | `npm run lint` | pass |
| Build | `npm run build:lib` | pass |
| Build | `npm run storybook:build` | pass |

## Output

`Run unit` - exit 0

```

stderr | src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.spec.ts > DcfStoryboardTutorialComponent > lifecycle > emits finished(aborted) on abort
NG0914: The application is using zoneless change detection, but is still loading Zone.js. Consider removing Zone.js to get the full benefits of zoneless. In applications using the Angular CLI, Zone.js is typically included in the "polyfills" section of the angular.json file.

stderr | src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.spec.ts > DcfStoryboardTutorialComponent > lifecycle > emits started exactly once for the initial autoStart
NG0914: The application is using zoneless change detection, but is still loading Zone.js. Consider removing Zone.js to get the full benefits of zoneless. In applications using the Angular CLI, Zone.js is typically included in the "polyfills" section of the angular.json file.

stderr | src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.spec.ts > DcfStoryboardTutorialComponent > lifecycle > survives a component destroy and recreate against the same root service
NG0914: The application is using zoneless change detection, but is still loading Zone.js. Consider removing Zone.js to get the full benefits of zoneless. In applications using the Angular CLI, Zone.js is typically included in the "polyfills" section of the angular.json file.

stderr | src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.spec.ts > DcfStoryboardTutorialComponent > lifecycle > restores a run from the sessionStorage snapshot on a fresh service
NG0914: The application is using zoneless change detection, but is still loading Zone.js. Consider removing Zone.js to get the full benefits of zoneless. In applications using the Angular CLI, Zone.js is typically included in the "polyfills" section of the angular.json file.

stderr | src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.spec.ts > DcfStoryboardTutorialComponent > ignores malformed snapshots and keeps the normal auto-start behavior
NG0914: The application is using zoneless change detection, but is still loading Zone.js. Consider removing Zone.js to get the full benefits of zoneless. In applications using the Angular CLI, Zone.js is typically included in the "polyfills" section of the angular.json file.
```

`grep -q 'math-input.component' src/math/public-api.ts && grep -q "selector: 'ngx-decaf-math-input'" src/math/c` - exit 0

```
(no output)
```

`! grep -n 'math-input' src/lib/components/index.ts && test ! -e src/lib/components/form-elements/math-input` - exit 0

```
(no output)
```

`test -f src/math/components/math-input/theme.ts && test -f src/math/components/math-input/README.md` - exit 0

```
(no output)
```

`grep -q 'curve-editor/curve-editor.component' src/charts/public-api.ts && grep -q 'curve-editor/curve-interpol` - exit 0

```
(no output)
```

`! grep -n 'curve-editor' src/lib/components/index.ts && test ! -e src/lib/components/graphs` - exit 0

```
(no output)
```

`for p in model:points model:formula model:locale model:refreshing input:interpolation input:xRange input:yRang` - exit 0

```
(no output)
```

`for m in types focus message completion engine service component; do grep -q "storyboard-tutorial.$m" src/stor` - exit 0

```
(no output)
```

`! grep -rn 'NgxStorage' src/storyboard` - exit 0

```
(no output)
```

`! grep -nE 'src/(math/storyboard)/' angular.json tsconfig.spec.json && ! grep -nE '"src/charts/\*\*/\*\.spec\.` - exit 0

```
(no output)
```

`node -e "const e=require('./dist/lib/package.json').exports;for(const k of ['./math','./charts','./storyboard'` - exit 0

```
(no output)
```

`grep -q "@decaf-ts/for-angular/math" src/stories/math-input.stories.ts && grep -q "@decaf-ts/for-angular/chart` - exit 0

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

`test -f src/math/components/math-input/README.md && test -f src/storyboard/components/storyboard-tutorial/READ` - exit 0

```
(no output)
```
