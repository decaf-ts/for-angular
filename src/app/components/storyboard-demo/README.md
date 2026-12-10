# AppStoryboardDemoComponent

`AppStoryboardDemoComponent` (`app-storyboard-demo`) provides the storyboard feature page's
playground and live status panel to the `storyboard-model` route. It is app-specific and does not
belong in the published component library.

The component exposes writable models for the entered name (`personName`), confirmed value, tutorial status,
active step and last event. The model route handler owns those state changes: `nameInputEvent`
reports typed input and `confirmEvent` reports confirmation clicks without changing component state.
Writable `handlers` and `events` registries let the model renderer invoke its render hook.

Its DOM keeps the tutorial target selectors and test hooks used by the feature page. Class strings
live in `theme.ts`; the visual test protects the target and test attributes.
