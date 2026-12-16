# LESSONS - auto-maintained by the `learn` skill

> Machine-owned. Do NOT hand-edit. Changes are overwritten on the next write.
> Canonical state lives in `workdocs/ai/lessons.json`. Record lessons via `/dmc-learn`.
> promote_threshold=2 distinct days · window_days=180 · quarantine_threshold=2 · quarantine_window_days=90

## Confirmed (apply these as guidance)

Recurred on more than one day, or pinned as permanent. Safe to apply.

### L-044 - Angular 21 does not re-project content through an intermediate component: a wrapper's ng-content cannot feed a child component's ng-content, with or without a select attribute
- signal: `wrong_assumption` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Assumed ng-content chains forward projected content; Angular discards projected nodes that the first receiving component does not project itself
- how to avoid: To reuse a component's internals in a variant, prefer class inheritance with a dedicated template or extract a shared child renderer; never forward slots through an intermediate wrapper component
- tags: `angular`, `content-projection`, `components`
- evidence: src/lib/components/menu/menu-list.component.html + scratch projection test in imenu.component.spec.ts (2026-09-26)
- seen on: 2026-09-26
- ai-memory: `lessons/ng-content-no-reprojection-through-wrapper.md`

### L-045 - This app imports no Ionic global stylesheets (Tailwind-first): any ion-* layout behavior Ionic normally delivers through global css must be hand-written in src/assets/theme/overrides/ionic.scss
- signal: `undocumented_convention` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Ionic ships split-pane and menu layout as global stylesheets the app deliberately does not import
- how to avoid: When an ion-* layout behavior is missing, identify which Ionic global css file would provide it and hand-write the minimal rules into overrides/ionic.scss
- tags: `ionic`, `css`, `tailwind-first`, `split-pane`
- evidence: src/app/app.scss header comment + src/assets/theme/overrides/ionic.scss pane block (2026-09-26)
- seen on: 2026-09-26
- ai-memory: `lessons/no-ionic-global-stylesheets-tailwind-first.md`

### L-046 - The Angular dev server can serve a stale bundle when its watcher misses rapid successive edits: verify the served output (curl the bundle and grep for the new symbol) before debugging source code that looks ignored
- signal: `tooling_trap` · recurrence: 2 day(s) · pinned · helped: 3 · harmful: 0 · verdict: `improved`
- root cause: Watcher missed edits during a burst of rapid saves, and rebuild lag raced page reloads
- how to avoid: After edit bursts, hard-reload, confirm the new symbol exists in the served bundle, and wait for the rebuild log line before concluding a code bug
- tags: `dev-server`, `vite`, `debugging`, `tooling`
- evidence: localhost dev server session 2026-09-26: new scss rule absent from served styles.css while present in source (+1 more)
- seen on: 2026-09-26, 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

### L-047 - Inside an ng-template whose let- declaration matches a component input name, the context variable shadows the input signal: calling it as a function throws, so name context variables or avoid the ng-template indirection
- signal: `tooling_trap` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: let- template declarations shadow component members inside the embedded view scope
- how to avoid: Keep ng-template context names distinct from component input names, or replace the ng-template recursion with component self-reference, which Angular 21 supports without importing the component into itself
- tags: `angular`, `ng-template`, `signals`, `recursion`
- evidence: menu-list.component.html: TypeError items_r13 is not a function (2026-09-26)
- seen on: 2026-09-26

### L-048 - Theme class strings must never contain double spaces: the contract spec's expectSlotRendered splits on spaces and an empty token can never match any class list
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: split(' ') on a string with a double space yields an empty token, and classList can never contain an empty token
- how to avoid: Keep theme slot strings single-spaced, and make the helper tolerate concatenated strings by filtering Boolean tokens before contains checks
- tags: `css`, `theme`, `spec`
- evidence: src/lib/components/menu/theme.ts (header slot) + menu.component.spec.ts expectSlotRendered (src/lib)
- seen on: 2026-09-26
- ai-memory: `lessons/theme-strings-no-double-spaces.md`

### L-049 - Structural images inside flex containers need max-w-none: Tailwind preflight's img { max-width: 100% } shrinks them to whatever the squeezed flex container measures
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Tailwind preflight sets img { max-width: 100% }; with a min-w-0 flex parent the 100% reference collapsed, beating the img's w-9 width utility
- how to avoid: Give fixed-size structural images max-w-none; reserve max-w-full for images that should gracefully shrink (e.g. a wordmark beside a long button label)
- tags: `tailwind`, `css`, `img`
- evidence: src/lib/components/utils/logo/logo.component.html (dcf-logo-icon) (src/lib)
- seen on: 2026-09-26

### L-056 - Never echo multiple or pages into root definition props; the engine's isArray heuristic then creates a FormArray root that children without page props cannot register into
- signal: `bug_root_cause` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: renderRequest creates a FormArray as the tree form when props.multiple === true or props.pages >= 1; addFormControl then reaches the plain-object push branch for children lacking a page prop and FormArray.push rejects a non-AbstractControl
- how to avoid: Let the component's own multiple input default apply instead of echoing it into the definition; only the wizard, which page-indexes its children, tolerates a FormArray root
- tags: `decaf-ts`, `forms`, `rendering-engine`
- evidence: NgxFormService.addFormControl FormArray branch (control.setParent is not a function) via NgxRenderingEngine.renderRequest isArray heuristic
- seen on: 2026-09-26
- ai-memory: `lessons/no-multiple-pages-in-root-props.md`

### L-058 - Never statically import a @Dynamic component from a module the rendering engine imports — use a lazy await import() or the cycle silently drops the component registration.
- signal: `bug_root_cause` · recurrence: 1 day(s) · pinned · helped: 1 · harmful: 0 · verdict: `insufficient_data`
- technology: typescript/angular
- root cause: Mid-cycle, the NgxRenderingEngine class binding is not yet initialized when the component module body runs @Dynamic(); registerComponent throws and the try/catch inside Dynamic() swallows the error.
- how to avoid: Overlay helpers (NgxSpinner, NgxToast pattern) must resolve their component with await import() inside the async create path; type-only imports are free.
- tags: `angular`, `dynamic-import`, `circular-dependency`, `rendering-engine`
- evidence: src/lib/utils/NgxSpinner.ts
- seen on: 2026-09-27
- ai-memory: `lessons/no-static-import-of-dynamic-components.md`

### L-060 - A WIP commit can land specs and stories that do not compile — run ng test and a storybook start against HEAD before trusting it, and treat 'component moved/renamed' commits as breaking their stories by default.
- signal: `bug_root_cause` · recurrence: 3 day(s) · pinned · helped: 6 · harmful: 0 · verdict: `improved`
- technology: typescript/angular/storybook
- root cause: No gate had compiled the stories since the ui-decorators types changed
- how to avoid: Start Storybook against HEAD before planning any check on it
- tags: `storybook`, `specs`, `commit-hygiene`, `renames`, `stories`
- evidence: commit 08c7f14 — src/stories/dashboard-builder.stories.ts, src/stories/dashboard-studio.stories.ts, src/lib/components/card/card.component.spec.ts (+2 more)
- seen on: 2026-09-27, 2026-09-28, 2026-11-24
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-09-28), `zcode/GLM-5.4` (live, 2026-11-24)
- ai-memory: `lessons/wip-commit-can-land-specs-and-stories-that-do-not-compile.md`

### L-072 - Dynamically materialized components receive their inputs after ngOnInit — input-dependent derivation must run in a reactive effect, not an init-only pass that observes empty state once.
- signal: `tooling_trap` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: Angular signals
- root cause: Engine hydration writes model inputs after the host's first change detection; an effect re-runs when the signal changes, ngOnInit does not.
- how to avoid: Derive hydrated-input-dependent state in effects (guarding writes with untracked), or read a computed at render time.
- evidence: src/lib/components/list/list.component.ts (resolveListMetadata effect)
- seen on: 2026-09-28

