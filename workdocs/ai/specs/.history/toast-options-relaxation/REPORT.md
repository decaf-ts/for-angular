# Report — toast options relaxation (Lane E)

**Base commit:** 99b0fd7f338a691402733d593345a1fd53c3c3e7
(branch `spec/entry-component-contract-port-program`, 2026-12-16; the checkout carries sibling
lanes' uncommitted `roadmap.md`/`evidence/inventory.tsv` and spec-folder edits, which this delivery
never touches)

## Playbook: feature

Route: **spec** (`spec-lean` schema: `plan.md` + `checks.md`, both validators green). The owner
framed the task as wrong behaviour ("ele ta obrigando a passar o objeto completo"), which the
mechanical classification would route to a bug, but the dispatch orders the spec route for this
work explicitly: "**Spec route only.** The owner has ordered that this work never becomes a
`BUG-*.md`/`TICKET-*.md` file". Under the spec route the change adds behaviour the public API does
not have (partial options merged over defaults), so the playbook is `feature`, not `small-fix`:
more than four files are in play once the proofs and the README count, and the reviewer must see
the full task diff.

## Trace

Read in full before planning: `src/lib/utils/NgxToast.ts` (221 lines; constructor 54-56, `inform`
95-97, `show` 106-112, `present` 121-140, `create` 149-181, `getNgxToast` 217-220),
`src/lib/utils/NgxToast.spec.ts` (7 tests, including the `as DecafToastOptions` casts and the
`cssClass` mapping), `src/lib/shared/types.ts` (the re-export block 35-41 and the toast vocabulary
`ToastPosition` 139, `ToastLayout` 146, `ToastColor` 153), `src/lib/shared/constants.ts:592-606`
(`DEFAULT_TOAST_OPTIONS`), `src/lib/engine/NgxRenderingEngine.ts:411-419` (`getToast` override),
`src/app/user-requests/user-request-rendering-context.ts:63-67` (app-side facade),
`src/lib/components/toast/{toast.component.ts,theme.ts,README.md}` (component inputs and the
documented consumer API), `src/lib/public-apis.ts` and `src/lib/shared/index.ts` (barrel chain),
the external declarations `node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts:302`
(`DecafToastOptions`), `.../interfaces/IDecafToast.d.mts` and `.../ui/Rendering.d.mts:47`, and the
story `src/stories/toast.stories.ts` (title `For Angular/Toast`). Call sites traced by grep: only
documented keys are passed by `src/app/handlers/LoginHandler.ts:74`,
`src/app/handlers/RenderProbeHandler.ts:34`, `src/lib/handlers/NgxTransactionHandler.ts:359`
(no options) and `src/tests/TestEngine.ts:113` (no options).

## Decision

Chosen shape: **P2, at the boundary** — one exported `ToastOptions` type in
`src/lib/shared/types.ts` (all keys optional, `duration?: number`, no index signature), accepted by
`NgxToast` (`constructor`, `show`, `create`, `inform`), `getNgxToast` and
`NgxRenderingEngine.getToast`; the existing runtime merge over `DEFAULT_TOAST_OPTIONS` is not
touched. `NgxToast.options` stays `DecafToastOptions` (the external `IDecafToast` requires the
post-merge complete object).

Why it is the smallest sound shape:

- **P1, minimal and local** — widen the parameter lists to `Partial<DecafToastOptions>` inline — is
  disproved by the probe, not by taste: the external type pins `duration` to the literal `3000`, so
  `Partial<>` still rejects `{ duration: 5000 }` (`evidence/repro-output.txt`, line E3). One word
  per parameter, zero files, does not satisfy the request.
- **P3, structural** — relax `DecafToastOptions` where it is declared in `@decaf-ts/ui-decorators`
  and bump the package — is outside the repository: `node_modules` edits are forbidden and a
  package release is another repository's delivery.
- No builder, options class, overload set or second merge layer: the runtime half already merges
  (`NgxToast.ts:55,96,154`), so the diff is a type, three parameter lists and their proofs.

The fix-proposals sub-agent was not dispatched: once P1 is disproved by the probe and P3 lies
outside the repository, only one valid in-repo shape remains, which the playbook records as "one
obvious shape".

DECISION FLAGGED FOR REVIEW: closed `ToastOptions` (no index signature, unknown keys are compile
errors) vs keeping `[key: string]: unknown` for cast-free legacy flexibility — the external type
admits any key and `NgxToast.create` silently drops every key outside its forwarded list
(`NgxToast.ts:155-167`), so a closed type converts that silent drop into a compile error; the cost
is that a consumer object literal carrying an undocumented key stops compiling. Backwards
compatibility for the documented contract is intact: a complete `DecafToastOptions` value (which
carries the external index signature) stays assignable to `ToastOptions`, proved by the
after-probe.

## Throughput

- **Blocking first steps:** none - one slice; the type must exist before the specs can assert
  against it, but that is inside S1.
