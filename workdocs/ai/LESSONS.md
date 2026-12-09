# LESSONS - auto-maintained by the `learn` skill

> Machine-owned. Do NOT hand-edit. Changes are overwritten on the next write.
> Canonical state lives in `workdocs/ai/lessons.json`. Record lessons via `/dmc-learn`.
> promote_threshold=2 distinct days · window_days=180 · quarantine_threshold=2 · quarantine_window_days=90

## Confirmed (apply these as guidance)

Recurred on more than one day, or pinned as permanent. Safe to apply.

### L-044 - Angular 21 does not re-project content through an intermediate component: a wrapper's ng-content cannot feed a child component's ng-content, with or without a select attribute
- signal: `wrong_assumption` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Creating an ionic menu variant by wrapping the existing menu component required forwarding the menuHeader slot through the wrapper; the projected nodes were silently dropped at the first projection level (verified by DOM probe and an isolated two-level projection test that also failed with a plain default slot)
- root cause: Assumed ng-content chains forward projected content; Angular discards projected nodes that the first receiving component does not project itself
- how to avoid: To reuse a component's internals in a variant, prefer class inheritance with a dedicated template or extract a shared child renderer; never forward slots through an intermediate wrapper component
- tags: `angular`, `content-projection`, `components`
- evidence: src/lib/components/menu/menu-list.component.html + scratch projection test in imenu.component.spec.ts (2026-09-26)
- seen on: 2026-09-26
- ai-memory: `lessons/ng-content-no-reprojection-through-wrapper.md`

### L-045 - This app imports no Ionic global stylesheets (Tailwind-first): any ion-* layout behavior Ionic normally delivers through global css must be hand-written in src/assets/theme/overrides/ionic.scss
- signal: `undocumented_convention` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: The imenu desktop pane mode had no inline layout because the split-pane/menu global css (pane widths, .split-pane-visible rules) is absent from the build
- root cause: Ionic ships split-pane and menu layout as global stylesheets the app deliberately does not import
- how to avoid: When an ion-* layout behavior is missing, identify which Ionic global css file would provide it and hand-write the minimal rules into overrides/ionic.scss
- tags: `ionic`, `css`, `tailwind-first`, `split-pane`
- evidence: src/app/app.scss header comment + src/assets/theme/overrides/ionic.scss pane block (2026-09-26)
- seen on: 2026-09-26
- ai-memory: `lessons/no-ionic-global-stylesheets-tailwind-first.md`

### L-046 - The Angular dev server can serve a stale bundle when its watcher misses rapid successive edits: verify the served output (curl the bundle and grep for the new symbol) before debugging source code that looks ignored
- signal: `tooling_trap` · recurrence: 2 day(s) · helped: 3 · harmful: 0 · verdict: `improved`
- context: Template and scss changes appeared to have no effect during live validation, causing a long wrong-direction debug of Angular internals
- root cause: Watcher missed edits during a burst of rapid saves, and rebuild lag raced page reloads
- how to avoid: After edit bursts, hard-reload, confirm the new symbol exists in the served bundle, and wait for the rebuild log line before concluding a code bug
- tags: `dev-server`, `vite`, `debugging`, `tooling`
- evidence: localhost dev server session 2026-09-26: new scss rule absent from served styles.css while present in source (+1 more)
- seen on: 2026-09-26, 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

### L-048 - Theme class strings must never contain double spaces: the contract spec's expectSlotRendered splits on spaces and an empty token can never match any class list
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Editing the menu theme header slots; the contract spec failed with 'slot not rendered' for a visually intact slot
- root cause: split(' ') on a string with a double space yields an empty token, and classList can never contain an empty token
- how to avoid: Keep theme slot strings single-spaced, and make the helper tolerate concatenated strings by filtering Boolean tokens before contains checks
- tags: `css`, `theme`, `spec`
- evidence: src/lib/components/menu/theme.ts (header slot) + menu.component.spec.ts expectSlotRendered (src/lib)
- seen on: 2026-09-26
- ai-memory: `lessons/theme-strings-no-double-spaces.md`

### L-056 - Never echo multiple or pages into root definition props; the engine's isArray heuristic then creates a FormArray root that children without page props cannot register into
- signal: `bug_root_cause` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Fieldset as the model render root crashed materialization of its first child control
- root cause: renderRequest creates a FormArray as the tree form when props.multiple === true or props.pages >= 1; addFormControl then reaches the plain-object push branch for children lacking a page prop and FormArray.push rejects a non-AbstractControl
- how to avoid: Let the component's own multiple input default apply instead of echoing it into the definition; only the wizard, which page-indexes its children, tolerates a FormArray root
- tags: `decaf-ts`, `forms`, `rendering-engine`
- evidence: NgxFormService.addFormControl FormArray branch (control.setParent is not a function) via NgxRenderingEngine.renderRequest isArray heuristic
- seen on: 2026-09-26
- ai-memory: `lessons/no-multiple-pages-in-root-props.md`

### L-058 - Never statically import a @Dynamic component from a module the rendering engine imports — use a lazy await import() or the cycle silently drops the component registration.
- signal: `bug_root_cause` · recurrence: 1 day(s) · pinned · helped: 1 · harmful: 0 · verdict: `insufficient_data`
- context: NgxSpinner (imported by NgxRenderingEngine) statically imported DcfLoadingComponent, closing engine → utils → components → engine/decorators → engine; spinner.component.spec failed with 'No Component registered under ngx-decaf-spinner'.
- technology: typescript/angular
- root cause: Mid-cycle, the NgxRenderingEngine class binding is not yet initialized when the component module body runs @Dynamic(); registerComponent throws and the try/catch inside Dynamic() swallows the error.
- how to avoid: Overlay helpers (NgxSpinner, NgxToast pattern) must resolve their component with await import() inside the async create path; type-only imports are free.
- tags: `angular`, `dynamic-import`, `circular-dependency`, `rendering-engine`
- evidence: src/lib/utils/NgxSpinner.ts
- seen on: 2026-09-27
- ai-memory: `lessons/no-static-import-of-dynamic-components.md`

### L-060 - A WIP commit can land specs and stories that do not compile — run ng test and a storybook start against HEAD before trusting it, and treat 'component moved/renamed' commits as breaking their stories by default.
- signal: `bug_root_cause` · recurrence: 3 day(s) · helped: 6 · harmful: 0 · verdict: `improved`
- context: Starting Storybook to verify the Ionic branch of the select
- technology: typescript/angular/storybook
- root cause: No gate had compiled the stories since the ui-decorators types changed
- how to avoid: Start Storybook against HEAD before planning any check on it
- tags: `storybook`, `specs`, `commit-hygiene`, `renames`, `stories`
- evidence: commit 08c7f14 — src/stories/dashboard-builder.stories.ts, src/stories/dashboard-studio.stories.ts, src/lib/components/card/card.component.spec.ts (+2 more)
- seen on: 2026-09-27, 2026-09-28, 2026-11-24
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-09-28), `zcode/GLM-5.4` (live, 2026-11-24)
- ai-memory: `lessons/wip-commit-can-land-specs-and-stories-that-do-not-compile.md`

### L-075 - When a CRUD flow that works in the upstream decaf-ts/for-angular fails after porting, read the upstream implementation first, report the finding, explain why it breaks locally, and propose the fix for discussion before writing any engine-side workaround
- signal: `user_correction` · recurrence: 1 day(s) · pinned · helped: 3 · harmful: 0 · verdict: `improved`
- context: Porting for-angular: UPDATE submit failed with 422 'createdAt - Timestamp is Mandatory'. Investigation patched around it inside DcfModelDirective (hydrateSubmitted merge) instead of comparing with the upstream engine/form service, which per contract lets the repository own persistence while the engine only skips hideOn fields per current operation.
- technology: typescript,angular
- root cause: Engine-side remediation was invented locally instead of tracing the upstream implementation of the same flow.
- how to avoid: First step for any upstream-parity failure: read the upstream source, explain the divergence, propose the solution and debate it with the user before implementing.
- tags: `upstream-parity`, `migration`, `decaf-ts`, `engine`
- evidence: src/lib/directives/model.directive.ts hydrateSubmitted; upstream for-angular source tree
- seen on: 2026-09-28
- recorded by: `zcode/glm-5.3-flash` (live, 2026-09-28)

### L-083 - After editing src/lib, verify the served dev-server chunk actually contains the change before concluding a fix failed: .angular/cache and the running ng serve keep stale bundles, so clear .angular/cache and restart the dev server
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib` · pinned · helped: 4 · harmful: 0 · verdict: `improved`
- context: 2026-09-28: a drop-handling fix in the dashboard builder was reported by the user as not resolved because the browser was still executing the old compiled chunk
- technology: angular/typescript
- root cause: The @angular/build pipeline caches transforms under .angular/cache and a running ng serve holds the compiled chunk in memory; reloads do not invalidate it
- how to avoid: After a lib edit, fetch the lazy route chunk from the dev server and search it for a marker of the new code before testing behavior; if the marker is absent, clear .angular/cache and restart ng serve, then re-verify
- tags: `angular`, `dev-server`, `cache`, `stale-bundle`
- evidence: ng serve app port 4200 served stale lazy chunk (old code markers present in fetched JS) after src/lib edit; resolved 2026-09-28 by rm -rf .angular/cache plus server restart (src/lib)
- seen on: 2026-09-28
- recorded by: `zcode/glm-5.3-flash` (live, 2026-09-28)

### L-087 - Repo-local skills may not resolve through the Skill tool inside subagents; tell delegated agents the skill's SKILL.md path as the fallback
- signal: `tooling_trap` · recurrence: 2 day(s) · helped: 1 · harmful: 0 · verdict: `insufficient_data`
- context: Delegated spec-fixing subagent could not invoke the mandatory repo-local testing skill
- how to avoid: Include the absolute workdocs/ai/skills/<name>/SKILL.md path in delegation prompts and ask the agent to report when the Skill tool cannot resolve it
- tags: `subagents`, `skills`, `delegation`
- evidence: Skill tool in a general-purpose subagent returned Unknown skill for decaf-angular-testing (+1 more)
- seen on: 2026-09-28, 2026-10-01
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28), `claude/claude-opus-5-5` (sweep, 2026-10-01)

### L-109 - Standalone components import CommonModule, not individual common directives like NgClass
- signal: `user_correction` · recurrence: 1 day(s) · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `angular`, `standalone`
- evidence: src/lib/components/page/page.component.ts imports
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-111 - Anchor pgrep -f patterns with ^ in wait loops; an unanchored pattern matches the waiting shell's own command line and never ends
- signal: `tooling_trap` · recurrence: 2 day(s) · helped: 1 · harmful: 0 · verdict: `insufficient_data`
- tags: `shell`, `pgrep`, `tooling`
- evidence: until ! pgrep -f 'codex exec resume <id>' loop never exited (+1 more)
- seen on: 2026-09-29, 2026-10-01
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29), `claude/claude-opus-5-5` (sweep, 2026-10-01)

### L-118 - Do not report work as verified from green tests alone; validate the flow in the browser against the running app
- signal: `user_correction` · recurrence: 3 day(s) · helped: 1 · harmful: 0 · verdict: `insufficient_data`
- tags: `verification`, `browser`
- evidence: user asked 'tu verificou o que foi feito?' after tests-only verification; browser probe then found broken row click (+2 more)
- seen on: 2026-09-29, 2026-10-01, 2026-11-25
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29), `claude/glm-5.3-flash` (sweep, 2026-10-01), `claude/sonnet-5.5` (live, 2026-11-25)

### L-121 - A project tsconfig gate is vacuous for any directory it excludes — tsconfig.app.json excludes src/stories, so a green `tsc -p tsconfig.app.json` proves nothing about story files; gate excluded trees with a per-file strict tsc run or the storybook build, and let Prettier catch what the compiler cannot see.
- signal: `bug_root_cause` · recurrence: 3 day(s) · helped: 4 · harmful: 0 · verdict: `improved`
- context: Restoring the gates after a batch of fixes
- root cause: A gate without inputs and a gate that skips a tree both report green
- how to avoid: Check what a gate actually reads before trusting its green result
- tags: `syntax-slip-past-green-gate`, `typescript`, `storybook`, `tsconfig`, `gates`
- evidence: src/stories/crud-wizard.stories.ts,tsconfig.app.json (+2 more)
- seen on: 2026-09-29, 2026-10-01, 2026-11-24
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-09-29), `claude/glm-5.3-flash` (sweep, 2026-10-01), `zcode/GLM-5.4` (live, 2026-11-24)

### L-123 - While the user has a file open in their editor, a later manual save can silently revert agent-written changes from disk (the edited buffer wins). When a change 'did not apply', re-check the on-disk state before re-diagnosing, and warn the user to reload the buffer instead of re-applying blindly.
- signal: `tooling_trap` · recurrence: 2 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `import-mysteriously-gone`, `editor`
- evidence: src/lib/components/badge/badge.component.ts (+1 more)
- seen on: 2026-09-29, 2026-10-01
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-09-29), `claude/glm-5.3-flash` (sweep, 2026-10-01)

### L-149 - Check Git metadata writability before promising a local commit; writable source files do not imply a writable .git index.
- signal: `tooling_trap` · recurrence: 2 day(s) · scope: `git` · helped: 0 · harmful: 1 · verdict: `regressed`
- context: Committing requested pending changes in a sandboxed workspace.
- root cause: The source tree is writable while Git metadata is mounted read-only, so staging cannot create the index lock.
- how to avoid: Check whether .git is writable before committing; report the metadata restriction if the sandbox blocks Git writes.
- tags: `git`, `permissions`, `sandbox`, `commit`
- evidence: git add -A: fatal: Unable to create .git/index.lock: Read-only file system (git)
- seen on: 2026-10-01, 2026-10-07
- recorded by: `codex/gpt-6.1-sol` (sweep, 2026-10-01), `codex/gpt-6.1-sol` (sweep, 2026-10-07)

### L-180 - A @uichild replaces the child model's class tag and props with its own (shallow Object.assign), while the child's @uilistmodel item and @uihandlers survive
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Explaining why a child's own @uilayout flexMode never reaches its definition
- root cause: toFieldDefinition merges class metadata as Object.assign({}, ...classDecorators, inheritProps) where inheritProps is the @uichild metadata
- how to avoid: Declare layout props (flexMode, cols, breakpoint) on the @uichild props when the child must differ; rely on the child's own class decoration only when it is rendered as primary
- tags: `decaf-ts`, `uichild`, `decorators`, `rendering-engine`
- evidence: ui-decorators src/ui/Rendering.ts:322-323,445-463; src/lib/engine/contract/ui-decorators-contract.spec.ts (src/lib/engine)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-181 - @uimodel, @uilayout and @uisteppedmodel write the same metadata key, so on one class the decorator applied last (written first) replaces tag and props wholesale
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Props declared on one decorator disappeared when another of the three sat on the same model
- root cause: uilayout and uisteppedmodel are implemented as uimodel(tag, config); one class holds one UIMODEL entry
- how to avoid: Use only one of the three per class and forward extras through the uilayout props argument or the uimodel props
- tags: `decaf-ts`, `uimodel`, `uilayout`, `decorators`
- evidence: ui-decorators src/model/decorators.ts uisteppedmodel; src/lib/engine/contract/ui-decorators-contract.spec.ts (src/lib/engine)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-182 - @uilayoutprop(col, row) has the lowest precedence: row and col declared on @uielement or @uichild props win and it only fills what is missing
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Wondering why a declared col ignored @uilayoutprop
- root cause: The layout-prop metadata is merged as Object.assign({}, {row, col}, child.props)
- how to avoid: Declare placement in one place; if both exist remember the element props win
- tags: `decaf-ts`, `uilayoutprop`, `decorators`
- evidence: ui-decorators src/ui/Rendering.ts layout-prop merge; src/lib/engine/contract/ui-decorators-fields-contract.spec.ts (src/lib/engine)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-183 - Any class-level ui decorator satisfies toFieldDefinition (@uilistmodel alone works); only a model with none throws No ui definitions set
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Fixture models failing with a message that blames a missing @uimodel
- root cause: The guard checks that the class decorator list is non-empty, not that @uimodel is present
- how to avoid: Give spec fixtures at least one class-level ui decorator; the empty-tag @uimodel('', {}) is the usual choice for children
- tags: `decaf-ts`, `rendering-engine`, `specs`, `fixtures`
- evidence: ui-decorators src/ui/Rendering.ts:316-320; src/lib/engine/contract/ui-decorators-child-instance-contract.spec.ts (src/lib/engine)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-184 - ngx-decaf-crud-form as a root @uilayout tag embeds a layout and renders the same columns as ngx-decaf-layout
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Choosing the root tag of a layout model
- root cause: The local crud-form template contains its own ngx-decaf-layout branch
- how to avoid: Either tag works as root; keep crud-form when the form chrome (buttons, helper text) is needed
- tags: `decaf-ts`, `uilayout`, `layout`, `crud-form`
- evidence: src/lib/engine/contract/root-tag-contract.spec.ts; src/lib/components/crud-form/crud-form.component.html (src/lib/engine)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-185 - Before proposing a solution read what already exists or is planned (skills, ui-decorators tests, upstream, ew-frontend) and grep who produces and who consumes a property; wire the existing property to its missing consumer before adding a new one
- signal: `user_correction` · recurrence: 2 day(s) · scope: `workflow` · pinned · helped: 1 · harmful: 0 · verdict: `insufficient_data`
- context: Proposed a new models key, then a new page key, while @uipage views/page already existed and only lacked a consumer
- root cause: Answered from the symptom instead of reading the sources the repository already holds
- how to avoid: Search the skills and the references folders first, read the ui-decorators source and tests, then the upstream and ew-frontend usage; only propose a new property after showing nothing existing serves
- tags: `process`, `upstream-parity`, `bloat`
- evidence: owner correction in session 2026-10-07 (several times); src/lib/engine/uidecorators/readers.ts; page.component.html (workflow) (+1 more)
- seen on: 2026-10-07, 2026-12-01
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07), `claude/sonnet-5.5` (live, 2026-12-01)

### L-191 - A component that materializes other components lists in providers only the renderable components it and its projected components do not already import, and a route declares providers only for specific components its model uses beyond what the default page already brings (list, crud form, fieldset)
- signal: `user_correction` · recurrence: 1 day(s) · scope: `src/lib` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Route list-only-demo copied the full providers list of a sibling route although the default page already provides most of it
- root cause: A broad rule (declare every rendered component) was copied by pattern instead of checking what the host already carries
- how to avoid: Before adding providers to a route or component, read what the host page or component already imports or provides; add only the missing specific components
- tags: `angular`, `providers`, `rendering-engine`
- evidence: owner correction 2026-10-07; src/lib/components/page/page.component.ts providers (list, crud-form, fieldset); instructions.md Decisions (src/lib)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-192 - Handlers, events and the @uionclick click are resolved by the engine when it creates a node, so components only read this.handlers() and this.events() and never resolve them
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Moving handlers/events resolution out of DcfBaseDirective after the contract work
- root cause: Handlers only enter through @uihandlers and @uion* decorators, so every consumer was created by the engine; a component-level resolution duplicated the engine and let two paths disagree
- how to avoid: Resolve with resolveHandler and resolveEvent in the engine, write the callbacks into the instance registries, and pass resolved functions (Class.prototype.handle) when a spec builds a component directly
- tags: `decaf-ts`, `rendering-engine`, `handlers`, `events`
- evidence: src/lib/engine/NgxRenderingEngine.ts bindRegistries; src/lib/engine/uidecorators/DecafComponent.ts; owner direction 2026-10-07 (src/lib/engine)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-193 - Stacking two @uion* decorators (for example @uionrender and @uionclick) on one property overwrites the whole events entry, so use separate properties or the object form @uion({ render, handleClick })
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Putting a render hook and a click hook on the same field
- root cause: uion writes the events metadata with a plain set, replacing the previous value instead of merging
- how to avoid: Declare every event of a property in one @uion({ ... }) call, or move the second event to another property
- tags: `ui-decorators`, `decorators`, `events`
- evidence: node_modules/@decaf-ts/decoration/lib/esm/metadata/Metadata.js setValueBySplitter; src/lib/engine/contract/ui-decorators-fields-contract.spec.ts (src/lib/engine)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-194 - ui-decorators sets props.type of every @uielement from the TypeScript type of the property when none is declared, so a component with its own type input (the button) receives text and an invalid native button type acts as submit inside a form
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib/components` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: A demo button rendered through @uielement submitted the enclosing form
- root cause: toFieldDefinition derives the type for form fields and applies it to any component, the button input default is overridden by the explicit value
- how to avoid: Normalize or declare type for components that have their own type input; DcfButtonComponent.buttonType keeps only button or submit
- tags: `ui-decorators`, `button`, `type`, `forms`
- evidence: node_modules/@decaf-ts/ui-decorators/lib/esm/ui/Rendering.js toFieldDefinition; src/lib/components/button/button.component.ts buttonType (src/lib/components)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-196 - Before writing a demo, a delegation prompt or a verdict about a decorator, grep its real usage in ew-frontend and read the whole upstream chain; never conclude unsupported from a truncated grep or a partial read
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Claimed upstream did not support @uionclick on fields after a grep cut by head, then sent a delegate to build a demo without reading the ew usage
- root cause: Searched until the first plausible answer instead of the complete usage, and delegated before the settled design
- how to avoid: Search the whole upstream and ew-frontend without head, read the consumers, state what was verified versus assumed, and only then write the prompt
- tags: `process`, `upstream-parity`, `verification`
- evidence: owner correction 2026-10-07 (several times in the handlers session); ew-frontend src/app BatchLayout.ts, handlers/admin/OrganizationDeploy.ts (workflow)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-241 - A multiple fieldset must resolve its own FormArray by childOf and never fall back to an ancestor group, because disabling or enabling the root form freezes or frees every other fieldset
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Product fields were disabled on the update page and clicking add on another fieldset enabled them
- root cause: The renderer dropped globals.props (where multiple travels), so nested leaves registered as FormGroup instead of FormArray; the fieldset then climbed parent twice to the root group and disabled it, and getFormArrayIndex enabled it again
- how to avoid: Unwrap globals.props and globals.item in the renderer like upstream, and resolve the group through DcfFormDirective.resolveOwnFormGroup, which returns undefined instead of the root; keep group resolution in the directive chain, not in NgxRenderingEngine
- tags: `forms`, `fieldset`, `form-array`, `renderer`, `directives`
- evidence: src/lib/components/fieldset/fieldset.component.ts ngOnInit; src/lib/directives/form/form.directive.ts resolveOwnFormGroup; src/lib/components/renderer/renderer.component.ts (src/lib)
- seen on: 2026-10-20
- recorded by: `claude/sonnet-5.5` (live, 2026-10-20)

