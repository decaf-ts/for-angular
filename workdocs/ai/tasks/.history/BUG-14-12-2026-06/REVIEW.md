# Review — BUG-14-12-2026-06 and the BUG-15-12-2026-01 regression fix

**Reviewer:** delegate reviewer (per `prompts/bug-14-12-06-review.md`, page `01a277d3-7942-7471-b9a4-a7177c58383c`)
**Worktree:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/.agents/worktrees/c31ee946`
**Branch:** `task/BUG-14-12-2026-06`
**Reviewed commits:** `e62f3a94` (regression fix), `2643965d` (BUG-14-12-2026-06). `graphify-out/` ignored as instructed.
**Concurrent implementer:** `src/lib/components/add-properties/**`, `src/stories/**`, i18n files — untouched by the reviewed commits; not reviewed here.

## Inputs read

- `AGENTS.md` (worktree copy), project `instructions.md` (in context).
- Skills: `workdocs/ai/skills/code-reviewer` (SKILL.md + `rules/universal.md` + `languages/typescript.md`), `workdocs/ai/skills/decaf-angular-testing`, `workdocs/ai/skills/decaf-angular-renderer`.
- Artifact `workdocs/ai/artifacts/BUG-14-12-2026-06-week-and-time-html5-types-fail-generic-t.md`; implementer report `workdocs/ai/tasks/BUG-14-12-2026-06/REPORT.md`.

## Findings

None blocking. Verdict rests on diff analysis plus the proof run below.

### Proof run (reviewer's own, scoped, one call)

Wait gate respected: `pgrep -af '[f]or-angular.*([v]itest|ng test|[v]ite-runner)'` → `CLEAR` before the run.

```
npm run test:fast -- \
  --include='lib/shared/ValidatorFactory.spec.ts' \
  --include='lib/services/NgxFormService/NgxFormService.spec.ts' \
  --include='lib/components/renderer/renderer.component.spec.ts' \
  --include='lib/directives/renderable-component/renderable-component.directive.spec.ts'
→ Test Files 4 passed (4)
  Tests    124 passed (124)
```

Covers: new week/time describe + flipped time characterization (`ValidatorFactory.spec.ts`, 71 tests), week/time payload shape (`NgxFormService.spec.ts`, 30 tests), REV-06 bubble test (`renderer.component.spec.ts:312`, asserts payload `component` wins: `event['component'] === 'RendererSpecItemComponent'`), sink contract (`renderable-component.directive.spec.ts`).

## Commit e62f3a94 — regression fix (BUG-15-12-2026-01)

Precedence verified across the three states of `session.sink` in
`src/lib/directives/renderable-component/renderable-component.directive.ts`:

| State | Merge order | Result |
| --- | --- | --- |
| Pre-`f54ce42b` (the `-` lines of `git show f54ce42b`) | `component`/`name`/`isModalChild` envelope, then `...payload` last | payload wins every key it carries |
| `f54ce42b` | `...payload` first, envelope `component`/`isModalChild` overwrite, `name` conditional | envelope clobbered payload `component`/`isModalChild` — the REV-06 regression |
| `e62f3a94` (HEAD) | envelope `component`/`isModalChild` first, `...payload`, then `name` last | payload wins `component`/`isModalChild` (baseline restored); `name` keeps the `f54ce42b` rule |

- `name` rule unchanged and intentional: envelope `event.name` wins over a bare payload `name`; payload name wins only when the payload carries one of `component|role|handler|handlers` (`carriesEventName`). This is the retained BUG-15-12-2026-01 fix, not part of the regression.
- `master:` comparison: the file does not exist at this path on `master` (`src/lib/engine/NgxRenderableComponentDirective.ts` is the old location, structurally different). The `f54ce42b^` merge shape above is the authoritative pre-regression baseline and `e62f3a94` matches it for `component`/`isModalChild`.
- `git log e62f3a94..HEAD -- <directive>` → empty: reviewed state is current state.
- REV-06 passes with the payload-first precedence restored (proof run above).

## Commit 2643965d — BUG-14-12-2026-06 (week/time through the generic TYPE validator)

- Matches the owner-approved solution: `week`/`time` parsed as strings in the temporary local `parseValueByType` (`src/lib/engine/uidecorators/utils.ts:67-70`, same string escaping as the default string branch) and mapped in the `translate` override (`src/lib/engine/NgxRenderingEngine.ts`) to `super.translate(HTML5InputTypes.TEXT, false)` → `'string'`; upstream bug filed in `ui-decorators` (verified on disk and uncommitted there, as instructed).
- `translate` override only touches `toView = false`; view-side translation (`toView = true`) untouched. Previously `week`/`time` fell through unmapped and the TypeValidator expected the literal type names — no consumer could depend on the buggy behavior.
- The flipped time characterization test documents the intended change correctly (was `{ type: true }` / `{ type: MESSAGE }`, now valid).
- Artifact closing instruction (move to `.history/`) is the orchestrator's post-approval step; correctly not done by the implementer.
- All three flagged decisions in REPORT.md are sound and documented: string-mirroring parse branch (avoids coercing non-strings into passing the `string` expected type), delegation to `super.translate` (value owned by the package mapping), full pre-regression precedence for the regression fix.
- Implementer-reported gates not re-run by the reviewer (whole-tree `tsc`/lint would pick up the concurrent implementer's in-flight files): `npx tsc -p tsconfig.app.json --noEmit`, `npx tsc -p tsconfig.spec.json --noEmit`, `rtk proxy npm run lint`, full `npm run test:fast` (478 files / 7518 tests, exit 0) — as recorded in REPORT.md.

## Notes (no proof, no block)

1. Spread clobber edge (both states, baseline parity): a payload carrying an explicit `component: undefined` or `isModalChild: undefined` would overwrite the envelope value with `undefined`, since the spread copies own keys with undefined values while `carriesEventName` guards them. Identical exposure existed pre-`f54ce42b` (payload spread last there too); no regression, note only.
2. Numeric `week`/`time` control values now return the raw number instead of throwing `InternalError` like the default branch's fall-through would — a field-level `{type}` validation failure instead of an exception. Improvement, kept as-is; HTML week/time inputs yield strings.
3. `graphify-out/` changes inside `e62f3a94` follow the repo contract (graphify update staged into the same commit); ignored for substance per the review prompt.
4. Type-checking of the new specs is covered by the implementer's `tsconfig.spec.json` gate (ESLint/app build skip `*.spec.ts` per the testing skill).

## Token usage

not available

VERDICT: APPROVED
STATUS: DONE