- **Independent workstreams:** n/a - one implementer, one slice, three product files and one spec
  file, all sequential.
- **Shared mutable state:** none beyond the single shared type file, written once; no parallel
  writer exists in this lane.
- **Smallest safe decomposition:** one implementer and one commit - splitting a type relaxation
  across agents would duplicate the probe runs and create a half-typed surface between commits.

## Baseline gates (real output, planning tree at the base commit)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped tests | `npm run test:fast -- --include='**/NgxToast.spec.ts' --include='**/toast.component.spec.ts'` | 2 spec files, 33 tests passed, 2.73s | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no output (no errors) | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no output (no errors) | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Pre-change probe (expected red) | `npx tsc -p workdocs/ai/specs/features/toast-options-relaxation/evidence/tsconfig.repro.json` | 6 type errors (E1-E5), control lines clean | 2 |
| Post-change probe at base (expected red) | `npx tsc -p workdocs/ai/specs/features/toast-options-relaxation/evidence/tsconfig.after.json` | 5 errors (`ToastOptions` missing, four partial-call rejections) | 2 |
| Plan validator | `validate_plan.py workdocs/ai/specs/features/toast-options-relaxation --root .` | `0 error(s), 0 warning(s)` | 0 |
| Checks validator | `validate_checks.py workdocs/ai/specs/features/toast-options-relaxation --root . --execute` | `0 error(s), 4 warning(s)` (whole-compilation proofs of tsc), Build line green | 0 |

The full suite is not part of the baseline: the change touches shared library code
(`src/lib/shared/types.ts`, `src/lib/utils/NgxToast.ts`, `src/lib/engine/NgxRenderingEngine.ts`),
so per the flow's gates it runs once at the final head after the affected gates pass. Full evidence:
`evidence/REPRO.md`.

## Files to change

5 files (3 product, 1 test, 1 doc):

- `src/lib/shared/types.ts`
- `src/lib/utils/NgxToast.ts`
- `src/lib/engine/NgxRenderingEngine.ts`
- `src/lib/utils/NgxToast.spec.ts`
- `src/lib/components/toast/README.md`

Untouched by design: `DcfToastComponent` and its `theme.ts`, `src/lib/shared/constants.ts`,
`IDecafToast`/`RenderingEngine` (external), the app-side facade
`src/app/user-requests/user-request-rendering-context.ts`, and every other lane's folder
(`src/charts/**`, `src/agent/**`, `src/primitives/**`, `src/files/**`, `src/stories/**`) plus
`roadmap.md`/`evidence/inventory.tsv`.

## Stories for the owner

| Component | Story file | Storybook title |
| --- | --- | --- |
| `NgxToast` / `DcfToastComponent` (`ngx-decaf-toast`) | `src/stories/toast.stories.ts` | `For Angular/Toast` |

Story ids follow the title: `for-angular-toast--default`, `--all-color-variants`,
`--with-action-buttons`, `--danger-with-retry-button`, `--position-top`, `--position-middle`,
`--position-bottom`, `--auto-dismiss`, `--dark-mode`, and the palette/layout variants. The change is
a public type relaxation; no story changes, and no screenshot is produced.

## Frontend complement

Not applicable: no template, stylesheet, layout, token or UI copy changes in this delivery, so no
`prompt-frontend.md` is written. The only UI-adjacent file is the component README (documentation).

## Complexity

**Score: 3** — one new type, three parameter lists, one spec file and one README against a
verification surface of two typecheck probes and one scoped test run; no runtime path, no stored
data, one known trap (the external `duration` literal) that the probes already pin.

## Implementation (implementer, 2026-12-16)

### What was built

S1 as planned, one slice, one commit. The public toast entry points now accept the exported
`ToastOptions` (every member optional, `duration?: number`, no index signature) and the existing
runtime merge over `DEFAULT_TOAST_OPTIONS` is untouched, so a partial object is merged over the
toast defaults and a complete `DecafToastOptions` keeps working.

Data shape: none - the change is a build-time type; no stored or fetched shape is read or written.

### Changed files

- `src/lib/shared/types.ts` - added and exported `ToastOptions` (12 optional keys, `cssClass`
  included, JSDoc in the neighbour style). The existing `DecafToastOptions` re-export is unchanged.
- `src/lib/utils/NgxToast.ts` - `constructor`, `show`, `create`, `inform`, the private `present`
  chain and `getNgxToast` now take `ToastOptions`; `options` stays `DecafToastOptions`. The
  `as DecafToastOptions` casts on calls that now type-check without them were dropped, and
  `create` destructures `cssClass` directly (now a member of the accepted type). Merge logic and
  the forwarded `optionKeys` list are untouched. JSDoc `@param` types updated on every touched
  member.
