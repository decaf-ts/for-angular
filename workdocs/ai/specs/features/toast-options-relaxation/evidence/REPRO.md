# Reproduction — toast options relaxation (Lane E)

Worktree: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/.claude/worktrees/eccp-wave2`
Branch: `spec/entry-component-contract-port-program` at `99b0fd7f` (2026-12-16).
Dependencies installed; every command below ran from the worktree root.

## The reported behaviour

Owner, verbatim: "tem que relaxar o objeto das options em toast, ele ta obrigando a passar o objeto
completo, quando o comportamento ideal era aceitar options e assinar em cima das options padroes
dele, dispara 1 lane nisso"

Claim: a caller must pass the complete toast options object today; a partial object should be
accepted and merged over the toast's own defaults.

## Type reproduction (before)

Probe `evidence/repro.ts`, compiled with
`npx tsc -p workdocs/ai/specs/features/toast-options-relaxation/evidence/tsconfig.repro.json`
(extends the repository `tsconfig.json`; `noEmit`). Saved output: `evidence/repro-output.txt`.

```
workdocs/ai/specs/features/toast-options-relaxation/evidence/repro.ts(13,37): error TS2322: Type '5000' is not assignable to type '3000'.
workdocs/ai/specs/features/toast-options-relaxation/evidence/repro.ts(16,65): error TS2322: Type '5000' is not assignable to type '3000'.
workdocs/ai/specs/features/toast-options-relaxation/evidence/repro.ts(19,55): error TS2322: Type '5000' is not assignable to type '3000'.
workdocs/ai/specs/features/toast-options-relaxation/evidence/repro.ts(24,28): error TS2322: Type '5000' is not assignable to type '3000'.
workdocs/ai/specs/features/toast-options-relaxation/evidence/repro.ts(25,19): error TS2345: Argument of type '{ message: string; }' is not assignable to parameter of type 'DecafToastOptions'.
  Type '{ message: string; }' is missing the following properties from type 'DecafToastOptions': duration, position
