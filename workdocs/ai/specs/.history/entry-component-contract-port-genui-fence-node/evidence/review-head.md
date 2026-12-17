# Review evidence — gen-ui fence and node

Reviewed head: `4527434e` (product diff `7584bbe^..4e95306`, base `77eab7e6`).
Reviewer: skt-teams reviewer, 2026-12-16. Read-only on product code.

## Gate commands and results at the reviewed head

| Gate | Command | Result |
| --- | --- | --- |
| Scoped unit | `npm run test:fast -- --include='**/genui-fence*.spec.ts' --include='**/genui-node*.spec.ts' --include='**/genui-visual-wiring*.spec.ts' --include='**/genui-palette.spec.ts'` | 6 files / 60 tests passed, exit 0 (fence 14, node 18, fence story 3, node story 3, visual wiring 4, palette 18) |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec types | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib types | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Contract state | `node workdocs/ai/specs/features/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs` | `rows 119 and 120 assigned to this spec`, exit 0 |
| Contract gate | same `--contract` | `rows 119 and 120 assigned to this spec, contract green`, exit 0 |
| Roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded`, exit 0 |
| Gated-class merge | `npm run test:fast -- --include='**/genui-block*.spec.ts'` | 2 files / 19 tests passed, exit 0 (the gated-root assertions at `genui-block.component.spec.ts:269,277` pass, so `[class]` and `[class.genui-node--gated]` merge) |

## Contract shape verified in the tree

- Fence theme slots `genui-fence`, `genui-fence__text`, `genui-fence__panel`,
  `genui-fence__fallback`; node slots `genui-node`, `genui-node__gate`, `genui-fallback`; both
  byte-equal to the frozen list, both `@Dynamic()` + `IDecafComponent` + media dark effect.
- Folder READMEs present with What it is / Consumer API / behavior / class hooks / Gotchas / Spec.
- Fence spec 7 -> 14, node spec 10 -> 18, fence story spec 3, new node story + 3-test spec with
  light and `Dark mode` entries; both `styleUrl`, no `styleUrls`.
- Zero hex outside `#fff` in both folders; `donutGradient` token-based with `datum.color` still
  winning. No `src/lib` relative imports in production files; no `ChangeDetectionStrategy`.

## Blocking finding

`src/gen-ui/components/genui-node/genui-node.component.scss:57,60,189-200,1036` — the status
conversion maps light-palette text to the saturated core tokens (`--dcf-color-success` `#00bfa5`,
`--dcf-color-warning` `#ffa420`, `src/assets/theme/variables.scss:35,40`). Measured WCAG contrast
(old -> new):

- badge success `#166534` on `#dcfce7` 6.49 -> `#00bfa5` on 20% tint 1.94 (dark 6.49 -> 4.39)
- badge warn `#92400e` on `#fef3c7` 6.37 -> `#ffa420` on 20% tint 1.73 (dark 6.37 -> 4.96)
- badge danger `#991b1b` on `#fee2e2` 6.80 -> `#dc2626` on 20% tint 3.53 (dark 6.80 -> 2.71)
- text/quiz tone success `#16a34a` 3.30 -> `#00bfa5` 2.33 on white

## Commit hygiene (notes, not blockers)

- `7584bbe`: 6 fence-folder files only.
- `aa62eb6`: 6 node-folder files + 2 node story files + hook-staged `graphify-out/` (2 files).
- `4e95306`: `graphify-out/` (2 files) + spec `REPORT.md` + `evidence/index.md` only.
- `src/gen-ui/README.md` +23 landed in `8c4544cd` (action-provenance evidence commit), interleaved
  between S2 and S3; the fence/node text is present at head. S3's message claims it, its diff does
  not contain it.
- `plan.md`, `checks.md`, `check-genui-fence-node-contract.mjs` and `prompt-frontend.md` are
  untracked at head (`git ls-files` lists only `REPORT.md` and `evidence/index.md`).
