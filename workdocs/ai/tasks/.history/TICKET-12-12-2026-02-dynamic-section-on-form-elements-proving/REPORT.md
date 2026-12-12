# REPORT — Dynamic section on /features/form-elements (TICKET-12-12-2026-02)

Flow folder for the bug/ticket route. The planner writes the sections below; the implementer
keeps them and appends the completion report, keeping every section the planner wrote.

## Complexity

- Score: 4
- Justification: 7 files at most (2 new form models, page `.ts`, page `.html`, page spec,
  `en.json`, `pt.json`), 0 one-way doors (no public API, no migration; a `src/lib` fix, if the
  proof exposes the defect, stays inside `ngx-decaf-input`), regression risk confined to the
  demo page plus one input component, 1 app spec + 1 browser proof (plus 1 lib spec only if
  `src/lib` changes).

## Artifacts (source of truth)

- `workdocs/ai/artifacts/TICKET-12-12-2026-02-dynamic-section-on-form-elements-proving.md`

## Base commit

**Base commit:** e6db92384047bf2ab8e52fbccdd7f2a883f8f447

## Baseline gates (recorded, not re-run)

- `npm run test:fast`: 431 files / 6733 tests green.
- `npm run test:app`: 58 files / 363 tests green.
- `npm run lint`: green.

These are the recorded baseline only. The reviewer does not re-run the full suite or the
library build; required gates for this task are listed in `REVIEWER-PROMPT.md`.

## Implementer completion report

### What changed and why

- **New** `src/app/forms/FormElementsDynamicItem.ts` — linked item model of the dynamic
  fieldset. One `@required()` text property rendered straight by `ngx-decaf-input`
  (`@uielement('ngx-decaf-input', { label, placeholder, hint, type: TEXT })`); no pk needed
  (see flagged decision). Class-level `@uimodel('', {})` gives `@uichild` the ui metadata it
  requires (`decaf-angular-testing` fixture rule, `ChildHandlersDemoModel` analog).
- **New** `src/app/forms/FormElementsDynamicForm.ts` — form root mirroring
  `FieldSetModel.category`: `@uimodel('ngx-decaf-crud-form', { buttons: { clear: false } })`
  + `@uihandlers({ [Submit]: FormElementsSubmitHandler })` + `@model()`, with
  `@oneToMany(() => FormElementsDynamicItem, …, true)` and
  `@uichild(FormElementsDynamicItem.name, 'ngx-decaf-fieldset', { title, required: true }, true)`.
- `src/app/pages/form-elements/form-elements.page.ts` — third model instance `dynamicForm`
  and its import; no template logic.
- `src/app/pages/form-elements/form-elements.page.html` — third section: an
  `ngx-decaf-card-title ariaLevel="2"` plus one
  `ngx-decaf-renderer [model]="dynamicForm" [operation]="createOperation"`
  (`data-testid="form-elements-dynamic"`), appended after the unwrapped section.
- `src/app/pages/form-elements/form-elements.page.spec.ts` — three new contract tests and
  the new locale keys in the spec's own `LABELS` catalogue. The header test now asserts the
  dynamic header too; the fieldset module is imported for dynamic registration.
- `src/assets/i18n/en.json` / `pt.json` — `dynamic_title`, `dynamic_fieldset_title`,
  `dynamic_item_label`, `dynamic_item_placeholder`, `dynamic_item_hint` in both catalogues.
- No `src/lib` change (see next section).

### Did the defect reproduce?

**No.** The library defect did not reproduce: `DcfInputFieldComponent.resolvedControl`
receives the row `FormControl` and the typed value lands in the row `FormGroup`.