### L-242 - A form-tree fix is accepted only after a spec fixture that mirrors the real nesting passes and the live consumer page is probed after rebuilding the library
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `workflow` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: A simplified fixture passed while the real nested model still failed
- root cause: The fixture lacked the real nesting (model, fieldset child, multiple uichild fieldset with list Array, leaves, plus a sibling list child) so it did not exercise the failing path
- how to avoid: Copy the real model nesting into the fixture, assert sibling groups keep their shape, then build the library, restart the consumer dev server and check enabled state and typing in the browser
- tags: `verification`, `specs`, `fixtures`, `browser`
- evidence: first engine-side fix passed its spec but the live page stayed disabled and epi.document became a FormArray (session 2026-10-19) (workflow)
- seen on: 2026-10-20
- recorded by: `claude/sonnet-5.5` (live, 2026-10-20)

### L-243 - The consumer app reads the library from dist/lib through a symlink, so run build:lib and restart the consumer dev server (kill its process group) before judging any src/lib change
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `tooling` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Checking library fixes in the ew-frontend app
- root cause: The consumer does not compile src/lib; it serves the built package and start:pdm clears its cache only on a fresh start
- how to avoid: npm run build:lib in this repo, stop the old server by process group, run npm run start:pdm in the consumer, then confirm the served chunk contains the new symbol
- tags: `dev-server`, `build`, `consumer`, `tooling`
- evidence: ew-frontend node_modules/@decaf-ts/for-angular symlink to angular/dist/lib; package.json build:lib and start:pdm scripts (tooling)
- seen on: 2026-10-20
- recorded by: `claude/sonnet-5.5` (live, 2026-10-20)

### L-291 - Style demo-page muted text with text-gray-500 dark:text-gray-100 and never with var(--dcf-color-gray-6)
- signal: `user_correction` · recurrence: 1 day(s) · scope: `src/app` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Fall back to white only where gray-100 fails AA
- tags: `contrast`, `dark-mode`
- evidence: BUG-26-11-2026-05; owner direction 2026-11-26 (src/app) (+1 more)
- seen on: 2026-11-26
- recorded by: `claude-code/claude-sonnet-5-5` (live, 2026-11-26)

### L-297 - Keep better-docs and taffydb out of package.json because npm run docs installs and removes them
- signal: `user_correction` · recurrence: 1 day(s) · scope: `package.json` · pinned · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `dependencies`, `docs`
- evidence: package.json docs script; owner correction 2026-11-30 (package.json)
- seen on: 2026-12-01
- recorded by: `claude/sonnet-5.5` (live, 2026-12-01)

## Candidates (under observation - do NOT apply as guidance yet)

Seen once and not corroborated. Tracked, not trusted.

### L-005 - Reserve async overlay state before awaiting creation to prevent concurrent calls from leaking overlays
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Fixing serialized NgxToast presentation paths
- root cause: The first in-flight guard covered show but not error or warn
- how to avoid: Route every async presentation path through one guarded entry
- tags: `async`, `race-condition`, `ionic-overlays`
- evidence: src/lib/utils/NgxSpinner.ts:81 (+1 more)
- seen on: 2026-09-18

### L-008 - Apply the global TypeScript documentation prompts to every declaration, including detailed property descriptions required by class.md and interface.md.
- signal: `user_correction` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Reviewing generated JSDoc in src/lib after the user identified under-documented component properties.
- technology: TypeScript JSDoc
- root cause: The first documentation pass used short property descriptions instead of applying the element-specific global prompts to each declaration.
- how to avoid: Before editing, read doc.md, file.md, and every applicable element prompt from the absolute global TypeScript documentation prompt directory; verify property JSDoc against class.md or interface.md.
- tags: `documentation`, `typescript`, `jsdoc`, `prompts`
- evidence: /home/demerson/development/saaskit/utils/ai/prompts/documentation/typescript/class.md (src/lib)
- seen on: 2026-09-18

### L-018 - Identify the SessionRamAdapter by Adapter.current.alias, not flavour, which stays ram
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/app/ram` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Switching the demo app from RamAdapter to SessionRamAdapter
- technology: decaf-ts core
- root cause: SessionRamAdapter extends RamAdapter; the session name is registered as the alias while flavour is inherited as ram
- how to avoid: Assert or select on Adapter.current.alias === SESSION_RAM_FLAVOUR
- tags: `decaf-core`, `adapter`, `session-ram`
- evidence: src/app/ram/seed.ts ensureRamAdapter (src/app/ram)
- seen on: 2026-09-22

### L-020 - Discover repository-generated properties from DBKeys.GENERATED metadata and Operations handlers instead of hardcoded names
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/utils` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Making DecafFakerRepository fill createdAt/updatedAt/createdBy/updatedBy per operation
- technology: decaf-ts db-decorators
- root cause: Audit property names were hardcoded, so generated fields were skipped and model validation failed
- how to avoid: Read Metadata.get(clazz, Metadata.key(DBKeys.GENERATED, prop)) for the kind and Operations.get(clazz, prop, OperationKeys.ON + op) for the operations that generate it
- tags: `decaf-db-decorators`, `faker`, `metadata`
- evidence: src/lib/utils/DecafFakerRepository.ts getGeneratedProps (src/lib/utils)
- seen on: 2026-09-22

### L-037 - A claude --print delegate ends its whole process when its turn ends, so it must run every gate in foreground and never finish the turn waiting on a background job
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Delegating a multi-item queue to claudez with claude --print in a detached run
- root cause: In --print mode the process exits after the final response; the agent launched gates in background, ended its turn, and the process died with uncommitted edits
- how to avoid: State in the delegation prompt that the run is --print, gates run in foreground (poll with until loops inside the same turn when over ten minutes), and the final answer comes only after commit or an explicit block
- tags: `runner`, `claudez`, `print-mode`, `delegation`
- evidence: claudez run log of the first Round B dispatch, final message was 'Aguardo' with the item-1 gates still running and no commit made
- seen on: 2026-09-23

### L-043 - Fix missing behavior in the CSS utility layer first; component changes are for scenario-specific customization and consumer patches are explicit exceptions
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: the dcf-grid variants had no vertical gap; first attempts put margin-compensation hacks in the component SCSS files
- root cause: reached for component-level overrides instead of extending the utility that owns the contract
- how to avoid: when a dcf-* utility lacks behavior, extend the utility itself with native CSS (row-gap for the grid gap variants); touch component SCSS only for scenario-specific customization; a consumer-side patch is an exception the user must explicitly allow
- tags: `css`, `layering`, `design-system`
- evidence: session 2026-09-25 grid.scss row-gap fix
- seen on: 2026-09-25

### L-047 - Inside an ng-template whose let- declaration matches a component input name, the context variable shadows the input signal: calling it as a function throws, so name context variables or avoid the ng-template indirection
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: A recursive menu renderer used an ng-template outlet whose context property names collided with the component's input signals
- root cause: let- template declarations shadow component members inside the embedded view scope
- how to avoid: Keep ng-template context names distinct from component input names, or replace the ng-template recursion with component self-reference, which Angular 21 supports without importing the component into itself
- tags: `angular`, `ng-template`, `signals`, `recursion`
- evidence: menu-list.component.html: TypeError items_r13 is not a function (2026-09-26)
- seen on: 2026-09-26

### L-049 - Structural images inside flex containers need max-w-none: Tailwind preflight's img { max-width: 100% } shrinks them to whatever the squeezed flex container measures
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: The imenu rail logo icon rendered 7px wide inside a 64px rail because the header brand block (flex-1 min-w-0) was squeezed to near zero by the full-width pin button
- root cause: Tailwind preflight sets img { max-width: 100% }; with a min-w-0 flex parent the 100% reference collapsed, beating the img's w-9 width utility
- how to avoid: Give fixed-size structural images max-w-none; reserve max-w-full for images that should gracefully shrink (e.g. a wordmark beside a long button label)
- tags: `tailwind`, `css`, `img`
- evidence: src/lib/components/utils/logo/logo.component.html (dcf-logo-icon) (src/lib)
- seen on: 2026-09-26

### L-050 - A rule whose precondition state is unreachable in the current state machine is dead code: prove the state machine can reach the precondition before relying on the rule
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Navigation auto-collapse skipped whenever the menu was fixed or collapsed, but the 2-phase toggle only ever produced collapsed or expanded-pinned, so the expanded-unpinned precondition never occurred and navigation never collapsed anything
- root cause: The precondition state (expanded and unpinned) did not exist in the component's state machine until the toggle became a 3-state cycle
- how to avoid: Map the component's reachable states first; if the precondition is unreachable, add the missing transition (here the ew-frontend 3-state pin cycle) as part of the same change
- tags: `state-machine`, `porting`, `menu`
- evidence: src/lib/components/menu/menu.component.ts (handleNavigationEnd guard vs toggleCollapse cycle) (src/lib)
- seen on: 2026-09-26

### L-051 - Spec fixtures proving an expanded-unpinned menu precondition must never flip fixed: the menu media effect re-reads fixed() and re-collapses the rail whenever fixed changes
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: A navigation-collapse spec phase failed because setting fixed back to false re-ran the media effect during detectChanges, which forced collapsed back to true
- root cause: handleMediaChange runs inside the media effect and reads fixed(), so fixed is an effect dependency and any flip re-runs the collapse logic at the current viewport
- how to avoid: Test the expanded-unpinned precondition from a dedicated fixture whose fixed input never changes, instead of toggling fixed on a shared fixture
- tags: `signals`, `effect`, `specs`
- evidence: src/lib/components/menu/menu.component.ts (handleMediaChange reads fixed() inside the media effect) (src/lib)
- seen on: 2026-09-26

### L-052 - When in-app-browser screenshots contradict DOM evaluates after HMR rebuilds, trust the DOM: the composited screenshot layer can serve stale frames
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `tooling` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Live verification of the imenu rail showed duplicated or empty panels in screenshots while element geometry and class probes reported the correct single rendered tree
- root cause: The embedded browser's capture layer served stale composited frames while the inspected DOM was current
- how to avoid: Re-anchor visual checks with a fresh about:blank navigation before concluding a visual bug, and treat consistent DOM probes as the source of truth over stale pixels
- tags: `iab`, `screenshots`, `stale-frames`
- evidence: ZCode in-app-browser screenshot vs DOM evaluate contradiction on the imenu rail (session 2026-09-26) (tooling)
- seen on: 2026-09-26

### L-054 - Bind ngx-decaf-checkbox with [checked] plus (changeEvent); the (checkedChange) output fires on first render and silently reverts pre-checked values
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Builder checkbox extras seeded as true flipped back to false on the first change detection cycle
- root cause: the checkbox's internal parity effect writes the checked model signal during initialization, and a model write emits checkedChange; only handleChange (real user interaction) emits changeEvent
- how to avoid: Listen to (changeEvent) — it emits { value: 'true' | 'false' } only on real interaction — and extract with the detail?.value ?? value pattern; never drive state from (checkedChange)
- tags: `angular`, `checkbox`, `signals`, `template-binding`
- evidence: src/lib/components/builders/model/model-builder.component.html + src/lib/components/form-elements/checkbox/checkbox.component.ts (internal value-to-checked effect)
- seen on: 2026-09-26

### L-057 - When the in-app browser's evaluate bridge breaks mid-session, fall back to component-level spec probes for verification instead of retrying browser actions
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Live verification of the model-builder worked early in the session; later evaluate calls returned empty results and button locator clicks timed out although the page rendered fine
- root cause: the embedded browser's automation bridge degrades after long sessions with rebuilds; the failure is in the bridge, not the page
- how to avoid: Recognize the pattern (evaluate returning empty for trivial reads plus click timeouts); verify behavior with a temporary Vitest spec rendering the real component, then delete the spec
- tags: `tooling`, `iab`, `verification`
- evidence: ZCode in-app browser session 2026-09-26 (evaluate returned empty objects for every call and locator clicks timed out mid-session)
- seen on: 2026-09-26

### L-059 - When Storybook fails to start with 'Cannot find package @angular-devkit/architect', install @angular-devkit/architect@^0.1901.1 explicitly — @storybook/angular 10 declares it but npm can leave it out of both node_modules and the lockfile.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: npm run storybook (ng run lib:storybook) failed before webpack even started; the package was absent from node_modules/@angular-devkit/ and from package-lock.json.
- technology: typescript/angular/storybook
- root cause: @storybook/angular lists @angular-devkit/architect as its own dependency, but a broken/partial install shipped without it and npm install alone does not backfill it.
- how to avoid: After dependency reinstalls or lockfile churn, verify node_modules/@angular-devkit/architect exists before debugging Storybook config.
- tags: `storybook`, `npm`, `angular-devkit`, `tooling`
- evidence: npm run storybook — Cannot find package '@angular-devkit/architect' imported from node_modules/@storybook/angular/dist/builders/start-storybook/index.js
- seen on: 2026-09-27

### L-061 - Story-only knobs must be typed as StoryObj<Component & { extra: type }>: Storybook's strict Meta/StoryObj generics reject args that are not declared component inputs.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Adding a progressStep number knob to the loading overlay story broke the strict args typing against DcfLoadingComponent inputs.
- technology: typescript/angular/storybook
- root cause: Meta<T>/StoryObj<T> constrain args to T's input set; any extra property fails the index signature check at compile time inside the webpack HMR build.
- how to avoid: When a story needs a knob that is not a component input, widen the StoryObj generic (StoryObj<Component & { knob: type }>) and keep the Meta args restricted to real inputs.
- tags: `storybook`, `typescript`, `stories`, `args`
- evidence: src/stories/loading.stories.ts — TS2353 'progressStep' does not exist in type Partial<TransformInputSignalType<DcfLoadingComponent>>
- seen on: 2026-09-27

### L-062 - Overlay stories cannot rely on demo buttons: the fullscreen overlay covers the page once open, so drive live updates with an auto-cleared interval, and verify with real input clicks — synthetic evaluate clicks run outside zone.js and never tick the story host.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: The progress-demo buttons worked through element.click() but were unreachable for a real user behind the fixed overlay, and evaluate-dispatched clicks updated signals without re-rendering the story template.
- technology: typescript/angular/storybook
- root cause: A presented overlay is fixed inset-0 with a high z-index, so it hit-tests before any page control; and evaluate-dispatched DOM events bypass zone.js-patched listeners, so no change detection is scheduled after the signal writes.
- how to avoid: Start the update loop from the open trigger itself (interval advancing a label signal, cleared at the terminal state) and verify interactive stories with coordinate (cua) clicks, which go through the real input pipeline and Angular's zone.
- tags: `storybook`, `overlays`, `zoneless`, `verification`
- evidence: src/stories/loading.stories.ts — ProgressUpdate story
- seen on: 2026-09-27

### L-063 - Verify a Tailwind color token exists in the theme before using it in a class string; dark surfaces follow the design tokens (border gray-700, surface gray-800, hover white/5)
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Language-toggle dropdown rendered pure white in dark mode
- root cause: The dropdown base class used dark:bg-gray-dark, a token that is not defined in the Tailwind theme, so the dark background silently never applied; dropdown items also had no dark: variants at all
- how to avoid: Grep the @theme tokens (or tailwind.css) for the color name before writing the class, and check every new shared component in both light and dark palettes live before reporting done
- tags: `tailwind`, `dark-mode`, `tokens`
- evidence: src/lib/components/dropdown/dropdown.component.ts:23
- seen on: 2026-09-28

### L-064 - Components that resolve translations imperatively in ngOnInit freeze at the bootstrap language; subscribe to TranslateService.onLangChange and re-resolve so runtime language switches propagate
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Language toggle switched the UI language but the searchbar placeholder kept the previous language until reload
- root cause: translatedPlaceholder was set once during initialization via await translate(...), with no subscription to language changes
- how to avoid: When adding TS-side translation resolution, wire onLangChange (or use the reactive TranslatePipe) in the same change, and test the switch live without reloading
- tags: `i18n`, `angular`, `reactivity`
- evidence: src/lib/components/searchbar/searchbar.component.ts ngOnInit
- seen on: 2026-09-28

### L-065 - Build failures originating in a parallel session's uncommitted files are transient state, not bug reports; coordinate before filing an artifact
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: An NG5002 unbalanced-tag error in a file owned by a parallel dashboard session blocked the shared build; a bug file was filed, but the user declared it a false bug and had it moved to .history
- root cause: A parallel session's file was mid-edit; the error disappeared on its own once that session finished its change
- how to avoid: When a compile error points at a file owned by another active session, report it in chat and wait or re-check before creating a BUG artifact
- tags: `parallel-sessions`, `artifacts`
- evidence: workdocs/ai/artifacts/.history/BUG-27-09-2026-02-builder-dashboard-unbalanced-span-blocks-rebuilds.md (+1 more)
- seen on: 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

### L-066 - When preparing a render inputs bag, only inject session-owned values (session.model) into caller props when the session actually holds one — unconditional assignment overwrites caller data with undefined and the flow fails silently downstream.
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Direct ngx-decaf-renderer sources with [props] lost their model: hydrated lists rendered empty with no error.
- technology: Angular/TypeScript
- root cause: materializeDefinition assigned inputs['model'] = session.model unconditionally; session.model is undefined for direct component sources.
- how to avoid: Guard the injection on the session value existing; add engine specs asserting caller props survive hydration.
- evidence: src/lib/engine/NgxRenderingEngine.ts:727
- seen on: 2026-09-28

### L-067 - Form-driven CREATE must never hand the adapter an empty pk or an unset mandatory audit date: prefill the pk (max numeric id + 1) and default createdAt to a valid Date before repo.create.
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Category CREATE failed with 422 'createdAt - Timestamp is Mandatory' after pkOnCreate's sequence handler threw; same create passed in Vitest and failed live.
- technology: decaf-ts/Angular
- root cause: Empty pk forces the pkOnCreate sequence path (intermittent failure in session adapter) and the mandatory @timestamp has no value; validation then aborts.
- how to avoid: Guarantee pk + createdAt at the directive/model boundary (prefill like the seeds do); keep a regression spec with the full live payload.
- evidence: src/lib/directives/model.directive.ts (drawNextPk) + workdocs/ai/artifacts/.history/BUG-27-09-2026-01
- seen on: 2026-09-28

### L-068 - Best-effort persistence must degrade per-value on invalid data: an invalid Date inside any record made JSON.stringify throw 'Invalid time value' and abort the whole snapshot write, failing already-committed creates.
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Live creates failed only in the browser app, never in Vitest; the throw came from the snapshot replacer.
- technology: TypeScript/JSON serialization
- root cause: dateReplacer called raw.toISOString() unconditionally; toISOString throws on invalid Dates.
- how to avoid: Guard date serialization with isNaN(getTime()) and degrade to null; keep persistence writes non-throwing per value.
- evidence: src/lib/engine/SessionRamAdapter.ts (dateReplacer)
- seen on: 2026-09-28

### L-069 - Never rely on inject(ActivatedRoute) inside a root-provided service: it resolves the root route with empty params. Derive page parameters from Router.url relative to a declared base path.
- signal: `wrong_assumption` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: After moving paramMap listening from the page into NgxRouterService (root singleton), /Categories/create resolved with operation undefined and the page fell back to list mode.
- technology: Angular DI/routing
- root cause: ActivatedRoute injected at root level is not scoped to the loaded component's route.
- how to avoid: Services must listen to Router NavigationEnd and parse router.url against a caller-supplied base path; components keep component-scoped ActivatedRoute.
- evidence: src/lib/services/router.service.ts (onPageParams)
- seen on: 2026-09-28

### L-070 - Overridable readonly string properties in base directives need explicit widened annotations ('readonly locale: string = '''), or the literal type '' makes subclass overrides a TS2416 type error.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: TypeScript
- evidence: src/lib/directives/page.directive.ts (locale/modelKey/basePath annotations)
- seen on: 2026-09-27

### L-071 - Directives destined for lazy loadComponent routes must declare an explicit public constructor: the LoggedClass base chain inherits a protected constructor and Type<unknown> rejects protected constructor types.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: Angular/lazy routes
- evidence: src/lib/directives/page.directive.ts (public constructor)
- seen on: 2026-09-27

### L-072 - Dynamically materialized components receive their inputs after ngOnInit — input-dependent derivation must run in a reactive effect, not an init-only pass that observes empty state once.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: List metadata (uilistmodel tag / uilistprop mapper) derived in ngOnInit never populated when the list mounted through the rendering engine; a page reload with the init-only version reproduced the missing derivation.
- technology: Angular signals
- root cause: Engine hydration writes model inputs after the host's first change detection; an effect re-runs when the signal changes, ngOnInit does not.
- how to avoid: Derive hydrated-input-dependent state in effects (guarding writes with untracked), or read a computed at render time.
- evidence: src/lib/components/list/list.component.ts (resolveListMetadata effect)
- seen on: 2026-09-28

