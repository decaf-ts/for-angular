# Evidence index — entry component contract port, primitives slice: stack and surface

Planner run: 2026-12-17, branch `newForAngularMigrations`, base commit `abba34bc`. The planning
tree carries changes by the sibling lanes to the shared `roadmap.md` and `evidence/inventory.tsv`;
no source file outside `workdocs/ai/specs/` is modified by any lane at the time of this run, so the
baselines below are measured against the committed source tree plus those `workdocs/` writes.

Program roadmap (series guide): `workdocs/ai/specs/features/entry-component-contract-port-program/`.
Owner decision (verbatim, as relayed with this planning task): "pode adicionar __pycache__ ao
ignore, segue com a spec, so para quando entregar tudo agora (DA SPEC DOS COMPONENTS, nada de
ticket e bug - uma ressalva pra o que fala das dependencias que tem que ir pra peer). 4 lanes".

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the mechanical contract gate plus
deterministic specs and the recorded gate commands. A visual check may be noted narratively in
`REPORT.md` without a PNG. The contract gate fails if an image file appears under this spec folder.

## Chosen rows

- Roadmap row 97: `PrimitiveStackComponent` (`ngx-decaf-primitive-stack`), added 2026-12-07 in
  `d87bfc0a`, entry `primitives`.
- Roadmap row 98: `PrimitiveSurfaceComponent` (`ngx-decaf-primitive-surface`), added 2026-12-07 in
  `d87bfc0a`, entry `primitives`.
- Both rows are already recorded as `in spec entry-component-contract-port-primitive-stack-surface`
  in the parent `roadmap.md` (status and spec column) and in `evidence/inventory.tsv` (status
  column). This spec never edits those files; the orchestrator folds the close into them. Rows 96
  (`done 497268fc`) and 99 (`pending`) stay outside this spec.
- The dispatch bound both rows to this lane explicitly, as two slices of one spec, stack first.

## Re-verification against the code (audit of 2026-12-17)

Stack artifact by artifact:

| Contract artifact | State at the base commit | Gap |
| --- | --- | --- |
| `<name>.component.ts` | `src/primitives/primitive-stack.component.ts` (81 lines); inline `template` at 26-37; inline `styles` at 38-48 | inline template/styles, `@Input` only |
| `<name>.component.html` | absent | no html |
| `<name>.component.scss` | absent | no scss |
| `theme.ts` | absent; the flex layout lives in the inline styles at 43-46 | no theme.ts |
| `<name>.component.spec.ts` | absent | no spec |
| `README.md` | absent (the entry README documents the component in its table, line 25) | no component README |
| `@Dynamic()` / base | none; `@Input` at 55/61/67/73/79 | no `@Dynamic`, no `IDecafComponent`/base |
| off-palette hex | none | palette gap clean |
| story | `src/stories/primitives/primitives.stories.ts` covers the stack (`Surface and stack` at 103-116, `Dark mode` at 119-141, `Badge tones` at 88-100) | none |
| model consumer | `src/primitives/primitive-model/primitive-model.component.ts:20` imports the flat module | import path follows the move |

Surface artifact by artifact:

| Contract artifact | State at the base commit | Gap |
| --- | --- | --- |
| `<name>.component.ts` | `src/primitives/primitive-surface.component.ts` (102 lines); inline `template` at 27-43; inline `styles` at 44-81; `@Input` at 88/94/100 | inline template/styles, `@Input` only |
| `<name>.component.html` | absent | no html |
| `<name>.component.scss` | absent | no scss |
| `theme.ts` | absent; the surface, header, title, subtitle and tone rules live in the inline styles | no theme.ts |
| `<name>.component.spec.ts` | absent | no spec |
| `README.md` | absent (the entry README documents the component in its table, line 26) | no component README |
| `@Dynamic()` / base | none | no `@Dynamic`, no `IDecafComponent`/base |
| off-palette hex | `#e5e7eb` at 52, `#ffffff` at 54, `#111827` at 55, `#bfdbfe` at 58, `#f8fbff` at 59, `#f9fafb` at 62, `#6b7280` at 77 | off-palette hex gap confirmed |
| story | covered by `Surface and stack` (107-112) and `Dark mode` (132-136) | none |
| model consumer | `src/primitives/primitive-model/primitive-model.component.ts:21` imports the flat module; its template uses `[title]`, `[subtitle]`, `[tone]` (`primitive-model.component.html:1-7`) | import path follows the move; the model spec queries `.dcf-primitive-surface__title`/`__subtitle` (203-204, 257) |