Root cause of why it works on this path (traced, not assumed): when the fieldset node is
materialized, `NgxRenderingEngine.prepareChildren` (`src/lib/engine/NgxRenderingEngine.ts:795-865`)
calls `NgxFormService.addControlFromProps` for the item leaf **before** the fieldset component
is created; `NgxFormService.addFormControl` registers `value` into the item `FormArray` group
and writes `componentProps['formControl'] = parentGroup.get(controlName)`
(`src/lib/services/NgxFormService/NgxFormService.ts:362-394`). `activatePage()` then forwards
the real control (`src/lib/components/fieldset/fieldset.component.ts:1105-1110`) and the input
binds it through `[formControl]="resolvedControl()"`
(`src/lib/components/form-elements/input-field/input-field.component.html:66`). The
`crud-field` wrapper is the path that resolves its group once
(`src/lib/components/crud-field/crud-field.component.ts:177-190`), which is why the direct tag
was required.

The app spec proves it (`By.css(... ngx-decaf-input input') + NgControl`: the bound control has
a `FormGroup` parent and receives the typed value); the browser added the row through the
fieldset's add control and the fieldset rendered `1. Late joined value` / `1. Keyboard value`.

### Deviations from this prompt

- The spec's "entry form is open" assertion uses a structural selector
  (`ngx-decaf-fieldset ngx-decaf-layout`) instead of the fieldset DOM id. The id is derived
  from the fieldset's `name()` and is not the contract under test; the id-based assertion
  failed in the first run while the behavioural tests passed, so it was replaced.
- The prompt's expected shape suggested a `max` "or none"; none was chosen (flagged below).

### Difficulties

- The document is an Ionic page: `fullPage` screenshots capture only the viewport, so the
  AFTER evidence also includes viewport shots of the dynamic section (hover scrolls it into
  view). BEFORE shots are the page top; the section did not exist and the shots record the
  unchanged two-section page.
- `workdocs/ai/project/CONTEXT.md` named by `AGENTS.md` does not exist in this repository
  (`workdocs/ai/project/` holds no `CONTEXT.md`); nothing to load.
- The harness exposes no token counter for this run (see `## Tokens`).

### Flagged decisions

DECISION FLAGGED FOR REVIEW: no `max` on the dynamic fieldset vs the analog's `max: 2` —
the proof needs "type, add, repeat" without a cap and no seed data; `max` only renders the
count message, it does not guard the array, so omitting it changes no behaviour under test.

DECISION FLAGGED FOR REVIEW: `title: 'formElementsPage.dynamic_fieldset_title'` on the
`@uichild` props vs the analog `FieldSetModel` rendering the raw property name — the owner
rule forbids hard-coded user-facing copy, and the fieldset falls back to `name()` translated,
which is not a locale key.

DECISION FLAGGED FOR REVIEW: the item model has no pk (CategoryModel has one hidden on
CREATE) — `NgxFormService.isUniqueOnGroup` returns `true` when no pk is bound
(`NgxFormService.ts:277-295`) and the fieldset derives its display title from the first key,
so a pk would add a hidden control without changing the proof.

### Changed files

```
src/app/forms/FormElementsDynamicForm.ts        (new)
src/app/forms/FormElementsDynamicItem.ts        (new)
src/app/pages/form-elements/form-elements.page.ts
src/app/pages/form-elements/form-elements.page.html
src/app/pages/form-elements/form-elements.page.spec.ts
src/assets/i18n/en.json
src/assets/i18n/pt.json
workdocs/ai/tasks/TICKET-12-12-2026-02-…/REPORT.md
workdocs/ai/tasks/TICKET-12-12-2026-02-…/evidence/**
```

Documented symbols: `FormElementsDynamicItem` (+ `value`, constructor),
`FormElementsDynamicForm` (+ `items`, constructor), the updated page class summary and the
new spec module summary.

### Proofs

| Gate | Command | Result | Duration |
| --- | --- | --- | --- |
| App specs | `npm run test:app` | 58 files / 366 tests passed (baseline 58/363; +3 new) | 37.97 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 4.25 s |
| Library specs | not run | no `src/lib` change | — |
| Build | not run | no package-surface change | — |

Browser proof (playwright MCP, dev server on :8110 already answering, reused; nothing started
or stopped):

- (a) Section title "Dynamic (late-joined input)" and fieldset "Dynamic items" render.
- (b) Input typable; label "Dynamic value", placeholder "Type a value" and hint resolve from
  the locale catalogue.
