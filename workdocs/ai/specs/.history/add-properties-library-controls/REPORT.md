# Add-properties rebuilt on library controls — flow report

**Base commit:** `4733d7b094e52067ce15ac41f0ef6dbbc92ee4ea` (HEAD when the planner's dispatch prompts
were written; the checkout advanced from `e9181c3f` by a concurrent skills-only commit `4733d7b0`
during planning). Branch `DECAF-26_control-size-tokens`, work in place, no worktree, never push.

Flow folder: `workdocs/ai/specs/features/add-properties-library-controls/`. Spec: `plan.md`
(team mode: plan review waived; verification is the team reviewer's) — proof set: `checks.md` —
evidence: `evidence/trace.md` (verified facts and open forks), `evidence/PROPOSALS.md` (the three
shapes judged below).

## Playbook

`feature` (skt-teams `references/playbooks/feature.md`): changed behaviour — the component is
rebuilt on the library controls (`ngx-decaf-input`, `ngx-decaf-button`), gains repeated-row
accessibility behaviour (row-identifying names, focus management, polite live region) and loses
control-owned theme slots. Classified spec route by rule 2 ("breaking a public contract"): the
`IAddPropertiesTheme` slot removal is a public contract change of the component's `theme` input,
recorded in `plan.md` `## Landing` and in `## Decision` below.

## Trace (what the planner verified; no repro step — not a bug task)

Details and `file:line` references are in `evidence/trace.md`. Summary:

- The component template renders raw `<input>` (4 places) and raw icon `<button>` (4 places) with
  their own classes in `theme.ts` (`field`, `label`, `input`, `saveButton`, `removeButton`); it
  imports only `CommonModule`, `TranslatePipe`, `DcfIconComponent`. The library rule
  `workdocs/ai/skills/decaf-angular-component/SKILL.md:45` ("Library controls, never raw
  controls") requires composing `ngx-decaf-input` and `ngx-decaf-button`.
- Row edit reads the value through the `#propValue` template ref; the name input is never
  persisted into the object; readonly keys render a raw readonly input plus disabled raw buttons.
- Icon buttons repeat the same bare accessible names (`Save property`, `Delete property`,
  `Add property`, `Discard new property`) on every row; there is no `aria-live` region and no
  focus management after add/delete; repeated-row rules at
  `decaf-angular-component/SKILL.md:140-141` and the axe gate at
  `decaf-angular-testing/SKILL.md:70` apply.
- `ngx-decaf-input` standalone takes `[value]`/`(valueChange)`, `[label]`, `[placeholder]`,
  `[disabled]`, `[readonly]` (readonly renders the library read-only text view, not an input),
  and renders `<ngx-decaf-label [for]="inputId()">` with `id = inputId()` on the inner input;
  `ngx-decaf-button` takes `shape="round"`, `fill="clear"`, `[ariaLabel]` (translated) and
  projects content (`ngx-decaf-icon` with `aria-hidden`). Round shape is a
  `--dcf-control-height` square (36px desktop / 44px coarse-narrow).
- Caller `DcfModelBuilderComponent` (`src/lib/components/builders/model/model-builder.component.html:462-468`
  and `:602-608`) binds only `inputObject`, `className`, `readonlyProperties` and
  `objectBuildEvent`; no caller change expected.
- i18n keys live in `src/lib/i18n/data/en.json` and `pt.json` under `component.add_properties`
  (lines 208-219); named interpolation uses single braces (`{name}`, analog `remove_option` at
  `en.json:1135`).

## Decision

- **Route:** spec (`spec-fast`), playbook `feature`, flow folder
  `workdocs/ai/specs/features/add-properties-library-controls/`. One-way door recorded in
  `plan.md` `## Landing`: `IAddPropertiesTheme` loses the control-owned slots.
- **Proposals judged** (`evidence/PROPOSALS.md`, right boundary / blast radius / testability /
  smallest diff): **P2 (at the boundary) chosen, with P1's `field` slot kept.** A computed row
  view model normalizes `inputObject`, `builtObject`, `deletedKeys`, `readonlyProperties` and the
  draft map once at the component boundary; the template binds the row draft and emits keyed
  change/commit/delete calls instead of reading predicates or template refs; existing public
  inputs, outputs, signals and the README-listed methods (`constructObject`, `modifyProperty`,
  `deleteProperty`, `buildObject`, `objectKeys`, `builtObjectValue`, `newKey`, `newValue`,
  `builtObject`) stay as facades over the boundary. **Rejected P1 overall:** it leaves the
  readonly/draft predicates in the template and keeps the add/discard names bare, which fails the
  acceptance line that every icon button identifies the property it acts on. **Rejected P3
  structural:** a new shared repeated-row primitive plus a repo-wide raw-control guard is beyond
  this single-consumer scope and carries high design/maintenance risk.
- **Theme shape:** `IAddPropertiesTheme` keeps `root`, `row`, `field`, `actions`, `addRow`;
  `label`, `input`, `saveButton`, `removeButton` leave the interface, the const and the template
  (Landing door 1). Template composes four `ngx-decaf-input` and four `ngx-decaf-button`
  `shape="round"` `fill="clear"` with projected `ngx-decaf-icon aria-hidden="true"`; zero raw
  `<input>`/`<button>` tags remain in `add-properties.component.html`.
- **Readonly:** `readonlyProperties` is normalized to a Set at the boundary; the existing row's
  name field is always `ngx-decaf-input [readonly]="true"` (library read-only text view) and its
  value field is read-only when the key is in the set; save/delete stay rendered but disabled
  and the method guards stay. Editable fields pass `[label]` (the label `for` resolves to the
  inner input id). Read-only fields render a visible `ngx-decaf-label` caption without `for`,
  because `ngx-decaf-input`'s readonly branch emits a `for` with no matching id in its own
  template — avoided at the component boundary without editing the out-of-scope library control.
- **Drafts and state:** `rowDrafts` signal map `Record<string, string>` keyed by property key;
  displayed value = draft entry else `builtObjectValue(key)`; input changes write the map; save
  commits `modifyProperty(key, draft)` and removes the entry; delete removes the entry with the
  key; stale entries for externally removed keys are pruned. `@for` tracks by key so typing does
  not rebuild row controls or lose focus.
- **Accessible names and announcements:** existing `component.add_properties.save`, `delete`,
  `add`, `cancel` values take `{name}` in both `en.json` and `pt.json` (row key for save/delete,
  draft name for add/discard); new `property_added` ("Property {name} added") and
  `property_removed` ("Property {name} removed") keys with pt equivalents feed the single
  `aria-live="polite"` `sr-only` region; the region is cleared then set so repeating the same
  action re-announces. Buttons receive the translated string through `[ariaLabel]` (the button
  pipe keeps raw text).
- **Focus:** after add, the new row's value `ngx-decaf-input` inner input (the read-only name
  view is not focusable); after delete, the next row's delete button, else the previous row's
  delete button, else the add-row name input; resolved after change detection through keyed row
  markers (analog `fieldset.component.ts:1016-1024`). The add/discard reveal stays gated by a
  non-empty `newKey` draft (existing contract).
- **Story and docs:** keep the seven stories in the `getStoryMeta` pattern, switch `Dark mode`
  to `enterDarkMode()` with the in-canvas toggle, query by component tag/role/name/data attribute
  instead of removed BEM hooks; update the component README, class JSDoc and `theme.ts` JSDoc;
  `DcfModelBuilderComponent` stays unchanged.
- `DECISION FLAGGED FOR REVIEW: keep the field layout slot in IAddPropertiesTheme (root, row,
  field, actions, addRow) vs P2 removing field so only root, row, actions, addRow remain —
  field is layout positioning for the column wrapper, not a control-owned class, and the task
  names input/button classes leaving theme.ts; keeping it avoids an extra unrequested public
  contract break.`
- `DECISION FLAGGED FOR REVIEW: after deleting the last row, focus falls back to the add-row
  name ngx-decaf-input vs always rendering the add button disabled until the draft name is
  non-empty (P3) — keeps the existing reveal-on-typing add/discard contract and its tests; the
  add-row name input is the always-present add entry.`

## Throughput

- **Blocking first steps:** the `IAddPropertiesTheme` landing shape and the control/a11y shape
  below (`## Decision`) are settled before any edit; then the component TS/template/theme and
  i18n catalogs land together before the spec/story/README can assert the new DOM.
- **Independent workstreams:** none in parallel — every touched file belongs to one component
  folder plus its story, catalogs and README, and they share the same public API/aria keys;
  one implementer, sequential slices.
- **Shared mutable state:** the component's signals (`builtObject`, `deletedKeys`, per-row
  drafts, `newKey`/`newValue`, announcement text) are owned by one instance; serialize on one
  implementer, no parallel edits.
