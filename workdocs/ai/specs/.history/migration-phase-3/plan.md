# Migration Phase 3 - Presentation Primitives and Layout Containers

## Problem

The `@decaf-ts/for-angular` library lacks standard presentation and layout containers (`DcfContainerComponent`, `DcfCardComponent`, `DcfEmptyStateComponent`) needed to structure screens, wrap cards, present empty data states, and frame downstream dynamic views and forms. Without these foundational visual components, Phase 4 dynamic renderers (`DcfComponentRendererComponent`, `DcfModelRendererComponent`, `DcfModalComponent`) and Phase 5-8 widgets cannot establish responsive flex layouts, render consistent Ionic cards with dark-mode adaptation, or display informative empty/zero-data illustrations with retry and create action triggers. Furthermore, components must conform to modern Angular 21 signal inputs, `@Dynamic()` decoration, and the unified naming contract (`implements IDecafComponent` with `className` and `elementClass` per [`TICKET-19-09-2026-01.md`](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-19-09-2026-01.md)).

When this feature lands, library components and consuming applications will have access to a responsive flex `ngx-decaf-container`, a theme-aware `ngx-decaf-card` wrapper over `IonCard`, and a customizable `ngx-decaf-empty-state` with icon and action button dispatching.

## Flow

This feature builds on top of `NgxBaseDirective` (exists), `DcfIconComponent` (exists), `DcfTranslatePipe` (exists), `NgxMediaService` (exists), and `@ionic/angular` (exists).

1. `Layout configuration and viewport resize` -> `DcfContainerComponent` (door 1) - computes responsive flex classes (`dcf-flex`, `dcf-flex-[position]`), viewport height (`dcf-height-viewport`), and size presets (`dcf-width-[size]`), projecting child content via `<ng-content>`.
2. `Visual content presentation & dark mode event` -> `DcfCardComponent` (door 2) - extends `NgxBaseDirective`, wraps `IonCard`, handles title/subtitle translation, inline HTML slots, surface types (`clear` vs `shadow`), borders, and synchronizes dark palette classes with `NgxMediaService`.
3. `Empty data condition or zero-result search` -> `DcfEmptyStateComponent` (door 3) - extends `DcfCardComponent`, embeds `DcfIconComponent` and `IonButton`, formats title/subtitle colors, sanitizes search highlight subtitles via `DomSanitizer`, and executes navigation or callback actions on button click.
4. out: `Exported standalone symbols` published through `src/lib/components/index.ts` and `src/lib/public-apis.ts`.

## Impact

| Front       | What changes                                                                                                                 |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------- |
| domain      | new term: `DcfContainerComponent` - responsive flex container component, lives in `src/lib/components/container/`            |
| domain      | new term: `DcfCardComponent` - presentational Ionic card wrapper with dark-mode, lives in `src/lib/components/card/`         |
| domain      | new term: `DcfEmptyStateComponent` - zero-data and illustration empty state card, lives in `src/lib/components/empty-state/` |
| domain      | convention: all Phase 3 components implement `IDecafComponent` or inherit `NgxBaseDirective` with `className`/`elementClass` |
| stored data | nothing to migrate - library presentation components operate purely in-memory with client-side reactive rendering            |

## Relations

None - no stored-data shape change

## Surface

None - internal library presentation components and layout containers consumed by applications

## Landing

| One-way door                              | Literal shape                                                                                                                                       | Alternative rejected                                                                                                 |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Container implementation contract         | `DcfContainerComponent` implements `IDecafComponent`, declaring `className = input<string>('')` and `get elementClass(): string`                    | Extending `NgxBaseDirective` for a simple layout wrapper, which introduces unneeded repository/model state overhead  |
| Card inheritance hierarchy                | `DcfCardComponent` extends `NgxBaseDirective`, inheriting reactive dark-mode, uid, locale, and property parsing                                     | Standalone unlinked component, which requires duplicating media subscription and translation lifecycle logic         |
| Empty state composition                   | `DcfEmptyStateComponent` extends `DcfCardComponent` and embeds `ngx-decaf-card`, `ngx-decaf-icon`, and `ion-button`                                 | Creating an isolated template without card semantics, which loses consistent padding, borders, and elevation styling |
| Signal inputs for presentation properties | Use Angular 21 `input()` signals (`position`, `flex`, `fullscreen`, `size`, `type`, `title`, `body`, `margins`, `separator`, `borders`, `showIcon`) | Retaining legacy Angular `@Input()` decorators, which violates the Modern Angular 21 architecture constraint         |

