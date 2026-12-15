# Review: BUG-15-12-2026-01

Reviewed commits `f73ce139`, `f54ce42b`, `20789b4a`, `dc62a4f8` (`git show <sha>`; `graphify-out/` ignored) against `workdocs/ai/artifacts/BUG-15-12-2026-01-library-defects-found-writing-consumer-s.md`, the implementer `REPORT.md`, `AGENTS.md`, and the skills `code-reviewer` (SKILL.md + `rules/universal.md` + `languages/typescript.md`), `decaf-angular-component`, `decaf-angular-testing`, `decaf-angular-renderer`.

## Findings

None blocking.

## Proof at the head

- Wait gate before the run: `while pgrep -f '[f]or-angular.*([v]itest|ng test|[v]ite-runner)' >/dev/null; do sleep 20; done` — completed, no concurrent runner found.
- Run: `npm run test:fast -- --include='lib/public-apis.spec.ts' --include='lib/directives/renderable-component/renderable-component.directive.spec.ts' --include='lib/components/crud-field/crud-field.component.spec.ts' --include='lib/engine/contract/node-change-dispatch-contract.spec.ts' --include='lib/directives/model/model.directive.spec.ts'`
  - Output: `Test Files  5 passed (5)` / `Tests  110 passed (110)`, exit code 0.
- `grep -n '"version"' package.json` → `"version": "1.6.0"`; `VERSION` in `src/lib/public-apis.ts` now `1.6.0`. Match.

## Item checks

**Item 1 (exports) — PASS.** `src/lib/components/index.ts` adds `crud-wizard` and `section` in alphabetical order; both reach `public-apis.ts` through the top-level barrel per the barrel convention (top-level re-exports only). New `src/lib/public-apis.spec.ts` sits beside `public-apis.ts` and asserts identity (`toBe`) of both exported classes. Build proof reported in REPORT.md (symbols in `dist/lib/fesm2022` + types) consistent with the barrel change.

**Item 2 (payload `name`) — PASS, flagged decision verified correct and complete.**
- The sink envelope shape is `{ component, name, event }` (`src/lib/engine/interfaces.ts:116-117`, `NgxRenderingEngine.ts:196`); `event.name` is the output name, `event.event` the raw payload. The new code reads the payload and lets the output name win only when the payload carries a string `name` AND none of the envelope keys — semantics match the consumers: `DcfModelDirective.handleEvent` (`model.directive.ts:232-246`) matches `evt.name` against handlers and `ComponentEventNames.Submit`, so losing the envelope payload name would break submit dispatch (the implementer's intermediate run showed exactly that: `expected "submit" to be called 1 times, but got 0 times`).
- Completeness (enumerated every production emitter in `src/lib` whose payload carries `name`; all also carry an envelope key, so their dispatch names are preserved):
  - `form.directive.ts:315-323` `submitEvent` → `component` + `role` + `handler` + `handlers` (all four always set by `submitEventEmit`);
  - `list.directive.ts:1068-1075` `refreshEvent` → `component`;
  - `fieldset.component.ts:1053-1057` `listenEvent` → `component` + `role` + `handler`;
  - `list-item/list-item.component.ts:507-516` `clickEvent` → `component: 'ngx-decaf-list-item'`;
  - `pagination.component.ts:309-315` `clickEvent` → `component`;
  - `file-upload.component.ts:990-994` → `component`.
  The only `name`-bearing payload without envelope keys is the test fixture `renderer/testing/fixture-components.ts:101` (`plainEvent`) — exactly the plain-payload case the new spec pins.
- Run proof: new spec "keeps the output event name when the payload carries its own name" passed in the run above; submit-flow specs (`node-change-dispatch-contract`, `model.directive`) passed in the same run.
- Guard correctness: non-string payload `name` → falls back to output name; `event.event ?? {}` tolerates missing payloads. Verified in source (`renderable-component.directive.ts:74-84`).

**Item 3 (autocomplete) — PASS.** `[autocomplete]="autocomplete()"` added to the `ngx-decaf-input` branch only; spec asserts the rendered native input reflects `one-time-code`. Password branch untouched, matching the flagged scope decision (password field keeps its own `current-password` default). Known-gap line in `decaf-angular-component/SKILL.md` updated to the new truth.

**Item 4 (metadata/demo) — PASS.** `VERSION` = `1.6.0` matches `package.json` (grep proof above). `src/assets/README.md` dangling `usage.md` pointer removed; remaining sentence self-contained. `src/app/app.config.ts` now `{ provide: CPTKN, useValue: provideDecafDynamicComponents() }` — the exact wiring the renderer skill prescribes (`CPTKN` exported at `src/lib/shared/constants.ts:107`); the direct `provideIonicAngular()` call removed, and `provideDecafPageTransition()` already returns `provideIonicAngular({ navAnimation: decafPageTransition })` (`src/lib/shared/providers.ts:192-193`), so Ionic is provided exactly once.

**Item 5 (handler error still emits) — CONFIRMED INTENTIONAL PARITY, no change correct.** `git show master:src/lib/engine/NgxComponentDirective.ts` `handleEvent` (lines ~997-1014): catches the handler error, logs `` `Failed to handle ${name} event` ``, then falls through to `this.listenEvent.emit(event)` unconditionally. Local `DcfBaseDirective.handleEvent` (`base.directive.ts:980-1005`) mirrors it: same log line, same fall-through emit. Bug report item says "possibly intentional — confirm with owners"; parity with master plus no local divergence = leaving it is the right call.

## Notes (no run proof required / not blocking)

- The `component` discriminator key can false-positive on a plain domain payload that happens to carry a `component` field — but in that case the behavior equals pre-change and upstream (payload `name` won before too). Not a regression.
- Commit messages follow the owner format (`DECAF-26 <type>(<scope>): <summary>`, BUG line, `Status: in review`). No attribution lines.
- `f73ce139` carries `graphify-out/` updates in the same commit — required by the graphify commit rule; ignored for review per prompt.
- The barrel spec asserts only the two previously missing components. Sufficient for this bug; widening it to the full barrel is not requested.

## Token usage

not available

VERDICT: APPROVED
STATUS: DONE
