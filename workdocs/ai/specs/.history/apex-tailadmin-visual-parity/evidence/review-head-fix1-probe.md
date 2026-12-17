# Reviewer — independent builder probe at fix head `645a186d`

Same harness as `review-head-probe-donut-total.md`: the delivered `apex-options.ts` is bundled with
esbuild (`/tmp/wave4-q-probe/build.mjs`), only the unrelated `../echarts/chart-options` helpers are
stubbed (not used by the line/pie paths), and the public builders are called directly.

Probe (`/tmp/wave4-q-probe/probe-line.mjs`):

```text
PASS default chart.type: area
PASS default fill: {"type":"gradient","gradient":{"type":"vertical","opacityFrom":0.2,"opacityTo":0}}
PASS default stroke width: 2
PASS area true chart.type: area
PASS area true fill: {"type":"gradient","gradient":{"type":"vertical","opacityFrom":0.2,"opacityTo":0}}
PASS area false chart.type: line
PASS area false fill: {"type":"solid","opacity":1}
PASS area false stroke width: 2
PASS bar chart.type unchanged: bar
PASS bar borderRadiusApplication: around
PASS pie chart.type unchanged: donut
PROBE OK
```

Reading: the builder resolves the re-decided line shape on both branches; bar and pie resolve the
same values as before the fix. The explicit `type: 'solid'` on the opt-out is the minimal complete
fill for the `updateOptions` deep-merge path (`apex-chart.component.ts` calls
`chart.updateOptions(options, true)`), and the deliverer's live-switch render probe
(`REPORT.md` fix round 1, probe 2) shows the opt-out line stroked solid.
