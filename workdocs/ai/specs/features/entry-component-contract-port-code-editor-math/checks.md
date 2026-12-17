# Entry component contract port — code editor and math input checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lane: `npm run test:fast -- --include='**/code-editor.component.spec.ts' --include='**/math-input.component.spec.ts' --include='**/code-editor.stories.spec.ts' --include='**/math-input.stories.spec.ts'`
Run unit-code-editor: `npm run test:fast -- --include='**/code-editor.component.spec.ts' --include='**/code-editor.stories.spec.ts'`
Run unit-math: `npm run test:fast -- --include='**/math-input.component.spec.ts' --include='**/math-input.stories.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-code-editor-math/check-code-editor-math-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-code-editor-math/check-code-editor-math-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Run storybook: `npm run storybook:build`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-code-editor-math/plan.md`

18 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic
specs and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

No neighbouring gate is relaxed: `check-roadmap.mjs` audits rows and filesystem state; the
archived gates of the series name other rows and folders (no `check-*.mjs` names rows 136/161,
`DcfCodeEditorComponent`, `DcfMathInputComponent`, `src/code-editor` or `src/math`).

## Checks

### S1 - DcfCodeEditorComponent

**C1** - The editor keeps its folder and six artifacts; it renders through `templateUrl`/`styleUrl` (singular) with no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the CodeMirror rules scoped under the `dcf-code-editor-host` hook (AC 1)
Proof: run contract | check-code-editor-math-contract: rows 136,161 reserved for this spec, contract green
Proof: run unit-code-editor | ✓ for-angular-app src/code-editor/components/code-editor/code-editor.component.spec.ts

**C2** - `theme.ts` keeps `ICodeEditorTheme`/`codeEditorTheme` with the five slots and adds `ICodeEditorSyntaxTokens`/`codeEditorSyntaxTokens` (`as const satisfies`) with exactly `violet: 'text-primary-300'`, `coral: 'text-error-300'`, `stone: 'text-gray-400'`; the component keeps the `theme` member and the `elementClass` getter (AC 2)
Proof: run contract | check-code-editor-math-contract: rows 136,161 reserved for this spec, contract green
Proof: run unit-code-editor | ✓ for-angular-app src/code-editor/components/code-editor/code-editor.component.spec.ts

**C3** - `loadCodeMirror` keys the syntax map by `themeMod.color.violet/coral/stone`, derives `oneDarkHighlightStyle` through `TagStyle.class` and leaves other token styles untouched; no `contrastSafeTokens` map and no hex literal survive; the editor stays One Dark in both palettes and with `enableDarkMode` false (AC 3)
Proof: run unit-code-editor | ✓ for-angular-app src/code-editor/components/code-editor/code-editor.component.spec.ts
Proof: run contract | check-code-editor-math-contract: rows 136,161 reserved for this spec, contract green

