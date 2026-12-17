# Reference measurements — TailAdmin prints

Source: the five prints under `workdocs/ai/reports/tailadmin-charts/` (1280 px wide), opened by the
planner this run; pixel values sampled with PIL. These are the numbers the plan's criteria use.

## line-chart.png (Line Chart 1, 1280x2498)

- Horizontal grid rows at y = 272, 333, 393, 513 (≈ 60 px spacing), no vertical grid lines.
  Sampled gridline colour `rgb(243,245,248)`..`rgb(246,247,249)` — a very light gray.
- Line stroke colour `rgb(70,95,255)` (TailAdmin brand `#465FFF`), 2-3 px over the slope.
- Fill under the line: `rgb(229,232,255)` at 6 px below the peak, `rgb(239,241,255)` 40 px down,
  `rgb(251,251,255)` near the baseline. Against white and the line colour, alpha ≈ 0.13 at the top
  fading to 0 at the bottom — consistent with `opacityFrom: 0.2, opacityTo: 0` across the plot
  height.
- Legend: none on any of the five line cards (single and multi series alike).
- Markers: hidden on cards 1-3 and 5; card 4 draws small white circles ringed by the stroke colour
  (a per-demo choice, no family default).

## bar-chart.png (Bar Chart 1, 1280x1992)

- 9 columns measured at y = 400: width 25 px, slot pitch 73 px → columnWidth ≈ 0.34; TailAdmin's
  own config uses `columnWidth: '39%'`, which renders within this band — no change.
- Corner profile of a single column (crop 355,300..400,440 at 4x): both the top and the bottom are
  rounded into a pill; `borderRadius: 8` is kept and the application is `around` (ours is `end`).
- Data labels "2.3%", "3.1%", … sit ~6 px above the column, gray, ~12 px. Only Bar Chart 1 draws
  them; cards 2, 3, 4, 6, 7 do not, so they are not a family default.
- Legend: single-series cards (1, 6) draw none; multi-series cards (2, 3, 4) draw one at the top
  (left on 3 and 4, right on 2).
- Grid: horizontal light lines only; y ticks compact (`0`, `5K`, …, `25K`).

## pie-chart.png (Pie Chart 1, 1280x1345)

- Donut centred at ≈ (543, 366): outer edge 450..637 (188 px), hole 481..606 (126 px) → hole/outer
  ≈ 0.67. Our current `size: '72%'` is visibly thinner than the print; `'65%'` renders the same
  ring (antialiasing accounts for the 1-2 %).
- Segments touch: no stroke/gap between slices.
- Hole labels: value ≈ 24-28 px semibold, caption "Total" ~14 px below it, both centred.
- Legend: bottom, centred, round dots, 14 px labels.
- Pie Chart 4 is a full pie with no stroke; Pie Chart 5 is a 180° donut (a variant without a config
  flag in `ApexPieChartConfig`).

## radar-chart.png / radial-chart.png (informational; roadmap rows 22/23 stay pending)

- Radar: light gray polygon web, 2 px strokes, small markers, translucent fill, legend bottom.
- Radial: thick track, rounded cap on the value arc (semi), and the value arc of Semi Circle 1
  runs a light→dark gradient; the big value in the middle is 30-40 px semibold.
- The radar and radial option builders are NOT changed by this spec; the prints are recorded so
  their pending rows start from the same measurements.
