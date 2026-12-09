# Migration Phase 1 - Basic Infrastructure, Pipes, and Auxiliary Directives

## Problem

The `@decaf-ts/for-angular` library lacks fundamental text transformation pipes (`truncate`, `translate`), visual DOM utility directives (`[ngx-decaf-svg]`, `[ngx-decaf-tooltip]`), and synthetic fixture generation tools (`DecafFakerRepository`) present in `@decaf-ts/for-angular`. Higher-level presentation containers (Cards, Modals, Lists, Forms) planned in subsequent roadmap phases depend on these pipes and directives for text truncation, localization fallback, icon rendering, and tooltip positioning. Without these primitives in place, migrating subsequent components would require duplicating inline text manipulation logic, risking regressions and creating unmaintainable inconsistencies across the component library.

When this feature lands, library components and demo app templates will consume standalone `truncate` and `translate` pipes, bind SVG assets directly via `[ngx-decaf-svg]`, apply styled inline tooltips with `[ngx-decaf-tooltip]`, and generate strongly typed model fixtures through `DecafFakerRepository`.

## Flow

This feature reuses existing infrastructure services (`NgxMediaService`, `TranslateService`, `I18nLoader`) and Decorator Validation utilities (`Model`, `Metadata`) instead of reimplementing them.

1. `Template expression with string or HTML` -> `DecafTruncatePipe` (door 1) - strips HTML tags, truncates characters at boundary limit, appends trail suffix.
2. `Template expression with localization key` -> `DecafTranslatePipe` (door 1) - checks `I18nLoader` (exists) and delegates to `TranslateService` (exists).
3. `Host element with SVG asset path` -> `NgxSvgDirective` (door 2) - resolves path from signal input or native attribute, delegates to `NgxMediaService` (exists) and fetches via `HttpClient` (exists).
4. `Host element with tooltip configuration` -> `DecafTooltipDirective` (door 3) - parses options, conditionally truncates host text using `DecafTruncatePipe` (door 1), appends styled tooltip element with `Renderer2` (exists), and marks host with `ElementRef` (exists).
5. `Decaf Model class or registered model name` -> `DecafFakerRepository` (door 4) - extracts reflection metadata from `Model` (exists) and `Metadata` (exists), generates synthetic mock rows using `faker` (exists).
6. out: `Exported standalone symbols` published through `src/lib/public-apis.ts` (exists).

## Impact

| Front       | What changes                                                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| domain      | new term: `DecafTruncatePipe` - pure text-truncation pipe sanitizing HTML tags, lives in `src/lib/pipes/truncate.pipe.ts`            |
| domain      | new term: `DecafTranslatePipe` - impure i18n pipe integrating with TranslateService, lives in `src/lib/pipes/translate.pipe.ts`      |
| domain      | new term: `NgxSvgDirective` - DOM inlining directive for SVG assets, lives in `src/lib/directives/svg.directive.ts`                  |
| domain      | new term: `DecafTooltipDirective` - inline tooltip DOM decorator with truncation, lives in `src/lib/directives/tooltip.directive.ts` |
| domain      | new term: `DecafFakerRepository` - synthetic test-data generator for Decaf Models, lives in `src/lib/utils/DecafFakerRepository.ts`  |
| stored data | nothing to migrate - library operates purely in-memory with presentation components and client-side utilities                        |

## Relations

None - no stored-data shape change

## Surface

None - nothing consumed outside

## Landing

| One-way door                          | Literal shape                                                                                                                              | Alternative rejected                                                                                                                          |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Pipe purity and change detection      | `DecafTruncatePipe` is `pure: true`; `DecafTranslatePipe` is `pure: false` with name `'translate'`                                         | Declaring `DecafTranslatePipe` as pure, which prevents dynamic UI updates when language dictionaries finish loading asynchronously            |
| Pipe file naming convention           | File names strictly follow `kebab-case.pipe.ts` (`truncate.pipe.ts`, `translate.pipe.ts`)                                                  | PascalCase naming like `DecafTruncatePipe.ts`, which violates Angular CLI style conventions                                                   |
| Signal input convention on directives | `path = input<string>('', { alias: 'ngx-decaf-svg' })` and `options = input<string \| ITooltipConfig>('', { alias: 'ngx-decaf-tooltip' })` | Retaining legacy `@Input()` decorators, which violates the modern Angular 21 signal-based architecture constraint                             |
| Tooltip styling and DOM encapsulation | `.dcf-tooltip`, `.dcf-tooltip-top`, `.dcf-tooltip-bottom`, and `.dcf-tooltip-parent` CSS classes using Google M3 OKLCH tokens              | Spawning an external Angular CDK `OverlayRef`, which introduces unnecessary bundle overhead and lifecycle complexity for simple text tooltips |
| Synthetic data generator engine       | `DecafFakerRepository<T extends Model>` extending `LoggedClass` with `@faker-js/faker`                                                     | Writing custom ad-hoc mock generators per test, which lacks reflection support for `@decaf-ts/decorator-validation` schemas                   |

