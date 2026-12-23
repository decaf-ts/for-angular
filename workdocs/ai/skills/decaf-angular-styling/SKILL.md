---
name: decaf-angular-styling
description: Project rules for styling library components (Tailwind 4 first, refs/ and Figma as visual source, Ionic overrides, dark palette, migrated CSS policy). Use when the user says "estilizar", "ajustar o visual", "CSS", "SCSS", "Tailwind", "dark mode", "ionic.scss", "override do ion-*", "cor", "espaçamento", or when a component migration needs its styling decided. Do NOT use for component structure, naming or theme.ts layout (use decaf-angular-component) or Storybook stories (use decaf-angular-storybook).
---

# decaf-angular-styling

## Required global skills — invoke before any edit

| Skill             | Why                                                                                            |
| ----------------- | ---------------------------------------------------------------------------------------------- |
| `frontend-design` | Visual direction and the self-critique pass, so the result does not read as templated defaults |
| `angular`         | Component conventions: `styleUrl` stylesheets, no inline styles, template bindings             |

Per project decision, UI adjustments are delegated to a subagent that invokes both; the orchestrator
never styles inline. Component structure and `theme.ts` live in `decaf-angular-component`, stories in
`decaf-angular-storybook`, specs and the validation chain in `decaf-angular-testing`. **This skill lists only the repository-specific rules and where they
override the global ones.**

## Overrides — read first, non-negotiable

| Rule                                                                                                                                                                                                                                                                                               | Note                                          |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Class strings live in the component's `theme.ts` (see `decaf-angular-component`), not in `.component.ts`. Tailwind utilities go in the theme const or the `.html`. Consumers override slots through the `theme` input (one-level merge into `resolvedTheme`), never by editing `theme.ts`.                                                                                                                                 | Override of "constants in the component file" |
| **Styling vocabulary is OOCSS + utility-first (owner decision, 2026-12-16): every visual rule is a Tailwind utility, declared in the component's `theme.ts` class map or directly in the template. Never introduce semantic or BEM class names (`card-title`, `block__element--modifier`, `is-active`) as styling hooks. A project-authored class may exist only as a stable `dcf-*` selector kept for existing consumers/tests of an already-shipped component; new components add none, and when editing an existing component do not add a new BEM hook — prefer utilities, and drop a dead hook when you are already changing that class string. Tests query roles, testids or data attributes, not BEM classes, in new code. The legacy `*__*`/`*--*` hook classes already present in the ported entries (agent, harness-ui, gen-ui, …) stay untouched for now: they exist only so the existing specs can select elements, and their cleanup is tracked in the port program roadmap — new code never adds one.** | Selector naming contract                      |
| Build styling from scratch on this library's Tailwind design. **Never port upstream styles** (`.scss`, `dcf-*` visual classes, colour tokens). A stable `dcf-*` hook of an already-shipped component may stay (selection rule above; never a new BEM hook), with no ported styling.                                                                     | Upstream forks the visual contract            |
| CSS migrated from for-angular is commented out entirely (kept for consultation), never active. Rebuild against the TailAdmin references; lift a migrated rule only if the rebuild proves it needs it.                                                                                              | —                                             |
| Sources, in order: existing library components (`src/lib/components/**`, Tailwind primitives), `refs/tailwind-angular` (and the other `refs/` folders), then the Figma file (see Figma references below).                                                                                          | Search before inventing                       |
| Ionic element overrides (`ion-*` custom properties, padding, shadow-DOM surfaces) go in `src/assets/theme/overrides/ionic.scss`, scoped to the component hook class (`ion-searchbar.dcf-searchbar`). Component-owned styling (shells, wrappers, focus rings) stays in the component SCSS/template. | Single home for Ionic overrides               |
| Styles in `<name>.component.scss` via `styleUrl`. No `styles:` metadata, `style` attributes, static `[style.*]`. Conditional classes bound in the `.html`, not host metadata.                                                                                                                      | —                                             |

## Figma References

Design files agents may read through the Figma MCP server (OAuth, no token stored). Resolve a
name from this table instead of asking for the URL again. Read-only: never write to these files.

