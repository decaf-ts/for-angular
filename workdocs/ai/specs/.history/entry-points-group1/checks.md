# Entry points group 1 checks

Build: `npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/components/math-input/*.spec.ts' --include='**/components/curve-editor/*.spec.ts' --include='**/components/storyboard-tutorial/*.spec.ts'`
Plan: `.specs/features/entry-points-group1/plan.md`

6 slices-worth of claims in 4 slices · 2 one-way doors · 0 open

## Checks

### S1 - math

**C1** - `DcfMathInputComponent` is exported from `src/math/public-api.ts`; no upstream `MathInputComponent` or `decaf-math-input` remains under `src/` (AC 1)
Proof: `grep -q 'math-input.component' src/math/public-api.ts && grep -q "selector: 'ngx-decaf-math-input'" src/math/components/math-input/math-input.component.ts && ! grep -rnP '(?<![\w-])(MathInputComponent|decaf-math-input)\b' src`

**C2** - The root lib neither exports nor contains math-input (AC 2)
Proof: `! grep -n 'math-input' src/lib/components/index.ts && test ! -e src/lib/components/form-elements/math-input`

**C3** - The moved math-input keeps its public inputs `value`, `placeholder`, `disabled`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode` and its theme/README (AC 4)
Proof: run unit | ✓ DcfMathInputComponent > exposes the IDecafComponent contract members as signals
Proof: `test -f src/math/components/math-input/theme.ts && test -f src/math/components/math-input/README.md`

**C4** - The moved math-input spec runs and passes under `ng test app` (AC 3)
Proof: run unit | ✓ DcfMathInputComponent > emits the LaTeX value on input
Proof: run unit | ✓ DcfMathInputComponent > receives the dark palette class from NgxMediaService

### S2 - charts / curve-editor

**C5** - `DcfCurveEditorComponent`, `curve-interpolation` and `theme` are exported from `src/charts/public-api.ts`; no upstream `CurveEditorComponent` or `decaf-curve-editor` remains under `src/` (AC 5)
Proof: `grep -q 'curve-editor/curve-editor.component' src/charts/public-api.ts && grep -q 'curve-editor/curve-interpolation' src/charts/public-api.ts && grep -q 'curve-editor/theme' src/charts/public-api.ts && grep -q "selector: 'ngx-decaf-curve-editor'" src/charts/components/curve-editor/curve-editor.component.ts && ! grep -rnP '(?<![\w-])(CurveEditorComponent|decaf-curve-editor)\b' src`

**C6** - The root lib neither exports nor contains curve-editor (AC 6)
Proof: `! grep -n 'curve-editor' src/lib/components/index.ts && test ! -e src/lib/components/graphs`

**C7** - The moved curve-editor and curve-interpolation specs run and pass (AC 7)
Proof: run unit | ✓ DcfCurveEditorComponent
Proof: run unit | ✓ curve-interpolation

**C8** - The moved curve-editor keeps its public inputs and outputs `points`, `formula`, `interpolation`, `xRange`, `yRange`, `lockEndpoints`, `height`, `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, `pointAdded`, `pointRemoved`, `pointMoved`, `curveChanged`, `formulaChanged` (AC 8)
Proof: `for p in model:points model:formula model:locale model:refreshing input:interpolation input:xRange input:yRange input:lockEndpoints input:height input:className input:uid input:enableDarkMode output:pointAdded output:pointRemoved output:pointMoved output:curveChanged output:formulaChanged; do k=${p%%:*}; m=${p#*:}; grep -qE "readonly $m = $k(<|\()" src/charts/components/curve-editor/curve-editor.component.ts || { echo "missing $k $m"; exit 1; }; done`

### S3 - storyboard