- Nothing else in this change is hard to reverse

## Criteria

### S1: Text Transformation and Translation Pipes (P1)

Pipes providing HTML-safe string truncation and reactive localization key translation.

**Acceptance Criteria**

1. WHEN a string containing HTML tags is passed to `DecafTruncatePipe` THEN the system SHALL strip all HTML tags matching `/<[^>]+>/g` before evaluating string length.
2. WHEN an input string has length greater than `limit` (default 30) THEN `DecafTruncatePipe` SHALL truncate the output to `limit` characters and append `trail` (default `'...'`).
3. WHEN an input string has length less than or equal to `limit` THEN `DecafTruncatePipe` SHALL return the sanitized string without the `trail` string.
4. IF the input value is null, undefined, or empty string THEN `DecafTruncatePipe` SHALL return an empty string `""`.
5. The `DecafTruncatePipe` SHALL declare `standalone: true` and `name: 'truncate'`.
6. WHILE `I18nLoader.enabled` evaluates to false THEN `DecafTranslatePipe` SHALL return the raw translation key string unmodified.
7. WHEN `I18nLoader.enabled` evaluates to true and a non-empty key is passed THEN `DecafTranslatePipe` SHALL delegate to `TranslateService.instant(key, ...args)` and return the translated string.
8. IF the input translation key is null, undefined, or empty string THEN `DecafTranslatePipe` SHALL return the input value unchanged.
9. The `DecafTranslatePipe` SHALL declare `standalone: true`, `pure: false`, and `name: 'translate'`.

**Independent test:** Execute `npx ng test app --no-watch` targeting `src/lib/pipes/truncate.pipe.spec.ts` and `src/lib/pipes/translate.pipe.spec.ts`.

### S2: SVG Inlining and Tooltip Directives (P2)

Directives enriching DOM elements with fetched SVG assets and interactive contextual tooltips.

**Acceptance Criteria**

10. The `NgxSvgDirective` SHALL bind to the selector `[ngx-decaf-svg]` using a signal `input<string>()`.
11. WHEN the directive initializes with a non-empty path input or host `src` attribute THEN `NgxSvgDirective` SHALL invoke `NgxMediaService.loadSvgObserver(http, path, element.nativeElement)`.
12. IF both the path input and host `src` attribute are empty or contain only whitespace THEN `NgxSvgDirective` SHALL NOT invoke `NgxMediaService.loadSvgObserver`.
13. The `DecafTooltipDirective` SHALL bind to the selector `[ngx-decaf-tooltip]` using a signal `input<string | ITooltipConfig>()`.
14. WHEN options provide a non-empty text string and `truncate: true` with text length exceeding `limit` THEN `DecafTooltipDirective` SHALL truncate host element inner content using `DecafTruncatePipe.transform`.
15. WHEN options provide a non-empty text string THEN `DecafTooltipDirective` SHALL append a child `span` element with classes `dcf-tooltip` and `dcf-tooltip-<position>` (default `'top'`).
16. WHEN options provide a string primitive instead of a configuration object THEN `DecafTooltipDirective` SHALL default `position` to `'bottom'`.
17. WHEN the tooltip span is appended THEN `DecafTooltipDirective` SHALL add the CSS class `dcf-tooltip-parent` to the host element.
18. IF the options text property is empty or contains only whitespace THEN `DecafTooltipDirective` SHALL NOT create or append any tooltip span to the host element.

**Independent test:** Execute `npx ng test app --no-watch` targeting `src/lib/directives/svg.directive.spec.ts` and `src/lib/directives/tooltip.directive.spec.ts`.

### S3: Synthetic Model Data Repository (P3)

Utility class generating randomized mock instances conforming to Decaf Model schemas.

**Acceptance Criteria**

19. The `DecafFakerRepository` SHALL extend `LoggedClass` and accept a model name string or Model constructor.
20. WHEN `initialize()` is called THEN `DecafFakerRepository` SHALL resolve the model constructor via `Model.get()` and determine the primary key using `Model.pk()`.
21. IF the specified model is not registered via `@model` decorator THEN `DecafFakerRepository.repository` SHALL throw an `InternalError` with message matching `Cannot find model`.
22. WHEN `generateData(values, key, keyType)` is called with limit `N` THEN `DecafFakerRepository` SHALL return an array of `N` model instances populated with synthetic data.
23. WHERE a custom function is supplied in `propFnMapper` for property `P` THEN `DecafFakerRepository` SHALL execute the custom function to populate property `P`.