| Name                            | URL                                                                                                                                  | Use for                                                                                                                                                                                                                                                                            |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TailAdmin (refs tailwind admin) | `https://www.figma.com/design/twbsXCau4WPkGY3mcYEe37/Free-Figma-Tailwind-Admin-Dashboard---TailAdmin--Community-?node-id=804-142570` | The Figma twin of `refs/tailwind-angular`. Styling source when migrating a component: search the file's layers for the matching pattern (tables, forms, cards, modals) before designing anything. File key `twbsXCau4WPkGY3mcYEe37`; node `804:142570` is the "File Manager" board |

Start with `get_metadata` (structure only, cheap) to locate the right node by layer name, then
`get_design_context` on that node id for the implementable output. A node id copied from a URL
(`?node-id=1-2`) is passed as `1:2`.

## Menu colours in a consumer app

Before recolouring the drawer, read [menu-theming](references/menu-theming.md): hover, collapse button and focus
ring break when only the background changes.

## Design system spec (`DESIGN.md`) and token naming

The design system is specified in [`DESIGN.md`](../../../../DESIGN.md) at the repository root, in the Google DESIGN.md format: normative token values in the YAML front matter (`colors` with `light-theme` / `dark-theme` groups, `typography`, `rounded`, `spacing`, `motion`), design intent and application rules in the prose (Overview, Colors, Themes, Typography, Layout, Elevation & Depth, Shapes, Motion, Components, Do's and Don'ts). Read it before adding or changing a token, a color role or a spacing value; this skill keeps only the rules for using them.

Token names follow three tiers. Name a token by its ROLE, never by its hue or value (`--dcf-color-danger`, not `--dcf-color-red`).

| Tier | Where | Name pattern | Examples |
| --- | --- | --- | --- |
| Reference (raw values) | `src/assets/theme/variables.scss` (SCSS) | `$dcf-<group>[-<variant>]` | `$dcf-color-primary`, `$dcf-spacement`, `$dcf-spacement-small`, `$dcf-font-family` |
| System (semantic roles) | `src/assets/theme/variables.scss` (CSS custom properties) | `--dcf-color-<role>` + suffix `-contrast` (text on it), `-shade` (darker), `-tint` (lighter), `-rgb` (channels for `rgba()`); `--dcf-color-step-<50..950>` (tonal / elevation steps); `--dcf-radius-<size>` | `--dcf-color-primary`, `--dcf-color-primary-contrast`, `--dcf-color-surface`, `--dcf-color-outline`, `--dcf-color-step-100` |
| Component | the component or `variables.scss` | `--dcf-<component>-<property>[-<state>]` | `--dcf-navbar-height`, `--dcf-sidebar-width-expanded`, `--dcf-card-background` |
| Tailwind bridge | `src/tailwind.theme.css` | `--color-<role>` (+ `-shade`, `-tint`) in `@theme`; scales `--color-<role>-<25..950>` in `@theme inline`, computed with `color-mix` from `--dcf-color-<role>` | utilities `bg-primary`, `bg-primary-500`, `text-error-400` |

Roles: `primary`, `secondary`, `tertiary` (brand); `success`, `warning`, `danger`, `info` (feedback; the Tailwind scale of `danger` is `error-*`); `light`, `medium`, `dark`, `neutral`, `gray` (neutrals); `surface`, `outline`, `text-primary`, `text-disabled` (structure).

Spacing sizes run `xsmall`, `small`, base (no suffix), `medium`, `large`, `xlarge`, `2xlarge` (`$dcf-spacement-*`).

Adding a token:

1. Check `DESIGN.md` and both source files first; reuse an existing role or step.
2. Raw value as `$dcf-*`, exposed as `--dcf-*` in `variables.scss`; a value components style with also gets its Tailwind `--color-*` in `tailwind.theme.css`, derived from the `--dcf-*` variable so a consumer theme can override it at runtime.
3. Components consume tokens only through Tailwind utilities or `var(--dcf-*)`; never a literal color.
4. Update `DESIGN.md` in the same change (YAML tokens for values, prose for guidance), then validate it: `npx @google/design.md lint DESIGN.md` and `npx @google/design.md export --format css-tailwind DESIGN.md`.

## Tokens and dark mode — how colors are used

Source of truth: `src/tailwind.theme.css` (Tailwind `@theme`, shared by every compile entry) and `src/assets/theme/variables.scss` (`$dcf-*` and `--dcf-*`). Never write hex/rgb values or `prefers-color-scheme`.

