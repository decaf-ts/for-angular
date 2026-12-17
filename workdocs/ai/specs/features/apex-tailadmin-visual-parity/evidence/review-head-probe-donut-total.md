# Reviewer — independent probe of `apexDonutTotal` at the head under review

`apexDonutTotal` is module-private; the probe reaches it through the public
`buildApexPieOptions` total formatter, bundled from the delivered source with esbuild
(`/tmp/wave4-q-probe/build.mjs`). Only the unrelated `../echarts/chart-options` helpers (unused by
the pie path) are stubbed; the module under test is the real one.

Probe (`/tmp/wave4-q-probe/probe.mjs`):

```js
const total = buildApexPieOptions({}, [{ name: 'a', value: 1 }], palette, 300)
  .plotOptions?.pie?.donut?.labels?.total;
total.formatter({ globals: { seriesTotals: [12500] } });
```

Output:

```text
PASS [12500] => 12.5K (expected 12.5K)
PASS [13000] => 13K (expected 13K)
PASS [950] => 950 (expected 950)
PASS [0] => 0 (expected 0)
PASS [12000,500] => 12.5K (expected 12.5K)
PASS [1050] => 1.1K (expected 1.1K)
PASS [12750] => 12.8K (expected 12.8K)
PASS [999] => 999 (expected 999)
PASS [1000] => 1K (expected 1K)
PASS [-12500] => -12.5K (expected -12500 renders as -12.5K)
PROBE OK
```

The print behaviour (12500 -> 12.5K, 13000 -> 13K, 950 -> 950, 0 -> 0) holds, the slice-sum path
(12000 + 500 -> 12.5K) holds, and the axis formatter `apexCompact` is untouched (its own spec
`0/5/2.5/999/1000/20000/-3000 -> 0/5/2.5/999/1K/20K/-3K` still passes in the scoped run).
