# Docs update — registration, lazy routes, page fullscreen, camera/scanner (2026-12-09)

Documentation only. No code, spec, story or config was changed. Facts were checked against
`src/lib/shared/dynamic-components.ts`, `src/lib/engine/routes.ts` (`isModelLoader`, `isCrud`,
`assertValidModel`), `src/lib/components/page/page.component.{ts,html}`, `package.json` (zxing in
`devDependencies`, `sideEffects: true`), and the consumer app (read-only) for the `static providers`
spread pattern and the camera import.

## Files changed

| File | Change |
| --- | --- |
| `workdocs/ai/skills/decaf-angular-pages/SKILL.md` | Replaced the "hosted-component providers" and "dynamic hosted components" rows with "Register an app component once" (static providers, spread, lazy note) and "Library components are never listed" (`@Dynamic()`, `CPTKN` in `app.config.ts` only for components outside routes, base components merged); added rows for page `fullscreen` and "forms are models with handlers"; rewrote the route `model` forms row to make the lazy loader the default (with `isCrud: false` for form-only/component models); Categories example now lazy; component-model paragraph and template intro no longer list library components. |
| `workdocs/ai/skills/decaf-angular-pages/references/route-declaration-variants.md` | Matrix: lazy form-only first (with `isCrud: false`), eager only for the spread case, entity and component-model rows lazy; declaration-forms table reordered with loader preferred and its caveats; new "Component registration" section with one minimal example (model `static providers`, lazy route, constructor route spread, `app.config.ts` `CPTKN` line) and the view-model spread rule; kanban example now lazy, `isCrud: false`, no `providers`, with the secondary-entry side-effect import note; demo-reference note that `src/app` routes predate these rules. |
| `workdocs/ai/skills/decaf-angular-pages/references/model-version-of-a-page.md` | Step 2: lazy route with `isCrud: false`; replaced "mirror the list in `static providers`" (double declaration) with one list in `static providers`, spread only for a constructor model, library components never listed. |
| `workdocs/ai/skills/decaf-angular-pages/references/route-views-and-handlers.md` | View `model` forms (prefer lazy; route-level `model` rejects instances); example route model now lazy. |
| `workdocs/ai/skills/decaf-angular-pages/template.md` | Removed the `providers: [<HostedComponent>]` slot; checklist states library components are never listed and app components go once in the route model's `static providers`. |
| `workdocs/ai/skills/decaf-angular-renderer/SKILL.md` | "Dynamic component registration" rewritten: `@Dynamic()` on module evaluation, providers only keep an import alive, library vs app components, `app.config.ts` + `provideDecafDynamicComponents` behaviour and location; summary bullet updated. |
| `workdocs/ai/skills/decaf-angular-renderer/references/renderer-architecture.md` | "Dynamic registry" paragraph aligned with the same rules. |
| `workdocs/ai/skills/decaf-angular-renderer/references/renderer-examples.md` | Model-builder example: host lists nothing (builder owns its `CPTKN` catalog of library components); dropped the page-level `providers` snippet. |
| `workdocs/ai/skills/decaf-angular-consumer-migration/SKILL.md` | `provideDecafDynamicComponents` now in `src/lib/shared/dynamic-components.ts`; registration target for consumer bootstrap. |
| `workdocs/ai/skills/decaf-angular-consumer-migration/references/api-map.md` | Migration bullet: keep `CPTKN` provider for out-of-route components only, drop `Dcf*` entries, move app components to route models' `static providers`. |
| `src/lib/components/page/README.md` | View `model` note (prefer lazy, route-level rejects instances); `ion-content` always fullscreen; what `fullscreen: true` removes (container, card, card title; tab title still resolves). |
| `src/camera/README.md` | Self-registration through `@Dynamic()`; never list it in `providers`. |
| `src/scanner/README.md` | zxing packages are library dev dependencies only; self-registration, never listed. |

## Rules not applied (out of scope) — owner action needed