| Token family                                                                                                                                                        | Where defined                                                                                                                      | Use as                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base colors `--color-primary`, `-secondary`, `-tertiary`, `-success`, `-warning`, `-danger`, `-info`, `-light`, `-medium`, `-dark` (each with `-shade` and `-tint`) | `@theme` (emit runtime CSS variables)                                                                                              | `bg-primary`, `text-danger-shade`, or `var(--color-primary)` in SCSS                                                                                  |
| Scales `primary-25..950`, `secondary-light-*`, `success-*`, `warning-*`, `error-*`                                                                                  | `@theme inline` (no runtime variable, see gotchas), derived from `--dcf-color-*` so a theme can override the base color at runtime | utilities only: `bg-primary-500`, `border-error-600`. `error-*` is the scale of `danger`. `tertiary`, `info`, `light`, `medium`, `dark` have no scale |
| Neutrals                                                                                                                                                            | Tailwind `gray-*`                                                                                                                  | surfaces, borders, text                                                                                                                               |
| Type and effects                                                                                                                                                    | `text-theme-sm`, `shadow-theme-xs`, `shadow-theme-sm`, `shadow-focus-ring`, `animate-slide-top`                                    | utilities                                                                                                                                             |

Dark mode is class-based. `@custom-variant dark` matches `.dcf-palette-dark`
(`AngularEngineKeys.DARK_PALETTE_CLASS`), which `NgxMediaService` toggles on `documentElement`.
So `dark:` utilities react to the service with no component code.

- Every color utility that must change in dark gets its `dark:` counterpart in the same class string.
- Recurring pairs: surface `bg-white dark:bg-white/[0.03]`; border `border-gray-200 dark:border-gray-700`;
  text `text-gray-900 dark:text-white`; muted text `text-gray-500 dark:text-gray-400`; demo-page muted text
  `text-gray-500 dark:text-gray-100`; active brand
  `bg-primary-50 text-primary-500 dark:bg-primary-500/[0.12] dark:text-primary-400`.
- Solid semantic surfaces (`bg-primary-500 text-white`) keep the same fill in both palettes.
- One semantic base per colour for both palettes: never override `--dcf-color-*` inside `.dcf-palette-dark` to fix
  contrast. Dark text takes a lighter step of the same base (`text-error-500 dark:text-error-400`); the base must
  pass 4.5:1 on white (danger: `#dc2626`, locked by `src/lib/tokens.spec.ts`).
- Styling in component SCSS uses `:host-context(.dcf-palette-dark)`, never `prefers-color-scheme`.
- Logic that depends on the scheme reads `NgxMediaService.isDarkModeSignal()`
  (see `decaf-angular-component`).
- **Muted-text pairing is `text-gray-500 dark:text-gray-400` — never the inverted
  `text-gray-400 dark:text-gray-500`** (2.54:1 light / 3.67:1 dark, both fail AA for small text).
  Locked by `src/lib/tokens.spec.ts` (WCAG relative-luminance computation over the Tailwind
  palette + template enumeration).
- **Touch targets:** icon-only hit areas carry `.dcf-touch-target` (grows the control to
  `--dcf-size-touch`, 42px) or `.dcf-touch-target-hit` (visual size kept, invisible overlay pads
  the hit area) — utilities in `src/assets/theme/utils/a11y.scss`. Never size an interactive
  control by its icon alone. They apply only to raw natives allowed by "Library controls, never raw
  controls" (`decaf-angular-component`); inside a control prefer `-hit` so the host box keeps its size. A
  standalone icon action is `ngx-decaf-button` `shape="round"` (square of `--dcf-control-height`, 42px on
  coarse pointers) and takes no touch-target class. The `src/agent` icon buttons are pending, not a model.
- **Checkbox label hit area:** the box label row is at least 24 px high (`min-h-6 items-center` in
  `checkbox/theme.ts`), the WCAG 2.5.8 minimum; keep the target on the label, not the 20 px box.
- **Collapsed menu separator:** the collapsed separator marker (`menu-list.component.html`) carries
  `title` but no `aria-label`; do not treat `title` alone as a compliant accessible name.
- **Reduced motion is global:** `src/assets/theme/utils/a11y.scss` carries a
  `prefers-reduced-motion: reduce` guard collapsing all animation/transition durations. New
  component animations are covered automatically — do NOT add per-component guards, and do not
  remove the global one.

## Control size and font tokens

Defined in `src/assets/theme/variables.scss`; contract in `DESIGN.md` (Layout, Typography).

