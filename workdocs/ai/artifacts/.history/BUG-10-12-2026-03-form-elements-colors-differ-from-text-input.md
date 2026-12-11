---
id: BUG-10-12-2026-03
title: Form element colors differ from the text input
type: bug
status: resolved
date: 2026-12-10
resolved_at: "2026-12-10"
scope: src/lib/components/form-elements, src/lib/directives/form-field, src/assets/theme/overrides/ionic.scss
resolution: "Shared surface moved into the state entries, duplicated surfaces aligned, multi-select ring moved to the focusable element, range focus indicator added, ion-select chevron z-order fixed."
---

# BUG-10-12-2026-03 — Form element colors differ from the text input

**Date:** 2026-12-10
**Status:** Resolved
**Severity:** Medium (visual inconsistency, dark palette)
**Area:** `src/lib/components/form-elements/**`, `src/lib/directives/form-field/**`, `src/assets/theme/overrides/ionic.scss`

## Summary

In the dark palette the text input (`ngx-decaf-input`) paints its surface with
`gray-900` (`#101828`) while several other text-like controls paint `gray-950`
(`#030712`). The owner reported the text area and the select; the audit below
finds the same divergence in the ion-select branch, the date picker and the time
picker, plus two related defects in the disabled state and the focus ring.

The light palette does not diverge: every text-like control is `bg-transparent`
and resolves over the page to the same `#ffffff`. Borders are also identical for
the text-like controls (1 px solid `gray-300` `#d1d5dc` in light, `gray-700`
`#364153` in dark).

## Method

Story: `Form Elements/Gallery` — `src/stories/form-elements-gallery.stories.ts`
(`form-elements-gallery--gallery`, `form-elements-gallery--dark-mode`).

The story was rendered on the running Storybook dev server (`http://localhost:6016`)
with Playwright + Chrome. Backgrounds were resolved to pixels through a 1×1 canvas:
each element's computed `background-color` chain (element → ancestors → document)
was alpha-composited on canvas and read back as sRGB. Focus was applied to each
control (the shadow button inside `ion-select`), the transition was allowed to
settle (350 ms) and the ring was read from the focused computed `box-shadow` and
`outline`. Shadow DOM content was measured on what is actually painted (the
`ion-select` host). The focus screenshots freeze each control's focused computed
ring so all rings are visible in one frame.

## Findings

Reference control: `ngx-decaf-input` default text input.

| Element | Variation | Palette | Property | Reference value | Actual value |
|---|---|---|---|---|---|
| Text area | default, `rows=5`, error, success | dark | background | `#101828` (`gray-900`) | `#030712` (`gray-950`) |
| Select (combobox trigger) | default, selected, error, success | dark | background | `#101828` (`gray-900`) | `#030712` (`gray-950`) |
| Select (`native=false`) | popover, action-sheet, alert (ion-select) | dark | background | `#101828` (`gray-900`) | `#030712` (`gray-950`) |
| Date picker | single, multiple, range, time, error | dark | background | `#101828` (`gray-900`) | `#030712` (`gray-950`) |
| Time picker | default, error | dark | background | `#101828` (`gray-900`) | `#030712` (`gray-950`) |
| Text area / select / date / time | disabled | dark | background | intended disabled token `gray-800` `#1e2939` | `gray-950` `#030712` (the enabled surface) |
| Input / password / multi input | disabled | dark | background | intended disabled token `gray-800` `#1e2939` | `gray-900` `#101828` (the enabled surface) |
| Multi select | disabled | dark | background | `#101828` (text input disabled) | `#1e2939` (`gray-800`) — the only control that reaches the disabled token |
| File input | disabled | light | background | `#f3f4f6` (`gray-100`, text input disabled) | transparent (over `#ffffff`); only `opacity-50` |
| Multi select | default, selected, error | light + dark | focus ring | 3 px `primary` at 20 % + `primary` border | none (no outline, no ring) |
| Range | default, small, large, with value | light + dark | focus ring | 3 px `primary` at 20 % + `primary` border | browser default outline only (1 px `auto`, current color) |
| Select (`native=false`) | popover, action-sheet, alert | light + dark | focus ring | 3 px `primary`/20 ring (box-shadow) | 2 px `primary-shade` (`#4c25b8`) outline; dark: 2 px `primary-tint` (`#f0eaff`) outline, plus the 3 px ring |

Checkbox and radio controls are custom-drawn and were not expected to share the
text-input surface; their own surfaces and their 2 px `primary` (light) /
`primary-tint` (dark) focus outlines were consistent across all their modes and
states. Labels and field-error messages have no control surface and matched in
both palettes.

## Cause

The text-like controls do not share one background source:

- `src/lib/directives/form-field/config.ts:40` — `formFieldTheme.base` carries
  `dark:bg-gray-950`. `DcfFormFieldDirective.elementClass`
  (`src/lib/directives/form-field/form-field.directive.ts:85-98`) applies that
  string to the text area, the select combobox trigger (through
  `src/lib/components/form-elements/select/select.component.ts:227`), the date
  picker and the time picker.
- `src/lib/components/form-elements/input-field/input-field.component.ts:80`
  and `src/lib/components/form-elements/multi-input/multi-input.component.ts:157`
  hardcode `dark:bg-gray-900` in their own `elementClass`, so the same shared
  field renders a different dark surface.
- `src/lib/components/form-elements/multi-select/theme.ts:99` (`dark:bg-gray-900`)
  and `src/lib/components/form-elements/file-input/theme.ts:51`
  (`dark:bg-gray-900`) repeat the value.
