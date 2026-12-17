# Report — entry component contract port, primitive text and storyboard tutorial

**Base commit:** 89c017af
(branch `newForAngularMigrations`, 2026-12-17; the shared `roadmap.md` and
`evidence/inventory.tsv` carry the sibling lanes' assignments in the planning tree)

## Playbook: refactoring

Route: **spec** via `spec-lean`. Roadmap rows 99 (`PrimitiveTextComponent`,
`ngx-decaf-primitive-text`) and 137 (`DcfStoryboardTutorialComponent`,
`ngx-decaf-storyboard-tutorial`) reach the component contract: the text primitive moves into its
folder with the six artifacts, `theme.ts` as a palette-only Tailwind class map, the signals API,
`IDecafComponent`, `@Dynamic()` and a spec that proves every theme slot through the rendered DOM;
the storyboard tutorial drops its three redundant off-palette gray fallbacks and gains the closing
`Dark mode` story. No behaviour change on either component: same selectors, same inputs and
defaults, the text consumer byte-identical apart from one import line, the primitives story
untouched, the storyboard sources and specs untouched.

The classification is the spec route by the program's own rules (series roadmap, sibling specs and
the dispatch's delivery list: plan, checks, report, prompts, frontend prompt, evidence and contract
gate); `BUG-*.md`/`TICKET-*.md` routing is excluded by the owner's directive, whose single exception
is a dependency that must become a peer dependency. The playbook is `refactoring` because the
structure changes and the behaviour does not.

## Trace

Read in full before planning: the text primitive (`src/primitives/primitive-text.component.ts`,
106 lines), the delivered sibling folders `src/primitives/primitive-badge/` (theme, spec, README)
and `src/primitives/primitive-model/` (theme, component, template, 11-test spec), the entry's shared
modules (`types.ts`, `field-projection.ts`), the entry barrel `public-api.ts` and the entry README,
the story `src/stories/primitives/primitives.stories.ts` (141 lines), the storyboard tutorial folder
(component, template, SCSS, theme, five specs, README), its story
`src/stories/storyboard/storyboard-tutorial.stories.ts` (982 lines, 18 exports), the shared dark
story helper `src/stories/utils/dark-mode.ts`, the terminal story as the newest dark-story pattern,
the parent roadmap and inventory rows 98-99 and 137-138, the program policy, and the skill set
(component, styling, storybook, testing). Importers were mapped by grep: the only external importer
of `@decaf-ts/for-angular/primitives` is the primitives story; no `src/app` file imports the entry.
The storyboard demo page (`src/app/pages/storyboard/storyboard.page.ts`) consumes the entry but
needs no change for a stylesheet fallback or a story.

## Pin

Two characterization pins, both green at the base commit (recorded in `evidence/index.md`):

- The model spec, which renders the text primitive through the model:
  `npm run test:fast -- --include='**/primitive-model.component.spec.ts'` — 11 tests, including the
  `.dcf-primitive-text__value` queries at 67 and 169.
- The storyboard tutorial component spec, which exercises the overlay, message and dark-palette
  behavior: `npm run test:fast -- --include='**/storyboard-tutorial.component.spec.ts'` — 51 tests.

Both must stay green, the model spec file must stay byte-identical, and the storyboard component
and its helper modules/specs must stay byte-identical. The text primitive has no existing pin to
keep — its new spec is the proof.

## Target shape

- `src/primitives/primitive-text/`: `primitive-text.component.ts` (signals `label?`, `value`
  `''`, `tone` `'neutral'`, `variant` `'text'`; `@Dynamic()`, `IDecafComponent`, media wiring,
  `templateUrl`/`styleUrl`), `.component.html` (root carrying `elementClass()` plus the tone class
  and `data-tone`, label gate, `code` branch, `strong` branch), `.component.scss` (`:host` only),
  `theme.ts` (`IPrimitiveTextTheme` + `primitiveTextTheme`, slots `root`, `label`, `value`,
  `strong`, `tone`; kept `dcf-primitive-text*` hooks), `.component.spec.ts`, `README.md`.
- `src/primitives/public-api.ts`: one export line repointed; same symbol.
- `src/primitives/primitive-model/primitive-model.component.ts`: only the text import line changes;
  template, members and spec stay byte-identical to `89c017af`.
- Untouched: the primitives story, `types.ts`, `field-projection.ts`, the entry README, the
  badge/stack/surface folders, `src/app/**`.
- `src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.scss`: the
  `#111827`, `#030712` and `#f3f4f6` fallbacks go; the `--color-gray-*` tokens, every rule and
  `color-mix` expression stay; `var(--dcf-color-primary, #5b2ecc)` stays as the sanctioned primary
  fallback.
