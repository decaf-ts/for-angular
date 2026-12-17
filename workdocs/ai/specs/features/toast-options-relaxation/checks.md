# Toast options relaxation checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit: `npm run test:fast -- --include='**/NgxToast.spec.ts' --include='**/toast.component.spec.ts'`
Plan: `workdocs/ai/specs/features/toast-options-relaxation/plan.md`

10 checks in 1 slice · 1 one-way door · 0 open, of which 0 block

## Checks

### S1 - partial toast options, merged over the toast defaults

**C1** - `show('Saved', { duration: 5000 })` creates the toast with `duration: 5000` plus the defaults `position: 'top'` and `animated: true` (AC 1)
Proof: run unit | ✓ for-angular-app src/lib/utils/NgxToast.spec.ts

**C2** - `create({ message: 'Saved' })` reaches the component with `message: 'Saved'`, `duration: 3000`, `position: 'top'` and `animated: true`, with no `as DecafToastOptions` cast on the call (AC 2)
Proof: run unit | ✓ for-angular-app src/lib/utils/NgxToast.spec.ts

**C3** - `getNgxToast({ duration: 5000 })` as the first factory call seeds the singleton `options` with `duration: 5000`, `position: 'top'` and `animated: true` (AC 3)
Proof: run unit | ✓ for-angular-app src/lib/utils/NgxToast.spec.ts

**C4** - `inform('Saved', { duration: 5000 })` creates the toast with `duration: 5000` and `color: 'dark'` (AC 4)
Proof: run unit | ✓ for-angular-app src/lib/utils/NgxToast.spec.ts

**C5** - After a creation with `duration: 5000`, `DEFAULT_TOAST_OPTIONS` is unchanged (`{ duration: 3000, position: 'top', animated: true }`) and the next creation without `duration` receives `3000` (AC 5)
Proof: run unit | ✓ for-angular-app src/lib/utils/NgxToast.spec.ts

**C6** - A complete `DecafToastOptions` object is accepted by `show` and its values reach the component; every own key of a 12-key `ToastOptions` literal compiles (AC 6)
Proof: run unit | ✓ for-angular-app src/lib/utils/NgxToast.spec.ts
Proof: `npx tsc -p workdocs/ai/specs/features/toast-options-relaxation/evidence/tsconfig.after.json`

**C7** - The legacy `cssClass` key is accepted by `show`/`create` and maps to the component `className` input (AC 7)
Proof: run unit | ✓ for-angular-app src/lib/utils/NgxToast.spec.ts

**C8** - The public surface accepts a partial object with no cast: `{ duration: 5000 }`, `{ message: 'Saved' }`, the legacy `cssClass`, a complete `DecafToastOptions`, and all twelve `ToastOptions` members compile against `NgxToast`, `getNgxToast` and `NgxRenderingEngine.getToast` (AC 8)
Proof: `npx tsc -p workdocs/ai/specs/features/toast-options-relaxation/evidence/tsconfig.after.json`

**C9** - The library still satisfies the external contracts: `NgxToast implements IDecafToast` (`options: DecafToastOptions`, `create` and `show`) and `NgxRenderingEngine` overrides `RenderingEngine.getToast`, green under both typechecks (AC 9)
Proof: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Proof: `npx tsc -p tsconfig.spec.json --noEmit`

**C10** - The toast README Consumer API shows a partial-options example and names `ToastOptions` as the accepted parameter type (AC 10)
Proof: walk - open `src/lib/components/toast/README.md` and read the Consumer API example and the named type

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| relaxed entry points (6) | `NgxToast` constructor C3 · `show` C1 · `create` C2 · `inform` C4 · `getNgxToast` C3 · `NgxRenderingEngine.getToast` C8 | - |
| entry point kept complete (1) | `NgxToast.options` C9 | - |
| merge rules (3) | omitted key -> default C1, C2 · explicit key wins C1 · defaults untouched C5 | - |
| accepted shapes (5) | `{ duration: 5000 }` C8 · `{ message }`-only C2 · complete `DecafToastOptions` C6 · legacy `cssClass` C7 · all 12 keys C6 | - |
| `ToastOptions` members (12) | message C6 · header C6 · color C6 · duration C6 · position C6 · animated C6 · className C6 · cssClass C6 · buttons C6 · icon C6 · layout C6 · translucent C6 | - |
| external contracts retained (2) | `IDecafToast` C9 · `RenderingEngine.getToast` override C9 | - |
| behaviour preserved (existing tests) (2) | template-level merge/default assertions C1, C2 · `cssClass` mapping test C7 | - |
| docs (1) | README Consumer API C10 | - |

## Swept

- validation: C8 - the compile probe is the validation surface (partial, single-key, legacy, complete and all-member shapes); an unknown key is a compile error by the closed type
- failure modes: n/a - no runtime path changes; the merge is a pure spread that cannot fail, and a toast presentation failure stays swallowed where it already is
- idempotency: C5 - repeated creations must not accumulate a previous override into the shared defaults
- authorization: n/a - no route, user or permission boundary
- concurrency: existing - the `show`/`present` serialization and the overlapping-call test are unchanged in `src/lib/utils/NgxToast.spec.ts`
- data lifecycle: n/a - nothing is persisted, fetched or stored; the type is erased at build time
- dependency failure: C9 - the external `IDecafToast`/`RenderingEngine` contract is the dependency; both typechecks fail if the local relaxation stops satisfying it
- state transitions: n/a - no entity or screen state machine changes
- observability: n/a - no logging, metric or trace belongs to an options type

## Handoff

- **Base commit:** `99b0fd7f338a691402733d593345a1fd53c3c3e7` (branch `spec/entry-component-contract-port-program`, 2026-12-16; the checkout carries sibling lanes' `roadmap.md`/`evidence/inventory.tsv`/spec-folder edits, which this delivery never touches; `check_proofs.py` reports the tree dirty because of those sibling paths, and that condition is not this delivery's failure - the per-proof verdict is)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped toast run green (2 spec files, 33 tests, 2.73s), spec typecheck green, lib typecheck green, lint green; the pre-change type probe is red with the six expected lines (`evidence/repro-output.txt`) and the post-change probe is red with five expected lines (`evidence/after-probe-before.txt`)
- **Abandoned:** none
- **Walked:** not walked - nothing visual changes; the proofs are the typecheck probes and the toast specs
