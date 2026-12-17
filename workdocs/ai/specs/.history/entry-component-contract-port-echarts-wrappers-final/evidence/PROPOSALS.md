# Fix proposals — where the strict token-chain resolution lives

Planner note: this planner runs on the `skt-planner` subagent entry and cannot start a subagent of
its own; per `references/playbooks/README.md` ("Fix proposals") it writes the three proposals in
this file itself. No proposal picks a winner; the choice and its reason are in `REPORT.md`
`## Decision`.

Confirmed shape of the problem (evidence: `index.md`, contract gate in `--contract` mode):

- the chart base (`chart.component.ts`, lines 362-390 and 507-532) carries a private strict walker:
  chain over `getComputedStyle`, `var()` dereference up to depth 8, `oklch(...)` to hex, terminal
  `var(<token>)` fallback;
- the curve editor (`curve-editor/theme.ts`, lines 54-70) carries off-palette hex literals for its
  three canvas colour channels and must move to `--dcf-*` token chains;
- the entry's shared theme module (`echarts-theme.ts`, exists, exported by `public-api.ts`) already
  owns a softer chain resolver used by the GenUI ECharts component (`resolveEChartThemeColors`).

## P1 — minimal and local

- Where it changes: `curve-editor/theme.ts` (chains) and `curve-editor/curve-editor.component.ts`
  only; the curve editor gets a private copy of the chart base's chain walk and oklch conversion.
- Blast radius: the curve editor folder and its spec; nothing else moves.
- Pros: smallest blast radius; the delivered chart base and its spec are not touched at all.
- Cons: a second strict colour policy exists in the same entry; the two copies drift the first
  time one fixes a token edge case (depth, `var()` reference, oklch form) and the other does not.
- Risk: low today, medium over time (silent palette divergence between two ECharts canvases).

## P2 — at the boundary

- Where it changes: `echarts-theme.ts` gains one exported helper
  `resolveEChartColorToken(style, chain)` (the strict walk + oklch conversion, moved out of
  `chart.component.ts`); `chart.component.ts` calls it (same behaviour, its spec unedited);
  `curve-editor/theme.ts` becomes token chains and `curve-editor.component.ts` resolves its three
  channels once per render through the helper.
- Blast radius: chart base internals (covered by the 48-test base spec), the curve editor, and the
  helper's own spec; `resolveEChartThemeColors` and the GenUI consumer stay untouched.
- Pros: one point of truth for "what colour reaches an ECharts canvas from a token chain"; the
  module that already owns chart colour resolution owns the strict version too; pure function,
  testable without a browser or an Angular fixture.
- Cons: a delivered component (row 25) changes internals for a row-135 need; its spec must stay
  green as the carried verification.
- Risk: low; the extraction is mechanical and the algorithm does not change.

## P3 — structural

- Where it changes: unify both resolvers in `echarts-theme.ts` — `resolveEChartThemeColors` is
  rebuilt on the strict walker (dereference + oklch) with an optional channel map, and the curve
  editor declares its three channels as `ECHART_COLOR_CHAINS` members.
- Blast radius: `echarts-theme.ts` public exports, the GenUI ECharts component (whose resolved
  colours would change wherever a token dereferences or is an oklch value), its spec, and the
  public API surface.
- Pros: removes the soft/strict duplication completely; one public chain vocabulary for the entry.
- Cons: changes the observable theme resolution of a component outside the charts entry and of an
  exported function, well past this lane's rows; a second spec (genui-echart-map) would need
  re-verification for a colour change nobody asked for.
- Risk: medium; scope creep into a delivered, separately-spec'd component.