- Nothing else in this change is hard to reverse

## Criteria

### S1: Responsive Flex Container Component (P1)

Flexible container component providing size presets, flex alignments, and viewport height management.

**Acceptance Criteria**

1. The `DcfContainerComponent` SHALL be decorated with `@Dynamic()` and declare selector `ngx-decaf-container`.
2. The `DcfContainerComponent` SHALL implement `IDecafComponent` with `className` input and `elementClass` getter/computed.
3. The `DcfContainerComponent` SHALL declare signal inputs for `position` (default `'center'`), `flex` (default `true`), `fullscreen` (default `false`), and `size` (default `ElementSizes.expand`).
4. WHEN `flex()` is `true` THEN `DcfContainerComponent` SHALL append flex classes `dcf-flex` and `dcf-flex-[position]` to the rendered section.
5. WHEN `fullscreen()` is `true` THEN `DcfContainerComponent` SHALL append class `dcf-height-viewport`.
6. The `DcfContainerComponent` template SHALL project child content inside `<div [class]="'dcf-container dcf-width-' + size()">`.
7. The `src/lib/components/index.ts` barrel SHALL export `DcfContainerComponent`.

**Independent test:** Execute `npx ng test app --no-watch` targeting `src/lib/components/container/container.component.spec.ts`.

### S2: Presentational Card Wrapper Component (P1)

Ionic card wrapper with customizable surface elevation, title/subtitle localization, borders, and dark-mode adaptation.

**Acceptance Criteria**

8. The `DcfCardComponent` SHALL be decorated with `@Dynamic()` and declare selector `ngx-decaf-card`.
9. The `DcfCardComponent` SHALL extend `NgxBaseDirective`.
10. The `DcfCardComponent` SHALL declare signal inputs for `type` (default `'clear'`), `title` (default `''`), `margins` (default `true`), `body` (default `'default'`), `subtitle` (default `''`), `color` (default `''`), `separator` (default `false`), `borders` (default `true`), `inlineContent`, and `inlineContentPosition` (default `'bottom'`).
11. The `DcfCardComponent` SHALL import Ionic card primitives (`IonCard`, `IonCardHeader`, `IonCardTitle`, `IonCardSubtitle`, `IonCardContent`) directly from `@ionic/angular`.
12. WHEN `title` or `subtitle` is non-empty and `translatable` is `true` THEN `DcfCardComponent` SHALL translate the header text using `DcfTranslatePipe`.
13. WHEN `inlineContent` is provided THEN `DcfCardComponent` SHALL render the HTML content at the position defined by `inlineContentPosition`.
14. WHILE system dark mode changes THEN `DcfCardComponent` SHALL synchronize the dark palette CSS class on the host element via `NgxMediaService`.
15. The `src/lib/components/index.ts` barrel SHALL export `DcfCardComponent`.

**Independent test:** Execute `npx ng test app --no-watch` targeting `src/lib/components/card/card.component.spec.ts`.

### S3: Zero-Data & Illustration Empty State Component (P2)

Empty state card presenting visual icon illustration, localized informative copy, dynamic search term feedback, and action triggers.

**Acceptance Criteria**

16. The `DcfEmptyStateComponent` SHALL be decorated with `@Dynamic()` and declare selector `ngx-decaf-empty-state`.
17. The `DcfEmptyStateComponent` SHALL extend `DcfCardComponent`.
18. The `DcfEmptyStateComponent` SHALL declare signal inputs for `title` (default `'title'`), `titleColor` (default `'gray-6'`), `subtitle` (default `''`), `subtitleColor` (default `'gray-4'`), `showIcon` (default `true`), `icon` (default `'ti-folder-open'`), `iconSize` (default `ElementSizes.large`), `iconColor` (default `'medium'`), `buttonLink`, `buttonText`, `buttonFill` (default `'solid'`), `buttonColor` (default `'primary'`), `buttonSize` (default `'default'`), and `searchValue`.
19. WHEN `searchValue` is provided THEN `DcfEmptyStateComponent` SHALL sanitize and format the dynamic search subtitle with `DomSanitizer`.
20. WHEN `showIcon()` is `true` and `icon()` is provided THEN `DcfEmptyStateComponent` SHALL render `DcfIconComponent` (`ngx-decaf-icon`).
21. WHEN the action button is clicked AND `buttonLink` is a string URL THEN `DcfEmptyStateComponent.handleClick()` SHALL navigate via `Router.navigate()`.
22. WHEN the action button is clicked AND `buttonLink` is a callback function THEN `DcfEmptyStateComponent.handleClick()` SHALL invoke the callback function.
23. The `src/lib/components/index.ts` barrel SHALL export `DcfEmptyStateComponent`.

