# Frontend complement — apex line and pie wrapper contract slice

Filled only from code opened in the planning run (2026-12-17). This task changes no rendered
artifact: no component, template, stylesheet, token or copy changes. The deliverable is the wrapper
contract proof and two documentation lines, so the slots below record what already renders and
where the proof lives.

## Slots

- **ANALOG**: `src/charts/components/apex/bar/apex-bar-chart.component.spec.ts:1-160` — the
  owner-validated wrapper contract spec delivered for row 19 and named by the roadmap as the pattern
  for rows 20-23. Binding for the new specs' structure, harness and assertions.
- **SKILLS**: repository first, in this order —
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/spec-lean/SKILL.md`;
  then global `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md`.
- **BROWSER**: `not opened` — no rendered screen changes; the change adds specs and documentation.
  A narrative Storybook check (`npm run storybook`, reuse a running server) may be noted in
  `REPORT.md`. No screenshot is produced (`POLICY.md`, 2026-12-16).
- **GATES**: `npm run test:fast -- --include='**/charts/components/apex/**/*.spec.ts' --include='**/charts/direct-apex-wrapper-import.spec.ts'`
  (one call), `rtk proxy npm run lint`, `npx tsc -p tsconfig.spec.json --noEmit`,
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`, the spec's contract gate in both modes and the
  shared roadmap gate. Not allowed: full suite, `storybook:build`, `build:lib`, `test:app`,
  Playwright, a second dev server.

## Facts (verified in the planning run)

| Fact | Reference |
| --- | --- |
| The line wrapper selects family `line` and inherits the family template, stylesheet and base | `src/charts/components/apex/line/apex-line-chart.component.ts:11,24,28-29,35` |
| The pie wrapper selects family `pie` and inherits the family template, stylesheet and base | `src/charts/components/apex/pie/apex-pie-chart.component.ts:11,24,28-29,35` |
| The family theme owns the seven slots the specs walk (`root`, `form`, `canvas`, `tableWrapper`, `table`, `caption`, `emptyText`) | `src/charts/components/apex/apex-chart/theme.ts:59-66` |
| The base exposes writable `handlers`/`events` and `config`/`data` models | `src/charts/components/apex/apex-chart/apex-chart.component.ts:81-91` |
| The canvas carries `role="img"` and binds `aria-label` from `ariaLabel()` | `src/charts/components/apex/apex-chart/apex-chart.component.html:17-19`; `apex-chart.component.ts:169-177` |
| The line family renders `chart.type: 'line'` with `xaxis.categories` | `src/charts/components/apex/apex-options.ts:184-240` |
| The pie family renders `chart.type: 'donut'` by default with `labels` | `src/charts/components/apex/apex-options.ts:255-300` |
| The story registers both wrappers and keeps the `Dark mode` entry | `src/stories/charts/apex-chart.stories.ts:92,111-116,141,161` |
| The entry README still carries the stale bars-only sentence | `src/charts/README.md:222-223` |

## Quality floor

| Area | State |
| --- | --- |
| Decoration | not applicable — no visual change |
| UX states | proven by the existing template and the new specs' READ/UPDATE/empty-load states |
| Accessibility | untouched and proven by the existing template (`role="img"` with translated `aria-label`, `aria-details` to the data table, live region, `sr-only` table with caption); the specs assert the canvas `aria-label` and the table/caption slots |
| Dark mode | the shared tokens flip under `.dcf-palette-dark`; the story carries the `Dark mode` entry, unchanged |

## Gaps

None — no new visual decision is taken by this task.