**C9** - `src/storyboard/public-api.ts` exports types, focus, message, completion, engine, service, `DcfStoryboardTutorialComponent` and the theme with the six `TUTORIAL_*_CLASS` constants; the old root folder and root exports are gone (AC 9)
Proof: `for m in types focus message completion engine service component; do grep -q "storyboard-tutorial.$m" src/storyboard/components/storyboard-tutorial/index.ts || { echo "missing $m"; exit 1; }; done; grep -q "storyboard-tutorial/index" src/storyboard/public-api.ts && grep -q "export \* from './theme'" src/storyboard/components/storyboard-tutorial/index.ts && for c in ACTIVE FADE FADE_TARGET HIGHLIGHT HIGHLIGHT_TARGET BUBBLE; do grep -q "export const TUTORIAL_${c}_CLASS" src/storyboard/components/storyboard-tutorial/theme.ts || { echo "missing $c"; exit 1; }; done; test ! -e src/lib/utils/storyboard-tutorial && ! grep -n 'storyboard-tutorial' src/lib/utils/index.ts`

**C10** - A shown bubble has `tabIndex` -1 and receives focus (AC 10)
Proof: run unit | ✓ DcfStoryboardTutorialComponent > bubble navigation controls > focuses the bubble, traps Tab, aborts on Escape and restores prior focus

**C11** - (each test also asserts the keydown is default-prevented) Tab on the last bubble button goes to the first; Shift+Tab on the first goes to the last; Tab from outside the bubble goes to the first button (AC 11)
Proof: run unit | ✓ DcfStoryboardTutorialComponent > bubble accessibility > wraps Tab from the last button to the first
Proof: run unit | ✓ DcfStoryboardTutorialComponent > bubble accessibility > wraps Shift+Tab from the first button to the last
Proof: run unit | ✓ DcfStoryboardTutorialComponent > bubble accessibility > moves focus to the first button when Tab is pressed from outside the bubble

**C20** - Shift+Tab with focus on the bubble itself, and Tab with no enabled button, keep focus inside the bubble (Verifier finding)
Proof: run unit | ✓ DcfStoryboardTutorialComponent > bubble accessibility > keeps Shift+Tab from the bubble itself inside the dialog
Proof: run unit | ✓ DcfStoryboardTutorialComponent > bubble accessibility > keeps focus on the bubble when no button is enabled

**C12** - Escape inside the bubble aborts the tutorial and `finished` emits `aborted` (AC 12)
Proof: run unit | ✓ DcfStoryboardTutorialComponent > bubble accessibility > aborts on Escape and emits aborted

**C13** - When the tutorial ends by finish, abort or destroy, focus returns to the element focused before the first step if still connected (AC 13)
Proof: run unit | ✓ DcfStoryboardTutorialComponent > bubble accessibility > restores prior focus on finish
Proof: run unit | ✓ DcfStoryboardTutorialComponent > bubble accessibility > restores prior focus on abort
Proof: run unit | ✓ DcfStoryboardTutorialComponent > bubble accessibility > restores prior focus on destroy
Proof: run unit | ✓ DcfStoryboardTutorialComponent > bubble accessibility > does not focus a disconnected opener

**C14** - The storyboard service persists in `sessionStorage` in plain text, synchronously, without `NgxStorage`, and runs in memory when `sessionStorage` throws (AC 14)
Proof: `! grep -rn 'NgxStorage' src/storyboard`
Proof: run unit | ✓ StoryboardTutorialService > persists the snapshot in sessionStorage in plain text
Proof: run unit | ✓ StoryboardTutorialService > bind returns the restored state synchronously
Proof: run unit | ✓ StoryboardTutorialService > runs in memory when sessionStorage throws

**C15** - The moved storyboard specs (component, engine, completion) run and pass, and the storyboard and math spec exclusions are removed while charts narrows to `src/charts/components/charts/**` (AC 15, 3, 7)
Proof: run unit | ✓ StoryboardTutorialEngine
Proof: run unit | ✓ resolveTutorialCompletion
Proof: `! grep -nE 'src/(math|storyboard)/' angular.json tsconfig.spec.json && ! grep -nE '"src/charts/\*\*/\*\.spec\.ts"' angular.json tsconfig.spec.json && grep -q 'src/charts/components/charts/\*\*/\*\.spec\.ts' angular.json && grep -q 'src/charts/components/charts/\*\*/\*\.spec\.ts' tsconfig.spec.json`

### S4 - package and docs

