---
name: decaf-angular-storybook
description: Project rules for writing and updating Storybook stories in src/stories so each story set covers every feature of its component. Use when the user says "criar story", "story do componente", "atualizar a story", "storybook", "stories", "autodocs", or when a component is created, migrated or its inputs/outputs/variants change. Do NOT use for unit tests (*.spec.ts), component structure (decaf-angular-component) or styling decisions (decaf-angular-styling).
---

# decaf-angular-storybook

A component is not done until its story is present, current and rendering.

## Required global skills — invoke before any edit

| Skill             | Why                                                                     |
| ----------------- | ----------------------------------------------------------------------- |
| `angular`         | Standalone components, signals, inputs/outputs used by the story hosts  |
| `typescript`      | Typed `Meta`/`StoryObj`, `I`-prefixed interfaces, `import type`, naming |
| `frontend-design` | Only when the story adds visual states or a new visual layout           |

Component rules live in `decaf-angular-component`, visual rules in `decaf-angular-styling`, specs in `decaf-angular-testing`.
**A new story sits beside its component** (`<component folder>/<name>.stories.ts`, next to the spec; owner decision
2026-12-24) and is written by the generator together with the component. The older ones are still in `src/stories/**` and
take the same place and frame when they move (TICKET-24-12-2026-03). Shared helpers stay in `src/stories/utils/`,
imported as `src/stories/utils/<name>`. Run: `npm run storybook` /
`npx ng run for-angular:storybook`.

## Coverage rule — every functionality, no exceptions

Read the component's `.ts` first and enumerate: every `input()`/`model()`, every `output()`, every
variant/union value, every state, every content slot. Then map each to a story:

| Component surface                                                                       | Story required                                                                                                                                                                                                               |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Default state with realistic args                                                       | `Default` (uses Meta `args`, drives Controls)                                                                                                                                                                                |
| Each value of a variant union (`color`, `size`, `type`, `lines`, `orientation`, …)      | One gallery story rendering **all** values side by side (`ColorVariants`, `Sizes`)                                                                                                                                           |
| Each boolean/state input (`disabled`, `readonly`, `error`, `loading`, `button`, `href`) | A story per state, args-driven                                                                                                                                                                                               |
| Each `output()`                                                                         | An arg wired with `fn()` from `storybook/test` so Actions logs it                                                                                                                                                            |
| Content projection slots / child components                                             | `ComposedContent` with the full projected structure                                                                                                                                                                          |
| Empty / missing / long-content edge cases                                               | `Empty`, `LongContent`                                                                                                                                                                                                       |
| Dark palette                                                                            | The closing `Dark mode` story ENTERS in dark (story decorator forces `dcf-palette-dark` on mount) and carries the in-canvas toggle. Other stories verify dark via the toolbar Theme toggle and must not add their own toggle |
| Public `theme` input                                                                    | `theme` in Meta `args` as `undefined` (object control) and one story binding `[theme]="theme"`                                                                                                                                  |
| Data-driven components (list, table, crud, filter, pagination)                          | A host story with deterministic mock data covering both paging modes and each item variant                                                                                                                                   |

Nothing in the component may be un-exercised by some story. A new input added later means a story
change in the same change.

## Canonical story set (the badge pattern) — default for every component

Whenever a component has variant-union inputs, the story file follows the canonical template
(`references/template.md`), in this order:

1. **`Default`** — the canvas is the real component driven purely by Controls, so the user can
   customize everything live. `Default = {}` (no render) ONLY when all content comes from inputs;
   WHEN the label/content is projected (`ng-content`), Default binds every input through a
   `render: (args) => ({ props: args, template: ... })` with a representative label — a pure `{}`
   default renders an empty shell.
2. **One gallery per variant union** — `Fills`, `Colors`, `Sizes`, `Shapes`, … each rendering all
   values side by side (one per input, not one per value).
3. **State stories** for boolean/state inputs (`Disabled`, `Loading`, …), args-driven.
4. **Slots gallery** (`Icons`, `ComposedContent`) when the component projects content.
5. **Edge case** (`LongContent`, `Empty`) when meaningful.
6. **`Dark mode`** closing the file: every color × fill plus the other variants. It ENTERS in
   dark mode — a story-level decorator applies `dcf-palette-dark` (+ storage + `colorScheme`) on
   mount, the same contract the toolbar global uses — and carries the in-canvas theme toggle
   button so the user can flip to light and back inside the story. Every component gets this
   story; it is never called "Theme Reaction Gallery".

