# AppChartControlsComponent (`app-chart-controls`)

`AppChartControlsComponent` renders family-aware option switches for model-driven charts pages.
Line shows smooth and area; bar shows stack; legend and tooltip stay visible for every family.

Its `family`, `smooth`, `area`, `stack`, `legend`, and `tooltip` members are writable models.
Each `*Changed` output forwards the checkbox event so a page handler can own the state transition.
Writable `handlers` and `events` registries allow model-render hooks to capture the host.