- The ion-select branch is skinned outside the theme classes:
  `src/assets/theme/overrides/ionic.scss:638-644` sets
  `background: var(--dcf-color-gray-10)` (`gray-950`) in both dark selectors.

The disabled state is also a class-order collision: the base string and its state
branch sit in the same class list (`config.ts:40` with `config.ts:42`;
`input-field.component.ts:80` with `:83`; `multi-input.component.ts:157` with
`:160`). Tailwind emits `dark:bg-gray-900`/`dark:bg-gray-950` after
`dark:bg-gray-800`, so the enabled surface wins over the disabled token.

The multi-select trigger has no focus feedback because focus lands on the outer
`role="combobox"` div (`src/lib/components/form-elements/multi-select/multi-select.component.html:47-69`)
while the `focus:ring-*` classes live on the inner trigger div
(`multi-select/theme.ts:97,99` applied at `multi-select.component.html:70`),
which never receives `:focus`. The range has no focus styles at all
(`src/lib/components/form-elements/range/range.component.html:15`;
`src/lib/components/form-elements/range/range.component.scss`).

## Screenshots

All at 800 px wide, split in two segments each.

- Light: `/tmp/claude-1000/s/053484957420/scratchpad/forms/before-light-1.png`,
  `/tmp/claude-1000/s/053484957420/scratchpad/forms/before-light-2.png`
- Dark: `/tmp/claude-1000/s/053484957420/scratchpad/forms/before-dark-1.png`,
  `/tmp/claude-1000/s/053484957420/scratchpad/forms/before-dark-2.png`
- Focus (rings frozen on every control):
  `/tmp/claude-1000/s/053484957420/scratchpad/forms/before-focus-light-1.png`,
  `/tmp/claude-1000/s/053484957420/scratchpad/forms/before-focus-light-2.png`,
  `/tmp/claude-1000/s/053484957420/scratchpad/forms/before-focus-dark-1.png`,
  `/tmp/claude-1000/s/053484957420/scratchpad/forms/before-focus-dark-2.png`

Raw measurements (all 82 targets, both palettes, background/border/ring):
`/tmp/claude-1000/s/053484957420/scratchpad/forms/measurements.json`

## Suggested start

1. Make the shared form-field theme the single source of the surface: remove
   `dark:bg-gray-950` from `formFieldTheme.base` and put the background in the
   state entries (`default: dark:bg-gray-900`, `disabled: dark:bg-gray-800`, …)
   so state classes cannot be overridden by the base. Then delete the duplicated
   `dark:bg-gray-900` from the input-field/multi-input `elementClass` (or make
   them compose `formFieldTheme`) and align `ionic.scss` to the same token.
2. Move the multi-select ring classes to the focusable `role="combobox"` element
   (or add an explicit `focus-visible:outline`/ring there) and add a focus ring
   to the range input.
3. Re-render the gallery story in both palettes and re-run the measurement to
   confirm every text-like control reports the same composited background,
   border and ring.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Resolution (2026-12-10)

- `formFieldTheme` (`src/lib/directives/form-field/config.ts`): the dark surface left `base`;
  `default`/`error`/`success` now carry `dark:bg-gray-900`, `disabled` keeps `dark:bg-gray-800`,
  so the disabled token can no longer be overridden by the base list.
- `input-field` and `multi-input` own `elementClass` strings follow the same rule (state entries
  carry `dark:bg-gray-900` / `dark:bg-gray-800`).
- `ionic.scss`: the dark `ion-select` surface moved `gray-10` -> `gray-9`; all other rules are
  untouched. Its focus keeps the 2 px outline PLUS the 3 px ring: `decaf-angular-styling` names
  the select `ionicTrigger` among the controls that KEEP their outline, because the real focus
  lands on a button inside its shadow root. The extra outline is therefore a documented
  exception, not a defect.
- `multi-select`: the `role="combobox"` element is the bordered trigger itself, so the ring
  paints on the focused element; the ring alpha is `/20` like the reference; `tabindex` is `-1`
  while disabled.
- `range`: added `rangeTheme.focus` (2 px primary / primary-tint outline), the same indicator as
  the other custom-drawn controls.
- `file-input`: added `inputDefault` (`bg-transparent dark:bg-gray-900`) and gave
  `inputDisabled` the shared disabled surface (`bg-gray-100 dark:bg-gray-800`); the base `input`
  no longer carries a background.
- `select`: `chevronIcon` gained `z-10`. Ionic paints the `ion-select` host with
  `position: relative; z-index: 2`, so the opaque dark surface covered the chevron; the
  placeholder was always rendered (the "empty box" was the missing chevron plus the dim 30 %
  placeholder).
- Verified with `npm run build:lib` (`Build at: 2026-12-10T~21:00Z`, `Built Angular Package`)
  and `npm run test:fast` (`Test Files 428 passed (428)`, `Tests 6539 passed | 1 skipped | 1
  todo (6541)`), and with the gallery story measured in Chrome through canvas-composited
  pixels: every text-like control now reports `#101828` enabled and `#1e2939` disabled in dark,
  `#f3f4f6` disabled in light, one 3 px primary/20 ring for the bordered controls and a 2 px
  primary outline for the range.

Remaining, not fixed here: the placeholder text colour (`gray-400` light, `white/30` dark)
measures 2.60:1 and 2.68:1 against its surface, below WCAG 1.4.3 — a pre-existing value shared
by every text-like control and by the searchbar; it needs an owner decision because it changes
the reference control's appearance.
