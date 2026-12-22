# REPORT: BUG-22-12-2026-09 select className paints a second box

**Base commit:** 77c9a04a86105571979fe7d82007b1f2510cf830

**Route:** bug (`workdocs/ai/artifacts/BUG-22-12-2026-09-select-classname-paints-a-second-box-aro.md`, written by the
planner). No existing spec, no migration, no public contract break; a defect in a shared component.

## Playbook: bug-fix

Reproduced 2/2 on the running app (`evidence/REPRO.md`), cause confirmed, decision P1.

Evidence, all under `evidence/`: `REPRO.md`, `repro.cjs`, `before-repro.log`, `prototype-fix.log`,
`before-playwright.log`, `prototype-playwright.log`, `before-unit.log`, `baseline-unit.log`, `baseline-static.log`,
`select-class-name.spec.ts.draft`, `select-focus.spec.ts.draft`, `playwright.reuse-8110.config.ts`.

## Hypotheses

- **H1: `className` is painted twice, on the wrapper and on the trigger. Confirmed.** `select.component.html:4` puts it
  on the wrapper; `form-field.directive.ts:110` puts it in `elementClass`, which `select.component.ts:242` puts on the
  trigger. A caller string with border, padding and background gives two boxes. The measured geometry equals the
  owner's screenshot (table in `REPRO.md`).
- **H2: the trigger's own focus classes stack two indicators. Dropped.** Without a bordered `className` the select, the
  text input and the textarea compute the same values: no outline, 1px border, 3px ring at 20%, light and dark.
- **H3: the `ion-select` branch (outline + ring + border). Dropped for this report**, but real. Its outline has a
  uniform 2px offset, so it cannot give the 9px horizontal and 1px vertical gaps. Filed as `TICKET-22-12-2026-02`.
- **H4: a raw `<select>` of the harness pages. Dropped for this report**, same reason. Same ticket.
- **H5: the consumer passes wrong classes. Dropped as root cause.** `pdm/harness` gives the same class string to
  `ngx-decaf-input` (one box) and to `ngx-decaf-select` (two boxes). Other selects there do the same.

Canonical focus of the kit, measured on `/features/form-elements`: text input, textarea and select trigger have a border
primary-500 (light) or primary-300 (dark) and a 3px ring primary/20, no outline. The multi-input paints it on its row.
Checkbox and radio keep a 2px outline at a 2px offset. The multi-select was measured only after a click that opened its
panel, where focus moves to the search box.

History: the wrapper binding already existed in `c116919a` (2026-12-10); `93734f05` only renamed `theme` to
`resolvedTheme()`. No commit records why the wrapper takes `className`; the width measurement below shows what depends
on it. Master (`_outros/for-angular`) has no such component: its crud-field renders `ion-select` directly and gives it no
`className`, so there is no master behaviour to match.

## Decision

The planner wrote the proposals itself, because it runs as a subagent.

**P1, chosen: the wrapper cannot paint a box.** In `select/theme.ts`:

```ts
combo: 'relative z-20 w-full cursor-pointer border-0! bg-transparent! p-0! shadow-none! ring-0!',
```

The wrapper keeps the caller's width, margin and responsive classes. The trailing `!` is the form the theme already uses
(`py-0!` in `trigger`). The slot is also the wrapper of the `ion-select` branch, which gets no `className`, so nothing
changes there. The rules Tailwind 4 compiles for these classes were tried on the running page and beat `border`, `px-2`,
`bg-white` and `dark:bg-gray-900` (`prototype-fix.log`).

Rejected:

- **P2, `className` on the trigger only** (like the text input and the multi-select). Regression, measured with the value
  `/features/gantt` uses (`w-full md:w-[220px]`): trigger 220px, wrapper 607px. The panel and the clear button are
  positioned against the wrapper, so the panel would open wider than the field and the clear button would leave it.
- **P3, `className` on the wrapper only.** The trigger still draws its own border inside the caller's border, so the
  double box stays, and callers lose `min-h-*` and text classes on the control.
- **P4, split `className` into layout and paint tokens in code.** A Tailwind parser inside the component; fragile.
- **P5, change the callers in `pdm/harness`.** Fixes one consumer and leaves the select different from the input.
- **P6, change `ionic.scss`, the shared focus token or `formFieldTheme`.** They are not the cause, and every other field
  would move.

Known limit: a caller that passes `focus-within:outline-*` still outlines the wrapper. No select caller in this
repository does.

## Flagged decisions

- DECISION FLAGGED FOR REVIEW: Playwright runs with `evidence/playwright.reuse-8110.config.ts` instead of the default
  configuration. The default one can start a graph backend, and only the owner's server on 8110 may be used. It still
  runs through `npm run playwright`.
- DECISION FLAGGED FOR REVIEW: the owner's page in `pdm/harness` was matched by source and pixel geometry, not opened.
- DECISION FLAGGED FOR REVIEW: `pdm/harness` consumes the built copy in `angular-lib/`. **The owner keeps seeing the
  defect there until that copy is rebuilt and synced.** That step is outside this task.
- Owner decision pending in `TICKET-22-12-2026-02`: whether the `ion-select` branch loses its outline.

## Files to change

- src/lib/components/form-elements/select/theme.ts
- src/lib/components/form-elements/select/select.component.spec.ts
- src/lib/components/form-elements/select/README.md
- tests/playwright/features/select-focus.spec.ts
- src/assets/core.css
- src/assets/tailwind.consumer.css

## Baseline gates (planner, at the base)

Other sessions had uncommitted work in the tree (`form.directive.ts`, `NgxRenderingEngine.ts`, `NgxFormService.ts`).

- `npm run test:fast -- --include='lib/components/form-elements/**/*.spec.ts' --include='lib/directives/form-field/*.spec.ts' --include='lib/components/crud-field/*.spec.ts'`:
  20 files, 559 tests passed, 42s.
- `tsc` lib and spec, `rtk proxy npm run lint`, `npm run check:lib-css`: all pass (`baseline-static.log`).
- Draft unit test: 1 failed, `border-0!: expected false to be true` (`before-unit.log`).
- Draft Playwright test: 4 failed, wrapper `border-top-width` expected `0px`, received `1px`
  (`before-playwright.log`). With the prototype classes injected: 4 passed (`prototype-playwright.log`).
- Full suite: not run.

## Complexity

- Score: 3
- Justification: 1 source line plus its docs, 2 test files and up to 2 generated stylesheets; 0 one-way doors; the select
  is shared, but the width behaviour that callers depend on stays untouched.

## Regression test

required: the select is shared code and no test guards this.
`src/lib/components/form-elements/select/select.component.spec.ts` guards where `className` lands (caller classes on the
trigger, no box on the wrapper, width kept on both). `tests/playwright/features/select-focus.spec.ts` guards the computed
result: one box at rest and focused, and the same focus style as the text input, in light and dark at 1440px and 390px.

## Out of scope, not filed

- `className` also goes to the field label in every form element, so a bordered `className` plus `label` boxes the label.
  It is the same in all siblings, and the known callers render their own label.
- Classes such as `opacity-*` or `mb-*` apply on both elements, as before.

## Tokens

- planner: not available
