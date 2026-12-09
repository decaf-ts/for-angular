---
author: claude/glm-5.3-flash
session: 95e0cd87-6db8-4f99-b03b-bd3c03627664
date: 2026-10-09
---

# TICKET — Smart `@uiguard`: per-slot `@uican*` decorators and `herda` key-inheritance mode

## What is missing

A redesign of the route access declaration API in `src/lib`:

1. One `@uican*` decorator per native Angular guard slot, each writing its own metadata key:
   - `@uicanactivate(fn)` → `route.canActivate = [fn]`
   - `@uicanactivatechild(fn)` → `route.canActivateChild = [fn]`
   - `@uicanmatch(fn)` → `route.canMatch = [fn]`
   - `@uicandeactivate(fn)` → `route.canDeactivate = [fn]`

   Each is type-safe: `@uicanactivatechild(fn: CanActivateChildFn)` rejects a fn of the wrong slot at compile time (today `canActivate` and `canActivateChild` have identical runtime signatures and are indistinguishable at runtime — this is why per-slot decorators were chosen over a tuple `@uiguard(['canActivateChild', fn], ...)`).

2. `@uiguard(props, herda?)` becomes props + inheritance only. `props` holds app access keys (`requires`, `roles`, `namespaces`, `blockOperations`, app-specific keys) — never guard keys (those are reserved, written by the `@uican*` decorators). Second parameter:
   - `true` = children inherit every key the parent route declares except structural keys (`path`, `children`, `loadComponent`, `component`, `resolve`, `menu`, `data`, `redirectTo`, `pathMatch`, `providers`) and the guard slots;
   - `['k1','k2']` = inherit only the listed keys (unioned with the accumulated list from ancestors, current behavior);
   - absent = current default list (`DEFAULT_INHERIT_KEYS` in `src/lib/engine/routes.ts`).

3. `routes.ts` reads the `@uican*` metadata keys + the `@uiguard` metadata at route build time and assigns each to its `Route` slot. Decorators write distinct metadata keys so stacking never overwrites (lesson L-181).

## What stands in its place today

A single `@uiguard({...})` property decorator whose plain-object keys include everything, guard keys mixed with app keys, `inheritKeys` as a key inside the object (typed `string[]` only in `src/lib/engine/uidecorators/types.ts:84`), and no inheritance-`true` mode.

Live usage: `src/app/AppRoutes.ts:44` (`@uiguard({ requires: 'reports.view' })` on the access demo route) plus commented examples.

Reference skill: the relevant one is `workdocs/ai/skills/decaf-angular-route-access` (must be updated together with `references/examples.md`, which holds 13 worked cases).

## What is blocked by its absence

- App keys unknown to the library can only descend to CRUD children by listing each in `inheritKeys` by hand; a `true` mode would remove the footgun "keys outside the list never reach the leaf".
- No type-safe way to pick the guard slot (canActivate vs canActivateChild are the same function shape at runtime); today the object key is trusted blindly.
- A child route cannot stop the inheritance of an ancestor's `true`/accumulated list.

## Open design points the owner must settle before implementation

Discussed 2026-10-09, still pending as of ticket creation:

1. Back-compat: keep the current object form `@uiguard({ requires })` as a deprecated overload, or break and migrate the one live call site (`src/app/AppRoutes.ts:44`)?
2. Reset semantics: a child under an ancestor `herda: true` that wants to stop inheritance — `@uiguard(props, false)` zeroes the inherited list?
3. Whether guard keys present in `props` throw or warn-and-ignore.

## Suggested starting point

- Decorators: `src/lib/engine/uidecorators/decorators.ts` (next to `uiguard`, `uipage`, `uiroutes`); metadata keys in `constants.ts`, types in `types.ts` of the same folder.
- Route build: `src/lib/engine/routes.ts` — `transformRoute` (~L321-330, where `config.guard` is destructured today) and `inheritRouteKeys` (~L91).
- Contract specs: `src/lib/engine/contract/` (route inheritance cases). Update skill `decaf-angular-route-access` + `references/examples.md` in the same change.
- Per project rules: implement via `spec-lean` skill when dispatched.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
