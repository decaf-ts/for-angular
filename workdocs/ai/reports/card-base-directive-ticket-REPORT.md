# TICKET-17-12-2026-01 — DcfCardComponent extends DcfBaseDirective

## Summary

`DcfCardComponent` now extends `DcfBaseDirective`, so an engine-materialized
`ngx-decaf-card` is a first-class node: the engine hooks it (render hooks run with the card as
`this` and first argument), tracks it in the render session (`findElement`/`findComponent` resolve
it through `session.componentRefs`), and hydrates the inherited `title` + `translatable` inputs
(default `true`) with the title translated through `TranslatePipe`. Existing card inputs, rendering
branches, projected content and click/navigation behavior are preserved.

## Files changed

- [src/lib/components/card/card.component.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/lib/components/card/card.component.ts)
  — extends `DcfBaseDirective`; removed duplicate inherited members (`title`, `className`,
  `enableDarkMode`, private `router`, private `mediaService`); `theme` converted to an overriding
  getter; `clickEvent` kept as `override readonly output<Event>()`; `handleClick` now
  `override async ...: Promise<void>` with the same synchronous emit behavior; `elementClass`
  overridden; dark-mode effect retained using inherited `enableDarkMode`/`mediaService` and the
  card's `ElementRef`; `borders` kept tri-state (`undefined` default).
- [src/lib/components/card/card.component.html](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/lib/components/card/card.component.html)
  — added `TranslatePipe` and translated the title in all three branches
  (`{{ translatable() ? (title() | translate) : title() }}`); description, layout, images and
  `<ng-content>` unchanged.
- [src/lib/directives/base/base.directive.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/lib/directives/base/base.directive.ts)
  — required scope extension: widened `borders` to `input<boolean | undefined>(false)` (runtime
  default unchanged) so the card can override it with its tri-state contract.
- [src/lib/components/section/section.component.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/lib/components/section/section.component.ts)
  — required scope extension: widened the existing `borders` override to
  `input<boolean | undefined>(false)` so the widened base compiles.
- [src/lib/components/card/card.component.spec.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/lib/components/card/card.component.spec.ts)
  — added `TranslateModule.forRoot()` to the main TestBed, title-translation tests (default
  `true`, language switching, `translatable=false`, literal passthrough) and inherited contract
  assertions; all existing tests retained.
- [src/lib/components/card/card-base-directive.contract.spec.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/lib/components/card/card-base-directive.contract.spec.ts)
  — new contract spec: engine-materialized card, `@uionrender` `this`/first-arg identity,
  `session.componentRefs`, `findComponent`/`findElement`, inherited `translatable` hydration,
  title translation via engine, and `translatable: false` verbatim.
- [src/stories/card.stories.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/stories/card.stories.ts)
  — added `TranslatableTitle` and `Borders` stories; existing stories preserved.
- [src/lib/components/card/README.md](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/lib/components/card/README.md)
  — documents base-directive inheritance, engine-node behavior, title translation, tri-state
  borders, Router requirement and updated tests/stories.
- [workdocs/ai/artifacts/.history/TICKET-17-12-2026-01-extend-dcf-card-from-dcfbasedirective.md](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/workdocs/ai/artifacts/.history/TICKET-17-12-2026-01-extend-dcf-card-from-dcfbasedirective.md)
  — ticket moved to `.history` with its resolution verification recorded.

## Delivered components

- `DcfCardComponent` (`ngx-decaf-card`) — story file
  [src/stories/card.stories.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/stories/card.stories.ts),
  story title `For Angular/Card` (new stories: `Translatable title`, `Borders`).

## Tests run

Command (one call, scoped to all affected specs):

```bash
npm run test:fast -- --include='**/card.component.spec.ts' --include='**/card-base-directive.contract.spec.ts' --include='**/section.component.spec.ts' --include='**/empty-state.component.spec.ts' --include='**/page.component.spec.ts' --include='**/crud-form.component.spec.ts' --include='**/base.directive.spec.ts'
```

Result: PASS — 7 test files passed, 183 tests passed (exit code 0). This includes
`card.component.spec.ts` (62 tests) and `card-base-directive.contract.spec.ts` (3 tests).

Type-check during implementation: `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap`
using the project's local TypeScript 6.0.3 — exit code 0 (the global `npx tsc` picked TS 5.8.3 and
hit the tsconfig `ignoreDeprecations: "6.0"` gate, unrelated to this change).

Storybook build gate:

```bash
npm run storybook:build -- --output-dir=/home/demerson/.claude/jobs/cb2386f3/tmp/storybook-dist
```

Result: Storybook build completed successfully (output kept outside the worktree; `dist/` untouched).

## Lint

`rtk proxy npm run lint` — `All files pass linting.` (exit code 0).

## Token report

input/output tokens: `not available` (not exposed by the harness for this session).

## Deviations / difficulties

- **Scope extension (required):** `DcfBaseDirective.borders` and `DcfSectionComponent.borders`
  were widened from `boolean` to `boolean | undefined` (default runtime `false` unchanged). TypeScript
  rejects overriding `InputSignal<boolean>` with `InputSignal<boolean | undefined>`; widening was
  necessary to preserve the card's existing tri-state `borders` input and its default `undefined`.
  No other file outside the card/story/spec/ticket scope was changed.
- **Theme override:** `DcfBaseDirective.theme` is an accessor, so the card's theme was converted
  from a field to an overriding getter (TS2610 otherwise).
- **Inherited member conflicts:** the card's duplicate `title`, `className`, `enableDarkMode`, private
  `router` and private `mediaService` declarations were removed; `handleClick` adapted to the base's
  `Promise<void>` signature while keeping synchronous click emission; `clickEvent` retained its
  `Event` type via override.
- **Router requirement:** extending `DcfBaseDirective` brings the base's non-optional `Router`
  injection; the card now needs a router provider. Existing tests and the Storybook preview already
  provide one.
- **Contract test selector:** `By.directive(DcfCardComponent)` matched `DcfLayoutComponent` because
  the layout lists the card in `providers`; the contract spec selects the card host with
  `By.css('ngx-decaf-card')`.
- **Pre-existing untracked files:** `workdocs/ai/analisys/base-directive-eligible-surfaces-2026-12-17.md`
  and `workdocs/ai/reports/base-directive-survey-REPORT.md` were present in the worktree from another
  task/session; they were left untouched and not committed.

## Flagged decisions

`DECISION FLAGGED FOR REVIEW: widened DcfBaseDirective.borders (and DcfSectionComponent.borders) to input<boolean | undefined>(false) vs keeping base typed boolean and losing the card's tri-state undefined default — TypeScript rejects the card override against InputSignal<boolean>; runtime defaults stay false.`

`DECISION FLAGGED FOR REVIEW: inherited DcfBaseDirective.title directly (no card redeclaration) vs redeclaring the title input on the card — avoids duplicate-input conflicts under ɵɵInheritDefinitionFeature and preserves the base default '' and transform; title translation is driven by the inherited translatable input (default true).`

`DECISION FLAGGED FOR REVIEW: kept the card's clickEvent as override output<Event>() vs inheriting the base output<IBaseCustomEvent | unknown> — preserves existing consumers' native Event type and immediate emission.`

`DECISION FLAGGED FOR REVIEW: card now requires a Router provider via DcfBaseDirective.inject(Router) vs retaining the card's previous optional private Router — unavoidable while extending the base; documented in the README.`

STATUS: DONE
