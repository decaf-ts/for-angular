# Skills update 3 — eager route model form restored next to the lazy preference

Date: 2026-12-09. Scope: `workdocs/ai/skills/**` except `decaf-angular-component/SKILL.md`. Documentation only;
no `src/**`, config, spec or story touched. `git diff -- workdocs/ai/skills` is cumulative (passes 1, 2 and 3).

Owner correction applied: lazy route models are ALWAYS preferred, and the eager constructor form
`model: XPageModel` + `providers: [...XPageModel.ngxProviders]` is documented again as a valid, supported
reference form. Pass-2 content (lazy preference, `ngxProviders` meaning, no `Dcf*` listing, `CPTKN` only for
out-of-route components, forms as models) is kept.

## Facts verified in code before writing

- Route `providers` is forwarded verbatim to Angular's `Route.providers`: `RouteReservedKeys` in
  `src/lib/engine/routes.ts` (line ~86, copy loop ~384). Route injector only, no registry effect.
- CRUD inference (`routes.ts` ~363-379): a constructor model's `getDecoratedOperation` / `modelSupport` are read
  at declaration; a loader is unreadable, so CRUD children expand unless `isCrud: false` or `operation`.
  A constructor model with `@uimodel` and no `@uilistmodel` gets no CRUD children (no `isCrud: false` needed).
- `modelBlockedOperations` (`routes.ts` ~513) passes the `model` value to `isOperationBlocked`
  (`@decaf-ts/core` `utils.js:41`), which reads `Metadata.get(ctor, ...)`; a loader function has no metadata,
  so a lazy route derives no `blockOperations`. Added as a reason to use the eager form.
- Nothing in `src/**` reads `ngxProviders` (grep empty).

## Files changed

- `decaf-angular-pages/SKILL.md` — "Declare once" row: lazy preferred (route lists nothing), eager constructor +
  `providers: [...XPageModel.ngxProviders]` valid, spread is not a second declaration, loader cannot spread;
  "Route `model` forms" ②: eager form with exact semantics (when it applies, route injector only, registry effect
  from module evaluation); kanban paragraph: lazy lists nothing, eager spreads.
- `decaf-angular-pages/references/route-declaration-variants.md` — matrix row 2 (eager form-only + spread),
  row 3 eager alternative, new row 8 (component model, eager); declaration-forms constructor row; preference
  paragraph; "Component registration" bullets (lazy vs eager spread, route `providers` vs registry, no
  hand-written route entries, eager view models); `ClockPageModel` eager route example restored next to the lazy
  one; kanban eager alternative (no spread, no `isCrud: false`) + two bullets.
- `decaf-angular-pages/references/model-version-of-a-page.md` — step 2: "always prefer lazy", eager form valid;
  route lists nothing (lazy) or only spreads the model list (eager).
- `decaf-angular-pages/references/route-views-and-handlers.md` — view model: always prefer lazy; eager class view
  model list may be spread into route `providers`.
- `decaf-angular-pages/template.md` — page comment and checklist: route only references the list via the eager spread.
- `decaf-angular-renderer/SKILL.md` — registration bullet and checklist line: lazy always preferred, eager spread
  valid, semantics of route `providers`.
- `decaf-angular-renderer/references/renderer-architecture.md` — "Dynamic registry": lazy vs eager evaluation
  point, spread, loader cannot spread, route `providers` has no registry effect.
- `decaf-angular-renderer/references/renderer-examples.md` — model-builder gap: lazy lists nothing, eager spreads.
- `decaf-angular-consumer-migration/SKILL.md` — bootstrap paragraph: always prefer lazy; eager form valid.
- `decaf-angular-consumer-migration/references/api-map.md` — CPTKN bullet: same.
- `decaf-angular-route-access/SKILL.md` — `blockOperations` rule 2: a lazy loader derives nothing; declare
  `blockOperations` on the route or use the eager form.

## Not applied, and why

- `decaf-angular-component/SKILL.md`: owner's file, out of scope (pass-2 suggestions still stand).
- The removed pass-1 "constructor-spread" snippet is not in git (it existed only as an uncommitted edit), so it was
  rewritten from the owner's description instead of restored verbatim.
- Demo code (`src/app/**`) still uses `static providers` and lists `Dcf*` in route `providers`; out of scope.

## Decisions flagged

- REVERSED: pass 2's first flagged decision ("constructor (eager) route models list nothing in the route", spread
  removed everywhere) is overturned by the owner's correction; the spread is restored as the eager reference form.
- DECISION FLAGGED FOR REVIEW: eager component model added as a new matrix row 8 vs folding it into row 7 — a
  separate row keeps row 7 the lazy default and makes the eager reference form searchable.
- DECISION FLAGGED FOR REVIEW: kanban eager example has no spread vs `providers: [...KanbanPageModel.ngxProviders]`
  — `KanbanPageModel` declares no `ngxProviders` (library component only) and spreading `undefined` throws.
- DECISION FLAGGED FOR REVIEW: added "`blockOperations` derived from `@BlockOperations`" as an eager-form trigger and
  edited `decaf-angular-route-access/SKILL.md` vs limiting the change to the skills pass 2 touched — verified in
  code, and the owner asked for the lazy/eager rule in every skill that talks about routes.
- DECISION FLAGGED FOR REVIEW: "never hand-write a component in route `providers` outside the spread" vs allowing
  ad hoc entries — keeps the single-declaration rule (the model's list is the only declaration).
