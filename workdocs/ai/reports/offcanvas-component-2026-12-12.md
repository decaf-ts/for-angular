# Offcanvas component — implementation report (2026-12-12)

Task source: ai-memory page `prompts/offcanvas-component-k1.md`
(`page_id 01a2687d-3a9f-79c1-842e-1a507e3549b2`, read untruncated at 14 072 chars).

## Reference Map

Every line below points at a file opened in this run.

| Role                                                                                                | Citation                                                                                                                                                       |
| --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Target component folder (new)                                                                       | `src/lib/components/offcanvas/`                                                                                                                                |
| ANALOG 1 — panel structure, width handling, class-binding style, theme shape                        | `src/lib/components/menu/menu.component.html:1-14`, `src/lib/components/menu/theme.ts:79-118`                                                                  |
| ANALOG 1b — projected-content detection pattern (native child-node scan + `markForCheck`)           | `src/lib/components/menu/menu.component.ts:146-147,369-393`                                                                                                    |
| ANALOG 2 — content by `tag`/`model` through the renderer, header with title + close, `isOpen` model | `src/lib/components/modal/modal.component.ts:182,104-119`, `src/lib/components/modal/modal.component.html:21-163`, `src/lib/components/modal/theme.ts:102-117` |
| Component shape — standalone, `@Dynamic`, `DcfBaseDirective`                                        | `src/lib/components/dropdown/dropdown.component.ts:17-24`                                                                                                      |
| Inherited inputs used (`title`, `name`, `className`, `uid`, `locale`, `enableDarkMode`, `borders`)  | `src/lib/directives/base/base.directive.ts:96,131,138,235,277,320,348`                                                                                         |
| Theme-contract assertion helper pattern                                                             | `src/lib/components/alert/alert.component.spec.ts:25-35`                                                                                                       |
| Story meta helper contract                                                                          | `src/stories/utils/story-meta.ts:20-38`                                                                                                                        |
| Dark-mode story helper                                                                              | `src/stories/utils/dark-mode.ts:1-6`                                                                                                                           |
| Locale context derivation (`component.offcanvas`)                                                   | `src/lib/shared/helpers.ts:290-316`                                                                                                                            |
| Background research (UIkit semantics, ion-menu types)                                               | `workdocs/ai/reports/offcanvas-uikit-research-2026-12-12.md`, `workdocs/ai/reports/ion-menu-types-research-2026-12-12.md`                                      |

## Files created / changed

| File                                                       | Change                                                            |
| ---------------------------------------------------------- | ----------------------------------------------------------------- |
| `src/lib/components/offcanvas/offcanvas.component.ts`      | New. `DcfOffcanvasComponent`, `ngx-decaf-offcanvas`.              |
| `src/lib/components/offcanvas/offcanvas.component.html`    | New. Root, mask, panel, header/body/footer, renderer content.     |
| `src/lib/components/offcanvas/offcanvas.component.scss`    | New. One `dcf-` rule capping the panel at `100vw`.                |
| `src/lib/components/offcanvas/theme.ts`                    | New. `IOffcanvasTheme`, `offcanvasTheme`, side/mode/state types.  |
| `src/lib/components/offcanvas/README.md`                   | New. Consumer API, modes, a11y, gotchas, spec pointer.            |
| `src/lib/components/offcanvas/offcanvas.component.spec.ts` | New. 13 tests (theme contract + behaviour).                       |
| `src/lib/components/index.ts`                              | One alphabetical export line (`./offcanvas/offcanvas.component`). |
| `src/stories/offcanvas.stories.ts`                         | New. Nine stories.                                                |
| `src/lib/i18n/data/en.json`                                | `component.offcanvas.{close,label,empty}` added.                  |
| `src/lib/i18n/data/pt.json`                                | Same keys in Portuguese.                                          |

Not touched: the other agent's uncommitted files, `package.json`, `package-lock.json`,
`src/assets/core.css`, `src/assets/theme/**`, `src/gantt/**`, `src/app/**`, `dist/`, `www/`,
`.angular/`, `node_modules/`. No commit was made.

## Public API

| Member                            | Kind            | Type / value                             | Default     |
| --------------------------------- | --------------- | ---------------------------------------- | ----------- |
| `isOpen`                          | model (two-way) | `boolean`                                | `false`     |
| `side`                            | input           | `'left' \| 'right'`                      | `'right'`   |
| `mode`                            | input           | `'slide' \| 'push' \| 'none'`            | `'slide'`   |
| `overlay`                         | input           | `boolean`                                | `false`     |
| `width`                           | input           | CSS length string                        | `'290px'`   |
| `escClose`                        | input           | `boolean`                                | `true`      |
| `bgClose`                         | input           | `boolean`                                | `true`      |
| `showCloseButton`                 | input           | `boolean`                                | `true`      |
| `tag`                             | input           | `string \| undefined`                    | `undefined` |
| `globals`                         | model           | `KeyValue \| undefined`                  | `undefined` |
| `title`                           | inherited input | `string`                                 | `''`        |
| `willOpenEvent`                   | output          | `void`                                   | —           |
| `openEvent`                       | output          | `void`                                   | —           |
| `willCloseEvent`                  | output          | `void`                                   | —           |
| `closeEvent`                      | output          | `void`                                   | —           |
| `open()` / `close()` / `toggle()` | methods         | `void`                                   | —           |
| `[offcanvasHeader]`               | slot            | header row, after the title              | —           |
| default slot                      | slot            | scrollable body, before renderer content | —           |
| `[offcanvasFooter]`               | slot            | footer row, rendered only when projected | —           |