1. **`workdocs/ai/skills/decaf-angular-component/SKILL.md`** (owner's change in progress, not edited). Needs:
   - Line 173, row "The host page declares the hosted dynamic component and all components it renders in the page
     `providers` listed directly (... `providers: [DcfHostedComponent, DcfCrudFormComponent, ...]`)": contradicts
     rules 1–2. Replace with: consumers never list library components; an app component rendered by tag is listed
     once in its route model's `static providers`.
   - Line 172, row "A component that materializes OTHER components ... must declare every component it can render in
     its own `providers`": scope it to library-internal catalogs (model-builder's `CPTKN` list) or mark it as subject
     to the flagged decision below.
2. **Global `angular` skill** (`/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md:209`), current:
   "Register dynamic rendering-engine elements as providers: boot via `provideDecafDynamicComponents(...)` in
   `app.config.ts`, passing app-local dynamic components as arguments". Proposed: "Boot the engine with
   `{ provide: CPTKN, useValue: provideDecafDynamicComponents(...) }` in `app.config.ts`, listing only components
   rendered outside every route (none is fine). List each app component rendered by tag once, in its route model's
   `static providers`; never list library `Dcf*` components."
3. **`workdocs/ai/project/instructions.md`** Decision "Dynamic component registration is declarative and minimal: add
   to `providers` only renderable components absent from the component, its projected components and its host
   imports/providers. The default `DcfPageComponent` already provides list, crud-form and fieldset" and **lesson
   L-191** (`workdocs/ai/LESSONS.md`, via `/dmc-learn` only): both still describe listing renderable library
   components in route `providers`. Update to rules 1–2.
4. **Demo app** `src/app/AppRoutes.ts` and `src/app/models/*PageModel.ts`: routes list library components
   (e.g. `DcfKanbanBoardComponent`, `DcfSectionComponent`) and duplicate model `static providers` lists
   (e.g. cron selector route vs `CronSelectorPageModel.providers`); most route models are eager. Code, not edited;
   docs now say to follow the skill, not the demo.
5. **`src/lib/shared/dynamic-components.ts`** JSDoc `@example` names `provideDynamicComponents` (wrong name; should be
   `provideDecafDynamicComponents`). Code comment, not edited.
6. **Root `README.md`**: has no entry-points list and is generated by `npm run docs` from `workdocs/*-*.md` (outside
   scope). Add `camera` and `scanner` to the entry-point list in the source section if one is introduced.

## Flagged decisions

- DECISION FLAGGED FOR REVIEW: secondary-entry library components referenced only by a tag string get a side-effect
  `import '@decaf-ts/for-angular/<entry>';` in the model module vs listing them in `static providers` — rule 2 says
  only "any import from `@decaf-ts/for-angular`" registers components, which covers the primary entry; a secondary
  entry (`/kanban`, `/cron`, `/camera`, `/scanner`) is evaluated only when the app imports from it. Listing would break
  rule 2; the package declares `sideEffects: true` (verified in the root `package.json` and the built
  `dist/lib/package.json`), so the bare import survives bundling. The consumer avoids the
  question by importing `DcfCameraComponent` in an app component's `imports`.
- DECISION FLAGGED FOR REVIEW: lazy form-only/component model routes documented with `isCrud: false` vs leaving the
  default — `routes.ts` cannot read a loader's decoration at declaration, so `isCrud` defaults to expanding CRUD
  children; the repo's own `login-form` route already sets `isCrud: false`.
- DECISION FLAGGED FOR REVIEW: library-internal catalogs (model-builder `CPTKN` list, `DcfPageComponent` providers)
  kept as documented vs treating rule 2 as "never listed anywhere" — the rule targets consumer declarations (routes,
  models, `app.config.ts`); the library code still does it, and docs must match code.
- DECISION FLAGGED FOR REVIEW: eager constructor `model` kept as an allowed form (only when the route needs the
  decoration at declaration: CRUD inference without `isCrud: false`, a decorated fixed operation; it then spreads
  `[...XPageModel.providers]`) vs forbidding it — the consumer app uses constructor models with that spread; rule 4
  says "prefer", not "always". A lazy model already registers its app components at resolution, so the spread is a
  consequence of the eager choice, never a reason for it.
- DECISION FLAGGED FOR REVIEW: `CategoryModel` / `KanbanPageModel` examples converted to lazy loaders vs keeping them
  eager to match the demo app — rule 4 asks examples to follow the new rule; the demo app is out of scope.
