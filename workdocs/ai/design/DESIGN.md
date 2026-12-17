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
  dark-theme:
    background: oklch(21% 0.034 264.665)
    surface: oklch(27.8% 0.033 256.848)
    on-surface: "#ffffff"
    outline: oklch(37.3% 0.034 259.733)
    input-fill: oklch(27.8% 0.033 256.848)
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
  touch-target: 42px
  shell-header-height: 64px
  menu-rail-width: 64px
  menu-expanded-width: 290px
motion:
  slide-top:
    duration: 250ms
    timingFunction: ease-out
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
  card:
    backgroundColor: "{colors.light-theme.background}"
    textColor: "{colors.light-theme.on-surface}"
    rounded: "{rounded.sm}"
  input-field:
    backgroundColor: "{colors.light-theme.background}"
    textColor: "{colors.light-theme.on-surface}"
    rounded: "{rounded.sm}"
---

# Decaf Design System

## Overview

The Decaf Design System is the visual language of `@decaf-ts/for-angular`, an Angular and Ionic component library whose screens are built from decorated models. It follows the Material Design 3 token tiers: reference values, semantic system roles, and component-scoped tokens. Every visual rule is expressed through tokens, consumed as Tailwind CSS 4 utilities, so a consumer application re-themes the whole library by overriding the brand roles at runtime. Accessibility is a baseline: text and interface colors meet WCAG 2.2 AA in both palettes.

## Colors

The palette is a deep violet brand on cool gray neutrals, with a full set of feedback roles.

- **Primary (violet):** the brand and the single driver of primary actions, active navigation and focus.
- **Secondary (blue) and Tertiary (cyan):** supporting brand accents for secondary actions and highlights.
- **Success, Warning, Danger, Info:** feedback only; never decorative. The semantic role token is named `danger`; its Tailwind tonal scale is `error-25` to `error-950`, matching the `error` role naming of the format.
- **Light, Medium, Dark:** neutral roles for chips, muted text and dark surfaces. `neutral` aliases `medium`.
- **Surfaces:** the page background, card surface, outline and input fill change with the palette; the brand and feedback roles keep one value in both palettes.

Each brand and feedback role exposes a `-shade` (pressed, hover on solid fills), a `-tint` (soft backgrounds) and a contrast color for text placed on it. Tonal scales `25` to `950` of `primary`, `secondary-light` (the scale of `secondary`), `success`, `warning` and `error` (the scale of `danger`) are generated in OKLCH with `color-mix` from the runtime role variable, so overriding one `--dcf-color-<role>` re-tints its whole scale. `tertiary`, `info`, `light`, `medium` and `dark` have no tonal scale.

Dark mode is class-based: `.dcf-palette-dark` on the document root (toggled by `NgxMediaService`) switches the palette. The `dark:` Tailwind variant and the palette's surface variables key on that class only; `prefers-color-scheme` is never used. In the dark palette, text on a feedback color takes a lighter step of the same scale (`text-error-400` instead of `text-error-500`); the role itself is never redefined per palette. Muted text pairs `gray-500` in light with `gray-400` in dark.

## Typography

Inter is the single typeface for interface text, loaded through `--dcf-font-family-base` so a consumer can swap it. The theme adds two compact text levels, `theme-sm` (14/20) for menu items and dense controls and `theme-xs` (12/16) for metadata; everything else uses the Tailwind type scale.

## Layout

The app shell has a fixed-height header row (`shell-header-height`) and, on desktop viewports from 1200px up, a lateral menu that is a fixed overlay pane: collapsed to the 64px icon rail (`menu-rail-width`) or expanded to 290px (`menu-expanded-width`). Below 1200px the menu is a drawer at the expanded width. Pinned, the menu rejoins the flow and pushes the content instead of overlaying it. Page content is padded by `page-x` horizontally and `page-y` vertically.

Component spacing follows the `xsmall` to `2xlarge` scale, a 4px-based rhythm aligned with Tailwind spacing. Interactive controls keep the 42px minimum touch target (`touch-target`) even when the visible icon is smaller.

Responsive breakpoints: `xs` 480px, `sm` 640px, `md` 992px, `lg` 1024px, `xl` 1200px, `2xl` 1536px. The layout is fluid; no maximum content width is imposed.

## Elevation & Depth

Depth comes from tonal surfaces and outlines, not from heavy shadows. Cards sit on the surface color with a 1px outline; only two light shadows exist (`shadow-theme-xs` and `shadow-theme-sm`). In the dark palette, elevation is expressed by lighter gray surfaces (the step tokens invert their luminance) instead of shadows. Modal panels and action popovers pair a 1px outline with a soft drop shadow.

## Shapes

