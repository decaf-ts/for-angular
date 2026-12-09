# Report — uiroutes part 2

## Batch 1 — route transformation correction and additions

Correction applied from the user's revised decision (b): `children` are sibling routes at another
level, not evidence that a model parent is only a layout. A model parent now expands its CRUD
children and declared child routes side by side.

| File | Change |
| --- | --- |
| `src/lib/engine/types.ts` | Allow `UiRouteConfig.children` to be a decorated route class and add optional fixed `modelId` route config. |
| `src/lib/engine/helpers.ts` | CRUD expansion now depends only on `model` without `operation`, at every route depth. A model parent gets its generated CRUD children plus declared child routes. Decorated child classes expand through `recordedUiRoutes`; fixed `modelId` goes into `data.modelId`. |
| `src/lib/engine/routes.spec.ts` | Added cases for decorated child classes, CRUD on parent and child, child menu preservation, and single-route READ record routes with fixed IDs or `:modelId`. Existing cases unchanged. |

## Gates

| Check | Result |
| --- | --- |
| Baseline `npx ng test app --watch=false` before edits | **103 files, 1325/1325 tests passed.** |
| `npx ng test app --watch=false --include='**/engine/routes.spec.ts'` | Passed after correction; 33 route tests passed within the combined gate below. |
| Full suite after batch 1 | Not rerun; final full suite belongs to the task's final gate after later batches. |

## Batch 2 — agnostic default page

| File | Change |
| --- | --- |
| `src/lib/components/page/page.component.ts|html|scss` | Added standalone `DcfPageComponent` with one `ngx-decaf-renderer`, a small page root, and declarative `CPTKN` registration for the library list and CRUD form. |
| `src/lib/components/page/theme.ts` | Added the page root class slot. |
| `src/lib/components/page/README.md` | Documented route data, overrides, renderer contract, and verification. |
| `src/lib/components/page/page.component.spec.ts` | Added root theme and one-renderer spec. |
| `src/lib/components/index.ts` | Exported the new page component. |
| `src/lib/directives/page.directive.ts` | Added route-data handling for generated page routes, resolved model/component/renderers/props, and `pageOverrides` precedence. Existing pinned pages with only `data.modelName` and a `basePath` keep the old parameter flow. |
| `src/lib/directives/page.directive.spec.ts` | Added route data mapping, page override precedence, list/form selection, and fixed record route specs. |

| Check | Result |
| --- | --- |
| Combined gate: `npx ng test app --watch=false --include='**/engine/routes.spec.ts' --include='**/directives/page.directive.spec.ts' --include='**/components/page/page.component.spec.ts'` | **3 files, 49/49 tests passed.** |
| `npx tsc -p tsconfig.lib.json --noEmit` | Passed. |
| `npx tsc -p tsconfig.spec.json --noEmit` | Passed. |
| Full suite, lint, tsc, app build, browser | Deferred to final task gate after later batches. |

`DECISION FLAGGED FOR REVIEW: page-specific override values use one `pageOverrides` object input vs separate page inputs for each route-data key — one object keeps page overrides distinct from same-name route data inputs, so precedence remains explicit under Angular component input binding.`

## Batch 3 — parallel shell app

| File | Change |
| --- | --- |
| `src/app/shell/app.component.ts|html|scss` | Added a standalone app root with only `ion-app` and `ion-router-outlet`. |
| `src/app/shell/app.routes.ts` | Added `AppRoutes` with one `DcfShellComponent` layout parent and nested decorated routes for redirect, login, dashboard, both builders, Categories, and not-found. Categories retains its existing `CategoryPage` lazy loader and expands through the model CRUD route rules. Login carries `showMenu: false`. |
| `src/app/shell/app.config.ts` | Copied the current app providers, retained the seed initializer and page transition provider, and replaced direct router setup with `provideDecafRoutes(AppRoutes, ...)`. The default page loader stays lazy. |
| `src/app/shell/app.routes.spec.ts` | Added route transformation checks for the shell parent, every current path, redirect, menus, Category model/menu/CRUD children, hidden login menu, and final wildcard. |
| `src/main.ts` | Changed only the app component and config imports to the parallel shell. |

