# Storyboard Tutorial

## What it is

`DcfStoryboardTutorialComponent` (selector `ngx-decaf-storyboard-tutorial`, in
`src/storyboard/components/storyboard-tutorial/`) is a game-style scripted tutorial overlay. A
`StoryboardTutorialScenario` is an ordered list of steps; the component renders the active
step through pluggable focus and message strategies, blocks all page interaction except the
step's whitelisted selectors, and delegates run state to the root-provided
`StoryboardTutorialService`, so a tutorial survives Angular route navigation and can span
multiple pages.

The component is published from the `@decaf-ts/for-angular/storyboard` entry point.

## Files

| File | Role |
| --- | --- |
| `storyboard-tutorial.component.ts` | Host overlay: binds the scenario, applies strategies, cuts whitelist holes |
| `storyboard-tutorial.service.ts` | Root-provided reactive facade over the engine + synchronous plain-text sessionStorage snapshot |
| `storyboard-tutorial.engine.ts` | Framework-agnostic state machine (chaining, history, completion timers, restore) |
| `storyboard-tutorial.completion.ts` | Completion-policy resolver + DOM-aware action detector (click/drag/input/keys) |
| `storyboard-tutorial.serialization.ts` | JSON-safe serialized scenario/step types, `serializeStoryboardTutorial`, `validateStoryboardTutorial`, `deserializeStoryboardTutorial` |
| `storyboard-tutorial.dom.ts` | Fail-safe selector lookup helpers (`safeQuerySelectorAll`, `safeQuerySelector`, `safeClosest`) and CSS syntax probe |
| `storyboard-tutorial.focus.ts` | Built-in `FadeFocusStrategy`, `HighlightFocusStrategy`, `SpotlightFocusStrategy` and the target-safe `TutorialBlurExclusion` backdrop layer |
| `storyboard-tutorial.message.ts` | Built-in `BubbleMessageStrategy` (imperative DOM bubble with controls) and `GuideCalloutMessageStrategy` (numbered action header over the bubble) |
| `storyboard-tutorial.types.ts` | Domain types: scenario, step, state, controls, strategy contracts, constants |
| `theme.ts` | `dcf-` hook class constants (`storyboardTutorialTheme`) + i18n key prefix |

## Consumer API

```html
<ngx-decaf-storyboard-tutorial
  [scenario]="scenario"        <!-- required for declarative runs; optional for trigger() runs -->
  [autoStart]="true"           <!-- start when nothing is running (default false) -->
  [persist]="true"             <!-- sessionStorage snapshot across hard reloads (default true) -->
  [focusStrategy]="myFocus"    <!-- component-level default, lowest priority -->
  [messageStrategy]="myMessage"
  (startedEvent)="..." (steppedEvent)="..." (finishedEvent)="..."  <!-- StoryboardTutorialState / TutorialStatus -->
/>
```

Imperative API on the component: `start()`, `next()`, `previous()`, `abort()`, `end()` and
`complete(reason?)` (config-aware, idempotent, honours `minTime`). When a step requires an action,
`next()` and non-action `complete()` calls return without advancing.

`StoryboardTutorialService.trigger(serialized, { context?, persist? })` accepts a JSON string or
plain `StoryboardTutorialSerializedScenario`, aborts/replaces any active run, registers and
starts the deserialized scenario (built-in focus names `fade`/`highlight`/`spotlight`, message
names `bubble`/`callout`). `serializeStoryboardTutorial` produces the JSON-safe form from a
runtime scenario; `validateStoryboardTutorial` throws `BadRequestError` for invalid JSON, missing
or duplicate steps, unknown strategies, malformed actions and `requireAction` without an action.
Selectors (`step.target`, `step.whitelist[]` and `action.selector`) must be non-empty, syntactically
valid CSS selectors (probed with the DOM parser, never evaluated), cannot contain universal
selectors such as `*`, and are capped at **256 characters**; a step whitelist accepts at most
**32 entries**. Context/data JSON is capped at **32 levels deep**, **10 000 values** and
**262 144 characters** per cloned payload (raw JSON string inputs are capped at **262 144
characters**) (`MAX_TUTORIAL_SELECTOR_LENGTH`,
`MAX_TUTORIAL_WHITELIST_ENTRIES`, `MAX_TUTORIAL_JSON_DEPTH`, `MAX_TUTORIAL_JSON_NODES`,
`MAX_TUTORIAL_PAYLOAD_CHARS`). Completion `timeout`/`minTime` are capped at **2 147 483 647 ms**
and `action.button` must be an integer in **0..2** (`MAX_TUTORIAL_DURATION_MS`,
`MAX_TUTORIAL_MOUSE_BUTTON`). All limit violations raise `BadRequestError`.
The mounted host renders triggered runs using the active scenario's focus/message/labels/completion
defaults even when its `[scenario]` input is unset (`service.runningScenario`).