- **Smallest safe decomposition:** one implementer runs the three slices of `checks.md` in order
  (S1 controls + theme, S2 accessibility + spec, S3 story/README/live evidence/gates). No
  parallel dispatch is safe or useful here.

## Baseline gates (measured by the planner)

- Scoped unit:
  `npm run test:fast -- --include='lib/components/add-properties/add-properties.component.spec.ts' --include='lib/components/builders/model/model-builder.component.spec.ts'`
  → `Test Files 2 passed (2)`, `Tests 47 passed (47)` (add-properties 14, model-builder 33),
  vitest 5.34 s, wall 30 s.
- Typecheck: `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` and
  `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0, 17.3 s. (The
  local bin is TypeScript 6.0.3; `npx tsc` resolves 5.8.3 — use the local bin.)
- Lint: `rtk proxy npm run lint` → `All files pass linting.`, exit 0, 12.5 s.
- Generated CSS freshness: `npm run check:lib-css` → `All committed generated CSS matches its
  sources.`, exit 0, 4.2 s.
- Full suite: not run in baseline (testing skill: ~6 min, ~440 spec files). The change touches
  shared library code (published component with the model-builder consumer), so per flow "Gates"
  it runs once at the final head, detached, after affected gates pass.
- `npm run storybook:build` not measured in baseline; it is the story gate at the end (implementer
  and reviewer).

## Complexity

**Score: 6/10.** A single library component rebuild (ts/html/theme, spec, README, story, en/pt
catalogs) with a public `theme` contract change (one-way door), changed accessibility behaviour
no test guards today (row-specific names, focus after add/delete, live region, axe), and one
library consumer (`model-builder`) that must stay green; no engine/shared-primitive change.
Above 5 → the implementer and reviewer dispatch on the team's primary entries.

## Regression test

**required:** extend `src/lib/components/add-properties/add-properties.component.spec.ts` (written
with the slices before the code they guard) to prove the rebuilt contracts: 4x `ngx-decaf-input`
standalone / 4x `ngx-decaf-button` round clear composition with no raw inputs/buttons in the
component template, the surviving theme slots rendered and overridable through `theme`, the
removed slots absent, row-specific translated accessible names in both catalogs, programmatically
associated labels and no dangling ids, readonly rendering and guards, per-row draft save without
the name field, delete tombstone and add/discard flow, focus target after add and after delete,
the polite live-region announcement text, and zero serious/critical axe violations in light and
dark. `src/lib/components/builders/model/model-builder.component.spec.ts` stays green as the
consumer guard.

## Tokens

- planner: not available

## Implementer report

### Reference Map (opened this run)

- **Target:** `src/lib/components/add-properties/add-properties.component.html:1-89` (old raw
  `<input>`/`<button>` rows and `#propValue`), `add-properties.component.ts:49-324` (selector,
  inputs, theme input, signals, methods), `theme.ts:25-59` (nine slots, four control-owned).