## Gates

| #   | Command                                                          | Result        | Duration                                       |
| --- | ---------------------------------------------------------------- | ------------- | ---------------------------------------------- |
| 1   | `npm run test:all -- --include='**/offcanvas.component.spec.ts'` | PASS — 13/13  | 1.96 s (file run 2.09 s)                       |
| 2   | `npm run lint`                                                   | PASS — exit 0 | (rtk-wrapped; final exit 0)                    |
| 3   | `npm run build:lib`                                              | PASS — exit 0 | 32 511 ms (plus `build:tools`/`postbuild:lib`) |

Before each gate no other `ng test` / `ng build` / `ng lint` process was running (checked with
`pgrep`). One job at a time, per L-304.

## Deviations from the analogs

- **Modal** uses an Ionic overlay and `ion-template`-deferred content; the offcanvas is Ionic-free
  by owner decision, so only the header/body composition, the `isOpen` model name and the two
  renderer bindings are mirrored.
- **Menu** implements `IDecafComponent` directly; the offcanvas extends `DcfBaseDirective` (the
  dropdown analog and the component skill's rule), inheriting `title`, `className`, `uid`,
  `locale`, `name` and the dark-mode effect.
- The modal renders its close action through `ngx-decaf-button` + `ngx-decaf-icon`; the offcanvas
  copies that composition (`fill="clear"`, `size="small"`, `ti-x`) instead of a bare button.
- Projection detection copies the menu's native child-node scan (`hasProjectedFooter`) for the
  header/footer slots and the body, because a generic `ng-content` body cannot be queried.

## Quality checklist

| Item                                                          | Status                                                                                                          |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| No reflex decoration; classes only from tokens/kit vocabulary | verified (theme slot audit)                                                                                     |
| Every class string in `theme.ts`, single-spaced               | verified (L-048; no static utility strings outside `offcanvas.component.scss`)                                  |
| Empty content state                                           | verified (translated `component.offcanvas.empty`, tested)                                                       |
| Dark palette classes on every surface/border/text             | verified in `theme.ts`; not visually checked                                                                    |
| Labels never wrap                                             | verified (header title truncates; icon-only close)                                                              |
| Cursor `pointer` / `not-allowed`                              | verified (`ngx-decaf-button` owns its cursor states)                                                            |
| `role="dialog"`, `aria-modal` only with overlay               | verified by spec                                                                                                |
| `aria-labelledby` / `aria-label` fallback                     | verified by spec                                                                                                |
| Focus moves in (autofocus → first focusable → panel)          | verified by spec                                                                                                |
| Focus contained with overlay (Tab + focusin)                  | implemented; Tab wrap not directly asserted — `not checked`                                                     |
| Focus returns to opener on close                              | verified by spec                                                                                                |
| Escape closes; `escClose=false` keeps it open                 | verified by spec                                                                                                |
| Close button translated `aria-label`                          | implemented via `translate` (key asserted in pt/en catalogs); screen reader pass `not checked`                  |
| Closed panel inert + `aria-hidden`                            | verified by spec                                                                                                |
| `prefers-reduced-motion`                                      | global guard (`src/assets/theme/utils/a11y.scss`) + `motion-reduce:transition-none`; `not checked` in a browser |
| Teardown removes listeners and scroll lock                    | verified by spec                                                                                                |

## Visual verification

**not visually verified - check** these story names and states in Storybook (light and dark):

- `Components/Offcanvas > Default` — right slide, overlay off, projected body + footer.
- `Components/Offcanvas > Left side` — mirrored border and transform.
- `Components/Offcanvas > Push` — toggle the panel and confirm the main column is pushed by
  reflow (no mask, no body scroll lock).
- `Components/Offcanvas > No animation` — instant open.
- `Components/Offcanvas > Overlay` — mask over the page, page scroll locked, `aria-modal`.
- `Components/Offcanvas > Projected slots` — custom header chip + footer actions.
- `Components/Offcanvas > Renderer content` — kit button materialized by `tag`.
- `Components/Offcanvas > Closed` — nothing visible; the trigger opens the panel.
- `Components/Offcanvas > Dark mode` — palette and focus ring on the dark surface.

## Tailwind classes not present in the prebuilt `src/assets/core.css`

Checked by grep over `src/assets/core.css`: `overscroll-contain`, `bg-gray-900/50`,
`translate-x-full`, `shadow-none`, `max-h-screen`, `min-h-full`, `shrink-0`,
`pointer-events-auto`, `transition-all`, `transition-transform`, `duration-300`, `ease-in-out`,
`opacity-0/100` and the `motion-reduce:` variant are all present.

Two arbitrary values were deliberately avoided so the shipped stylesheet keeps working:

- `transition-[width]` (absent) → replaced with `transition-all`.
- `max-w-[100vw]` (absent) → replaced by `.dcf-offcanvas-panel { max-width: 100vw }` in
  `offcanvas.component.scss`.

No new utility therefore needs `npm run build:lib-css`.

## Documented symbols

`offcanvas/theme.ts`: `OffcanvasSide`, `OffcanvasMode`, `OffcanvasState`, `IOffcanvasTheme`,
`offcanvasTheme` (JSDoc on every type and on every interface property).
`offcanvas.component.ts`: `DcfOffcanvasComponent` (class + example), `isOpen`, `side`, `mode`,
`overlay`, `width`, `escClose`, `bgClose`, `showCloseButton`, `tag`, `globals`, `willOpenEvent`,
`openEvent`, `willCloseEvent`, `closeEvent`, `name`, the `theme` getter, `rootClasses`,
`flowWidth`, `maskClasses`, `panelClasses`, `open`, `close`, `toggle`, `applyOpenState`,
`handleDocumentKeydown`, `handleDocumentPointerDown`, `handleDocumentPointerUp`,
`handleDocumentFocusIn`, `schedulePanelFocus`, `focusPanel`, `focusableElements`,
`captureFocus`, `restoreFocus`, `lockScroll`, `releaseScrollLock`, `ngAfterContentChecked`,
`syncProjectedSlot`, `syncProjectedBody`.

## Token / cost

`caveman-stats` was not run by this delegate and no usage data is attached to this report.

## Kit findings worth a ticket

1. **No scroll-lock helper exists in the kit.** Every overlay currently rolls its own lock; a
   shared `NgxScrollLock` (reference-counted `body` overflow) would remove the flagged direct
   `body.style` write. Suggested ticket only; not created because the prompt names no artifacts.
2. **Component i18n home is inconsistent between the delegation prompt and the owner rule.**
   The prompt names `src/assets/i18n/*.json`; the repository rule (2026-11-18) and the modal,
   alert, spinner keys live in `src/lib/i18n/data/*.json`. Handled as flagged decision 1.

## Flagged decisions

`DECISION FLAGGED FOR REVIEW: i18n keys written to src/lib/i18n/data/{en,pt}.json vs the prompt's src/assets/i18n/*.json — the owner rule (2026-11-18) and every neighbouring component keep component keys only in src/lib/i18n/data; src/assets/i18n holds app/page translations.`

`DECISION FLAGGED FOR REVIEW: slot names [offcanvasHeader] and [offcanvasFooter] vs an alternative naming (e.g. panelHeader/panelFooter) — both were the orchestrator's unconfirmed reading, following the menu's menuHeader/menuFooter convention.`

`DECISION FLAGGED FOR REVIEW: header + footer slots around the body, with a configurable width (default 290px, full height) vs a title-only panel — both were the orchestrator's unconfirmed reading; the sidebar's 290px is the kit reference for the width.`

`DECISION FLAGGED FOR REVIEW: overlay scroll lock writes body.style.overflow and restores it byte-for-byte vs leaving the page scrollable — no kit scroll-lock helper exists, and the prompt asks for the lock but for no writes outside the component. The write is documented in the README and listed as a kit finding.`

`DECISION FLAGGED FOR REVIEW: openEvent/closeEvent fire synchronously when the state is applied (no transitionend wait); the focus move is deferred one microtask because the closed panel is inert during the render pass — mirroring UIkit's shown moment approximately instead of coupling to CSS transitions.`

`DECISION FLAGGED FOR REVIEW: willOpenEvent/willCloseEvent are notifications only (non-cancelable) vs cancelable pre-events — the kit has no cancelable output pattern; UIkit's cancelability is therefore not reproduced.`

`DECISION FLAGGED FOR REVIEW: the panel stays mounted and is inert + aria-hidden while closed vs not rendering it — mounting preserves the slide/push transition on open; the inert attribute keeps it out of the tab order and accessibility tree.`

`DECISION FLAGGED FOR REVIEW: transition-all on the push root vs an arbitrary transition-[width] — arbitrary-value utilities are absent from the shipped src/assets/core.css, so the package would lose the width animation; transition-all is in the shipped stylesheet.`

`DECISION FLAGGED FOR REVIEW: viewport width cap in offcanvas.component.scss vs an arbitrary max-w-[100vw] Tailwind class — same core.css reason.`

`DECISION FLAGGED FOR REVIEW: empty-state detection scans the projected body DOM (menu pattern) vs only checking tag/model — projection cannot be queried through a generic ng-content, and the scan is the proven repo pattern.`

`DECISION FLAGGED FOR REVIEW: renderer content mounts with the component (not on first open) — a fixed panel cannot animate in if its subtree is created at open time; the body renders inert while closed.`

`DECISION FLAGGED FOR REVIEW: one-way [isOpen] plus a self-close is not re-opened by the unchanged bound value (Angular model-input semantics); consumers use [(isOpen)] or open()/toggle(). Documented in the README gotchas and pinned by the spec's use of the signal/method path.`

STATUS: DONE