### L-073 - When a base directive already exposes the state a page needs (activeOperation, modelId), reuse or override it instead of creating page-local mirror signals.
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- evidence: src/app/pages/alfred/category.page.ts (currentOperation/currentModelId removed for base activeOperation/modelId)
- seen on: 2026-09-27

### L-074 - Model pages declare their pinned model through route data ('data: { modelName: ... }' on the parent route), and the page directive's ngOnInit resolves repository and pk from that key while the modelName signal doubles as declaration and resolved name.
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: Angular routing/decaf-ts
- evidence: src/app/app.routes.ts (Categories data.modelName) + src/lib/directives/page.directive.ts (ngOnInit)
- seen on: 2026-09-28

### L-076 - withComponentInputBinding writes undefined into every routed-component input the route does not carry, including model() inputs; normalize with an input transform instead of relying on the declared default
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Submit toast never appeared on route-bound CRUD pages
- technology: Angular router
- root cause: The router calls setInput(name, undefined) for unmatched inputs, overriding input(true)/model(true) defaults
- how to avoid: Declare such inputs as input(default, { transform: v => v ?? default }); use a plain signal() when template configurability is not needed
- tags: `angular`, `router`, `inputs`, `signals`
- evidence: src/app/app.config.ts withComponentInputBinding; src/lib/directives/model.directive.ts notification
- seen on: 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

### L-077 - Never serialize @date/@timestamp values through toISOString in a custom JSON replacer; the decorator rebinds toISOString to the display format and plain JSON already round-trips through the @date setter
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: UPDATE failed with 422 createdAt Timestamp is Mandatory after localStorage hydrate
- technology: decaf-ts decorator-validation
- root cause: bindDateToString proxies toISOString to the model format, so a tagged replacer stored a formatted string and new Date() revived it as Invalid Date
- how to avoid: Keep SessionRamAdapter identical to upstream plain JSON.stringify/parse
- tags: `decaf-ts`, `dates`, `serialization`, `session-ram`
- evidence: node_modules/@decaf-ts/decorator-validation/lib/esm/utils/dates.js bindDateToString; src/lib/engine/SessionRamAdapter.ts
- seen on: 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

### L-078 - Take the transaction primary key from the record loaded by the read before falling back to the route modelId, and coerce the route fallback to the declared pk type
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: UPDATE 404 on RAM adapter with numeric pk
- technology: decaf-ts for-angular
- root cause: Readonly pk renders no form control on UPDATE, so the pk came from the route as a string and numeric RAM keys missed
- how to avoid: Prefer _data()[pk] for READ/UPDATE/DELETE; parse the route modelId with parsePkValue only as fallback
- tags: `decaf-ts`, `forms`, `primary-key`, `crud`
- evidence: src/lib/directives/repository.directive.ts buildTransactionModel
- seen on: 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

### L-079 - Validate a CRUD change end to end in the browser: redirect, toast, form hydration from the repository, and list refresh, not only the persisted storage state
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Reported CRUD fixed after checking only persisted state; user found UPDATE broken and toast missing
- how to avoid: Script each flow with a DOM toast observer, form-value checks after reload and list assertions after redirect
- tags: `verification`, `crud`, `browser`
- evidence: live Playwright run on /Categories create/update/delete flows
- seen on: 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

### L-080 - Never add Model.register to a model file or keep constructor defaults beyond super(args); @model() registers the class and pages instantiate the model themselves
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Spec failures tempted re-adding Model.register and constructor defaults
- how to avoid: Fix the spec or page wiring instead; constructors are super(args) only, as in the toolkit models
- tags: `decaf-ts`, `models`, `registration`
- evidence: src/app/models/CategoryModel.ts; src/app/pages/alfred/category.page.ts
- seen on: 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

### L-081 - Programmatically created components mounted with a hostElement div do not carry their selector tag; locate them by role or test id in browser probes
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Toast looked absent because probes searched for the component selector
- how to avoid: Query [role=status] or a data-testid with a MutationObserver installed before the action
- tags: `toast`, `testing`, `playwright`
- evidence: src/lib/components/toast/toast.component.ts create() hostElement div
- seen on: 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

### L-082 - When a ported flow breaks, remove local divergences from upstream before adding new compensating code
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Local readonly-skip, pk drawing, pk parsing and date tagging each patched a symptom of an earlier local divergence
- how to avoid: Diff the failing path against upstream, revert unjustified divergences, then retest
- tags: `upstream-parity`, `migration`
- evidence: src/lib/services/NgxFormService.ts getFormData readonly skip; src/lib/handlers/NgxTransactionHandler.ts drawNextPk/parsePk
- seen on: 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

### L-084 - Never call set/update on an input() signal or write side effects inside class getters; derive shared render state in a computed that both the template and other computeds read
- signal: `wrong_assumption` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Adjusting the card so the body divider disappears when the outer border is off; the first edit tried to mutate the divider input signal from inside the elementClass getter
- technology: angular/typescript
- root cause: Assumed an input() signal could be written from component code and that a getter was a fine place to do it; input signals are written by the binding, not by the component, and getters run during render
- how to avoid: Replace the mutation with a computed (e.g. showDivider = divider() && hasBorder()) and have the template and other computeds read it
- tags: `angular`, `signals`, `input-signals`
- evidence: src/lib/components/card/card.component.ts elementClass getter called this.divider.set('') on an input() signal; InputSignal exposes no set() and a class getter must stay side-effect free (session 2026-09-28)
- seen on: 2026-09-28
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-09-28)

### L-085 - A bare ngx-decaf-icon palette color input never reacts to dark mode: without a fill it resolves to the fixed var(--dcf-color-*); icons that must adapt inherit currentColor or use the fill map
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: User reported the modal close (ti-x) icon invisible in dark mode; the icon carried a hardcoded palette color input
- technology: angular/tailwind
- root cause: ngx-decaf-icon palette color inputs are static across palettes unless the fill path is used: without fill the glyph color is a fixed var(--dcf-color-*), so no dark-mode reaction is possible
- how to avoid: Drop the color input so the glyph inherits currentColor from a parent whose classes carry dark: variants, or use fill (the fill map already carries dark: counterparts); never expect a bare color=<palette> icon to adapt to dark mode
- tags: `angular`, `icon`, `dark-mode`, `theme`
- evidence: src/lib/components/icon/icon.component.ts resolvedColor computed: without a fill, color='dark' resolves to the fixed CSS variable var(--dcf-color-dark, dark) with no dark: variant; the modal close icon (src/lib/components/modal/modal.component.html) stayed near-black in dark mode (session 2026-09-28)
- seen on: 2026-09-28
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-09-28)

### L-086 - The Angular unit-test builder bundles every spec into one esbuild bundle and renames colliding class identifiers, so specs must resolve registered models by Class.name, never by a string literal
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: page/category specs could not resolve CategoryModel by name
- technology: Angular unit-test builder/esbuild
- root cause: Two module bindings named CategoryModel in the shared spec bundle; esbuild renamed one to CategoryModel2 and @model() registered under the renamed class name
- how to avoid: Use CategoryModel.name (or setInput with Class.name) in specs; never add Model.register to work around it
- tags: `testing`, `esbuild`, `decaf-ts`, `models`
- evidence: src/lib/directives/page.directive.spec.ts; src/app/pages/alfred/category.page.spec.ts (registered name resolved as CategoryModel2)
- seen on: 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

### L-088 - Knowledge a skill depends on belongs in the skill's own references folder, never only in a transient analysis document
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Skill links pointed at an analysis file the user planned to delete
- how to avoid: When consolidating or deleting analysis docs, copy anything a skill links to into workdocs/ai/skills/<name>/references and repoint the links
- tags: `skills`, `docs`, `references`
- evidence: workdocs/ai/skills/decaf-angular-renderer/references/renderer-architecture.md
- seen on: 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

### L-089 - Confirm another session is actually active before attributing build or test failures to parallel work
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Compile errors in recently modified files were dismissed as another session's WIP
- how to avoid: Ask the user or check active sessions first; recent file mtimes alone are not evidence of a parallel session
- tags: `parallel-sessions`, `verification`, `build`
- evidence: user correction: there are no other sessions; checkbox/radio/crud-form compile errors were in scope
- seen on: 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

### L-090 - In this repo, unit specs only run through ng test app with --include; invoking vitest directly fails because the Angular partial-compilation output needs the JIT linker that only the ng test pipeline provides
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Reproducing a single failing spec in src/lib/engine/ValidatorFactory.spec.ts
- root cause: Angular packages are partially compiled; the standalone vitest run lacks @angular/compiler and the Angular Linker setup that ng test wires
- how to avoid: Run single-spec verification as: ng test app --include='<glob for the spec>'; never reach for npx vitest run on a spec path
- tags: `vitest`, `angular`, `ng-test`, `tooling`
- evidence: npx vitest run src/lib/engine/ValidatorFactory.spec.ts failed with JIT error 'The injectable PlatformLocation needs to be compiled using the JIT compiler'; ng test app --include='**/ValidatorFactory.spec.ts' passed
- seen on: 2026-09-28
- recorded by: `claude/claude-fable-5 (glm-5.3-flash runtime)` (sweep, 2026-09-28)

### L-091 - Before predicting a decaf-ts Validator's hasErrors outcome from its override alone, read the base Validator's constructor accepted-types gate, which rejects out-of-type values before the override runs
- signal: `wrong_assumption` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Diagnosing why ValidatorFactory.spawn produced a validation error for a list field
- root cause: The override's emptiness early-return was read as the whole behavior; the base class accepted-types check (constructor args like Array.name, Set.name) fires first and produces 'Invalid type' errors
- how to avoid: Trace validator behavior through the full class chain (base constructor gate plus override) or probe with a quick node script before asserting expected validation outcomes
- tags: `decaf-ts`, `validators`, `wrong-assumption`
- evidence: node --input-type=module probe against @decaf-ts/decorator-validation ListValidator: hasErrors('a,b', ...) returned 'Invalid type. Expected Array, Set, received string' from the base Validator, not the override's early return
- seen on: 2026-09-28
- recorded by: `claude/claude-fable-5 (glm-5.3-flash runtime)` (sweep, 2026-09-28)

### L-092 - Before delegating work to a git worktree on a detached or feature branch, create it manually with git worktree add <path> HEAD — auto worktree creation bases on origin/main, which diverges from the session's checkout
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Background session on branch refs#1_newEngine (detached HEAD) had to isolate edits; the default worktree base (origin/main) lacks the branch's commits the task builds on
- root cause: Worktree tooling defaults to the repository default branch, not the current checkout; on diverged feature branches that silently changes the code base
- how to avoid: Check HEAD vs origin/main first; on divergence create the worktree from HEAD explicitly and enter it by path
- tags: `git`, `worktree`, `branching`, `tooling`
- evidence: git rev-parse HEAD vs origin/main on refs#1_newEngine; git worktree add angular-wt-part1 HEAD; EnterWorktree(path)
- seen on: 2026-09-28
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-09-28)

### L-093 - NgxRenderingEngine.renderRequest already falls back to globals.operation when the request operation input is absent, so a page binding [operation] on ngx-decaf-renderer is redundant whenever the globals bag carries the operation
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Collapsing the Category page to a single renderer with [globals] only; the renderer could pick list vs crud-form from the operation derived from globals alone
- root cause: The engine-derived fallback is undocumented in the renderer skill/README, which imply operation and globals are independent inputs
- how to avoid: When wiring ngx-decaf-renderer for operation-aware selection, rely on the globals.operation fallback unless a renderers map or ignoreOperation policy needs the explicit input
- tags: `decaf-ts`, `rendering-engine`, `renderer`, `convention`
- evidence: src/lib/engine/NgxRenderingEngine.ts:432 renderRequest: operation = request.operation ?? request.globals?.['operation']
- seen on: 2026-09-28
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-09-28)

### L-094 - A model-driven CRUD list's Delete action may navigate to a delete-operation confirmation view; finish the confirmation action before asserting the record was deleted.
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Live browser validation of CRUD delete flow
- root cause: The list action opened the operation form; the test stopped before its confirmation control.
- how to avoid: Assert the operation view and complete its Delete control before checking redirect and list absence.
- tags: `crud`, `browser`, `delete`
- evidence: part1-08-after-delete.png and live browser probe
- seen on: 2026-09-28
- recorded by: `codex/gpt-6` (sweep, 2026-09-28)

### L-095 - When playwright-cli is unavailable, check for an already-installed Playwright library and browser before attempting dependency installation.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Live browser validation
- root cause: The preferred CLI was not installed although Playwright and a browser were already available.
- how to avoid: Check project binaries and browser availability, then use the installed automation library without changing dependencies.
- tags: `playwright`, `browser`, `tooling`
- evidence: playwright-cli command-not-found; installed project Playwright binary and system browser
- seen on: 2026-09-28
- recorded by: `codex/gpt-6` (sweep, 2026-09-28)

### L-096 - After moving a source folder between trees, grep every barrel export and relative import that referenced the old path and run tsc for app, lib and spec before continuing
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Routes implementation moved from src/lib/uiroutes to src/app/routes
- root cause: Relative imports and the lib public barrel still pointed at the old location; the move itself reported no error
- how to avoid: grep the old folder name across src, fix relative depths, drop lib barrel exports of app code, then run tsc -p for app, lib and spec
- tags: `refactor`, `imports`, `barrel`, `typescript`
- evidence: src/lib/public-apis.ts export * from './uiroutes' + src/app/routes/routes.ts imports '../engine/providers' (TS2307 after folder move)
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-097 - Never chain git mv -k with a fallback: -k silently skips untracked files and exits 0, so the fallback never runs; use plain mv for untracked files and verify with ls
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Moving an untracked spec prompt file between folders
- root cause: git mv -k ignores errors such as 'not under version control' and returns success
- how to avoid: Check git ls-files first; use mv for untracked paths and list the destination afterwards
- tags: `git`, `tooling`, `shell`
- evidence: git mv -k engine/PROMPT-routes-part1-decorator-provider.md uiroutes/ || mv ... (file stayed in place, exit 0)
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-098 - Before proposing a change to a renderer or engine input contract, read the ui-decorators RenderingEngine contract and the upstream renderers and state the non-regression impact
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Deciding whether ngx-decaf-renderer needs both props and globals
- root cause: Recommendation was based only on local code; user asked whether ui-decorators was consulted and required no regression
- how to avoid: Check toFieldDefinition globals semantics (override decorator props, operation hidden filter, namespaces, inheritProps) and how upstream renderers consume globals before recommending
- tags: `decaf-ts`, `renderer`, `upstream-parity`, `contract`
- evidence: ui-decorators src/ui/Rendering.ts toFieldDefinition + for-angular model-renderer/component-renderer (renderer props vs globals decision)
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-099 - Handlers passed through renderer globals never reach a model form root: toFieldDefinition always applies the @uihandlers value last; put form actions in @uihandlers on the model
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Planning where page-level handlers can be declared
- root cause: The handlers key is assigned after globals and defaults to an empty object even when the model has no @uihandlers
- how to avoid: Declare form actions with @uihandlers; route or page persistence hooks go to the page handlers input; merge in the engine after toFieldDefinition if both are ever needed
- tags: `decaf-ts`, `renderer`, `handlers`
- evidence: ui-decorators src/ui/Rendering.ts toFieldDefinition: Object.assign({}, props, globalProps, { handlers: handlers || {} })
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-100 - Name route data keys so they never match an input of the routed component unless binding is intended: withComponentInputBinding writes every data key into the same-named input
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Designing the data keys produced by provideDecafRoutes
- root cause: Route data and params are bound to inputs by name, so a generic key like globals or props lands in an unrelated input
- how to avoid: Grep the routed component chain for inputs with the key name before choosing it; prefer specific names such as listProps/formProps
- tags: `angular`, `router`, `inputs`
- evidence: src/app/app.config.ts withComponentInputBinding + route data keys (uiroutes design, data.globals rejected)
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-101 - ng test app --include takes spec-file globs: a folder glob like dir/** feeds every file in the folder (md/html/scss) to the test builder as bundle entries and fails before any test runs
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Running the shell spec suite with the folder glob from the task prompt
- root cause: The unit-test builder treats every glob match as a test entry; non-TypeScript files have no loader
- how to avoid: Glob the spec file itself (**/x.component.spec.ts) or *.spec.ts, never a bare folder /**
- tags: `ng-test`, `include-glob`, `vitest`, `tooling`
- evidence: ng test app --include='**/structure/shell/**' -> ERROR No loader is configured for .md files: src/lib/components/structure/shell/README.md
- seen on: 2026-09-29
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-09-29)

### L-102 - Never import a component from the components barrel inside src/lib/directives/**: any barrel-exported component that extends the directive makes its extends clause evaluate before DcfModelDirective is defined (module-evaluation cycle), throwing at import time
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Making DcfShellComponent extend DcfModelDirective; the shell is exported from the barrel the directive imported
- root cause: directive -> components barrel -> shell component -> directive closes the cycle; the barrel indirection hid it until a barrel-exported component extended the directive
- how to avoid: Directives import components from their own files (../components/x/x.component); reserve barrel imports for code that components never extend; the engine keeps the same discipline via import type (L-058)
- tags: `circular-dependency`, `barrel`, `extends`, `angular`
- evidence: src/lib/directives/model.directive.ts:26 (import { DcfToastComponent } from '../components')
- seen on: 2026-09-29
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-09-29)

### L-103 - A fresh git worktree holds only committed state: when the task builds on uncommitted or untracked work, seed the worktree by rsyncing the working tree (excluding .git, node_modules, .angular, dist, www) and symlink node_modules before running any gate
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Background job needed the part-1 shell work (untracked files + modified directives) that exists only in the main checkout's working tree
- root cause: git worktree add checks out the commit; uncommitted modifications and untracked files never travel with it
- how to avoid: After creating a worktree for a dirty checkout, overlay the working state with rsync and link node_modules, then diff git status against a saved baseline to prove scope
- tags: `git`, `worktree`, `uncommitted`, `tooling`
- evidence: git worktree add .claude/worktrees/shell-part2 HEAD + rsync -a overlay of the working tree + ln -s node_modules
- seen on: 2026-09-29
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-09-29)

### L-104 - DcfModelDirective.load() silently no-ops when no operation is set: a non-CRUD consumer must pin activeOperation (e.g. OperationKeys.READ) before calling load
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Shell component delegating a modelId read to the inherited load()
- root cause: load() gates on currentOperation() and the shell declares no CRUD operation
- how to avoid: Before delegating to load() outside a CRUD page, set this.activeOperation to the wanted operation and read the result back from the model signal
- tags: `angular`, `directives`, `load`, `operation-gate`
- evidence: src/lib/directives/model.directive.ts load() lines ~148-162: returns early when currentOperation() is neither CREATE nor READ/UPDATE/DELETE
- seen on: 2026-09-29
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-09-29)

### L-105 - When checking English files for untranslated Portuguese, use exact Portuguese vocabulary or accent-specific checks; broad stems can match English words.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Scanning adapted hooks for remaining Portuguese text.
- root cause: Short Portuguese word stems overlapped with ordinary English words, creating false-positive grep matches.
- how to avoid: Search exact Portuguese words or phrases and Portuguese-specific accent characters, then inspect the matches.
- tags: `grep`, `language`, `tooling`
- evidence: grep -rnE 'Pasta|remov|limp|Executando|conclu|falh|usuário|pross|Módulo|migra|valida|Nenhum|atualiza|ignorado|abortado|sucesso|ambiente|realizar|testes|execução|erro' .githooks (matched ordinary English text)
- seen on: 2026-09-29
- recorded by: `codex/gpt-6` (sweep, 2026-09-29)

### L-106 - Never add restrictions to a declarative route transformation the user did not ask for; a model without a fixed operation expands CRUD at any level, with or without children
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Ask before encoding a rule that limits what consumers can declare
- tags: `routes`, `decorators`, `scope`
- evidence: src/lib/engine/helpers.ts transformRoute (isCrud)
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-107 - A generic routed page receives its configuration as inputs bound from route data and forwards them to its renderer; it never reads ActivatedRoute data itself nor builds page-local mirror signals
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Name route data keys after page inputs and rely on withComponentInputBinding; let the renderer select list vs form
- tags: `angular`, `routing`, `page`, `renderer`
- evidence: src/lib/directives/page.directive.ts (removed pageOverrides/pageModel/pageRouteData layer)
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-110 - Before designing a new decaf decorator, read how @decaf-ts/ui-decorators records (metadata/propMetadata under ui.properties) and reads it back, and mirror that instead of ad hoc Metadata keys or a parallel registry
- signal: `wrong_assumption` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Class decorators PascalCase, property decorators lowercase; propMetadata also records design:type
- tags: `decaf-ts`, `decorators`, `metadata`
- evidence: ui-decorators src/ui/decorators.ts uielement + src/model/overrides.ts uiPropertiesOf
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-112 - A foreground Bash call that passes the tool timeout is moved to the background, not killed; wait for the delegated process before reporting its result
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `tooling`, `bash`, `delegation`
- evidence: codex exec batch ran ~20 min past the 600000 ms Bash cap and finished
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-113 - A claude --bg delegated session works in its own git worktree under .claude/worktrees; land its files into the main checkout and remove the worktree before verifying
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `claude-cli`, `worktree`, `delegation`
- evidence: claude --bg run edited .claude/worktrees/shell-part2, not the main checkout
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-114 - Disable hooks on every delegated CLI call so session-end hooks cannot hold the thread or capture delegated sessions
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: codex --disable hooks; claude --settings '{"disableAllHooks":true}' merges with a provider --settings file
- tags: `codex`, `claude-cli`, `hooks`, `delegation`
- evidence: codex exec resume failed: thread already has an active writer (code -32600) while the lesson-sweep hook resumed it
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-115 - A route that references a decaf model only by registered name needs something to import the model module, or @model() never registers it
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Pass the model constructor (import it) in route config
- tags: `decaf-ts`, `models`, `routing`
- evidence: No model registered under LoginForm with model: 'LoginForm' in AppRoutes
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-116 - A page that renders list and form by tag must register the child tags too (list-item, crud-field, fieldset); importing single component files instead of the barrel skips their @Dynamic registration
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `angular`, `rendering-engine`, `dynamic`
- evidence: No Component registered under ngx-decaf-list-item / ngx-decaf-crud-field in DcfPageComponent
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-117 - Never map a route config key to a page input whose signal the directive chain already uses for other state; the model input holds the loaded record, so a route model name must become modelName
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `angular`, `routing`, `signals`
- evidence: page.model bound to model input made the renderer show crud-form instead of list
- seen on: 2026-09-29
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-29)

### L-119 - For disk-usage investigations, start at the filesystem mount and reconcile df with a complete per-filesystem scan; repository-only or sampled cache/log totals cannot explain a system-wide gap.
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: The investigation initially measured only the repository, then sampled user caches and logs; those partial totals did not explain the user's reported free-space difference.
- root cause: Scope was inferred from the current working directory and later scans were scoped samples rather than a complete accounting.
- how to avoid: Establish the mount-level df baseline, then scan all directories on that filesystem and account for inaccessible data and deleted-open files before claiming the discrepancy is explained.
- tags: `disk-usage`, `filesystem`, `diagnostics`
- evidence: user correction in session: 'nao aqui, cache, tmp, que possa ter vindodaqui'
- seen on: 2026-09-29
- recorded by: `codex/gpt-6` (sweep, 2026-09-29)

### L-120 - An Ionic page component whose template roots in <ion-content> collapses to 0px when rendered outside a router outlet (Storybook, tests) — the page HOST element must carry the `ion-page` class (plus a height), exactly what the router outlet adds at runtime; content exists but is invisible, which reads as a blank page.
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `user-reported-blank-story`, `storybook`, `ionic`
- evidence: src/stories/dashboard.page.stories.ts,src/stories/model.page.stories.ts
- seen on: 2026-09-29
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-09-29)

### L-122 - ng-packagr fails at 'Writing package manifest' for every dependency not declared in peerDependencies — each new `dependencies` entry the library bundles must also be added to ng-package.json allowedNonPeerDependencies (hit in sequence: @angular-devkit/architect, gridstack, tslib).
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `build-manifest-rejection`, `ng-packagr`
- evidence: ng-package.json
- seen on: 2026-09-29
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-09-29)

### L-124 - Storybook may drop meta-level `parameters` for some metas (observed: one file kept them, a sibling lost them) — any preview-level skip/branch keyed on a parameters flag must instead key off the rendered output itself (e.g. detect `<ion-app` in the returned template) so the behavior cannot go stale.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `double-wrapper-only-on-one-story`, `storybook`
- evidence: .storybook/preview.ts,src/stories/utils/story-meta.ts
- seen on: 2026-09-29
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-09-29)

### L-125 - A `Default: Story = {}` renders an EMPTY shell whenever the component's content is projected (ng-content: button label, badge text) — the Default story must bind every input through a render with a representative label; reserve pure `{}` for components whose whole surface is inputs.
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `user-caught-empty-button`, `storybook`
- evidence: src/stories/button.stories.ts,src/stories/badge.stories.ts
- seen on: 2026-09-29
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-09-29)

### L-126 - When verifying rendered UI programmatically, a zero visible-text length is a failure signal, never a pass — assert actual visible text (or screenshot) before declaring a story/canvas green; element-count-only probes shipped an empty button as 'verified'.
- signal: `wrong_assumption` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `text-empty-passed-as-green`, `verification`
- evidence: src/stories/button.stories.ts
- seen on: 2026-09-29
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-09-29)

### L-127 - Treat state 'blocked' as terminal in delegated claude --bg sessions; a presence-only watcher will wait past the actual end.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Watching a delegated --bg session; Monitor loop kept waiting until 30m timeout even after state showed 'blocked'
- technology: claude-cli, delegation
- root cause: The watcher checked for session presence but not for terminal states like 'blocked'; 'blocked' means the session is waiting for intervention and will not progress
- how to avoid: Exit the monitor loop on state == 'blocked', not only on session presence; resume with 'claude agents --resume <sessionId>' and know that --resume with flags starts a copy under a new short id (stop and rm the old one)
- tags: `claude-cli`, `delegation`, `monitor`, `tooling`
- evidence: claude --bg monitoring
- seen on: 2026-09-30
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-30)

### L-128 - DcfPageComponent forwards only component/model/globals to ngx-decaf-renderer; component-specific inputs and handlers come from route/page config, not the renderer.
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Porting route-driven pages; model-builder preview and dashboard-builder save/restore could not bind to the renderer through the default page
- technology: angular,decaf-ts,routing
- root cause: DcfPageComponent.html binds [component] [model] [globals] only; page inputs (route data keys not bound by withComponentInputBinding) and page handlers stay on the page directive, never forwarded to the renderer
- how to avoid: A route whose rendered component needs inputs beyond model/globals or event handlers beyond the form lifecycle cannot use the default DcfPageComponent; use a local page component or extend the page to accept and forward those inputs/handlers
- tags: `decaf-ts`, `page`, `renderer`, `routing`, `convention`
- evidence: src/lib/components/page/page.component.html
- seen on: 2026-09-30
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-30)

### L-129 - ng test app has no -t option; select tests by name with --filter '<regex>' and write spec proof commands that way
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Spec checks were authored with the vitest -t flag, which the Angular unit-test builder rejects
- how to avoid: Use --filter with the bare phrase (no slashes) plus --include; confirm the run summary shows at least 1 test executed
- tags: `ng-test`, `vitest`, `filter`, `specs`
- evidence: npx ng test app --watch=false -t 'x' -> Error: Unknown argument: t
- seen on: 2026-10-01
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-10-01)

### L-130 - Directives and components that derive state from route params must subscribe to ActivatedRoute.paramMap, not read the snapshot once, because the router reuses component instances on param-only navigation
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: angular/router
- root cause: The directive read route.snapshot only when its inputs changed, so a reused page whose :operation changed was never re-evaluated
- how to avoid: Pipe route.paramMap through switchMap into the evaluation and prove it with a RouterTestingHarness test navigating the same route config with different params
- tags: `angular`, `router`, `param-map`, `reuse`
- evidence: src/lib/directives/visible-when.directive.ts evaluate() (review finding F1)
- seen on: 2026-10-01
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-10-01)

### L-131 - Decorators built with Decoration.for(key).define({ decorator, args }).apply() receive deep-cloned plain-object args (functions and class instances kept by reference), so assert recorded metadata with toEqual, never toBe
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- technology: typescript/decaf-ts
- root cause: decoratorFactory maps every args entry through cloneMetadataValue before invoking the inner decorator
- how to avoid: Compare configs structurally, check function members by reference, and test two decorated fields with different args to prove no leakage through the shared registry key
- tags: `decaf-ts`, `decorators`, `decoration`, `metadata`
- evidence: node_modules/@decaf-ts/decoration/lib/esm/decoration/Decoration.js cloneMetadataValue + decoratorFactory
- seen on: 2026-10-01
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-10-01)

### L-132 - ng test app has no -t option: select tests by name with --filter '<regex>', and write spec checks proofs that way
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Running spec-lean checks.md proofs written with vitest-style -t selectors
- root cause: The @angular/build unit-test builder exposes --filter, not vitest's -t
- how to avoid: Use --include for the file plus --filter for the test name; confirm the summary shows at least 1 test executed
- tags: `ng-test`, `vitest`, `spec-lean`, `tooling`
- evidence: npx ng test app --include='**/uidecorators.spec.ts' -t '/x/' -> Error: Unknown argument: t
- seen on: 2026-10-01
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-10-01)