- `src/stories/storyboard/storyboard-tutorial.stories.ts`: closing `DarkMode` story
  (`enterDarkMode()` + `darkModeTemplate(..., { frame: false })` around a running placement
  scenario), theme-toggle import, docs-matrix row; the 18 existing stories keep their names and
  args.
- `src/storyboard/components/storyboard-tutorial/README.md`: dark-story bullet and palette rule.

## Subtraction list

- The inline `template` and `styles` blocks of the text primitive (24-36, 38-79).
- The `@Input` decorators (87/93/99/105).
- The off-palette hex and `--dcf-tone-*`/`--dcf-primitive-*` custom-property fallbacks of the text
  primitive.
- The flat `src/primitives/primitive-text.component.ts`, after its move.
- The three redundant gray hex fallbacks of the storyboard tutorial stylesheet (223/270/274/275).

## Decision

One shape is fixed by the component skill, the delivered siblings in the same entry, the program
roadmap, the storybook skill and the dispatch; no fix proposals were needed. Four sub-calls are
flagged:

DECISION FLAGGED FOR REVIEW: keep `#5b2ecc` as the `var(--dcf-color-primary, #5b2ecc)` local fallback vs removing it — the dispatch states it is our own primary token and the component skill sanctions exactly this raw-value-with-local-fallback pattern (`decaf-angular-component/SKILL.md:99`); the three gray hexes duplicate Tailwind runtime tokens the stylesheet already reads and are removed.
DECISION FLAGGED FOR REVIEW: map the text primitive's `accent` tone to the `primary` family vs keeping the current blue `#2563eb` (`secondary`/`info`) — the delivered badge and surface themes map `accent` to `primary`, and the row flags `#2563eb` as off-palette; keeping blue would make `accent` mean two different families across the entry's primitives.
DECISION FLAGGED FOR REVIEW: use the running placement scenario for the storyboard dark story vs a spotlight/callout scenario — the placement scenario is already the most representative running tutorial, renders the overlay, bubble, hint and button rules the dark block targets, and needs no strategy wiring.
DECISION FLAGGED FOR REVIEW: keep the primitives story untouched vs adding text coverage to its dark entry — the dispatch requires the text primitive's consumers byte-identical and the row does not record a dark-story gap; the entry's `Dark mode` story already exists and the text `dark:` pairs are proven by the theme-slot assertions.

## Throughput

- Blocking first steps: S1 (text contract) lands before S2, so the model consumer's import line
  and the entry barrel compile after each slice; S2 carries the story change and the storybook
  build gate.
- Independent workstreams: none inside this lane — one implementer carries both slices in sequence;
  the text folder and the storyboard files are disjoint but the shared gate, evidence and report
  are common.
- Shared mutable state: `src/primitives/public-api.ts`, the model import line, the story folder
  `REPORT.md`/`evidence/index.md`; no split is needed for two small slices.
- Smallest safe decomposition: one implementer, two commits (S1 text, S2 storyboard + evidence);
  splitting further would cross the shared gate and evidence for no gain.

## Story list (owner check)

| Component | Story file | Story title and id to open |
| --- | --- | --- |
| `PrimitiveTextComponent` (`ngx-decaf-primitive-text`) | `src/stories/primitives/primitives.stories.ts` | `Libraries/Primitives/Model` → `Text tones` (`libraries-primitives-model--text-tones`), `Dark mode` (`libraries-primitives-model--dark-mode`) |
| `DcfStoryboardTutorialComponent` (`ngx-decaf-storyboard-tutorial`) | `src/stories/storyboard/storyboard-tutorial.stories.ts` | `Libraries/Storyboard/Storyboard Tutorial` → `Dark mode` (`libraries-storyboard-storyboard-tutorial--dark-mode`), `Placements` (`libraries-storyboard-storyboard-tutorial--placements`) |

The primitives story is expected to stay byte-identical; the text primitive is exercised under the
shared `Libraries/Primitives/Model` title. The storyboard story gains the closing dark entry; the
other 18 stories keep their names and ids.

## Baseline gates

Measured at the planning tree, one at a time; full output in `evidence/index.md`.

| Gate | Result |
| --- | --- |
| `npm run test:fast -- --include='**/primitive-model.component.spec.ts' --include='**/storyboard-tutorial.component.spec.ts'` | 2 files, 62 tests passed (model 11, tutorial 51); 2.78 s |
| `npx tsc -p tsconfig.spec.json --noEmit` | no output, exit 0 |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no output, exit 0 |
| `rtk proxy npm run lint` | `All files pass linting.` |
| `node .../check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 0 pending, 78 done, 10 in spec, 37 excluded`, exit 0 |
| `node .../check-primitive-text-storyboard-contract.mjs` | `rows 99,137 assigned to this spec`, exit 0 |
| `node .../check-primitive-text-storyboard-contract.mjs --contract` | red by design (23 errors: flat text file and missing folder, model import on the flat path, storyboard hexes and missing dark story) |
| `validate_plan.py` / `validate_checks.py` | 0 errors, 0 warnings each, exit 0 |

