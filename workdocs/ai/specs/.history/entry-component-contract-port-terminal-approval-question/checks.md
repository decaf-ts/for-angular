# Entry component contract port — terminal slice: approval and question checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/terminal-approval.component.spec.ts' --include='**/terminal-question.component.spec.ts' --include='**/terminal-approval.stories.spec.ts' --include='**/terminal-question.stories.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-terminal-approval-question/check-terminal-approval-question-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-terminal-approval-question/check-terminal-approval-question-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit; echo "spec types exit $?"`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap; echo "lib types exit $?"`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-terminal-approval-question/plan.md`

22 checks in 2 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic
specs and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

No neighbouring gate is relaxed: `check-roadmap.mjs` audits rows and filesystem state, and no
other `check-*.mjs` of the series names rows 127, 128, `TerminalApprovalComponent`,
`TerminalQuestionComponent` or a terminal importer path.

## Checks

### S1 - TerminalApprovalComponent

**C1** - The approval folder keeps its component, template and stylesheet and adds `theme.ts`, `README.md` and the component spec; the class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the `:host` block with no component rule, media query, keyframes or colour declaration (AC 1)
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-approval/terminal-approval.component.spec.ts

**C2** - `theme.ts` exposes `ITerminalApprovalTheme` and `terminalApprovalTheme` with the 21 scalar slots (`root`, `header`, `mark`, `heading`, `title`, `subtitle`, `chip`, `details`, `row`, `rowStacked`, `term`, `value`, `valueCode`, `command`, `arguments`, `hint`, `actions`, `button`, `buttonDeny`, `buttonAllow`, `buttonCancel`), every hook class is kept, the five composite slots repeat their base classes, the class exposes the `theme` property, and the spec walks every slot through the rendered DOM from the theme constant (AC 2)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-approval/terminal-approval.component.spec.ts
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green

