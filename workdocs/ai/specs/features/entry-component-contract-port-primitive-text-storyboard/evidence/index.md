# Evidence index — entry component contract port, primitive text and storyboard tutorial

Planner run: 2026-12-17, branch `newForAngularMigrations`, base commit `89c017af`. The planning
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

- Roadmap row 99: `PrimitiveTextComponent` (`ngx-decaf-primitive-text`), added 2026-12-07 in
  `d87bfc0a`, entry `primitives`.
- Roadmap row 137: `DcfStoryboardTutorialComponent` (`ngx-decaf-storyboard-tutorial`), added
  2026-09-28 in `18d8c137`, entry `storyboard`.
- Both rows are already recorded as `in spec entry-component-contract-port-primitive-text-storyboard`
  in the parent `roadmap.md` (status and spec column) and in `evidence/inventory.tsv` (status
  column). This spec never edits those files; the orchestrator folds the close into them. Rows 98
  (`done dfdd8c1f`) and 138 (`excluded`) stay outside this spec.
- The dispatch bound both rows to this lane explicitly, as two slices of one spec, primitive text
  first.

## Re-verification against the code (audit of 2026-12-17)

Primitive text artifact by artifact:

| Contract artifact | State at the base commit | Gap |
| --- | --- | --- |
| `<name>.component.ts` | `src/primitives/primitive-text.component.ts` (106 lines); inline `template` at 24-36; inline `styles` at 38-79; `@Input` at 87/93/99/105 | inline template/styles, `@Input` only |
| `<name>.component.html` | absent | no html |
| `<name>.component.scss` | absent; `:host { display: block; }` lives inline at 40-42 | no scss |
| `theme.ts` | absent; the label, value, strong and tone rules live in the inline styles at 43-78 | no theme.ts |
| `<name>.component.spec.ts` | absent | no spec |
| `README.md` | absent (the entry README documents the component in its table, line 23) | no component README |
| `@Dynamic()` / base | none | no `@Dynamic`, no `IDecafComponent`/base |
| off-palette hex | `#6b7280` at 51/77, `#2563eb` at 65, `#15803d` at 68, `#b45309` at 71, `#b91c1c` at 74 | palette gap confirmed |
| story | `src/stories/primitives/primitives.stories.ts` covers the text primitive in `TextTones` (71-86) and has a `Dark mode` entry (119-141) | none |
| model consumer | `src/primitives/primitive-model/primitive-model.component.ts:22` imports the flat module; its template uses the component at `primitive-model.component.html:17` and `:21`; its spec queries `.dcf-primitive-text__value` (67, 169) | import path follows the move; the hook must stay |

Storyboard tutorial artifact by artifact:

| Contract artifact | State at the base commit | Gap |
| --- | --- | --- |
| `<name>.component.ts` | `src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.ts` with `@Dynamic()` (81), `IDecafComponent` (92), selector/templateUrl/styleUrl (84-86) | none |
| `<name>.component.html` | present | none |
| `<name>.component.scss` | present (276 lines); off-palette hex `#111827` at 223/275, `#5b2ecc` at 265, `#030712` at 270, `#f3f4f6` at 274 | off-palette fallbacks (three gray hexes redundant; `#5b2ecc` is the sanctioned primary fallback) |
| `theme.ts` | present (hook class map, `as const satisfies`) | none |
| specs | five specs present; `storyboard-tutorial.component.spec.ts` has 51 tests | none |
| `README.md` | present; Specs and story at 118-124, Gotchas at 97-116 | needs the dark entry and the palette rule recorded |
| story | `src/stories/storyboard/storyboard-tutorial.stories.ts` (982 lines; meta at 772-796, matrix at 747-770, 18 story exports at 800-982) | no closing `Dark mode` story |
| app consumer | `src/app/pages/storyboard/storyboard.page.ts` renders the entry; no code change is required by a stylesheet fallback or a story | none |

Conclusion: neither row is complete; the text six-artifact contract, signals conversion and spec
and the storyboard palette cleanup plus dark story are the remaining work. Neither component is
"already resolved".

## Consumer and reference check

- The only importer of `@decaf-ts/for-angular/primitives` outside the entry is
  `src/stories/primitives/primitives.stories.ts:13-18` (grep 2026-12-17). No file under `src/app`
  imports the primitives entry, so the app suite is not a gate for the text change.
- `PrimitiveModelComponent` composes the text primitive (`primitive-model.component.ts:22`,
  imports array at 39); its 11-test spec is the pin. Its spec, template and body stay
  byte-identical; only the one import line changes.
- `/home/demerson/development/saaskit/angular/src/primitives` does not exist (checked 2026-12-17),
  so the primitives row has no counterpart; the roadmap records `saaskit: none`.
- The storyboard counterpart `/home/demerson/development/saaskit/angular/src/storyboard/components/storyboard-tutorial/`
  carries the same four hexes (SCSS 223/265/270/274/275) and no dark story (checked 2026-12-17), so
  there is no partial migration to carry over.
