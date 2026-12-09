# Analysis — Restore the modern Angular 21 tsconfig after the for-angular port

**Origin:** TICKET-22-09-2026-09 (moved here on 2026-09-24; it is an analysis feeding a plan, not a deferred task).
**Status:** analysis done, plan not yet written. Use the `spec-lean` skill to write it.

## Context

During the port from `for-angular`, `tsconfig.json` mirrored upstream's compilerOptions so ported code compiles under the same TypeScript semantics. The previous Angular 21 config was saved as `tsconfig.angular21.json.bak` at the repo root. Restoring modern options was deferred until the port is finished.

## Findings

1. **The `.bak` is not the pristine CLI template.** The original ticket said it was identical to `@schematics/angular` `tsconfig.json.template`. Compared with the control project `refs/angular-start` (Angular CLI 21.2.24, `npm run build` passes), the template has no `emitDecoratorMetadata` and no `paths`. The `.bak` adds `emitDecoratorMetadata: true` and the `@decaf-ts` `paths`; it also carries `minha-lib` leftovers, which are out of scope and must be ignored.
2. **The `.bak` is a viable base.** Nothing in it conflicts with the decaf decorators or the two builders.
3. **Current `tsconfig.json` is stricter in some places and looser in others than needed.** `lib: ["es2018","DOM"]` is more restrictive than the ES2022 target; `noImplicitReturns: false` and no `isolatedModules` are the upstream-mirroring choices.

## Option matrix

| Option | Where | Risk | Note |
| --- | --- | --- | --- |
| `useDefineForClassFields: false` | keep, explicit | required | ng-packagr leaves the default (true at ES2022); the app builder forces false. Must stay in every variant. |
| `emitDecoratorMetadata`, `experimentalDecorators` | keep | required | decaf decorators depend on them. |
| `paths` for `@decaf-ts/*` (both `compilerOptions` and `angularCompilerOptions`) | keep | required | |
| `esModuleInterop`, `allowSyntheticDefaultImports`, `resolveJsonModule` | in current, absent in `.bak` | unknown | Probably needed by `@decaf-ts` packages (CJS default imports, JSON). Test removing one at a time. |
| `module: preserve` | restore | low | CLI 21 default; implies bundler resolution. |
| `lib` from target (drop `es2018`) | restore | low | ES2022 + DOM; a superset of the current libs. |
| `noImplicitReturns: true` | restore | medium | May flag ported code; keep only if the count is small. |
| `isolatedModules: true` | restore | medium | Forces `import type` in decorated signatures (lesson L-017); may expose imports still to fix. |
| `downlevelIteration`, `sourceMap`, `outDir`, `declaration`, `baseUrl`, `forceConsistentCasingInFileNames` | in current, absent in `.bak` | low | Likely obsolete at ES2022 or set by the builders; verify before dropping. |

## Recommended approach for the plan

- **Control:** use `refs/angular-start` as the pure-template reference; diff `.bak` and current `tsconfig.json` against it to isolate what the project added.
- **Base:** start from the `.bak` (without `minha-lib` leftovers) plus `useDefineForClassFields: false`.
- **One option per change:** restore or drop one option at a time, in this order: low-risk (`module`, `lib`), interop flags, then `noImplicitReturns`, then `isolatedModules`.
- **Gate per option:** `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch`, then `npx ng build lib`.
- **Runtime check:** compare emitted FESM class fields between the current config and the candidate; they must not change.
- **Isolation:** run the experiment in a detached worktree, not on the branch in use, and never mix it with unrelated changes.
- **Timing:** the port is still ongoing, so `noImplicitReturns` and `isolatedModules` results move as new code lands; decide whether to run the low-risk part now and the strict part after the port.
- **Decision per option:** keep, discard or enable conditionally, recorded in the plan.

## One-way doors

- Removing `useDefineForClassFields: false` (silent runtime change to class fields).
- Deleting `tsconfig.angular21.json.bak` before every option is decided.

## Closing

When the plan is executed and every option is decided, delete `tsconfig.angular21.json.bak` in the same change and move this file to `workdocs/ai/analisys/.history/`.