### L-133 - Never pkill -f with a pattern that also appears in the calling shell's own command line; anchor it or kill by the saved PID
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: pkill -f matches full command lines, including the shell running the pkill itself
- how to avoid: Store the background PID at start and kill that PID, or anchor the pattern with ^ to the target binary
- tags: `shell`, `pkill`, `tooling`
- evidence: pkill -f 'ng serve app --port 4200' killed the calling Bash command (exit 144)
- seen on: 2026-10-01
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-10-01)

### L-134 - Never pkill -f a pattern that also appears in the calling command line; stop background servers by PID or by the harness task stop
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Stopping a backgrounded ng serve after browser verification
- root cause: pkill -f matches full command lines, including the shell running the pkill itself
- how to avoid: Record the server PID or use the background task id; if pkill is needed, anchor the pattern with ^ and exclude the current shell
- tags: `shell`, `pkill`, `tooling`, `dev-server`
- evidence: pkill -f 'ng serve app --port 4200' in a Bash tool call exited 144 and killed the calling shell
- seen on: 2026-10-01
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-10-01)

### L-135 - Directives that derive state from ActivatedRoute must react to route.paramMap, not read route.snapshot once: a reused routed component keeps the same directive while params change
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: *visibleWhen read the :operation param from the snapshot only when its inputs changed
- technology: angular
- root cause: The default route reuse strategy keeps the component instance across param-only navigations, so a snapshot read is never repeated
- how to avoid: Pipe route.paramMap through switchMap into the evaluation and prove it with a RouterTestingHarness test navigating the same route with different params
- tags: `angular`, `router`, `directives`, `reuse`
- evidence: src/lib/directives/visible-when.directive.ts evaluate() (review round 1 finding F1)
- seen on: 2026-10-01
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-10-01)

### L-136 - Decoration.for(key).define({ decorator, args }).apply() works for property decorators but deep-clones plain-object args, so assert recorded configs with toEqual and only nested functions or class instances by reference
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Building @uiguard with the ui-decorators Decoration pattern
- technology: typescript
- root cause: decoratorFactory clones object args through cloneMetadataValue before invoking the inner decorator; functions and non-plain objects are kept by reference
- how to avoid: Never expect toBe identity on a decorated config object; test two decorated fields and two classes to prove args do not leak
- tags: `decaf-ts`, `decorators`, `decoration`
- evidence: node_modules/@decaf-ts/decoration/lib/esm/decoration/Decoration.js cloneMetadataValue + decoratorFactory
- seen on: 2026-10-01
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-10-01)

### L-137 - Repo-local skills under workdocs/ai/skills may not resolve through the Skill tool even in the main session; read workdocs/ai/skills/<name>/SKILL.md directly as the fallback
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Loading mandatory repo-local skills before editing src/lib directives
- root cause: The harness did not register the repo-local skills directory for this session
- how to avoid: On Unknown skill, read the SKILL.md file by path and continue; mention the fallback in reports
- tags: `skills`, `tooling`, `harness`
- evidence: Skill tool call 'decaf-angular-component' -> Unknown skill: decaf-angular-component (main session)
- seen on: 2026-10-01
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-10-01)

### L-138 - Normalize empty form-control values (null, not undefined) before type validators: Angular reports new FormControl(undefined) as null while TypeValidator only skips undefined, so normalize (value ?? undefined) at the caller or handle null explicitly - presence belongs to required
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: customTypes validation through ValidatorFactory.spawn: a valid case failed because the empty control was type-checked against the declared class
- technology: typescript/angular
- root cause: FormControl normalizes undefined to null; TypeValidator.hasErrors skips only undefined
- how to avoid: When a validator empty-case checks only undefined, normalize at the caller or accept null explicitly
- tags: `angular`, `forms`, `validators`, `null`
- evidence: src/lib/engine/ValidatorFactory.ts customTypes path (spec 40/40)
- seen on: 2026-10-01
- recorded by: `claude/claude-opus-5-5` (live, 2026-10-01)

### L-139 - An impure pipe that reads async state must subscribe to its source events and markForCheck, or an OnPush host rendered before the data arrives never re-renders (labels stay as raw keys)
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: DcfTranslatePipe rendered raw i18n keys on OnPush pages: the catalog arrived after the first render and nothing scheduled CD; the menu escaped because router events ticked it
- technology: typescript/angular
- root cause: Impure pipes re-run only when the host view is checked; an OnPush host with no event source never checks again after the async data lands
- how to avoid: Pipes over async sources (translate, dates, flags) inject ChangeDetectorRef, subscribe to the source events (onLangChange/onDefaultLangChange/onTranslationChange) and markForCheck, unsubscribing on destroy - mirror ngx-translate's own pipe
- tags: `angular`, `pipes`, `onpush`, `impure-pipe`, `i18n`
- evidence: src/lib/pipes/translate.pipe.ts fix (commit 276347e; spec access-demo.page.spec.ts proves raw-to-translated)
- seen on: 2026-10-01
- recorded by: `claude/claude-opus-5-5` (live, 2026-10-01)

### L-140 - An input whose runtime destination is a tag-polymorphic renderer must be typed as the destination's shape (KeyValue): `ComponentProp<Type<unknown>>` resolves keyof to Angular Type class internals (factory, prototype), so no real prop key can ever type-check
- signal: `wrong_assumption` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: page `props` input broke the storybook build (TS2353 on page.stories.ts)
- technology: typescript/angular
- root cause: mapped-type over `Type<unknown>` keys is the component class's own members, not the rendered component's inputs; the page knows the component only as a string tag
- how to avoid: type passthrough inputs after the receiver (renderer props = KeyValue); per-component typing needs the tag in the type, which a generic page cannot have
- tags: `angular`, `types`, `renderer`, `storybook`
- evidence: src/lib/components/page/page.component.ts props input + src/stories/page.stories.ts TS2353; storybook:build green after KeyValue
- seen on: 2026-10-01
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-10-01)

### L-141 - The jsdoc catharsis type parser rejects TS-only syntax in JSDoc tags (readonly modifiers, indexed access X['y'], NonNullable<X['y']>): npm run docs exits 1 with 'Unable to parse a tag's type expression' even when tsc is green
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: `npm run docs` failed with 29 parse errors after route-engine docs added TS-flavored types
- technology: typescript/jsdoc
- root cause: catharsis parses JSDoc types, not TypeScript
- how to avoid: in @param/@type/@property tags write JSDoc-friendly types (Array<string>, string | Constructor<Model>, Type<unknown>); keep TS generics/indexed access out of tag braces
- tags: `jsdoc`, `docs`, `tooling`
- evidence: src/lib/engine/helpers.ts + src/lib/components/builders/dashboard/builder-dashboard.theme.ts tag fixes; npm run docs exit 0 after
- seen on: 2026-10-01
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-10-01)

### L-142 - Never dispatch an implementing delegate while the design is still being discussed; dispatch only on an explicit build order ('manda fazer') — a design reply is not a dispatch order
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: three claudez background runs were launched mid-discussion and had to be stopped unused while the user kept changing the rules
- technology: workflow
- root cause: treated a design agreement as approval to implement; each stopped run burned tokens and left partial edits
- how to avoid: end design exchanges with the settled rule set and wait; keep delegated prompts to the settled spec only
- tags: `delegation`, `scope`, `workflow`
- evidence: 2026-09-30 route-guard design session; stopped sessions inherit-keys/b8034066/61894841; user: 'para de mandar o cara fazer antes de terminarmos de ajustar o plano'
- seen on: 2026-09-30
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-09-30)

### L-143 - Hand UI verification to the user or a delegated agent instead of running inline browser checks in the main thread; report the URLs and what to look for, then stop
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: inline Playwright validation of the model-builder route was interrupted; the user verifies on screen himself to save time
- technology: workflow
- root cause: main-thread browser runs duplicate the user's own verification and hold the thread
- how to avoid: finish code+specs+non-browser gates, list exactly what to check and where, and hand off; delegate to a subagent only when the user asks for machine verification
- tags: `verification`, `browser`, `workflow`
- evidence: 2026-10-01 model-builder round; user: 'eu vou verificar, assim a gente ganha tempo'
- seen on: 2026-10-01
- recorded by: `claude/glm-5.3-flash` (sweep, 2026-10-01)

### L-144 - Check Git's effective URL rewrite rules for the specific namespace before diagnosing a remote URL.
- signal: `wrong_assumption` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Diagnosing a configured Git remote URL.
- root cause: The namespace-specific insteadOf rule was assumed to exist without checking effective global configuration.
- how to avoid: Inspect the effective insteadOf entries and verify they match the remote's namespace before concluding which URL rewrite applies.
- tags: `git`, `configuration`, `remote-url`
- evidence: git remote get-url --all origin; git config --global --show-origin --get-regexp '^url\..*\.insteadof$'
- seen on: 2026-10-01
- recorded by: `codex/gpt-6` (sweep, 2026-10-01)

### L-145 - Use the IDcf prefix for interfaces and avoid Decaf in type, interface, and constant identifiers.
- signal: `user_correction` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `naming`, `interfaces`
- evidence: User correction in this session: avoid Decaf in type/interface/constant names and use IDcf interface names (src/lib)
- seen on: 2026-10-01
- recorded by: `codex/gpt-6.1-sol` (sweep, 2026-10-01)

### L-146 - Keep exported interfaces in interfaces.ts and type aliases in types.ts.
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `typescript`, `organization`
- evidence: User instruction in this session to move interfaces out of src/lib/engine/types.ts into src/lib/engine/interfaces.ts (src/lib)
- seen on: 2026-10-01
- recorded by: `codex/gpt-6.1-sol` (sweep, 2026-10-01)

### L-147 - Use config.ts for pipe and directive configuration types and constants instead of theme.ts.
- signal: `user_correction` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `angular`, `organization`
- evidence: User correction in this session to replace theme.ts with config.ts in pipes and directives (src/lib)
- seen on: 2026-10-01
- recorded by: `codex/gpt-6.1-sol` (sweep, 2026-10-01)

### L-148 - When Vitest cannot spawn child processes in its runner, execute small CLI scripts in-process with isolated cwd and environment where practical.
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `tests` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `vitest`, `sandbox`
- evidence: npm run test:patch-env: spawnSync node EPERM (tests)
- seen on: 2026-10-01
- recorded by: `codex/gpt-6.1-sol` (sweep, 2026-10-01)

### L-150 - Run Python-owned maintenance scripts with python3 when direct execution is not permitted.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: lesson maintenance sweep
- root cause: script is not executable in this environment.
- how to avoid: invoke repository maintenance Python scripts through python3.
- tags: `tooling`, `python`, `maintenance`
- evidence: direct execution of lessons.py returned Permission denied; python3 <script> succeeded
- seen on: 2026-10-02
- recorded by: `codex/gpt-6.1-sol` (sweep, 2026-10-02)

### L-151 - Validate a scripted tsconfig/JSONC edit still parses (strip // and /* */ comments before JSON.parse) before trusting the next build's error list — a config parse failure surfaces as hundreds of phantom module-resolution errors.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Enabling a strict compiler flag in a consumer application's tsconfig during a library-API migration.
- root cause: The scripted string replacement swallowed the trailing comma that sat before a line comment; the broken config collapsed module resolution and the compiler reported unrelated cascade errors.
- how to avoid: After any scripted config edit, JSONC-parse-check the file before building, and re-baseline the error count so cascade noise is never mistaken for new findings.
- tags: `scripted-config-edit`, `tsconfig`, `cascade-errors`
- evidence: tsconfig.json angularCompilerOptions scripted edit; build error count 1185 before fix vs 152 after
- seen on: 2026-10-02
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-02)

### L-152 - A build log from a failed or interrupted build is an incomplete error inventory — files the compiler never reached report nothing, so only plan work from a completed build's log.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Grouping build errors by file to plan a migration sweep across many templates.
- root cause: The compiler aborts before reaching later entry files, so their templates were never checked and the histogram showed them as clean.
- how to avoid: Re-run the build and re-collect the error histogram after each fix layer instead of planning against a stale, partial log.
- tags: `build-log`, `error-inventory`, `migration`
- evidence: error histogram from a failed consumer build omitted a template's errors that appeared once the build completed
- seen on: 2026-10-02
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-02)

### L-153 - Angular model() does not accept a transform option; only input() does
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Normalizing a routed input default when withComponentInputBinding writes undefined
- technology: typescript/angular
- root cause: Reached for input()-style options on model(); ModelOptions has no transform key, so TS2353 rejected the object literal at build time
- how to avoid: On model() inputs, tolerate falsy/undefined values in the consumer instead of reaching for transform; if normalization is mandatory, use input() with transform or compute the value where it is read
- tags: `angular`, `signals`, `model-input`, `transform`
- evidence: src/lib/components/page/page.component.ts:93; build error TS2353
- seen on: 2026-10-02
- recorded by: `claude/glm-5.3-flash` (live, 2026-10-02)

### L-154 - A spec fixture model without @uimodel throws RenderingError on every model-source render; decorate the fixture instead of routing around the engine
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Page component specs failed after a spec-local model fixture was declared with only @model()
- technology: typescript/angular/decaf-ts
- root cause: The engine's toFieldDefinition requires @uimodel class metadata; an undecorated model has no render definition, so the model branch throws before selection
- how to avoid: When a spec renders a model through the renderer, give the fixture the @uimodel (and @uilistmodel when list mode matters) its production counterpart carries; check the fixture's decorators first when a No ui definitions error appears
- tags: `specs`, `fixtures`, `uimodel`, `rendering-engine`
- evidence: src/lib/engine/NgxRenderingEngine.ts renderRequest model branch; RenderingError: No ui definitions set for model
- seen on: 2026-10-02
- recorded by: `claude/glm-5.3-flash` (live, 2026-10-02)