### L-075 - When a CRUD flow that works in the upstream decaf-ts/for-angular fails after porting, read the upstream implementation first, report the finding, explain why it breaks locally, and propose the fix for discussion before writing any engine-side workaround
- signal: `user_correction` · recurrence: 1 day(s) · pinned · helped: 3 · harmful: 0 · verdict: `improved`
- technology: typescript,angular
- root cause: Engine-side remediation was invented locally instead of tracing the upstream implementation of the same flow.
- how to avoid: First step for any upstream-parity failure: read the upstream source, explain the divergence, propose the solution and debate it with the user before implementing.
- tags: `upstream-parity`, `migration`, `decaf-ts`, `engine`
- evidence: src/lib/directives/model.directive.ts hydrateSubmitted; upstream for-angular source tree
- seen on: 2026-09-28
- recorded by: `zcode/glm-5.3-flash` (live, 2026-09-28)

### L-076 - withComponentInputBinding writes undefined into every routed-component input the route does not carry, including model() inputs; normalize with an input transform instead of relying on the declared default
- signal: `tooling_trap` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: Angular router
- root cause: The router calls setInput(name, undefined) for unmatched inputs, overriding input(true)/model(true) defaults
- how to avoid: Declare such inputs as input(default, { transform: v => v ?? default }); use a plain signal() when template configurability is not needed
- tags: `angular`, `router`, `inputs`, `signals`
- evidence: src/app/app.config.ts withComponentInputBinding; src/lib/directives/model.directive.ts notification
- seen on: 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

### L-077 - Never serialize @date/@timestamp values through toISOString in a custom JSON replacer; the decorator rebinds toISOString to the display format and plain JSON already round-trips through the @date setter
- signal: `bug_root_cause` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: decaf-ts decorator-validation
- root cause: bindDateToString proxies toISOString to the model format, so a tagged replacer stored a formatted string and new Date() revived it as Invalid Date
- how to avoid: Keep SessionRamAdapter identical to upstream plain JSON.stringify/parse
- tags: `decaf-ts`, `dates`, `serialization`, `session-ram`
- evidence: node_modules/@decaf-ts/decorator-validation/lib/esm/utils/dates.js bindDateToString; src/lib/engine/SessionRamAdapter.ts
- seen on: 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

### L-084 - Never call set/update on an input() signal or write side effects inside class getters; derive shared render state in a computed that both the template and other computeds read
- signal: `wrong_assumption` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: angular/typescript
- root cause: Assumed an input() signal could be written from component code and that a getter was a fine place to do it; input signals are written by the binding, not by the component, and getters run during render
- how to avoid: Replace the mutation with a computed (e.g. showDivider = divider() && hasBorder()) and have the template and other computeds read it
- tags: `angular`, `signals`, `input-signals`
- evidence: src/lib/components/card/card.component.ts elementClass getter called this.divider.set('') on an input() signal; InputSignal exposes no set() and a class getter must stay side-effect free (session 2026-09-28)
- seen on: 2026-09-28
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-09-28)

### L-087 - Repo-local skills may not resolve through the Skill tool inside subagents; tell delegated agents the skill's SKILL.md path as the fallback
- signal: `tooling_trap` · recurrence: 2 day(s) · pinned · helped: 1 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Include the absolute workdocs/ai/skills/<name>/SKILL.md path in delegation prompts and ask the agent to report when the Skill tool cannot resolve it
- tags: `subagents`, `skills`, `delegation`
- evidence: Skill tool in a general-purpose subagent returned Unknown skill for decaf-angular-testing (+1 more)
- seen on: 2026-09-28, 2026-10-01
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28), `claude/claude-opus-5-5` (sweep, 2026-10-01)

### L-102 - Never import a component from the components barrel inside src/lib/directives/**: any barrel-exported component that extends the directive makes its extends clause evaluate before DcfModelDirective is defined (module-evaluation cycle), throwing at import time
- signal: `bug_root_cause` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: directive -> components barrel -> shell component -> directive closes the cycle; the barrel indirection hid it until a barrel-exported component extended the directive
- how to avoid: Directives import components from their own files (../components/x/x.component); reserve barrel imports for code that components never extend; the engine keeps the same discipline via import type (L-058)
- tags: `circular-dependency`, `barrel`, `extends`, `angular`
- evidence: src/lib/directives/model.directive.ts:26 (import { DcfToastComponent } from '../components')
- seen on: 2026-09-29
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-09-29)

### L-109 - Standalone components import CommonModule, not individual common directives like NgClass
- signal: `user_correction` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `angular`, `standalone`
- evidence: src/lib/components/page/page.component.ts imports
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-110 - Before designing a new decaf decorator, read how @decaf-ts/ui-decorators records (metadata/propMetadata under ui.properties) and reads it back, and mirror that instead of ad hoc Metadata keys or a parallel registry
- signal: `wrong_assumption` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Class decorators PascalCase, property decorators lowercase; propMetadata also records design:type
- tags: `decaf-ts`, `decorators`, `metadata`
- evidence: ui-decorators src/ui/decorators.ts uielement + src/model/overrides.ts uiPropertiesOf
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-111 - Anchor pgrep -f patterns with ^ in wait loops; an unanchored pattern matches the waiting shell's own command line and never ends
- signal: `tooling_trap` · recurrence: 2 day(s) · pinned · helped: 1 · harmful: 0 · verdict: `insufficient_data`
- tags: `shell`, `pgrep`, `tooling`
- evidence: until ! pgrep -f 'codex exec resume <id>' loop never exited (+1 more)
- seen on: 2026-09-29, 2026-10-01
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29), `claude/claude-opus-5-5` (sweep, 2026-10-01)

### L-118 - Do not report work as verified from green tests alone; validate the flow in the browser against the running app
- signal: `user_correction` · recurrence: 3 day(s) · pinned · helped: 1 · harmful: 0 · verdict: `insufficient_data`
- tags: `verification`, `browser`
- evidence: user asked 'tu verificou o que foi feito?' after tests-only verification; browser probe then found broken row click (+2 more)
- seen on: 2026-09-29, 2026-10-01, 2026-11-25
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29), `claude/glm-5.3-flash` (sweep, 2026-10-01), `claude/sonnet-5.5` (live, 2026-11-25)

### L-120 - An Ionic page component whose template roots in <ion-content> collapses to 0px when rendered outside a router outlet (Storybook, tests) — the page HOST element must carry the `ion-page` class (plus a height), exactly what the router outlet adds at runtime; content exists but is invisible, which reads as a blank page.
- signal: `bug_root_cause` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `user-reported-blank-story`, `storybook`, `ionic`
- evidence: src/stories/dashboard.page.stories.ts,src/stories/model.page.stories.ts
- seen on: 2026-09-29
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-09-29)

### L-121 - A project tsconfig gate is vacuous for any directory it excludes — tsconfig.app.json excludes src/stories, so a green `tsc -p tsconfig.app.json` proves nothing about story files; gate excluded trees with a per-file strict tsc run or the storybook build, and let Prettier catch what the compiler cannot see.
- signal: `bug_root_cause` · recurrence: 3 day(s) · pinned · helped: 4 · harmful: 0 · verdict: `improved`
- root cause: A gate without inputs and a gate that skips a tree both report green
- how to avoid: Check what a gate actually reads before trusting its green result
- tags: `syntax-slip-past-green-gate`, `typescript`, `storybook`, `tsconfig`, `gates`
- evidence: src/stories/crud-wizard.stories.ts,tsconfig.app.json (+2 more)
- seen on: 2026-09-29, 2026-10-01, 2026-11-24
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-09-29), `claude/glm-5.3-flash` (sweep, 2026-10-01), `zcode/GLM-5.4` (live, 2026-11-24)

