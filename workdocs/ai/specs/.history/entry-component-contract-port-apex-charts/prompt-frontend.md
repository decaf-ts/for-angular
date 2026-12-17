# Frontend complement — apex charts contract slice

Filled only from code opened in the planning run (2026-12-16). This task is contract alignment: no
rendered class, colour, spacing, copy or layout may change. Every slot below states what already
renders and where the proof lives.

## Reference Map

| Item | Reference |
| --- | --- |
| Target component | `src/charts/components/apex/apex-chart.component.ts:72-160` (`@Dynamic()` at 72, selector `ngx-decaf-apex-chart` at 74, borrowed `templateUrl` 78 / `styleUrl` 79, `OnPush` 80, `theme` getter 113-116, `elementClass` 157-160) |
| Target template | `src/charts/components/echarts/chart.component.html:1-75` (root `[class]="elementClass"`, renderer form 7-13, canvas 14-20, status span 21-29, data table 30-63, empty state 64-70) |
| Target stylesheet | `src/charts/components/echarts/chart.component.scss:1-5` (`:host` block only) |
| Validated analog screen | the ECharts chart family rendering the same template: `src/charts/components/echarts/chart.component.ts:103` (theme getter), `:130` (`elementClass`) and its slot proof `src/charts/components/echarts/chart.component.spec.ts:970-991` |
| Theme analog | `src/charts/components/echarts/theme.ts` (`IChartTheme` and `chartTheme`, the seven slots copied byte for byte) and `src/builders/dashboard/theme.ts` (theme.ts as the folder's constant home) |
| Kit primitives used | `ngx-decaf-renderer` (`DcfRendererComponent`), `ngx-decaf-empty-state` (`DcfEmptyStateComponent`), `DcfTranslatePipe` — already composed in the template, none changed |
| Inherited tokens | `src/assets/theme/variables.scss:278` `--dcf-text-color: var(--dcf-color-gray-9)` and `:280` `--dcf-border-color: var(--dcf-color-gray-2)`; series tokens `CHART_LIGHT_SERIES_TOKENS` / `CHART_DARK_SERIES_TOKENS` in `src/charts/components/echarts/theme.ts`; Tailwind pairs `text-gray-900 dark:text-white` and `text-gray-700 dark:text-gray-300` already in the class strings |
| Existing fallback vocabulary | `src/charts/components/echarts/chart.component.ts:374-377` already falls back to `CanvasText` / `GrayText` for forced colours; the new palette constants reuse the same vocabulary |
| Repo skills applied | `decaf-angular-component` (theme.ts contract, child wrappers documented in the parent README), `decaf-angular-styling` (palette only, dark pairs), `decaf-angular-testing` (slot proof through the DOM), `decaf-angular-storybook` (story untouched, `Dark mode` entry at `src/stories/charts/apex-chart.stories.ts:159-175`) |
| ai-memory gotchas/rules | none retrieved for this area in the planning run; the repository decision table (`workdocs/ai/project/instructions.md`) supplies the theme contract and the test-economy rules |

## Build by copying the analog

- Copy `chart.component.html` and `chart.component.scss` byte for byte into
  `src/charts/components/apex/apex-chart/`; do not reformat, retranslate or "improve" anything.
- Copy the seven class strings from `chartTheme` into `apexChartTheme` byte for byte.
- Keep every binding, attribute and i18n key of the template (`component.chart.*` keys already
  exist in both catalogs; none is added or renamed).

## Visual verification

Not required and not performed: `POLICY.md` (2026-12-16) forbids screenshots and this change
renders the identical DOM with identical class strings and tokens. A narrative check in the
Storybook dev server may be noted in `REPORT.md` if the implementer opens it (reuse a running
server; never a second one). No PNG is produced, stored or indexed.

## Quality floor

| Area | State |
| --- | --- |
| Decoration | not applicable - no visual change; class strings byte-identical |
| UX states | verified by the existing specs - READ, CREATE/UPDATE (form), loading status, completed empty state, load failure (`chartError`), truncated table |
| Accessibility | untouched and proven by the existing template: `role="img"` with translated `aria-label`, `aria-details` to the data table, `role="status"` live region, `sr-only` table with caption and headers; the slot walk asserts the table, caption and empty-state classes render |
| Dark mode | the shared tokens flip under `.dcf-palette-dark`; the component toggles the palette class through `NgxMediaService` (effect in the constructor); the story carries the `Dark mode` entry |

## Gaps

None - no new visual decision is taken by this task.