- `src/lib/engine/NgxRenderingEngine.ts` - `getToast` takes `ToastOptions`; JSDoc updated.
- `src/lib/utils/NgxToast.spec.ts` - added 5 tests (partial override in `show` C1, partial
  override + forced `dark` in `inform` C4, `DEFAULT_TOAST_OPTIONS` untouched + next toast gets
  `3000` C5, factory seeding C3, complete `DecafToastOptions` accepted C6) and dropped the
  `as DecafToastOptions` casts on the `create({ message: 'Created' })` and `cssClass` calls. The
  seven existing tests are kept; none is weakened, renamed or removed.
- `src/lib/components/toast/README.md` - Consumer API now shows the partial example and names
  `ToastOptions` as the accepted parameter type; the `create()` forwarded-keys gotcha names
  `ToastOptions` as the mirror of that list.

Deviations from the plan: none in scope or shape. Two implementation notes:
`NgxToast.present` (private) also had to take `ToastOptions` because `show` forwards into it; the
spec's factory-seeding test (C3) uses the repository's established `?spec-fresh` query-string
import (`src/lib/shared/providers.spec.ts`), because `vi.resetModules()` is forbidden under
`isolate: false` - a first attempt with `resetModules` left the shared engine module re-evaluated
and broke the next test, so it was replaced.

Flagged decisions: none new. The planner's closed-type decision stands as recorded (unknown keys
are compile errors; a complete `DecafToastOptions` stays assignable, proved by the after-probe).

### Proofs (verbatim)

Scoped unit run - `npm run test:fast -- --include='**/NgxToast.spec.ts' --include='**/toast.component.spec.ts'`:

```
 Test Files  2 passed (2)
      Tests  38 passed (38)
   Duration  2.97s
```

Library typecheck - `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`: `TypeScript: No errors found` (exit 0)

Spec typecheck - `npx tsc -p tsconfig.spec.json --noEmit`: `TypeScript: No errors found` (exit 0)

Post-change probe - `npx tsc -p workdocs/ai/specs/features/toast-options-relaxation/evidence/tsconfig.after.json`: `TypeScript: No errors found` (exit 0; it was red with 5 errors at the base, `evidence/after-probe-before.txt`)

Lint - `rtk proxy npm run lint`: `All files pass linting.`

Library build - `npm run build:lib`: `Built Angular Package` ... `Build at: 2026-12-17T02:01:07.349Z - Time: 38543ms` (exit 0). The published declarations carry the type:
`export type { ..., ToastColor, ToastLayout, ToastOptions, ToastPosition, ... }` in
`dist/lib/types/decaf-ts-for-angular.d.ts`, with `type ToastOptions = Partial<{ ... }>`.

Full library suite - `npm run test:fast` (shared-code change, once at the head):

```
 Test Files  1 failed | 569 passed (570)
      Tests  2 failed | 8269 passed | 1 skipped | 1 todo (8273)
   Duration  141.09s
```

The two failures are `tests/package/bundle-isolation.spec.ts` (`./gen-ui` FESM imports
`@decaf-ts/for-angular/charts`, not allowlisted). Pre-existing at the base commit and outside this
lane: `src/gen-ui/sanitize.ts:199` and `src/gen-ui/components/genui-echart/genui-echart.component.ts:24-25`
import the charts entry at HEAD, and the spec's `CROSS_ENTRY_SPECIFIERS` has no `'./gen-ui'` row.
No toast file is involved. Owner ticket opened per the repository governance rule:
`workdocs/ai/artifacts/TICKET-17-12-2026-01-gen-ui-bundle-wall-omits-the-charts-entr.md`.
**DECISION FLAGGED FOR REVIEW:** fixing it was left out of this lane (one-line allowlist row in a
sibling area's spec, needing the owner's call on widening the wall) vs adding the row here; the
lane scope forbids touching sibling entries' contract specs.

Live scenario: the compile probe is the live scenario for a type-only change -
`getNgxToast({ duration: 5000 })`, `toast.show('Saved', { duration: 5000 })`,
`toast.create({ message: 'Saved' })` and `engine.getToast({ duration: 5000 })` all compile with no
cast, and the 12-key `ToastOptions` literal compiles (`evidence/after-probe.ts`, exit 0).

### Documented symbols

- `ToastOptions` (new, JSDoc block) - `src/lib/shared/types.ts`
- `NgxToast` class JSDoc `@param`; constructor; `inform`; `show`; `create`; private `present`; `getNgxToast` - `src/lib/utils/NgxToast.ts`
- `NgxRenderingEngine.getToast` - `src/lib/engine/NgxRenderingEngine.ts`
- `DcfToastComponent` README Consumer API and `create()` forwarded-keys gotcha - `src/lib/components/toast/README.md`

## Tokens

- planner: input 113916, output 59664, cache read 10515858, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 113344, output 32731, cache read 8766069, cache write 0, cost_usd not available (session-usage.py)
- reviewer: input 103689, output 23590, cache read 4667100, cache write 0, cost_usd not available (session-usage.py)