Corners are soft and consistent: the `sm` radius (0.5rem, Tailwind `rounded-lg`) for inputs, buttons, cards and menu items; the `md` radius (0.75rem) for overlay panels — modals and action popovers.

Focus is always visible. Text-like fields use the single focus indicator described under Components; controls whose outline is their only focus indicator keep a visible focus ring or outline.

## Motion & Micro-interaction

Motion is short and functional. Entering overlays slide up 50% while fading in with the `slide-top` motion token (ease-out). The lateral menu eases between the rail and expanded widths. A global `prefers-reduced-motion: reduce` guard collapses every animation and transition duration, so components add no per-component guard.

## Components

Components consume tokens only: Tailwind utilities in the component's `theme.ts` class map or template, or `var(--dcf-*)` in its stylesheet. Recurring light/dark pairs keep both palettes consistent: surface `bg-white dark:bg-white/[0.03]`, border `border-gray-200 dark:border-gray-700`, text `text-gray-900 dark:text-white`, muted text `text-gray-500 dark:text-gray-400`, active brand `bg-primary-50 text-primary-500 dark:bg-primary-500/[0.12] dark:text-primary-400`. Solid semantic fills (`bg-primary-500 text-white`) are identical in both palettes.

- **Shell and header:** the sticky top bar is `shell-header-height` tall with a 1px bottom outline, surface background and horizontal padding that grows with the viewport; its title truncates in a semibold base-size weight, and trailing controls stay right-aligned.
- **Menu:** menu items span the full row with `text-theme-sm` medium weight and the `sm` radius. The active top-level item is a soft primary pill (`bg-primary-50 text-primary-500 dark:bg-primary-500/[0.12] dark:text-primary-400`); nested child items mark the active and hover states with the text color only, never a background pill. In the collapsed rail, labels and chevrons hide and icons center; expanded, labels and chevrons return and items align left.
- **Card:** surface background, 1px outline and the `sm` radius. Body padding defaults to `p-6`, with small `p-3`, medium `p-9`, large `p-12` and blank none; dividers use a single hairline border.
- **Button:** standard buttons are rounded rectangles (`sm` radius) with solid semantic fills; icon-only buttons use a circular `rounded-full` shape. The focus indicator is a visible ring of the primary color with offset, with a `Highlight` outline in forced-colors mode; the outline stays the only focus indicator.
- **Inputs:** a text-like field (input, textarea, search/filter field, select trigger/filter, file/multi input) shows ONE focus indicator: a strong focus border (`focus:border-primary-500` in light, `dark:focus:border-primary-300` in dark) plus a 3px glow at 20% primary opacity (`focus:ring-3 focus:ring-primary-500/20`) and `focus:outline-hidden` so forced-colors mode keeps a transparent outline. Error and success states keep their own focus borders. Buttons, checkboxes, radios, switches, tabs, menu items, links and the select trigger keep their outline and never use the text-field pattern. Placeholders pair `placeholder:text-gray-500` in light with `dark:placeholder:text-white/50` in dark.
- **Overlays:** modals and action popovers are rounded panels (`md` radius) with a 1px outline, surface background and soft shadow; backdrops darken at 50% opacity.

## Do's and Don'ts

- Do name every new token by its role, add it to `variables.scss`, bridge it in `tailwind.theme.css` from its `--dcf-*` variable, and update this file in the same change.
- Do maintain WCAG 2.2 AA contrast ratios in both palettes; keep the semantic base color of a role identical in both and move to a lighter or darker step of the same scale instead.
- Do keep the 42px minimum touch target for icon-only hit areas.
- Don't write hex or rgb literals in components; use utilities or `var(--dcf-*)`.
- Don't use `prefers-color-scheme`; dark styling uses `dark:` utilities or `:host-context(.dcf-palette-dark)`.
- Don't redefine a `--dcf-color-*` role inside the dark palette to fix contrast; pick a lighter step of the same scale.
- Don't pair muted text as `text-gray-400 dark:text-gray-500`; it fails AA in both palettes. Never use `gray-600` for text; it fails AA on dark surfaces.
- Don't use the inverted text-field focus pattern on controls whose outline is their only focus indicator, and don't replace `focus:outline-hidden` with `focus:outline-none`.
- Don't add per-component reduced-motion guards; the global guard covers every component.
- Don't use inline `styles`, `style` attributes or host-bound classes; styles live in `<name>.component.scss` through `styleUrl`.
- Don't add semantic or BEM class names as styling hooks; utilities only. A project-authored `dcf-*` selector exists only as a stable hook of an already-shipped component.
- Don't override Ionic elements outside the single Ionic overrides sheet, and don't read `@theme inline` tokens through `var()` in SCSS since they emit no runtime variables.