`scenario` remains bindable with `[scenario]` and is a writable model signal. The `handlers` and
`events` model registries let the default renderer attach `@uionrender` hooks; normal consumers do
not need to set them.

The service is also injectable directly (`inject(StoryboardTutorialService)`): it exposes
`state`/`status`/`active`/`isRunning` signals plus the same controls. Because it is
`providedIn: 'root'`, the run survives route changes even though the component instance is
destroyed; the next host instance resumes the same step.

## Behavior contracts

- **Viewport overlay**: while running, the component host moves to `document.body` to
  escape Ionic layout containment. Bubble coordinates and whitelist holes remain relative
  to the viewport, including the menu and header. Stop and destroy restore the host's
  original position; destruction keeps the service run available for navigation survival.
  Custom overlay styles must use globally reachable selectors rather than page descendants.
- **Primary controls**: the bubble advance button and target highlight use the defined
  `--dcf-color-primary` token; the button keeps white text.

- **Steps chain**: each step's `run(input)` receives the previous step's whole output state and
  returns `void` (advance by one), a full state (rewrite/skip/insert — must NOT keep the executed
  step active, that throws `InternalError`) or a partial state (merge then advance).
- **Interaction blocking**: a fixed overlay captures pointer events; each whitelisted target is
  marked with `data-dcf-tutorial-whitelisted`, forced to `pointer-events: auto`, and the overlay
  cuts an evenodd `clip-path` hole over it. Holes are realigned on document scroll. Keyboard
  input outside whitelisted targets or the host is prevented while a step runs. Teardown restores
  original styles.
- **Target-safe blur**: blur is painted by viewport-clipped panels around the union of whitelisted
  targets and the message anchor (`TutorialBlurExclusion`), never on the full-viewport overlay or
  on target elements. Panels recompute on scroll/resize, coalesced through
  `requestAnimationFrame` (a pending frame is cancelled on `clear`/teardown), so the highlighted
  target stays crisp without repainting the O(n²) complement per event.
  `SoftSpotlightFocusStrategy` in the demo app uses the same exclusion layer and no longer clears
  the overlay's clip-path holes or pointer blocking.
- **Fail-safe DOM lookups**: runtime selector lookups (component target/anchor resolution,
  completion detector `closest`, focus exclusion lookups) go through the central
  `storyboard-tutorial.dom.ts` helpers, which catch invalid selectors and return `[]`/`null`/`false`.
  If `render()` still throws (for example a custom strategy fails), it tears down strategy markup
  and effects, clears the clip-path and whitelisted-target styles, removes the active host class
  and restores the host's original placement before rethrowing the original error, so a failure
  cannot strand a blocking overlay.
- **Bubble accessibility**: the dialog receives focus when shown; Tab and Shift+Tab stay within
  its enabled buttons, Escape aborts, and the element focused before the first step is restored
  after finish, abort or component destruction when it remains connected.
- **Completion**: scenario `completion` is the default; step `completion` merges field by field
  (step fields, including `requireAction` and `action`, override the scenario); step
  `completion: false` disables it. `timeout` auto-advances at `max(timeout, minTime)`;
  `action` arms capture-phase DOM listeners for the declared `click`/`drag`/`input`/`keys`;
  `minTime` is a universal floor that defers ANY early completion through `complete()` (bubble
  controls, action, timeout, external); the imperative `next()` is explicit navigation and
  bypasses `minTime` while still honouring the `requireAction` gate. First trigger wins, never
  double-advances (`complete()` returns false when deferred/ignored). With `requireAction: true`
  (and a resolved `action`) the timeout is not armed, bubble Next/Finish/close controls are
  disabled, non-action `complete()` reasons and `next()` are ignored, and only the detected
  action advances (still respecting `minTime`); `previous`, `abort` and `end` remain available.
  `requireAction: true` without a resolved action throws `BadRequestError`; the default `false`
  keeps the combined timeout+action/manual behavior.
- **Strategy precedence**: step > scenario > component input > built-in (`fade` focus, `bubble`
  message). `SpotlightFocusStrategy` (`spotlight`) and `GuideCalloutMessageStrategy` (`callout`)
  are the click-by-click guide pair; the spotlight renders a fixed layer so a target's
  `overflow` cannot clip the callout.
- **Step action**: `step.action` declares the interaction the user must perform and is detected
  like `completion.action`. Action precedence is `step.completion.action` > `step.action` >
  `scenario.completion.action`; the spotlight and callout hints read the step-level action
  (`step.completion.action` or `step.action`).