| Check | Result |
| --- | --- |
| `npx ng test app --watch=false --include='**/app.routes.spec.ts' --include='**/engine/routes.spec.ts'` | **2 files, 34/34 tests passed.** |
| `npx tsc -p tsconfig.app.json --noEmit` | Passed. |
| `npx ng build app` | Passed. Existing Angular unused-import warnings and the `container.component.scss` style budget warning remain. |
| Full suite / browser | Not run in this batch. After batch 2, orchestrator reported full suite **1334/1334 green**. |

`DECISION FLAGGED FOR REVIEW: Dashboard keeps no `menu` entry, matching today's `src/app/app.routes.ts` vs adding a Dashboard menu entry — the current source route has no menu, and the task also requires preserving its menu entries and behavior.`

## Skills and limits

The Skill tool was unavailable in this session. Me read the required local skill files directly: `decaf-angular-renderer`, `decaf-angular-pages`, `decaf-angular-component`, `decaf-angular-testing`, `angular`, and `typescript`. Renderer contract D1–D4 was reviewed; this batch did not edit renderer inputs or templates.

## Batch 4 — row click and page-title i18n investigation

| File / area | Change or finding |
| --- | --- |
| `src/lib/components/list/list-item/list-item.component.html` | Row-body click now dispatches `READ` only when that operation is allowed, and passes the row element as upstream does. `$any(component)` bridges the Ionic `IonItem` template-ref type to the existing `HTMLElement` handler contract. |
| `src/lib/components/list/list-item/list-item.component.ts` | Exposed the `READ` operation constant to the template. |
| `src/lib/components/list/list-item/list-item.component.spec.ts` | Added a READ-denied row case; it verifies row button behavior and no emitted event. |
| Page title root cause | `DcfPageDirective.pageTitle` builds the correct `Category.title` key; that key exists in both `src/assets/i18n/en.json` and `pt.json`. The legacy Category template passes the key directly into `DcfCardComponent`, whose heading renders `title()` as plain text without translation. The key is present and translation setup is not the fault. |
| Page title fix status | No safe in-scope fix exists: `src/app/pages/alfred/category.page.html` and card component files are outside allowed write paths; changing the directive getter would break existing tests and its key-return contract. Left behavior intact and flagged below for user direction. No `ion-content` or `ion-refresher` placement changed. |

`DECISION FLAGGED FOR REVIEW: leave raw Category page title unchanged vs edit the Category template or shared card renderer — the root cause is the consumer template not translating its key, while both required repair locations are outside the allowed paths; changing `pageTitle` would also break its existing key contract/spec.`

| Gate | Result |
| --- | --- |
| `npx ng test app --watch=false --include='**/list-item.component.spec.ts'` | **1 file, 17/17 tests passed.** |
| Final `npx ng test app --watch=false` | **105 files, 1336/1336 tests passed**, versus baseline **1325/1325** and batch-2 orchestrator **1334/1334**. |
| `npx ng lint lib` | Passed. |
| `npx tsc -p tsconfig.lib.json --noEmit` | Passed. |
| `npx tsc -p tsconfig.app.json --noEmit` | Passed. |
| `npx ng build app` | Passed. Existing unused-import warnings and `container.component.scss` budget warning remain. |
| Browser smoke | Playwright package and Chromium are installed. `ng serve app --host 127.0.0.1 --port 4200` failed with `listen EPERM`; sandbox did not allow binding a local port. No screenshots were captured. |
| `git diff --check` on Batch 4 files | Passed. |
| `git status --short` | Checkout contains pre-existing unrelated dirty paths as listed earlier. Batch 4 changed only the three allowed list-item files plus this report; no i18n JSON was changed because both keys exist. |

The Skill tool was unavailable. Me read required skill files directly: `decaf-angular-renderer`, `decaf-angular-pages`, `decaf-angular-component`, `decaf-angular-testing`, `angular`, and `typescript`. Renderer contract D1–D4 was reviewed; Batch 4 did not edit renderer inputs or templates.

No Storybook story was added because stories are outside the task's allowed write paths. No commit was made. Token usage and cost: no usage or cost counter is exposed by the available tools, so totals are unavailable.
