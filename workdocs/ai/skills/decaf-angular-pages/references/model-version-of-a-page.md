# Building the `-model` version of an existing page

A `<name>-model` route renders what a hand-written page (`src/app/pages/<name>/`) renders, but through a
model, the default `DcfPageComponent` and the section layout, with no page class. First version done:
`/models/kanban-model` (model [`KanbanPageModel.ts`](file:///home/demerson/development/saaskit/angular/src/app/models/KanbanPageModel.ts),
handler [`KanbanHandler.ts`](file:///home/demerson/development/saaskit/angular/src/app/handlers/KanbanHandler.ts))
against `/features/kanban`. Use it as the analog. Second analog: `/models/cron-selector-model`
(`CronSelectorPageModel.ts`, `CronSelectorHandler.ts`; the hosted kit component gained `handlers`/`events` registries).

Before creating anything, check `AppRoutes.ts` for an existing route of that page: it may only sit in the wrong
menu group (then move it). If the request can mean a move or a new route, ask first.

## Steps

1. **Read the reference page first** (`.html`, `.ts`): list every binding, signal, output handler and action. That
   list is the work: each item becomes a model property, a prop, or handler logic.
2. **Route**: `{ path: '<name>-model', model: () => import('./models/<Name>PageModel').then((m) => m.<Name>PageModel),
   isCrud: false, title: 'menu.<key>', menu: {...} }` (always prefer lazy; `isCrud: false` because a loader's decoration
   is unreadable at declaration; the eager form `model: <Name>PageModel, providers: [...<Name>PageModel.ngxProviders]`
   stays valid when the route needs the class at declaration or an eager screen is wanted) in `AppRoutes.ts`, as a child of the `models!` group (never Features). `title` is an i18n key; without it the
   default page shows no header. If the reference page shows its title inside the content, use
   `ngx-decaf-card-title` in the model and omit the route `title` (avoids a duplicate header).
   `ngx-decaf-card-title` / `ngx-decaf-card-description` render their `content` input: put the i18n key in the
   `@uielement` props with `translatable: true`; the model property value alone renders nothing. Declare each APP
   component the model renders by tag ONCE, in the model: `static ngxProviders = [App<X>Component];`. A lazy route
   lists nothing; an eager route only spreads that list (the import runs when the model module is evaluated; nothing in the library reads `ngxProviders`,
   it only keeps the import alive, so removing it unloads the component). Never list library components (section, card-title, the hosted `Dcf*` component,
   searchbar...): they register through `@Dynamic()`.
3. **Root model**: `@uilayout('ngx-decaf-section', true)` with one `@uichild(ChildModel.name, 'ngx-decaf-section',
   { ...props })` per block and `@uielement('<tag>', { ...inputs })` for the hosted component. Place blocks with
   `@uilayoutprop(1 | 'auto' | 'expand' | 'full')`.
4. **A `@uichild` replaces the child model's class props wholesale** (shallow `Object.assign`, lesson L-180). Put
   `className`, `flexMode`, `match`, `framed`, `outline`, `rounded`, `padding`, `centered` on the `@uichild` props,
   never on the child model's `@uilayout`: they silently never arrive otherwise (this was the "className does not
   reach the section" bug).
5. **Section knobs** ([`section/README.md`](file:///home/demerson/development/saaskit/angular/src/lib/components/section/README.md)):
   `framed` is the master switch for border, rounded corners and padding; `outline`, `rounded`, `padding` and
   `centered` override each part individually (unset follows `framed`, like the card `borders` knob).
6. **Row layout**: in a flex row use `'auto'` for items that keep their width and one `'expand'` item to take the
   free space; the item after the `expand` one sits at the far end. `className` on a field goes through the
   field's own `elementClass`: check the component template actually applies it (the searchbar did not until its
   root used `elementClass`), and use `w-full md:w-[330px]`-style breakpoint classes there.
7. **State and actions**: whatever the page kept in signals (filters, toggles, counters, reset) moves to a static
   handler class: see the renderer skill reference
   [`handler-driven-state.md`](../../decaf-angular-renderer/references/handler-driven-state.md). Any hosted
   component property the handler must drive has to be a `model()`, and a component outside `DcfBaseDirective`
   needs `handlers`/`events` `model()` signals or its `render` hook never fires.
8. **i18n**: keys in the APP catalogs only (`src/assets/i18n/en.json` + `pt.json`).
9. **Helper components needed only by this page** (a host that swaps a decorated tag, a controls row, a text block)
   are created in the app: `src/app/components/<name>/`, `app-` selector, `App<Name>Component`, `theme.ts`, README,
   spec (see `card-title`, `switcher`). Never in `src/lib` or a secondary entry such as `src/charts`. A generic gap
   in a kit component (for example a missing `content` input) is fixed generically in the kit, not cloned in the
   app. Rule and reason: the "needed ONLY by the app" row of [`SKILL.md`](../SKILL.md).

## Done means

- The two routes look the same side by side (take a screenshot of each at the same viewport) and behave the same:
  every control of the reference page does its job on the model route.
- Handler spec passes, `npx tsc -p tsconfig.app.json --noEmit` is clean, specs of every lib component touched pass.
- A touched library component keeps its public API: switching `input()` to `model()` is backward compatible, but
  record it in that component's README and spec (and `src/kanban`, `src/gantt`, ... flow back to the upstream
  repository at the merge, so list the change for the merge notes).
- Do not seed data (`src/app/ram/seed.ts`) and do not edit the reference page.
