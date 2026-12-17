# Review round 2 — gen-ui mermaid and plot (plot palette fix)

Reviewed head: `dfdb40ecc96305c5927602104af8bf53c093e739` (`fix(genui-plot): lift the default
series palette above the 3:1 floor`), on `newForAngularMigrations`. Reviewed scope clean:
`git diff --stat HEAD -- src/gen-ui/components/genui-plot src/gen-ui/components/genui-mermaid
src/stories/gen-ui` is empty.

## Fix commit content

- `git show --name-only dfdb40e`: `src/gen-ui/components/genui-plot/{README.md,
  genui-plot.component.scss,.spec.ts,.component.ts}`, the spec folder's `REPORT.md` and
  `evidence/index.md`, plus the lefthook-staged `graphify-out/`. Message is
  `DECAF-26 fix(genui-plot): …` with `Spec:` and `Status: in review`; no attribution line.
- `git diff --stat dfdb40e^ dfdb40e -- src/gen-ui/components/genui-mermaid
  src/stories/gen-ui/genui-mermaid*` empty: mermaid byte-identical.
- Chains in `genui-plot.component.ts:35-42` equal criterion 14 and the contract gate's
  `PLOT_PALETTE_CHAINS` index for index; the `:host-context(.dcf-palette-dark)` override
  (`genui-plot.component.scss:5-7`) sits after the mixin and before `.genui-plot svg`, and
  `grep -rn -- '--genui-plot-chart-4' src` outside `genui-plot/` is empty (only definition).

## WCAG contrast recomputed at this head

Inks resolved from `src/assets/theme/variables.scss` + `_genui-palette.scss` (OKLCH grays
converted to sRGB, `color-mix` in sRGB):

| # | on `#fff` | on gray-8 | on gray-9 | reported |
| --- | --- | --- | --- | --- |
| 0 | 5.17 | 6.31 | 7.63 | 5.17 / 6.28 / 7.61 |
| 1 | 3.36 | 4.37 | 5.28 | 3.36 / 4.36 / 5.28 |
| 2 | 3.72 | 3.95 | 4.77 | 3.72 / 3.93 / 4.77 |
| 3 | 7.76 | 5.22 | 6.30 | 7.76 / 5.20 / 6.30 |
| 4 | 3.68 | 3.99 | 4.82 | 3.68 / 3.97 / 4.82 |
| 5 | 4.83 | 3.04 | 3.67 | 4.83 / 3.03 / 3.67 |

All >= 3:1; deltas <= 0.03 come from hex-vs-OKLCH surface rounding, not a failure.

## Non-vacuity

At `dfdb40e^` the component still carried `--dcf-color-success` / `--dcf-color-warning` and the
stylesheet had no `:host-context(.dcf-palette-dark)` override, so the updated spec (cycle equality
against its `PALETTE` copy, override `toContain`) and the gate (chains + override) both fail there;
they pass at the reviewed head.

## Gates re-run at this head

| Gate | Output | Exit |
| --- | --- | --- |
| Scoped unit (`npm run test:fast -- --include=…`) | `Test Files 5 passed (5)`, `Tests 58 passed (58)` (plot 16, mermaid 18, stories 3+3, palette 18) | 0 |
| `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| `npx tsc -p tsconfig.spec.json --noEmit` | no errors | 0 |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no errors | 0 |
| contract state | `rows 113 and 114 assigned to this spec` | 0 |
| contract `--contract` | `rows 113 and 114 assigned to this spec, contract green` | 0 |
| roadmap | `173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded` | 0 |

## Notes

- The contract gate's contrast check (`check-…-contract.mjs:141-190`) hardcodes the resolved inks
  and surface hexes; it does not read `variables.scss`, so a future token edit leaves the gate
  green with a stale table. Non-blocking.
- The surface labels `#1e293b` / `#111827` are Tailwind-v3-style approximations of the actual
  `oklch(27.8% 0.033 256.848)` / `oklch(21% 0.034 264.665)` tokens (~`#1e2939` / `#101828`);
  contrast still clears 3:1 by computation.
- N1 and N4 are resolved in the spec text (plan AC8/live scenario, AC18 and the README gotcha).
