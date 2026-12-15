# Implementer report: BUG-15-12-2026-01

## Outcome per item

1. **Section and crud-wizard exports — fixed.** Added `DcfSectionComponent` and `DcfCrudWizardComponent` to `src/lib/components/index.ts` (alphabetical), which reaches `src/lib/public-apis.ts`. Added `src/lib/public-apis.spec.ts` asserting both are exported through the public barrel; it fails against the previous barrel and passes now. Confirmed in the build: both symbols appear in `dist/lib/fesm2022/decaf-ts-for-angular.mjs` and `dist/lib/types/decaf-ts-for-angular.d.ts`.
2. **Event payload `name` overriding the event name — fixed with a flagged decision.** Reordered `subscribeEvents` in `src/lib/directives/renderable-component/renderable-component.directive.ts` so payload fields are spread first and the envelope metadata is written afterwards. Plain payload `name` no longer overrides the output event name (new spec in `renderable-component.directive.spec.ts` fails before / passes after). Payload `name` is still honored for Decaf custom-event envelopes (payloads carrying `component`, `role`, `handler` or `handlers`) because the library contract requires it (`IBaseCustomEvent`/`ICrudFormEvent`, form `SubmitEvent` dispatch, page handlers checking `event.name`). See flagged decision below.
3. **`autocomplete` not forwarded in crud-field — fixed.** Added `[autocomplete]="autocomplete()"` to the `ngx-decaf-input` branch in `src/lib/components/crud-field/crud-field.component.html`. Added a spec in `crud-field.component.spec.ts` asserting the rendered native input reflects a custom value; fails before (rendered `off`) / passes after. Updated the stale known-gap line in `workdocs/ai/skills/decaf-angular-component/SKILL.md`.
4. **Minor metadata and demo issues — fixed.** `src/lib/public-apis.ts` `VERSION` aligned to `1.6.0` (`package.json`). `src/assets/README.md` dangling `usage.md` reference removed (the remaining sentence is self-contained; no `usage.md` exists in this repo or upstream). `src/app/app.config.ts` now provides `{ provide: CPTKN, useValue: provideDecafDynamicComponents() }` and no longer calls `provideIonicAngular()` directly, since `provideDecafPageTransition()` already returns `provideIonicAngular({ navAnimation })`.
5. **Handler errors still emit the event — intentional.** Compared `git show master:src/lib/engine/NgxComponentDirective.ts` (`handleEvent`, lines ~1005-1014): master catches the handler error, logs `Failed to handle ... event`, then still calls `this.listenEvent.emit(event)`. Local `DcfBaseDirective.handleEvent` does the same. No change made.

## Files changed

- `src/lib/components/index.ts`
- `src/lib/public-apis.spec.ts` (new)
- `src/lib/directives/renderable-component/renderable-component.directive.ts`
- `src/lib/directives/renderable-component/renderable-component.directive.spec.ts`
- `src/lib/components/crud-field/crud-field.component.html`
- `src/lib/components/crud-field/crud-field.component.spec.ts`
- `workdocs/ai/skills/decaf-angular-component/SKILL.md`
- `src/lib/public-apis.ts`
- `src/assets/README.md`
- `src/app/app.config.ts`
- `workdocs/ai/tasks/BUG-15-12-2026-01/REPORT.md`

## Gate commands and results

- Wait gate before Vitest: `while pgrep -f '[f]or-angular.*([v]itest|ng test|[v]ite-runner)' >/dev/null; do sleep 20; done` — completed.
- Scoped specs: `npm run test:fast -- --include='lib/public-apis.spec.ts' --include='lib/directives/renderable-component/renderable-component.directive.spec.ts' --include='lib/components/crud-field/crud-field.component.spec.ts'`
  - Result: `Test Files  3 passed (3)` / `Tests  72 passed (72)`.
  - Intermediate run with the naive spread-order swap showed the existing submit spec failing (`expected "submit" to be called 1 times, but got 0 times`), which is why the flagged decision preserves Decaf custom-event payload names.
- Related event specs: `npm run test:fast -- --include='lib/engine/contract/node-change-dispatch-contract.spec.ts' --include='lib/directives/model/model.directive.spec.ts'`
  - Result: `Test Files  2 passed (2)` / `Tests  38 passed (38)`.
- Lint: `rtk proxy npm run lint`
  - Result: `All files pass linting.`
- Type checks: `npx tsc -p tsconfig.app.json --noEmit` — exit 0; `npx tsc -p tsconfig.spec.json --noEmit` — exit 0.
- Library build: `npm run build:lib`
  - Result: `Built Angular Package ... to: .../dist/lib`; both `DcfCrudWizardComponent` and `DcfSectionComponent` found in `dist/lib/fesm2022/decaf-ts-for-angular.mjs` and `dist/lib/types/decaf-ts-for-angular.d.ts`.

## Deviations and flagged decisions

DECISION FLAGGED FOR REVIEW: keep payload `name` for Decaf custom-event envelopes (payload carries `component`, `role`, `handler` or `handlers`) while letting the output event name win for plain payloads vs. unconditionally spreading payload first and overwriting `name` - the unconditional swap broke the existing submit contract: `DcfModelDirective.handleEvent` and application handlers match payload `name` (`SubmitEvent`, custom actions) and the renderable directive spec failed (`submit` called 0 times). The new spec proves a plain payload `name` no longer overrides `clickEvent`.

- Item 4 README choice: removed the broken `usage.md` pointer instead of creating a new shipped doc that does not exist upstream; the sentence already contains the consumer import and `@source` instructions.
- Item 3 scope: only `autocomplete` on `ngx-decaf-input` was forwarded as reported; `inputmode` and `ngx-decaf-password-field` forwarding were left unchanged (password field's default `current-password` must not be overwritten by the inherited `off` default).

## Token usage

not available

STATUS: DONE