- `--dcf-control-height`: 36px; `var(--dcf-size-touch, 44px)` = 42px (touch only, a narrow window with a mouse keeps 36px) under `@media (pointer: coarse)`. Every single-line field and button box reads it.
- `--dcf-font-size`: 14px; 16px under the same query. `--text-xs`..`--text-xl` derive from it (unlayered `:root`); `text-2xl` and up stay Tailwind defaults.
- Sizes: `small` = `calc(var(--dcf-control-height)-0.5rem)`, `large` = `calc(var(--dcf-control-height)+0.75rem)`, written in the component's `theme.ts` class string. Never add derived root variables for them.
- Sub-elements derive from T = `--dcf-control-height` as fractions through calc utilities in `theme.ts` (`size-[calc(var(--dcf-control-height)*5/9)]`, floors `max(1.5rem, ...)`) or plain calc in `.scss`. Text beside a control is `text-[length:calc(var(--dcf-control-height)*7/18)]` (14px at 36px). Touch minimums (`--gx-touch-target`, `.dcf-touch-target`) are floors, `max(var(--gx-touch-target, 44px), T)`, never proportional. Exempt: side menu, storyboard tutorial close, graph canvas geometry and node template actions, `.graph-annotation__delete`, raw `ion-*` groups in the graph.
- Terminal entry: `theme.ts` carries no size or font utilities; rows use `min-h-(--dcf-control-height)`.
- Write rem; px only in comments. No new fixed control height (`h-10`, `!h-10`, `min-h-[40px]`) or fixed font size in a component: use the token or a `text-*` step.
- Round buttons ignore `size` (square of the control height). Theme/lang toggles follow the token.
- Inline icon affordances (clear buttons, chevrons, select panel filter, alert/toast close, stepper, tile delete) are fractions of T, not fixed sizes.
- Not yet covered: side menu styling (`--text-theme-xs` / `--text-theme-sm` stay fixed); harness plugins (gen-ui, harness-ui, files, slots, agent).
- Consumer overrides: see `decaf-angular-overrides` (Sizing tokens).

## Text-field focus pattern

- A text-like field (input, textarea, search/filter field, select trigger/filter, file/multi input) shows ONE focus indicator: strong focus border (`focus:border-primary-500` light, 7.76:1 on white; `dark:focus:border-primary-300` dark, ~7.3:1 on gray-900) + glow (`focus:ring-3 focus:ring-primary-500/20`) + `focus:outline-hidden`. The error state keeps its resting border on focus (`focus:border-error-500 dark:focus:border-error-400`, at least 3:1 on both surfaces; the old `error-300`/`error-800` focus steps measured 2.02:1 light and 1.03:1 dark and fail WCAG 1.4.11). The success state paints the default palette (no green, TICKET-22-12-2026-06), so it carries the primary focus border above (BUG-22-12-2026-14).
- `focus:outline-hidden` is the Tailwind 4 form: it keeps a transparent outline visible in forced-colors/Windows high contrast; `focus:outline-none` removes it entirely.
- Controls whose outline is the only focus indicator (button, checkbox, radio, switch, tab, menu item, link) KEEP their outline — never apply this pattern to them.
- Pitfalls: removing the explicit `focus-visible:outline-*` tokens alone leaves the BROWSER DEFAULT outline (double border); `focus:ring-<color>/20` sets only the ring COLOR, the width needs `focus:ring-3`; the old `focus:border-primary-300` (2.44:1 light) and dark `primary-800` (1.08:1) failed WCAG 2.2 non-text contrast 3:1.
- Open: `src/agent`, `src/kanban` and `src/scrum` themes still carry the old `focus-visible:outline-*`-next-to-border pattern (excluded by the owner, not part of the fix).

## Gotchas recovered from LESSONS (apply)

- **`position: fixed` inside an Ionic `.ion-page` anchors to the page, not the viewport**, and the app header paints above `z-50`. A full-viewport surface goes in the top layer (`popover="manual"` + `showPopover()`, as `ngx-decaf-offcanvas` `fullscreen` does); moving the node to `body` loses ancestor CSS variables. Body-appended overlays paint below a top-layer surface.
- **The `ion-select` options popover (`.dcf-select-popover` in `ionic.scss`) shows plain rows, no radio marks** (Ionic md hides the radio container; owner rule 2026-12-23). Never force `ion-radio::part(container)` visible there; the selected row is told apart by its highlight.
- When a base class string sets `hover:*` (surface, border), every state variant (selected, in range, range end,
  active) must set its own `hover:` and `dark:hover:` classes, or the base hover repaints it: the hovered end day of
  a calendar range became white text on light gray. Check each state with the pointer over it.

