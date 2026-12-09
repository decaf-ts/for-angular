---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-24
resolved_by: "codex/gpt-6-luna"
resolved_at: "2026-11-24"
resolution: "fixed"
resolution_note: "full title keys translate as supplied; unresolved titles fall back to the app name; verified on six routes"
---

# Model routes show a raw composed key in the browser tab title

## Found while

While verifying the model-route batch in the running demo app on 2026-11-24.

## Symptom and reproduction

Open `/models/code-editor-model` or `/models/scrum-model`. The page heading is translated, but `document.title` is `for-angular - component.dcf_page.menu.features.codeEditor` (or the corresponding Scrum key). Route declarations set `title: 'menu.features.codeEditor'` and have no `locale`.

Open `/demos/categories`, which has a `locale` and no `title`; `document.title` remains `SaaSKit Angular`.

## Evidence

`src/lib/shared/helpers.ts:52-68` prefixes the explicit title with the locale whenever it does not already contain `${locale}.`. The translation service returns an unresolved key as a string, so the composed key survives.

`src/lib/directives/page/page.directive.ts:199-210` resolves the title and passes it to `NgxMenuService.setPageTitle`. `src/lib/services/menu/menu.service.ts:78` updates the browser title.

## Suggested starting point

Fix title-key qualification at the shared title-resolution helper. Translate a full key as supplied; qualify a bare title with the locale; keep no-title resolution on `${locale}.title` or `${locale}.${operation}`. Check the upstream helper before changing behavior and document any intentional divergence in a `MIGRATION NOTES` block.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Fix (codex gpt-6-luna, 2026-11-24): src/lib/shared/helpers.ts only prefixes the locale onto a bare title (a title that contains no dot), so a full translation key such as `menu.features.codeEditor` is translated as it is. src/lib/directives/page/page.directive.ts resolves the title key itself, uses the page title getter when the route sets no title, and hands an empty page title to the menu service when a translatable title does not resolve, so the browser tab falls back to the app name instead of a raw key. Reproduction: the helper spec failed before the fix with `component.dcf_page.menu.features.codeEditor`. Divergence from upstream recorded in a MIGRATION NOTES block (upstream returns an explicit page title verbatim and has no matching helper).

Verification (codex): helpers.spec.ts 17 passed, page.directive.spec.ts 24 passed; tsc lib and tsc spec exit 0; `npx ng lint lib` -> "All files pass linting."; `npm run docs` exit 0.

Verification (orchestrator): `npx ng test app --no-watch --include="**/helpers.spec.ts" --include="**/page.directive.spec.ts"` -> 2 files, 41 tests passed, exit 0. In-app browser on the dev server: full loads of /models/code-editor-model -> `for-angular - Code Editor`, /models/scrum-model -> `for-angular - Scrum` (both showed the raw composed key before); /demos/categories, /demos/listOnly and /builders/model -> `for-angular`; /features/charts keeps the static `SaaSKit Angular`. In-app navigation through the menu (code-editor-model, listOnly, categories, scrum-model, builders/model, math-model): the tab title follows each route, with no raw key and no title left over from the previous route.


