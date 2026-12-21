# Add-properties rebuilt on library controls checks

Build: `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit`; `./node_modules/.bin/tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`; `npm run check:lib-css`
Run unit: `npm run test:fast -- --include='lib/components/add-properties/add-properties.component.spec.ts' --include='lib/components/builders/model/model-builder.component.spec.ts' --include='lib/components/theme-contract.spec.ts'`
Run storybook: `npm run storybook:build`
Plan: `workdocs/ai/specs/features/add-properties-library-controls/plan.md`

14 checks in 3 slices · 1 one-way door · 0 open, of which 0 block

Note: `vitest` prints one `✓ for-angular-app <spec>` line per file; `run unit` proofs name
that line. The `browser` proofs run on the live surface (`npm start`, port 8110, reuse if up —
the demo app route `/builders/model` embeds add-properties — or the Storybook dev server
`npm run storybook`, reuse if up) and save AFTER text evidence under
`workdocs/ai/specs/features/add-properties-library-controls/evidence/` and screenshots under
`workdocs/ai/reports/add-properties-shots/` (git-ignored, never committed). BEFORE measurements
are in `evidence/trace.md` (current raw controls and bare names).

## Checks

### S1 - Library controls replace raw controls and the theme contract shrinks

**C1** - The component renders four `ngx-decaf-input` positions (existing-row name, existing-row value, new-property name, new-property value) and four `ngx-decaf-button` positions (save, delete, add, discard) with `shape="round"` and `fill="clear"`, and `add-properties.component.html` contains zero raw `<input>` or `<button>` tags (AC 1)
Proof: run unit | ✓ for-angular-app src/lib/components/add-properties/add-properties.component.spec.ts

**C2** - `IAddPropertiesTheme` and `addPropertiesTheme` declare exactly `root`, `row`, `field`, `actions`, `addRow`; `label`, `input`, `saveButton` and `removeButton` are absent from the interface, the constant and the template; every surviving slot renders through the DOM, `theme` overrides swap them and `undefined` restores the defaults; `theme-contract.spec.ts` passes (AC 2, Landing door 1)
Proof: run unit | ✓ for-angular-app src/lib/components/add-properties/add-properties.component.spec.ts
Proof: run unit | ✓ for-angular-app src/lib/components/theme-contract.spec.ts

**C3** - An existing row's value input binds a per-row draft entry keyed by the property name (`rowDrafts`), the save action commits that draft through `modifyProperty(key, draft)` and emits it, `#propValue` is absent from the template, and the row name field never enters the emitted object (AC 3)
Proof: run unit | ✓ for-angular-app src/lib/components/add-properties/add-properties.component.spec.ts

**C4** - An existing row's name field renders the `ngx-decaf-input` read-only view (never an editable input); a `readonlyProperties` key renders both fields read-only, disables its save and delete buttons, and `modifyProperty`/`deleteProperty` emit nothing and leave the object unchanged (AC 4)
Proof: run unit | ✓ for-angular-app src/lib/components/add-properties/add-properties.component.spec.ts

**C5** - `inputObject`, `readonlyProperties`, `className` inputs and `objectBuildEvent` output keep their names and signal types; row edit, delete tombstone across merges, re-add after delete, add/discard draft flow, `@Dynamic` registration, barrel exports, dark-palette class reaction and `className` on the root hold (AC 5)
Proof: run unit | ✓ for-angular-app src/lib/components/add-properties/add-properties.component.spec.ts

**C6** - The consumer `DcfModelBuilderComponent` spec passes with its unchanged add-properties bindings (`[inputObject]`, `[className]`, `[readonlyProperties]`, `(objectBuildEvent)`) (AC 5)
Proof: run unit | ✓ for-angular-app src/lib/components/builders/model/model-builder.component.spec.ts

### S2 - Accessibility — labels, row-specific names, keyboard, focus, live region, axe

**C7** - Every editable field (non-readonly row value, new-property name, new-property value) has a translated label whose `for` resolves to the rendered native input id, every read-only field has a visible translated caption, the rendered host has no dangling `for`, `aria-describedby` or `aria-labelledby` reference, no duplicate id and no static id on a repeatable row (AC 6)
Proof: run unit | ✓ for-angular-app src/lib/components/add-properties/add-properties.component.spec.ts

