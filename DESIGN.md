---
version: alpha
name: Decaf Design System
description: Token-driven, Tailwind-first design system of @decaf-ts/for-angular, built on Material Design 3 token tiers with OKLCH tonal scales and a class-based dark palette.
colors:
  primary: "#5b2ecc"
  primary-shade: "#4c25b8"
  primary-tint: "#f0eaff"
  on-primary: "#ffffff"
  secondary: "#2563eb"
  secondary-shade: "#1d4ed8"
  secondary-tint: "#dbeafe"
  tertiary: "#0891b2"
  tertiary-shade: "#0e7490"
  tertiary-tint: "#cffafe"
  success: "#00bfa5"
  success-shade: "#009e89"
  success-tint: "#d9f8f3"
  warning: "#ffa420"
  warning-shade: "#e28600"
  warning-tint: "#fff1d6"
  danger: "#dc2626"
  danger-shade: "#b91c1c"
  danger-tint: "#fee2e2"
  info: "#2563eb"
  info-shade: "#1d4ed8"
  info-tint: "#dbeafe"
  neutral: "#535862"
  light: "#f5f5f5"
  light-shade: "#d5d7da"
  light-tint: "#f9fafb"
  medium: "#535862"
  medium-shade: "#475467"
  medium-tint: "#98a2b3"
  dark: "#182230"
  dark-shade: "#101828"
  dark-tint: "#414651"
  light-theme:
    background: "#ffffff"
    surface: oklch(98.5% 0.002 247.839)
    on-surface: oklch(21% 0.034 264.665)
    outline: oklch(92.8% 0.006 264.531)
    input-fill: oklch(96.7% 0.003 264.542)
    text-muted: "#535862"
    surface-hover: "#ebecee"
    danger-text: "#a61e2c"
  dark-theme:
    background: oklch(21% 0.034 264.665)
    surface: oklch(27.8% 0.033 256.848)
    on-surface: "#ffffff"
    outline: oklch(37.3% 0.034 259.733)
    input-fill: oklch(27.8% 0.033 256.848)
    text-muted: "#98a2b3"
    surface-hover: "#2c3645"
    danger-text: "#ec8888"
typography:
  body:
    fontFamily: Inter
  theme-sm:
    fontFamily: Inter
    fontSize: 14px
    lineHeight: 20px
  theme-xs:
    fontFamily: Inter
    fontSize: 12px
    lineHeight: 16px
rounded:
  sm: 0.5rem
  md: 0.75rem
spacing:
  xsmall: 0.5rem
  small: 0.75rem
  base: 1rem
  medium: 1.5rem
  large: 2rem
  xlarge: 3rem
  2xlarge: 5rem
  page-x: 40px
  page-y: 32px
  navbar-height: 56px
  sidebar-width: 48px
  sidebar-width-min: 220px
  sidebar-width-expanded: 240px
  sidebar-width-mobile: 288px
  shell-inset-gap: 0.5rem
  shell-inset-radius: 0.5rem
  touch-target: 42px
  control-height: 2.25rem
  control-height-touch: 2.625rem
motion:
  slide-top:
    duration: 250ms
    timingFunction: ease-out
---

# Decaf Design System

## Overview

The Decaf Design System is the visual language of `@decaf-ts/for-angular`, an Angular and Ionic component library whose screens are built from decorated models. It follows the Material Design 3 token tiers: reference values, semantic system roles, and component-scoped tokens. Every visual rule is expressed through tokens, consumed as Tailwind CSS 4 utilities, so a consumer application re-themes the whole library by overriding the brand roles at runtime. Accessibility is a baseline: text and interface colors meet WCAG 2.2 AA in both palettes.

Token tiers and their names:

| Tier | Source | Name pattern |
| --- | --- | --- |
| Reference (raw values) | `src/assets/theme/variables.scss` | `$dcf-<group>[-<variant>]` |
| System (semantic roles) | `src/assets/theme/variables.scss` | `--dcf-color-<role>` with `-contrast`, `-shade`, `-tint`, `-rgb`; `--dcf-color-step-<50..950>`; `--dcf-radius-<size>` |
| Component | the component, or `variables.scss` for app structure | `--dcf-<component>-<property>[-<state>]` |
| Tailwind bridge | `src/tailwind.theme.css` | `--color-<role>` (+ `-shade`, `-tint`) and scales `--color-<role>-<25..950>` |

A token is named after its role, never after its hue or value.

## Colors

The palette is a deep violet brand on cool gray neutrals, with a full set of feedback roles.

- **Primary (violet):** the brand and the single driver of primary actions, active navigation and focus.
- **Secondary (blue) and Tertiary (cyan):** supporting brand accents for secondary actions and highlights.
- **Success, Warning, Danger, Info:** feedback only; never decorative.
- **Light, Medium, Dark:** neutral roles for chips, muted text and dark surfaces.
- **Menu surfaces:** `--dcf-color-text-muted` (muted text), `--dcf-color-surface-hover` (the row under the pointer, 6% of the text colour mixed into the surface) and `--dcf-color-danger-text` (danger text). Each text token keeps at least 4.5:1 on `--dcf-color-surface` and on `--dcf-color-surface-hover` in both palettes.
- **Surfaces:** the page background, card surface, outline and input fill change with the palette; the brand and feedback roles keep one value in both palettes.