Follow this set for every new or migrated component story file whenever possible. Per-value
stories (`Primary`, `DangerBlock`, …) are the exception — only when a single value needs extra
wiring a gallery cannot express. Data-driven components (list/table/crud) keep the paging/seed
coverage on top of this set.

## Migrating from for-angular — start from the upstream story, never from zero

When the work is a migration, also follow the Migrate mode of `decaf-angular-component`.

Before writing any story for a migrated component, look for one upstream, in this order:

1. the upstream `for-angular` repository: `src/stories/<name>.stories.ts`
2. the saaskit frontend sample: `src/frontend/src/stories/`

Both are read-only.

| Upstream state  | Action                                                                                                                                                                                                                                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A story exists  | Bring it into `src/stories/` and continue from it: keep its stories, names, args and structure, and fix only what the port requires (Angular 21 / Ionic 9 APIs, `Dcf*` names and `ngx-decaf-*` selectors, imports, decorators, stale or broken bindings, the traps below). Never rewrite it from scratch and never drop an upstream story. |
| No story exists | Write a new one following the coverage rule below                                                                                                                                                                                                                                                                                          |

After the port, audit the story against the migrated component's `.ts`: every `input()`/`model()`,
every `output()`, every variant value, state and slot must be exercised. Stories the upstream
lacked for an input are **added** to the ported ones. The result must cover all inputs and
variations, whether it came from upstream or was written here. Record deliberate omissions in the
story's JSDoc `@summary`.

## Migrating a story to the new meta pattern — keep the original behavior

When rewriting an EXISTING story file (local or ported) into the `getStoryMeta` shape, the rewrite
is a FORMAT change only: **the migrated file must keep the original's behavior and content** — the
story set, names, gallery contents, in-canvas controls (e.g. the theme toggle button in a
`ThemeReactionGallery` header), props/state wiring and edge cases. Read the old file first and
carry every piece over; dropping any of them is a regression, not a cleanup. Only fix what the
pattern genuinely requires (host components → inline templates, hand-rolled decorators → helper,
per-story mocks → RAM seed). If something in the original conflicts with a rule in this skill, keep
the original behavior and flag the conflict to the user instead of silently choosing.

## Meta pattern — mandatory for every new/updated story (the `list` pattern)

**Story file template: `references/template.md`** — the complete canonical file skeleton (copy,
replace placeholders, delete what does not apply). New components ship in this shape; when
touching an existing story file, migrate its meta to this shape in the same change.
**Before writing the meta, read `references/meta-pattern.md`** — the `getStoryMeta` signature,
the canonical story set (Default + Fills/Colors/Sizes/Shapes/States galleries + `DarkMode`
closing via `darkModeTemplate`), both shell cases (page shell vs component shell vs none), and
the non-negotiables (parameters only through `extra`, no host components, RAM seed, icon NAMES
not inline SVG, i18n keys).

- **The meta component is the REAL lib component** (`component: DcfListComponent`), typed
  `Meta<DcfListComponent<M>>`. Every story is plain `args` driving Controls. Outputs are wired with
  `fn()` from `storybook/test` in Meta `args`. With `meta.component` set, the default render binds
  args to inputs automatically — a custom `render` that re-binds every arg is noise; only write one
  for galleries or projection templates.