**C8** - Every icon-only action button carries a translated `aria-label` naming the property it acts on (row key for save/delete, draft name for add/discard), projects an `ngx-decaf-icon` with `aria-hidden="true"`, no two rendered buttons share an accessible name, and the names resolve as non-empty strings in both `en` and `pt` catalogs; the template key enumeration test passes for both catalogs (AC 7)
Proof: run unit | ✓ for-angular-app src/lib/components/add-properties/add-properties.component.spec.ts

**C9** - Every interactive control is reachable in DOM order with the library control's visible focus indicator, and Enter or Space on a focused add, save, delete or discard button produces the same state change and `objectBuildEvent` emission as a pointer click (AC 8)
Proof: run unit | ✓ for-angular-app src/lib/components/add-properties/add-properties.component.spec.ts
Proof: browser - on the live surface at 1280px and 390px, tab through every row and the add row in DOM order, assert the focus ring on each focused field and round action, and activate add, save, delete and discard with Enter and Space

**C10** - After a row is added focus lands on the new row's value input and the `aria-live="polite"` `sr-only` region shows the translated announcement naming the added property; after a row is deleted focus lands on the next row's delete button, else the previous row's delete button, else the add-row name input, and the live region shows the translated announcement naming the removed property; repeating the same action re-announces (AC 9)
Proof: run unit | ✓ for-angular-app src/lib/components/add-properties/add-properties.component.spec.ts
Proof: browser - on the live surface add a property and delete rows in the middle, first and last positions: read `document.activeElement` and the live-region text after each action

**C11** - Every `ngx-decaf-input` box and every `ngx-decaf-button` round action derives its height from `--dcf-control-height` (36px at 1280px, 44px at 390px, at least 24px) and carries no `.dcf-touch-target` class (AC 10)
Proof: run unit | ✓ for-angular-app src/lib/components/add-properties/add-properties.component.spec.ts
Proof: browser - on the live surface at 1280px and 390px measure every rendered `ngx-decaf-input` inner input box and every `ngx-decaf-button` inner button box in light and dark: 36px at 1280px, 44px at 390px, no `.dcf-touch-target` on these controls

**C12** - axe-core on the rendered host in light and dark with editable and readonly rows, a typed new-property draft and the live region present reports zero serious or critical WCAG 2.0, 2.1 and 2.2 A/AA violations (AC 11)
Proof: run unit | ✓ for-angular-app src/lib/components/add-properties/add-properties.component.spec.ts
Proof: browser - run axe-core on the live component surface in light and dark (existing rows with one readonly key, one editable key, a typed draft and the live region) and assert zero serious or critical violations including color-contrast

### S3 - Story, documentation, i18n and live proof

**C13** - `src/stories/add-properties.stories.ts` keeps `Default`, `Readonly properties`, `Empty`, `Add property`, `Discard draft`, `Dark mode` and `Theme override` in the `getStoryMeta` meta pattern with `enterDarkMode()` and the in-canvas toggle in `Dark mode`, play functions query by component tag, ARIA role/name or data attribute rather than removed BEM hooks, and the Storybook build exits 0 (AC 12)
Proof: run storybook | Storybook build completed successfully

**C14** - `src/lib/components/add-properties/README.md`, the component class JSDoc and `theme.ts` JSDoc describe the four `ngx-decaf-input` and four `ngx-decaf-button` compositions, the surviving slots `root`, `row`, `field`, `actions`, `addRow` and the removed slots, the per-row draft and readonly contract, the row-specific accessible names, the focus targets, the live-region announcement and the updated spec command (AC 13)
Proof: walk - open the component README, component class JSDoc and theme.ts JSDoc and compare each claim with the code and plan criteria