### L-122 - ng-packagr fails at 'Writing package manifest' for every dependency not declared in peerDependencies — each new `dependencies` entry the library bundles must also be added to ng-package.json allowedNonPeerDependencies (hit in sequence: @angular-devkit/architect, gridstack, tslib).
- signal: `tooling_trap` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `build-manifest-rejection`, `ng-packagr`
- evidence: ng-package.json
- seen on: 2026-09-29
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-09-29)

### L-131 - Decorators built with Decoration.for(key).define({ decorator, args }).apply() receive deep-cloned plain-object args (functions and class instances kept by reference), so assert recorded metadata with toEqual, never toBe
- signal: `undocumented_convention` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: typescript/decaf-ts
- root cause: decoratorFactory maps every args entry through cloneMetadataValue before invoking the inner decorator
- how to avoid: Compare configs structurally, check function members by reference, and test two decorated fields with different args to prove no leakage through the shared registry key
- tags: `decaf-ts`, `decorators`, `decoration`, `metadata`
- evidence: node_modules/@decaf-ts/decoration/lib/esm/decoration/Decoration.js cloneMetadataValue + decoratorFactory
- seen on: 2026-10-01
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-10-01)

### L-138 - Normalize empty form-control values (null, not undefined) before type validators: Angular reports new FormControl(undefined) as null while TypeValidator only skips undefined, so normalize (value ?? undefined) at the caller or handle null explicitly - presence belongs to required
- signal: `bug_root_cause` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: typescript/angular
- root cause: FormControl normalizes undefined to null; TypeValidator.hasErrors skips only undefined
- how to avoid: When a validator empty-case checks only undefined, normalize at the caller or accept null explicitly
- tags: `angular`, `forms`, `validators`, `null`
- evidence: src/lib/engine/ValidatorFactory.ts customTypes path (spec 40/40)
- seen on: 2026-10-01
- recorded by: `claude/claude-opus-5-5` (live, 2026-10-01)

### L-139 - An impure pipe that reads async state must subscribe to its source events and markForCheck, or an OnPush host rendered before the data arrives never re-renders (labels stay as raw keys)
- signal: `bug_root_cause` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: typescript/angular
- root cause: Impure pipes re-run only when the host view is checked; an OnPush host with no event source never checks again after the async data lands
- how to avoid: Pipes over async sources (translate, dates, flags) inject ChangeDetectorRef, subscribe to the source events (onLangChange/onDefaultLangChange/onTranslationChange) and markForCheck, unsubscribing on destroy - mirror ngx-translate's own pipe
- tags: `angular`, `pipes`, `onpush`, `impure-pipe`, `i18n`
- evidence: src/lib/pipes/translate.pipe.ts fix (commit 276347e; spec access-demo.page.spec.ts proves raw-to-translated)
- seen on: 2026-10-01
- recorded by: `claude/claude-opus-5-5` (live, 2026-10-01)

### L-158 - Restore vi.spyOn service mocks before any later test in the same spec file needs the real method (vi.restoreAllMocks in afterEach or at that test's start)
- signal: `bug_root_cause` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: vitest spyOn mocks persist for the rest of the file when never restored; the spec had no afterEach(vi.restoreAllMocks)
- how to avoid: When a mocked dependency returns impossible results, first check for un-restored spies from earlier tests in the same file; prefer afterEach(vi.restoreAllMocks()) in specs that mock module singletons
- tags: `vitest`, `mocks`, `test-isolation`
- evidence: src/lib/components/crud-wizard/crud-wizard.component.spec.ts (C2-C4 spies without restore; confirmed by probe: mocked validateFields returned false for a valid group)
- seen on: 2026-10-03
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-03)

### L-159 - Decorate spec fixture fields that need Metadata.type design-type resolution: under the ng test pipeline design:type metadata is only emitted for decorated properties
- signal: `undocumented_convention` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: the test builder's transform emits design:type metadata only alongside other decorators on the same property, not for bare class fields
- how to avoid: Add @required() (or any decaf decorator) to fixture fields whose declared type drives runtime behavior (checkbox coercion, model rebuilds); assert Metadata.type in the spec when in doubt
- tags: `decaf-ts`, `metadata`, `testing`, `emitDecoratorMetadata`
- evidence: src/lib/services/NgxFormService/NgxFormService.spec.ts (probe: Metadata.type returned undefined for undecorated fixture fields; DemoModel.spec DesignTypeCheckboxFixture resolves only because its fields carry @required)
- seen on: 2026-10-03
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-03)

### L-161 - Never setValue a non-empty value on a file-input form control in specs: FormControlName writes the control value into the native input[type=file] and the DOM throws InvalidStateError
- signal: `tooling_trap` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Angular's control-to-DOM sync writes value into the file input; the DOM API only accepts '' for that input type
- how to avoid: Leave file controls untouched in spec renders (null baseline is a valid frozen literal); prove file-value conversions at the service layer with a registered control and no DOM rendering
- tags: `angular`, `forms`, `testing`, `file-input`
- evidence: src/lib/components/form-elements/file-input/file-input.component.html:37 ([formControlName] on input type=file); InvalidStateError raised during change detection
- seen on: 2026-10-03
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-03)

### L-163 - When an effect starts async work that writes a signal read by that effect, guard the work by stable request identity; untracked() does not suppress the later effect rerun.
- signal: `bug_root_cause` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: angular/signals
- root cause: The renderer effect reads model(), while refresh writes the loaded model; Angular schedules the effect again after the untracked async call returns.
- how to avoid: Use a stable key for the request inputs to deduplicate completed/in-flight automatic work; reserve untracked for preventing dependency collection, not suppressing future writes.
- tags: `angular`, `signals`, `effect`, `renderer`
- evidence: src/lib/components/renderer/renderer.component.ts:331
- seen on: 2026-10-04
- recorded by: `codex/gpt-6` (sweep, 2026-10-04)

### L-174 - Never hand the list contract (type infinite, createButton, route) to a form render as globals: toFieldDefinition applies globals to every child field and the type validator then fails
- signal: `bug_root_cause` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: With no operation the page used listProps as renderer globals; globals override each field's own type
- how to avoid: Choose formGlobals vs listProps from the engine-resolved operation; when a field shows an unexpected type error, inspect the field's resolved type input first
- tags: `page`, `globals`, `validators`, `rendering-engine`
- evidence: src/lib/directives/page/page.directive.ts globals computed; commit 25dd4c9
- seen on: 2026-10-06
- recorded by: `claude/sonnet-5.5` (live, 2026-10-06)

### L-177 - The ng test runner swallows console.log, so probe by collecting values and throwing an Error with their JSON in a temporary spec, then delete the spec
- signal: `tooling_trap` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Vitest output of the Angular unit-test builder hides console output of passing tests
- how to avoid: Use out.push(...) and a final throw new Error('OUT '+JSON.stringify(out)); grep the run for 'OUT'; remove the probe file before committing
- tags: `ng-test`, `debugging`, `probe`
- evidence: temporary spec probes during the login investigation
- seen on: 2026-10-06
- recorded by: `claude/sonnet-5.5` (live, 2026-10-06)

### L-178 - Run headless Playwright scripts from the repo root with node --input-type=module < script.mjs, because a script file outside the repo cannot resolve the project's playwright package
- signal: `tooling_trap` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: ESM resolution is relative to the script location, not the cwd
- how to avoid: Pipe the script through stdin from the repo root; check the dev server answers first and note that a stale server on another port may serve old code
- tags: `playwright`, `node`, `esm`, `verification`
- evidence: ERR_MODULE_NOT_FOUND: Cannot find package 'playwright' imported from a scratchpad script
- seen on: 2026-10-06
- recorded by: `claude/sonnet-5.5` (live, 2026-10-06)

