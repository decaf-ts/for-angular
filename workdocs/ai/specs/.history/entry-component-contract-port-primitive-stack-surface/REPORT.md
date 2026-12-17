# Report — entry component contract port, primitives slice: stack and surface

**Base commit:** abba34bc
(branch `newForAngularMigrations`, 2026-12-17; the shared `roadmap.md` and
`evidence/inventory.tsv` carry the sibling lanes' assignments in the planning tree)

## Playbook: refactoring

Route: **spec** via `spec-lean`. Roadmap rows 97 (`PrimitiveStackComponent`,
`ngx-decaf-primitive-stack`) and 98 (`PrimitiveSurfaceComponent`, `ngx-decaf-primitive-surface`)
reach the component contract folder with the six artifacts, `theme.ts` as palette-only Tailwind
class maps, the signals API, `IDecafComponent`, `@Dynamic()` and a spec that proves every theme slot
through the rendered DOM. No behaviour change: same selectors, same input names and defaults, the
model consumer byte-identical apart from its two import lines, the story untouched.

The classification is the spec route by the program's own rules (series roadmap, sibling specs and
the dispatch's delivery list: plan, checks, report, prompts, frontend prompt, evidence and contract
gate); `BUG-*.md`/`TICKET-*.md` routing is excluded by the owner's directive, whose single exception
is a dependency that must become a peer dependency. The playbook is `refactoring` because the
structure changes and the behaviour does not.

## Trace

Read in full before planning: both components (`src/primitives/primitive-stack.component.ts`, 81
lines; `src/primitives/primitive-surface.component.ts`, 102 lines), the delivered sibling folders
`src/primitives/primitive-badge/` and `src/primitives/primitive-model/` (theme, spec, README), the
model consumer (`primitive-model.component.ts` and its template), the model spec (11 tests), the
entry's shared modules (`types.ts`, `field-projection.ts`), the entry barrel `public-api.ts` and the
entry README, the story `src/stories/primitives/primitives.stories.ts` (141 lines), the parent
roadmap and inventory rows 95-100, the program policy, and the skill set (component, styling,
testing, storybook). Importers were mapped by grep: the only importer of
`@decaf-ts/for-angular/primitives` outside the entry is the story; no `src/app` file imports the
entry.

## Pin

The characterization test is the model's spec, which renders both components through the model:

`npm run test:fast -- --include='**/primitive-model.component.spec.ts'`

11 tests, green at the base commit (recorded in `evidence/index.md`): the two empty-state tests,
projection order and `order` refinement, humanized label, badge/divider/text kinds, hidden-property
drop, heading precedence, surface passthrough (`.dcf-primitive-surface__title`/`__subtitle`,
`data-tone`), both model theme slots, the `IDecafComponent` members and the dark toggle; it also
queries `.dcf-primitive-stack` (165). All must stay green and the spec file must stay byte-identical
after the move; the stack and the surface have no pin to keep - their new specs are the proof.

## Target shape

- `src/primitives/primitive-stack/`: `primitive-stack.component.ts` (signals `direction`, `gap`,
  `align`, `justify`, `wrap`; `@Dynamic()`, `IDecafComponent`, media wiring,
  `templateUrl`/`styleUrl`), `.component.html` (flex element carrying `elementClass` plus the five
  existing style bindings), `.component.scss` (`:host` only), `theme.ts` (`IPrimitiveStackTheme` +
  `primitiveStackTheme`, slot `root` with the kept `dcf-primitive-stack` hook),
  `.component.spec.ts`, `README.md`.
- `src/primitives/primitive-surface/`: the same six artifacts; `theme.ts` slots `root`, `tone`
  (`Readonly<Record<PrimitiveTone, string>>`, six tones), `header`, `title`, `subtitle`; `title`
  and `subtitle` optional signals, `tone` default `'neutral'`; the `data-tone` attribute, the header
  gate and both text gates preserved; the shipped `dcf-primitive-surface*` hooks kept.
