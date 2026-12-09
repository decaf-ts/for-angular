# Lib progress and button aria-controls checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/components/{button,progress}/**/*.spec.ts'`

**Approved**: 2026-11-12 - user: "nao vou conseguir ver hoje, entao vai seguindo fazendo os componentes ... segue as decisoes que tomamos ate aqui e estao na pasta das specs" (the lib gaps below were found by the agent-tools Luna and verified by the orchestrator in the source)

## Intent

The agent-tools family stopped three components at two root-lib gaps, both verified in the source: `ngx-decaf-button` declares `ariaExpanded` (`src/lib/components/button/button.component.ts:160`) and `ariaPressed` (`:165`) but no input that forwards `aria-controls`, which the disclosure buttons of `chat-tool` and `chat-telemetry` need; and `src/lib/components` has no progress component (no folder, no `role="progressbar"` in any template), which `chat-tool-tracker` and `chat-progress` need under series rule 16. Both are added additively in the lib: existing consumers keep their behaviour (their specs stay unchanged and green). The progress component takes its API from what `chat-tool-tracker` and `chat-progress` consume today.

## Checks

**C1** - `ngx-decaf-button` forwards a caller `ariaControls` to the native button as `aria-controls` and renders no attribute when it is unset
Proof: run unit | ✓ DcfButtonComponent > accessibility > forwards ariaControls to the native button only when it is set

**C2** - `ngx-decaf-progress` renders `role="progressbar"` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow` when determinate, clamps the value into the range, and omits `aria-valuenow` when indeterminate
Proof: run unit | ✓ DcfProgressComponent > accessibility > exposes the progressbar role with min, max and now when determinate
Proof: run unit | ✓ DcfProgressComponent > value > clamps the value into the range and ignores a non numeric value
Proof: run unit | ✓ DcfProgressComponent > accessibility > omits aria-valuenow when indeterminate

**C3** - The progress bar has an accessible name from `ariaLabel` or `ariaLabelledBy`, a visible label slot, and honours `enableDarkMode` with the dark palette class
Proof: run unit | ✓ DcfProgressComponent > accessibility > names the progressbar from ariaLabel or ariaLabelledBy
Proof: run unit | ✓ DcfProgressComponent > dark mode > receives the dark palette class and ignores it when enableDarkMode is false

**C4** - `DcfProgressComponent` follows the component contract: `ngx-decaf-progress`, `@Dynamic()`, OnPush, signals API, `IDecafComponent` members, every slot and union key reaches the DOM, exported from the lib components barrel
Proof: run unit | ✓ DcfProgressComponent > contract > exposes the inputs as signals and the IDecafComponent members
Proof: run unit | ✓ DcfProgressComponent > contract > renders every theme slot and every union key with its fallback
Proof: `D=src/lib/components/progress && for f in progress.component.ts progress.component.html progress.component.scss progress.component.spec.ts theme.ts README.md; do test -f $D/$f || { echo "missing $f"; exit 1; }; done && grep -q "selector: 'ngx-decaf-progress'" $D/progress.component.ts && grep -q '@Dynamic()' $D/progress.component.ts && grep -q "export \* from './progress/progress.component';" src/lib/components/index.ts`

**C5** - The existing button consumers are unchanged and nothing else in the lib changes
Proof: `test -z "$(git diff --name-only HEAD -- src/lib | grep -vE '^src/lib/components/(index\.ts|button/|progress/)|^src/lib/i18n/data/')"`

**C6** - Docs and stories: the button README documents `ariaControls`, the progress README documents the API and a11y contract, and `src/stories/progress.stories.ts` has the canonical set with a Dark mode story
Proof: `grep -q "ariaControls" src/lib/components/button/README.md && test -f src/lib/components/progress/README.md && F=src/stories/progress.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -qE 'export const (DarkMode|Dark)\b' $F`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| lib gaps (2) | button aria-controls C1 · progress component C2 | - |
| progress contract (3) | semantics C2 · name and dark mode C3 · component contract C4 | - |
| consumers (1) | existing button consumers C5 | - |

## Swept

- validation: C2 (value clamped, non numeric ignored)
- failure modes: n/a - no I/O
- idempotency: n/a - stateless rendering
- authorization: n/a - client components
- concurrency: n/a - synchronous rendering
- data lifecycle: n/a - no stored data
- dependency failure: n/a - no remote dependency
- state transitions: C2 (determinate and indeterminate)
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** none
- **Dispatched:** none yet
- **Boundary:** none yet
- **Abandoned:** none
- **Walked:** n/a - no capture binds