## Complexity

**4** — one small presentational component moved into its contract folder with a palette rebuild,
one spec, one consumer kept byte-identical apart from one import line, plus a stylesheet fallback
cleanup and one story addition on a single-component entry; no shared code, no public behaviour
change, no one-way door.

## Implementation (HEAD)

Implementer run 2026-12-17 in the worktree (branch `spec/wave7`), two slices, committed by path:
S1 `b3ed8641` (text contract) and S2 (storyboard palette, dark story, evidence). No push, no
attribution line. Every gate ran one at a time; results are recorded verbatim in
`evidence/index.md` (`## Implementation at HEAD`).

**What changed**

- `src/primitives/primitive-text/` created with the six artifacts; the flat
  `src/primitives/primitive-text.component.ts` deleted. `theme.ts` carries `IPrimitiveTextTheme`,
  `primitiveTextTheme` (`as const satisfies`) and `PrimitiveTextVariant`; slots `root`, `label`,
  `value`, `strong` and `tone` (`Readonly<Record<PrimitiveTone, string>>`, `neutral` = empty
  string, `accent` = primary family, `success`/`warning`/`danger` = success/warning/error,
  `muted` = gray). The shipped `dcf-primitive-text*` hooks stay inside the slot strings.
- The component converts to signals (`label?`, `value ''`, `tone 'neutral'`, `variant 'text'`),
  implements `IDecafComponent`, declares `@Dynamic()`, keeps `OnPush`, `templateUrl`/`styleUrl`,
  the `data-tone` attribute, the label gate, the `code` branch, the `strong` class branch and the
  `NgxMediaService` dark-palette toggle; the `.scss` carries only the `:host` display rule.
- `src/primitives/public-api.ts` repoints the export; `PrimitiveModelComponent` changes only its
  one text import line.
- Storyboard SCSS: the three gray hex fallbacks removed (`#111827` twice, `#030712`, `#f3f4f6`);
  every `--color-gray-*` token, every rule, every `color-mix` expression and the
  `var(--dcf-color-primary, #5b2ecc)` fallback kept.
- Storyboard story: closing `DarkMode` export (`Dark mode`) with `enterDarkMode()` and
  `darkModeTemplate(..., 'Storyboard tutorial', { frame: false })` around a running placement
  scenario, `DcfThemeToggleButtonComponent` imported and registered in `getStoryMeta`, docs-matrix
  row added; the 18 existing exports unchanged. Folder README names the dark entry and records the
  palette rule.

**Pins and equivalence proof** (per the POLICY override, no screenshots): the model spec (11
tests) and the storyboard tutorial component spec (51 tests) stayed green,
`storyboard-tutorial.component.spec.ts`, its six helper modules, `storyboard-tutorial.component.ts`,
the primitives story, `types.ts`, `field-projection.ts` and the entry README are byte-identical to
`89c017af` (proven by the contract gate's `git show 89c017af:` comparison), and
`PrimitiveModelComponent`'s only diff line is the text import (same gate). Scoped run: 3 files,
70 tests passed.

**Deviations from the plan:** none. The plan's four flagged calls were applied as bound: `#5b2ecc`
kept as the primary fallback, `accent` mapped to the primary family, placement scenario for the
dark story, primitives story untouched.

**Flagged decisions for review:** the four planner flags restated above, all carried as decided;
no new sub-call was needed during implementation.

**Difficulty:** none beyond ordinary work. The dark story uses the existing story host through
`render` props (plain values, scenario defined in `args`), so no host change was required.

**Story list**

| Component | Story file | Story title and id |
| --- | --- | --- |
| `PrimitiveTextComponent` (`ngx-decaf-primitive-text`) | `src/stories/primitives/primitives.stories.ts` | `Libraries/Primitives/Model` → `Text tones` (`libraries-primitives-model--text-tones`), `Dark mode` (`libraries-primitives-model--dark-mode`) |
| `DcfStoryboardTutorialComponent` (`ngx-decaf-storyboard-tutorial`) | `src/stories/storyboard/storyboard-tutorial.stories.ts` | `Libraries/Storyboard/Storyboard Tutorial` → `Dark mode` (`libraries-storyboard-storyboard-tutorial--dark-mode`), `Placements` (`libraries-storyboard-storyboard-tutorial--placements`) |

## Tokens

- planner: input 184174, output 79691, cache read 13651510, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 102049, output 23106, cache read 8686023, cache write 0, cost_usd not available (session-usage.py)
- reviewer: input 115911, output 42134, cache read 10384896, cache write 0, cost_usd not available (session-usage.py)