Each brand and feedback role exposes a `-shade` (pressed, hover on solid fills), a `-tint` (soft backgrounds) and a contrast color for text placed on it. Tonal scales `25` to `950` of `primary`, `secondary`, `success`, `warning` and `error` (the scale of `danger`) are generated in OKLCH with `color-mix` from the runtime role variable, so overriding one `--dcf-color-<role>` re-tints its whole scale.

In the dark palette, text on a feedback color takes a lighter step of the same scale (`text-error-400` instead of `text-error-500`); the role itself is never redefined per palette. Muted text pairs `gray-500` in light with `gray-400` in dark.

## Themes

The light palette is the `:root` default. The dark palette applies under `.dcf-palette-dark` (toggled by `NgxMediaService`), and also under `.dark` and `body.dark` for the CSS variables; Tailwind `dark:` utilities react only to `.dcf-palette-dark`.

| Role | Light | Dark |
| --- | --- | --- |
| Page background | white | gray-900 |
| Surface (cards) | gray-50 | gray-800 |
| Text on surface | gray-900 | white |
| Outline | gray-200 | gray-700 |
| Input fill | gray-100 | gray-800 |
| Muted text (`--dcf-color-text-muted`) | medium (#535862) | medium-tint (#98a2b3) |
| Pointer row (`--dcf-color-surface-hover`) | text 6% over surface | text 6% over surface |
| Danger text (`--dcf-color-danger-text`) | #a61e2c | danger 55% + white |
| Step 50 → 950 | gray-50 → gray-950 | gray-900 → white |

## Typography

Inter is the single typeface for interface text, loaded through `--dcf-font-family-base` so a consumer can swap it. The theme adds two compact text levels, `theme-sm` (14/20) for menu items and dense controls and `theme-xs` (12/16) for metadata; everything else uses the Tailwind type scale, whose `text-xs` to `text-xl` steps derive from `--dcf-font-size` (14px; 16px on touch screens). The five derived steps are unlayered `:root` declarations: `--text-xs` is 0.125rem below the base, `--text-sm` is the base, `--text-base` 0.125rem above, `--text-lg` 0.1875rem above and `--text-xl` 0.4375rem above; `text-2xl` and above keep Tailwind's defaults.

## Layout

The app shell has a fixed 56px top bar, a lateral menu that collapses to a 48px icon rail and expands to 240px (288px as a phone drawer), and page content padded 40px horizontally and 32px vertically. Component spacing follows the `xsmall` to `2xlarge` scale, a 4px-based rhythm aligned with Tailwind spacing (`p-2` to `p-20`). Interactive controls keep a 42px minimum touch target even when the visible icon is smaller.

Single-line fields and buttons share `--dcf-control-height` (36px; 42px on a coarse pointer, never by window width; the touch value is read from `--dcf-size-touch`, the single touch token, so `.dcf-touch-target` and the graph `--gx-touch-target` follow it, each falling back to 44px if the token is missing): `small` is 0.5rem less, `large` 0.75rem more, computed in each component's class string rather than in derived root variables. List rows are 0.5rem taller than a control; action and select popover items match it; the `ion-select` trigger and terminal controls match the control height.

Sub-elements derive from the control height T as fractions through calc (checkbox/radio box `T*5/9`, text beside a control `T*7/18`, i.e. 14px at 36px, chevrons and clear/close buttons likewise), with `max(...)` floors where a minimum is needed. Touch minimums (`--gx-touch-target`, `.dcf-touch-target`) are floors, never proportional.

Resize contract: `--dcf-control-height` may be overridden on `:root` or on any ancestor element (components read the variable directly, so the subtree resizes). `--dcf-font-size` resolves at `:root`: overriding it there re-derives `text-xs` to `text-xl`; a scoped `--dcf-font-size` does not re-derive them because custom properties resolve `var()` where they are declared, so a scoped font change overrides `--text-*` on that scope instead. A consumer `@theme` override of `--text-*` loses to the unlayered `:root` declarations; use the `--dcf-*` tokens or override `--text-*` at the scope.

Responsive breakpoints: `xs` 480px, `sm` 640px, `md` 992px, `lg` 1024px, `xl` 1200px, `2xl` 1536px.

## Elevation & Depth

Depth comes from tonal surfaces and outlines, not from heavy shadows. Cards sit on the surface color with a 1px outline; the theme defines two light shadows (`shadow-theme-xs`, `shadow-theme-sm`), the card's `small` and `default` steps. Surfaces that float over the page use the stock Tailwind shadows: `shadow-lg` for dropdowns, context menus, select panels and the modal, `shadow-xl` for the open offcanvas and `shadow-2xl` for the dialog. In the dark palette, elevation is expressed by lighter gray surfaces (`step` tokens invert their luminance) instead of shadows.

## Shapes

Corners are soft and consistent: `sm` (0.5rem) for inputs, buttons and chips, `md` (0.75rem) for cards and panels.

Focus is always visible: a 4px ring of the primary color at 12% opacity (`shadow-focus-ring`) around the focused control.

## Motion & Micro-interaction

Motion is short and functional. Entering overlays slide up 50% while fading in over 250ms with ease-out. A global `prefers-reduced-motion: reduce` guard collapses every animation and transition, so components add no per-component guard.

## Components

Components consume tokens only: Tailwind utilities in the component's `theme.ts` class map or template, or `var(--dcf-*)` in its stylesheet. Recurring pairs keep both palettes consistent: surface `bg-white dark:bg-white/[0.03]`, border `border-gray-200 dark:border-gray-700`, text `text-gray-900 dark:text-white`, muted text `text-gray-500 dark:text-gray-400`, active brand `bg-primary-50 text-primary-500 dark:bg-primary-500/[0.12] dark:text-primary-400`. Solid semantic fills (`bg-primary-500 text-white`) are identical in both palettes. The shell header bottom border and the menu borders (the vertical edge, the line under the logo and the line above the footer) use `border-gray-200 dark:border-gray-800` so the menu edges match the header in both palettes.

The side menu (`ngx-decaf-imenu`, `ngx-decaf-menu`) is themed by token; a consumer overrides a value on `:root` or any ancestor and writes no CSS over the component. Colours: `--dcf-menu-background` (default `--dcf-background-color`), `--dcf-menu-text` (default `--dcf-text-color`), `--dcf-menu-hover` and `--dcf-menu-active` (5% and 9% of the text colour); resting rows and icons take 72% of the text over the background. Widths: `--dcf-sidebar-width-expanded`, `--dcf-sidebar-width` (rail), `--dcf-sidebar-width-mobile` (drawer), set on `:root` or above the split pane because the page margin reads them too. The menu has no line beside nested lists; focus rings are inset and use `--dcf-menu-text`. Glass exists only on the collapsed menu opened over the page by hover or keyboard focus (clear, or a 60% mix of `--dcf-menu-background` when that token is set); docked it is flat and opaque. A theme change asked by the user crossfades the page in 200ms (view transitions; direct with reduced motion, on load and on a system change). Sizes derive from `--dcf-control-height` (36px): rows 8/9 (footer rows at least 1), header button and rail item 1, row icon and arrows 7/18, header and rail icon 4/9, logo 2/3; text is `text-sm`. Inset shell mode (`ShellModel.inset`, desktop split pane only) frames the page column with `--dcf-shell-inset-gap` (0.5rem), `--dcf-shell-inset-radius` (0.5rem) and `--dcf-shell-inset-frame-color` (light gray-50, dark gray-950; the menu follows the frame colour unless `--dcf-menu-background` is set): the split pane paints the frame, the menu drops its vertical edge, and the content column becomes a page-coloured panel with a 1px ring and the header clipped inside it. A faint dark shadow shows on the light palette only; on dark the ring and the lighter panel separate it from the frame, with no light-coloured shadow. Below the breakpoint the mode does not exist.

Tooltip surfaces use the named role `--dcf-tooltip-background` (bridged as `--color-tooltip`), with no border. The light palette keeps the original neutral fills (`dark`: gray-500 with white text; `light`: gray-100 with gray-700 text) and the coloured badge tints; `--dcf-tooltip-background` defaults to `gray-500` in `:root`. The dark palette overrides the same variable with the page background mixed 30% lighter (`--dcf-tooltip-shade`, `color-mix(in oklch, var(--dcf-background-color), white ...)`), so every dark-palette balloon takes that surface. The arrow inherits the balloon fill; dark-palette neutral text is white, and coloured dark-palette balloons use a lighter step of their own scale for AA text.

Scrollbars share one look, set globally in `src/assets/main.no-core.scss`: `--dcf-scrollbar-size` (0.375rem), a rounded thumb from `--dcf-scrollbar-thumb` and `-hover`, a transparent track and no arrow buttons. Never set `scrollbar-width` or `scrollbar-color` in a component outside `@supports not selector(::-webkit-scrollbar)`: in Chromium either one restores the native bar with its arrows. `scrollbar-width: none` is the exception. The imenu's scrolling regions (nav and footer) keep the thumb transparent until the menu is hovered or holds keyboard focus, preserving the gutter so the icons do not shift.

## Do's and Don'ts

- Do name every new token by its role and add it to `variables.scss`, bridge it in `tailwind.theme.css` from its `--dcf-*` variable, and update this file in the same change.
- Don't write hex or rgb literals in components; use utilities or `var(--dcf-*)`.
- Don't use `prefers-color-scheme`; dark styling uses `dark:` utilities or `:host-context(.dcf-palette-dark)`.
- Don't redefine a `--dcf-color-*` role inside the dark palette to fix contrast; pick a lighter step of the same scale.
- Don't pair muted text as `text-gray-400 dark:text-gray-500`; it fails AA in both palettes.
- Don't use inline `styles`, `style` attributes or host-bound classes; styles live in `<name>.component.scss` through `styleUrl`.
- Don't add semantic or BEM class names as styling hooks; utilities only.