**C15** - On the live surface at 1280px and 390px in light and dark every field and round action measures 36px / 44px, every row action exposes a unique accessible name in the accessibility tree, the keyboard/focus walk moves focus as C10 states with the live-region text changing, no horizontal overflow occurs, and AFTER measurements and BEFORE/AFTER evidence are saved while screenshots stay under `workdocs/ai/reports/add-properties-shots/` untracked (AC 14)
Proof: browser - open the component live surface (dev app `/builders/model` or Storybook `For Angular/Add Properties` stories) at 1280px and 390px in light and dark: measure every control box, read the accessibility tree names, walk keyboard add/delete focus and live-region text, read `documentElement.scrollWidth === clientWidth`, and write `evidence/measurements-after.json` plus the BEFORE/AFTER table

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| theme slots kept (5) | root C2 · row C2 · field C2 · actions C2 · addRow C2 | - |
| theme slots removed (4) | label C2 · input C2 · saveButton C2 · removeButton C2 | - |
| control positions (8) | row name input C1 · row value input C1 · new name input C1 · new value input C1 · save button C1 · delete button C1 · add button C1 · discard button C1 | - |
| kept inputs and output (4) | inputObject C5 · readonlyProperties C5 · className C5 · objectBuildEvent C5 | - |
| accessibility acceptance items (6) | field labels C7 · row-identifying icon names C8 · keyboard and focus order C9 · focus after add/delete and live-region announcement C10 · token target size C11 · contrast and axe C12 | - |
| action accessible names (4) | save C8 · delete C8 · add C8 · discard C8 | - |
| i18n catalogs (2) | en C8 · pt C8 | - |
| live viewports and palettes (4) | 1280 light C15 · 1280 dark C15 · 390 light C15 · 390 dark C15 | - |
| existing behaviour contracts (4) | row edit draft save C3 · inherited key delete tombstone C5 · readonly method guard C4 · add and discard flow C5 | - |
| landing doors (1) | theme slot removal C2 | - |
| stories (7) | Default C13 · Readonly properties C13 · Empty C13 · Add property C13 · Discard draft C13 · Dark mode C13 · Theme override C13 | - |

## Swept

- validation: C4
- failure modes: n/a - synchronous local signals only; no async, network or persistence in the component
- idempotency: n/a - local editor emits a snapshot per action; no retry or external duplicate effect
- authorization: n/a - `readonlyProperties` is a UI guard proven in C4, not a security boundary
- concurrency: n/a - single-instance synchronous signal state; no shared storage or async ordering
- data lifecycle: C5
- dependency failure: n/a - only Angular inputs and the injected `NgxMediaService` signal; no external call
- state transitions: C3, C10
- observability: C10

## Handoff

- **Settled mid-build:** none
- **Dispatched:** none (planner wrote the spec; implementer and reviewer dispatch is the orchestrator's)
- **Boundary:** implementer delivery on branch `DECAF-26_control-size-tokens` (base
  `4733d7b094e52067ce15ac41f0ef6dbbc92ee4ea`): S1 (C1-C6), S2 (C7-C12) and S3 (C13-C15)
  implemented; gates green at the implementation head (scoped unit 3 files / 57 tests,
  typecheck spec + lib exit 0, lint `All files pass linting.`, `check:lib-css` clean,
  `storybook:build` green); browser proof in `evidence/measurements-after.json` and
  `evidence/before-after.md`; screenshots under `workdocs/ai/reports/add-properties-shots/`
  (git-ignored)
- **Review round 1:** F1, F2 fixed with red-before-fix specs (7 new tests, 28 in the
  add-properties spec), N1/N2 handled, N4 regenerated `src/assets/core.css` in its own commit
  (`09e915e`); evidence in `evidence/review-round-1.md`
- **Abandoned:** none
- **Walked:** implementer browser walk on the reused Storybook dev server (6006) at 1280px and
  390px, light and dark: `For Angular/Add Properties` — `Readonly properties` (viewport
  measurements, AX tree, overflow), `Empty` (keyboard/focus walk: add, delete middle/last/only,
  save, discard; real Enter/Space activation; Tab order with focus rings), `Dark mode` (dark
  axe with color-contrast on the dark card), `Default`/`Add property`/`Discard draft` HMR; see
  `evidence/before-after.md` and `evidence/measurements-after.json`
