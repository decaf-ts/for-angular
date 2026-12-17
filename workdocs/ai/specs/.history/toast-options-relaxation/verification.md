# Verification — toast options relaxation (Lane E)

Reviewer verification at HEAD `3c19ab6a` (branch `spec/entry-component-contract-port-program`),
base `99b0fd7f`, lane commit `84c99cc3` plus the ticket commit `3c19ab6a`. Every command below ran
from the worktree root
`/home/demerson/development/pdm/decaf/decaf-ts/for-angular/.claude/worktrees/eccp-wave2`.

**Verdict: APPROVED** (0 blocking findings; notes in the last section).

## Live scenario (playbook Reviewer step 1)

The change is type-only; the live scenario is a caller compiling and the scoped specs running at
HEAD. The reviewer ran both himself:

```
$ npx tsc -p workdocs/ai/specs/features/toast-options-relaxation/evidence/tsconfig.after.json
TypeScript: No errors found          (exit 0)

$ npm run test:fast -- --include='**/NgxToast.spec.ts' --include='**/toast.component.spec.ts'
 Test Files  2 passed (2)
      Tests  38 passed (38)
   Duration  2.72s                   (exit 0)
```

`getNgxToast({ duration: 5000 })`, `toast.show('Saved', { duration: 5000 })`,
`toast.create({ message: 'Saved' })`, `toast.inform('Saved', { position: 'bottom' })`,
`getNgxToast({ message: 'Saved' })` and `engine.getToast({ duration: 5000 })` all compile with no
cast in `evidence/after-probe.ts` (exit 0 at HEAD; the base output with five red lines is
`evidence/after-probe-before.txt`).

## Checks at HEAD

| Check | Proof run at HEAD | Result |
| --- | --- | --- |
| C1 partial override in `show` | scoped run (`NgxToast.spec.ts` 12 tests) | pass — asserts `createHostComponent` receives `{ message: 'Saved', duration: 5000, position: 'top', animated: true }` |
| C2 `create({ message })`, no cast | scoped run | pass — same assertion shape for duration 3000/position top/animated true; the `as DecafToastOptions` cast is gone from the call |
| C3 `getNgxToast` seed | scoped run | pass — fresh module copy via `./NgxToast?spec-fresh` (precedent: `providers.spec.ts:89`), asserts `toast.options` holds `{ duration: 5000, position: 'top', animated: true }` |
| C4 `inform` forces dark | scoped run | pass — asserts duration 5000, `color: 'dark'`, defaults |
| C5 defaults untouched | scoped run | pass — `DEFAULT_TOAST_OPTIONS` `toEqual({ duration: 3000, position: 'top', animated: true })` after a 5000 creation, then the next toast gets 3000 |
| C6 complete object accepted | scoped run + `tsc -p evidence/tsconfig.after.json` | pass — `position: 'bottom'`, `color: 'success'` kept, omitted `animated` defaulted; probe compiles the 12-key literal and `const fromFull: ToastOptions = full` |
| C7 legacy `cssClass` maps to `className` | scoped run | pass — `show('Styled', { cssClass: 'fancy' })` → `className: 'fancy'` |
| C8 public surface accepts partials | `npx tsc -p .../evidence/tsconfig.after.json` | pass — exit 0 |
| C9 external contracts retained | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `npx tsc -p tsconfig.spec.json --noEmit` | pass — both `TypeScript: No errors found`, exit 0 (`NgxToast implements IDecafToast`, engine `override getToast`) |
| C10 README Consumer API | walk: `src/lib/components/toast/README.md` | pass — partial example (`getNgxToast({ duration: 5000 })`, `show('Saved', { color: 'success' })`, `create({ message: 'Saved' })`) and `ToastOptions` named as the accepted parameter type, with the closed-key gotcha |

Test judgement (prompt step 3): each new assertion reaches the props `createHostComponent` actually
receives, so a broken merge flips it red; the C3 seed is asserted on the singleton `options`; C5
would fail on any mutation of `DEFAULT_TOAST_OPTIONS` (exact `toEqual`); the seven pre-existing
tests keep their assertions — the only edits are the removed `as DecafToastOptions` cast on
`create({ message: 'Created' })` and the narrowed options on the `cssClass` call
(`{ cssClass: 'fancy' }`, same `className: 'fancy'` assertion).

## Decision conformance (prompt step 4)

- `ToastOptions` is exported from `src/lib/shared/types.ts` (line 204) as
  `Partial<{ message; header; color; duration: number; position; animated; className; cssClass:
  string | string[]; buttons; icon; layout; translucent }>` — exactly twelve members, all optional,
  `duration` a plain `number`, no index signature. Reaches consumers through
  `src/lib/shared/index.ts` → `src/lib/public-apis.ts`; the built declarations export it
  (`dist/lib/types/decaf-ts-for-angular.d.ts:24382`, `type ToastOptions = Partial<{ ... }>` at
  line 6952).
- `NgxToast.options` is still `DecafToastOptions` (`NgxToast.ts:40`); the class still
  `implements IDecafToast` and the engine still `override`s `RenderingEngine.getToast`.
- Merge logic is byte-identical: constructor `{ ...DEFAULT_TOAST_OPTIONS, ...options }` (line 55),
  `inform` spread with `color: 'dark'` (line 96), `present()` `{ ...this.options, ...options,
  message }` (lines 128-132), `create()` merge plus the `optionKeys` list (lines 154-167). The
  diff removes only casts and widens the declared parameter types.
