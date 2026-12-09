# Report — routes part 1: `@UiRoute` + `provideDecafRoutes` (creation only) — 2026-09-28

Caveman mode.

## Files

Created:

- `src/lib/uiroutes/types.ts` — `UiRouteConfig` (extends `DecafRoute` + `model`/`views`/`operation`/`handlers`/`showMenu`, `children` re-typed as `UiRouteConfig[]`), `UiRouteView(s)`, `DecafRoutesOptions`, `UiRouteSource`, `RecordedUiRoute`.
- `src/lib/uiroutes/routes.ts` — `UiRoute(config)` property decorator (records `{ prop, config }` in the class `Metadata` under `UIROUTE_METADATA_KEY`, array-append = declaration order), `recordedUiRoutes()`, `toAngularRoutes()` (validation + full transformation), `provideDecafRoutes()`, `DEFAULT_LIST_COMPONENT`, metadata key. Full JSDoc (`providers.ts` style), `provideRouter` warning in the provider JSDoc.
- `src/lib/uiroutes/index.ts` — barrel.
- `src/lib/uiroutes/routes.spec.ts` — 29 tests, §3 items 1–13 covered (one test per behavior; each validation error; each default-page exception).

Changed:

- `src/lib/public-apis.ts` — one line: `export * from './uiroutes';`.

Nothing else touched. Nothing applied anywhere. Nothing committed.

## Transformation output — §2 `Categories` example (literal)

For `@UiRoute({ path: 'Categories', model: 'CategoryModel', menu: {...}, canActivate: [AuthGuard], views: { list: { tag: 'ngx-decaf-list', props: { type: 'infinite', createButton: true } }, crud: { tag: 'app-category-form', props: { allowClear: false } } } })`, `toAngularRoutes` yields:

```ts
{
  path: 'Categories',
  menu: { label: 'menu.categories', icon: 'ti-tag' }, // forwarded verbatim
  canActivate: [AuthGuard], // forwarded verbatim
  data: {
    modelName: 'CategoryModel',
    component: 'ngx-decaf-list',
    renderers: { create: 'app-category-form', read: 'app-category-form', update: 'app-category-form', delete: 'app-category-form' },
    listProps: { type: 'infinite', createButton: true, route: '/Categories' },
    formProps: { allowClear: false },
  },
  children: [
    { path: '', loadComponent: pageLoader },
    { path: ':operation', loadComponent: pageLoader },
    { path: ':operation/:modelId', loadComponent: pageLoader },
  ],
}
```

`pageLoader` = `options.pageComponent` (default page loader; `DcfPageComponent` NOT created, per prompt).

## Gates (foreground)

- `npx tsc -p tsconfig.lib.json --noEmit` — 0 errors.
- `npx tsc -p tsconfig.spec.json --noEmit` — 0 errors (skill-mandated extra check).
- `npx ng test app --watch=false --include='**/uiroutes/routes.spec.ts'` — 29/29 green.
- `npx ng test app --watch=false` (full suite) — **101 files / 1312 tests, all passing**, zero failures.
- `npx ng lint lib` — all files pass (one fix applied: `Array<T>` → `T[]`).
- `git status --short` — only `src/lib/uiroutes/` (new) + `src/lib/public-apis.ts` (M, the export line) from this task; everything else pre-existing (parallel work: `part2-*.png`, renderer files, etc.).
- `npm run docs` — NOT run: better-docs not installed (per `decaf-angular-testing` skill, report as-is).

## Skills

- `decaf-angular-testing` does not resolve via the Skill tool (not in catalog) — read `workdocs/ai/skills/decaf-angular-testing/SKILL.md` directly and applied it (commands, full-suite run, spec rules).
- `angular` and `typescript` invoked via Skill tool.

## DECISIONS FLAGGED FOR REVIEW

1. **DECISION FLAGGED FOR REVIEW: decorator records via `Metadata.get/set` array-append vs `metadata()`/`apply()` helper as `engine/decorators.ts` does — `metadata(key, value)` as a property decorator writes a single key on the class (each field would overwrite the previous one), so per-field recording in declaration order requires the explicit array under one key. Still uses `@decaf-ts/decoration` `Metadata` as required.**
2. **DECISION FLAGGED FOR REVIEW: fixed-operation route (`model` + `operation`) gets NO `data.component` default — §3 item 6 scopes the `'ngx-decaf-list'` default to CRUD routes, so `login`-style routes carry only `modelName` + `operation` (+ `views` keys when given). Alternative: apply the default to every model route.**
3. **DECISION FLAGGED FOR REVIEW: hand-declared `children` on a fixed-operation route still transform recursively — item 5 says "one route, no children", read as describing the generated shape; silently dropping declared children would lose config. Alternative: ignore `children` when `operation` is set.**
4. **DECISION FLAGGED FOR REVIEW: `features?: RouterFeatures[]` in `DecafRoutesOptions` — in Angular 21 `RouterFeatures` is the union of single feature objects (not an array), so the option takes an array and is spread into `provideRouter`.**
5. **DECISION FLAGGED FOR REVIEW: validation (`'**'` last, duplicate `path`, model-instance) runs on SOURCE configs only — the three generated CRUD children are constant and unique, so re-validating them is dead work. Alternative: validate the expanded output too.**
6. **DECISION FLAGGED FOR REVIEW: `reuseStrategy: false` spec asserts the injected strategy is NOT `IonicRouteStrategy` (not `toThrow()`) — Angular's `provideRouter` always registers its own default `RouteReuseStrategy`, so the token is never missing; "omits" means ours is absent.**

## Difficulties

- `CrudOperations` is a nominal string enum (`OperationKeys.*`) — `'create'` literal is rejected; specs use `OperationKeys.CREATE`.
- `EnvironmentProviders` is type-only in Angular 21 — spec asserts the wrapped non-array shape + live router config instead of `instanceof`.
- Angular output of `tsc`/test names came mangled in the terminal (identifier rewriting); verified file paths by grepping distinct paths.

## Needs user attention

- None blocking. Items 14–18 (DcfPageComponent, DcfPageDirective data reading, menu visibility, app migration, schematic) are for later prompts, per the split.