**C4** - The code-editor `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values, zero `rgb(`/`rgba(`/`hsl(`/`hsla(` colour literals and zero relative `src/lib` imports; every class string is a Tailwind utility or the existing `dcf-code-editor-*` hook (AC 4)
Proof: run contract | check-code-editor-math-contract: rows 136,161 reserved for this spec, contract green

**C5** - The selector, the models `mode`/`code`, the inputs `placeholder`/`ariaLabel`/`className`/`height`/`minHeight`/`uid`/`enableDarkMode`, the models `locale`/`refreshing`/`handlers`/`events`, `showFallback`, `handleFallbackChange`, the lifecycle and the class/member JSDoc keep their names, types and defaults, and the JSDoc states the One Dark behaviour (AC 5)
Proof: run contract | check-code-editor-math-contract: rows 136,161 reserved for this spec, contract green
Proof: run unit-code-editor | ✓ for-angular-app src/code-editor/components/code-editor/code-editor.component.spec.ts

**C6** - The class JSDoc, the component README (`enableDarkMode` row, theme bullet) and the entry README state that the surface is statically One Dark and that `enableDarkMode` only gates the host dark-palette class; the component README gains a `Gotchas (do not regress)` heading and a `Testing` section naming the scoped spec include (AC 6)
Proof: run contract | check-code-editor-math-contract: rows 136,161 reserved for this spec, contract green
Proof: walk - open `src/code-editor/components/code-editor/README.md` and `src/code-editor/README.md` against AC 6

**C7** - The spec keeps its 34 existing tests and proves through the rendered DOM that a keyword token span carries `text-primary-300`, a comment token span carries `text-gray-400`, and the syntax-token map names exactly the three palette classes (AC 7)
Proof: run unit-code-editor | ✓ for-angular-app src/code-editor/components/code-editor/code-editor.component.spec.ts

**C8** - `Libraries/Code Editor` keeps its title and the exports `Default`, `CodeWithSyntaxError`, `Formula`, `Empty`, `CallerClasses` and the closing `Dark mode`; `CustomHeight` covers `height`/`minHeight`; `Default` carries a play that types and asserts the `codeChange` spy; `DarkMode` uses `enterDarkMode()` and `darkModeTemplate`; the JSDoc `@summary` records the omissions; `code-editor.stories.spec.ts` asserts meta title, component, every story, meta args and spy, per-story args, decorator and play (AC 8)
Proof: run unit-code-editor | ✓ for-angular-app src/stories/code-editor/code-editor.stories.spec.ts
Proof: run contract | check-code-editor-math-contract: rows 136,161 reserved for this spec, contract green

**C9** - The surface README documents what it is, the Consumer API, the behaviour contracts, the DOM and selector contract, gotchas and the scoped spec command; the entry README keeps its accurate API table; `evidence/index.md` records every gate command; rows 136/161 stay `in spec entry-component-contract-port-code-editor-math` and neither `roadmap.md` nor `evidence/inventory.tsv` is edited by the delivery (AC 9)
Proof: run contract-state | check-code-editor-math-contract: rows 136,161 reserved for this spec
Proof: run roadmap | check-roadmap: 173 rows
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-code-editor-math/evidence/index.md`

### S2 - DcfMathInputComponent

**C10** - The math input keeps its folder and six artifacts, `extends DcfInputFieldComponent`, `@Dynamic()`, `templateUrl`/`styleUrl` (singular), the `theme` getter composing `inputFieldTheme` with `mathInputTheme`, the `size` default `large` and no inline metadata (AC 10)
Proof: run contract | check-code-editor-math-contract: rows 136,161 reserved for this spec, contract green
Proof: run unit-math | ✓ for-angular-app src/math/components/math-input/math-input.component.spec.ts

**C11** - The stylesheet carries zero off-palette hex and zero `rgb(`/`rgba(`/`hsl(`/`hsla(` literals; `var(--dcf-color-primary)`, `var(--color-primary-shade)`, `var(--color-primary-tint)`, `var(--dcf-color-gray-5)` and `var(--dcf-color-gray-4)` replace the six value groups, the dark placeholder becomes `var(--dcf-color-gray-4)`, and every other declaration, selector, `color-mix(` expression, part rule and size block keeps its structure (AC 11)
Proof: run contract | check-code-editor-math-contract: rows 136,161 reserved for this spec, contract green
Proof: walk - open `src/math/components/math-input/math-input.component.scss` against AC 11

**C12** - The selector, the inherited inputs and models, `size` default `large`, `elementClass`, `handleInput`, `inputEvent`, the lifecycle, the MathLive load and the imperative value/attribute sync keep their names, types and defaults; JSDoc and `MIGRATION NOTES` stay current (AC 12)
Proof: run contract | check-code-editor-math-contract: rows 136,161 reserved for this spec, contract green
Proof: run unit-math | ✓ for-angular-app src/math/components/math-input/math-input.component.spec.ts

**C13** - The math input README states the palette-token sources with no hex fallback, its `Gotchas` records the no-hex/no-rgb rule, its `Testing` section names the component spec and the story spec, and the `math` entry README statements match the code (AC 13)
Proof: run contract | check-code-editor-math-contract: rows 136,161 reserved for this spec, contract green
Proof: walk - open `src/math/components/math-input/README.md` and `src/math/README.md` against AC 13

**C14** - `Libraries/Math/Math Input` keeps its title and the exports `Default`, `Empty`, `Disabled`, `CallerClasses` and the closing `Dark mode`; `Sizes` covers `small`/`default`/`large`; `States` covers `error`/`success`/`readonly`; `DarkMode` uses `enterDarkMode()` and `darkModeTemplate`; the JSDoc `@summary` records the omissions; `math-input.stories.spec.ts` asserts meta title, component, every story, meta args and `valueChange` spy, per-story args and decorator (AC 14)
Proof: run unit-math | ✓ for-angular-app src/stories/math/math-input.stories.spec.ts
Proof: run contract | check-code-editor-math-contract: rows 136,161 reserved for this spec, contract green

**C15** - The 13 existing math tests stay and prove the palette change altered no behaviour: LaTeX input and two-way value, placeholder/disabled sync, translated placeholder keys, theme composition with `className`, translated `aria-label`, inherited `IDecafComponent` signals and dark-palette wiring (AC 15)
Proof: run unit-math | ✓ for-angular-app src/math/components/math-input/math-input.component.spec.ts

**C16** - `package.json` keeps the CodeMirror packages and `mathlive` declarations unchanged and `tests/package/bundle-isolation.spec.ts` keeps the `'./code-editor'` and `'./math'` `FEATURE_SPECIFIERS` entries; no dependency is promoted (AC 16)
Proof: run contract | check-code-editor-math-contract: rows 136,161 reserved for this spec, contract green
Proof: walk - `git diff --stat -- package.json tests/package/bundle-isolation.spec.ts` is empty for the delivery

**C17** - The lane scoped run passes both component specs and both story specs, and lint, the spec typecheck, the lib typecheck and `npm run storybook:build` exit 0 (AC 17)
Proof: run unit-lane | ✓ for-angular-app src/code-editor/components/code-editor/code-editor.component.spec.ts
Proof: run unit-lane | ✓ for-angular-app src/math/components/math-input/math-input.component.spec.ts
Proof: run unit-lane | ✓ for-angular-app src/stories/code-editor/code-editor.stories.spec.ts
Proof: run unit-lane | ✓ for-angular-app src/stories/math/math-input.stories.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0
Proof: run storybook | Storybook build completed successfully

**C18** - The lane contract gate is green in both modes and the parent roadmap gate is green with the lane artifacts in place (AC 17)
Proof: run contract | check-code-editor-math-contract: rows 136,161 reserved for this spec, contract green
Proof: run contract-state | check-code-editor-math-contract: rows 136,161 reserved for this spec
Proof: run roadmap | check-roadmap: 173 rows

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (12) | editor `.ts` C1 · `.html` C1 · `.scss` C1 · `theme.ts` C2 · `README.md` C6 · spec C7; math `.ts` C10 · `.html` C10 · `.scss` C10 · `theme.ts` C10 · `README.md` C13 · spec C15 | - |
| theme slots and token entries (9) | `host` C2 · `hostSized` C2 · `hostFormula` C2 · `fallback` C2 · `fallbackFormula` C2 · `field` C10 · `violet` C2 · `coral` C2 · `stone` C2; the two class maps are walked through the rendered DOM by the two component specs and the contract gate | - |
| editor surface members (13) | `mode` C5 · `code` C5 · `placeholder` C5 · `ariaLabel` C5 · `className` C5 · `height` C5 · `minHeight` C5 · `uid` C5 · `locale` C5 · `refreshing` C5 · `handlers` C5 · `events` C5 · `enableDarkMode` C5 | - |
| math surface members (14) | `value` C12 · `placeholder` C12 · `disabled` C12 · `readonly` C12 · `required` C12 · `label` C12 · `hint` C12 · `helperText` C12 · `name` C12 · `error` C12 · `success` C12 · `size` C12 · `className` C12 · `enableDarkMode` C12 | - |
| palette token mappings (6) | primary C11 · primary-shade C11 · primary-tint C11 · gray-5 (placeholder) C11 · gray-5 (parts) C11 · gray-4 C11 | - |
| palette classes (3) | `text-primary-300` C3 · `text-error-300` C3 · `text-gray-400` C3 | - |
| documents (4) | editor folder README C6 · editor entry README C6 · math folder README C13 · math entry README C13 | - |
| stories (14) | editor `Default` C8 · `CodeWithSyntaxError` C8 · `Formula` C8 · `Empty` C8 · `CallerClasses` C8 · `CustomHeight` C8 · `DarkMode` C8; math `Default` C14 · `Empty` C14 · `Disabled` C14 · `CallerClasses` C14 · `Sizes` C14 · `States` C14 · `DarkMode` C14 | - |
| story specs (2) | `code-editor.stories.spec.ts` C8 · `math-input.stories.spec.ts` C14 | - |
| allowlists (2) | `'./code-editor'` C16 · `'./math'` C16 | - |
| gates (8) | unit-lane C17 · lint C17 · spec typecheck C17 · lib typecheck C17 · contract default C18 · contract `--contract` C18 · roadmap C18 · storybook build C17 | - |

- Claims naming a theme slot, a palette class, a token mapping, a story or an allowlist entry each
  have a contract-gate, unit or gate proof that would fail if the name or path were lost
- The editor palette-class proof reads the rendered token spans (C7), not only the exported map

## Swept

- validation: C7 - an invalid document still reports a `Syntax:` diagnostic; existing, kept by the 34-test suite
- failure modes: C7 - a failing CodeMirror module load activates the textarea fallback; C15 - a failing MathLive import leaves the field inert
- idempotency: C7 - feeding an emitted value back through `code` does not dispatch an echo
- authorization: n/a - no route, guard or credential is added
- concurrency: n/a - the only asynchronous work is the per-component lazy load, whose failure path C7 and C15 cover
- data lifecycle: C7 - teardown destroys the mounted view and tolerates destroy before the load settles; C15 - the MathLive promise is released on destroy
- dependency failure: C7 - CodeMirror load failure falls back to a native textarea; C15 - MathLive load failure leaves the field inert without throwing
- state transitions: C7 - mode changes reconfigure the live view and the dark class follows the media signal; C15 - placeholder/disabled/read-only sync and the dark class follow their signals
- observability: existing - translated aria labels on the editor content/textarea and the math field, the `aria-invalid`/`aria-describedby` attributes and the dark-palette class; no new event is added

## Handoff

- **Base commit:** `c7868d45` (branch `spec/wave5`; the working tree also carries the orchestrator's rows 136/161 assignment edits in `roadmap.md` and `evidence/inventory.tsv`, preserved unchanged by this planner)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-17 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped run green (2 files, 47 tests: `code-editor.component.spec.ts` 34, `math-input.component.spec.ts` 13); spec typecheck exit 0; lib typecheck exit 0; lint green; roadmap gate green (`check-roadmap: 173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded`); the lane contract gate is green in default mode and red in `--contract` mode before implementation by design
- **Relaxed:** none - no neighbouring gate pins rows 136/161 or an importer path
- **Abandoned:** nothing
- **Walked:** not walked by the planner - the implementer may note a Storybook dev-server check of `Libraries/Code Editor` and `Libraries/Math/Math Input` in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
