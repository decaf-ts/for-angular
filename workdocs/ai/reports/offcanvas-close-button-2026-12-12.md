# Offcanvas close button API (k2)

Owner task (2026-12-12), delegated prompt `prompts/offcanvas-close-button-k2.md`. Runs after the
`fullscreen` task (k1) on the same working tree, k1 work kept. No commit.

## Task

In `ngx-decaf-offcanvas` replace `showCloseButton: boolean` with:

- `closeButton: 'icon' | 'button' | 'none'`, default `'icon'` — `icon` is the icon-only button
  (like the modal's: `fill="clear"`, `color="dark"`, `size="small"`, `ti-x`, translated
  `aria-label`; today's look), `button` is a text button (translated close label, no icon unless
  props ask), `none` renders no close control.
- `closeButtonProps` — ONE object overriding the chosen variant's defaults; keys map to real
  `ngx-decaf-button` inputs or the icon/label: `color`, `fill`, `size`, `icon` (NAME, rendered
  through `ngx-decaf-icon`), `text` (label), `ariaLabel`, `className`. Defined in `theme.ts` as
  `IOffcanvasCloseButtonProps` (repo convention: component types in the component's theme file).

The old `showCloseButton` is removed (breaking change on a component created today, no external
consumer). Escape and click behaviour unchanged.

## Changes

- `src/lib/components/offcanvas/theme.ts` — `OffcanvasCloseVariant` union, `IOffcanvasCloseButtonProps`
  (caller overrides) and `IOffcanvasCloseSettings` (resolved settings, every key present so the
  template needs no fallback chains). Full JSDoc per the theme contract.
- `src/lib/components/offcanvas/offcanvas.component.ts` — `closeButton` + `closeButtonProps`
  inputs; `hasCloseButton` and `closeSettings` computeds (variant defaults + shallow props
  merge); `hasHeader` reads `hasCloseButton`. Defaults: icon → `clear/dark/small`, icon `ti-x`,
  `ariaLabel` = `component.offcanvas.close`; button → `clear/dark/small`, text = the translated
  `component.offcanvas.close`, no `ariaLabel` (the visible text names it).
- `src/lib/components/offcanvas/offcanvas.component.html` — the close block renders one
  `ngx-decaf-button` driven by `closeSettings()` (fill/color/size bound, `theme.closeButton` hook
  kept on the host, `className` forwarded to the button's `className` input, icon projected when
  set, text span when set). The old `aria-label` binding moved to the `[ariaLabel]` input.
- `src/gantt/components/gantt/gantt.component.html` — the projected header-slot button is GONE;
  the gantt uses the default `icon` variant with
  `[closeButtonProps]="{ ariaLabel: text('close'), className: 'dcf-gantt-detail-close' }"`.
  Ownership comment updated. The temporary variant edits used for the screenshots were REVERTED
  (verified: the diff carries only the k2 change).
- `src/gantt/components/gantt/theme.ts` — `detailClose` slot REMOVED (no DOM carrier left; the
  `dcf-gantt-detail-close` HOOK class lives on via `closeButtonProps.className`). The interface
  entry and the value are gone.
- `src/gantt/components/gantt/gantt.component.spec.ts` — the `ganttTheme.detailClose` slot
  assertion replaced by a hook-presence assertion on the offcanvas button; the three hook-based
  tests (`.dcf-gantt-detail-close` click/close, aria-label `translated:component.gantt.close`)
  pass unchanged — the hook and the gantt label moved onto the offcanvas's own button.
- `src/lib/components/offcanvas/offcanvas.component.spec.ts` — defaults updated
  (`closeButton('icon')`, `closeButtonProps({})`), `showCloseButton` usages replaced, new
  close-button API describe (6 tests).
- `src/stories/offcanvas.stories.ts` — `closeButton`/`closeButtonProps` args + bindings;
  stories `Button close — text`, `Close button — none`, `Close button — props override`.
- `src/lib/components/offcanvas/README.md` — API rows, header rule (`closeButton ≠ none`),
  a11y paragraph, test list.

Grep sweep: no `showCloseButton` left in `src/lib/components/offcanvas`, `src/gantt`, `tests/`
(the modal keeps its OWN `showCloseButton` input — different component, untouched); no
`detailClose` left anywhere.

## Proof (one screenshot per claim)

Page `/models/gantt-model`, 1280x720, dev server reused (never started/stopped). Variant and
props shots taken through temporary gantt template edits, each reverted right after its shot.

| Claim | Evidence |
| --- | --- |
| Icon variant in the gantt panel (today's look, gantt label + hook) | `offcanvas-close-button-2026-12-12-shots/cb-1-icon-variant-gantt-panel.png` — X-only button top-right of the panel header; probe: `aria-label: "Close"`, icon svg present. Image opened and confirmed. |
| `button` variant renders a text button without an icon | `cb-2-button-variant.png` — "Close" text in the header, no icon; probe: `no-icon`, `text: "Close"`, `aria: "Close"`. Confirmed. |
| `none` renders no close control, header keeps the title | `cb-3-none-variant.png` — header shows only the task title; probe: `closePresent: false`, `headerPresent: true`, `titlePresent: true`. Confirmed. |
| Props override the variant defaults | `cb-4-props-override.png` — solid primary pill (`fill: 'solid'`, `color: 'primary'`, `size: 'default'`, `rounded-full!` via `className`); probe: `bg-primary-500` present, `rounded-full!` present, `aria: "Close"`. Confirmed. |

Reverted-state re-verification after the last edit: icon variant back, no solid classes, no
popover attribute (the temporary variants never leaked into the final tree).

## Gates (one at a time, after both tasks — union run shared with k1)

| Gate | Command | Result |
| --- | --- | --- |
| 1 | `npm run test:fast -- --include='**/offcanvas.component.spec.ts' --include='**/gantt.component.spec.ts' --include='../tests/gantt/**/*.spec.ts'` | **155/155 pass** (5 spec files) |
| 2 | `npm run lint` (raw re-run to capture the real exit: `rtk proxy npm run lint`) | exit 0 — "All files pass linting" |

NOT run: `npm run storybook:build` (the stories changed) — a permission-denied command outside
the pages' gate list; not worked around. The story edits are type-checked by nothing in these
gates (tsconfig.app excludes `src/stories`).

## Flagged decisions

1. DECISION FLAGGED FOR REVIEW: `button` variant aesthetic defaults = `fill: 'clear'`,
   `color: 'dark'`, `size: 'small'` (matches the header's icon variant neutrality). The prompt
   named no fill/colour for the text variant. One-line change in `closeSettings` if wanted.
2. DECISION FLAGGED FOR REVIEW: the gantt passes the label as `ariaLabel` only — the `icon`
   variant renders no visible text, so the prompt's `text('close')` becomes the accessible name;
   nothing visible is lost versus the modal's icon button, which the prompt names as the target
   look. The old solid text button look is reproducible with
   `closeButtonProps: { text: ..., fill: 'solid', color: 'primary' }`.
3. DECISION FLAGGED FOR REVIEW: `props.text` on the `icon` variant ADDS a visible label next to
   the icon (given keys override/add), instead of being ignored — the widest reading of "given
   keys override the defaults".
4. The close hook `.dcf-gantt-detail-close` and the gantt label moved onto the offcanvas's own
   button; `tests/gantt/functional/gantt-task-detail.spec.ts` needed NO changes (its selectors
   are the hook class), as the prompt anticipated.

STATUS: DONE