- (c) Typed "Late joined value", clicked the fieldset add control, item `1. Late joined value`
  rendered; also proven by keyboard only (type, Tab, Enter → `1. Keyboard value`).
- (d) Empty submit: red border, `* This field is required.` in a `role="alert"` element, input
  exposed as `[invalid]`; the spec additionally asserts `aria-invalid` + `aria-describedby`
  pointing at the error element and its removal contract.
- (e) Wrapped and Unwrapped sections render unchanged; all existing page tests still pass.

Screenshots (flow folder `evidence/`):

- BEFORE (section did not exist): `before-wide-light.png`, `before-narrow-light.png`,
  `before-wide-dark.png`, `before-narrow-dark.png`.
- AFTER, section-level: `after-wide-light-dynamic-section.png`,
  `after-wide-dark-dynamic-section.png`, `after-narrow-light-dynamic-section-error.png`,
  `after-narrow-dark-dynamic-section.png`, plus the added-item and error states at wide light
  (`after-wide-light-added-item.png`, `after-wide-light-required-error-section.png`).
- Dark shots confirmed dark by opening them (background `#101828`; the app shell and card
  surfaces are the dark palette).

### Frontend report

**Reference Map** (every line opened this run):

- Target: `src/app/pages/form-elements/form-elements.page.html:7-11` (title + renderer per
  section) — the third section repeats that pair at `:13-14` after the change.
- Analog form root: `src/app/forms/FormElementsUnwrappedForm.ts:55-58` (`@uimodel` +
  `@uihandlers` + `@model`) and `:62-70` (required text leaf on `ngx-decaf-input`).
- Analog multiple fieldset: `src/app/models/FieldSetModel.ts:16-19`
  (`@oneToMany` + `@uichild(..., true)`).
- Analog item model: `src/app/models/CategoryModel.ts:46-65`.
- Kit primitives used: `ngx-decaf-card` / `ngx-decaf-card-title` (page shell,
  `card.component`), `ngx-decaf-renderer` (`renderer.component`), `ngx-decaf-crud-form`
  (`crud-form.component.html`, submit `data-testid="submit-btn"`), `ngx-decaf-fieldset`
  (`fieldset.component.html:12-18`, `:189-242`), `ngx-decaf-input`
  (`input-field.component.html:49-73`), `ngx-decaf-label`, `ngx-decaf-field-error`.
- Styles/tokens inherited: none authored. The fieldset composes `ngx-decaf-card` and the
  input owns its class slots in `input-field.component.ts:142-155`; no Tailwind, SCSS or
  theme file was touched.
- Repository rules applied: `decaf-angular-pages` (model-driven content, app-only i18n
  catalogs, relative imports), `decaf-angular-renderer` (`@uichild` array + `multiple`),
  `decaf-angular-testing` (one suite call, `vi.waitFor`, CSS query of dynamic components).
- Gaps: the fieldset exposes no stable `data-testid`; the spec asserts structure instead.

**Deviations from the analog**: the fieldset declares a translated `title` (analog renders
the property name) and no `max` (analog `max: 2`); the item model reuses the direct tag
instead of `ngx-decaf-crud-field` — that is the purpose of the section, not a deviation.

**Quality checklist**

- Decoration/AI-slop: verified — no new visual primitives or copy patterns; kit card/fieldset/
  input only.
- States and feedback: verified — empty (entry form open), valid (item added, list rendered),
  error (required message tied to the field).
- Accessibility (WCAG 2.2 AA): verified where observable — label associated with the input,
  required marker + hint rendered, error in `role="alert"` with `aria-invalid`/
  `aria-describedby` (spec-asserted), full keyboard path (type → Tab → Enter adds the item),
  visible focus ring; contrast is inherited from the kit tokens.
- Localization: verified — en.json and pt.json updated together.
- Dark mode: verified by opening the dark screenshots.

**Kit findings worth a ticket**: `ngx-decaf-fieldset` has no `data-testid` hook for its
open/active form area, so specs must assert structure. Not filed (outside this task's scope;
reporting only).

## Tokens

- implementer harness: not available (the harness exposes no token counter for this run).



STATUS: DONE
