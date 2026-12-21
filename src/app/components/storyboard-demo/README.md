# AppStoryboardDemoComponent

`AppStoryboardDemoComponent` (`app-storyboard-demo`) provides the storyboard model route's live
status panel: tutorial status, active step, last event and the confirmed value message. It is
app-specific and does not belong in the published component library.

The name input and confirm button are direct `StoryboardPageModel` fields; `StoryboardHandler`
captures the input and writes `confirmedValue`, `statusKey`, `activeStep` and `lastEvent` into the
component's writable models. Writable `handlers` and `events` registries let the model renderer
invoke its render hook.

Its root carries `data-tutorial="playground"` for the tutorial's welcome step, and
`data-testid="storyboard-confirmed"` renders only after a confirmation. Class strings live in
`theme.ts`; the spec protects the attributes and theme slots.