**Independent test:** Execute `npx ng test app --no-watch` targeting `src/lib/utils/DecafFakerRepository.spec.ts`.

### S4: Library Export Barrels and Quality Gate (P1)

Public entry point aggregation and compliance with repository verification pipeline.

**Acceptance Criteria**

24. The `src/lib/pipes/index.ts` barrel SHALL export `DecafTruncatePipe` and `DecafTranslatePipe`.
25. The `src/lib/directives/index.ts` barrel SHALL export `NgxSvgDirective` and `DecafTooltipDirective`.
26. The `src/lib/utils/index.ts` barrel SHALL export `DecafFakerRepository` and `getFakerData`.
27. The `src/lib/public-apis.ts` barrel SHALL re-export `src/lib/pipes`, `src/lib/directives`, and `src/lib/utils`.
28. WHEN all Phase 1 files are compiled and tested THEN the validation pipeline `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch` SHALL exit with code 0.

**Independent test:** Run full build and test pipeline via `npx ng test app --no-watch`.

## Out of scope

Product capabilities only. Process and harness rules live in AGENTS.md or as Observable `n/a`.

| Excluded                                                                         | Why                                                                     |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `DecafAxiosHttpAdapter` (`engine/overrides.ts`)                                  | Excluded permanently by architecture decision; decoupled HTTP transport |
| Structural directives (`NgxParentComponentDirective`, `NgxFormDirective`)        | Belongs to Phase 2 (Structural Engine Directives)                       |
| Layout and presentation components (`DcfCardComponent`, `DcfContainerComponent`) | Belongs to Phase 3 (Presentation Primitives)                            |
| Modal component port (`TICKET-17-09-2026-01.md`)                                 | Belongs to Phase 4 (Passo F4.3)                                         |

## Assumptions

Defaults that are not already a numbered criterion. Drop a row once it is.

| Assumption                          | Chosen default                                                              | Rationale                                                                                  | Confirmed? |
| ----------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ---------- |
| Directive input signal architecture | Use Angular 21 `input()` signals with alias matching the selector           | Ensures modern signal reactivity conforming to project standards                           | y          |
| Pipe file naming convention         | Files follow `kebab-case.pipe.ts` (`truncate.pipe.ts`, `translate.pipe.ts`) | Follows Angular style guide and repository conventions                                     | y          |
| SVG injection security              | Sanitize and fetch SVG files strictly through existing `NgxMediaService`    | Prevents XSS and preserves existing media cache mechanism                                  | y          |
| Translate pipe pureness             | Set `pure: false` on `DecafTranslatePipe`                                   | Necessary for change detection to pick up asynchronous translation bundle loads            | y          |
| Faker locale bundle                 | Import `@faker-js/faker/locale/en`                                          | Matches upstream bundle footprint and avoids loading multi-megabyte localized dictionaries | y          |

**Open questions:** none - all resolved or logged above.

## Observable

Worksheet, not the review. `n/a` needs its reason. One row may group the same decision across several routes.

| Surface                         | Decision                              | Landing                                                                                   |
| ------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------- |
| pipe `truncate`                 | HTML sanitization and string boundary | AC 1, AC 2, AC 3, AC 4                                                                    |
| pipe `translate`                | disabled translation mode fallback    | AC 6, AC 7, AC 8                                                                          |
| directive `[ngx-decaf-svg]`     | missing input and attribute behavior  | AC 11, AC 12                                                                              |
| directive `[ngx-decaf-tooltip]` | empty text and position variants      | AC 14, AC 15, AC 16, AC 17, AC 18                                                         |
| utility `DecafFakerRepository`  | missing model registration error      | AC 20, AC 21, AC 22, AC 23                                                                |
| library public exports          | re-export in folder barrels           | AC 24, AC 25, AC 26, AC 27                                                                |
| build pipeline                  | exit status on validation gate        | AC 28                                                                                     |
| document or visual screens      | density, loading, empty states        | n/a - no standalone screen in Phase 1; purely utility pipes, directives, and repositories |

## Sources

- `workdocs/ai/ROADMAP.md` - Phase 1 scope definition, items F1.1 to F1.5
- `for-angular/src/lib` - upstream implementation reference for pipes, directives, and DecafFakerRepository
- `workdocs/ai/artifacts/TICKET-18-09-2026-01.md` - unit test baseline hook for services associated with pipes and directives
