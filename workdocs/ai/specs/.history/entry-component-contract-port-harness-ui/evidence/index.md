# Evidence index — entry component contract port, harness-ui slice (session activities)

Planner run: 2026-12-16, branch `newForAngularMigrations`, base commit
`77b8118acaf6ce22340a949f0a91ba0490ec0b5d`.

Parent spec and series guide: `workdocs/ai/specs/features/entry-component-contract-port/`.
Owner decision (verbatim): "harness ui foi deixada de fora de proposito, mas agora ela entra e a
regra muda, ela segue os componentes com a skill determina, mas pra fazemos uma spec indidivual,
entregar essa vc manda escrever a dela".

## Chosen row

- Roadmap row 3 of 173, newest-to-oldest order: `HarnessSessionActivitiesComponent`
  (`ngx-decaf-harness-session-activities`), added 2026-12-13 in `d5696a0d`, entry `harness-ui`.
- Source: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts`
  (343 lines, inline template at line 30, inline styles at line 111), projection model
  `session-activities-model.ts` (278 lines, 29 tests), component spec (8 tests), story
  `src/stories/harness-ui/harness-session-activities.stories.ts` (7 story exports).
- Roadmap note: already in its component folder; missing `.html`, `.scss`, `theme.ts`, README,
  `@Dynamic()` and `IDecafComponent`; off-palette hex #0969da, #1a7f37, #24292f, #57606a
  (the full fallback set is #d0d7de, #57606a, #0969da, #eaeef2, #24292f, #8c959f, #bf8700,
  #1a7f37, #cf222e).
- Row 4 `HarnessProviderManagerComponent` stays `pending`: 1308-line component with 39 tests and
  12 story exports, more than double the 630-line component the roadmap already labels very large,
  so it gets its own spec by the owner rule.
- Planner assignment applied to the shared roadmap: row 3 is
  `in spec entry-component-contract-port-harness-ui` in the parent `roadmap.md` and in
  `evidence/inventory.tsv`.

## `saaskit/angular` reference check

- Repository `/home/demerson/development/saaskit/angular` (read-only), searched on 2026-12-16 for
  `HarnessSessionActivities`, `harness-session-activities`, `SessionActivitiesComponent`,
  `session-activities` across `src/` and `tests/`: no matches.
- Conclusion: no counterpart exists there, so there is no partially migrated version to compare;
  the port is contract alignment in this repository. The roadmap records `saaskit: none`.

## Gate state at planning time

| Gate | Command | Result |
| --- | --- | --- |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 125 pending`, exit 0 |
| New spec state | `node workdocs/ai/specs/features/entry-component-contract-port-harness-ui/check-harness-contract.mjs` | `check-harness-contract: row 3 assigned to this spec`, exit 0 |
| New spec contract | `node workdocs/ai/specs/features/entry-component-contract-port-harness-ui/check-harness-contract.mjs --contract` | expected RED before the implementation - 8 errors: missing `.html`, `.scss`, `theme.ts`, `README.md`; inline template/styles; no `@Dynamic()`; no `IDecafComponent`; off-palette hex `#d0d7de,#57606a,#0969da,#eaeef2,#24292f,#8c959f,#bf8700,#1a7f37,#cf222e` |

## Baseline gates at `77b8118a`

Run one at a time, at `77b8118a`, before the parent slice's implementation appeared in the shared
checkout; that slice touches disjoint files (the file-preview/rewind folders and their export
lines) and not this component.

| Gate | Command | Result |
| --- | --- | --- |
| Scoped unit | `npm run test:fast -- --include='**/harness-session-activities*.spec.ts' --include='**/session-activities-model*.spec.ts'` | 3 files, 40 tests passed; 4.77 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `No errors found`, exit 0 |

Scoped unit files: `session-activities-model.spec.ts` (29 tests),
`harness-session-activities.component.spec.ts` (8 tests),
`harness-session-activities.stories.spec.ts` (3 tests).

## Before/after shots

Saved under `workdocs/ai/reports/entry-component-contract-port-harness-ui-shots/`. PNGs under
`workdocs/ai/reports/` are git-ignored and are never committed. Each row names the file and what
it proves; the shots were taken on the Storybook dev server already running in this checkout
(port 6006, reused, never a second server), story `Components/Harness/Session Activities`.

| Shot | Component | Palette | Proves |
| --- | --- | --- | --- |
| `before-session-activities-light.png` | session activities | light | the inline-styled group before the change: same sections, items, statuses, counts and order. |
| `before-session-activities-dark.png` | session activities | dark | the before defect: the story enters dark at document level but the inline-styled card stays white because the component did not follow the media service. |
| `after-session-activities-light.png` | session activities | light | the `theme.ts` conversion keeps the rendered composition (two sections, item dots, details, literal times, trailing status labels) in light. |
| `after-session-activities-dark.png` | session activities | dark | the media-service toggle now paints `dcf-palette-dark` on the host, so the card, borders and muted text follow the dark palette. |

## Live scenario at the delivered HEAD

- Storybook `iframe.html?id=components-harness-session-activities--default`: group renders
  `Activities 4`, both sections with live counts, the seven-status story renders every dot color,
  `Uncounted`/`Empty`/`Hidden sections` render their expected variants.
- Toggle: mouse and keyboard (Enter collapses, Space expands) flip `aria-expanded` and the
  sections body; the focus ring computes to a 2px `primary` outline.
- Dark story: `document.documentElement` and the component host carry `dcf-palette-dark`, and the
  card background computes to the dark surface (`oklab(... / 0.03)` over the dark canvas).
- 390 px width: group 358 px wide inside a 390 px viewport, no horizontal overflow, the Activities
  label does not wrap; the toggle now measures 24 px high (`min-h-6`) so the control meets the
  WCAG 2.2 target-size minimum.

## Implementation evidence (filled by the implementer at delivery)

- Scoped unit at the delivered HEAD: `npm run test:fast -- --include='**/harness-session-activities*.spec.ts' --include='**/session-activities-model*.spec.ts'` → `Test Files 3 passed (3)`, `Tests 48 passed (48)`, 3.91 s; the model spec keeps its 29 tests.
- Lint: `rtk proxy npm run lint` → `All files pass linting.`
- Spec typecheck: `npx tsc -p tsconfig.spec.json --noEmit` → exit 0, no output.
- Lib typecheck: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0, no output.
- Contract gate: `node workdocs/ai/specs/features/entry-component-contract-port-harness-ui/check-harness-contract.mjs` → `check-harness-contract: row 3 assigned to this spec`, exit 0; with `--contract` → `check-harness-contract: row 3 assigned to this spec, contract green`, exit 0 (the 8 expected planning-time gaps are closed).
- Parent roadmap gate: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` → `check-roadmap: 173 rows, 48 ported, 125 pending`, exit 0.
