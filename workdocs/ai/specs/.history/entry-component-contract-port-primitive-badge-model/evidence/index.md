# Evidence index — entry component contract port, primitives slice: badge and model

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`dee91418f5c6e20bacaaaa587503e409ababd522`. The planning tree carries changes by the sibling lanes
to the shared `roadmap.md` and `evidence/inventory.tsv` (rows 18/19 and 46/47 flipped to
`in spec`); no source file outside `workdocs/ai/specs/` is modified by any lane at the time of this
run, so the baselines below are measured against the committed source tree plus those `workdocs/`
writes.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "eh pra seguir com a spec, só saia se
eu pedir explicitamente, e a cada entrega me passe a lista dos componentes a checar, com o link dos
stories. passa a lista e segue a spec, 4 lanes por vez".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the mechanical contract gate plus
deterministic specs and the recorded gate commands. A visual check may be noted narratively in
`REPORT.md` without a PNG. The new contract gate fails if an image file appears under this spec
folder.

## Chosen rows

- Roadmap row 95: `PrimitiveBadgeComponent` (`ngx-decaf-primitive-badge`), added 2026-12-07 in
  `d87bfc0a`, entry `primitives`.
- Roadmap row 96: `PrimitiveModelComponent` (`ngx-decaf-primitive-model`), added 2026-12-07 in
  `d87bfc0a`, entry `primitives`.
- Both rows are already recorded as `in spec entry-component-contract-port-primitive-badge-model`
  in the parent `roadmap.md` (status and spec column) and in `evidence/inventory.tsv` (status
  column). This spec never edits those files; the orchestrator folds the close into them. Rows 94
  and 97 stay outside this spec.