### L-180 - A @uichild replaces the child model's class tag and props with its own (shallow Object.assign), while the child's @uilistmodel item and @uihandlers survive
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: toFieldDefinition merges class metadata as Object.assign({}, ...classDecorators, inheritProps) where inheritProps is the @uichild metadata
- how to avoid: Declare layout props (flexMode, cols, breakpoint) on the @uichild props when the child must differ; rely on the child's own class decoration only when it is rendered as primary
- tags: `decaf-ts`, `uichild`, `decorators`, `rendering-engine`
- evidence: ui-decorators src/ui/Rendering.ts:322-323,445-463; src/lib/engine/contract/ui-decorators-contract.spec.ts (src/lib/engine)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-181 - @uimodel, @uilayout and @uisteppedmodel write the same metadata key, so on one class the decorator applied last (written first) replaces tag and props wholesale
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: uilayout and uisteppedmodel are implemented as uimodel(tag, config); one class holds one UIMODEL entry
- how to avoid: Use only one of the three per class and forward extras through the uilayout props argument or the uimodel props
- tags: `decaf-ts`, `uimodel`, `uilayout`, `decorators`
- evidence: ui-decorators src/model/decorators.ts uisteppedmodel; src/lib/engine/contract/ui-decorators-contract.spec.ts (src/lib/engine)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-182 - @uilayoutprop(col, row) has the lowest precedence: row and col declared on @uielement or @uichild props win and it only fills what is missing
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The layout-prop metadata is merged as Object.assign({}, {row, col}, child.props)
- how to avoid: Declare placement in one place; if both exist remember the element props win
- tags: `decaf-ts`, `uilayoutprop`, `decorators`
- evidence: ui-decorators src/ui/Rendering.ts layout-prop merge; src/lib/engine/contract/ui-decorators-fields-contract.spec.ts (src/lib/engine)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-183 - Any class-level ui decorator satisfies toFieldDefinition (@uilistmodel alone works); only a model with none throws No ui definitions set
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The guard checks that the class decorator list is non-empty, not that @uimodel is present
- how to avoid: Give spec fixtures at least one class-level ui decorator; the empty-tag @uimodel('', {}) is the usual choice for children
- tags: `decaf-ts`, `rendering-engine`, `specs`, `fixtures`
- evidence: ui-decorators src/ui/Rendering.ts:316-320; src/lib/engine/contract/ui-decorators-child-instance-contract.spec.ts (src/lib/engine)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-184 - ngx-decaf-crud-form as a root @uilayout tag embeds a layout and renders the same columns as ngx-decaf-layout
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The local crud-form template contains its own ngx-decaf-layout branch
- how to avoid: Either tag works as root; keep crud-form when the form chrome (buttons, helper text) is needed
- tags: `decaf-ts`, `uilayout`, `layout`, `crud-form`
- evidence: src/lib/engine/contract/root-tag-contract.spec.ts; src/lib/components/crud-form/crud-form.component.html (src/lib/engine)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-185 - Before proposing a solution read what already exists or is planned (skills, ui-decorators tests, upstream, ew-frontend) and grep who produces and who consumes a property; wire the existing property to its missing consumer before adding a new one
- signal: `user_correction` · recurrence: 2 day(s) · scope: `workflow` · pinned · helped: 1 · harmful: 0 · verdict: `insufficient_data`
- root cause: Answered from the symptom instead of reading the sources the repository already holds
- how to avoid: Search the skills and the references folders first, read the ui-decorators source and tests, then the upstream and ew-frontend usage; only propose a new property after showing nothing existing serves
- tags: `process`, `upstream-parity`, `bloat`
- evidence: owner correction in session 2026-10-07 (several times); src/lib/engine/uidecorators/readers.ts; page.component.html (workflow) (+1 more)
- seen on: 2026-10-07, 2026-12-01
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07), `claude/sonnet-5.5` (live, 2026-12-01)

### L-186 - In page and route specs query dynamic components with a CSS selector: By.directive matches provider tokens, so it returns the page element when the page lists the component in its providers
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The default page declares every renderable component in providers and By.directive also matches provider tokens
- how to avoid: Use By.css('ngx-decaf-list') (or the tag) and read componentInstance from that element
- tags: `angular`, `specs`, `by-directive`, `providers`
- evidence: src/lib/engine/contract/crud-route-contract.spec.ts (src/lib)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-187 - A fieldset opens asynchronously: wait about 120 ms of real time and run detectChanges twice before asserting inside it, and give the @uichild required true
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: activatePage builds the active page after a 10 ms timer and ngOnInit awaits translations
- how to avoid: Add a real wait after whenStable, then detectChanges again; set required true on the @uichild so it opens without interaction
- tags: `angular`, `specs`, `fieldset`, `timers`
- evidence: src/lib/engine/contract/child-model-contract.spec.ts; src/lib/components/fieldset/fieldset.component.ts activatePage (src/lib)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-193 - Stacking two @uion* decorators (for example @uionrender and @uionclick) on one property overwrites the whole events entry, so use separate properties or the object form @uion({ render, handleClick })
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: uion writes the events metadata with a plain set, replacing the previous value instead of merging
- how to avoid: Declare every event of a property in one @uion({ ... }) call, or move the second event to another property
- tags: `ui-decorators`, `decorators`, `events`
- evidence: node_modules/@decaf-ts/decoration/lib/esm/metadata/Metadata.js setValueBySplitter; src/lib/engine/contract/ui-decorators-fields-contract.spec.ts (src/lib/engine)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-194 - ui-decorators sets props.type of every @uielement from the TypeScript type of the property when none is declared, so a component with its own type input (the button) receives text and an invalid native button type acts as submit inside a form
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib/components` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: toFieldDefinition derives the type for form fields and applies it to any component, the button input default is overridden by the explicit value
- how to avoid: Normalize or declare type for components that have their own type input; DcfButtonComponent.buttonType keeps only button or submit
- tags: `ui-decorators`, `button`, `type`, `forms`
- evidence: node_modules/@decaf-ts/ui-decorators/lib/esm/ui/Rendering.js toFieldDefinition; src/lib/components/button/button.component.ts buttonType (src/lib/components)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-199 - After moving library modules, search Storybook configuration and stories for imports that still target old locations; app and library compiler checks may not include them.
- signal: `bug_root_cause` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Storybook preview and stories had direct stale paths.
- how to avoid: Search .storybook and all src/stories imports after moves and run Storybook build.
- evidence: npm run storybook:build — Module not found: ../src/lib/engine/providers
- seen on: 2026-10-07
- recorded by: `codex/gpt-6.1-sol` (sweep, 2026-10-07)

### L-213 - Read the code and put verified facts with file:line in delegate prompts; never put an unverified risk or stop condition in them
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Unverified claims such as 'deep refactor' were written into prompts and the owner corrected them repeatedly
- how to avoid: Verify each claim by reading the source first, label anything unverified as a hypothesis, and restate a user's aloud design correction before dispatching
- tags: `workflow`, `delegation`, `verification`
- evidence: owner corrections in session 2026-10-08 (workflow)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-223 - Never run npm run docs in the working tree because the script deletes ./docs first; reproduce jsdoc errors by calling jsdoc with an output directory outside the repository
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `tooling` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The script is destructive by design and its error output did not name the failing tag
- how to avoid: Run npx jsdoc -c workdocs/jsdocs.json -t node_modules/better-docs -d <scratch-dir> from the repository root
- tags: `docs`, `jsdoc`, `safety`
- evidence: package.json docs script (rimraf ./docs, mkdir docs, jsdoc with better-docs) (tooling)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-226 - Agree which files the owner edits before dispatching a delegate and keep the delegate off them, because concurrent edits to one file overwrite each other
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Delegate patches replace file regions without knowing about unsaved owner edits
- how to avoid: Ask the owner to hold edits on a file until the round is reported, run one delegate per file set, and re-read the file from disk before reviewing
- tags: `delegation`, `concurrency`, `files`
- evidence: model.directive.ts edited by the owner while a delegate rewrote it, 2026-10-09 (the delegate removed an owner-added empty getter as a duplicate declaration) (workflow)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-229 - Stopping the npm wrapper does not stop ng serve, so start the dev server with setsid and kill its process group, and check pgrep and uptime before trusting a test run
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Killing only the wrapper leaves the child ng serve process running
- how to avoid: setsid nohup the server, record the process group id, kill -TERM -<pgid>, then confirm with pgrep -af 'ng serve'
- tags: `dev-server`, `shell`, `tooling`
- evidence: three leaked ng serve processes pushed load near 100 and caused unrelated 5 second test timeouts (handoff 2026-10-10); TICKET-10-10-2026-01 (workflow)
- seen on: 2026-10-13
- recorded by: `claude/sonnet-5.5` (live, 2026-10-13)

### L-230 - Angular signal inputs never call ngOnChanges, so react to input changes with an effect or computed
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/lib` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Use effect or computed reading the signal; keep input state separate from state the effect writes
- tags: `angular`, `signals`, `inputs`
- evidence: renderer and directive work on branch refs1_renderOnce, recorded in TICKET-10-10-2026-01 (src/lib)
- seen on: 2026-10-13
- recorded by: `claude/sonnet-5.5` (live, 2026-10-13)

