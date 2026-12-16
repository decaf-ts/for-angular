# Evidence index — entry component contract port, slice 1

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`dad2711617f9e4914e95047d4e16a76f1916a3cc`.

## Inventory and audit

- Command: `git log --diff-filter=A --name-only --format='%h %ad' --date=short` over every
  `*.component.ts` under `src/<entry>/` (excluding `src/lib`, `src/app`, `src/stories`, `src/tests`,
  `src/assets`, `src/theme`, `src/environments`).
- Result: 173 components across 21 secondary entries; newest is
  `HarnessFilePreviewComponent` (2026-12-15, `fada5a6b`), second is
  `HarnessRewindConfirmComponent` (2026-12-13, `d5696a0d`).
- Contract audit: 48 `ported`, 125 `pending`. Full per-row data:
  `evidence/inventory.tsv`; the ordered human view is `../roadmap.md`.
- Gate that re-audits the roadmap and every `ported` row:
  `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs`
  → `check-roadmap: 173 rows, 48 ported, 125 pending`.

## `saaskit/angular` reference check

- Repository: `/home/demerson/development/saaskit/angular` (read-only, HEAD `390a69cb`, 2026-12-10).
- Searched for `HarnessFilePreview`, `harness-file-preview`, `HarnessRewindConfirm`,
  `rewind-confirm`, `harness-provider-manager`, `session-activities` and the feature strings
  `filePreviewKind`, `fork at`, `rw-dialog` across `src/` and `tests/`: no matches.
- Whole-inventory match: every class name in `evidence/inventory.tsv` was searched against the
  reference `export class` declarations. 115 of 173 components have a counterpart there; the two
  chosen for this spec do not.
- Conclusion: neither component exists in the reference consumer, so there is no partially migrated
  counterpart to compare; the port is contract alignment in this repository. The roadmap records
  the counterpart path (`saaskit: <path>` or `saaskit: none`) for every row.

## Baseline gates at `dad27116`

Run one at a time, on a clean tree.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped unit | `npm run test:fast -- --include='**/harness-file-preview*.spec.ts' --include='**/harness-rewind-confirm*.spec.ts'` | 4 files, 45 tests passed; 5.11 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 |

Scoped unit files: `src/harness-ui/workspaces/harness-file-preview.component.spec.ts` (26 tests),
`src/harness-ui/chat/harness-rewind-confirm.component.spec.ts` (12 tests),
`src/stories/harness-ui/harness-file-preview.stories.spec.ts` (3 tests),
`src/stories/harness-ui/harness-rewind-confirm.stories.spec.ts` (4 tests).

## Before/after shots

Saved under `workdocs/ai/reports/entry-component-contract-port-shots/`. PNGs under
`workdocs/ai/reports/` are git-ignored and are never committed. The implementer fills the table
below and keeps it current; each row names the file and what it proves.

| Shot | Component | Palette | Proves |
| --- | --- | --- | --- |
| `before-file-preview-light.png` | file preview | light | current inline-styled markdown parity before the contract change |
| `before-file-preview-dark.png` | file preview | dark | current dark palette before the change |
| `after-file-preview-light.png` | file preview | light | theme.ts conversion keeps the rendered markdown composition in light |
| `after-file-preview-dark.png` | file preview | dark | dark palette still follows the media service after the change |
| `before-rewind-confirm-light.png` | rewind confirm | light | current inline-styled dialog before the change |
| `before-rewind-confirm-dark.png` | rewind confirm | dark | current dialog in dark before the change |
| `after-rewind-confirm-light.png` | rewind confirm | light | theme.ts conversion and library buttons in light |
| `after-rewind-confirm-dark.png` | rewind confirm | dark | dialog in dark after the change |

## Implementation evidence (implementer, at the delivery HEAD)

- Scoped unit:
  `npm run test:fast -- --include='**/harness-file-preview*.spec.ts' --include='**/harness-rewind-confirm*.spec.ts' --include='**/harness-workspace-files-tab*.spec.ts' --include='**/harness-workspaces-page.component.spec.ts'`
  → `Test Files 7 passed (7)` · `Tests 96 passed (96)` in 7.63 s (includes the two workspace
  consumer specs and the stories specs).
- Lint: `rtk proxy npm run lint` → `All files pass linting.` exit 0.
- Spec typecheck: `npx tsc -p tsconfig.spec.json --noEmit` → `TypeScript: No errors found`, exit 0.
- Lib typecheck: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → `TypeScript: No errors found`, exit 0.
- Contract gate: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs --contract`
  → `check-roadmap: 173 rows, 48 ported, 125 pending, contract green`, exit 0.
- Default gate: `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs`
  → `check-roadmap: 173 rows, 48 ported, 125 pending`, exit 0.

All eight shots exist in `workdocs/ai/reports/entry-component-contract-port-shots/`; each was
opened and checked against its row below. The after light/dark file-preview shots show the same
markdown composition as the before pair (headings, inline code, list markers, quote rule, fenced
code surface), and the after dark rewind shot shows the dialog on a dark surface instead of the
previous white card, proving the palette conversion.