### L-155 - When object key presence is part of a serialized payload contract, use strict deep equality or explicit key-set assertions.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Loose deep equality can ignore absent or present properties whose value is undefined.
- tags: `testing`, `typescript`, `serialization`
- evidence: .omo/evidence/ngx-form-service-lean-code-review.md:23
- seen on: 2026-10-03
- recorded by: `codex/gpt-6` (sweep, 2026-10-03)

### L-156 - Retain a focused regression test for every behavior regression discovered and corrected during implementation before considering the fix closed.
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: A disabled-root validation regression was corrected without retaining a focused regression test.
- tags: `angular`, `forms`, `regression-tests`
- evidence: commit a9d9097; .omo/evidence/ngx-form-service-lean-code-review.md:29
- seen on: 2026-10-03
- recorded by: `codex/gpt-6` (sweep, 2026-10-03)

### L-157 - Before running review tests for a commit range, inspect the shared working tree and state whether runtime results cover a clean range or concurrent uncommitted changes.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Runtime validation of a shared working tree can include changes outside the requested committed range.
- tags: `git`, `review`, `testing`
- evidence: .omo/evidence/ngx-form-service-lean-code-review.md:51
- seen on: 2026-10-03
- recorded by: `codex/gpt-6` (sweep, 2026-10-03)

### L-158 - Restore vi.spyOn service mocks before any later test in the same spec file needs the real method (vi.restoreAllMocks in afterEach or at that test's start)
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Characterization test for the wizard submission contract received false from validateFields on a valid group; a pre-existing C4 test had armed spyOn(NgxFormService,'validateFields').mockReturnValue(false) that leaked into every later test in the file
- root cause: vitest spyOn mocks persist for the rest of the file when never restored; the spec had no afterEach(vi.restoreAllMocks)
- how to avoid: When a mocked dependency returns impossible results, first check for un-restored spies from earlier tests in the same file; prefer afterEach(vi.restoreAllMocks()) in specs that mock module singletons
- tags: `vitest`, `mocks`, `test-isolation`
- evidence: src/lib/components/crud-wizard/crud-wizard.component.spec.ts (C2-C4 spies without restore; confirmed by probe: mocked validateFields returned false for a valid group)
- seen on: 2026-10-03
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-03)

### L-159 - Decorate spec fixture fields that need Metadata.type design-type resolution: under the ng test pipeline design:type metadata is only emitted for decorated properties
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Fixture @model() fields (agree!: boolean, legacy!: string) without decorators made getFormData's checkbox coercion silently fall to the untyped branch — a String-typed checkbox submitted a boolean instead of 'false'
- root cause: the test builder's transform emits design:type metadata only alongside other decorators on the same property, not for bare class fields
- how to avoid: Add @required() (or any decaf decorator) to fixture fields whose declared type drives runtime behavior (checkbox coercion, model rebuilds); assert Metadata.type in the spec when in doubt
- tags: `decaf-ts`, `metadata`, `testing`, `emitDecoratorMetadata`
- evidence: src/lib/services/NgxFormService/NgxFormService.spec.ts (probe: Metadata.type returned undefined for undecorated fixture fields; DemoModel.spec DesignTypeCheckboxFixture resolves only because its fields carry @required)
- seen on: 2026-10-03
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-03)

### L-160 - Build nested and collection form trees with childOf props (rows beyond 0 via addGroupToParent clone): addControlFromProps derives the control path from childOf, never from the path prop
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Spec fixtures passed path 'address.street' / 'tags.1.tag' without childOf: everything landed at the form root and both collection rows collapsed into item 0
- root cause: fullPath is composed as childOf[.index].name from the childOf prop and the index parameter; the path prop is metadata only
- how to avoid: For nested groups set childOf to the group key; for repeatable collections create row 0 through addControlFromProps and additional rows through addGroupToParent (cloneFormControl resets values, so setValue after cloning)
- tags: `decaf-ts`, `forms`, `rendering-engine`
- evidence: src/lib/services/NgxFormService/NgxFormService.ts addFormControl fullPath derivation (path prop ignored; index param is always 0 from addControlFromProps)
- seen on: 2026-10-03
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-03)

### L-161 - Never setValue a non-empty value on a file-input form control in specs: FormControlName writes the control value into the native input[type=file] and the DOM throws InvalidStateError
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: DemoModel UPDATE characterization crashed with 'This input element accepts a filename, which may only be programmatically set to the empty string' while rendering the fieldset children
- root cause: Angular's control-to-DOM sync writes value into the file input; the DOM API only accepts '' for that input type
- how to avoid: Leave file controls untouched in spec renders (null baseline is a valid frozen literal); prove file-value conversions at the service layer with a registered control and no DOM rendering
- tags: `angular`, `forms`, `testing`, `file-input`
- evidence: src/lib/components/form-elements/file-input/file-input.component.html:37 ([formControlName] on input type=file); InvalidStateError raised during change detection
- seen on: 2026-10-03
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-03)

### L-162 - Pass the operation through renderRequest globals for @hideOn visibility: the engine's hideOn filter reads globals.operation, while the request.operation parameter only selects the renderer
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: renderRequest({operation: UPDATE}) left @hideOn(UPDATE) fields (agree) materialized in the form; adding globals:{operation} removed them
- root cause: the engine forwards the globals bag to toFieldDefinition, which applies operation-based visibility from globals.operation; the operation input is used for component selection
- how to avoid: When rendering a model for payload/visibility assertions, pass globals:{operation} (L-093 covers the fallback direction; this is the hideOn direction)
- tags: `decaf-ts`, `rendering-engine`, `hideOn`, `decorators`
- evidence: src/lib/engine/NgxRenderingEngine.ts renderRequest (toFieldDefinition receives only request.globals); DemoModel UPDATE keys included agree before the fix, omitted after passing globals
- seen on: 2026-10-03
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-03)

### L-163 - When an effect starts async work that writes a signal read by that effect, guard the work by stable request identity; untracked() does not suppress the later effect rerun.
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Preventing repeated CRUD loads in the model renderer
- technology: angular/signals
- root cause: The renderer effect reads model(), while refresh writes the loaded model; Angular schedules the effect again after the untracked async call returns.
- how to avoid: Use a stable key for the request inputs to deduplicate completed/in-flight automatic work; reserve untracked for preventing dependency collection, not suppressing future writes.
- tags: `angular`, `signals`, `effect`, `renderer`
- evidence: src/lib/components/renderer/renderer.component.ts:331
- seen on: 2026-10-04
- recorded by: `codex/gpt-6` (sweep, 2026-10-04)

### L-164 - Treat DcfBaseDirective.initialized as one-time component setup state, not as a key or lock for model refreshes.
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Distinguishing lifecycle initialization from model refresh deduplication
- technology: angular
- root cause: initialized is set after base beforeInitialize setup and carries no model, operation, or modelId identity.
- how to avoid: Use request identity or dedicated loading state for repeatable input-driven model reads.
- tags: `angular`, `lifecycle`, `renderer`
- evidence: src/lib/directives/base/base.directive.ts:244,595
- seen on: 2026-10-04
- recorded by: `codex/gpt-6` (sweep, 2026-10-04)

### L-165 - When DcfRendererComponent resolves CRUD operation from globals before calling DcfModelDirective.refresh, sync it into activeOperation because currentOperation ignores globals directly.
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Making globals-only CRUD operations drive model loading
- technology: angular/signals
- root cause: Renderer selection accepts globals.operation, but DcfModelDirective.currentOperation reads operation input or activeOperation.
- how to avoid: Before refresh, synchronize a globals-resolved CRUD operation into activeOperation when the explicit operation input is absent.
- tags: `angular`, `signals`, `renderer`, `crud`
- evidence: src/lib/components/renderer/renderer.component.ts:267, src/lib/directives/model/model.directive.ts:86
- seen on: 2026-10-04
- recorded by: `codex/gpt-6` (sweep, 2026-10-04)

### L-166 - Run prettier before trusting a green gate when a spec asserts exact textContent: a template reformat can break whitespace-sensitive assertions
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: S6B slice of the saaskit-lib-remediation spec ran prettier over all component templates; label.component.html's required-mark span went from one-line to multi-line and the exact-textContent spec ('*') failed at the final gate
- root cause: Prettier reformats HTML elements with attributes onto multiple lines, introducing text nodes with surrounding whitespace that exact-match assertions read
- how to avoid: Run the formatter before the test gate, or guard whitespace-sensitive markup with a prettier-ignore comment; never let a formatting pass land inside a slice that also claims a green gate
- tags: `prettier`, `spec`, `whitespace`, `green-gate`
- evidence: src/lib/components/form-elements/label/label.component.html (commit eab026f, restored verbatim)
- seen on: 2026-10-04
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-04)

### L-167 - Prove named tests through a full verbose run: the @angular/build:unit-test builder has no --test-name-pattern flag
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: checks.md proofs assumed a --test-name-pattern flag shape; the builder rejects it
- root cause: The unit-test builder only accepts --include globs; test-name filtering is not wired through
- how to avoid: Filter by spec file with --include and read individual test lines from the verbose reporter output; record the adapted proof-command shape in the spec REPORT
- tags: `ng-test`, `angular`, `vitest`, `proof-commands`
- evidence: verification.md round 1 (saaskit-lib-remediation); @angular/build:unit-test builder
- seen on: 2026-10-04
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-04)

### L-168 - Re-focus an element after an @for reorder on a macrotask, capturing DOM refs before dispatch, when the track expression re-creates nodes
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Keyboard reorder on the fieldset handle: items @for tracks index+title so the reorder re-creates handle nodes; a synchronous focus() landed on the doomed node and focus-follow assertions failed with identical-serialization errors
- root cause: Two traps: event.currentTarget is nulled once dispatch ends (capture the container first), and microtasks run before zoneless change detection rebuilds the list (use setTimeout 0)
- how to avoid: In keyboard-move handlers, snapshot the container element before queueing focus, and schedule the focus call via setTimeout(...,0) whenever the loop's track expression can replace nodes
- tags: `angular`, `signals`, `focus`, `keyboard`
- evidence: src/lib/components/fieldset/fieldset.component.ts handleKeyReorder (commit 3324e04)
- seen on: 2026-10-04
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-04)

### L-169 - Give every @uichild fieldset/list child model class ui metadata via the empty-tag @uimodel('', {}) or the engine throws No ui definitions set
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Building the layout replica screen: models decorated only with property-level @uielement/@uilayoutprop rendered fine as roots but crashed when consumed as @uichild fieldset/list children
- root cause: toFieldDefinition requires class-level UI metadata to resolve a model at all; property decorators alone register nothing the definition walker accepts
- how to avoid: When a model feeds a @uichild fieldset or list tag, decorate the CLASS with @uimodel('', {}) (empty tag: the real tag comes from @uichild) before debugging the rendering tree
- tags: `uichild`, `uimodel`, `rendering-engine`, `layout`
- evidence: src/app/layouts/layout-replica.ts; RenderingError 'No ui definitions set for model X. Did you use @uimodel?' on the replica route
- seen on: 2026-10-06
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-06)

### L-170 - Root @uilayout tags must name ngx-decaf-layout locally: only the upstream crud-form embeds the layout branch, so ngx-decaf-crud-form renders no columns
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: The replica root first used @uilayout('ngx-decaf-crud-form', true, ...) copying the upstream screen shape; the tree rendered but flex never materialized (zero columns)
- root cause: Upstream's CrudFormComponent contains the layout logic internally; the local port splits it into a dedicated ngx-decaf-layout component that must be named as the layout tag
- how to avoid: When porting an upstream screen whose root is a form-with-layout, swap the root @uilayout tag to ngx-decaf-layout and keep the nesting tags unchanged
- tags: `uilayout`, `layout`, `porting`
- evidence: src/app/layouts/layout-replica.ts ReplicaLayout decorator; upstream for-angular crud-form embeds the layout branch
- seen on: 2026-10-06
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-06)

### L-171 - A parity component mirrors the upstream algorithm exactly first; local improvements like GCD reduction, whitelists or fallbacks are contract changes
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: The local layout reduced fractions (2-4 to 1-2), gated them through a whitelist with an expand fallback, derived the grid denominator from row child counts and clamped overflow rows; each divergence broke upstream behavior (flex row growth, declared-count denominator, raw fractions)
- root cause: Plausible quality improvements were applied to a component whose acceptance criterion is behavioral parity with upstream
- how to avoid: For ported components, port the algorithm verbatim first (commit it), and only then propose deviations as separate reviewed changes; treat 'simplification' of parity math as a contract change requiring owner sign-off
- tags: `upstream-parity`, `porting`, `contract`
- evidence: commit b4c55d1 (layout parity) after owner report 'o grid não segue a mesma lógica do upstream'
- seen on: 2026-10-06
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-06)

### L-172 - Row-container contracts (dcf-grid, dcf-grid-bordered) flow from the composing template through the className input plus the composer stylesheet, never from a row component's host metadata
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Making flex rows honor the borders property, the first implementation added bordered/match inputs emitting dcf-grid classes from DcfFlexComponent's host binding
- root cause: Host metadata hard-codes one consumer's contract into a reusable row component, changing it for every other usage and violating the no-host-bindings convention
- how to avoid: When a composed component needs container classes conditionally, let the component that composes the row apply them through the className input and own the framing stylesheet; keep the row component's host contract pure
- tags: `layout`, `host-bindings`, `composition`, `contract`
- evidence: commit 04de124 predecessor (flex host classes reverted after owner correction 'vc nao pode por no host')
- seen on: 2026-10-06
- recorded by: `zcode/GLM-5.3-Flash` (live, 2026-10-06)

### L-173 - Put decoration-derived decisions (operation default, list item metadata, model loading) in a NgxRenderingEngine static method and make pages, directives and components consume it; never read decorators in them
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Applying user corrections to decoration-derived decisions across components and directives.
- root cause: Pages, directives and components made decoration-derived decisions directly, duplicating the rendering engine responsibility.
- how to avoid: Centralize these decisions in a NgxRenderingEngine static method and have pages, directives and components consume that method.
- tags: `engine`, `decoration-first`, `layering`, `rendering-engine`, `decorators`, `architecture`
- evidence: git commit 25dd4c9 + user correction (page.directive.ts fix reverted) (+1 more)
- seen on: 2026-10-06
- recorded by: `claude/sonnet-5.5` (live, 2026-10-06), `codex/gpt-6` (sweep, 2026-10-06)

### L-174 - Never hand the list contract (type infinite, createButton, route) to a form render as globals: toFieldDefinition applies globals to every child field and the type validator then fails
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: /login typing never became valid; browser probe showed every crud-field with type 'infinite' and errors.type
- root cause: With no operation the page used listProps as renderer globals; globals override each field's own type
- how to avoid: Choose formGlobals vs listProps from the engine-resolved operation; when a field shows an unexpected type error, inspect the field's resolved type input first
- tags: `page`, `globals`, `validators`, `rendering-engine`
- evidence: src/lib/directives/page/page.directive.ts globals computed; commit 25dd4c9
- seen on: 2026-10-06
- recorded by: `claude/sonnet-5.5` (live, 2026-10-06)

### L-175 - Probe the real fixture shape on HEAD before freezing characterization checks: a check that assumes a structure HEAD does not have blocks the implementer
- signal: `wrong_assumption` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: form-registry-removal checks required a FormArray and nested crud-field instances that DemoModel does not render
- root cause: Checks were derived from the plan without running the fixture on HEAD
- how to avoid: While writing checks.md, render the fixture once and copy the literal tree and field paths into the check, or mark the shape as proven by another named check
- tags: `spec-lean`, `characterization`, `checks`
- evidence: commit 2d7fcf4 (checks.md C1/C2 amended); DemoModel.spec.ts
- seen on: 2026-10-06
- recorded by: `claude/sonnet-5.5` (live, 2026-10-06)

### L-176 - A delegated Codex run cannot write .git, so tell it not to commit and let the orchestrator commit after review; launch the resume from the main thread, not from a fork
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Delegating implementation to Codex gpt-6-luna with the runner skill
- root cause: Codex workspace-write sandbox keeps .git read-only; the classifier blocked the resume when dispatched through a subagent
- how to avoid: Put 'do NOT commit, leave changes uncommitted' in every Codex prompt; run codex exec resume directly via Bash from the main thread with --disable hooks and wait in foreground
- tags: `codex`, `runner`, `delegation`, `git`
- evidence: codex exec resume: Unable to create .git/index.lock; auto-mode denial Create Unsafe Agents on a fork
- seen on: 2026-10-06
- recorded by: `claude/sonnet-5.5` (live, 2026-10-06)

### L-177 - The ng test runner swallows console.log, so probe by collecting values and throwing an Error with their JSON in a temporary spec, then delete the spec
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Checking field validity and session group identity inside a spec
- root cause: Vitest output of the Angular unit-test builder hides console output of passing tests
- how to avoid: Use out.push(...) and a final throw new Error('OUT '+JSON.stringify(out)); grep the run for 'OUT'; remove the probe file before committing
- tags: `ng-test`, `debugging`, `probe`
- evidence: temporary spec probes during the login investigation
- seen on: 2026-10-06
- recorded by: `claude/sonnet-5.5` (live, 2026-10-06)

### L-178 - Run headless Playwright scripts from the repo root with node --input-type=module < script.mjs, because a script file outside the repo cannot resolve the project's playwright package
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Probing /login in a headless browser against the dev server
- root cause: ESM resolution is relative to the script location, not the cwd
- how to avoid: Pipe the script through stdin from the repo root; check the dev server answers first and note that a stale server on another port may serve old code
- tags: `playwright`, `node`, `esm`, `verification`
- evidence: ERR_MODULE_NOT_FOUND: Cannot find package 'playwright' imported from a scratchpad script
- seen on: 2026-10-06
- recorded by: `claude/sonnet-5.5` (live, 2026-10-06)

### L-179 - Re-run a baseline-failure ticket's specs on the current branch before treating it as open: it may already be fixed by an earlier realignment commit
- signal: `wrong_assumption` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Auditing open tickets after the form registry work; three spec-failure tickets from another worktree no longer failed
- root cause: Tickets recorded failures from a different branch/base and were never revisited
- how to avoid: Run the named specs (or the full suite) on HEAD, check git log -S on the spec, and close with close_artifact.py --resolution obsolete plus a note
- tags: `tickets`, `baseline`, `triage`
- evidence: git commit 3131827; git log d7ebe3c
- seen on: 2026-10-06
- recorded by: `claude/sonnet-5.5` (live, 2026-10-06)