**Independent test:** Execute `npx ng test app --no-watch` targeting `src/lib/components/empty-state/empty-state.component.spec.ts`.

### S4: Integration, Barrel Exports & Quality Gate (P1)

Barrel exports consolidation and validation across all Phase 3 presentation components.

**Acceptance Criteria**

24. The `src/lib/components/index.ts` barrel SHALL export `DcfContainerComponent`, `DcfCardComponent`, and `DcfEmptyStateComponent`.
25. The `src/lib/public-apis.ts` barrel SHALL export all Phase 3 presentation components.
26. WHEN all Phase 3 files are compiled and tested THEN the validation pipeline `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch` SHALL exit with code 0.

**Independent test:** Execute `npx ng test app --no-watch` and `npx ng lint lib`.

## Out of scope

Product capabilities only. Process and harness rules live in AGENTS.md or as Observable `n/a`.

| Excluded                                                                                      | Why                                                                             |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Dynamic renderers and modal components (`DcfComponentRendererComponent`, `DcfModalComponent`) | Belongs to Phase 4 (Renderers and Modal)                                        |
| Storybook stories modification in `src/stories/*.stories.ts`                                  | Codex is concurrently authoring and updating Storybook stories; avoid conflicts |
| Backend / HTTP transport adapters (`DecafAxiosHttpAdapter`)                                   | Excluded by architectural decision                                              |
| Complex search and pagination controls (`DcfSearchbarComponent`, `DcfPaginationComponent`)    | Belongs to Phase 5                                                              |

## Assumptions

Defaults that are not already a numbered criterion. Drop a row once it is.

| Assumption                          | Chosen default                                                                  | Rationale                                                                                 | Confirmed? |
| ----------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ---------- |
| Container inheritance vs interface  | Implement `IDecafComponent` directly for `DcfContainerComponent`                | Avoids heavy directive baggage on a pure layout element while adhering to naming contract | y          |
| Card base inheritance               | Extend `NgxBaseDirective` for `DcfCardComponent`                                | Provides built-in dark mode, uid, locale, and reactive props handling                     | y          |
| Ionic standalone imports convention | Import Ionic components from `@ionic/angular` (not `@ionic/angular/standalone`) | Adheres to strict repository architectural constraint for Ionic 9                         | y          |

**Open questions:** none - all resolved or logged above.

## Observable

Worksheet, not the review. `n/a` needs its reason. One row may group the same decision across several routes.

| Surface                              | Decision                                               | Landing                                                                                 |
| ------------------------------------ | ------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| container `DcfContainerComponent`    | flex positioning & fullscreen sizing                   | AC 1, AC 2, AC 3, AC 4, AC 5, AC 6                                                      |
| card `DcfCardComponent`              | surface styling, borders, dark mode                    | AC 8, AC 9, AC 10, AC 11, AC 12, AC 13, AC 14                                           |
| empty state `DcfEmptyStateComponent` | zero-data illustration, search subtitle, button action | AC 16, AC 17, AC 18, AC 19, AC 20, AC 21, AC 22                                         |
| library public exports               | re-export in folder barrels                            | AC 7, AC 15, AC 23, AC 24, AC 25                                                        |
| build pipeline                       | exit status on validation gate                         | AC 26                                                                                   |
| document or API endpoints            | error payloads and status codes                        | n/a - no REST API endpoints or server routes in Phase 3; client-side Angular components |

## Sources

- `workdocs/ai/ROADMAP.md` - Phase 3 scope definition, items F3.1 (`DcfContainerComponent`), F3.2 (`DcfCardComponent`), and F3.3 (`DcfEmptyStateComponent`)
- `for-angular/src/lib/components/container/` - upstream implementation reference for container component
- `for-angular/src/lib/components/card/` - upstream implementation reference for card component
- `for-angular/src/lib/components/empty-state/` - upstream implementation reference for empty-state component
- `workdocs/ai/artifacts/TICKET-19-09-2026-01.md` - `IDecafComponent` contract compliance
