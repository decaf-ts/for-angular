# Fix proposals — palette fallback shape (rows 24-25)

Written by the planner itself, not by a separate proposal subagent: the planner runs on a
`subagent` entry in this session, which is the exception the playbook README names for the
"Fix proposals" step. The three lenses below were judged in `REPORT.md` `## Decision`.

The contract-folder move itself has one valid shape (the delivered Apex folder) and needs no
proposal; the fork that does is how the off-palette palette fallbacks reach the `--dcf-*` palette.

## P1 — minimal and local

Replace the thirteen literals in `theme.ts` and `paletteOption` with named constants that keep the
same hex values (`CHART_SERIES_FALLBACK_*`, `CHART_TEXT_FALLBACK_*`), no structural change, no file
move.

- Where it changes: `src/charts/components/echarts/theme.ts`, `chart.component.ts` (`paletteOption`).
- Blast radius: the two files; tests unchanged.
- Pros: smallest diff; zero behaviour change.
- Cons: the audit gap is "off-palette hex", and a named constant is still an off-palette hex; two
  of the values (`#d63349`, `#eb445a`) are Ionic defaults that are not the repo palette at all, so
  naming them would make the wrong values canonical. Fails the spec's own criterion 5.
- Risk: low, but it does not satisfy the row.

## P2 — at the boundary (chosen)

Resolve colours where they enter the chart: every channel becomes a `--dcf-color-*` token chain in
the family's `theme.ts`; the component walks the chain and, when nothing resolves, returns the
terminal palette token expression (`var(--dcf-color-…)`), which is this entry's existing contract in
`resolveEChartThemeColors`. Forced-colors keeps the system keywords it already uses.

- Where it changes: `theme.ts` (series tables + three chrome chains), `paletteOption` (one chain
  walker), the apex palette line that consumes the shared series tables, and the tests that asserted
  a removed literal.
- Blast radius: the charts entry; the apex family consumes the same tables through its own resolver,
  so its palette call gains a `var(…)` fallback expression; the two demo-app importers only change
  path.
- Pros: removes the class of failure (no literal colour to drift), matches the entry's own resolver
  contract and the delivered GenUI map precedent, fixes the two wrong danger fallbacks, keeps the
  resolved colours identical wherever the shipped theme is loaded.
- Cons: the no-resolution path now hands `var(…)` to zrender, which does not parse it; that path is
  already unreachable with the shipped theme and the forced-colors path already passes system
  keywords zrender does not parse either.
- Risk: low; the changed expectations are exactly the three that named a removed literal.

## P3 — structural

P2 plus moving every chart colour resolution into one shared helper in `echarts-theme.ts` and
migrating the Apex family onto it, deleting both components' private colour walkers.

- Where it changes: `echarts-theme.ts`, both chart components and their specs.
- Blast radius: both families, the GenUI chart node and every colour test in the entry.
- Pros: one resolver for the entry; less duplicated code.
- Cons: touches the just-delivered Apex family and its specs for no contract value this spec owes;
  larger diff and review surface on a lane whose rows name two components.
- Risk: medium (regression surface on a delivered family).

## Judgement

P2 wins: right boundary (the palette token), smallest diff that still removes the class of failure,
testable through the existing spec harness, and consistent with the entry's own resolver contract.
P1 is rejected because it keeps the off-palette literals; P3 is deferred as entry-wide cleanup
outside rows 24-25.