Conclusion: both rows are not complete; the six-artifact contract, the signals conversion, the
palette rebuild (surface) and the missing specs are the remaining work. Neither component is
"already resolved".

## Consumer and reference check

- The only importer of `@decaf-ts/for-angular/primitives` outside the entry is
  `src/stories/primitives/primitives.stories.ts:18` (grep 2026-12-17). No file under `src/app`
  imports the entry, so the app suite is not a gate for this change.
- `PrimitiveModelComponent` composes the stack and the surface
  (`primitive-model.component.ts:20-21`); its 11-test spec is the pin. Its spec file, template and
  body stay byte-identical; only the two import lines change.
- `/home/demerson/development/saaskit/angular/src/primitives` does not exist (checked 2026-12-17),
  so there is no counterpart to inspect or carry over; the roadmap records `saaskit: none` for
  both rows.

## Baseline gates at the planning tree

Run one at a time from the repository root; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Pin (model spec) | `npm run test:fast -- --include='**/primitive-model.component.spec.ts'` | `✓ for-angular-app src/primitives/primitive-model/primitive-model.component.spec.ts (11 tests) 119ms` · `Test Files 1 passed (1)` · `Tests 11 passed (11)` · `Duration 2.71s` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-primitive-stack-surface/check-primitive-stack-surface-contract.mjs` | `check-primitive-stack-surface-contract: rows 97-98 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-primitive-stack-surface-contract.mjs --contract` | expected RED before the implementation - 22 errors (flat files still present, folders/theme/README missing, barrel and model imports on the flat paths) |
| Plan validator | `python3 /home/demerson/development/saaskit/utils/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-primitive-stack-surface --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 /home/demerson/development/saaskit/utils/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-primitive-stack-surface --root .` | 0 error(s), 0 warning(s), exit 0 |

The app suite is not a baseline for this change: no file under `src/app` imports
`@decaf-ts/for-angular/primitives` (grep 2026-12-17).

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/primitive-stack.component.spec.ts' --include='**/primitive-surface.component.spec.ts' --include='**/primitive-model.component.spec.ts'` | 3 files, all tests passed |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, `TypeScript: No errors found` |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, `TypeScript: No errors found` |
| 5 | New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-primitive-stack-surface/check-primitive-stack-surface-contract.mjs` | `rows 97-98 assigned to this spec` |
| 6 | New spec contract | `node .../check-primitive-stack-surface-contract.mjs --contract` | `rows 97-98 assigned to this spec, contract green` |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | exit 0 |
| 8 | Image absence | covered by gate #6 (the gate fails on any image under the spec folder) | no image stored |

## Implementation at HEAD (2026-12-17)

S1 committed `83f999dd`, S2 in the slice-2 commit. Every command ran from the worktree root,
one heavy job at a time.

| # | Gate | Real output | Exit |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `✓ for-angular-app src/primitives/primitive-stack/primitive-stack.component.spec.ts (7 tests)` · `✓ .../primitive-surface/primitive-surface.component.spec.ts (6 tests)` · `✓ .../primitive-model/primitive-model.component.spec.ts (11 tests)` · `Test Files 3 passed (3)` · `Tests 24 passed (24)` · `Duration 2.61s` | 0 |
| 2 | Lint (`rtk proxy npm run lint`) | `All files pass linting.` | 0 |
| 3 | Spec typecheck (`npx tsc -p tsconfig.spec.json --noEmit`) | no output (no errors) | 0 |
| 4 | Lib typecheck (`npx tsc -p tsconfig.lib.json --noEmit --sourceMap`) | no output (no errors) | 0 |
| 5 | New spec state | `check-primitive-stack-surface-contract: rows 97-98 assigned to this spec` | 0 |
| 6 | New spec contract | `check-primitive-stack-surface-contract: rows 97-98 assigned to this spec, contract green` | 0 |
| 7 | Parent roadmap | `check-roadmap: 173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded` | 0 |
| 8 | Image absence | gate #6 green (no image under the spec folder) | 0 |

Baseline note: lint, both typechecks and the roadmap gate were green at the planning tree; only
the pin was re-run as the base record and the scoped run above is the post-change measurement.
No screenshot was produced, stored or indexed.
