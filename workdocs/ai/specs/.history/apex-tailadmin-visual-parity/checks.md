# Apex TailAdmin visual parity checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit: `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts'`
Run storybook: `npm run storybook:build`
Plan: `workdocs/ai/specs/features/apex-tailadmin-visual-parity/plan.md`

10 checks in 4 slices · 0 one-way doors · 0 open, of which 0 block

Run-unit gotcha, measured at the base commit: an include that matches nothing prints
`No tests found` and still exits 0. Every unit proof below names the `✓ <test title>` line the run
prints, so a renamed or vanished test reads `no test ran` instead of a green exit code.

## Checks

### S1 - Bar family defaults

**C1** - The bar builder sets `plotOptions.bar` to `borderRadius: 8`, `borderRadiusApplication: 'around'` and `columnWidth: '39%'` (AC 1)
Proof: run unit | ✓ rounds both bar ends and keeps the reference column width

**C2** - A one-series bar sets `legend.show` to false when `legend` is unset; a multi-series bar sets it true at `position: 'top'`, `horizontalAlign: 'left'`, and an explicit `legend: false` wins in both cases (AC 2)
Proof: run unit | ✓ hides the bar legend for a single series and shows it top-left for several

### S2 - Line family defaults

**C3** - A plain line chart resolves `chart.type: 'area'`, `fill: { type: 'gradient', gradient: { type: 'vertical', opacityFrom: 0.2, opacityTo: 0 } }` and `stroke.width: 2`, and the rendered SVG carries the reference look: at least one area path filled with a `url(#...)` gradient, the `linearGradient` vertical (`x1=0 y1=0 x2=0 y2=1`) with a top stop opacity of 0.2, and no path stroked with a gradient (AC 3)
Proof: run unit | ✓ renders the reference area fill and a solid stroke for a plain line

**C4** - `area: true` resolves and renders the same area fill; `area: false` resolves `chart.type: 'line'` with `fill: { opacity: 1 }` and renders a solid line with no area path (AC 4)
Proof: run unit | ✓ keeps the reference fill for area true and renders a solid line for area false

The render half of C3/C4 reproduces the reviewer's probe at `e03e0438`
(`evidence/review-head-live-dom.md`): at that head the line story rendered
`areaPathCount: 0` and `lineStroke: url(#SvgjsGradient1)` with a horizontal
`x1=0 y1=1 x2=1 y2=1` gradient — the failure F1 this decision fixes.

**C5** - A line chart sets `legend.show` to false by default and to true when `legend: true` is passed (AC 5)
Proof: run unit | ✓ hides the line legend unless it is asked for

### S3 - Pie family defaults

**C6** - A donut sets `plotOptions.pie.donut.size` to `'65%'`; `donut: false` sets `chart.type` to `'pie'` and `plotOptions.pie.donut` to `{}` (AC 6, AC 8)
Proof: run unit | ✓ draws the donut hole at 65 percent of the outer diameter

**C7** - The donut total formatter returns `12.5K` for 12500, `13K` for 13000, `950` for 950 and `0` for 0 (AC 7)
Proof: run unit | ✓ keeps one decimal in the donut total for a fractional thousand

**C8** - The donut stays the default with the translated caption in the hole, and a plain pie carries no donut options (AC 8)
Proof: run unit | ✓ is a donut by default with the compact total and the given caption in the hole

### S4 - Preserved look and gates

**C9** - The three families keep the rest of the reference look (bar `columnWidth: '39%'`, `borderRadius: 8`, `dataLabels.enabled: false` and the transparent 4 px grouped-column stroke; line `stroke.width: 2`, `markers.size: 0` and hidden x-grid lines; pie `stroke.show: false` and a bottom-centre legend) and the radar `fill.opacity: 0.15` and radial `hollow.size: '70%'` values are unchanged (AC 9)
Proof: run unit | ✓ keeps the remaining reference look and the radar and radial builders

**C10** - The Storybook stories build successfully (AC 10)
Proof: run storybook | Storybook build completed successfully

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| bar option groups (2) | rounded ends C1 · legend rule C2 | - |
| line option groups (3) | area default C3 · area false opt-out C4 · legend default C5 | - |
| pie option groups (2) | donut size C6 · total decimals C7 | - |
| pie modes (2) | donut C6 · plain pie C8 | - |
| apex families, changed or untouched (5) | bar C1 · line C3 · pie C6 · radar C9 · radial C9 | - |
| preserved reference values (3 families) | bar C9 · line C9 · pie C9 | - |
| story set (1 file) | `src/stories/charts/apex-chart.stories.ts` C10 | - |

## Swept

- validation: n/a - no user input, parsing or format limit changes; the options are computed from config and rows
- failure modes: existing - dataset and render failures are caught and emitted through `chartError` (`apex-chart.component.ts:321-327,375-377`), unchanged by this spec
- idempotency: n/a - the builders are pure functions; the same config, rows and palette resolve the same options
- authorization: n/a - library rendering, no access boundary or rate limit
- concurrency: n/a - no shared mutable state; the ApexCharts instance lifecycle is unchanged
- data lifecycle: n/a - nothing is persisted, migrated or seeded
- dependency failure: existing - the lazy `import('apexcharts')` rejection is caught and emits `chartError`
- state transitions: n/a - no state machine; the `updateOptions` path is untouched
- observability: n/a - no logging requirement in this slice; failures keep emitting `chartError`

## Handoff

- **Settled mid-build:** none
- **Dispatched:** none yet
- **Boundary:** none
- **Abandoned:** none
- **Walked:** not opened - POLICY 2026-12-16 forbids screenshot criteria; the optional visual check in the Storybook dev server (`Libraries/Charts/Apex`) is prose in `REPORT.md` only
