# Header checks

Profile: light
Plan: `.specs/features/header/plan.md`

25 checks in 8 slices · 4 one-way doors · 0 open, of which 0 block

Proof convention: every test title starts with its check id followed by a colon (`C1: ...`), so
`--filter` selects exactly one check. All proofs run through the Angular unit-test builder
(`npx ng test app --no-watch ...`), never `npx vitest` directly (L-002). `<header-specs>` stands
for `--include 'src/lib/components/structure/header/**/*.spec.ts' --include 'src/lib/services/menu.service.spec.ts'`.
`<menu-specs>` stands for `--include 'src/lib/components/menu/**/*.spec.ts'` (existing file,
extended with two new cases).

## Checks

### S1 - Menu toggle via `NgxMenuService` · ~4 files · ~14 KB · ~4k

**C1** - `showMenuButton()` defaults `true`; the menu-toggle button renders at the header's start (AC 1)
Proof: `npx ng test app --no-watch <header-specs> --filter "C1:"`

**C2** - Setting `showMenuButton` to `false` removes the menu-toggle button from the DOM (AC 2)
Proof: `npx ng test app --no-watch <header-specs> --filter "C2:"`

**C3** - Clicking the menu-toggle button calls `NgxMenuService.toggle` with the value of `menuId()` (spy on the injected service) (AC 3)
Proof: `npx ng test app --no-watch <header-specs> --filter "C3:"`

**C4** - After `register('m1', api)`, calling `toggle('m1')` invokes `api.toggle` exactly once; a second `toggle('m1')` invokes it exactly twice (AC 4)
Proof: `npx ng test app --no-watch <header-specs> --filter "C4:"`

**C5** - With exactly one registered menu, `toggle()` called with no argument invokes that menu's callback (AC 5)
Proof: `npx ng test app --no-watch <header-specs> --filter "C5:"`

**C6** - `toggle('missing')` with nothing registered under that id does not throw and invokes no callback (AC 6)
Proof: `npx ng test app --no-watch <header-specs> --filter "C6:"`

**C7** - Creating a `DcfMenuComponent` fixture registers it in `NgxMenuService` under its `instanceId()`; calling `toggle(instanceId)` invokes the component's `toggleCollapse()` (spy) exactly once (AC 7)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C7:"`

**C8** - Destroying the `DcfMenuComponent` fixture then calling `toggle(instanceId)` no longer invokes `toggleCollapse()` (unregistered) (AC 8)
Proof: `npx ng test app --no-watch <menu-specs> --filter "C8:"`

### S2 - Back navigation · ~1 file (shared with S1) · included above

**C9** - `showBackButton()` `true` renders a back button after the menu-toggle button (AC 9)
Proof: `npx ng test app --no-watch <header-specs> --filter "C9:"`

**C10** - `showBackButton()` `false` (default) renders no back button (AC 10)
Proof: `npx ng test app --no-watch <header-specs> --filter "C10:"`

**C11** - Clicking the back button with `backButtonLink` unset calls `Location.back()` (spy) (AC 11)
Proof: `npx ng test app --no-watch <header-specs> --filter "C11:"`

**C12** - Clicking the back button with `backButtonLink` set to a function invokes that function and does not call `Location.back()` (AC 12)
Proof: `npx ng test app --no-watch <header-specs> --filter "C12:"`

**C13** - Clicking the back button with `backButtonLink` set to a string navigates the `Router` (spy) to that string and does not call `Location.back()` (AC 13)
Proof: `npx ng test app --no-watch <header-specs> --filter "C13:"`

### S3 - Title · included above

**C14** - Setting `title` to `'Dashboard'` renders that text between the two projection points (AC 14)
Proof: `npx ng test app --no-watch <header-specs> --filter "C14:"`

**C15** - Leaving `title` unset renders no title element (AC 15)
Proof: `npx ng test app --no-watch <header-specs> --filter "C15:"`

### S4 - Theme toggle · included above

**C16** - `showThemeButton()` defaults `true`; `DcfThemeToggleButtonComponent` is present in the right-side control group (AC 16)
Proof: `npx ng test app --no-watch <header-specs> --filter "C16:"`

**C17** - Setting `showThemeButton` to `false` removes `DcfThemeToggleButtonComponent` (AC 17)
Proof: `npx ng test app --no-watch <header-specs> --filter "C17:"`