- **Analog (binding):**
  - `src/lib/components/builders/model/model-builder.component.html:52-63` — standalone
    `ngx-decaf-input [label] [placeholder] [value] (valueChange)`.
  - `src/lib/components/builders/model/model-builder.component.html:288-323` — `ngx-decaf-button`
    `[fill]="'clear'"` with projected `ngx-decaf-icon aria-hidden="true"`.
  - `src/lib/components/modal/modal-confirm.component.html:46-54` — translated `[label]` and
    `[ariaDescribedBy]` on `ngx-decaf-input`.
  - `src/lib/components/form-elements/multi-input/multi-input.component.html:121-134` —
    repeated-row `ngx-decaf-button` action with translated `[aria-label]`.
  - `src/lib/components/fieldset/fieldset.component.ts:1016-1024` — focus resolved after change
    detection.
  - `src/lib/components/toast/toast.component.html:15-19` — `role="status" aria-live="polite"`.
  - `src/harness-ui/testing/harness-ui-testing.ts:256-276` — axe-core tag set
    (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`).
- **Kit primitives composed:** `ngx-decaf-input` (`input-field.component.html:1-73`,
  `input-field.component.ts:183-209` value model emit), `ngx-decaf-button`
  (`button.component.html:46-84`, `button.component.ts:261-272` elementClass),
  `ngx-decaf-label` (`label.component.html:1-12`), `ngx-decaf-icon` (projected, `aria-hidden`).
- **Styles/tokens inherited:** `inputFieldTheme.size.default` =
  `h-(--dcf-control-height) text-sm leading-5` (`input-field/theme.ts:60`);
  `buttonTheme.shape.round` = `rounded-full w-(--dcf-control-height) h-(--dcf-control-height) p-0 text-sm`
  (`button/theme.ts:120`); `buttonTheme.base` focus ring (`button/theme.ts:113`); clear fills
  `color.success.clear` / `color.error.clear` (`button/theme.ts:178-181`, `:96-101`); surviving
  layout slots in `add-properties/theme.ts`.
- **Rules applied:** `workdocs/ai/skills/decaf-angular-component/SKILL.md:45` (library controls),
  `:69-90` (theme contract, OOCSS), `:128-145` (accessibility contract, repeated rows, focus,
  live region, unique ids), `decaf-angular-styling/SKILL.md:105-111` (round icon action, no
  touch-target), `decaf-angular-testing/SKILL.md:62-72` (theme sweep, axe, no dangling ids),
  `decaf-angular-storybook/SKILL.md:176-182` (`enterDarkMode()`, responsive gate).
- **Gaps / deviations from the analog:** `ngx-decaf-input`'s read-only branch renders
  `ngx-decaf-label [for]="inputId()"` with no matching id, so the component renders a visible
  `ngx-decaf-label` caption without `for` for read-only fields and never passes `[label]` to a
  `readonly` `ngx-decaf-input` (no library edit). The focus move uses `afterNextRender` (see
  flagged decisions).

### What was built

- **S1 — Library controls and theme contract (C1-C6):**
  - `add-properties.component.html`: four field positions via `ngx-decaf-input` (row name always
    `[readonly]="true"`, row value editable or readonly, add-row name/value) and four actions via
    `ngx-decaf-button` `shape="round"` `fill="clear"` (`success` for save/add, `error` for
    delete/discard) projecting `<ngx-decaf-icon aria-hidden="true" />`; zero raw `<input>` or
    `<button>` tags in the template; `#propValue` gone.
  - `theme.ts`: `IAddPropertiesTheme` and `addPropertiesTheme` reduced to the five layout slots
    `root`, `row`, `field`, `actions`, `addRow`; `label`, `input`, `saveButton`, `removeButton`
    removed; JSDoc updated and the new `IAddPropertiesRow` and `AddPropertiesFocusTarget` types
    documented.
  - `add-properties.component.ts`: `rows` computed row view model normalizes `inputObject`,
    `builtObject`, `deletedKeys`, `readonlyProperties` (as a `ReadonlySet`) and `rowDrafts`
    into `{ key, value, readonly }`; `@for` tracks `row.key`; `rowDrafts` signal map keyed by
    property key with stale-entry pruning effect; displayed value = draft entry else committed
    value; save commits `modifyProperty(key, row.value)` (clears the draft entry); delete clears
    the draft entry with the key; public signals/methods kept as facades (`newKey`, `newValue`,
    `builtObject`, `constructObject`, `modifyProperty`, `deleteProperty`, `buildObject`,
    `objectKeys`, `builtObjectValue`, `handleNewKeyInput`, `handleNewValueInput`) plus
    `handleNewKeyChange`, `handleNewValueChange`, `handleRowValueChange`.
  - `src/lib/i18n/data/en.json` + `pt.json`: `save`/`delete`/`add`/`cancel` parameterized with
    `{name}`; new `property_added` ("Property {name} added") and `property_removed`
    ("Property {name} removed") with pt equivalents ("Propriedade {name} adicionada/removida").
- **S2 — Accessibility (C7-C12):**
  - Labels: editable fields pass `[label]` (translated key) to `ngx-decaf-input`; read-only
    fields render a visible translated `ngx-decaf-label` caption without `for`.
  - Names: save/delete named after the row key, add/discard after the draft name, resolved
    through `[ariaLabel]="'component.add_properties.<action>' | translate: { name: ... }"`;
    every button icon `aria-hidden="true"`.
  - Focus/live region: one `sr-only` `role="status" aria-live="polite"` region; add announces
    `property_added` and focuses the new row's value input; delete announces `property_removed`
    and focuses the next row's delete action, else the previous row's delete action, else the
    add-row name input; the region is cleared synchronously and re-set in a macrotask so a
    repeated action re-announces; focus resolves via `afterNextRender` against the
    `data-add-properties-*` row markers; pending announcement timer cleared on destroy.
  - Added data attributes on the template hosts: `data-add-properties-key`,
    `data-add-properties-value`, `data-add-properties-action`, `data-add-properties-add-row`,
    `data-add-properties-new-key`, `data-add-properties-new-value`.
  - Spec (`add-properties.component.spec.ts`): 21 tests — library composition and zero raw tags,
    five-slot theme sweep + override/restore + compile-time removal proof, rows/drafts/save,
    delete tombstone and re-add, readonly library view + disabled actions + guards, add/discard,
    cascade prune, labels/ids/no dangling references, unique row-specific names in en and pt,
    native button DOM order and focus indicators, focus-after-add/delete and live region
    (clear-then-set, repeated action), control-height token classes and no `.dcf-touch-target`,
    axe light and dark, catalog key coverage (template + script keys), dark palette, signals/
    barrels.
- **S3 — Story, docs and live proof (C13-C15):**
  - `src/stories/add-properties.stories.ts`: seven stories kept; `Dark mode` uses
    `enterDarkMode()`; play functions query `ngx-decaf-input`/`ngx-decaf-button` by data
    attribute; module JSDoc updated.
  - Component README, component class/member JSDoc and `theme.ts` JSDoc updated (composition,
    surviving vs removed slots, draft/readonly contract, names, focus targets, live region,
    updated spec command).
  - Live proof: `evidence/measurements-after.json`, `evidence/before-after.md`,
    shots in `workdocs/ai/reports/add-properties-shots/` (git-ignored, not committed).
  - `checks.md` `## Handoff` updated with the `**Walked:**` line.

### Data shape

None stored. Component reads `inputObject` (`Record<string, unknown>`) and `readonlyProperties`
(`readonly string[]`), keeps local signals `builtObject`, `deletedKeys`, `rowDrafts`
(`Record<string, string>`), `newKey`/`newValue`, and emits the merged `Record<string, unknown>`
through `objectBuildEvent`. `rows` exposes `IAddPropertiesRow { key: string; value: string;
readonly: boolean }`.

### Deviations from the plan / difficulties

- **Focus timing:** the first live run showed focus landing on `document.body` after add. Root
  cause: the preview/app uses `provideZoneChangeDetection({ eventCoalescing: true })`, so the
  `setTimeout(0)` announcement timer ran before Angular's coalesced change detection rendered
  the new row (the same timer masked it in the synchronous fixture spec). Focus now runs through
  `afterNextRender` (registered in the injector) after the announcement macrotask, which works
  under event coalescing and in the spec (`TestBed.tick()` in the wait helper).
  `DECISION FLAGGED FOR REVIEW: focus scheduled via afterNextRender after the announcement
  macrotask vs plain setTimeout(0) like fieldset.component.ts:1016-1024 — event coalescing
  renders the new row after a plain setTimeout(0), so the analog approach could not focus the
  new row on the live surface.`
- **Dark axe run surface:** `DECISION FLAGGED FOR REVIEW: run the dark axe color-contrast proof
  on the Dark mode story card vs the bare Readonly properties story under the dark toolbar
  global — the bare story canvas has no painted background (transparent over color-scheme:
  dark), so axe assumes white and reports false color-contrast failures on the dark text; the
  painted dark card is the real dark surface and passes with zero violations.`
- **Template tag count:** the template carries five `ngx-decaf-input` tags for four field
  positions (the row value field has readonly and editable branches); rendered count is four.
- No file outside `## Files to change` was modified; `src/assets/core.css` stayed fresh, no
  regeneration needed. (`src/app/models/ScrumPageModel.ts` was modified by another party during
  the run and was not touched or committed.)

### Proof results

- Scoped unit
  `npm run test:fast -- --include='lib/components/add-properties/add-properties.component.spec.ts' --include='lib/components/builders/model/model-builder.component.spec.ts' --include='lib/components/theme-contract.spec.ts'`
  → `Test Files 3 passed (3)`, `Tests 57 passed (57)` (add-properties 21, model-builder 33,
  theme-contract 3), vitest 4.18 s.
- Typecheck `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → exit 0;
  `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap` → exit 0.
- Lint `rtk proxy npm run lint` → `All files pass linting.`, exit 0.
- Generated CSS `npm run check:lib-css` → `All committed generated CSS matches its sources.`,
  exit 0.
- Story build `npm run storybook:build` → `Storybook build completed successfully`, exit 0.
- Browser proof (`evidence/measurements-after.json`, `evidence/before-after.md`): 1280px fields
  and round actions 36px, 390px 44px, light and dark; unique accessible names; keyboard walk
  (add -> new row value input; delete middle -> next delete action; delete last -> previous
  delete action; delete only -> add-row name input; live region text updates; save and discard
  via Enter/Space); axe light and dark (color-contrast enabled) 0 violations / 0 serious or
  critical, 17 passed; `scrollWidth === clientWidth` at 1280 and 390.

### Documented symbols

- `DcfAddPropertiesComponent` class JSDoc and members: `theme`, `rows`, `rowDrafts`,
  `readonlyKeys`, `announcement`, `elementClass`, `modifyProperty`, `deleteProperty`,
  `builtObjectValue`, `buildObject`, `handleNewKeyChange`, `handleNewValueChange`,
  `handleRowValueChange`, `formatValue`, `isReadonly`, `removeRowDraft`, `announce`,
  `applyFocus`, `constructor` timer/destroy docs.
- `theme.ts`: `IAddPropertiesTheme` (JSDoc updated, removed slot `@property` entries dropped),
  `IAddPropertiesRow`, `AddPropertiesFocusTarget`, `addPropertiesTheme`.
- `src/stories/add-properties.stories.ts` module JSDoc `@summary`.
- `src/lib/components/add-properties/README.md` rewritten for the new contract.

### Quality checklist

- Decoration: verified — only Tailwind utilities and the existing `dcf-add-properties*` layout
  hooks; no new BEM hooks; removed control-owned class strings dropped with their slots.
- States and feedback: verified — empty, readonly, draft, add/discard, live-region announcement,
  disabled states; no loading/error branch exists in this component.
- Accessibility: verified — labels/ids, unique row-specific names (en/pt), keyboard order, focus
  after add/delete, polite live region, token sizes, axe light and dark including
  color-contrast; contrast checked on the painted surfaces.

## Tokens

- planner: not available
- implementer: not available
- reviewer: not available

## Review round 1 (implementer fix)

Verdict: `evidence/REVIEW-VERDICT.md` (CHANGES REQUESTED: F1, F2; notes N1, N2, N4). Evidence:
`evidence/review-round-1.md`.

- **F1 fixed:** `deleteProperty` now picks the next/previous non read-only key for the focus
  target; `applyFocus` rejects disabled or missing targets and falls back to the add-row name
  input; the delete of the last editable property next to read-only rows lands on the add-row
  name input instead of `<body>`.
- **F2 fixed:** `viewChild` refs `newKeyInput` / `newValueInput` and `resetDraftInputs()` push
  `value.set(undefined)` into both `ngx-decaf-input` models on add (`constructObject`) and
  discard (`resetNewProperty`), so a typed value that change detection never rendered is cleared
  and cannot pollute the next add/discard.
- **N1 handled:** `resetNewProperty()` moves focus to the add-row name input after the discard
  buttons are removed.
- **N2 handled:** the `row-value` fallback when the added key collides with a read-only key (no
  editable input) is the add-row name input.
- **N4 handled:** `npm run build:lib-css` regenerated `src/assets/core.css` (stale from
  `1388e4e8`), committed alone as `09e915e`.
- **Specs fail before fix:** 7 new tests in `add-properties.component.spec.ts` ran red
  (`Tests 7 failed | 21 passed (28)`) before the code change and green after
  (`Tests 28 passed (28)`; scoped gate `Test Files 3 passed (3)`, `Tests 64 passed (64)`).
- **Live probes:** Storybook `readonly-properties` delete role via Enter → focus on add-row name
  input, `Property role removed`; Storybook `empty` same-turn add/discard → both add-row fields
  cleared (`["", ""]`), rows committed with the typed values, discard focus on add-row name
  input (details in `evidence/review-round-1.md`).
- **Docs:** component class JSDoc, `deleteProperty` JSDoc and README updated for the focus
  skip/fallback contract and the add-row reset contract.

Gates after round 1: scoped unit 3 files / 64 tests pass; typecheck spec + lib exit 0; lint
`All files pass linting.`; `check:lib-css` clean; `storybook:build` green.