- **No host components.** A host class (`SomeHostComponent` declared only to wrap the component)
  is banned: it is a fake component between the story and the contract, and its template is not
  declared in the generated story module (renders empty — trap below). The ONLY exception is
  `<ng-content>` projection, which cannot be expressed through args: use an inline `render: () => ({
template })` — the template is the story, no class.
- **Meta is built by the shared helper** `getStoryMeta` (`src/stories/utils/story-meta.ts`):
  `...getStoryMeta(imports, providers, extra, shell)`. Never hand-roll `applicationConfig`/
  `moduleMetadata` in a meta. The helper owns the canvas shell; `preview.ts` skips its global
  `ion-app` wrapper whenever the rendered template already contains `<ion-app` — `ion-app` is
  never nested inside `ion-app` (the `parameters.dcfShell` mark is informational; do NOT rely on
  it for skipping — Storybook drops meta `parameters` for some metas).
  - `imports` — story-local components (children the template/args need declared).
  - `providers` — ONLY what `preview.ts` does not provide (e.g. a db adapter, a seed
    initializer). Environment, i18n, dynamic registry, Ionic stay global.
  - `extra` — `args`, `argTypes` (merged over the shared circular-control disables), `parameters`
    (merged). **Everything meta-level goes through `extra`; declaring `parameters:`/`decorators:`/
    `argTypes:` after the `...getStoryMeta()` spread silently overwrites `dcfShell` and re-breaks
    the shell.**
  - `shell` — `'component'` (default; bare `ion-app` frame, needed by overlays for height),
    `'page'` (`ion-app > ion-content > ngx-decaf-container size="expand"` — the routed-page
    habitat; use for data/page-shell components like list/table), `'none'` (stories that ARE a
    shell, e.g. menus).
- **Repo-driven data through the volatile RAM seed, never per-story mocks.** `import './setup'` at
  the top of the story file registers the plain `RamAdapter` (`ram` flavour, no `localStorage`) and
  seeds `stories/ram-seed.ts` (idempotent per page session). `SessionRamAdapter` is the demo APP
  adapter (persists to `SessionRamAdapter.storage`, `localStorage` unless replaced) — stories use the volatile one so every reload starts from
  the canonical seed. Seeded records must satisfy the model's validation rules (e.g. `CategoryModel`
  requires `sets` — the upstream seed needs that field added). Data-driven components take
  `model: new SomeModel({})` in Meta `args` and the `@uilistmodel`/`@uimodel` decorators supply the
  renderer tag and mapper positions. Prefer this over `[data]`/`[customSource]` mocks, which are
  fragile.
- **Every i18n key a story renders must exist** in `src/lib/i18n/data/*.json` — a raw
  `component.list.x` string in the canvas is a bug in the catalogs, not in the story.
- Update `src/stories/utils/story-meta.spec.ts` when the helper's contract changes.

## Canvas layout — one standard for every story

- **One frame for every new story** (owner decision 2026-12-24): title (component), subtitle (story), line, content. It is
  drawn by `getStoryMeta` from `parameters: { dcfFrame: 'small' | 'default' | 'full' }`: `small` 448 px for form fields,
  `default` 1200 px, `full` for tables, charts and boards. The story writes no outer container, padding, border or title.
  Variations go through `storySections({ Label: items })` and the closing story through `darkStory(template)`. No frame only
  for a whole page and for what opens over the page. In the docs page the Storybook canvas is the frame. The rules below on
  `darkModeTemplate` and `enterDarkMode()` are for the files that have not moved yet.

- **The canvas shell is owned by `getStoryMeta(shell)`.** Stories never wrap content in
  `<ion-app>`, `ion-content` or their own page containers.
- **Two cases, one helper** (`darkModeTemplate` in `src/stories/utils/dark-mode.ts`):
  - **Sample components** (buttons, rows, cards, headers, inputs, chips, popovers) use the framed
    theme card: `darkModeTemplate(template, title)` — full canvas width, padding, border and the
    heading with subtext owned by the helper.
  - **Surface/page components** (chat surfaces, shells, docks, canvases, pages) use the full-bleed
    layout: `darkModeTemplate(template, title, { frame: false })` — only a slim transparent header
    row (title + theme toggle) above the content, no background, border, rounding or padding.
    Give the component height with the smallest wrapper (`w-full h-[calc(100vh-6rem)]`) so it fills
    the canvas; the helper wrapper is already `w-full h-full flex flex-col gap-4`.
- **`frame: false` paints no surface.** Under an OS dark preference the palette goes dark on the white
  canvas (white-on-white text) for a component with no own background. Use the framed default for
  those; the terminal stories (`src/stories/terminal/`) use the framed template with the theme toggle.
- **No double frame, ever.** A framed card around a component that paints its own card/surface
  (own background, border or radius) is a defect: switch that story to `frame: false`. A surface
  story must show exactly one card — the component's own.
