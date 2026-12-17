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
| `storyboard-tutorial.focus.ts` | Built-in `FadeFocusStrategy`, `HighlightFocusStrategy` and `SpotlightFocusStrategy` (outline, numbered badge, arrow and action hint per target) |
| `storyboard-tutorial.message.ts` | Built-in `BubbleMessageStrategy` (imperative DOM bubble with controls) and `GuideCalloutMessageStrategy` (numbered action header over the bubble) |
| `storyboard-tutorial.types.ts` | Domain types: scenario, step, state, controls, strategy contracts, constants |
| `theme.ts` | `dcf-` hook class constants (`storyboardTutorialTheme`) + i18n key prefix |

## Consumer API

```html
<ngx-decaf-storyboard-tutorial
  [scenario]="scenario"        <!-- required to run -->
  [autoStart]="true"           <!-- start when nothing is running (default false) -->
  [persist]="true"             <!-- sessionStorage snapshot across hard reloads (default true) -->
  [focusStrategy]="myFocus"    <!-- component-level default, lowest priority -->
  [messageStrategy]="myMessage"
  (started)="..." (stepped)="..." (finished)="..."  <!-- StoryboardTutorialState / TutorialStatus -->
/>
```

Imperative API on the component: `start()`, `next()`, `previous()`, `abort()`, `end()` and
`complete(reason?)` (config-aware, idempotent, honours `minTime`).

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
  cuts an evenodd `clip-path` hole over it. Keyboard input outside whitelisted targets or the
  host is prevented while a step runs. Teardown restores original styles.
- **Bubble accessibility**: the dialog receives focus when shown; Tab and Shift+Tab stay within
  its enabled buttons, Escape aborts, and the element focused before the first step is restored
  after finish, abort or component destruction when it remains connected.
- **Completion**: scenario `completion` is the default; step `completion` merges field by field;
  step `completion: false` disables it. `timeout` auto-advances at `max(timeout, minTime)`;
  `action` arms capture-phase DOM listeners for the declared `click`/`drag`/`input`/`keys`;
  `minTime` is a universal floor that defers ANY early completion. First trigger wins, never
  double-advances (`complete()` returns false when deferred/ignored).
- **Strategy precedence**: step > scenario > component input > built-in (`fade` focus, `bubble`
  message). `SpotlightFocusStrategy` (`spotlight`) and `GuideCalloutMessageStrategy` (`callout`)
  are the click-by-click guide pair; the spotlight renders a fixed layer so a target's
  `overflow` cannot clip the callout.
- **Step action**: `step.action` declares the interaction the user must perform and is detected
  exactly like `completion.action`; `completion.action` wins when both are present. It also
  drives the spotlight and callout hints.
- **Hints**: the spotlight/callout hint comes from `step.data.hint` when present, otherwise from
  the action type via `storyboard-tutorial.hint_click|hint_type|hint_drag|hint_press|hint_press_key`
  (`hint_press_key` interpolates `{keys}`), falling back to the English defaults.
- **Persistence**: only `{scenarioId, context, cursor, completed}` is stored as plain JSON in
  `globalThis.sessionStorage`, synchronously; the remaining steps are rebuilt from the registered
  scenario, so dynamically inserted steps do NOT survive a hard reload. Storage failures leave
  the tutorial running in memory.
- **Labels**: step labels override scenario labels; anything omitted resolves from the
  `storyboard-tutorial.*` i18n namespace via `NgxTranslateService`; when no translation backend
  is registered the strategy's built-in English `DEFAULT_LABELS` apply. The `progress` template
  supports `{current}` and `{total}`.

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
  upstream names.
- **Palette rule**: the stylesheet reads the Tailwind gray tokens (`var(--color-gray-*)`) with NO
  hex fallbacks; `#5b2ecc` stays only as the sanctioned `var(--dcf-color-primary, #5b2ecc)`
  primary fallback. Do not add another colour value.

## Specs and story

- Specs: `storyboard-tutorial.component.spec.ts`, `storyboard-tutorial.engine.spec.ts`,
  `storyboard-tutorial.completion.spec.ts`, `storyboard-tutorial.focus.spec.ts` and
  `storyboard-tutorial.message.spec.ts` (beside the sources; run via `ng test for-angular-app`).
- Story: `src/stories/storyboard/storyboard-tutorial.stories.ts` — one story per placement value, completion
  trigger, start/persist/strategy/label variant, plus the lifecycle, walkthrough and abort flows, and
  the closing `Dark mode` entry (enters in dark through `enterDarkMode()` and carries the in-canvas
  theme toggle).