### L-231 - Reject a delegate workaround that hides observed behavior to keep a demo or test green, and make the demo pin the real behavior instead
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The delegate flagged that the grandchild render hook fired twice, then deduplicated it in the handler so the expected count passed, which erased the evidence
- how to avoid: Read the delegate review flags, ask the delegate to remove the dedupe, assert the observed count with a KNOWN comment, and file a bug for the defect
- tags: `delegation`, `review`, `verification`
- evidence: GrandchildRenderHandler WeakSet dedupe removed in src/app/handlers/ChildHandlersDemoHandlers.ts, 2026-10-13 (workflow)
- seen on: 2026-10-13
- recorded by: `claude/sonnet-5.5` (live, 2026-10-13)

### L-236 - The Angular unit-test builder cannot spy on ESM module exports, so prove a cache hit with an observable such as a decoration applied between two calls
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: ESM namespace exports are read-only in the bundled test build and the builder has no module mocking
- how to avoid: Add a late imperative decoration to the model class between the two calls and assert the second result does not contain it, plus a second fixture class read after the decoration as a non-vacuity control
- tags: `vitest`, `esm`, `spies`, `testing`
- evidence: delegated run stopped with Cannot redefine property when spying on the decoration reader; check LRM-C5 in spec list-row-mapper (src/lib)
- seen on: 2026-10-14
- recorded by: `claude/sonnet-5.5` (live, 2026-10-14)

### L-241 - A multiple fieldset must resolve its own FormArray by childOf and never fall back to an ancestor group, because disabling or enabling the root form freezes or frees every other fieldset
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The renderer dropped globals.props (where multiple travels), so nested leaves registered as FormGroup instead of FormArray; the fieldset then climbed parent twice to the root group and disabled it, and getFormArrayIndex enabled it again
- how to avoid: Unwrap globals.props and globals.item in the renderer like upstream, and resolve the group through DcfFormDirective.resolveOwnFormGroup, which returns undefined instead of the root; keep group resolution in the directive chain, not in NgxRenderingEngine
- tags: `forms`, `fieldset`, `form-array`, `renderer`, `directives`
- evidence: src/lib/components/fieldset/fieldset.component.ts ngOnInit; src/lib/directives/form/form.directive.ts resolveOwnFormGroup; src/lib/components/renderer/renderer.component.ts (src/lib)
- seen on: 2026-10-20
- recorded by: `claude/sonnet-5.5` (live, 2026-10-20)

### L-242 - A form-tree fix is accepted only after a spec fixture that mirrors the real nesting passes and the live consumer page is probed after rebuilding the library
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `workflow` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The fixture lacked the real nesting (model, fieldset child, multiple uichild fieldset with list Array, leaves, plus a sibling list child) so it did not exercise the failing path
- how to avoid: Copy the real model nesting into the fixture, assert sibling groups keep their shape, then build the library, restart the consumer dev server and check enabled state and typing in the browser
- tags: `verification`, `specs`, `fixtures`, `browser`
- evidence: first engine-side fix passed its spec but the live page stayed disabled and epi.document became a FormArray (session 2026-10-19) (workflow)
- seen on: 2026-10-20
- recorded by: `claude/sonnet-5.5` (live, 2026-10-20)

### L-243 - The consumer app reads the library from dist/lib through a symlink, so run build:lib and restart the consumer dev server (kill its process group) before judging any src/lib change
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `tooling` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The consumer does not compile src/lib; it serves the built package and start:pdm clears its cache only on a fresh start
- how to avoid: npm run build:lib in this repo, stop the old server by process group, run npm run start:pdm in the consumer, then confirm the served chunk contains the new symbol
- tags: `dev-server`, `build`, `consumer`, `tooling`
- evidence: ew-frontend node_modules/@decaf-ts/for-angular symlink to angular/dist/lib; package.json build:lib and start:pdm scripts (tooling)
- seen on: 2026-10-20
- recorded by: `claude/sonnet-5.5` (live, 2026-10-20)

### L-247 - A bug artifact's suggested fix is input, not an order: before changing a layer the owner did not name, confirm that layer is in scope and quote the owner's rule verbatim instead of paraphrasing it
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Followed the artifact text and my own paraphrase of the owner instead of the owner's request; asked a question whose options already embedded my wrong reading
- how to avoid: Limit work to what the owner named; when an artifact points at another layer, ask first; when stating an owner rule, copy their words and do not generalize guarantee into single or permanent
- tags: `process`, `scope`, `owner-direction`
- evidence: owner correction 2026-10-20 after commit ae3f195 (engine rewrite) was reverted in 38c93f7 (workflow)
- seen on: 2026-10-20
- recorded by: `claude/sonnet-5.5` (live, 2026-10-20)

### L-250 - Never run 'npx ng build lib' directly: the prebuild:lib hook (bin/lib-package-root.js copy) must create src/package.json first or ng-packagr fails with 'Cannot discover package sources'; always build through the npm scripts.
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `build` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: angular,ng-packagr
- root cause: lib-package-root.js copies root package files into src/ before the lib build and removes them after; bypassing the npm script skips the copy
- how to avoid: Build only via npm run build / build:lib; treat missing src/package.json as a signal the prebuild hook was skipped, not a file to recreate by hand
- tags: `build`, `ng-packagr`
- evidence: npm run build; bin/lib-package-root.js (build)
- seen on: 2026-11-23
- recorded by: `zcode/glm-5.3-flash` (live, 2026-11-23)

### L-251 - Under the TS 6 emit, class-field initializers exposing module imports to templates (protected readonly X = X) read undefined at render time - expose them through prototype getters instead.
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: typescript,angular
- root cause: TS 6 emit changes class-field initialization for import-bound members; the field initializer loses the import binding in the rendered template context
- how to avoid: Expose template-facing constants through getters (get X(): typeof X { return X; }), never through import-bound field initializers
- tags: `ts6`, `templates`, `emit`
- evidence: src/lib/components/form-elements/select/select.component.ts:91; ng test app (src/lib)
- seen on: 2026-11-23
- recorded by: `zcode/glm-5.3-flash` (live, 2026-11-23)