### L-186 - In page and route specs query dynamic components with a CSS selector: By.directive matches provider tokens, so it returns the page element when the page lists the component in its providers
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: list.createButton was not a function because the page instance came back
- root cause: The default page declares every renderable component in providers and By.directive also matches provider tokens
- how to avoid: Use By.css('ngx-decaf-list') (or the tag) and read componentInstance from that element
- tags: `angular`, `specs`, `by-directive`, `providers`
- evidence: src/lib/engine/contract/crud-route-contract.spec.ts (src/lib)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-187 - A fieldset opens asynchronously: wait about 120 ms of real time and run detectChanges twice before asserting inside it, and give the @uichild required true
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: The inner layout of a fieldset was missing in specs
- root cause: activatePage builds the active page after a 10 ms timer and ngOnInit awaits translations
- how to avoid: Add a real wait after whenStable, then detectChanges again; set required true on the @uichild so it opens without interaction
- tags: `angular`, `specs`, `fieldset`, `timers`
- evidence: src/lib/engine/contract/child-model-contract.spec.ts; src/lib/components/fieldset/fieldset.component.ts activatePage (src/lib)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-188 - Do not assume a @uichild component receives its own model or the operation declared on its @uichild props: the local engine injects the root session model and operation into every node
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/lib/engine` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: A list child declared like ew-frontend EpiLayout.document ran with the root model and operation
- root cause: materializeDefinition and renderNode stamp session.model and session.operation on every node, unlike upstream which builds layout children from child.props
- how to avoid: Until BUG-07-10-2026-03 is fixed, declare per-child behavior through props the component reads directly and verify the rendered input in a spec
- tags: `decaf-ts`, `rendering-engine`, `uichild`, `divergence`
- evidence: src/lib/engine/NgxRenderingEngine.ts:750-753,874; BUG-07-10-2026-03; child-model-contract.spec.ts (src/lib/engine)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-189 - @uionrender(() => Class) is not resolved by the local base directive: use @uihandlers({ render: Class }) until the lazy events are wired
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib/directives` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: ew-frontend style render hooks never ran
- root cause: parseProps copies events verbatim and nothing calls parseEvents, so the arrow is called and only returns the class
- how to avoid: Prefer @uihandlers({ render }) for the hook, or wire parseEvents (BUG-07-10-2026-02) and flip render-hook-contract.spec.ts
- tags: `decaf-ts`, `uionrender`, `events`, `divergence`
- evidence: src/lib/directives/base/base.directive.ts parseProps/parseEvents; BUG-07-10-2026-02; render-hook-contract.spec.ts (src/lib/directives)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-190 - ignoreOperation also skips the operation branch of resolveModelComponent: a model with @uilistmodel resolves to the list container even when a CRUD operation is set
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/lib/engine` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: The renderer skill said ignoreOperation only skips renderers[op]
- root cause: The whole if (!ignoreOperation && operation) block is skipped, so the list-mode fallback wins
- how to avoid: Do not combine ignoreOperation with a list-mode model unless the list container is wanted
- tags: `decaf-ts`, `rendering-engine`, `ignoreOperation`
- evidence: src/lib/engine/NgxRenderingEngine.ts resolveModelComponent; engine-selection-contract.spec.ts (src/lib/engine)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-195 - Ionic keeps a navigated-away page alive and only calls ionViewWillEnter on the routed page, so creation-time render hooks do not rerun when the page is re-entered through the menu
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: The render hook did not fire again after leaving /handlers/property and coming back through the menu
- root cause: The node components are not recreated; only browser Back (popstate) reaches them through the base effect
- how to avoid: Rerun the hooks from the page ionViewWillEnter through the render session, only when the page had left, and never re-subscribe observers (see the ticket)
- tags: `ionic`, `lifecycle`, `render-hook`, `page`
- evidence: Ionic navigation behavior; src/lib/directives/page/page.directive.ts ionViewWillLeave; TICKET-07-10-2026-02 (src/lib)
- seen on: 2026-10-07
- recorded by: `claude/sonnet-5.5` (live, 2026-10-07)

### L-197 - When a canonical IDcf* type already exists, use it directly instead of adding a short alias with the same meaning.
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: A refactor preserved redundant aliases after the user corrected it.
- root cause: Aliases duplicated established canonical names.
- how to avoid: Search for existing IDcf* declarations before exporting shorthand aliases.
- evidence: src/lib/engine/interfaces.ts:75
- seen on: 2026-10-07
- recorded by: `codex/gpt-6.1-sol` (sweep, 2026-10-07)

### L-198 - Keep engine-local types, interfaces, and constants in src/lib/engine/types.ts, separate from engine behavior.
- signal: `undocumented_convention` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: The user directed moving declarations out of NgxRenderingEngine.
- root cause: Behavior and shared declarations had accumulated in one file.
- how to avoid: Place declarations consumed across engine code in the root engine types module.
- evidence: src/lib/engine/types.ts:11
- seen on: 2026-10-07
- recorded by: `codex/gpt-6.1-sol` (sweep, 2026-10-07)

### L-199 - After moving library modules, search Storybook configuration and stories for imports that still target old locations; app and library compiler checks may not include them.
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Validating source files moved from engine to shared.
- root cause: Storybook preview and stories had direct stale paths.
- how to avoid: Search .storybook and all src/stories imports after moves and run Storybook build.
- evidence: npm run storybook:build — Module not found: ../src/lib/engine/providers
- seen on: 2026-10-07
- recorded by: `codex/gpt-6.1-sol` (sweep, 2026-10-07)

### L-200 - Exclude files deleted earlier in a task from explicit Prettier input lists.
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Formatting touched files after deleting the temporary probe.
- root cause: Explicit file arguments fail when a path is already deleted.
- how to avoid: Derive formatting paths from current git status or omit deleted paths.
- evidence: npx prettier --write ... src/app/layouts/product-grid-probe.spec.ts — No files matching the pattern were found
- seen on: 2026-10-07
- recorded by: `codex/gpt-6.1-sol` (sweep, 2026-10-07)

### L-201 - Inspect and compare the actual code paths before explaining why existing behavior succeeds or differs.
- signal: `wrong_assumption` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Diagnosing a reported seed SequenceModel authorization error.
- root cause: I speculated about adapter sequence state without evidence and inferred that the Category sequence model already existed.
- how to avoid: Inspect the category and list-only sequence paths and their state before diagnosing the difference; label unverified possibilities as hypotheses.
- tags: `root-cause-verification`, `seeding`
- evidence: git diff -- src/app/ram/seed.ts; user correction in session 01a1177f-0775-71e2-9789-e113cf8c15b8
- seen on: 2026-10-07
- recorded by: `codex/gpt-6` (sweep, 2026-10-07)

### L-202 - Generate Faker model values from property semantics and validation constraints, not TypeScript types alone, so built records pass model validation.
- signal: `bug_root_cause` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Faker-generated model records failed runtime validation.
- root cause: Generation relied on declared TypeScript types without matching model property constraints.
- how to avoid: Inspect model property semantics and validation metadata when generating values.
- tags: `faker`, `validation`
- evidence: src/lib/utils/DecafFakerRepository.ts; observed runtime ValidationError for constrained numeric, email, URL, and password-policy fields
- seen on: 2026-10-07
- recorded by: `codex/gpt-6.1-sol` (sweep, 2026-10-07)

### L-203 - Generate numeric seed primary keys incrementally within the model's declared range, not as unrestricted random integers.
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Faker generated numeric primary keys for seed records.
- root cause: Unrestricted random integers did not respect the model's key range and required deterministic uniqueness.
- how to avoid: Use incremental key values bounded by the declared model range.
- tags: `faker`, `seeding`, `primary-key`
- evidence: user correction during session; src/lib/utils/DecafFakerRepository.ts:39-52
- seen on: 2026-10-07
- recorded by: `codex/gpt-6.1-sol` (sweep, 2026-10-07)

### L-204 - Keep static Faker utilities stateless and limited to data generation; accept the model at the call site instead of adding repository lifecycle.
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Designing static Faker helpers used by seedRam.
- root cause: A repository lifecycle abstraction was proposed despite only data-generation methods being needed.
- how to avoid: Pass the model into static data-generation methods at the call site.
- tags: `faker`, `design`, `seeding`
- evidence: user correction during session: only Faker data-generation methods are needed, with seedRam passing the model
- seen on: 2026-10-07
- recorded by: `codex/gpt-6.1-sol` (sweep, 2026-10-07)

### L-205 - Make idempotent seed insertion compare primary-key values; count-based slicing assumes existing IDs are contiguous.
- signal: `wrong_assumption` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Seed insertion must be idempotent when records already exist.
- root cause: Slicing by the number of existing records treats the existing key set as a contiguous prefix.
- how to avoid: Compare generated and persisted primary-key values to skip existing records.
- tags: `seeding`, `idempotency`, `primary-key`
- evidence: src/app/ram/seed.ts:252-256
- seen on: 2026-10-07
- recorded by: `codex/gpt-6.1-sol` (sweep, 2026-10-07)

### L-206 - Route-level handlers reach the root definition only by merging into props.handlers in renderRequest after toFieldDefinition, never through globals or a decorator call from the page
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Giving a route the same power as @uihandlers
- root cause: ui-decorators applies @uihandlers last inside toFieldDefinition, so globals.handlers is always overwritten
- how to avoid: Forward handlers page -> renderer -> render request and merge after toFieldDefinition (route wins per key, decorator-only keys stay); do not mutate global metadata
- tags: `decaf-ts`, `handlers`, `routing`, `rendering-engine`
- evidence: src/lib/engine/NgxRenderingEngine.ts renderRequest; commit 7645a78; TICKET-01-10-2026-02 (src/lib/engine)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-207 - Route view config is views { list, crud } plus list/crud shorthands merged into one views object; tag is an optional override and never ngx-decaf-list
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Replacing renderers/listProps/formProps/component route keys
- root cause: listProps/formProps were dead keys no input consumed and renderers had no producer
- how to avoid: Declare list/crud with { tag?, model?, props? }; the decoration resolves the tag; ngx-decaf-list is the default container so never pass it; renderers, ignoreOperation, data.component, DEFAULT_LIST_COMPONENT no longer exist
- tags: `routing`, `views`, `page`
- evidence: src/lib/engine/routes.ts; src/lib/directives/page/page.directive.ts; commits 5ecc882, ee0f4f3 (src/lib/engine)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-208 - The page passes crud.model to the renderer as [model]; the renderer loads and persists through the repository directive, and the page never uses modelName for it
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/lib/directives` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Wiring crud.model through the page
- root cause: The repository directive resolves model() ?? modelName() once and memoizes it in context, so a stale context survives a model change
- how to avoid: Pass [model] per operation, reset the context when the model identity changes, and do not call DcfPageDirective.resolveState (nothing in src/lib does)
- tags: `renderer`, `repository`, `crud`, `page`
- evidence: src/lib/directives/repository/repository.directive.ts; owner correction 2026-10-08 (src/lib/directives)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-209 - ui-decorators reapplies the declared @uichild props last for a child, so a declared child operation survives and the engine must not overwrite it with the session operation
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/lib/engine` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Concluding from the globals line alone that globals override child props
- root cause: Read one line (~619) instead of the whole child flow (~445-463)
- how to avoid: Trace the whole toFieldDefinition flow before stating precedence; an undeclared child operation inherits the root, a declared one wins
- tags: `decaf-ts`, `uichild`, `operation`, `verification`
- evidence: node_modules/@decaf-ts/ui-decorators/lib/esm/ui/Rendering.js toFieldDefinition child branch; commit 8a8180a; BUG-07-10-2026-03 (src/lib/engine)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-210 - Lists do not receive model @uihandlers: upstream and ew-frontend render the list directly, so the engine guards the list container branch
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/engine` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Removing the list tag pin made a render hook fire on a list
- root cause: A model-route list takes the model source branch where toFieldDefinition carries model @uihandlers into the node
- how to avoid: Keep the guard at the LIST_CONTAINER_TAG branch (route handlers still reach the list); changing it is TICKET-08-10-2026-01, an owner decision
- tags: `rendering-engine`, `list`, `handlers`, `upstream-parity`
- evidence: src/lib/engine/NgxRenderingEngine.ts LIST_CONTAINER_TAG branch; TICKET-08-10-2026-01 (src/lib/engine)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-211 - A model with @uimodel and no @uilistmodel is a no-operation model: no list, no CRUD children, CREATE by default; @hideOn requires a @uielement on the same property
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/app/models` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Building the no-operation demo route
- root cause: @uimodel only declares the render component; RenderingError '@uielement no found' fires when @hideOn sits on an undecorated property
- how to avoid: Declare operation in the model's own @uimodel props to override the CREATE default; put @uielement on every @hideOn property
- tags: `decaf-ts`, `uimodel`, `operation`, `hideOn`
- evidence: src/app/models/NoOperationDemoModel.ts; NgxRenderingEngine.resolveOperation (src/app/models)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-212 - An array-valued @uichild breaks toFieldDefinition (it expects a model instance): derive the child schema from a shallow copy without the array and forward the collection as _data
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib/engine` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: FieldSetModel.category loaded as CategoryModel[] with @oneToMany cascade
- root cause: ui-decorators reads the child as a single model instance
- how to avoid: Use definitionModel for collection children; getFormData emits a multiple FormArray as a real array and its disabled-FormArray handling must not be touched (owner rule)
- tags: `rendering-engine`, `uichild`, `forms`, `oneToMany`
- evidence: src/lib/engine/NgxRenderingEngine.ts definitionModel; commits 6d85a3f, 3295226 (src/lib/engine)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-213 - Read the code and put verified facts with file:line in delegate prompts; never put an unverified risk or stop condition in them
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Delegating engine and routing work
- root cause: Unverified claims such as 'deep refactor' were written into prompts and the owner corrected them repeatedly
- how to avoid: Verify each claim by reading the source first, label anything unverified as a hypothesis, and restate a user's aloud design correction before dispatching
- tags: `workflow`, `delegation`, `verification`
- evidence: owner corrections in session 2026-10-08 (workflow)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-214 - codex exec resume has no -C flag: cd to the repository first, and stop a delegate by PID, never pkill -f
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Resuming and stopping delegated runs
- root cause: The command resolves the repository from the cwd; pkill -f matches the calling shell
- how to avoid: cd to the repo root before the resume; record the PID at launch and kill that PID
- tags: `delegation`, `codex`, `shell`
- evidence: codex exec resume (no -C flag); L-111, L-133, L-134 (workflow)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-215 - A delegate that cannot run ng serve can still run build:lib and storybook:build to a temp dir, and both are required gates
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: A delegate skipped storybook:build and shipped a broken page.stories.ts
- root cause: tsconfig.app.json excludes src/stories so the app build proves nothing about stories
- how to avoid: Put build:lib and storybook:build in every delegate prompt gate list and re-run them when reviewing
- tags: `delegation`, `storybook`, `gates`
- evidence: storybook:build; src/stories/page.stories.ts; tsconfig.app.json excludes src/stories (workflow)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-216 - Commit per bug or ticket citing its ID in the message and close the artifact with close_artifact.py
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Closing BUG and TICKET artifacts after fixes
- root cause: Batching fixes lost the link between commit and artifact
- how to avoid: One commit per artifact with the ID in the subject, then close_artifact.py with the resolution
- tags: `artifacts`, `git`, `commits`
- evidence: rules/artifacts.md; close_artifact.py (workflow)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-217 - In a headless Playwright run open a first page before the form so history.back() does not land on about:blank, and a value read after render is not the origin value because renderNode reassigns fieldDef.props
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Probing form flows and node state
- root cause: Each page gets a fresh localStorage; renderNode mutates fieldDef.props; window.ng.getComponent is dev-mode only
- how to avoid: Navigate to a first page before the form, read state via window.ng.getComponent, and treat post-render props as mutated
- tags: `playwright`, `verification`, `angular`
- evidence: headless Playwright probes against the dev server; NgxRenderingEngine renderNode (src/lib)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-218 - Use a structural all-route comparison (tags plus console errors) as the regression net for engine changes, never rendered text
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `tests` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Verifying engine and routing refactors
- root cause: Faker list text varies per load
- how to avoid: Compare rendered tags and console errors per route before and after the change
- tags: `regression`, `routes`, `verification`
- evidence: 18-route structural comparison in session 2026-10-08 (tests)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-219 - A class with a protected or private member is typed nominally, so a generic constraint on it already forces subclassing; do not add a runtime prototype check to enforce it
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/lib/shared` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Typing a provider that must receive a class extending the transaction handler
- root cause: Assumed the constructor type was only checked structurally and added a runtime instanceof validation that the owner removed because the protected member already makes the type nominal
- how to avoid: Probe the compiler with a same-shape class before adding a runtime guard; keep the protected member that gives the nominal typing and assert rejection with ts-expect-error in the spec
- tags: `typescript`, `nominal-typing`, `providers`
- evidence: src/lib/shared/providers.ts provideDecafModelTransactionHandler; NgxTransactionHandler constructor parameter property protected readonly host (src/lib/shared)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-220 - When code moves from a directive into an overridable handler, diff the removed code against the new code branch by branch, because a green suite did not catch changed fallbacks and dropped state writes
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/lib/handlers` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Moving reads and transaction hooks from the model and repository directives into NgxTransactionHandler
- root cause: The delegate changed a veto fallback (record instead of undefined) and stopped writing pk and pkType on the directive, and only its own summary mentioned it
- how to avoid: Read the removed code with git show, list every fallback, side effect and signal write, and require the delegate to restore or justify each one with a spec
- tags: `refactor`, `behavior-parity`, `review`
- evidence: review of the transaction handler move, commit b393e70 (read-hook veto fallback and pk/pkType writes restored in the same round) (src/lib/handlers)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-221 - Do not run Prettier --write on markdown skill files: it re-aligns tables and strips the indentation of list continuation lines; run --check only on TypeScript
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workdocs` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: A delegate formatted touched files after editing a skill document
- root cause: Prettier markdown formatting is not neutral for hand-aligned lists and tables
- how to avoid: Tell delegates not to format .md files and verify with git diff -U0 that only the intended hunk changed
- tags: `prettier`, `markdown`, `skills`
- evidence: reformatted SKILL.md of the consumer-migration skill after a delegate ran Prettier on it, fixed before commit 2f656dc (workdocs)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-222 - Prove a documentation-only change touched no code by transpiling both file versions with removeComments and comparing the output; a standalone token scanner is fooled by backticks inside comments
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `tests` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Verifying that a delegate changed only comments across 25 files
- root cause: The first check scanned tokens without parser context, so template-literal characters inside JSDoc produced false differences
- how to avoid: Use ts.transpileModule with removeComments true on git show HEAD:file and on the working file, normalize whitespace, and compare
- tags: `docs`, `verification`, `typescript`
- evidence: scratch comparison scripts of the documentation round, 2026-10-09 (25 TypeScript files compared) (tests)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-223 - Never run npm run docs in the working tree because the script deletes ./docs first; reproduce jsdoc errors by calling jsdoc with an output directory outside the repository
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `tooling` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Reproducing a JSDoc type parse failure
- root cause: The script is destructive by design and its error output did not name the failing tag
- how to avoid: Run npx jsdoc -c workdocs/jsdocs.json -t node_modules/better-docs -d <scratch-dir> from the repository root
- tags: `docs`, `jsdoc`, `safety`
- evidence: package.json docs script (rimraf ./docs, mkdir docs, jsdoc with better-docs) (tooling)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-224 - A handler mapped to submit owns persistence: the form directive only emits submitEvent and the model directive runs the handler and returns, so a handler that never calls this.submit persists nothing
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/directives` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Removing the crud-form handleEvent override to follow the upstream contract and revalidating the handler demos
- root cause: The local override and a second dispatch emitted listenEvent after the handler, which made records persist through a side path the upstream does not have
- how to avoid: Write submit handlers that call this.submit(event) after their own preparation; port consumer handlers that relied on the event bubbling
- tags: `decaf-ts`, `handlers`, `submit`, `upstream-parity`
- evidence: src/lib/directives/model/model.directive.ts handleEvent; commit 42bbb8f (src/lib/directives)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-225 - Check the parameter order of submitEventEmit when a form passes a component name: the upstream order swaps componentName and eventName and only worked because its crud-form passed none
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib/directives` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Submit events emitted by the local crud-form carried the component name as the event name, so no handler matched
- root cause: DcfFormDirective.submit passed (eventName, componentName) to a function declared as (componentName, eventName)
- how to avoid: Pass arguments in the declared order, and prove the emitted event name in a spec
- tags: `decaf-ts`, `form`, `submitEventEmit`, `upstream-parity`
- evidence: src/lib/directives/form/form.directive.ts submit and submitEventEmit; commit 42bbb8f (src/lib/directives)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-226 - Agree which files the owner edits before dispatching a delegate and keep the delegate off them, because concurrent edits to one file overwrite each other
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Several delegated rounds ran while the owner was changing the same directive
- root cause: Delegate patches replace file regions without knowing about unsaved owner edits
- how to avoid: Ask the owner to hold edits on a file until the round is reported, run one delegate per file set, and re-read the file from disk before reviewing
- tags: `delegation`, `concurrency`, `files`
- evidence: model.directive.ts edited by the owner while a delegate rewrote it, 2026-10-09 (the delegate removed an owner-added empty getter as a duplicate declaration) (workflow)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-227 - After the owner settles a design, restate it once and act on it; do not reopen it in later replies and keep the still-undecided points in a separate short list
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: A long design discussion where decided points were re-asked several times
- root cause: Answers kept re-explaining options that were already chosen and mixed them with the open questions
- how to avoid: After each decision write one line with what changes, then ask only about what is open
- tags: `process`, `design`, `owner-decisions`
- evidence: owner corrections during the transaction handler design discussion, 2026-10-09 (workflow)
- seen on: 2026-10-09
- recorded by: `claude/sonnet-5.5` (live, 2026-10-09)

### L-228 - Take a before and after route comparison from the same tree state, each run against a dev server started from its own commit, never a dirty checkout against a clean worktree
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `tests` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Structural route probe used as regression net after engine changes
- root cause: A baseline taken in a different tree state than the after run produced a false regression earlier
- how to avoid: Create a worktree at the baseline commit, serve it on its own port, run the probe against each server, compare with npm run probe:compare
- tags: `regression`, `routes`, `verification`
- evidence: bin/route-probe.mjs and bin/route-probe-compare.mjs; 61-route comparison of two commits, 2026-10-13 (tests)
- seen on: 2026-10-13
- recorded by: `claude/sonnet-5.5` (live, 2026-10-13)

### L-229 - Stopping the npm wrapper does not stop ng serve, so start the dev server with setsid and kill its process group, and check pgrep and uptime before trusting a test run
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Killing only the wrapper leaves the child ng serve process running
- how to avoid: setsid nohup the server, record the process group id, kill -TERM -<pgid>, then confirm with pgrep -af 'ng serve'
- tags: `dev-server`, `shell`, `tooling`
- evidence: three leaked ng serve processes pushed load near 100 and caused unrelated 5 second test timeouts (handoff 2026-10-10); TICKET-10-10-2026-01 (workflow)
- seen on: 2026-10-13
- recorded by: `claude/sonnet-5.5` (live, 2026-10-13)

### L-230 - Angular signal inputs never call ngOnChanges, so react to input changes with an effect or computed
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Use effect or computed reading the signal; keep input state separate from state the effect writes
- tags: `angular`, `signals`, `inputs`
- evidence: renderer and directive work on branch refs1_renderOnce, recorded in TICKET-10-10-2026-01 (src/lib)
- seen on: 2026-10-13
- recorded by: `claude/sonnet-5.5` (live, 2026-10-13)

### L-231 - Reject a delegate workaround that hides observed behavior to keep a demo or test green, and make the demo pin the real behavior instead
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: A demo built to show handler behavior
- root cause: The delegate flagged that the grandchild render hook fired twice, then deduplicated it in the handler so the expected count passed, which erased the evidence
- how to avoid: Read the delegate review flags, ask the delegate to remove the dedupe, assert the observed count with a KNOWN comment, and file a bug for the defect
- tags: `delegation`, `review`, `verification`
- evidence: GrandchildRenderHandler WeakSet dedupe removed in src/app/handlers/ChildHandlersDemoHandlers.ts, 2026-10-13 (workflow)
- seen on: 2026-10-13
- recorded by: `claude/sonnet-5.5` (live, 2026-10-13)

### L-232 - A new child definition reference reaching the fieldset layout re-materializes its nodes and reruns their render hooks, so keep the same child objects like upstream does
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib/components/fieldset` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Local activatePage assigns new objects after a 10 ms timer; upstream mutates the same child objects in place and returns the same references
- how to avoid: When the engine renders children from a definition list, avoid replacing the list or its items with copies unless the content changed
- tags: `fieldset`, `rendering-engine`, `render-hook`, `upstream-parity`
- evidence: src/lib/components/fieldset/fieldset.component.ts activatePage (~1040-1070) versus upstream for-angular fieldset getActivePage (~782-798); BUG-13-10-2026-01 (src/lib/components/fieldset)
- seen on: 2026-10-13
- recorded by: `claude/sonnet-5.5` (live, 2026-10-13)

