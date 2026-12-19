# AppChartFamilyComponent (`app-chart-family`)

`AppChartFamilyComponent` hosts one ECharts family wrapper at a time. Its `family`, `data`,
`config`, and `chartHeight` signals are writable models for a route handler. Switching `family`
destroys the previous family tag and creates the selected tag; `chartErrorEvent` forwards the active
chart's error output. The chart stays in `READ` mode.

The app component exists for the charts model route, where a renderer handler cannot replace a field's
decorated tag after materialization. Its spec verifies that each family renders only its matching
tag and that changing family updates the tag.

The host exposes writable `handlers` and `events` registries so model-route render hooks can capture it. Its `family`, `data`, `config` and `chartHeight` are models for handler-driven state.
