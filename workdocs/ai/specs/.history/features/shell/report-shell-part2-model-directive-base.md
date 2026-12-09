# Report — shell part 2: `DcfShellComponent` extends `DcfModelDirective`

Date: 2026-09-29. Reverses part 1 flagged decision 1 (extends `DcfRepositoryDirective` +
hand-written read). Work done in the worktree `.claude/worktrees/shell-part2` (background job
isolation; seeded from the main checkout's uncommitted state via rsync overlay + `node_modules`
symlink — no git writes anywhere, per scope). Nothing committed.

## Files changed

| File | Change |
| ---- | ------ |
| `src/lib/directives/model.directive.ts` | Import fix only: `DcfToastComponent` now imported from `'../components/toast/toast.component'` (direct file) instead of the `'../components'` barrel, with a comment explaining the cycle. No other line touched. |
| `src/lib/components/structure/shell/shell.component.ts` | `extends DcfModelDirective<ShellModel>` (was `DcfRepositoryDirective`). `resolveShell` no longer hand-reads the repository; a `modelId` read delegates to the inherited `load(id)` with `activeOperation` pinned to `OperationKeys.READ` (the only way `load`'s operation gate lets a plain read through). JSDoc updated to the new base and chain. |
| `src/lib/components/structure/shell/README.md` | Base class, `modelId` row, model-source item 3 and the base-class gotcha updated to the `load()`-pinned-to-read reality. |

## Cycle fix

Audited every import under `src/lib/directives/**` that reaches the components barrel:
**`model.directive.ts:26` was the only one** (`grep "from '../components'"` — `repository.directive.ts`,
`base.directive.ts` and siblings import only engine/services/shared, which are barrel-free or use
`import type`). Engine cross-imports stay safe per L-058: `utils/NgxSpinner.ts`/`NgxToast.ts` use
`import type` for their components; `NgxRenderingEngine` does not import the barrel. With the toast
import now direct, the chain `model.directive → toast.component → engine → utils` never touches the
components barrel, so the shell (exported from that barrel) can `extends DcfModelDirective` without
`DcfModelDirective` still being undefined at extends-clause evaluation time.

## What `resolveShell` became

```ts
if (typeof source === 'string') { this.modelName.set(source); }
else if (source) { this.shellRecord.set(source); return; }
if (id && `${id}`.trim().length) {
  this.activeOperation.set(OperationKeys.READ);
  await this.load(id);
  const record = this.model() as ShellModel | undefined;
  if (record && !this.destroyed()) this.shellRecord.set(record);
}
```

Instance wins; registered name → `modelName`; `modelId` → inherited `load` → `handleRead`
(pk coercion + `afterRead` hooks, previously skipped by the hand-written read); no source or no
repository → defaults kept (C7 intact). The base writes the record on the inherited `model`
signal (`ModelSignal`, legitimately writable); the resolution effect re-fires once on that write
and converges on the instance branch — no loop.

## `load()` side-effect audit (per task item 2)

- `errorMessage` gets `'errors.not_found'` when the read fails (including C7's no-repository
  path) and `refreshing` toggles during it. **Containment chosen: none** — the shell never
  renders either signal; the inherited state is inert. Smallest containment would be clearing
  `errorMessage` after `load`, which would fight the base semantics for no rendered effect.
- No toast: toasts fire only in `submit()`, which the shell never calls.
- Success path additionally runs the `afterRead` transaction hook via `handleRead` — new
  behavior vs part 1's raw `repository.read`, intentional (upstream parity).

## Gates (foreground, all in the worktree)

- `npx ng test app --watch=false --include='**/structure/shell/shell.component.spec.ts'
  --include='**/model.directive.spec.ts'` — **28/28 green** (C1–C7 all pass unmodified).
  Note: the task's literal glob `--include='**/structure/shell/**'` makes the unit-test builder
  try to bundle `README.md`/`.html`/`.scss` as test entries ("No loader is configured for .md
  files"); the spec-file glob runs the identical suite.
- `npx ng test app --watch=false` (full) — **1325/1325 green, 103 files, zero failures** (same
  totals as the part 1 baseline; no pre-existing failures today).
- `npx ng lint lib` — all files pass.
- `npx tsc -p tsconfig.lib.json --noEmit`, `npx tsc -p tsconfig.app.json --noEmit` — no errors.
- `git status --short` delta vs worktree baseline: only `?? node_modules` (the helper symlink).
  Changed files are exactly the three above.

## DECISION FLAGGED FOR REVIEW

1. `DECISION FLAGGED FOR REVIEW: resolveShell delegates to load(id) with activeOperation pinned
   to OperationKeys.READ vs calling the protected handleRead(id) directly — load() gates on
   currentOperation() and returns early when the operation is neither CREATE nor READ/UPDATE/DELETE,
   so without the pin a shell with no operation would silently never read; the pin uses the public
   API and keeps the not-found/refreshing bookkeeping, while calling handleRead directly would
   skip that bookkeeping but couple the shell to a protected method.`
2. `DECISION FLAGGED FOR REVIEW: no containment for the inherited errorMessage/refreshing writes
   vs clearing errorMessage after a failed shell read — the shell renders neither signal, so the
   containment would be invisible code; recorded instead (see side-effect audit above).`
3. `DECISION FLAGGED FOR REVIEW: verification glob **/shell.component.spec.ts instead of the
   prompt's literal **/structure/shell/** — the folder glob feeds non-spec files to the test
   builder and fails for a reason unrelated to the change; the file glob runs the same suite.`

## Needs user attention

- Work stays uncommitted inside `.claude/worktrees/shell-part2` (scope forbids git writes).
  To land: copy the three changed files to the main checkout, or merge the worktree branch —
  say the word and it moves.
- The C7 path now leaves `errorMessage='errors.not_found'` on the directive — invisible today,
  but if the shell ever renders inherited error state it will surface.