### L-233 - Declared @uichild handlers replace the linked model handlers object wholesale, because ui-decorators merges props with a shallow Object.assign, not per key
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `engine` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Docs said declared handlers merge over linked ones; a skill audit found the shallow replace
- how to avoid: Describe it as replace; to keep a linked handler, redeclare it in the @uichild handlers
- tags: `decaf-ts`, `uichild`, `handlers`
- evidence: node_modules/@decaf-ts/ui-decorators/lib/esm/ui/Rendering.js toFieldDefinition child branch (~310-312); demo /handlers/children, 2026-10-13 (engine)
- seen on: 2026-10-13
- recorded by: `claude/sonnet-5.5` (live, 2026-10-13)

### L-234 - After a wording change in the skills, grep every skill and README for sibling phrasings of the old wording, because partial edits leave contradicting statements
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workdocs` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: grep -rn the old phrase and close variants across workdocs/ai/skills and src/lib READMEs before committing
- tags: `skills`, `docs`, `audit`
- evidence: skills audit 2026-10-13 found merge-over wording left in the component skill and the decorators contract reference after an earlier replace edit (workdocs)
- seen on: 2026-10-13
- recorded by: `claude/sonnet-5.5` (live, 2026-10-13)

### L-235 - Before reusing an upstream option name in a local contract, read how each upstream consumer calls it, because one name can carry different meanings per component
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Designing a list value parser that I described as formatting while the upstream list calls the same option as a slot resolver (list, key) returning a slot name
- root cause: Reasoned from the table meaning of valueParserFn and from the decorator metadata without reading the upstream list getMapper that the owner had asked me to read
- how to avoid: Read every upstream consumer of the option (list and table separately), state each meaning, and then decide the local contract on its merits; record the choice as a Decision
- tags: `upstream-parity`, `decorators`, `list`
- evidence: for-angular list.component.ts getMapper versus table.component.ts itemMapper (valueParserFn); owner correction in session 2026-10-14 (src/lib)
- seen on: 2026-10-14
- recorded by: `claude/sonnet-5.5` (live, 2026-10-14)

### L-236 - The Angular unit-test builder cannot spy on ESM module exports, so prove a cache hit with an observable such as a decoration applied between two calls
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Proving that a static engine method reads the decorations only once
- root cause: ESM namespace exports are read-only in the bundled test build and the builder has no module mocking
- how to avoid: Add a late imperative decoration to the model class between the two calls and assert the second result does not contain it, plus a second fixture class read after the decoration as a non-vacuity control
- tags: `vitest`, `esm`, `spies`, `testing`
- evidence: delegated run stopped with Cannot redefine property when spying on the decoration reader; check LRM-C5 in spec list-row-mapper (src/lib)
- seen on: 2026-10-14
- recorded by: `claude/sonnet-5.5` (live, 2026-10-14)

### L-237 - A value derived from decoration inside an effect is not available on the first fetch, so resolve it synchronously where the first fetch uses it and prove it through the real fetch path
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib/directives` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Running list value parsers from a mapper that comes only from the model decoration
- root cause: deriveListMetadata runs from an effect after initialization, while the first refresh maps results earlier, so the derived mapper signal was still empty
- how to avoid: Write the check against the directive real fetch path with no explicit input, expect it to fail on a naive implementation, and fall back to the engine static inside the mapping step when the signal is empty
- tags: `angular`, `signals`, `effects`, `list`
- evidence: src/lib/directives/list/list.directive.ts mapResults and deriveListMetadata; check LRM-C22 failed on the first implementation (src/lib/directives)
- seen on: 2026-10-14
- recorded by: `claude/sonnet-5.5` (live, 2026-10-14)

### L-238 - When a mapper entry changes from a string to an object, grep every reader of that entry and route them through one helper that still accepts every previous input, including falsy ones
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Extending the list and table mapper entries with an object form
- root cause: The first helper dereferenced the entry, which threw for null and undefined entries that itemMapper originally tolerated, and a differently named sequence entry turned into an object that the list item could not read
- how to avoid: List the readers (itemMapper, fieldset getItems, model.page getItemField, list item, table), capture the previous output for null, undefined, empty and string entries before changing the code, and keep the old shape whenever the new behavior is not requested
- tags: `mapper`, `refactor`, `regression`, `helpers`
- evidence: src/lib/shared/helpers.ts mapperProperty and itemMapper; Verifier findings in spec list-row-mapper (src/lib)
- seen on: 2026-10-14
- recorded by: `claude/sonnet-5.5` (live, 2026-10-14)

### L-239 - Run the spec-lean validators from a checkout that has the .specs path at the repository root and avoid pipe characters and negated phrasing inside report table cells
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workdocs` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Validating a Verifier report that was written inside a temporary git worktree
- root cause: The .specs symlink at the repository root is untracked so a worktree lacks it, and the gate reads pipe characters as cell separators and the phrase imports now as a contradiction with PASS
- how to avoid: Add the .specs symlink to the verification worktree or copy the report to the main checkout before running the gate, and word negative evidence factually
- tags: `spec-lean`, `validators`, `worktree`
- evidence: validate_verification.py output feature not found and the PASS but check reports error on the C19 evidence line (workdocs)
- seen on: 2026-10-14
- recorded by: `claude/sonnet-5.5` (live, 2026-10-14)

### L-240 - When a delegate stops because a check proof cannot be built as written, keep the claim, change only the proof technique, update checks.md in every copy, and resume the same delegate session
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: A frozen check asked for a spy that the test builder does not allow
- root cause: The check text carried a technique detail as a parenthetical instead of only the observable claim
- how to avoid: Write checks as observable claims without implementation techniques, and treat a delegate stop as a signal to reformulate the proof, not to relax the check
- tags: `delegation`, `spec-lean`, `checks`
- evidence: Luna stopped on check LRM-C5 in spec list-row-mapper; resumed session completed the feature (workflow)
- seen on: 2026-10-14
- recorded by: `claude/sonnet-5.5` (live, 2026-10-14)

### L-244 - Appending an engine-created overlay host to document.body when no ion-app exists leaks hosts across spec files, so run the full suite, not only the touched spec, after changing host attachment
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib/engine` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Moving loading and toast creation from their static create (ion-app, then ngx-decaf-app, then body) to createHostComponent, which attaches only to ion-app
- root cause: A host kept in the body and attached to ApplicationRef is change-detected by later spec files whose translate mock lacks the real API; single-file runs never see it
- how to avoid: Keep createHostComponent attaching to ion-app only (upstream parity); an app without ion-app shows no overlay; if a fallback is ever needed, destroy hosts in every spec afterEach and run the full suite
- tags: `angular`, `overlays`, `specs`, `test-isolation`
- evidence: NgxRenderingEngine.createHostComponent host attach; full ng test run failed with unhandled TranslatePipe subscribe errors while NgxRenderingEngine.spec passed alone (src/lib/engine)
- seen on: 2026-10-20
- recorded by: `claude/sonnet-5.5` (live, 2026-10-20)

### L-245 - An UPDATE submit performs up to three repository reads: the handler upsert check, the core repository update wrapper and any consumer diff hook, and only the first belongs to this library
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/handlers` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Investigating the update page reading the record three times
- root cause: The handler upsert check re-read a record the renderer had just loaded; the other two reads live in @decaf-ts/core and in consumer handlers
- how to avoid: Count reads with a spy on the repository instance in a renderer contract spec (renderer-update-read-contract.spec.ts); reuse the loaded ctx.current record in the upsert check and do not try to remove core or consumer reads here
- tags: `decaf-ts`, `transaction`, `read`, `update`
- evidence: src/lib/handlers/NgxTransactionHandler.ts update(); core Repository.js update wrapper read; consumer EwBaseHandler diff hook read (src/lib/handlers)
- seen on: 2026-10-20
- recorded by: `claude/sonnet-5.5` (live, 2026-10-20)

### L-246 - A direct owner edit to a component theme or template leaves its contract spec stale, so run that component's spec and update the assertions and divergence comments in the same change
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Two fieldset specs failed for days and were dismissed as a known baseline
- root cause: The owner changed pt-4 to pt-2 and the gap to collapse without touching the spec, and the failures were then treated as pre-existing instead of fixed
- how to avoid: When a baseline failure names a theme slot or layout prop, diff the theme and template history first; if the code change is the owner's deliberate edit, update the spec and comment instead of carrying the failure
- tags: `specs`, `theme`, `baseline`, `fieldset`
- evidence: commit 69d1d43 changed fieldset theme formArea pt-4 to pt-2 and the edit layout gap to collapse; fieldset.component.spec.ts failed C17 and the theme contract (workflow)
- seen on: 2026-10-20
- recorded by: `claude/sonnet-5.5` (live, 2026-10-20)

### L-247 - A bug artifact's suggested fix is input, not an order: before changing a layer the owner did not name, confirm that layer is in scope and quote the owner's rule verbatim instead of paraphrasing it
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: The owner asked to fix the toast and spinner; I also rewrote the rendering engine injector because an old bug file listed it, and turned 'the engine guarantees an injector' into 'single injector, never captured'
- root cause: Followed the artifact text and my own paraphrase of the owner instead of the owner's request; asked a question whose options already embedded my wrong reading
- how to avoid: Limit work to what the owner named; when an artifact points at another layer, ask first; when stating an owner rule, copy their words and do not generalize guarantee into single or permanent
- tags: `process`, `scope`, `owner-direction`
- evidence: owner correction 2026-10-20 after commit ae3f195 (engine rewrite) was reverted in 38c93f7 (workflow)
- seen on: 2026-10-20
- recorded by: `claude/sonnet-5.5` (live, 2026-10-20)

### L-248 - When incoming upstream code references an asset or helper under a different name than one this repo already ships, repoint the incoming reference to ours instead of adding a generator or copy for the upstream name
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Bringing upstream entry points in; diagrams loaded assets/tabler-sprite.svg while this repo ships the same Tabler sprite as assets/icons-sprites.svg
- root cause: Treated build-output parity as needing the upstream file name instead of checking that an equivalent asset already exists
- how to avoid: Before adding a script, asset or helper to satisfy an incoming reference, grep for an existing equivalent (same source, other name) and change the reference
- tags: `upstream-merge`, `reuse`, `assets`
- evidence: src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.ts sprite path (upstream merge 2026-11-11) (workflow)
- seen on: 2026-11-11
- recorded by: `claude/opus-5.5` (live, 2026-11-11)

### L-249 - In cleanup commands never glob under an unset-variable path like rm $S/*; use "${S:?}"/... or a literal absolute path, or the permission classifier denies it
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Deleting delegated-run scratch files after a runner phase
- root cause: The classifier blocks rm on an expansion that could resolve to the filesystem root when the variable is unset
- how to avoid: Write rm -f "${S:?}"/name.log or the full scratchpad path; never rely on a bare $S/* glob
- tags: `tooling`, `shell`, `permissions`, `runner`
- evidence: Bash denied for rm -f $S/*.log on 2026-11-14 while cleaning runner scratch; rerun with "${S:?}"/ succeeded
- seen on: 2026-11-14
- recorded by: `claude/sonnet-5.5` (live, 2026-11-14)

### L-250 - Never run 'npx ng build lib' directly: the prebuild:lib hook (bin/lib-package-root.js copy) must create src/package.json first or ng-packagr fails with 'Cannot discover package sources'; always build through the npm scripts.
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `build` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: npm run build broke with 'Cannot destructure property pos of file.referencedFiles[index]' and later 'Cannot discover package sources'
- technology: angular,ng-packagr
- root cause: lib-package-root.js copies root package files into src/ before the lib build and removes them after; bypassing the npm script skips the copy
- how to avoid: Build only via npm run build / build:lib; treat missing src/package.json as a signal the prebuild hook was skipped, not a file to recreate by hand
- tags: `build`, `ng-packagr`
- evidence: npm run build; bin/lib-package-root.js (build)
- seen on: 2026-11-23
- recorded by: `zcode/glm-5.3-flash` (live, 2026-11-23)

### L-251 - Under the TS 6 emit, class-field initializers exposing module imports to templates (protected readonly X = X) read undefined at render time - expose them through prototype getters instead.
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: 150+ suite failures ('reading select/help/body/MODAL') after upgrading to TS 6.0.3; select component failed even in isolation
- technology: typescript,angular
- root cause: TS 6 emit changes class-field initialization for import-bound members; the field initializer loses the import binding in the rendered template context
- how to avoid: Expose template-facing constants through getters (get X(): typeof X { return X; }), never through import-bound field initializers
- tags: `ts6`, `templates`, `emit`
- evidence: src/lib/components/form-elements/select/select.component.ts:91; ng test app (src/lib)
- seen on: 2026-11-23
- recorded by: `zcode/glm-5.3-flash` (live, 2026-11-23)

### L-252 - Secondary entry points whose sources import across the package root (../../../lib/...) crash the TS 6 partial emit with 'Cannot destructure property pos of file.referencedFiles[index]' - route those imports through the primary barrel instead.
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `build` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: lib build crashed deterministically on the math entry; bisect isolated the cross-root import of input-field theme as the trigger (0/13 entries built before, 13/13 after)
- technology: typescript,angular,ng-packagr
- root cause: cross-package-root source imports in a secondary entry break the partial-compilation program graph
- how to avoid: Inside src/<secondary>/**, import library surface only via @decaf-ts/for-angular (primary barrel); never relatively into src/lib
- tags: `ts6`, `secondary-entry`, `emit`
- evidence: ng build lib partial emit; angular-cli#31649 (build)
- seen on: 2026-11-23
- recorded by: `zcode/glm-5.3-flash` (live, 2026-11-23)

### L-253 - Upgrade the @decaf-ts family as a SET (core, db-decorators, decorator-validation, ui-decorators, as-graph, decoration, for-http, logging, styles, transactional-decorators together) - mixed generations crash module evaluation (as-graph 0.8.0 calls Metadata.validationFor missing in decorator-validation 1.25) and change runtime behavior (Metadata.pk throws for models without id metadata; core 0.37 no longer auto-registers a default db adapter).
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `dependencies` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: suite went from 221 to ~200 failures after upgrading only 4 of the 11 family packages
- technology: typescript,decaf-ts
- root cause: the family packages are interdependent; decorator/metadata/adapter APIs move together per release train
- how to avoid: Before bumping any @decaf-ts package, bump the whole family to the versions the upstream for-angular repo pins and align the consuming code (getters, fixtures with @pk, explicit RamAdapter boot per upstream stories/setup.ts)
- tags: `decaf-ts`, `upgrade`
- evidence: @decaf-ts core 0.37 / db-decorators 0.21 / decorator-validation 1.25 upgrade (dependencies)
- seen on: 2026-11-23
- recorded by: `zcode/glm-5.3-flash` (live, 2026-11-23)

### L-254 - The upstream lib build runs ng with --configuration development (full compilation mode): the repo's bare 'ng build lib' partial emit crashes under TS 6 - parity means matching the build CONFIGURATION, not just the versions.
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `build` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: verified by executing the upstream build (exit 0, 16 entries) after every local config attempt still crashed
- technology: angular,ng-packagr
- root cause: partial compilation emit + TS 6 hit the referencedFiles destructure bug; development config compiles in full mode
- how to avoid: When builds break after toolchain parity work, execute the upstream build command first and compare configuration-by-configuration, not just files
- tags: `parity`, `build-config`
- evidence: upstream for-angular package.json scripts + angular.json (build)
- seen on: 2026-11-23
- recorded by: `zcode/glm-5.3-flash` (live, 2026-11-23)

### L-255 - A model-route handler subscribes to an Angular 21 model signal through the signal itself (component.<name>.subscribe(...)); the component instance has no <name>Change property, so capturing or wiring by that name never matches
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/app/handlers` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Reorganizing the code editor model route: editor, counts and status badges stayed empty
- technology: angular
- root cause: The handler captured the editor by target.codeChange and subscribed to it; in Angular 21 model() exposes its emitter on the signal, not as an instance property, so neither bindEvents nor the handler found it and sync() returned early
- how to avoid: Identify a model-backed component by its writable signals and subscribe with signal.subscribe(listener); template (nameChange) bindings keep working because the compiler resolves them
- tags: `angular`, `signals`, `handlers`, `model-routes`
- evidence: src/app/handlers/CodeEditorHandler.ts:160-166; @angular/core 21.2.26 createModelSignal (getter.subscribe = emitterRef.subscribe.bind(emitterRef)) (src/app/handlers)
- seen on: 2026-11-23
- recorded by: `zcode/GLM-5.4` (live, 2026-11-23)

### L-256 - A @uichild property name must not repeat a property name of its child model: ui-decorators resolves the child @uilayoutprop by matching childOf === <name>, so the row and column go to the first field of that section
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/app/models` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Status badge of the code editor model route landed in the first row without its row and column
- technology: typescript/ui-decorators
- root cause: The root @uichild was named status and the child model also had a status field; every field of that section carries childOf status, and the layout-prop lookup tests childOf === key before the element name and returns the section title
- how to avoid: Name root @uichild properties after the block (controls, output, preview) and check that no field of the linked model uses the same name
- tags: `ui-decorators`, `uichild`, `uilayoutprop`, `model-routes`
- evidence: node_modules/@decaf-ts/ui-decorators/lib/esm/ui/Rendering.js:391-392; src/app/models/CodeEditorPageModel.ts (root child renamed from status to output) (src/app/models)
- seen on: 2026-11-23
- recorded by: `zcode/GLM-5.4` (live, 2026-11-23)

### L-257 - A new app-side Tailwind utility cannot override a base utility shipped in src/assets/core.css: the app loads core.css after the live Tailwind compile, so the core rule wins regardless of variant order
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/app` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Giving the status panel of the code editor model a fixed width with lg:w-[396px] next to w-full
- technology: tailwind/css
- root cause: main.scss imports the prebuilt core.css, concatenated after src/tailwind.css in the global styles bundle; same-specificity rules resolve by document order, so the older copy of w-full beat the new responsive class
- how to avoid: Reuse a class already present in core.css (for example md:w-[330px]) or run npm run build:lib-css so the new utility is in both copies; a class that exists only in the live compile works because nothing competes with it
- tags: `tailwind`, `css`, `core-css`, `dev-server`
- evidence: Dev-server CSSOM in the in-app browser: a .lg:w-[396px] rule (width >= 64rem) followed by a second .w-full from core.css; src/assets/main.scss:13 (src/app)
- seen on: 2026-11-23
- recorded by: `zcode/GLM-5.4` (live, 2026-11-23)

