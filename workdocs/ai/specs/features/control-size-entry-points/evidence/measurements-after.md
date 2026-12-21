# AFTER measurements — `/features/form-elements` and entry points

Measured at the feature HEAD on the dev server (`npm start`, port 8110) and the Storybook build
with Playwright (chromium) at 1280×1000 and 390×844, light and dark. Raw form-elements output:
`evidence/measurements-after.json`. Screenshots (git-ignored):
`workdocs/ai/reports/control-plugins-shots/after-*.png`.

## 1. `/features/form-elements` — BEFORE / AFTER

| Probe | 1280 BEFORE | 1280 AFTER | 390 BEFORE | 390 AFTER |
| --- | --- | --- | --- | --- |
| `--dcf-control-height` | 2.25rem (36px) | 2.25rem (36px) | 2.75rem (44px) | 2.75rem (44px) |
| `--dcf-font-size` | 0.875rem (14px) | 0.875rem (14px) | 1rem (16px) | 1rem (16px) |
| scale `text-xs..xl` | 12/14/16/17/21px | 12/14/16/17/21px | 14/16/18/19/23px | 14/16/18/19/23px |
| `text-2xl` | 24px | 24px | 24px | 24px |
| text/number/email/password input | 36px, 14px | 36px, 14px | 44px, 16px | 44px, 16px |
| select / multi-select trigger | 36px, 14px | 36px, 14px | 44px, 16px | 44px, 16px |
| date picker / time picker / file input | 36px, 14px | 36px, 14px | 44px, 16px | 44px, 16px |
| buttons default | 36px, 14px | 36px, 14px | 44px, 16px | 44px, 16px |
| buttons small | 28px, 12px | 28px, 12px | 36px, 14px | 36px, 14px |
| labels / helpers | 14px / 12px | 14px / 12px | 16px / 14px | 16px / 14px |
| horizontal overflow | none | none | none | none |

Light and dark measure identically. The page needed no change; it is re-proven at the head.

## 2. Entry stories — AFTER

All values below were measured in the Storybook build (`npm run storybook:build`, served on port
6100) with Playwright (chromium) at 1280×1000 and 390×844 (`evidence/after-entry-claims.json`,
`evidence/after-entry-stories.json`). Zero horizontal overflow on every story at both widths.

| Entry | Control / text claim | 1280 AFTER | 390 AFTER |
| --- | --- | --- | --- |
| calendar (`Default`) | nav; today/day; title; weekday; grid | nav 36×36; days 36px; title 17px; weekday 12px; 7 columns | nav 44×44; days 44px; title 19px; weekday 14px; 7 columns |
| builders dashboard (`Read`) | edit button at rest and on hover; label | 36px rest and hover; label `white-space: nowrap`, visible on hover | 44px rest and hover; label nowrap visible |
| builders dashboard (`Default`) | palette/tile text; config summary | 14px / 12px | 16px / 14px |
| cron builder (`Default`) + selector field | raw preset and field inputs | 36px, 14px | 44px, 16px |
| gantt (`Default`, `Error State`) | view buttons; title; table range/duration; help; retry | view 36px 14px; title 16px; range 12px; duration 12px; help 14px; retry 36px | view 44px 16px; title 18px; range 14px; duration node absent (vendor mobile layout); help 16px; retry 44px |
| kanban (`Error State`) | retry button | 36px, 12px (small button preset) | 44px, 14px |
| scanner (`Default`) | toolbar icon/text and modal buttons | 36×36 icon, 14px text buttons, no `.dcf-touch-target` | 44×44 icon, 16px text buttons |
| math input (`Sizes`) | inner MathLive content | small/default 14px; large 16px | small/default 16px; large 18px |
| storyboard tutorial (`Auto Start`, `Require Action`) | bubble action buttons; title/content; badges; close | buttons 28px 12px; title 16px; content 14px; spotlight 24px, callout 22px; close 26px 16px | buttons 36px 14px; title 18px; content 16px; badges 24/22px; close 29px 18px |
| code-editor (`Default`, `Formula`) | `.cm-editor`; formula min-height; code-mode height | 14px; formula 28px; code-mode 160px | 16px; formula 36px; code-mode 160px |
| charts apex (`Bar`, `Donut`, `Radial`) | legend; axis; donut label/value; radial name/value | legend 14px; axis 12px; donut 14px / 24px; radial 16px / 16px | legend 16px; axis 14px; donut 16px / 24px; radial 18px / 18px |
| diagrams sidebar (`Collapsed`) | icon/nav buttons | 36px | 44px |
| diagrams templates gallery (`Default`) | close, card action, import | 36px | 44px |
| diagrams graph home (`Workflows Tab`) | tabs | 36px, 14px | 44px, 16px |
| diagrams logs widget (`Open`) | toggle, filter, icon buttons | 36px, 12px | 44px, 14px |
| diagrams condition editor (`Graphical Equals`) | mode/port/convert/preview buttons | 36px, 12px | 44px, 14px |
| diagrams workflow picker (`Populated`) | close button | 36px | 44px |
| baseline entries untouched | barcode, camera, primitives, terminal | unchanged | unchanged |

### Axe-core critical/serious findings at HEAD (pre-existing markup/aria/contrast)

None of these elements had its markup, ARIA or colours changed by this task; their font sizes were
only raised or kept on the derived scale (contrast thresholds unchanged), and the picker contrast
finding disappeared once the graph theme tokens load in Storybook:

- `builders default` and `cron builder`/`cron selector`: `button-name` on the palette toggle / clear
  button (icon-only buttons without accessible names in unchanged markup) and `aria-input-field-name`
  on the cron select combobox.
- `calendar default`: `color-contrast` on the 4 outside-month day numbers (`#99a1af` on `#ffffff`).
- `charts apex donut`: `nested-interactive` on `.dcf-chart__canvas` (`role="img"` with focusable
  descendants).
- `code-editor default` (390): `scrollable-region-focusable` on the CodeMirror scroller; `gantt
  default` (390): same rule on the vendor scroller.
- `gantt default` (1280): `color-contrast` on the bar duration label over the primary bar and
  `label-content-name-mismatch` on the vendor bar buttons (aria-label is truncated).
- `diagrams graph home`: `color-contrast` on the home tabs (legacy `--dcf-text-secondary` tokens not
  loaded by the Storybook preview; unchanged markup).
- `scanner default` and `storyboard auto-start`: `aria-dialog-name` on the Ionic modal wrapper /
  tutorial bubble dialog and `aria-input-field-name` on the story slider.

No new critical or serious violation was introduced by the sizing/typography change.
