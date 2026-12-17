# Review evidence — round 3 (narrow: primary/danger ink + pre-port hero cell)

Reviewed head: `88713f2` (base `362abaca` for the fix diff, delivery base `0c53564c`).
Reviewer: skt-teams reviewer, 2026-12-16. Read-only on product code.

## Commit contents (`88713f2`, diff `362abaca..88713f2`)

- `src/gen-ui/components/genui-node/genui-node.component.scss` (+7/-3): only three declarations —
  light danger ink `70%` -> `60%`, light primary ink raw token -> `color-mix(primary 45%, contrast-black)`,
  dark primary ink `30%` -> `25%` white. No other ink touched; no new palette token
  (`_genui-palette.scss` untouched); no literal beyond the pre-existing `#000`/`#fff` var fallbacks.
- `REPORT.md` (+14/-12), `evidence/index.md` (+4/-3), hook-staged `graphify-out/` (2 files).
- Message `DECAF-26 fix(gen-ui): ...`, spec body line, `Status: in review`, no attribution.

## Recompute from live tokens (primary `#5b2ecc`, danger `#dc2626`, success `#00bfa5`, warning `#ffa420`, light surface `#fff`, dark surface `#1f2937`)

| Pair | Recomputed | Requested / REPORT | Delta |
| --- | --- | --- | --- |
| light text info / surface | 15.52 | 15.52 | 0 |
| light text danger / surface | 9.93 | 9.93 | 0 |
| light badge danger / 20% tint | 7.24 | 7.24 | 0 |
| light badge accent / 12% primary tint | 12.73 | 12.73 | 0 |
| light choices reason / surface | 9.93 | 9.93 | 0 |
| light choices meta / surface | 15.52 | 15.52 | 0 |
| light hero label / 12% primary gradient | 12.73 | 12.73 | 0 |
| dark text info / dark surface | 9.55 | 9.55 | 0 |
| dark badge accent / 12% primary over dark | 9.08 | 9.08 | 0 |

All non-listed pairs also reproduce (light 6.75..15.52, dark 7.81..11.91). Every after value is at or
above its pre-port cell. Pre-port hero label checked independently: `#4338ca` on the pre-port
gradient dark stop `#eef2ff` (`0c53564c`) = 7.07; REPORT line 407 now carries 7.07.

## Gates at head

| Gate | Command | Result |
| --- | --- | --- |
| Scoped unit | `npm run test:fast -- --include='**/genui-fence*.spec.ts' --include='**/genui-node*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette*.spec.ts'` | 6 files / 60 tests passed, exit 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec types | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| Lib types | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 |
| Contract state | `node .../check-genui-fence-node-contract.mjs` | `rows 119 and 120 assigned to this spec`, exit 0 |
| Contract gate | same, `--contract` | `rows 119 and 120 assigned to this spec, contract green`, exit 0 |
| Roadmap | `node .../check-roadmap.mjs` | `173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`, exit 0 |

## Notes (non-blocking)

- REPORT prose and `evidence/index.md` say the light floor is `>= 6.36`; that remains true but the
  actual light minimum is now 6.75 (badge warning). Loose, not wrong.
- The hero-label row keeps the port-side background label (`12% primary gradient`) while its pre-port
  cell is the upstream pair on the upstream `#eef2ff` gradient — same cross-background pattern as the
  other pre-port cells, and the value round 2 asked for.

Verdict: APPROVED.
