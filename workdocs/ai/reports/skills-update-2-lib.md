# Skills update 2 — lazy route models, `ngxProviders`, single declaration

Date: 2026-12-09. Scope: `workdocs/ai/skills/**` except `decaf-angular-component/SKILL.md`. Documentation only;
no `src/**`, config, spec or story touched. The skill files already carried uncommitted edits from an earlier
pass, so `git diff -- workdocs/ai/skills` is cumulative (this pass plus the earlier one).

## Facts verified in code before writing

- Nothing in `src/lib` reads a model's static `providers`/`ngxProviders` (grep of `src/lib` and the secondary
  entries: only `DcfPageComponent.providers`, the `page.providers` route-data input, matches).
- Route `providers` is forwarded verbatim to Angular's `Route.providers`: `RouteReservedKeys` in
  `src/lib/engine/routes.ts` (line ~86); it is also in `NEVER_INHERIT_KEYS`. It only feeds the route injector.
- `provideDecafDynamicComponents` (`src/lib/shared/dynamic-components.ts`) boots the engine and merges
  `DcfRendererComponent`, `DcfPageComponent`, `DcfToastComponent`, `DcfLoadingComponent` first, without duplicates.
- No `verbatimModuleSyntax` / `preserveValueImports` in `tsconfig*.json`, so TypeScript elides an unused named
  value import: the "removing `ngxProviders` unloads the component" claim holds for this repo.

## Files changed

- `decaf-angular-pages/SKILL.md` — "Register" row rewritten as "Declare once, in the model that renders it" with
  `static ngxProviders`, no route spread, engine-does-not-read note; library-components row: route `providers`
  only feeds Angular's route injector; forms row: `@uionrender`, "component full of template HTML", pixel
  compare before/after; route-model row: lazy chunk carries handlers/components, constructor lists nothing,
  static imports are the exception; kanban paragraph: `static ngxProviders`, route lists nothing.
- `decaf-angular-pages/template.md` — page comment and checklist: `static ngxProviders`, never also in page, route
  or `app.config.ts`.
- `decaf-angular-pages/references/route-declaration-variants.md` — matrix rows 2 and 7, declaration-forms table,
  lazy-default paragraph, "Component registration" bullets rewritten (declare once, engine does not read
  `ngxProviders`, TypeScript drops an unused import, route `providers` unrelated), view-models bullet,
  `ClockPageModel` snippet (`ngxProviders`, constructor-spread example removed), kanban bullet, demo note.
- `decaf-angular-pages/references/model-version-of-a-page.md` — step 2: declare once in
  `static ngxProviders`, route lists nothing, removal unloads the component.
- `decaf-angular-pages/references/route-views-and-handlers.md` — view model loader carries its own
  `ngxProviders`; never repeat a component already in the route model's list.
- `decaf-angular-renderer/SKILL.md` — "Dynamic component registration": declared once in the rendering model's
  `static ngxProviders`, engine does not read it, route `providers` only feeds the route injector; checklist line.
- `decaf-angular-renderer/references/renderer-architecture.md` — "Dynamic registry" paragraph and capability 9
  rewritten (import-driven registration, no route spread).
- `decaf-angular-renderer/references/renderer-examples.md` — model-builder registry gap: `static ngxProviders`.
- `decaf-angular-consumer-migration/references/api-map.md` — CPTKN migration: move app components to the
  rendering model's `static ngxProviders`, prefer lazy route models.

Left unchanged on purpose (different `providers`, still true): `decaf-angular-testing/SKILL.md:83` and
`decaf-angular-renderer/references/decorators-engine-contract.md:76` (page component's Angular providers and
`By.directive`); renderer SKILL "Runtime model-builder preview" (a library component's own `CPTKN` catalog);
storybook `getStoryMeta(..., providers)`; route-access `provideDecafAccessRules` providers; `fullscreen`,
camera and scanner text (rule 5, kept as is).

## Rules not applied, and why

- `decaf-angular-component/SKILL.md` (owner's file, not edited). It would need:
  - Row ~172 (component that materializes other components): keep for LIBRARY components only, and say the list
    is the component's own `@Component({ providers })` / `CPTKN` catalog; an app consumer never lists `Dcf*`.
  - Row ~173 ("The host page declares the hosted dynamic component and all components it renders in the page
    `providers`") contradicts rule 3. Replace with: "A page or route never lists library components; an APP
    component rendered by tag is declared once, in the model that renders it (`static ngxProviders`), see
    `decaf-angular-pages`."
- `decaf-angular-pages/SKILL.md` frontmatter `description` and `index.md` row still say "dynamic-component
  providers". Frontmatter is frozen by scope; suggested wording: "dynamic-component registration (`ngxProviders`)".
- The demo code still predates the rules: app models use `static providers` and list `Dcf*` components
  (e.g. `src/app/models/KanbanPageModel.ts:93`, `GanttPageModel.ts:127`), and `src/app/AppRoutes.ts:251+`
  puts library components in route `providers`; `src/app/app.config.ts` has no `CPTKN` entry. `src/**` is out
  of scope; the skills describe the target state and `route-declaration-variants.md` says to follow it, not the demo.

## Decisions flagged

- DECISION FLAGGED FOR REVIEW: constructor (eager) route models list nothing in the route vs keeping a route spread
  `providers: [...XModel.ngxProviders]` — the static import of the model module already runs its imports, and
  rule 3 says route `providers` is unrelated to registration, so the spread was removed everywhere.
- DECISION FLAGGED FOR REVIEW: kept "a list that references a component only keeps the value import alive" for a
  library component's own `CPTKN` catalog (model-builder) vs calling that a separate mechanism — `CPTKN` is an
  Angular provider value; its only registration effect is the same kept-alive import.
- DECISION FLAGGED FOR REVIEW: pixel compare phrased "before and after (same viewport)" vs adding "both themes" —
  the owner named only before/after; `model-version-of-a-page.md` "Done means" already asks for same-viewport screenshots.
- DECISION FLAGGED FOR REVIEW: `renderer-examples.md` model-builder gap says "generated or route model's
  `static ngxProviders` (or import its module before preview)" vs route model only — a runtime-generated model
  has no route, so the import must exist somewhere evaluated before preview.
