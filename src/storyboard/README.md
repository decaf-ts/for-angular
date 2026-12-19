# `@decaf-ts/for-angular/storyboard`

Guided storyboard tutorial surface: the standalone
`ngx-decaf-storyboard-tutorial` component, its root-provided
`StoryboardTutorialService`, the tutorial engine, completion resolution and the
pluggable focus/message strategies.

The entry point adds **no feature-specific runtime dependency**. It uses only
the required root peers: `@angular/*`, `@ionic/angular`, `@ngx-translate/core`
and `@decaf-ts/db-decorators`.

## Install

```bash
npm install @decaf-ts/for-angular
```

No additional peer is required for `/storyboard`.

### Compatibility

| Package | Tested range |
| --- | --- |
| `@angular/*` | `21.2.17` – `21.2.25` |
| `@decaf-ts/for-angular` | `0.11.x` |

## Usage

```ts
import { Component } from '@angular/core';
import {
  DcfStoryboardTutorialComponent,
  type StoryboardTutorialScenario,
} from '@decaf-ts/for-angular/storyboard';

@Component({
  standalone: true,
  imports: [DcfStoryboardTutorialComponent],
  template: `
    <ngx-decaf-storyboard-tutorial [scenario]="scenario" />
  `,
})
export class OnboardingComponent {
  readonly scenario: StoryboardTutorialScenario = {
    id: 'first-run',
    steps: [],
  };
}
```

### API

| Member | Type | Purpose |
| --- | --- | --- |
| `scenario` | `StoryboardTutorialScenario` (input) | Ordered tutorial steps, context, and scenario-level defaults. |
| `autoStart` | `boolean` (input) | Starts the scenario when nothing is running. |
| `persist` | `boolean` (input) | Persists the run to `sessionStorage` for hard-reload survival. |
| `focusStrategy` / `messageStrategy` | strategy instances (inputs) | Override the scenario defaults. |
| `startedEvent` / `steppedEvent` | outputs | Typed tutorial lifecycle events. |
| `finishedEvent` | output | Emits the terminal `TutorialStatus` when the tutorial ends or is aborted. |

Labels are declared on the scenario (`scenario.labels`), not as a component
input. Selector: `<ngx-decaf-storyboard-tutorial>`.

### Completion gating and blur safety

- `TutorialCompletionConfig.requireAction` (default `false`, merged scenario → step like the
  other completion fields; `completion: false` disables) makes the declared `action` the only way
  to complete a step. Timeouts are not armed, bubble Next/Finish/close controls are disabled,
  and `complete('timeout' | 'close' | 'next' | 'external')` and `next()` are ignored until the
  action is detected (reason `'action'`, still respecting `minTime`). `requireAction: true`
  without a resolved action throws `BadRequestError`.
- `FadeFocusStrategy` and the app soft-spotlight paint blur through
  `TutorialBlurExclusion` panels around the targets and message anchor; the full-viewport
  overlay and target elements never receive `backdrop-filter` blur, so highlighted targets stay
  crisp while interaction blocking remains whitelist-only.

### Runtime trigger from a serialized storyboard

```ts
import { inject } from '@angular/core';
import { StoryboardTutorialService } from '@decaf-ts/for-angular/storyboard';

const storyboard = inject(StoryboardTutorialService);
storyboard.trigger(
  {
    id: 'release-tour',
    focus: 'spotlight',
    message: 'callout',
    labels: { next: 'Continue', abort: 'Skip' },
    completion: { requireAction: true, action: { type: 'click', selector: '#publish' } },
    steps: [
      { id: 'publish', title: 'Publish', content: 'Click publish to continue.', target: '#publish', whitelist: ['#publish'] },
    ],
  },
  { context: { source: 'release' } }
);
```

The service accepts a JSON string or plain serialized object, aborts/replaces any active run,
registers the deserialized scenario and starts it with optional `context` and `persist` options.
The mounted `ngx-decaf-storyboard-tutorial` host renders triggered runs using the active
scenario's focus/message/labels/completion defaults even when its `[scenario]` input is unset.
Invalid JSON, missing/duplicate steps, malformed actions, unknown focus/message strategies,
`requireAction` without an action, and selector/payload limit violations are rejected with
`BadRequestError` before an active run is disturbed. Serialized selectors (`step.target`,
`step.whitelist[]`, `action.selector`) must be non-empty valid CSS selectors, cannot contain
universal selectors such as `*`, and are capped at **256 characters** with at most **32**
whitelist entries; context/data JSON is capped at **32 levels**, **10 000 values** and
**262 144 characters**; `timeout`/`minTime` are capped at **2 147 483 647 ms** and `action.button`
must be an integer in **0..2** (`MAX_TUTORIAL_*` constants). Runtime DOM lookups are fail-safe
(an invalid selector resolves to no matches), and a render failure tears down strategy markup
and effects, the clip-path, the active host class and host placement before rethrowing.

### Exported surface

- `DcfStoryboardTutorialComponent`
- `StoryboardTutorialService` (including `trigger(serialized, options?)`,
  `StoryboardTutorialTriggerOptions` and `runningScenario`)
- `StoryboardTutorialEngine`, `StoryboardTutorialClock`
- `resolveTutorialCompletion`, `resolveTutorialAction` and `StoryboardTutorialActionDetector`
- `FadeFocusStrategy`, `HighlightFocusStrategy`, `SpotlightFocusStrategy`,
  `TutorialBlurExclusion`, `tutorialActionHint` and the `TutorialFocusStrategy` contract
- `BubbleMessageStrategy`, `GuideCalloutMessageStrategy` and the
  `TutorialMessageStrategy` contract
- `serializeStoryboardTutorial`, `deserializeStoryboardTutorial`,
  `validateStoryboardTutorial`, the `MAX_TUTORIAL_*` validation-limit constants and the
  `StoryboardTutorialSerializedScenario` / `StoryboardTutorialSerializedStep` /
  `StoryboardTutorialFocusName` / `StoryboardTutorialMessageName` types
- `StoryboardTutorialScenario`, `StoryboardTutorialState`,
  `StoryboardTutorialLabels`, `TutorialStatus` and related types