- **Hints**: the spotlight/callout hint comes from `step.data.hint` when present, otherwise from
  the action type via
  `component.storyboard_tutorial.hint_click|hint_type|hint_drag|hint_press|hint_press_key`
  (`hint_press_key` interpolates `{keys}`), falling back to the English defaults.
- **Persistence and trigger**: only `{scenarioId, context, cursor, completed}` is stored as plain
  JSON in `globalThis.sessionStorage`, synchronously; the remaining steps are rebuilt from the
  registered scenario, so dynamically inserted steps do NOT survive a hard reload. Storage failures
  leave the tutorial running in memory. `trigger()` aborts the previous run, registers the
  deserialized scenario and starts it with optional initial context; invalid payloads throw
  `BadRequestError` without disturbing an active run.
- **Labels**: step labels override scenario labels; anything omitted resolves from the
  `component.storyboard_tutorial.*` i18n namespace via `NgxTranslateService`; when no translation
  backend is registered the strategy's built-in English `DEFAULT_LABELS` apply. The `progress`
  template supports `{current}` and `{total}`.

## Gotchas (do not regress)

- **The service is a singleton.** Two hosts mounted at once share one run; stories must abort and
  `clearPersisted()` on setup/teardown (see the story host component).
- **The overlay/message rendering runs in an `effect` plus `ngAfterViewInit`** because viewChild
  signals are unresolved during the first effect run; the second render pass is what paints a
  restored step. Do not "simplify" this away.
- **ViewEncapsulation is None** on the component: the `__target--*` classes land on whitelisted
  page elements OUTSIDE the host, which scoped styles can never match. All rules are namespaced
  under `dcf-storyboard-tutorial*` hooks to avoid leaking.
- **Dark selectors are an exception to the styling skill**: `:host-context(.dcf-palette-dark)`
  is inert under `ViewEncapsulation.None` (the host moves to `document.body`, so no scoped rule
  can match the `<html>` palette class anyway), so the component SCSS uses the global
  `:root.dcf-palette-dark` selector instead — the one sanctioned deviation from
  `decaf-angular-styling`'s `:host-context` rule.
- **Upstream styling is not ported**: the SCSS is rebuilt on Tailwind tokens
  (`color-mix` over `var(--color-gray-*)`; dark via the `:root.dcf-palette-dark` exception above).
- **Import paths**: hook class constants live in `theme.ts` (not `types.ts`);
  `TUTORIAL_ACTIVE_CLASS` and the fade/highlight/bubble classes are re-exported there under their
  upstream names. Blur layer/panel marker attributes live in `storyboard-tutorial.types.ts`.
- **Blur must stay panel-based**: do not move `backdrop-filter` back onto
  `.dcf-storyboard-tutorial__overlay--fade` or the app's soft overlay; a full-viewport blur relies
  on fragile clip-path holes and blurs the highlighted target when holes are missing or stale.
- **Sizing and typography**: text reads `var(--text-base)` (bubble title and close), `var(--text-sm)`
  (bubble content) and `var(--text-xs)` (progress, action buttons, spotlight/callout badges and
  hints). The bubble action buttons take the small control formula
  `min-height: calc(var(--dcf-control-height) - 0.5rem)` (28px desktop / 36px touch); the
  badge boxes keep 24px (spotlight) and 22px (callout) and the close button stays compact.
- **Palette rule**: the stylesheet reads the Tailwind gray tokens (`var(--color-gray-*)`) with NO
  hex fallbacks; `#5b2ecc` stays only as the sanctioned `var(--dcf-color-primary, #5b2ecc)`
  primary fallback. Do not add another colour value.

## Specs and story

- Specs: `storyboard-tutorial.component.spec.ts`, `storyboard-tutorial.engine.spec.ts`,
  `storyboard-tutorial.completion.spec.ts`, `storyboard-tutorial.focus.spec.ts`,
  `storyboard-tutorial.message.spec.ts`, `storyboard-tutorial.service.spec.ts`,
  `storyboard-tutorial.serialization.spec.ts` and `storyboard-tutorial.dom.spec.ts`
  (beside the sources; run with
  `npm run test:fast -- --include='**/storyboard/components/storyboard-tutorial/*.spec.ts'`).
- Story: `src/storyboard/components/storyboard-tutorial/storyboard-tutorial.stories.ts` — one story covering every placement
  value, completion trigger (including `RequireAction`), start/persist/strategy/label variant,
  plus the lifecycle, walkthrough and abort flows, and the closing `Dark mode` entry (enters in
  dark through `enterDarkMode()` and carries the in-canvas theme toggle).
