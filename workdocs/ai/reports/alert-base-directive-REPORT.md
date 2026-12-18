# Prompt alert-base-directive — DcfAlertComponent extends DcfBaseDirective

## Summary

`DcfAlertComponent` now extends `DcfBaseDirective`. An engine-materialized `ngx-decaf-alert` is a
first-class node: `@uionrender` runs with the alert as `this` and first argument,
`findElement`/`findComponent` resolve it through `session.componentRefs`, and inherited
`session`, `name`, `handlers`, `events`, `translatable`, `className`, `enableDarkMode` and `uid`
apply. `header` and `message` are translated through `TranslatePipe` when `translatable` (default
`true`) is set and render verbatim with `translatable=false`. Existing alert inputs/outputs,
rendering, theme and behavior are unchanged.

## Files changed

- [src/lib/components/alert/alert.component.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/lib/components/alert/alert.component.ts)
  — extends `DcfBaseDirective`; removed duplicate `className`; `baseClassName` overridden with
  `alertTheme.base` default; `borders` overridden as `input<boolean | undefined>(false)`; `theme`
  and `elementClass` converted to overriding getters; JSDoc updated.
- [src/lib/components/alert/alert.component.html](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/lib/components/alert/alert.component.html)
  — `header` and `message` render via `{{ translatable() ? (value() | translate) : value() }}`.
- [src/lib/components/alert/alert.component.spec.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/lib/components/alert/alert.component.spec.ts)
  — added inheritance/signal contract test and header/message translation tests (default true,
  language switch, `translatable=false`, literal passthrough); existing tests preserved except the
  body-count assertion made relative (see Deviations).
- [src/lib/components/alert/alert-base-directive.contract.spec.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/lib/components/alert/alert-base-directive.contract.spec.ts)
  — new contract spec through the real renderer/engine: hook identity, session tracking,
  `findComponent`/`findElement`, inherited `translatable` hydration and translation, and
  `translatable: false` metadata verbatim rendering.
- [src/lib/components/alert/README.md](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/lib/components/alert/README.md)
  — documents base inheritance, engine-node behavior, header/message translation contract, Router
  requirement, inherited unused inputs/outputs and updated specs/stories.
- [src/stories/alert.stories.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/stories/alert.stories.ts)
  — added `Translatable content` story (translated vs `translatable=false`, keys `menu.dashboard`
  and `menu.reports` existing in en and pt catalogs); existing stories preserved.
- Consumer spec provider updates (minimum else required; see Deviations):
  [chat-message.component.spec.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/agent/components/chat-message/chat-message.component.spec.ts),
  [genui-block.component.spec.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/gen-ui/components/genui-block/genui-block.component.spec.ts),
  [genui-fence.component.spec.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/gen-ui/components/genui-fence/genui-fence.component.spec.ts),
  [genui-panel-dock.component.spec.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/gen-ui/components/genui-panel-dock/genui-panel-dock.component.spec.ts),
  [genui-visual.component.spec.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/gen-ui/components/genui-visual/genui-visual.component.spec.ts),
  [genui-visual-wiring.spec.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts)
  — added `provideRouter([])` and/or `TranslateModule.forRoot()`.
- `src/lib/directives/base/base.directive.ts` — NOT modified (no further base widening required).

## Delivered components

- `DcfAlertComponent` (`ngx-decaf-alert`) — story file
  [src/stories/alert.stories.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular-wt-base-directive/src/stories/alert.stories.ts),
  story title `For Angular/Alert` (new story: `Translatable content`).

## Tests run

Scoped suite (one call, 15 affected specs):

```bash
npm run test:fast -- --include='**/alert.component.spec.ts' --include='**/alert-base-directive.contract.spec.ts' --include='**/card.component.spec.ts' --include='**/card-base-directive.contract.spec.ts' --include='**/section.component.spec.ts' --include='**/base.directive.spec.ts' --include='**/chat-message.component.spec.ts' --include='**/genui-block.component.spec.ts' --include='**/genui-visual.component.spec.ts' --include='**/genui-panel-dock.component.spec.ts' --include='**/genui-fence.component.spec.ts' --include='**/genui-visual-wiring.spec.ts' --include='**/genui-palette.spec.ts' --include='**/genui-schedule.component.spec.ts' --include='**/genui-social-post.component.spec.ts'
```

Result: PASS — 15 test files passed, 293 tests passed (exit 0).

Story specs (also rendering alert via chat/genui):

```bash
npm run test:fast -- --include='**/chat-message.stories.spec.ts' --include='**/genui-block.stories.spec.ts' --include='**/genui-fence.stories.spec.ts'
```

Result: PASS — 3 test files passed, 9 tests passed (exit 0).

Type checks: `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` exit 0;
`./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` exit 0.

Storybook build gate: `npm run storybook:build -- --output-dir=.tmp-storybook-build` completed
successfully; temporary output directory removed.

## Lint

`rtk proxy npm run lint` — `All files pass linting.` (exit 0).

## Token report

`not available` (not exposed by the harness for this session).

## Deviations / difficulties

- **Router/Translate requirement in existing consumer specs (minimum else required):** extending
  `DcfBaseDirective` brings `Router`, `NgxRouterService` and `NgxTranslateService` injections.
  Six existing specs that render the alert transitively failed with NG0201 (`ActivatedRoute` /
  `TranslateService`); each received `provideRouter([])` and/or `TranslateModule.forRoot()`. No
  production code outside `src/lib/components/alert/**`, the alert story and README changed.
- **Relative body-count assertion in `alert.component.spec.ts`:** the pre-existing "no overlay
  behavior" test asserted `document.body.querySelectorAll('.dcf-alert').length === 1`, which depends
  on previous tests' Angular TestBed root hosts being removed from the shared document. With the new
  tests preceding it, it saw 10; changed to `before + 1` while keeping the not-in-body-child
  assertion and the intent (alert stays inside its host, never moved to `document.body`).
- **Story specs co-location:** running the 3 generated story specs in the same worker pool as the
  15-spec set triggered `Cannot read properties of undefined (reading 'ɵcmp')` in
  `chat-message.component.spec.ts` (shared-worker isolation artifact); each set passes on its own,
  and `chat-message.component.spec.ts` also passes alone and paired with every other spec.
- **No ticket file existed for this prompt**; none created/moved.

## Flagged decisions

`DECISION FLAGGED FOR REVIEW: overriding baseClassName with default alertTheme.base vs inheriting the base default '' — required to keep the alert's existing surface classes unchanged.`

`DECISION FLAGGED FOR REVIEW: widened alert borders to input<boolean | undefined>(false) vs keeping input<boolean>(false) — base exposes boolean | undefined (widened by the card change); override must match, runtime default stays false, no base modification.`

`DECISION FLAGGED FOR REVIEW: extending DcfBaseDirective makes Router/NgxRouterService/TranslateService required injections for every alert host vs keeping optional/local injection — consistent with card; six existing consumer specs updated with test providers and README documents the requirement.`

STATUS: DONE