workdocs/ai/specs/features/toast-options-relaxation/evidence/repro.ts(28,20): error TS2322: Type '5000' is not assignable to type '3000'.
```

Exit code 2. Six of six expected lines are red; the two control lines (a caller passing a complete
`DecafToastOptions` object to `show` and `getNgxToast`) compile clean.

Probe coverage, line by line:

| Probe | Call | Expected | Observed |
| --- | --- | --- | --- |
| E1 | `const single: DecafToastOptions = { duration: 5000 }` | rejected | rejected (literal + missing members) |
| E2 | `const full-ish: DecafToastOptions = { message, duration: 5000, position }` | rejected | rejected on the literal |
| E3 | `const partial: Partial<DecafToastOptions> = { duration: 5000 }` | rejected | rejected — `Partial<>` still pins `duration` to the literal `3000` |
| E4a | `toast.show('Saved', { duration: 5000 })` | rejected | rejected |
| E4b | `toast.create({ message: 'Saved' })` | rejected | rejected (missing `duration`, `position`) |
| E5 | `getNgxToast({ duration: 5000 })` | rejected | rejected |
| control | `toast.show('Saved', full: DecafToastOptions)` / `getNgxToast(full)` | accepted | accepted |

## Root cause

The offender is the declared type, not the runtime merge.

- `node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts:302` declares
  `DecafToastOptions = { message: string; duration: 3000; position: "top" | "bottom" | "middle"; color?: string; [key: string]: any }`.
  `message` and `position` are required, `duration` is pinned to the literal `3000`, and
  `Partial<DecafToastOptions>` inherits the literal, so even a partial alias rejects
  `duration: 5000` (probe E3).
- `src/lib/shared/types.ts:38-40` re-exports that external type as the library's public toast
  vocabulary.
- The runtime merge already exists and is unchanged by this task:
  `src/lib/utils/NgxToast.ts:55` (constructor), `:96` (`inform`), `:154` (`create`) all spread
  `{ ...DEFAULT_TOAST_OPTIONS, ...options }` over `DEFAULT_TOAST_OPTIONS`
  (`src/lib/shared/constants.ts:602` — `duration: 3000, position: 'top', animated: true`), and
  `present()` (`:126-134`) spreads `this.options` then the per-call `options` before `create()`.
  `src/lib/utils/NgxToast.spec.ts` already proves the default resolution at runtime: it calls
  `create({ message: 'Created' } as DecafToastOptions)` and asserts the props carry
  `duration: 3000`, `position: 'top'`, `animated: true`.

So the task is a public-type relaxation plus the proofs that the merged behaviour is reachable
without casts — not a runtime change.

## Affected public surface (entry points traced)

| Entry point | File:line | Type today |
| --- | --- | --- |
| `new NgxToast(options)` | `src/lib/utils/NgxToast.ts:54` | `Partial<DecafToastOptions>` (still pins `duration: 3000`) |
| `NgxToast.options` | `src/lib/utils/NgxToast.ts:40` | `DecafToastOptions` — the post-merge complete object; `IDecafToast` requires it, stays |
| `NgxToast.inform(message, options)` | `src/lib/utils/NgxToast.ts:95` | `Partial<DecafToastOptions>` |
| `NgxToast.show(message, options)` | `src/lib/utils/NgxToast.ts:106` | `DecafToastOptions` |
| `NgxToast.create(options)` | `src/lib/utils/NgxToast.ts:149` | `DecafToastOptions` |
| `getNgxToast(options)` | `src/lib/utils/NgxToast.ts:217` | `Partial<DecafToastOptions>` |
| `NgxRenderingEngine.getToast(options)` | `src/lib/engine/NgxRenderingEngine.ts:416` | overrides the ui-decorators abstract `getToast(options: DecafToastOptions)` |
| `AngularUserRequestRenderingContext.getToast(options)` | `src/app/user-requests/user-request-rendering-context.ts:65` | app-side override of the external `RenderingFacade`; forwards to `getNgxToast` |

Callers inside the repository pass only documented keys (`message`, `duration`, `position`,
`color`): `src/app/handlers/LoginHandler.ts:74`, `src/app/handlers/RenderProbeHandler.ts:34`,
`src/lib/handlers/NgxTransactionHandler.ts:359`, `src/builders/dashboard/builder-dashboard.component.ts:711`,
`src/tests/TestEngine.ts:113` (spy install, no options). The spec file also exercises the legacy
`cssClass` key (`NgxToast.spec.ts`, `maps the legacy cssClass option ...`), which `create` maps to
the `className` input (`NgxToast.ts:153,172`).

## Baseline gates (planning tree, base commit)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped tests | `npm run test:fast -- --include='**/NgxToast.spec.ts' --include='**/toast.component.spec.ts'` | 2 spec files, 33 tests passed, 2.73s | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no output (no errors) | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no output (no errors) | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |

The full suite is not part of the baseline: the change touches `src/lib/shared/types.ts`,
`src/lib/utils/NgxToast.ts` and `src/lib/engine/NgxRenderingEngine.ts`, which the rule classifies as
shared code; the flow's gate policy runs the full suite once at the final head after the affected
gates pass.

## The post-change probe (red at the base, must be green after)

`evidence/after-probe.ts` + `evidence/tsconfig.after.json` are the acceptance probe: a single-option
literal, a duration override, the legacy `cssClass`, a complete `DecafToastOptions`, a 12-key
`ToastOptions` literal, and one partial call per public entry point (`getNgxToast`, `show`,
`create`, `inform`, `NgxRenderingEngine.getToast`). At the base it is red with five errors
(`evidence/after-probe-before.txt`): the missing `ToastOptions` export and four rejected partial
calls. After the change it must exit 0; this file is never executed, only compiled.

## Already there?

The runtime half is already there (merge over defaults, proven by the existing assertion described
above); the accepted type is not. Nothing is already resolved: the only commit that ever touched
`Partial<DecafToastOptions>` in `src/lib/utils/NgxToast.ts` is `c116919a`, which carries the
constructor/`inform`/factory uses; `show`, `create` and `getToast` have always taken the complete
type.