### S5 - Search · included above

**C18** - `showSearch()` defaults `true`; `DcfSearchbarComponent` is present (AC 18)
Proof: `npx ng test app --no-watch <header-specs> --filter "C18:"`

**C19** - Setting `showSearch` to `false` removes `DcfSearchbarComponent` (AC 19)
Proof: `npx ng test app --no-watch <header-specs> --filter "C19:"`

### S6 - Left/right projection · included above

**C20** - Content marked `slot="start"` renders before the title element in DOM order (AC 20)
Proof: `npx ng test app --no-watch <header-specs> --filter "C20:"`

**C21** - Content marked `slot="end"` renders after the title element and before the theme-toggle control in DOM order (AC 21)
Proof: `npx ng test app --no-watch <header-specs> --filter "C21:"`

### S7 - Theming · included above

**C22** - `header.component.scss` and `header.component.html` contain no hex/rgb color literal and no Tailwind color utility absent from the set already used by `src/lib/components/structure/**` and `src/lib/components/primitives/**` (grep-based check over the two files) (AC 22)
Proof: `npx ng test app --no-watch <header-specs> --filter "C22:"`

### S8 - Conventions · included above

**C23** - The component instance satisfies `IDecafComponent`: `className()`, `elementClass` and `uid()` are all defined and typed as the interface declares (AC 23)
Proof: `npx ng test app --no-watch <header-specs> --filter "C23:"`

**C24** - `DcfHeaderComponent` is exported from `src/lib/components/index.ts` and `NgxMenuService` from `src/lib/services/index.ts` (import-resolution check) (AC 24)
Proof: `npx ng test app --no-watch <header-specs> --filter "C24:"`

**C25** - With every built-in enabled and both slots projected, the rendered DOM order is: menu-toggle, back button, `slot="start"` content, title, `slot="end"` content, search, theme toggle (AC 25)
Proof: `npx ng test app --no-watch <header-specs> --filter "C25:"`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| Landing doors (4) | selector `ngx-decaf-header` C24 · two named slots C20/C21 · `NgxMenuService` mechanism C3-C8 · inline back-navigation C11-C13 | - |
| `backButtonLink` variants (3) | unset C11 · function C12 · string C13 | - |
| `NgxMenuService.toggle` resolution paths (3) | explicit registered id C4 · no-id/sole-registered C5 · unregistered id (no-op) C6 | - |
| `DcfMenuComponent` registration lifecycle (2) | register on init C7 · unregister on destroy C8 | - |
| Built-in visibility toggles (4) | menu C1/C2 · back C9/C10 · theme C16/C17 · search C18/C19 | - |
| Projection slots (2) | `start` C20 · `end` C21 | - |

- Claims naming a specific invocation count or DOM order: C4 (exactly once/twice), C25 (fixed order) - each has a proof asserting the exact count or order, not just presence
- No other check claims more than the single case its proof exercises

## Swept

- validation: n/a - no user input validated by the header itself (search delegates to `DcfSearchbarComponent`)
- failure and partial failure: C6 - `toggle()` on an unregistered id is a no-op, never a throw
- idempotency, retry, duplicates: n/a - a menu click has no dedup requirement; repeated clicks each independently invoke the registered callback (C4 asserts the count grows, it does not need to be suppressed)
- authorization and rate limits: n/a - the header renders unconditionally; route guards control page access elsewhere
- concurrency and ordering: n/a - registration/toggle happen on the single UI thread from user clicks and Angular lifecycle hooks, no concurrent-write path introduced
- data lifecycle: n/a - no persisted or cached data owned by the header or the service
- dependency failure: C6 - the service's only "dependency" is a registered menu, and its absence is exactly what C6 covers
- state transitions: existing - `toggleCollapse()` already owns the `collapsed`/`fixed` rail-mode transitions (see `menu.component.ts`); the service only invokes it, asserted by C7
- observability: n/a - no logging requirement in this slice

## Out of scope

See plan.md `## Out of scope` - unchanged by this derivation.

## Handoff

- S1 = 4k (header + service, new files), S2-S8 = header.component.ts/html/scss + 2 new `menu.component.spec.ts` cases, all within the same `structure/header` + `services/menu.service` pair, ~10k total across the feature - well under the 150k budget - **one builder, no ask**.