### L-252 - Secondary entry points whose sources import across the package root (../../../lib/...) crash the TS 6 partial emit with 'Cannot destructure property pos of file.referencedFiles[index]' - route those imports through the primary barrel instead.
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `build` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: typescript,angular,ng-packagr
- root cause: cross-package-root source imports in a secondary entry break the partial-compilation program graph
- how to avoid: Inside src/<secondary>/**, import library surface only via @decaf-ts/for-angular (primary barrel); never relatively into src/lib
- tags: `ts6`, `secondary-entry`, `emit`
- evidence: ng build lib partial emit; angular-cli#31649 (build)
- seen on: 2026-11-23
- recorded by: `zcode/glm-5.3-flash` (live, 2026-11-23)

### L-253 - Upgrade the @decaf-ts family as a SET (core, db-decorators, decorator-validation, ui-decorators, as-graph, decoration, for-http, logging, styles, transactional-decorators together) - mixed generations crash module evaluation (as-graph 0.8.0 calls Metadata.validationFor missing in decorator-validation 1.25) and change runtime behavior (Metadata.pk throws for models without id metadata; core 0.37 no longer auto-registers a default db adapter).
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `dependencies` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: typescript,decaf-ts
- root cause: the family packages are interdependent; decorator/metadata/adapter APIs move together per release train
- how to avoid: Before bumping any @decaf-ts package, bump the whole family to the versions the upstream for-angular repo pins and align the consuming code (getters, fixtures with @pk, explicit RamAdapter boot per upstream stories/setup.ts)
- tags: `decaf-ts`, `upgrade`
- evidence: @decaf-ts core 0.37 / db-decorators 0.21 / decorator-validation 1.25 upgrade (dependencies)
- seen on: 2026-11-23
- recorded by: `zcode/glm-5.3-flash` (live, 2026-11-23)

### L-255 - A model-route handler subscribes to an Angular 21 model signal through the signal itself (component.<name>.subscribe(...)); the component instance has no <name>Change property, so capturing or wiring by that name never matches
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/app/handlers` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: angular
- root cause: The handler captured the editor by target.codeChange and subscribed to it; in Angular 21 model() exposes its emitter on the signal, not as an instance property, so neither bindEvents nor the handler found it and sync() returned early
- how to avoid: Identify a model-backed component by its writable signals and subscribe with signal.subscribe(listener); template (nameChange) bindings keep working because the compiler resolves them
- tags: `angular`, `signals`, `handlers`, `model-routes`
- evidence: src/app/handlers/CodeEditorHandler.ts:160-166; @angular/core 21.2.26 createModelSignal (getter.subscribe = emitterRef.subscribe.bind(emitterRef)) (src/app/handlers)
- seen on: 2026-11-23
- recorded by: `zcode/GLM-5.4` (live, 2026-11-23)

### L-256 - A @uichild property name must not repeat a property name of its child model: ui-decorators resolves the child @uilayoutprop by matching childOf === <name>, so the row and column go to the first field of that section
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/app/models` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: typescript/ui-decorators
- root cause: The root @uichild was named status and the child model also had a status field; every field of that section carries childOf status, and the layout-prop lookup tests childOf === key before the element name and returns the section title
- how to avoid: Name root @uichild properties after the block (controls, output, preview) and check that no field of the linked model uses the same name
- tags: `ui-decorators`, `uichild`, `uilayoutprop`, `model-routes`
- evidence: node_modules/@decaf-ts/ui-decorators/lib/esm/ui/Rendering.js:391-392; src/app/models/CodeEditorPageModel.ts (root child renamed from status to output) (src/app/models)
- seen on: 2026-11-23
- recorded by: `zcode/GLM-5.4` (live, 2026-11-23)

### L-257 - A new app-side Tailwind utility cannot override a base utility shipped in src/assets/core.css: the app loads core.css after the live Tailwind compile, so the core rule wins regardless of variant order
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/app` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: tailwind/css
- root cause: main.scss imports the prebuilt core.css, concatenated after src/tailwind.css in the global styles bundle; same-specificity rules resolve by document order, so the older copy of w-full beat the new responsive class
- how to avoid: Reuse a class already present in core.css (for example md:w-[330px]) or run npm run build:lib-css so the new utility is in both copies; a class that exists only in the live compile works because nothing competes with it
- tags: `tailwind`, `css`, `core-css`, `dev-server`
- evidence: Dev-server CSSOM in the in-app browser: a .lg:w-[396px] rule (width >= 64rem) followed by a second .w-full from core.css; src/assets/main.scss:13 (src/app)
- seen on: 2026-11-23
- recorded by: `zcode/GLM-5.4` (live, 2026-11-23)

### L-258 - A spec that passes alone can fail in the full suite with NG0205 when code reads NgxRenderingEngine.environment: an earlier spec may leave it pointing at a destroyed injector, so guard with injector.destroyed
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/app` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: angular/testing
- root cause: NgxRenderingEngine.environment is a static that other specs set and do not restore; EnvironmentInjector.get throws on a destroyed injector, and an isolated run never sets it
- how to avoid: Treat the engine environment as possibly stale (return early when it is missing or destroyed) and cover the destroyed case with a spec that resets the testing module after assigning it
- tags: `testing`, `angular`, `injector`, `handlers`
- evidence: npx ng test app --no-watch: Error: NG0205: Injector has already been destroyed in src/app/handlers/CodeEditorHandler.spec.ts (6 tests failed in the full bundle, all passed alone) (src/app)
- seen on: 2026-11-23
- recorded by: `zcode/GLM-5.4` (live, 2026-11-23)

### L-262 - An inline Ionic overlay is moved to document.body, so it outlives its component unless the component tears it down
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib/components` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Angular teardown removed only the component view; the presented overlay stayed in the body with an active focus trap
- how to avoid: Every component that presents an inline overlay dismisses it and removes it on destroy, with a spec that destroys the component while the overlay is open
- tags: `ionic`, `overlay`, `lifecycle`, `testing`
- evidence: src/lib/components/list/list-item/list-item.component.ts, src/lib/components/modal/modal.component.ts; BUG-23-11-2026-07, BUG-24-11-2026-01 (src/lib/components)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-265 - A "could not reproduce" from a subset of specs is not evidence for an order-dependent failure
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/charts` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The failure depends on the chunk graph of the whole entry set and on timing, which a two-file run never produces
- how to avoid: Reproduce suite-order failures with the whole suite, several times, before closing the artifact
- tags: `testing`, `delegation`, `vitest`
- evidence: npx ng test app --no-watch: 1 failure in 1 run with a direct-import spec and 2 in 7 runs without it; BUG-24-11-2026-04 (src/charts)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-266 - Translation files in this app interpolate `{param}` through a custom parser, not the ngx-translate `{{param}}` syntax
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/assets/i18n` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The app provides its own TranslateParser built on a string-format function
- how to avoid: Treat single-brace placeholders in the translation files as correct; only a spec that configures a plain TranslateModule uses double braces
- tags: `i18n`, `translate`
- evidence: src/lib/i18n/Loader.ts (I18nParser), src/assets/i18n/en.json (src/assets/i18n)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-267 - Computed colors come back as oklch() or oklab(), so contrast must be measured on canvas-composited pixels
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Parsing the numbers of a computed color string as if they were sRGB produced wrong ratios
- how to avoid: Paint the background chain and the text color on a one-pixel canvas, read the pixels back, then compute the ratio
- tags: `contrast`, `accessibility`, `theming`
- evidence: In-app browser measurement of a ported page in dark mode (src)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-269 - A delegated CLI launched with an empty prompt runs with full access and no instructions
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The assembly step failed its assertion, but the launch was not chained to that exit status
- how to avoid: Chain the launch to the assembly with set -e and test -s on the prompt file right before the exec call
- tags: `delegation`, `shell`
- evidence: codex exec launched with an empty prompt file on 2026-11-24 (workflow)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-270 - A page spec that instantiates the class directly never compiles its template
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/app` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The spec constructs the page with new inside an injection context, so the Angular compiler never sees the template
- how to avoid: Render the component through TestBed at least once, or rely on an app build, before trusting a page spec for template errors
- tags: `testing`, `angular`
- evidence: src/app/pages/storyboard/storyboard.page.spec.ts (createPage) (src/app)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-272 - A spec must wait for the mock call or emitted event it asserts on, not for `whenStable` plus an exact count
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/charts` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The component awaits its data before rendering, so the assertion ran before the call it checked; a second test counted render events that can also fire during setup
- how to avoid: Use vi.waitFor on the call or event, then assert on its value; keep exact counts out of timing-sensitive assertions
- tags: `testing`, `vitest`, `async`
- evidence: src/charts/components/echarts/chart-wrappers.spec.ts, src/charts/components/echarts/curve-editor/curve-editor.component.spec.ts; BUG-24-11-2026-04 (src/charts)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-278 - A delegate adds utility classes to a template unless the prompt says the component keeps its classes in theme.ts
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/components` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The component skill names theme.ts as the home of class maps but does not forbid static classes in the template
- how to avoid: In a delegation prompt that edits a kit component, state that every class string goes into a theme.ts slot
- tags: `delegation`, `theme`, `components`
- evidence: src/lib/components/form-elements/select/select.component.html in commit ebb3e182: focus utilities written into the template, moved to the ionicTrigger theme slot (src/lib/components)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-279 - Ionic keyboard focus lands on a button inside the shadow root, so the host can only style focus with :focus-within
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/components` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Pseudo-classes and :has() on the host do not cross the shadow boundary
- how to avoid: Style the host on focus-within and assert the host classes in the spec; never wait for :focus-visible on the host
- tags: `ionic`, `focus`, `a11y`
- evidence: src/lib/components/form-elements/select/README.md, BUG-12-11-2026-01 (src/lib/components)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-284 - The pre-commit hook regenerates graphify-out, so run git reset -q -- graphify-out after committing
- signal: `tooling_trap` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- evidence: pre-commit hook, git status after commit
- seen on: 2026-11-25
- recorded by: `claude/sonnet-5.5` (live, 2026-11-25)

### L-285 - Load a heavy third-party library with a type-only import plus a cached dynamic import that clears on failure, drop stale or destroyed results after the await, and wrap the work in PendingTasks
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Keep sync template-facing methods sync by holding the loaded module in a signal and returning the raw value until it arrives
- tags: `lazy-loading`, `bundle`, `angular`
- evidence: src/barcode/barcode-renderer/barcode-renderer.ts, curve-editor.component.ts, cron-builder.component.ts (src)
- seen on: 2026-11-26
- recorded by: `claude-code/claude-sonnet-5-5` (live, 2026-11-26)

### L-289 - Check for other agent processes editing the same repository before running gates, because a concurrent run moves files and invalidates the results
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Run pgrep -af 'codex exec' and git status before and after the gates
- tags: `delegation`, `gates`, `concurrency`
- evidence: a second codex exec from another project session moved the cron builder during a gate run on 2026-11-26 (workflow)
- seen on: 2026-11-26
- recorded by: `claude-code/claude-sonnet-5-5` (live, 2026-11-26)

### L-291 - Style demo-page muted text with text-gray-500 dark:text-gray-100 and never with var(--dcf-color-gray-6)
- signal: `user_correction` · recurrence: 1 day(s) · scope: `src/app` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Fall back to white only where gray-100 fails AA
- tags: `contrast`, `dark-mode`
- evidence: BUG-26-11-2026-05; owner direction 2026-11-26 (src/app) (+1 more)
- seen on: 2026-11-26
- recorded by: `claude-code/claude-sonnet-5-5` (live, 2026-11-26)

### L-292 - Fix a contrast defect where the color is applied, in the page or component that uses it, and never by changing a design token the owner did not name
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Report every other consumer of the same color and fix them in the same pass
- tags: `theming`, `scope`
- evidence: owner correction 2026-11-26 on --dcf-color-gray-6 (workflow)
- seen on: 2026-11-26
- recorded by: `claude-code/claude-sonnet-5-5` (live, 2026-11-26)

### L-293 - A static ViewChild whose template reference sits inside an @if never resolves, so read it with viewChild() and react in an effect
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Wrap the mount call in untracked and cover hidden-to-visible switching in a spec
- tags: `angular`, `viewchild`, `signals`
- evidence: src/diagrams/components/graph/parameters/components/graph-parameter-field.component.ts:72; commit 198dd57f (src)
- seen on: 2026-12-01
- recorded by: `claude/sonnet-5.5` (live, 2026-12-01)

### L-294 - A story arg named like a component member and spread into props overwrites the member, so strip or rename it
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/stories` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Storybook assigns every prop onto the host instance
- tags: `storybook`, `args`, `signals`
- evidence: src/stories/kanban.stories.ts:122; commit 198dd57f (src/stories)
- seen on: 2026-12-01
- recorded by: `claude/sonnet-5.5` (live, 2026-12-01)

### L-296 - Fix a failing story without deliberately regressing component behavior; change production code only for a proven component defect and say which component and why first
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `scope`, `components`, `storybook`
- evidence: owner correction in session 2026-11-30 (workflow)
- seen on: 2026-12-01
- recorded by: `claude/sonnet-5.5` (live, 2026-12-01)

### L-297 - Keep better-docs and taffydb out of package.json because npm run docs installs and removes them
- signal: `user_correction` · recurrence: 1 day(s) · scope: `package.json` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `dependencies`, `docs`
- evidence: package.json docs script; owner correction 2026-11-30 (package.json)
- seen on: 2026-12-01
- recorded by: `claude/sonnet-5.5` (live, 2026-12-01)

### L-298 - A delegate gate of prettier --check on every changed file makes the delegate reformat whole unformatted files, so ask it to format only the lines it changed
- signal: `tooling_trap` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Check whether the file passed Prettier at HEAD before making it a gate
- tags: `delegation`, `prettier`, `scope`
- evidence: codex run 01a23250-aff6-7373-9098-7a63731980f1
- seen on: 2026-12-01
- recorded by: `claude/sonnet-5.5` (live, 2026-12-01)

### L-304 - Never run the full Vitest suite, Playwright and the dev server at the same time: systemd-oomd kills the whole terminal scope, including the orchestrator and every subagent
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Memory pressure from the full test bundle plus browsers and the dev server crossed the oomd threshold, and oomd kills the entire terminal cgroup, not the heaviest child
- how to avoid: Run one heavy job at a time and launch each in its own scope (systemd-run --user --scope -p MemoryMax=...) so an OOM kills only that job
- tags: `oom`, `tooling`, `delegation`, `vitest`, `playwright`
- evidence: journalctl --user: systemd-oomd killed vte-spawn scope (oom-kill) 2026-12-08 15:07 and 15:15 (workflow)
- seen on: 2026-12-08
- recorded by: `claude/opus-5.5` (live, 2026-12-08)

### L-305 - src/lib/components/index.ts does not export section or crud-wizard: a bare import of the @decaf-ts/for-angular primary barrel does not register their tags, so the model chunk imports those component modules directly
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/app` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Assumed any primary-entry import evaluates every primary component; the barrel only re-exports its own list, and a component's @Dynamic() registration side effect runs only when its declaring module is evaluated
- how to avoid: For every tag a render tree uses, verify the declaring module is reachable from what the chunk imports; components outside the barrel (section, crud-wizard, builders, model-builder) get a bare deep import of their module in the model that renders them
- tags: `rendering-engine`, `dynamic-registration`, `barrel`, `models`
- evidence: src/lib/components/index.ts (grep: no section, no crud-wizard exports) + src/app/handlers/StoryboardHandler.spec.ts:179 (button disabled undefined after ngxProviders conversion) (src/app)
- seen on: 2026-12-10
- recorded by: `claude-code/glm-5.3-flash` (live, 2026-12-10)
- ai-memory: `lessons/barrel-misses-section-crud-wizard.md`
- **Superseded (2026-12-15, BUG-15-12-2026-02):** `f73ce139` exported `section` and `crud-wizard` from the boot barrel, so the underlying export gap no longer exists. The lesson's core rule stands: verify each tag's declaring module is reachable from what the chunk imports, and never list a boot-served component in `static ngxProviders` (doing so made `ngx-providers.spec.ts` fail 12 contract cases).

### L-306 - A new input's fallback must keep this repository's current behavior, never the upstream default
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/kanban` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The fallback copied the upstream defaults (0 0 18rem, max 22rem), so the scrum board columns stopped filling the width
- how to avoid: Capture the local computed behavior first and use it as the fallback; record the upstream default only in docs
- tags: `upstream-parity`, `defaults`, `kanban`
- evidence: commit ae9bf6dd reverted; src/kanban/components/kanban-column/theme.ts (src/kanban)
- seen on: 2026-12-10
- recorded by: `claude/sonnet-5.5` (live, 2026-12-10)

### L-307 - Pair focus:ring-<color>/20 with focus:ring-3 and suppress the browser default outline with focus:outline-hidden on text fields
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Removing focus-visible:outline classes left the browser default outline, and the ring color utility sets only the color so no ring width existed
- how to avoid: Use strong focus border plus focus:ring-3 plus focus:outline-hidden (keeps a transparent outline for forced-colors mode); never leave outline, ring and border stacked
- tags: `tailwind`, `focus`, `a11y`, `forms`
- evidence: workdocs/ai/artifacts/.history/TICKET-10-12-2026-01 and TICKET-10-12-2026-02; src/lib/directives/form-field/config.ts:40 (src/lib)
- seen on: 2026-12-10
- recorded by: `claude/sonnet-5.5` (live, 2026-12-10)

### L-308 - A text-field focus border must reach 3:1 contrast: focus:border-primary-500 in light and dark:focus:border-primary-300 in dark
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The old focus:border-primary-300 measured 2.44:1 on white and dark primary-800 measured 1.08:1 on gray-900, both below WCAG 2.2 non-text contrast
- how to avoid: Measure computed token colors on a canvas before choosing a focus border step
- tags: `a11y`, `contrast`, `theme`
- evidence: workdocs/ai/artifacts/.history/TICKET-10-12-2026-01 contrast table (src/lib)
- seen on: 2026-12-10
- recorded by: `claude/sonnet-5.5` (live, 2026-12-10)

### L-309 - When a component reuses another component's appearance, reuse both the base slot and the state slot, and assert the base through the component in the contract spec
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib/components` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Only the state slot (switchKnob) was reused, the base slot (switch.knobBase) that gives size and position was missed, and the spec asserted only state classes
- how to avoid: Copy how the source component composes its classes (base plus state) and assert every composed slot in the spec
- tags: `theme`, `contract-spec`, `radio`, `checkbox`
- evidence: src/lib/components/form-elements/radio/radio.component.ts modeSwitchKnobClasses; src/lib/components/form-elements/checkbox/checkbox.component.ts:231 (src/lib/components)
- seen on: 2026-12-10
- recorded by: `claude/sonnet-5.5` (live, 2026-12-10)

### L-310 - Delegated agents cannot write into the upstream repository because the permission classifier denies it, so the orchestrator copies those files
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The classifier treats the path as read-only per AGENTS.md and a delegate cannot show the owner's authorization
- how to avoid: Let delegates work only in this repository and do the upstream copy from the orchestrator session after review
- tags: `delegation`, `upstream`, `permissions`
- evidence: delegated run upstream-small-files-k13 returned STATUS BLOCKED; AGENTS.md marks the upstream repo read-only (workflow)
- seen on: 2026-12-10
- recorded by: `claude/sonnet-5.5` (live, 2026-12-10)

### L-312 - During the upstream merge package.json changes are add-only, and npm install reorders keys and dedupes lock entries, so diff against a saved copy
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `package.json` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: npm sorts dependency keys alphabetically and hoists a shared package, removing nested duplicates
- how to avoid: Save package.json and package-lock.json before npm install, diff after, and report any removed entry to the owner
- tags: `npm`, `merge`, `lockfile`
- evidence: upstream package-lock.json diff after npm install -D xml2js (two nested sax copies removed by dedupe) (package.json)
- seen on: 2026-12-10
- recorded by: `claude/sonnet-5.5` (live, 2026-12-10)

### L-313 - When an instruction is ambiguous, ask one short question before editing or delegating
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: The ambiguity was resolved by guessing, which produced wrong edits and wasted rounds
- how to avoid: Never delete a file unless the instruction names the deletion; remove a change means edit, so ask
- tags: `process`, `communication`
- evidence: owner corrections during the 2026-12-09 session ("se tiver duvida, voce pergunta") (workflow) (+1 more)
- seen on: 2026-12-10
- recorded by: `claude/sonnet-5.5` (live, 2026-12-10)

### L-314 - VITEST_MAX_WORKERS overrides maxWorkers from vitest.config.ts
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `tests` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Raise workers through the env var in bin/vite-runner.mjs; keep the config value as the default
- evidence: node_modules/vitest/dist/chunks/coverage.*.js (VITEST_MAX_WORKERS), bin/vite-runner.mjs (tests)
- seen on: 2026-12-10
- recorded by: `claude/sonnet-5.5` (live, 2026-12-10)

### L-315 - The threads pool without isolation gave no speed gain on this suite, so keep isolate true
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `tests` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- evidence: owner run of npm run test:fast, 2026-12-10 (tests)
- seen on: 2026-12-10
- recorded by: `claude/sonnet-5.5` (live, 2026-12-10)

### L-316 - Fix semantic colour contrast with one base for both palettes and let dark text use a lighter step of that base; do not add a dark override of the base
- signal: `user_correction` · recurrence: 1 day(s) · scope: `src/assets/theme` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: Tailwind 4 / SCSS tokens
- root cause: Components already switch dark text to error-400, so a per-palette base duplicates the structure and also lightens solid fills
- how to avoid: Read the component theme.ts dark: classes before touching a palette token
- tags: `theme`, `contrast`, `dark-mode`
- evidence: src/lib/components/button/theme.ts:89, commit 0338b20f (src/assets/theme)
- seen on: 2026-12-09
- recorded by: `claude/sonnet-5.5` (live, 2026-12-09)

## Candidates (under observation - do NOT apply as guidance yet)

Seen once and not corroborated. Tracked, not trusted.

_none_

## Quarantined (failed when applied - ignore)

A confirmed lesson that failed when applied. Auto-retires after 90 days with no `credit` (rewrite `--how-to-avoid` and re-earn it, or let it go).

_none_

## Retired (resolved or expired - out of the active file)

185 lesson(s) retired (permanently resolved, or quarantined guidance that expired unused). Not rendered here to keep this file from bloating with dead entries. See `lessons.py list --status retired`.