- `src/primitives/primitive-model/primitive-model.component.ts`: only the two import lines of the
  moved modules change; the template and the spec stay byte-identical to `abba34bc`.
- `src/primitives/public-api.ts`: two export lines repointed; same exported symbols.
- Untouched: `types.ts`, `field-projection.ts`, `primitive-text.component.ts`, the entry README,
  the story, the badge/model folders, the shared roadmap files.

## Subtraction list

- The two inline `template` and `styles` blocks (stack 26-48; surface 27-81).
- The `@Input` decorators (stack 55/61/67/73/79; surface 88/94/100).
- The off-palette hex and the `--dcf-surface-*`/`--dcf-tone-*` custom-property fallbacks in the
  surface's inline styles.
- The two flat component files, after their move.

## Decision

One shape is fixed by the component skill, the styling decision of 2026-12-16, the delivered
siblings in the same entry and the program roadmap; no fix proposals were needed. Four sub-calls are
flagged:

DECISION FLAGGED FOR REVIEW: convert both components from `@Input` to `input()` vs keep the decorators — the component skill bans `@Input`, the port rewrites both files anyway, and the delivered port shape (`primitive-badge`, `primitive-model`) uses signals with the same input names and defaults.
DECISION FLAGGED FOR REVIEW: keep the stack's `direction`/`gap`/`align`/`justify`/`wrap` as dynamic style bindings on the flex element vs converting them to a Tailwind class map — `gap`, `align` and `justify` accept free caller CSS values, so a class map would change the public API; the repository binds caller-sized geometry the same way (`icon`, `progress`, `offcanvas`), and the spec can only prove the rendered values if they stay bindings.
DECISION FLAGGED FOR REVIEW: give every surface tone a palette fill (accent mapped to the `primary` family; `success`/`warning`/`danger` gain fills; `neutral` equals today's base look) vs styling only `accent` and `muted` as today — the theme contract forces every `PrimitiveTone` member to be covered with an inspectable class string, so the remaining tones gain a visual fill, a superset of the shipped behavior with no API change.
DECISION FLAGGED FOR REVIEW: keep the story untouched vs adding controls/galleries for the new `IDecafComponent` and layout inputs — the story already renders both components through `Surface and stack` and `Dark mode` and imports the entry barrel, rows 95/96 set the same precedent, and the dispatch asks only for the story links.

## Throughput

- Blocking first steps: S1 (stack) lands before S2 (surface), because the model's import of the
  stack would otherwise dangle while the model's import of the surface is updated; the model must
  compile after each slice.
- Independent workstreams: none inside this lane - one implementer carries both slices in sequence;
  the stack and the surface folders are disjoint but the barrel, the model imports and the story
  gate are shared.
- Shared mutable state: `src/primitives/public-api.ts`, the two model import lines and the flow
  folder's evidence/report; no split is needed for two small slices.
- Smallest safe decomposition: one implementer, two commits (S1 stack, S2 surface + evidence);
  splitting further would cross the shared barrel and model imports for no gain.

## Story list (owner check)

| Component | Story file | Story title and id to open |
| --- | --- | --- |
| `PrimitiveStackComponent` (`ngx-decaf-primitive-stack`) | `src/stories/primitives/primitives.stories.ts` | `Libraries/Primitives/Model` → `Surface and stack` (`libraries-primitives-model--surface-and-stack`), `Badge tones` (`libraries-primitives-model--badge-tones`), `Dark mode` (`libraries-primitives-model--dark-mode`) |
| `PrimitiveSurfaceComponent` (`ngx-decaf-primitive-surface`) | `src/stories/primitives/primitives.stories.ts` | `Libraries/Primitives/Model` → `Surface and stack` (`libraries-primitives-model--surface-and-stack`), `Dark mode` (`libraries-primitives-model--dark-mode`) |

The story file is expected to stay untouched; both components are exercised under the shared
`Libraries/Primitives/Model` title, and neither has a separate meta title of its own.

## Baseline gates

Measured at the planning tree, one at a time; full output in `evidence/index.md`.

| Gate | Result |
| --- | --- |
| `npm run test:fast -- --include='**/primitive-model.component.spec.ts'` | 1 file, 11 tests passed; 2.71 s |
| `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| `rtk proxy npm run lint` | `All files pass linting.` |
| `node .../check-roadmap.mjs` | `173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded`, exit 0 |
| `node .../check-primitive-stack-surface-contract.mjs` | `rows 97-98 assigned to this spec`, exit 0 |
| `node .../check-primitive-stack-surface-contract.mjs --contract` | red by design (22 errors: flat files present, folders missing, barrel and model imports on flat paths) |
| `validate_plan.py` / `validate_checks.py` | 0 errors, 0 warnings each, exit 0 |

## Complexity

**4** — two small presentational components, two folders, a behaviour-preserving move plus a
palette rebuild on one of them, two new specs, one consumer kept byte-identical apart from two
import lines, no shared code, no public behaviour change, no one-way door.

## Implementation (2026-12-17, S1 `83f999dd`, S2 see HEAD)

### Structure that changed

- `src/primitives/primitive-stack/` (new): `primitive-stack.component.ts` (signals `direction`,
  `gap`, `align`, `justify`, `wrap`; `IDecafComponent`; `@Dynamic()`; `templateUrl`/`styleUrl`;
  OnPush; `NgxMediaService` dark toggle), `.component.html` (flex element with `elementClass()` and
  the five kept style bindings), `.component.scss` (`:host` only), `theme.ts`
  (`IPrimitiveStackTheme` + `primitiveStackTheme`, slot `root` = `dcf-primitive-stack flex min-w-0`),
  `.component.spec.ts` (7 tests), `README.md`.
- `src/primitives/primitive-surface/` (new): the six artifacts; `theme.ts` slots `root`, `tone`
  (`Readonly<Record<PrimitiveTone, string>>`, six tones), `header`, `title`, `subtitle`; the shipped
  `dcf-primitive-surface*` hooks kept; `title`/`subtitle` optional signal inputs, `tone` default
  `'neutral'`; `data-tone` and the header/text gates preserved; spec 6 tests; README.
- `src/primitives/primitive-stack.component.ts` and `src/primitives/primitive-surface.component.ts`
  deleted.
- `src/primitives/public-api.ts`: both export lines repointed to the folder paths; same symbols.
- `src/primitives/primitive-model/primitive-model.component.ts`: only the two import lines changed
  (stack import in S1, surface import in S2); template, members and spec byte-identical.

### Pin

`npm run test:fast -- --include='**/primitive-model.component.spec.ts'` green before (planner
baseline) and after the move, inside the single scoped run: 3 files, 24 tests passed (stack 7,
surface 6, model 11).

### Equivalence proof

- The model component diff against `abba34bc` is the two import lines only, and its template and
  spec are byte-identical; `check-primitive-stack-surface-contract.mjs --contract` proves both and
  exited 0 at HEAD.
- The story, `types.ts`, `field-projection.ts`, `primitive-text.component.ts` and the entry README
  are byte-identical to `abba34bc` (same gate).
- The model spec's live selectors (`.dcf-primitive-stack`, `.dcf-primitive-surface`,
  `.dcf-primitive-surface__title`, `__subtitle`, `data-tone`) keep matching: those hooks stay
  inside the theme slot strings; the 11 model tests passed unchanged.
- No screenshots (POLICY 2026-12-16); no PNG produced, stored or indexed.

### Deviations from the plan

- None structural. The `neutral` tone entry is the empty string (the base look lives in `root`),
  so "every tone covered" is expressed without duplicating the base classes; the tone sweep still
  asserts `data-tone` for every tone and the class walk for the five filled tones.

### Flagged decisions (carried; planner's four accepted as binding)

DECISION FLAGGED FOR REVIEW: signals conversion — implemented as planned; `@Input` removed,
same names and defaults.
DECISION FLAGGED FOR REVIEW: the stack keeps its five dynamic style bindings (not a class map) —
implemented; the spec proves each binding.
DECISION FLAGGED FOR REVIEW: every surface tone gained a palette fill (accent = `primary`,
`success`/`warning`/`danger` = semantic families with `error-*` for danger, `muted` = gray,
`neutral` = base look) — a visual superset of the shipped two-tone styling, no API change.
DECISION FLAGGED FOR REVIEW: the story stays untouched — verified byte-identical by the gate.

### Frontend checklist (verification status, no screenshots)

- Anti-slop / direction: verified by class review — stack is a pure layout wrapper, surface a calm
  bordered card; no gradient, glow, icon or decorative element.
- States: verified in specs — stack direction row/column, wrap on/off, caller gap/align/justify;
  surface header absent, title-only, subtitle-only, title+subtitle, six tones, dark toggle.
- Accessibility: verified — presentational only, no interactive element added, title remains `h3`,
  subtitle a `p`, muted pairing `text-gray-500 dark:text-gray-400`.
- Visual check in a browser: not checked (POLICY forbids screenshots; story is untouched and the
  dev-server check was not required).

### Story list

| Component | Story file | Story title and id |
| --- | --- | --- |
| `PrimitiveStackComponent` | `src/stories/primitives/primitives.stories.ts` | `Libraries/Primitives/Model` → `Surface and stack` (`libraries-primitives-model--surface-and-stack`), `Dark mode` (`libraries-primitives-model--dark-mode`), `Badge tones` (`libraries-primitives-model--badge-tones`) |
| `PrimitiveSurfaceComponent` | `src/stories/primitives/primitives.stories.ts` | `Libraries/Primitives/Model` → `Surface and stack` (`libraries-primitives-model--surface-and-stack`), `Dark mode` (`libraries-primitives-model--dark-mode`) |

## Fix round 1 (F1, reviewer)

Reviewer finding, quoted: "B1: `npm run check:lib-css` exits 1 at your head: `FAIL
src/assets/core.css (committed 221761 bytes, fresh 225254 bytes)`. Your
`src/primitives/primitive-surface/theme.ts` adds 11 utilities absent from the committed sheet
(`border-success-200`, `border-warning-200`, `dark:border-primary-500/30`,
`dark:bg-primary-500/[0.08]`, `dark:border-success-500/30`, `dark:bg-success-500/[0.08]`,
`dark:border-warning-500/30`, `dark:bg-warning-500/[0.08]`, `dark:border-error-500/30`,
`dark:bg-error-500/[0.08]`, `dark:bg-white/[0.05]`); the fresh build carries them plus a few from
another lane."

Fix: regenerated the committed sheet with the package script `npm run build:lib-css` and committed
only `src/assets/core.css` (`6944c07e`). No source file changed.

Gate output, verbatim:

```
ok   src/assets/core.css
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css
All committed generated CSS matches its sources.
```

`check:lib-css` exit 0.

Control runs at the fix head:

- `npm run test:fast -- --include='**/primitive-stack.component.spec.ts' --include='**/primitive-surface.component.spec.ts' --include='**/primitive-model.component.spec.ts'` — `Test Files 3 passed (3)` · `Tests 24 passed (24)` · `Duration 2.92s`
- `rtk proxy npm run lint` — `All files pass linting.`

## Tokens

- planner: input 166936, output 70475, cache read 8458568, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 97694, output 24730, cache read 7800624, cache write 0, cost_usd not available (session-usage.py)
- reviewer: input 99319, output 40613, cache read 6893881, cache write 0, cost_usd not available (session-usage.py)
