# Reproduction — BUG-16-12-2026-02 and the corrected shapes

Date: 2026-12-16. Head: `dccf716b`. Surface: ECharts 6.1.0 SSR (`echarts.init(null, null, { renderer: 'svg', ssr: true })`), the same option graph the gen-ui `buildOption` switch emits.

Command (node --input-type=module, run from the repository root):

```js
import * as echarts from 'echarts';
const data = [{ label: 'a', value: 3 }, { label: 'b', value: 7 }];
// today's gen-ui branch for heatmap/treemap/wordCloud:
// { tooltip: { renderMode: 'richText' }, series: [{ type: 'bar', data: [{ name, value }] }] }
```

Output:

```
CASE genui-heatmap-today   | threw=true | Error: xAxis "0" not found
CASE genui-wordCloud-today | threw=true | Error: xAxis "0" not found
CASE fixed-heatmap         | threw=false | svgLen= 15237
CASE fixed-wordCloud       | threw=false | log=[["error","[ECharts] Unknown series wordCloud"]] | svgLen= 233
```

## Attempts

1. `heatmap` and `wordCloud` through today's gen-ui branch: both throw `xAxis "0" not found` — **reproduced 2/2**.
2. Corrected heatmap option (category `xAxis`/`yAxis`, `visualMap`, `[x, 0, value]` data): no throw, SVG produced.
3. Corrected wordCloud option (`type: 'wordCloud'`, `{ name, value }` data, no axes): no throw; ECharts logs `Unknown series wordCloud` because the `echarts-wordcloud` extension is not installed (package absent from `package.json` and `node_modules`). This confirms the plan's `wordCloud` decision: the builder emits the right shape and the extension stays consumer/harness-provided; the broken cartesian shape is what must stop.

## Cause

`buildOption` (`src/gen-ui/components/genui-echart/genui-echart.component.ts:263-274`) groups `heatmap`, `treemap` and `wordCloud` into one branch that always emits a cartesian `bar` series (or `treemap` for treemap) with no `xAxis`/`yAxis`. ECharts requires the cartesian axes for a bar series, so `setOption` throws for the two presets that do not map to treemap. `treemap` works because a treemap needs no axes.