- Demo-page muted text uses `text-gray-500 dark:text-gray-100` (owner direction, 2026-11-26).
  Never use `var(--dcf-color-gray-6)` for text; gray-600 fails AA on dark surfaces (2.18:1 on the dark card).
- **Content inside an `ion-modal`/`ion-popover` `<ng-template>` is re-parented into the overlay's
  shadow root.** Component-scoped descendant selectors (`.a .b` in the component SCSS) never match
  the re-parented elements; single-class scoped rules still match (`_ngcontent` attributes are kept).
  Style overlay internals with template utilities through `theme.ts` slots + `[ngClass]` (trailing `!`
  for Tailwind 4 important utilities: `border-0!`, `p-0!`), never with descendant SCSS (modal, 2026-09-25).
- **Dark palette in component SCSS:** use `:host-context(.dcf-palette-dark)`. A plain
  `.dcf-palette-dark .foo` compiles to `.dcf-palette-dark[_ngcontent-x] .foo[...]` and never matches
  the `<html>` class.
- **Tailwind 4 `@theme inline` emits no runtime variables.** Do not `var(--shadow-theme-xs)` /
  `var(--color-primary-300)` in SCSS when the token is inline; use the literal or `color-mix`. Check
  `src/tailwind.css` for `@theme` vs `@theme inline` first.
- **ion-item dividers (Ionic 9 md):** border is painted on `.item-native` and `.item-inner`. Neutralize
  with `--border-width: 0` AND `--border-color: transparent`; never re-enable `--border-color` in a
  dark variant. Draw the custom border on the host.
- **ion-popover:** set geometry (`--width`) and ion-content padding via `cssClass`; push card
  properties (radius, border, background, shadow) through `ion-popover.<cssClass>::part(content)`.
  Custom properties on the host are redefined in the shadow `:host`.
- Audit timestamp fields are display-only (list), never form controls (see component skill).

- **Ionic shadow DOM without `part`s:** `ion-searchbar` and `ion-item` internals are unreachable by
  `::ng-deep` or selectors. Only CSS custom properties (`--background`, `--border-width`,
  `--border-color`, `--min-height`, `--padding-*`, `--icon-color`) and the host element's own style
  work.
- The `lines` input of `ion-item` does not reflect as an attribute: bind variant classes in the
  template (`[class.dcf-lines-full]="lines() === 'full'"`).
- `dark:` utilities work in templates. In component SCSS use `:host-context(.dcf-palette-dark)`; in
  global sheets use a descendant selector on `.dcf-palette-dark`.
- **Utility conflicts on one element are resolved by compiled CSS order, not markup order.** A static
  reset (`bg-transparent`) can sort AFTER a dynamic fill (`bg-primary-500`) in the built CSS and swallow
  it regardless of class order in the attribute. When a dynamic "winning" class competes with a static
  one, gate the static one out conditionally (e.g. emit the reset only when no fill is active).
- **A class in `theme.ts` that no Tailwind utility defines applies no CSS.** Every class-map entry must be a compiled utility — verified 2026-12-16: a `danger-<N>` scale does not exist (the numeric danger scale is `error-*`, so `bg-danger-500` renders nothing; write `bg-error-500`). A typo or invented utility fails silently: the component renders, just unstyled.
- **Renderer2-injected DOM is unreachable by component style encapsulation.** Directives that create
  elements (tooltips, dynamic spans) get their styles from a global sheet: create
  `src/assets/theme/utils/<name>.scss` and `@use` it in `src/assets/main.scss`. Keep specificity low
  (single class selectors, no `!important`) so host apps that ship their own styles keep winning.

## Migration

When styling a migrated component, follow the Migrate mode of `decaf-angular-component`.
Upstream styling is never ported (rule above).

## Checklist before done

1. No ported upstream CSS active; migrated blocks commented.
2. Both palettes checked (Storybook toolbar Theme: Light/Dark, or the app).
3. Ionic overrides only in `ionic.scss`.
4. Story updated with the new visual states (see `decaf-angular-storybook`).