**C16** - `dist/lib` exposes `./math`, `./charts`, `./storyboard` with the three components, and the root fesm contains none of them (AC 16)
Proof: `node -e "const e=require('./dist/lib/package.json').exports;for(const k of ['./math','./charts','./storyboard'])if(!e[k])process.exit(1)" && grep -q DcfMathInputComponent dist/lib/fesm2022/decaf-ts-for-angular-math.mjs && grep -q DcfCurveEditorComponent dist/lib/fesm2022/decaf-ts-for-angular-charts.mjs && grep -q DcfStoryboardTutorialComponent dist/lib/fesm2022/decaf-ts-for-angular-storyboard.mjs && ! grep -lE 'DcfMathInputComponent|DcfCurveEditorComponent|DcfStoryboardTutorialComponent' dist/lib/fesm2022/decaf-ts-for-angular.mjs`

**C17** - The three stories import from `@decaf-ts/for-angular/<entry>` (AC 17; `storybook:build` is in the Build line)
Proof: `grep -q "@decaf-ts/for-angular/math" src/stories/math-input.stories.ts && grep -q "@decaf-ts/for-angular/charts" src/stories/curve-editor.stories.ts && grep -q "@decaf-ts/for-angular/storyboard" src/stories/storyboard-tutorial.stories.ts`

**C18** - The full `ng test app` suite passes (AC 18)
Proof: `NO_COLOR=1 npx ng test app --watch=false`

**C19** - READMEs moved with their folders and no doc or skill still points at the old paths (AC 19)
Proof: `test -f src/math/components/math-input/README.md && test -f src/storyboard/components/storyboard-tutorial/README.md && test -f src/charts/components/curve-editor/README.md && ! grep -rnE 'lib/utils/storyboard-tutorial|form-elements/math-input|graphs/curve-editor' workdocs/ai/project workdocs/ai/skills src .storybook AGENTS.md --include=*.md --include=*.ts`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| entries moved (3) | math C1 C2 C4 · charts C5 C6 C7 · storyboard C9 C15 | - |
| math public API (8 inputs) | value C3 · placeholder C3 · disabled C3 · className C3 · uid C3 · locale C3 · refreshing C3 · enableDarkMode C3 | - |
| curve-editor public API (17 members) | points C8 · formula C8 · interpolation C8 · xRange C8 · yRange C8 · lockEndpoints C8 · height C8 · className C8 · uid C8 · locale C8 · refreshing C8 · enableDarkMode C8 · pointAdded C8 · pointRemoved C8 · pointMoved C8 · curveChanged C8 · formulaChanged C8 | - |
| storyboard theme constants (6) | ACTIVE C9 · FADE C9 · FADE_TARGET C9 · HIGHLIGHT C9 · HIGHLIGHT_TARGET C9 · BUBBLE C9 | - |
| bubble keyboard behaviours (6) | focus C10 · Tab wrap C11 · Shift+Tab C11 · Escape C12 · Shift+Tab from the bubble C20 · Tab with no enabled button C20 | - |
| focus-restore endings (3) | finish C13 · abort C13 · destroy C13 | - |
| spec exclusions (3 entries) | math C15 · storyboard C15 · charts narrowed C15 | - |
| consumers of old paths (5) | math story C17 · curve-editor story C17 · storyboard story C17 · components barrel C2 · utils barrel C9 | - |
| doors (2) | root export removal C2 C6 C9 C16 · entry imports root by package path C16 | - |

## Swept

- validation: n/a - move of existing components, no new input handling
- failure modes: C14 (sessionStorage throws)
- idempotency: n/a - no retries involved
- authorization: n/a - client components
- concurrency: existing - upstream tests cover the engine timers
- data lifecycle: C14 (snapshot restore through sessionStorage)
- dependency failure: C14
- state transitions: C12 C13 (abort, finish, destroy)
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** owner: keep NgxStorage? answered "vamos deixar o storage do upstream"; plan approved "aprovo"
- **Dispatched:** Verifier at HEAD 140dec4 (returned, FAIL, 7 findings; fix round with Luna)
- **Boundary:** C1-C20 closed at 05a301d; check_proofs 37 pass
- **Abandoned:** none
- **Walked:** n/a - no capture binds