### L-258 - A spec that passes alone can fail in the full suite with NG0205 when code reads NgxRenderingEngine.environment: an earlier spec may leave it pointing at a destroyed injector, so guard with injector.destroyed
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/app` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: A model-route handler resolving TranslateService from the engine root injector
- technology: angular/testing
- root cause: NgxRenderingEngine.environment is a static that other specs set and do not restore; EnvironmentInjector.get throws on a destroyed injector, and an isolated run never sets it
- how to avoid: Treat the engine environment as possibly stale (return early when it is missing or destroyed) and cover the destroyed case with a spec that resets the testing module after assigning it
- tags: `testing`, `angular`, `injector`, `handlers`
- evidence: npx ng test app --no-watch: Error: NG0205: Injector has already been destroyed in src/app/handlers/CodeEditorHandler.spec.ts (6 tests failed in the full bundle, all passed alone) (src/app)
- seen on: 2026-11-23
- recorded by: `zcode/GLM-5.4` (live, 2026-11-23)

### L-259 - When a model route does not look like its hand-written page, fix the model organization (sections, rows, className through kit inputs, prop names) before reading the hosted component or the engine
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: The model route differed from the hand-written code editor page and the investigation had moved to the code editor component and the rendering engine sources
- root cause: Jumped from the visual gap to the hosted component and engine code before checking how the model itself placed and fed the elements
- how to avoid: Diff the page template against the model first (panel and row order, primitive choice, prop names, initial values); open component or engine code only for a behavior the model cannot express
- tags: `process`, `model-routes`, `verification`
- evidence: User message of 2026-11-23 during the code editor model route task (workflow)
- seen on: 2026-11-23
- recorded by: `zcode/GLM-5.4` (live, 2026-11-23)

### L-260 - A solution-style tsconfig needs `references` in the root file and `include` in each referenced project file
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `tsconfig` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Restoring the lib typecheck gate after the build configuration was touched
- root cause: The root file had lost its references and the lib project file had no include list, so tsc found no input files
- how to avoid: When a typecheck gate reports no input files, check both halves before touching sources
- tags: `tsconfig`, `typecheck`, `build`
- evidence: tsconfig.json, tsconfig.lib.json; BUG-23-11-2026-05 (tsconfig)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-261 - A JSDoc parser rejects `{typeof X}` return types, so document getters with an explicit `@return {Type}`
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Running the docs gate after lib type changes
- root cause: The docs parser cannot resolve a typeof expression inside a return tag
- how to avoid: Write the concrete type in @return and keep typeof out of JSDoc tags
- tags: `jsdoc`, `docs`
- evidence: npm run docs; BUG-23-11-2026-04 (src/lib)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-262 - An inline Ionic overlay is moved to document.body, so it outlives its component unless the component tears it down
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib/components` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Hunting focus assertions that failed only in the full suite
- root cause: Angular teardown removed only the component view; the presented overlay stayed in the body with an active focus trap
- how to avoid: Every component that presents an inline overlay dismisses it and removes it on destroy, with a spec that destroys the component while the overlay is open
- tags: `ionic`, `overlay`, `lifecycle`, `testing`
- evidence: src/lib/components/list/list-item/list-item.component.ts, src/lib/components/modal/modal.component.ts; BUG-23-11-2026-07, BUG-24-11-2026-01 (src/lib/components)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-263 - Remove a dismissed inline Ionic overlay on the next animation frame, never in the same tick
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/lib/components` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Fixing overlays left behind when their component is destroyed
- root cause: Ionic completes a presentation on a deferred animation frame, so an immediate removal left it without its framework delegate and it rejected
- how to avoid: Dismiss, replace the deferred present with a no-op, then remove the element inside requestAnimationFrame
- tags: `ionic`, `overlay`, `lifecycle`
- evidence: src/lib/components/modal/modal.component.ts, src/lib/components/list/list-item/list-item.component.ts; BUG-24-11-2026-01, BUG-24-11-2026-03 (src/lib/components)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-264 - A delegated run that stops on a usage limit can leave diagnostic probes and temporary specs in the tree
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Relaunching delegates after the account quota was reset
- root cause: The agents were interrupted mid-investigation with probe blocks and instrumentation still in place
- how to avoid: After any delegate is interrupted, search the tree for probe blocks, console logging and temporary specs before trusting the gates
- tags: `delegation`, `workflow`
- evidence: Usage limit error 1308 during a parallel bug-fix batch on 2026-11-23 (workflow)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-265 - A "could not reproduce" from a subset of specs is not evidence for an order-dependent failure
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/charts` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Verifying a delegate report that closed a bug as not reproducible after a two-file run
- root cause: The failure depends on the chunk graph of the whole entry set and on timing, which a two-file run never produces
- how to avoid: Reproduce suite-order failures with the whole suite, several times, before closing the artifact
- tags: `testing`, `delegation`, `vitest`
- evidence: npx ng test app --no-watch: 1 failure in 1 run with a direct-import spec and 2 in 7 runs without it; BUG-24-11-2026-04 (src/charts)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-266 - Translation files in this app interpolate `{param}` through a custom parser, not the ngx-translate `{{param}}` syntax
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/assets/i18n` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Reviewing a ported page whose strings used single-brace placeholders
- root cause: The app provides its own TranslateParser built on a string-format function
- how to avoid: Treat single-brace placeholders in the translation files as correct; only a spec that configures a plain TranslateModule uses double braces
- tags: `i18n`, `translate`
- evidence: src/lib/i18n/Loader.ts (I18nParser), src/assets/i18n/en.json (src/assets/i18n)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-267 - Computed colors come back as oklch() or oklab(), so contrast must be measured on canvas-composited pixels
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Verifying text contrast of ported pages in both themes
- root cause: Parsing the numbers of a computed color string as if they were sRGB produced wrong ratios
- how to avoid: Paint the background chain and the text color on a one-pixel canvas, read the pixels back, then compute the ratio
- tags: `contrast`, `accessibility`, `theming`
- evidence: In-app browser measurement of a ported page in dark mode (src)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-268 - A delegate skips a required gate when the gate script writes outside the paths it was allowed to edit
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Writing delegation prompts with a common forbidden list and per-run gates
- root cause: The forbidden list banned writes under dist/ and edits outside the scope, while the gates were npm run build:lib and npm run docs
- how to avoid: List the generated outputs each required gate writes as allowed outputs of that gate
- tags: `delegation`, `prompting`
- evidence: Codex runs artifact-contrast and artifact-apex-import on 2026-11-24 (workflow)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-269 - A delegated CLI launched with an empty prompt runs with full access and no instructions
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Assembling a delegation prompt from a template and launching it in one shell command
- root cause: The assembly step failed its assertion, but the launch was not chained to that exit status
- how to avoid: Chain the launch to the assembly with set -e and test -s on the prompt file right before the exec call
- tags: `delegation`, `shell`
- evidence: codex exec launched with an empty prompt file on 2026-11-24 (workflow)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-270 - A page spec that instantiates the class directly never compiles its template
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/app` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Verifying a ported page whose spec passed while no test had compiled its template
- root cause: The spec constructs the page with new inside an injection context, so the Angular compiler never sees the template
- how to avoid: Render the component through TestBed at least once, or rely on an app build, before trusting a page spec for template errors
- tags: `testing`, `angular`
- evidence: src/app/pages/storyboard/storyboard.page.spec.ts (createPage) (src/app)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-271 - Delegate prompts must name the files that AGENTS.md imports with @, because delegates do not expand those imports
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Delegating work to Codex and to subagents
- root cause: The @-import syntax is expanded by the main harness only
- how to avoid: List the imported instruction and lessons files explicitly in every delegation prompt
- tags: `delegation`, `prompting`
- evidence: AGENTS.md imports of workdocs/ai/project/instructions.md and workdocs/ai/LESSONS.md (workflow)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-272 - A spec must wait for the mock call or emitted event it asserts on, not for `whenStable` plus an exact count
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/charts` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Chart specs that passed alone and failed in 2 of 10 full-suite runs
- root cause: The component awaits its data before rendering, so the assertion ran before the call it checked; a second test counted render events that can also fire during setup
- how to avoid: Use vi.waitFor on the call or event, then assert on its value; keep exact counts out of timing-sensitive assertions
- tags: `testing`, `vitest`, `async`
- evidence: src/charts/components/echarts/chart-wrappers.spec.ts, src/charts/components/echarts/curve-editor/curve-editor.component.spec.ts; BUG-24-11-2026-04 (src/charts)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-273 - After committing an intermediate version of a file, add the restored file to the commit that carries its final change
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Committing a session per bug with derived intermediate file states
- root cause: The commit script restored the file content, but the add list of the later commit named other files only
- how to avoid: After the last commit, compare the working tree with the planned end state and treat every leftover change as a missed file
- tags: `git`, `commit`, `workflow`
- evidence: commit 70735ce1: the scrum page title line was left out of commit 489d947b (workflow)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-274 - A pkill -f pattern that occurs in the running command line kills the shell that runs it
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Stopping leftover Storybook processes from a shell command
- root cause: The pattern matched the command line of the shell executing it
- how to avoid: Stop processes by PID, or use a pattern that cannot appear in the running command (L-111 is the pgrep case)
- tags: `shell`, `process`
- evidence: the session shell was killed by its own pkill -f on 2026-11-24 (workflow)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-275 - Take the old string of an edit from the file text, never from memory
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Adding a JSDoc comment to two getters
- root cause: The old string was retyped instead of copied from the last read
- how to avoid: Copy the exact lines of the last read into the edit and compare both before sending
- tags: `editing`
- evidence: two Edit calls on chart.component.ts failed on 2026-11-24: the file said "announced by", the edit said "announced in" (workflow)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-276 - Read a delegated run session id from its log before deleting the log
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Cleaning the scratch of a delegated run
- root cause: The scratch was removed before the session id in the log header was noted
- how to avoid: Extract the session id line into the run notes first, then clean
- tags: `delegation`, `scratch`
- evidence: BUG-12-11-2026-01 was closed with the orchestrator session id because the codex log had been removed first (workflow)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-277 - angular.json is JSONC: JSON.parse and require() fail on its comments
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `angular.json` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Reading the test target options from angular.json with node
- root cause: The file carries comments, which a plain JSON parser rejects
- how to avoid: Read it with a comment-aware parser or with grep, never with JSON.parse
- tags: `angular`, `json`
- evidence: SyntaxError "Expected double-quoted property name" at angular.json line 179 on 2026-11-24 (angular.json)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-278 - A delegate adds utility classes to a template unless the prompt says the component keeps its classes in theme.ts
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/components` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Reviewing a delegated focus fix on a kit component
- root cause: The component skill names theme.ts as the home of class maps but does not forbid static classes in the template
- how to avoid: In a delegation prompt that edits a kit component, state that every class string goes into a theme.ts slot
- tags: `delegation`, `theme`, `components`
- evidence: src/lib/components/form-elements/select/select.component.html in commit ebb3e182: focus utilities written into the template, moved to the ionicTrigger theme slot (src/lib/components)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-279 - Ionic keyboard focus lands on a button inside the shadow root, so the host can only style focus with :focus-within
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src/lib/components` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Adding a visible focus indicator to the Ionic branch of the select
- root cause: Pseudo-classes and :has() on the host do not cross the shadow boundary
- how to avoid: Style the host on focus-within and assert the host classes in the spec; never wait for :focus-visible on the host
- tags: `ionic`, `focus`, `a11y`
- evidence: src/lib/components/form-elements/select/README.md, BUG-12-11-2026-01 (src/lib/components)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-280 - When the owner asks about "this bug" and more than one artifact could match, name the candidate artifacts with their paths before answering
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Answering whether a page-title bug was resolved
- root cause: The answer described both related bugs instead of naming candidates and asking which one
- how to avoid: When a question names no artifact and the context holds more than one, list the candidates with paths in the first line
- tags: `communication`, `artifacts`
- evidence: the owner restated the artifact path on 2026-11-24 after an answer that covered two related bugs (workflow)
- seen on: 2026-11-24
- recorded by: `zcode/GLM-5.4` (live, 2026-11-24)

### L-281 - Before building a model route for a page, check AppRoutes for an existing route of that page and ask whether the request is a move or a new route
- signal: `user_correction` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- evidence: commit 7a306ba6
- seen on: 2026-11-25
- recorded by: `claude/sonnet-5.5` (live, 2026-11-25)

### L-282 - Under auto permission mode a codex exec launch with hooks disabled and full access is denied; launch with -s workspace-write and hooks enabled
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- evidence: codex exec launch denied in session aeb54831
- seen on: 2026-11-25
- recorded by: `claude/sonnet-5.5` (live, 2026-11-25)

### L-283 - Copy .playwright-mcp screenshots to the scratchpad before committing, because they get removed around commit time
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- evidence: session screenshots round
- seen on: 2026-11-25
- recorded by: `claude/sonnet-5.5` (live, 2026-11-25)

### L-284 - The pre-commit hook regenerates graphify-out, so run git reset -q -- graphify-out after committing
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- evidence: pre-commit hook, git status after commit
- seen on: 2026-11-25
- recorded by: `claude/sonnet-5.5` (live, 2026-11-25)

### L-285 - Load a heavy third-party library with a type-only import plus a cached dynamic import that clears on failure, drop stale or destroyed results after the await, and wrap the work in PendingTasks
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `src` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Keep sync template-facing methods sync by holding the loaded module in a signal and returning the raw value until it arrives
- tags: `lazy-loading`, `bundle`, `angular`
- evidence: src/barcode/barcode-renderer/barcode-renderer.ts, curve-editor.component.ts, cron-builder.component.ts (src)
- seen on: 2026-11-26
- recorded by: `claude-code/claude-sonnet-5-5` (live, 2026-11-26)

### L-286 - Apply ECharts axes and series with setOption before converting data points to pixels for graphic handles
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/charts` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Prove handle positions with a spec on the first render and after resize
- tags: `echarts`, `rendering`
- evidence: curve-editor.component.ts renderCurve; BUG-26-11-2026-02 (src/charts)
- seen on: 2026-11-26
- recorded by: `claude-code/claude-sonnet-5-5` (live, 2026-11-26)

### L-287 - Force the first MathLive value sync, because the custom element can already hold the value while its visual content is empty
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src/math` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Do not skip the initial write only because field.value already matches
- tags: `mathlive`, `forms`
- evidence: math-input.component.ts syncValue; BUG-26-11-2026-04 (src/math)
- seen on: 2026-11-26
- recorded by: `claude-code/claude-sonnet-5-5` (live, 2026-11-26)

### L-289 - Check for other agent processes editing the same repository before running gates, because a concurrent run moves files and invalidates the results
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Run pgrep -af 'codex exec' and git status before and after the gates
- tags: `delegation`, `gates`, `concurrency`
- evidence: a second codex exec from another project session moved the cron builder during a gate run on 2026-11-26 (workflow)
- seen on: 2026-11-26
- recorded by: `claude-code/claude-sonnet-5-5` (live, 2026-11-26)

### L-290 - A codex workspace-write sandbox blocks storybook:build (uv_interface_addresses) and process spawn in specs, so rerun those gates outside the delegate
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Treat sandbox EPERM as unverified, not as a failure of the change
- tags: `codex`, `sandbox`, `gates`
- evidence: codex runs of 2026-11-26 (workflow)
- seen on: 2026-11-26
- recorded by: `claude-code/claude-sonnet-5-5` (live, 2026-11-26)

### L-292 - Fix a contrast defect where the color is applied, in the page or component that uses it, and never by changing a design token the owner did not name
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Report every other consumer of the same color and fix them in the same pass
- tags: `theming`, `scope`
- evidence: owner correction 2026-11-26 on --dcf-color-gray-6 (workflow)
- seen on: 2026-11-26
- recorded by: `claude-code/claude-sonnet-5-5` (live, 2026-11-26)

### L-293 - A static ViewChild whose template reference sits inside an @if never resolves, so read it with viewChild() and react in an effect
- signal: `bug_root_cause` · recurrence: 1 day(s) · scope: `src` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Wrap the mount call in untracked and cover hidden-to-visible switching in a spec
- tags: `angular`, `viewchild`, `signals`
- evidence: src/diagrams/components/graph/parameters/components/graph-parameter-field.component.ts:72; commit 198dd57f (src)
- seen on: 2026-12-01
- recorded by: `claude/sonnet-5.5` (live, 2026-12-01)

### L-294 - A story arg named like a component member and spread into props overwrites the member, so strip or rename it
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `src/stories` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Storybook assigns every prop onto the host instance
- tags: `storybook`, `args`, `signals`
- evidence: src/stories/kanban.stories.ts:122; commit 198dd57f (src/stories)
- seen on: 2026-12-01
- recorded by: `claude/sonnet-5.5` (live, 2026-12-01)

### L-295 - Before blaming a story for a console error in a static Storybook probe, log the failing URL and rerun with a longer wait, because favicon.ico 404s and aborted lazy chunks are probe artifacts
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `tooling` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `storybook`, `probe`, `playwright`
- evidence: probe of 1100 stories on 2026-12-01 (tooling)
- seen on: 2026-12-01
- recorded by: `claude/sonnet-5.5` (live, 2026-12-01)

### L-296 - Fix a failing story without deliberately regressing component behavior; change production code only for a proven component defect and say which component and why first
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- tags: `scope`, `components`, `storybook`
- evidence: owner correction in session 2026-11-30 (workflow)
- seen on: 2026-12-01
- recorded by: `claude/sonnet-5.5` (live, 2026-12-01)

### L-298 - A delegate gate of prettier --check on every changed file makes the delegate reformat whole unformatted files, so ask it to format only the lines it changed
- signal: `tooling_trap` · recurrence: 1 day(s) · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- how to avoid: Check whether the file passed Prettier at HEAD before making it a gate
- tags: `delegation`, `prettier`, `scope`
- evidence: codex run 01a23250-aff6-7373-9098-7a63731980f1
- seen on: 2026-12-01
- recorded by: `claude/sonnet-5.5` (live, 2026-12-01)

### L-299 - Bring upstream scripts and config whole, because this repository becomes a branch of the upstream for-angular and replaces its main
- signal: `user_correction` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Analyzing upstream parity; I proposed skipping start:dev because concurrently was not installed
- root cause: Judged whether this checkout needed the script instead of treating parity with upstream as the goal
- how to avoid: When the owner asks for parity, bring the script and install its dependency; skip only what the owner excludes
- tags: `upstream-parity`, `scripts`, `process`
- evidence: owner correction 2026-12-01 on start:dev scripts and concurrently (workflow)
- seen on: 2026-12-01
- recorded by: `claude/sonnet-5.5` (live, 2026-12-01)

### L-300 - The release script publishes dist/lib and needs build:prod and prepare-release in package.json
- signal: `undocumented_convention` · recurrence: 1 day(s) · scope: `package.json` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: Upstream tag-release.sh runs npm run build:prod and publishes ./dist/lib
- how to avoid: Keep build:prod, prepare-pr, prepare-release and release scripts aligned with bin/tag-release.sh
- tags: `release`, `scripts`, `upstream-parity`
- evidence: bin/tag-release.sh; package.json build:prod, prepare-release, release (package.json)
- seen on: 2026-12-01
- recorded by: `claude/sonnet-5.5` (live, 2026-12-01)

### L-301 - When upgrading the @decaf-ts packages, add the server-side packages upstream declares and run the test suite and storybook:build, because browser-facing entries pull Node code
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `dependencies` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: as-graph workflows imports node storage and integration modules
- tags: `decaf-ts`, `upgrade`, `storybook`
- evidence: commit 0ac1e79b; storybook:build MISSING_EXPORT; Cannot find package (dependencies)
- seen on: 2026-12-08
- recorded by: `claude/sonnet-5.5` (live, 2026-12-08)

### L-302 - Do not report how a label looks from textContent, check the CSS text-transform first
- signal: `wrong_assumption` · recurrence: 1 day(s) · scope: `src/lib` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: the button applies capitalize while specs read the raw DOM text
- tags: `verification`, `css`, `testing`
- evidence: src/lib/components/button/button.component.scss:13 (src/lib)
- seen on: 2026-12-08
- recorded by: `claude/sonnet-5.5` (live, 2026-12-08)

### L-303 - Tell a delegated codex that the codex exec process visible in ps is itself and must never be killed
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- root cause: a delegate told not to use sub-agents killed its own process as a duplicate before editing
- tags: `codex`, `delegation`
- evidence: codex exec run log, 2026-12-07 (workflow)
- seen on: 2026-12-08
- recorded by: `claude/sonnet-5.5` (live, 2026-12-08)

### L-304 - Never run the full Vitest suite, Playwright and the dev server at the same time: systemd-oomd kills the whole terminal scope, including the orchestrator and every subagent
- signal: `tooling_trap` · recurrence: 1 day(s) · scope: `workflow` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Parallel delegated runs of npm test (full suite) and the Playwright e2e suite with npm start on the same machine
- root cause: Memory pressure from the full test bundle plus browsers and the dev server crossed the oomd threshold, and oomd kills the entire terminal cgroup, not the heaviest child
- how to avoid: Run one heavy job at a time and launch each in its own scope (systemd-run --user --scope -p MemoryMax=...) so an OOM kills only that job
- tags: `oom`, `tooling`, `delegation`, `vitest`, `playwright`
- evidence: journalctl --user: systemd-oomd killed vte-spawn scope (oom-kill) 2026-12-08 15:07 and 15:15 (workflow)
- seen on: 2026-12-08
- recorded by: `claude/opus-5.5` (live, 2026-12-08)

### L-305 - Fix semantic colour contrast with one base for both palettes and let dark text use a lighter step of that base; do not add a dark override of the base
- signal: `user_correction` · recurrence: 1 day(s) · scope: `src/assets/theme` · helped: 0 · harmful: 0 · verdict: `insufficient_data`
- context: Fixing danger text contrast in the light theme
- technology: Tailwind 4 / SCSS tokens
- root cause: Components already switch dark text to error-400, so a per-palette base duplicates the structure and also lightens solid fills
- how to avoid: Read the component theme.ts dark: classes before touching a palette token
- tags: `theme`, `contrast`, `dark-mode`
- evidence: src/lib/components/button/theme.ts:89, commit 0338b20f (src/assets/theme)
- seen on: 2026-12-09
- recorded by: `claude/sonnet-5.5` (live, 2026-12-09)

## Quarantined (failed when applied - ignore)

A confirmed lesson that failed when applied. Auto-retires after 90 days with no `credit` (rewrite `--how-to-avoid` and re-earn it, or let it go).

### L-021 - Verify a claimed root cause against the actual dependency source before shipping the fix and the commit message
- signal: `wrong_assumption` · recurrence: 2 day(s) · helped: 2 · harmful: 2 · verdict: `regressed`
- context: Investigating why SessionRamAdapter's Date $date-tagging seemed to fail in browser verification; theorized a record's own toJSON was pre-empting the JSON.stringify replacer's holder-based Date detection
- root cause: The theory was never verified against the actual decaf-ts source -- Model has no toJSON at all in this dependency version (confirmed by direct grep across node_modules/@decaf-ts/*). The fix built on this wrong theory (a tagDates deep-walk rewrite) was plausible-sounding, shipped with a confident commit message, then failed independent browser verification and had to be reverted (commit 0ba0f7c) after a second wrong fix attempt also failed.
- how to avoid: Before writing a root-cause explanation into a commit message or reporting a fix as done, grep/read the actual mechanism in the dependency source (not just reason about plausible JS semantics) -- especially for claims like 'class X has a custom toJSON/serializer'. A theory that fits the symptom is not verified until traced to real code.
- tags: `root-cause-verification`, `decaf-ts`, `false-fix`
- evidence: src/lib/engine/SessionRamAdapter.ts (fix later reverted), commit 0ba0f7c (+1 more)
- seen on: 2026-09-23, 2026-09-28
- recorded by: `claude/claude-opus-5-5` (sweep, 2026-09-28)

## Retired (resolved or expired - out of the active file)

3 lesson(s) retired (permanently resolved, or quarantined guidance that expired unused). Not rendered here to keep this file from bloating with dead entries. See `lessons.py list --status retired`.