**C3** - The selector, the `payload`/`reason`/`disabled` inputs with their defaults, the `decide`/`cancel` outputs, the six computeds, the `stringify`/`onApprove`/`onReject`/`onCancel` methods and the current JSDoc are preserved, and the approval tests drive them through the rendered DOM (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-approval/terminal-approval.component.spec.ts
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green

**C4** - The approval `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero `rgba(`/`hsl(`/`color-mix(` literals, zero `--dsw-*`/`--ds-*`/`--dcf-alias-*`/`--gx-*` tokens and zero relative `src/lib` imports; every colour is a palette utility with its `dark:` counterpart, the semantic warning/success/error pairs match the styling skill, the focus outline is the outline pattern, and the measured geometry is exact utilities including `max-[480px]:grid-cols-1` and `motion-reduce:transition-none` (AC 4)
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green

**C5** - The template binds `elementClass()` on the root and `theme.*` on every element, keeps `role="group"`, the translated `agent.terminal.approval.*` keys, the Escape handler, the `@if` gates, the `tabindex="0"` arguments `<pre>` and the disabled buttons, and renders exactly the four attributes `data-terminal-approval`, `data-terminal-approval-row`, `data-terminal-approval-command` and `data-terminal-approval-arguments` with no project-authored static id (AC 5)
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-approval/terminal-approval.component.spec.ts

**C6** - "Allow once" emits `{ approved: true }` exactly once, "Reject" emits `{ approved: false }` exactly once, "Cancel" and Escape emit `cancel` once, `disabled: true` blocks all three emissions, and the tool name falls back to "Unknown tool", gated rows follow their values, the command renders and the arguments render as two-space JSON or hide without arguments (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-approval/terminal-approval.component.spec.ts

**C7** - The component implements `IDecafComponent` (`className`, generated `uid` default `dcf-terminal-approval-<random>`, `locale`, `refreshing`, `enableDarkMode` default `true`, `elementClass`), carries `@Dynamic()`, toggles `dcf-palette-dark` from the media signal inside `untracked`, and declares no `ChangeDetectionStrategy` (AC 6)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-approval/terminal-approval.component.spec.ts
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green

**C8** - The approval spec proves every theme slot in the payload-present state, the `IDecafComponent` surface with `isSignal`/`setInput` and DOM checks, the dark-palette on/off reaction, and the full behavior set (unknown-tool fallback, gated rows, command, arguments, approve/reject/cancel, Escape, disabled guard) (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-approval/terminal-approval.component.spec.ts

**C9** - `Libraries/Terminal/Approval` uses `getStoryMeta`, wires `decide` and `cancel` with `fn()`, exposes `Default` (with a play that clicks "Allow once" and "Cancel"), `NoArguments`, `Disabled`, `LongContent` and the closing `Dark mode` through `enterDarkMode()` and `darkModeTemplate`, and its story spec asserts the meta title, the component class, every story and the args (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/stories/terminal/terminal-approval.stories.spec.ts
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green

**C10** - The approval README documents what it is, the Consumer API, the behavior contracts, the DOM and selector contract, gotchas and the scoped spec command, and `src/terminal/index.ts` keeps both export lines unchanged (AC 9)
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green
Proof: walk - open `src/terminal/components/terminal-approval/README.md` and read its sections against AC 9

**C11** - The S1 scoped run passes the approval spec and its story spec, and the contract gate in both modes is green with S1 landed (AC 9)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-approval/terminal-approval.component.spec.ts
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green

### S2 - TerminalQuestionComponent

**C12** - The question folder keeps its component, template and stylesheet and adds `theme.ts`, `README.md` and the component spec; the class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` metadata, and its `.scss` holds only the `:host` block with no component rule, media query, keyframes or colour declaration (AC 10)
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-question/terminal-question.component.spec.ts

**C13** - `theme.ts` exposes `ITerminalQuestionTheme` and `terminalQuestionTheme` with the 21 scalar slots (`root`, `group`, `legend`, `prompt`, `hint`, `options`, `option`, `control`, `controlRadio`, `controlCheckbox`, `optionBody`, `optionLabel`, `optionDescription`, `field`, `fieldLabel`, `input`, `footer`, `error`, `actions`, `button`, `buttonPrimary`), every hook class is kept, `controlRadio`/`controlCheckbox` and `buttonPrimary` repeat their base classes, the class exposes the `theme` property, and the spec walks every slot through the rendered DOM including the option and error states (AC 11)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-question/terminal-question.component.spec.ts
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green

**C14** - The selector, the `questions`/`disabled` inputs with their defaults, the `answered`/`cancel` outputs, the `invalid` signal, the private selection/custom state, the reset effect, the eight methods and the current JSDoc are preserved, and the question tests drive them through the rendered DOM (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-question/terminal-question.component.spec.ts
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green

**C15** - The question `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex, zero `rgba(`/`hsl(`/`color-mix(` literals, zero `--dsw-*`/`--ds-*`/`--dcf-alias-*`/`--gx-*` tokens and zero relative `src/lib` imports; every colour is a palette utility with its `dark:` counterpart, the inputs use the text-field focus pattern, the option controls and buttons keep their outline indicator, and the geometry is exact utilities (AC 13)
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green

**C16** - The template keeps the `novalidate` form, one `fieldset`/`legend` per question, the header/question copy, the radio-versus-checkbox branch, the option description, the custom/secret branches (`password` and `autocomplete="new-password"`), the translated keys, the `role="alert"` error and the submit/cancel bindings; every id, radio name and label `for` derives from `uid()` with no static per-index id, and exactly the five `data-terminal-question*` attributes render (AC 14)
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-question/terminal-question.component.spec.ts

**C17** - The component implements `IDecafComponent` (`className`, generated `uid` default `dcf-terminal-question-<random>`, `locale`, `refreshing`, `enableDarkMode` default `true`, `elementClass`), carries `@Dynamic()`, toggles `dcf-palette-dark` from the media signal inside `untracked`, and declares no `ChangeDetectionStrategy` (AC 15)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-question/terminal-question.component.spec.ts
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green

**C18** - Single-select replaces, multi-select toggles, the custom text is stored per question, an unanswered submit sets `invalid` and emits nothing, a valid submit prevents the default and emits one ordered `answered` result with the custom text trimmed, `questions` changes reset the state, `disabled: true` blocks every action, a `secret` question renders a password input, and two instances carry distinct ids/names with every `for` resolving and no static per-index id (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-question/terminal-question.component.spec.ts

**C19** - `Libraries/Terminal/Question` uses `getStoryMeta`, wires `answered` and `cancel` with `fn()`, exposes `Default` (with a play that selects an option and submits), `MultiSelect`, `FreeText`, `Secret`, `Disabled` and the closing `Dark mode` through `enterDarkMode()` and `darkModeTemplate`, and its story spec asserts the meta title, the component class, every story and the args (AC 17)
Proof: run unit-lib | ✓ for-angular-app src/stories/terminal/terminal-question.stories.spec.ts
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green

**C20** - The question README documents what it is, the Consumer API, the behavior contracts, the DOM and selector contract including the `uid()`-derived ids, gotchas and the scoped spec command, and `src/terminal/index.ts` keeps both export lines unchanged (AC 18)
Proof: run contract | check-terminal-approval-question-contract: rows 127,128 reserved for this spec, contract green
Proof: walk - open `src/terminal/components/terminal-question/README.md` and read its sections against AC 18

**C21** - `evidence/index.md` records every gate command with its real output; roadmap rows 127 and 128 read `in spec entry-component-contract-port-terminal-approval-question`, row 129 stays outside this spec, and neither `roadmap.md` nor `evidence/inventory.tsv` is edited by the delivery (AC 18)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-terminal-approval-question/evidence/index.md` and read the implementation block
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract-state | check-terminal-approval-question-contract: rows 127,128 reserved for this spec

**C22** - The scoped lib run passes both component specs and both story specs, and lint, the spec typecheck and the lib typecheck exit 0 and `npm run storybook:build` exits 0 (AC 18)
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-approval/terminal-approval.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/terminal/components/terminal-question/terminal-question.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/terminal/terminal-approval.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/terminal/terminal-question.stories.spec.ts
Proof: run lint | All files pass linting.
Proof: run spec-types | spec types exit 0
Proof: run lib-types | lib types exit 0
Proof: `npm run storybook:build`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| contract artifacts (12) | approval `.ts` C1 · `.html` C1 · `.scss` C1 · `theme.ts` C2 · `README.md` C10 · spec C1; question `.ts` C12 · `.html` C12 · `.scss` C12 · `theme.ts` C13 · `README.md` C20 · spec C12 | - |
| theme slots (42) | approval 21 C2; question 21 C13; C2 · C13 · table-driven over all 42 slots by the two component specs and the contract gate | - |
| inputs and outputs (9) | approval `payload` C3 · `reason` C3 · `disabled` C3 · `decide` C6 · `cancel` C6; question `questions` C14 · `disabled` C14 · `answered` C18 · `cancel` C18 | - |
| `IDecafComponent` members (12) | approval `className` C7 · `uid` C7 · `locale` C7 · `refreshing` C7 · `enableDarkMode` C7 · `elementClass` C7; question `className` C17 · `uid` C17 · `locale` C17 · `refreshing` C17 · `enableDarkMode` C17 · `elementClass` C17 | - |
| data attributes (9) | approval `data-terminal-approval` C5 · `data-terminal-approval-row` C5 · `data-terminal-approval-command` C5 · `data-terminal-approval-arguments` C5; question `data-terminal-question` C16 · `data-terminal-question-group` C16 · `data-terminal-question-option` C16 · `data-terminal-question-input` C16 · `data-terminal-question-error` C16 | - |
| gestures (14) | approval allow C6 · reject C6 · cancel C6 · Escape C6 · disabled guard C6; question single-select C18 · multi-select C18 · custom text C18 · invalid submit C18 · disabled guard C18 · secret password C18 · questions reset C18 · answers order C18 · prevented default C18 | - |
| stories (11) | approval `Default` C9 · `NoArguments` C9 · `Disabled` C9 · `LongContent` C9 · `DarkMode` C9; question `Default` C19 · `MultiSelect` C19 · `FreeText` C19 · `Secret` C19 · `Disabled` C19 · `DarkMode` C19 | - |
| entry importers (2) | `src/terminal/index.ts` approval export C10 · question export C20 | - |
| gates (8) | unit-lib C22 · lint C22 · spec typecheck C22 · lib typecheck C22 · contract default C21 · contract `--contract` C21 · roadmap C21 · storybook build C22 | - |

- Claims naming a theme slot, a data attribute, an input, an output or an importer line (C2, C5, C13, C16, C10, C20) each have a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: C18 - an unanswered question sets `invalid` and submits nothing; the custom answer is trimmed before emission
- failure modes: n/a - both components are presentation-only over caller-supplied payloads; the host performs the API calls
- idempotency: C6 - one decision emission per click and one cancel per Escape; C18 - one `answered` emission per valid submit
- authorization: n/a - no route, guard or credential is added
- concurrency: n/a - no async work or shared state; both components are signals and computeds only
- data lifecycle: C18 - changing `questions` resets selections, custom texts and `invalid`; C16 - per-instance ids and names derive from `uid()`
- dependency failure: n/a - the only injected service is `NgxMediaService` for the palette; no external call exists
- state transitions: C18 - `invalid` clears on toggle/setCustom and is set only by an unanswered submit; C7/C17 - the dark class follows the media signal and `enableDarkMode`
- observability: existing - the a11y assertions in the two component specs (roles, translated aria labels, `role="alert"`, the `data-terminal-*` attributes)

## Handoff

- **Base commit:** `c4170369` (branch `newForAngularMigrations`; the working tree also carries the orchestrator's rows 127/128 assignment edits in `roadmap.md` and `evidence/inventory.tsv`, preserved unchanged by this planner)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-17 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped terminal run green (1 file, 4 tests: `terminal-surface.component.spec.ts`); spec typecheck exit 0; lib typecheck exit 0; roadmap gate green (`check-roadmap: 173 rows, 48 ported, 26 pending, 54 done, 8 in spec, 37 excluded`); lint green; the new contract gate is green in default mode and red in `--contract` mode before implementation by design (no `theme.ts`, README, spec or story exists yet)
- **Relaxed:** none - no neighbouring gate pins rows 127/128 or a terminal importer path
- **Abandoned:** nothing
- **Walked:** not walked by the planner - the implementer may note a Storybook dev-server check of `Libraries/Terminal/Approval` and `Libraries/Terminal/Question` in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