- The planner's flagged decision (closed type, unknown keys are compile errors vs
  `[key: string]: unknown`) stands as recorded; the README gotcha and the tests keep the
  forwarded-key list honest. The decision remains for the owner to confirm, not a finding.

## Gates at HEAD

| Gate | Command | Result |
| --- | --- | --- |
| Scoped tests | `npm run test:fast -- --include='**/NgxToast.spec.ts' --include='**/toast.component.spec.ts'` | 2 files, 38 tests passed, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| After-probe | `npx tsc -p .../evidence/tsconfig.after.json` | `TypeScript: No errors found`, exit 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Library build | `npm run build:lib` | `Built Angular Package` ... `Time: 30966ms`, exit 0 |

The pre-change probe `evidence/tsconfig.repro.json` stays red at HEAD with 3 errors, exactly the
E1-E3 lines about the external `DecafToastOptions` literal (`duration: 3000`). That is correct: it
documents the external type the change must not (and did not) edit; E4/E5 now compile, which is
the relaxation itself. It is not a gate in `checks.md`.

## Pre-existing full-suite failures (judged, not blocking)

`tests/package/bundle-isolation.spec.ts` (2 failures, gen-ui FESM importing
`@decaf-ts/for-angular/charts`) is pre-existing at the base and outside this lane:

```
$ git show 99b0fd7f:src/gen-ui/sanitize.ts | grep -n "charts"
199:export { sanitizeEChartOption } from '@decaf-ts/for-angular/charts';
$ git show 99b0fd7f:src/gen-ui/components/genui-echart/genui-echart.component.ts | grep -n "charts"
24:} from '@decaf-ts/for-angular/charts';
$ git show 99b0fd7f:tests/package/bundle-isolation.spec.ts | grep -n "CROSS_ENTRY_SPECIFIERS" -A 7
102:const CROSS_ENTRY_SPECIFIERS: Record<string, string[]> = {
103-  './agent': [...],
104-  './files': [...],
105-  './harness-ui': [...],
106-  './scrum': [...],
107-  './terminal': [...],          ← no './gen-ui' row
$ git diff --stat 99b0fd7f..HEAD -- src/gen-ui tests/package
(empty)
```

Lane E neither copies nor newly reaches it; the owner ticket
`workdocs/ai/artifacts/TICKET-17-12-2026-01-gen-ui-bundle-wall-omits-the-charts-entr.md` exists per
the repository governance rule (`3c19ab6a`).

## code-reviewer skill

Process applied: `rules/universal.md` + `languages/typescript.md`, the analyzer scripts, and the
per-file review of the whole lane diff.

- `scripts/pr_analyzer.py --base 99b0fd7f --head HEAD`: complexity 5/10, 0 critical, 0 high,
  2 medium (the evidence tsconfigs), 0 low. Its two "commit message issues" are the repo's agreed
  `DECAF-26 <type>(<scope>)` title format (owner rule 2026-12-12; the validator's requirement that
  the Conventional Commit type starts the title explicitly does not apply here), so they are not
  findings. No secrets, no debug statements, no `@ts-ignore`/`eslint-disable`, no `as never` in
  the diff.
- TypeScript rules: no `any` added, no non-null assertion added, `import type` kept, casts removed
  rather than added, no floating promises introduced.
- Decaf rules: behavior change has a test; no test weakened or skipped; package boundary respected
  (no `node_modules` edit; the external `DecafToastOptions` left alone).
- Scope: every touched path is inside lane E's list plus the spec folder and the ticket file
  (`84c99cc3`, `3c19ab6a`). `src/lib/shared/constants.ts`, `src/lib/components/toast/theme.ts` and
  the component, the app-side facade and the sibling lanes' folders are untouched. Commit bodies
  carry no attribution line.

## Notes (non-blocking, no run proof of a failure)

1. The implementer's report says the `as DecafToastOptions` casts were dropped "on the
   `create({ message: 'Created' })` and `cssClass` calls"; the base `cssClass` call carried no
   cast — its options object was narrowed from the complete shape to `{ cssClass: 'fancy' }`. The
   assertion is unchanged, so the claim C7 proves is intact; only the report's wording overstates.
2. `NgxRenderingEngine.getToast` still requires its argument (as the external abstract does), so a
   caller wanting pure defaults must pass `{}`; the relaxation did not make it optional (out of the
   plan's scope).
3. Through a value statically typed as the external `IDecafToast` (the engine's return type),
   `show`/`create` still expose the complete `DecafToastOptions`; the relaxation is visible on
   `NgxToast`, `getNgxToast` and the engine parameter. External interface, out of scope.
4. `src/lib/shared/types.ts` places the new `ToastOptions` JSDoc block directly after `}>;` with
   no blank line, while every neighbouring block is blank-line separated. Cosmetic.
5. `decaf-angular-testing` prefers three consecutive full-suite runs when a spec changed; the
   implementer ran once at HEAD (report evidence: only the two pre-existing bundle-isolation
   failures). The delivery's own gates name one full run; no failing run was observed.

## Findings closed / sent back

None blocking. No code change was requested or made by the reviewer.
