# Review head — entry component contract port, gen-ui action provenance and block

- Reviewed delivery: commits `3257d30c` (S1 block), `b104ada0` (S2 provenance), `8c4544cd` (S3
  README/evidence) on `newForAngularMigrations`; base `3257d30c^`. Reviewer run: 2026-12-16,
  branch HEAD `a430b24b`; later commits `aa62eb6b`, `a430b24b` do not touch the reviewed files
  (`git log 8c4544cd..HEAD -- <block/provenance folders, stories>` is empty). No product code was
  changed by this review.
- Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
  (2026-12-16) — no screenshots; the review is mechanical plus prose.

## Gates rerun at HEAD

| # | Gate | Command | Result |
| --- | --- | --- | --- |
| 1 | Scoped unit | `npm run test:fast -- --include='**/genui-block*.spec.ts' --include='**/genui-action-provenance*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'` | `Test Files 6 passed (6)` / `Tests 55 passed (55)` — block 16, provenance 11, block story 3, provenance story 3, visual wiring 4, palette 18; exit 0; 3.18 s |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 5 | Contract state | `node workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs` | `rows 117 and 118 assigned to this spec`, exit 0 |
| 6 | Contract gate | `node .../check-genui-action-provenance-block-contract.mjs --contract` | `rows 117 and 118 assigned to this spec, contract green`, exit 0 |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`, exit 0 |

The `evidence/index.md` implementation block matches these outputs exactly.

## Checks

| Check | Result | Proof |
| --- | --- | --- |
| Contract shape (C1-C5, C9-C13) | pass | Six artifacts per folder; `theme.ts` 6/9 slots byte-equal to the frozen list; template binds `theme.<slot>` and root `elementClass()`; `@Dynamic()`, `IDecafComponent` six members, uid prefixes; templateUrl/styleUrl only; specs walk every slot through the DOM and assert the registry; contract gate green |
| Palette-only (C6, C14) | pass | `grep -nE '#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\('` over both folders' `.ts/.html/.scss` yields only `#fff`; chains terminate in tokens/`inherit`/`currentColor`; `_genui-palette.scss` unchanged; palette spec 18 tests green |
| Behavior preserved (C2, C10) | pass | Diff vs base: block configure/hydrate/save key, scope guard, `dispatch` emit + `relay(..., state.secretIds())` unchanged; provenance `summary` (`slice(0,157)` + `…` over 160), status mapping and pretty `details` unchanged; action service, interaction store, render context and i18n catalogs untouched |
| No `src/lib` imports / no OnPush (C6 POLICY) | pass | `grep` exit 1 for relative `src/lib` imports and `ChangeDetectionStrategy` in both components |
| Story sets (C8, C16) | pass | Both stories close with `Dark mode` using `darkModeTemplate` (in-canvas toggle) and expose a `Default` play; story specs pin meta, args/stub records, every export and 3 tests each |
| Commit hygiene | pass with note | Each commit carries only its slice files; S1 and S2 additionally carry the hook-staged `graphify-out/GRAPH_REPORT.md` + `graph.json` (no sibling product file); titles `DECAF-26 <type>(gen-ui)`, bodies with Spec/Status, no attribution line |
| Contrast | P2 findings below | Computed on the real surfaces; all text pairs improved over base (light provenance text 6.99:1 → inherited dark text ~14-18:1 on `#fff`; dark provenance text 2.35:1 → 6.89:1; block title/badge/muted unchanged or better) |

## Findings (non-blocking, P2)

1. `src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.scss:36,40,44` —
   the status dots moved to the core `--dcf-color-success` `#00bfa5` and `--dcf-color-warning`
   `#ffa420`, which on the light `#fff` surface compute 2.33:1 and 1.99:1, below the pre-port
   `#16a34a` 3.05:1 and `#d97706` 2.95:1; in dark the failed dot (`#dc2626` on gray-8) drops
   3.67:1 → 3.04:1. The status is redundantly localized in text, so no WCAG 1.4.11 failure; to
   restore parity use the darker shade terminals (`--dcf-color-success-shade` /
   `-warning-shade`) or mix toward the darker step in light mode.
2. `src/gen-ui/components/genui-action-provenance/genui-action-provenance.component.scss:18` — the
   light terminal for `surface-alt` is `#fff`, so on a white block surface the provenance strip
   loses the `#f4f6fb` separation it had before (1.09:1 → 1:1) and its `<pre>` shares the same
   `#fff`. The palette-safe precedent for an alt surface is `--dcf-color-gray-0`
   (`genui-diagram.component.scss:27`); use that terminal instead of pure white.

## Notes for the owner

- S3’s `src/gen-ui/README.md` addition (23 lines) also names and describes `GenuiFenceComponent`,
  `GenuiNodeComponent` and `GenuiPanelDockComponent`; at `8c4544cd` the panel-dock sentence
  (`@Dynamic()`, `IDecafComponent`, folder `theme.ts`) was not yet true — `a430b24b` made it true
  at HEAD. Accurate now, but it is text outside this slice’s two rows.
- `graphify-out/*` is inside S1 and S2 as reported; the orchestrator’s closing refresh will move
  it again. No other cross-slice file entered either commit.
- Reviewer token counts: not available (the harness exposes no counter for this run).
