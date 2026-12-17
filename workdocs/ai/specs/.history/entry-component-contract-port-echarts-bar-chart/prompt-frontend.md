# Frontend complement — echarts bar and chart contract slice

Filled only from code opened in the planning run (2026-12-17). This task is contract alignment: no
rendered class, layout, copy or spacing changes, and the visual delta is confined to hosts where
the `--dcf-*` tokens do not resolve (see `## Decision` in `REPORT.md`). Every slot below states what
already renders and where the proof lives.

## Reference Map

| Item | Reference |
| --- | --- |
| Target component | `src/charts/components/echarts/chart.component.ts:70-131` (`@Dynamic()` 70, `@Component` 71, selector `ngx-decaf-chart` 72, `templateUrl` 76, `styleUrl` 77, `OnPush` 78, class 80 extending `DcfFormDirective`, `theme` getter 102-104, `elementClass` 129-131) |
| Target template | `src/charts/components/echarts/chart.component.html:1-75` (root `[class]="elementClass"` 1-5, renderer form 6-13, canvas `#canvas` 14-20, status span 21-29, accessible table 30-63, empty state 67-74) |
| Target stylesheet | `src/charts/components/echarts/chart.component.scss:1-5` (`:host` block only) |
| Validated analog component | `src/charts/components/apex/apex-chart/apex-chart.component.ts:72-81` (the delivered Apex base: own folder, own `templateUrl`/`styleUrl`, `theme` getter reading `./theme`) |
| Validated analog theme | `src/charts/components/apex/apex-chart/theme.ts` (`apexChartTheme` `as const satisfies IChartTheme`, seven slots; the class strings are the same values as `chartTheme`) |
| Validated analog slot proof | `src/charts/components/echarts/chart.component.spec.ts:138-145` (`expectSlotRendered`) and `:967-985` (the every-slot walk, READ + UPDATE + completed empty load) |
| Kit primitives used | `ngx-decaf-renderer` (`DcfRendererComponent`), `ngx-decaf-empty-state` (`DcfEmptyStateComponent`), `DcfTranslatePipe` — already composed in the template, none changed |
| Inherited tokens | `src/assets/theme/variables.scss:278` `--dcf-text-color: var(--dcf-color-gray-9)`, `:276` `--dcf-background-color: white`, `:280` `--dcf-border-color: var(--dcf-color-gray-2)`, and the dark block at `:317-327` redefining all three; series chains start from `src/charts/components/echarts/theme.ts:26-44` |
| Tailwind pairs already in the class strings | `chartTheme.root` `text-gray-900 dark:text-white` and `chartTheme.emptyText` `text-gray-700 dark:text-gray-300` (`theme.ts:178,184`) — keep byte for byte |
| Existing fallback vocabulary | `src/charts/components/echarts/chart.component.ts:374-377` already uses `Canvas`, `CanvasText` and `GrayText` for forced colours; the token chains keep that vocabulary in place |
| Repo skills applied | `decaf-angular-component` (theme.ts contract, wrappers documented in the parent README), `decaf-angular-styling` (palette-only canvas colours, dark pairs), `decaf-angular-testing` (slot proof through the DOM), `decaf-angular-storybook` (story untouched, `Dark mode` entry at `src/stories/charts/chart.stories.ts:133-147`) |
| ai-memory gotchas | `gotchas/a-delegate-adds-utility-classes-to-a-template-unless-the-prompt.md` — every class string stays in a `theme.ts` slot, never in the template; `gotchas/a-could-not-reproduce-from-a-subset-of-specs-is-not-evidence-for.md` (L-265, BUG-24-11-2026-04) — the `tableRowLimit` getter stays a getter and order-dependent flakiness is not closed on a subset run |

## Build by copying the analog

- Move `chart.component.html` and `chart.component.scss` byte for byte into
  `src/charts/components/echarts/chart/`; do not reformat, retranslate or "improve" anything.
- Copy the seven class strings from the base `chartTheme` byte for byte into the moved `theme.ts`
  (same file, moved; the strings do not change).
- Keep every binding, attribute and i18n key of the template (`component.chart.*` keys already
  exist in both catalogs; none is added or renamed).
- The palette change is data, not layout: text, background, grid and series resolve through token
  chains; the terminal `var(--dcf-color-…)` expression is the no-resolution fallback.

## Visual verification

Not required and not performed: `POLICY.md` (2026-12-16) forbids screenshots, and this change
renders the identical DOM with identical class strings and the same token-resolved colours. A
narrative check in the Storybook dev server may be noted in `REPORT.md` if the implementer opens it
(reuse a running server; never a second one). No PNG is produced, stored or indexed.

## Quality floor

| Area | State |
| --- | --- |
| Decoration | not applicable - no visual change; class strings byte-identical |
| UX states | verified by the existing specs - READ, CREATE/UPDATE (form), loading status, completed empty state, load failure (`chartError`), truncated table |
| Accessibility | untouched and proven by the existing template: `role="img"` with translated `aria-label`, `aria-details` to the data table, `role="status"` live region, `sr-only` table with caption and headers; the slot walk asserts the table, caption and empty-state classes render; the bar spec repeats the slot walk through the wrapper |
| Dark mode | the shared tokens flip under `.dcf-palette-dark`; the component toggles the palette class through `NgxMediaService` (constructor effect at `chart.component.ts:213-220`); the story carries the `Dark mode` entry |
| Colours | palette-only: every chart colour resolves through `--dcf-*` token chains; no new colour, hex, `color-mix` or utility class is introduced |

## Gaps

None - no new visual decision is taken by this task. The only rendered difference is the
no-resolution fallback path described in `REPORT.md` `## Decision`; with the shipped theme the
resolved colours are identical to the base commit.