- **Story templates must NOT add their own `p-*` root wrappers.** A narrow max-width is allowed
  only when the component's own contract is narrow (an input, a chip, a small popover) and must
  never clip or overflow the component.
- **The closing `Dark mode` story uses `enterDarkMode()`** from
  `src/stories/utils/dark-mode.ts` (`decorators: [enterDarkMode()]`) plus the in-canvas toggle —
  never a hand-rolled decorator.
- **Responsive gate for every story:** no horizontal overflow at 1280 px and 390 px
  (`scrollWidth === clientWidth` on the canvas), light and dark.
- Narrow frames made the component surface shrink and the dark card overflow (owner report,
  2026-12-16).

## Conventions

- Format follows `references/template.md`: `@module` JSDoc header, `Meta<Component>` built through
  `getStoryMeta` (see the Meta pattern above), `type Story = StoryObj<...>`, `name: 'Human name'`
  for multi-word stories, `argTypes` only for what Controls cannot infer.
- Class maps a story relies on are OOCSS utility-first, same vocabulary as the component's `theme.ts`
  (`decaf-angular-component`): every entry is a Tailwind utility (or a stable `dcf-*` hook of an
  already-shipped component), never a new semantic/BEM class acting as a styling hook. Story-only
  wrapper classes are Tailwind utilities too.
- Imports use relative paths to `../lib/...` for the primary library; a secondary entry component is imported
  from its entry (`import { DcfCameraComponent } from '@decaf-ts/for-angular/camera'`, resolved by the tsconfig
  alias). Story-local children go in the helper's `imports`.
- A story whose component needs hardware (`ngx-decaf-camera`, `ngx-decaf-scanner`) says so in its `@summary`
  (real camera, browser permission; the scanner also needs `@zxing/browser` installed); without the device the
  error state renders, which counts as a covered state.
- `.storybook/preview.ts` already provides: `tags: ['autodocs']`, translate + I18n parser,
  `provideDecafEnvironment`, dynamic components registry, Ionic, dark mode, the toolbar Theme
  global, and a global `ion-app` wrapper that YIELDS to helper-wrapped metas
  (`parameters.dcfShell`). **Do not redeclare these in a story.**
- Data comes from the RAM seed (`setup.ts`) or deterministic generators — never random or network.
- Every story file documents itself with a JSDoc `@summary` listing what it covers.

## Traps recovered from LESSONS

- **Host props re-bound to child inputs must be plain class fields, never `input()` signals**:
  Storybook sets args on the host, and re-binding an `InputSignal` passes the signal object itself.
- **A binding that passes `undefined` overrides an `input()` default.** Never bind
  `[x]="args.x"` without a default in Meta `args`.
- **Builder is `@storybook/angular-vite`** (no webpack). Import `Meta`/`StoryObj` from it.
  `.storybook/main.ts` `viteFinal` carries the tsconfig path aliases, `keepNames` (components and
  models resolve by class name) and the `zoneAsyncAwait` plugin (zone.js cannot track native
  `async/await`). Do not remove them.
- **Change detection:** the storybook targets set `zoneless: false` in `angular.json`, so the builder
  injects `zone.js`. Still prefer template-read signals for story state, and call `markForCheck`
  after signal writes from promise chains outside Angular's scheduler. If a story shows stale state,
  confirm zone actually patched the async source before assuming the host is zoneless.
- **An arg named like a component member** (`readOnly`, `shellModel`) spread into `props`
  overwrites the member and fails with `X is not a function`: delete it from the copied props or
  rename the arg (`src/stories/kanban/kanban.stories.ts`).
- **`initializeModel()` called from a story host outside an injection context** throws `NG0203`:
  pass the host `Injector`.
- **A component that moves its host to `<body>`** (storyboard tutorial) is outside `canvasElement`:
  query `canvasElement.ownerDocument.body` in `play`.
- **No external URLs in stories**: use files from `src/assets`, served at `/assets`. Single
  exception (owner decision 2026-12-16): `src/stories/gen-ui/genui-map.stories.ts` loads the
  MapLibre engine build and a public style from pinned CDN URLs, because the map cannot show real
  tiles without them. No other story may add an external URL.