- Stylesheet tokens: grays are Tailwind runtime tokens (`var(--color-gray-*)`, used by the
  component SCSS already); `#5b2ecc` is `--color-primary` in `src/assets/tailwind.theme.css:24`
  and the local fallback the component skill sanctions.

## Baseline gates at the planning tree

Run one at a time from the repository root; the scoped commands are the ones `checks.md` names.

| Gate | Command | Result |
| --- | --- | --- |
| Pin (model + tutorial) | `npm run test:fast -- --include='**/primitive-model.component.spec.ts' --include='**/storyboard-tutorial.component.spec.ts'` | `✓ for-angular-app src/primitives/primitive-model/primitive-model.component.spec.ts (11 tests)` · `✓ for-angular-app src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.spec.ts (51 tests)` · `Test Files 2 passed (2)` · `Tests 62 passed (62)` · `Duration 2.78s` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no output, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no output, exit 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 0 pending, 78 done, 10 in spec, 37 excluded`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-primitive-text-storyboard/check-primitive-text-storyboard-contract.mjs` | `check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec`, exit 0 |
| New spec contract | `node .../check-primitive-text-storyboard-contract.mjs --contract` | expected RED before the implementation - 23 errors (flat text file and missing folder, model import on the flat path, storyboard hexes and missing dark story) |
| Plan validator | `python3 /home/demerson/development/saaskit/utils/ai/skills/spec-lean/scripts/validate_plan.py workdocs/ai/specs/features/entry-component-contract-port-primitive-text-storyboard --root .` | 0 error(s), 0 warning(s), exit 0 |
| Checks validator | `python3 /home/demerson/development/saaskit/utils/ai/skills/spec-lean/scripts/validate_checks.py workdocs/ai/specs/features/entry-component-contract-port-primitive-text-storyboard --root .` | 0 error(s), 0 warning(s), exit 0 |

The app suite is not a baseline for this change: no file under `src/app` imports the primitives
entry, and the storyboard stylesheet/story change affects no app spec.

## Gate and command index

The implementer and the reviewer run each command at the reviewed HEAD and paste its real output
line in the implementation block below. This table is the evidence contract; no screenshot is
produced, stored or indexed.

| # | Gate | Command | Expected result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/primitive-text.component.spec.ts' --include='**/primitive-model.component.spec.ts' --include='**/storyboard-tutorial.component.spec.ts'` | 3 files, all tests passed (text new + model 11 + tutorial 51) |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no output |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no output |
| 5 | New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-primitive-text-storyboard/check-primitive-text-storyboard-contract.mjs` | `rows 99,137 assigned to this spec` |
| 6 | New spec contract | `node .../check-primitive-text-storyboard-contract.mjs --contract` | `rows 99,137 assigned to this spec, contract green` |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | exit 0 |
| 8 | Storybook build | `npm run storybook:build` | `Storybook build completed successfully` |
| 9 | Image absence | covered by gate #6 (the gate fails on any image under the spec folder) | no image stored |

## Implementation at HEAD

Filled by the implementer and the reviewer with the real output of each gate, one heavy job at a
time. No screenshot is produced, stored or indexed.

Implementer run 2026-12-17 (worktree `.claude/worktrees/wave7`, branch `spec/wave7`), slices:
S1 `b3ed8641`, S2 (this commit). One heavy job at a time, in this order:

| # | Gate | Command | Output at HEAD |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/primitive-text.component.spec.ts' --include='**/primitive-model.component.spec.ts' --include='**/storyboard-tutorial.component.spec.ts'` | `✓ for-angular-app src/primitives/primitive-text/primitive-text.component.spec.ts (8 tests)` · `✓ for-angular-app src/primitives/primitive-model/primitive-model.component.spec.ts (11 tests)` · `✓ for-angular-app src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.spec.ts (51 tests)` · `Test Files 3 passed (3)` · `Tests 70 passed (70)` · `Duration 2.88s` |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, `spec types exit 0` |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, `lib types exit 0` |
| 5 | New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-primitive-text-storyboard/check-primitive-text-storyboard-contract.mjs` | `check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec`, exit 0 |
| 6 | New spec contract | `node .../check-primitive-text-storyboard-contract.mjs --contract` | `check-primitive-text-storyboard-contract: rows 99,137 assigned to this spec, contract green`, exit 0 |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 0 pending, 78 done, 10 in spec, 37 excluded`, exit 0 |
| 8 | Storybook build | `npm run storybook:build` | `Storybook build completed successfully`, exit 0 |
| 9 | Image absence | covered by gate #6 (fails on any image under the spec folder) | no image produced, stored or indexed |

S1 intermediate proof (text + model only, one call): `2 passed (2)` files, `19 passed (19)` tests.
The `--contract` mode was red by design after S1 alone (14 remaining errors, all storyboard
palette/story/README) and green after S2. No screenshot was produced, stored or indexed.
