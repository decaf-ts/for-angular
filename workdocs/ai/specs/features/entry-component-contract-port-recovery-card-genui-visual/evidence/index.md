# Evidence index — entry component contract port, harness-ui recovery card and gen-ui visual

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`a160d1df096585e8465c0808b4025578a1f4246d` (the rows 4-6 slices were in flight in the same
checkout during the run; `src/harness-ui/memory/harness-memory-skills/` was being created).

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner instruction (verbatim, as relayed with this planning task): "termina harness e gen ui, atualiza
o roadmap, commita e para, eu reviso e libero pra vc continuar".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) - no before/after screenshots from row 4 onward; evidence is the mechanical contract
gate plus deterministic specs and the recorded gate commands. A visual check may be noted
narratively in `REPORT.md` without a PNG.

## Chosen rows

- Roadmap row 7 of 173, newest-to-oldest order: `HarnessRecoveryCardComponent`
  (`ngx-decaf-harness-recovery-card`), added 2026-12-13 in `34d57d6e`, entry `harness-ui`.
  Source: `src/harness-ui/recovery/harness-recovery-card.component.ts` (627 lines, inline template
  at line 80, inline styles at line 259), component spec (15 tests, class queries at lines 65-68,
  116, 126-127, 206-207, 235 and 354), story `src/stories/harness-ui/harness-recovery-card.stories.ts`
  (8 exports plus the closing `Dark mode` at line 120), export at `src/harness-ui/public-api.ts:230`.
- Roadmap row 8 of 173: `GenuiVisualComponent` (`ngx-decaf-genui-visual`), added 2026-12-13 in
  `cbde8821`, entry `gen-ui`. Source: `src/gen-ui/components/engines/genui-visual.component.ts`
  (263 lines, inline template at line 77, inline styles at line 101), component spec (23 tests),
  wiring spec `src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts` (4 tests, class queries
  at lines 72-95), palette spec `src/gen-ui/components/genui-palette.spec.ts` (10 tests), story
  `src/stories/gen-ui/genui-visual.stories.ts` (7 exports plus the closing `Dark mode` at line 112),
  export at `src/gen-ui/index.ts:41`.
- Roadmap notes for both rows: no `.html`, `.scss`, `theme.ts`, README, `@Dynamic()` or
  `IDecafComponent`; recovery off-palette hex `#9a6700` (lines 271, 285, 325, 381), `#cf222e`
  (331, 376) and `#d4a72c` (270) plus an `rgb(212 167 44 / 14%)` fallback (324); gen-ui off-palette
  hex `#b42318` (126); `saaskit: none`.
- Planner assignment applied to the shared roadmap: rows 7 and 8 are
  `in spec entry-component-contract-port-recovery-card-genui-visual` in the parent `roadmap.md`
  (status and spec column) and in `evidence/inventory.tsv` (status column). Row 9 stays `pending`.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessRecoveryCard`, `harness-recovery-card`, `GenuiVisual` and `genui-visual` across `src/` and
  `tests/`: 0 matches.
- Conclusion: no counterpart exists there, so there is no partially migrated version to compare;
  the port is contract alignment in this repository. The roadmap records `saaskit: none` for both
  rows.

## Shared-checkout note

The planning run happened while the rows 4-6 slices were in flight in the same checkout. The
scoped unit command selects only this spec's files, so they were measured on the working tree at
the time; the planner changed nothing outside the spec folder and the two roadmap rows.

## Baseline gates at the planning tree (HEAD `a160d1df`)

Run one at a time; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-recovery-card*.spec.ts' --include='**/genui-visual*.spec.ts' --include='**/genui-palette.spec.ts'` | 6 files, 58 tests passed; 4.14 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 80 pending, 3 done, 5 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-recovery-card-genui-visual/check-recovery-genui-contract.mjs` | `check-recovery-genui-contract: rows 7 and 8 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-recovery-genui-contract.mjs --contract` | expected RED before the implementation - 4 errors: both flat files still in place and neither folder exists |
| Plan validator | `python3 <spec-lean>/scripts/validate_plan.py .../plan.md` | `0 error(s), 0 warning(s)` |
| Checks validator | `python3 <spec-lean>/scripts/validate_checks.py .../checks.md` | `0 error(s), 0 warning(s)` |

Scoped lib unit files: `harness-recovery-card.component.spec.ts` (15 tests),
`harness-recovery-card.stories.spec.ts` (3 tests), `genui-visual.component.spec.ts` (23 tests),
`genui-visual-wiring.spec.ts` (4 tests), `genui-palette.spec.ts` (10 tests, one row per gen-ui
component with a stylesheet) and `genui-visual.stories.spec.ts` (3 tests). No `src/app` spec is
affected, so the app suite is not a baseline gate of this spec.

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/harness-recovery-card*.spec.ts' --include='**/genui-visual*.spec.ts' --include='**/genui-palette.spec.ts'` | 6 files green; the palette spec grows by the visual row |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 5 | Contract (state) | `node .../check-recovery-genui-contract.mjs` | `rows 7 and 8 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node .../check-recovery-genui-contract.mjs --contract` | exit 0 after the implementation |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Delivered on 2026-12-16 by the implementer run; HEAD after three slice commits (`d22474b6` S1,
`ee9a48af` S2, `39071c4e` S3) plus the `dc22275` cleanup that removes the flat paths the
path-scoped slice commits left behind. Gates run one at a time in the order below.

| # | Gate | Command | Result at the delivered HEAD |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/harness-recovery-card*.spec.ts' --include='**/genui-visual*.spec.ts' --include='**/genui-palette.spec.ts'` | `Test Files 6 passed (6)` / `Tests 59 passed (59)` (recovery card 15, recovery story 3, visual 23, visual wiring 4, palette 11, visual story 3), exit 0 |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-recovery-card-genui-visual/check-recovery-genui-contract.mjs` | `check-recovery-genui-contract: rows 7 and 8 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node workdocs/ai/specs/features/entry-component-contract-port-recovery-card-genui-visual/check-recovery-genui-contract.mjs --contract` | `check-recovery-genui-contract: rows 7 and 8 assigned to this spec, contract green`, exit 0 |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 78 pending, 3 done, 7 in spec, 37 excluded`, exit 0 |

The backlog counts differ from the planning baseline (`80 pending`, `5 in spec`) because the rows
4-6 slices advanced in the shared checkout while this spec was built; the gate's row-7/8 assertions
are the ones this spec owns and both contract modes exit 0.

Visual check (prose only, per `POLICY.md` 2026-12-16; no PNG produced or stored): the Storybook dev
server already running in this checkout rendered `Components/Harness/Recovery Card` and
`Components/Gen UI/Visual` in light and dark. The recovery card shows the six-row default view,
crash-loop note and chip, selection limit, earlier runs, busy lockout and error alert; both
`Dark mode` stories enter dark, set `dcf-palette-dark` on the component host and expose the
in-canvas toggle; the visual renders the sandboxed `allow-scripts` frame in light and dark and its
invalid story renders the localized `role="alert"` rejection with no iframe. The dev server was
started before the folder moves, so its console still logs the two pre-move module URLs as 404 until
that server restarts; the stories render from the new modules (asserted by the classes and by the
green specs). The `navigate-to` CSP console entries come from the unchanged
`visual-document.ts` document, not from this port.