- Stories that render lists or forms need engine wiring, but GLOBAL pieces (environment, i18n,
  dynamic registry) come from `preview.ts` — only story-specific providers (db adapter, seed) go in
  the helper's `providers` argument. Without the adapter/seed `initialize()` breaks and the list
  falls to its empty state even with data. For repo-driven stories prefer `import './setup'`
  (volatile RAM seed) over passing `SessionRamAdapter` — see the Meta pattern above.
- Adding an input to the list means checking its forwarding in `propsFor()`: an input missing there
  never reaches the rendered items.
- Overlays (`ion-modal`, popover, toast) need the preview wrapper's `ion-app` height; do not remove it.
- **Overlay stories show a STATIC PREVIEW of the component's inner panel on the page** (plain
  markup mirroring the variation: title header + body, `pointer-events-none` + `aria-hidden`),
  plus ONE "Click to open" trigger; the real overlay stays CLOSED on load. Modal-confirm stories
  preview the dialog body (badge + message + mock buttons). This replaced the bare-trigger
  pattern: a page of naked buttons documents nothing.
- **Click the component's own close button in every overlay story before declaring it done** —
  a modal whose X does nothing renders identically to a working one in a screenshot (the
  controlled-`isOpen` close bug shipped through several visual checks before anyone clicked:
  2026-09-25). Verify live: open, click X, assert the overlay is gone.
- Dark-only styling issues: check `:host-context(.dcf-palette-dark)` (see `decaf-angular-styling`).
- **A wrapper host component used only in the story template is NOT declared in the generated
  story module and renders EMPTY** (the element exists, the view never mounts). Write the story
  template inline against the `meta.component` selector — only that component (and its own
  `imports`) is auto-declared.
- **`ngx-decaf-button` in a story template renders as an inert unknown element** unless it is in
  the meta component's `imports`. For story-local toggles use a styled native
  `<button type="button">`.
- **Interactive stories can share live state**: `render()` props may carry `signal(...)` values
  bound two-way (`[(collapsed)]="collapsed"`) and story buttons write them with
  `(click)="collapsed.set(true); fixed.set(false)"` (semicolon-chained sets, no `if`).
- After editing a stories file, Storybook HMR takes ~10s to rebuild — reload and wait before
- **Never add Ionic standalone components (`IonCard`, `IonContent`, ...) to the shared meta imports** (`getStoryMeta([...])`): it emptied the displayed text of prefilled `ion-select` fields in the Ionic gallery (2026-12-23, `select.stories.ts`). Scope them to the one story that needs them with `moduleMetadata: { imports: [...] }` in its `render`.
  measuring/asserting anything, or you probe a stale bundle.

## Page stories use `views`

Page stories configure list/CRUD through the route `views` contract (`views: { list, crud }`, see
`decaf-angular-pages/references/route-views-and-handlers.md`), never the removed `listProps` / `formProps` / `component` / `renderers` keys.
`fullscreen` defaults to `false` (container + card + title); `true` mounts the renderer with no padding. Set it in the
story `args` explicitly; `ion-content` is always fullscreen and is not what the input drives.
`npm run storybook:build` (output to a temp dir) is a required gate: `tsconfig.app.json` excludes `src/stories`, so a green app build proves
nothing about stories.

## Probing every story for console errors

Serve the static build (`npm run storybook:build`, then `dist/storybook/for-angular`) and visit
`iframe.html?id=<id>&viewMode=story` for each entry of `index.json` in headless Chrome. Log
`console.location().url`. These are not story defects: a 404 for `/favicon.ico` from the static
server and `net::ERR_ABORTED` on lazy chunks when the wait is too short (rerun with a longer one).
`ERR_CONNECTION_REFUSED` on `localhost:3000` IS a defect: the story reaches the graph backend without
the mock (see "Graph backend stories").

## Graph backend stories

The one exception to "never per-story mocks": a story that calls the graph backend opts in with
`provideGraphBackendMock()` (`src/stories/utils/graph-backend-mock.ts`). It answers only requests to
the `GRAPH_BACKEND_URL` origin; `?graphBackend=<url>` bypasses it and uses the real backend. In the
default simulation, Play leaves the status `unknown` and the inspection panes empty.

## Done means

`npx ng run for-angular:storybook` builds; each story renders in Light and Dark; Actions log every output;
Controls change every input. The story changes ship in the same commit as the component change.
