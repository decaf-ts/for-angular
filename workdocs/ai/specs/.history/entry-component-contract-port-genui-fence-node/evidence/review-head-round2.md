# Review evidence — round 2 (status ink contrast)

Reviewed head: `362abaca` (fix commit; base of the whole delivery `0c53564c`).
Reviewer: skt-teams reviewer, 2026-12-16. Read-only on product code.

## Gates at `362abaca`

| Gate | Command | Result |
| --- | --- | --- |
| Scoped unit | `npm run test:fast -- --include='**/genui-fence*.spec.ts' --include='**/genui-node*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette*.spec.ts'` | 6 files / 60 tests passed, exit 0 (fence 14, node 18, fence story 3, node story 3, wiring 4, palette 18) |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec types | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| Lib types | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 |
| Contract state | `node .../check-genui-fence-node-contract.mjs` | `rows 119 and 120 assigned to this spec`, exit 0 |
| Contract gate | same `--contract` | `rows 119 and 120 assigned to this spec, contract green`, exit 0 |
| Roadmap | `node .../check-roadmap.mjs` | `173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`, exit 0 |

## What the fix commit contains

`362abaca` = `genui-node.component.scss` (+63/-21, colour declarations only: the two ink
variable blocks and every `color:` that named a saturated status token), `graphify-out/`
(two hook-staged files), spec `REPORT.md`, spec `evidence/index.md`. `genui-fence` untouched,
no `_genui-palette.scss` / `_tokens.scss` edit, no hex literal outside the `#000`/`#fff`
contrast-token fallbacks. Message `DECAF-26 fix(gen-ui): ...`, body with spec + status, no
attribution. Every status ink (text tones, badges, quiz result, choices reason/meta, hero
label/delta, stat delta, icon tones, table negative, recommended star) resolves through
`--genui-node-status-*-ink`; tints and borders still use the core tokens.

## Contrast recomputation (sRGB mix, tint composited as the SCSS does)

After column reproduces the REPORT within 0.01 (light min 6.0235 at badge danger, dark min
7.8077 at badge success — the reported 7.81 is the rounded value). Pairs below the REPORT
pre-port column:

| Pair | Pre-port | After |
| --- | --- | --- |
| light badge accent (primary ink raw on 12% primary tint) | 8.88 | 6.36 |
| light choices meta (primary ink raw on surface) | 7.90 | 7.76 |
| light hero label (primary ink raw on 12% primary gradient) | 7.07 actual (6.48 in REPORT) | 6.36 |
| light badge danger (70% danger ink on 20% danger tint) | 6.80 | 6.02 |
| dark badge accent (30% white primary ink on 12% primary over `#1f2937`) | 8.88 | 8.27 |

The REPORT pre-port hero-label cell is not reproducible: base ink `#4338ca` on the base
`linear-gradient(135deg, #eef2ff, #fff)` (`0c53564c`) is 7.07 at the dark stop.

## Verified non-findings

- Tint and border declarations are byte-identical to the first delivery.
- All after-fix pairs are above WCAG AA (light >= 6.02, dark >= 7.81 rounded); the only
  failures are against the round's no-regression bar and one pre-port table cell.