- The orchestrator bound both rows to this lane explicitly ("rows 95 and 96 are already assigned
  ... plan both, sequentially inside your lane (two slices of one spec) even if they share a
  file"), which overrides the series rule of taking the second row only when no file is shared;
  the shared files are the entry barrel and the story, not a component file.

## Re-verification against the code (audit of 2026-12-16)

Badge artifact by artifact:

| Contract artifact | State at the base commit | Gap |
| --- | --- | --- |
| `<name>.component.ts` | `src/primitives/primitive-badge.component.ts` (97 lines); inline `template` at 24-31; inline `styles` at 32-77 | inline template/styles, `@Input` only |
| `<name>.component.html` | absent | no html |
| `<name>.component.scss` | absent | no scss |
| `theme.ts` | absent; classes live in the inline styles | no theme.ts |
| `<name>.component.spec.ts` | absent | no spec |
| `README.md` | absent (the entry README documents the component in its table) | no component README |
| `@Dynamic()` / base | none; `@Input` at 84/90/96 | no `@Dynamic`, no `IDecafComponent`/base |
| off-palette hex | `#f3f4f6`, `#374151`, `#dbeafe`, `#1d4ed8`, `#dcfce7`, `#15803d`, `#fef3c7`, `#b45309`, `#fee2e2`, `#b91c1c`, `#f3f4f6`, `#6b7280` | off-palette hex gap confirmed |
| story | `src/stories/primitives/primitives.stories.ts` covers the badge (`Badge tones` at 88, tags at 94/109-110) and ends with `Dark mode` at 119 | none |

Model artifact by artifact:

| Contract artifact | State at the base commit | Gap |
| --- | --- | --- |
| `<name>.component.ts` | `src/primitives/primitive-model.component.ts` (135 lines); inline `template` at 33-53; inline `styles` at 54-67; `@Input` at 74-92; `ngOnChanges` at 114 | inline template/styles, `@Input`, `ngOnChanges` |
| `<name>.component.html` | absent | no html |
| `<name>.component.scss` | absent | no scss |
| `theme.ts` | absent; the divider style is inline at 59-65 | no theme.ts |
| `<name>.component.spec.ts` | `src/primitives/primitive-model.component.spec.ts` (51 lines, 2 empty-state tests) | spec exists but proves only the empty label |
| `README.md` | absent (the entry README documents the component in its table) | no component README |
| `@Dynamic()` / base | none | no `@Dynamic`, no `IDecafComponent`/base |
| off-palette hex | `#e5e7eb` at 64 | off-palette hex gap confirmed |
| story | `src/stories/primitives/primitives.stories.ts` names `PrimitiveModelComponent` at 45 and covers `Default`/`Empty` with `Dark mode` at 119 | **audit note "no story" is stale** (see below) |
| projection | `field-projection.ts` at 83-123; `types.ts` at 15/27/50/72/100 | none - stays byte-identical |

Conclusion: both rows are not complete; the six-artifact contract, the signals conversion and the
palette rebuild are the remaining work. Neither component is "already resolved".

### Gap correction

- Row 96 gap list says `no story`. Re-verified: `src/stories/primitives/primitives.stories.ts`
  (last moved by `77cf7bc8`, 2026-12-16 10:51 -0300) has
  `const meta: Meta<PrimitiveModelComponent>` with title `Libraries/Primitives/Model` (44-56),
  `Default` (59), `Empty` (66) and `Dark mode` (119). The audit note is stale - most likely the
  audit matched the tag literal, and the model story names the class, not the tag. No story work is
  planned; C10 only checks that it still resolves both components after the move.
- Row 95 gap list is correct except that the story already exists (the audit did not list `no
  story` for the badge).
- Both rows also violate component-skill rules the audit does not check: `@Input`-only and,
  for the model, `ngOnChanges` (signals API rule), and the inline `template`/`styles` metadata.
  They are folded into the port because the files are rewritten anyway (flagged in `REPORT.md`).

## `saaskit/angular` reference check

`/home/demerson/development/saaskit/angular/src/primitives` does not exist (checked 2026-12-16), so
there is no counterpart to inspect or carry over; the roadmap records `saaskit: none` for both
rows. The upstream `for-angular` checkout resolves to this same repository tree, so there is no
partial migration elsewhere.

## Baseline gates at the planning tree

Run one at a time from the repository root; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped lib unit | `npm run test:fast -- --include='**/primitive-model.component.spec.ts'` | `✓ for-angular-app src/primitives/primitive-model.component.spec.ts (2 tests) 55ms` · `Test Files 1 passed (1)` · `Tests 2 passed (2)` · `Duration 739ms (transform 55ms, setup 185ms, import 66ms, tests 55ms, environment 311ms)` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics printed |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics printed |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-primitive-badge-model/check-primitive-badge-model-contract.mjs` | `check-primitive-badge-model-contract: rows 95-96 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-primitive-badge-model-contract.mjs --contract` | expected RED before the implementation - 19 errors (flat files still present, folders/theme/README missing, barrel on the flat paths) |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-primitive-badge-model --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-primitive-badge-model --root .` | 0 error(s), 0 warning(s), exit 0 |

The app suite is not a baseline for this change: no file under `src/app` imports
`@decaf-ts/for-angular/primitives` (grep 2026-12-16; the only importer is the story).

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/primitive-badge.component.spec.ts' --include='**/primitive-model.component.spec.ts'` | 2 files, all tests passed |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics printed |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics printed |
| 5 | Contract (state) | `node .../check-primitive-badge-model-contract.mjs` | `rows 95-96 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node .../check-primitive-badge-model-contract.mjs --contract` | exit 0 after the implementation |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows`, exit 0 |

## Implementation evidence (filled by the implementer at delivery)

Implementation run: 2026-12-16, worktree `.claude/worktrees/eccp-wave2`, branch
`spec/entry-component-contract-port-program`. Commits: `098955c` (S1 badge), S2 in the closing
commit of this lane. Every command ran from the worktree root, one heavy job at a time; the
charts/agent/files lanes share this worktree, so the scoped run was retried when their in-progress
files transiently failed to compile (the final outputs below are from a clean compile).

Pin (kept, unweakened): the two empty-state tests are byte-identical to the base file — `diff` of
each `it(...)` block between `HEAD:src/primitives/primitive-model.component.spec.ts` and the moved
folder spec prints `IDENTICAL` for both.

| # | Gate | Command | Result at the delivery HEAD |
| --- | --- | --- | --- |
| 0 | Pin at base | `npm run test:fast -- --include='**/primitive-model.component.spec.ts'` | `✓ for-angular-app src/primitives/primitive-model.component.spec.ts (2 tests) 47ms` · `Tests 2 passed (2)` |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/primitive-badge.component.spec.ts' --include='**/primitive-model.component.spec.ts'` | `✓ for-angular-app src/primitives/primitive-badge/primitive-badge.component.spec.ts (6 tests) 52ms` · `✓ for-angular-app src/primitives/primitive-model/primitive-model.component.spec.ts (11 tests) 124ms` · `Test Files 2 passed (2)` · `Tests 17 passed (17)` |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics printed |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics printed |
| 5 | Contract (state) | `node .../check-primitive-badge-model-contract.mjs` | `check-primitive-badge-model-contract: rows 95-96 assigned to this spec`, exit 0 |
| 6 | Contract (gate) | `node .../check-primitive-badge-model-contract.mjs --contract` | `check-primitive-badge-model-contract: rows 95-96 assigned to this spec, contract green`, exit 0 |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded`, exit 0 |

No screenshot, PNG or capture file was produced, stored or indexed (`POLICY.md`, 2026-12-16).
`roadmap.md` and `evidence/inventory.tsv` were not edited by this lane.
