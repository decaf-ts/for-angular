# REVIEW — Dynamic section on /features/form-elements (TICKET-12-12-2026-02)

Reviewer: claude/neutron[1m]. Base commit `e6db92384047bf2ab8e52fbccdd7f2a883f8f447`
(`HEAD`; `git diff e6db9238..HEAD` is empty — the whole delivery is the uncommitted tree).

## Findings

### blocker

None.

### major

None.

### minor

None.

### nit

- `src/app/pages/form-elements/form-elements.page.spec.ts:190,197,200` — the new tests use
  non-null assertions and casts (`inputDebug!`, `.componentInstance as DcfInputFieldComponent`,
  `control.parent as FormGroup`) after `expect(...).toBeTruthy()`, which does not narrow the type.
  Both are justified by the preceding assertion and are the established spec idiom in this
  folder; no fix required. If touched again, narrow with a local guard instead.
- `workdocs/ai/tasks/TICKET-12-12-2026-02-…/evidence/before-*.png` — the BEFORE shots capture the
  page top only, so the absence of the Dynamic section is not visible in the image itself; it is
  established by the artifact, the report and the diff. The reviewer prompt accepts this when the
  report states the section did not exist, which it does. Not blocking.

## What was verified and how

### Diff coverage

- `git status --porcelain`, `git diff` (tracked) and the untracked files under
  `src/app/forms/` and the task folder. Read in full:
  `src/app/forms/FormElementsDynamicForm.ts`, `src/app/forms/FormElementsDynamicItem.ts`,
  `form-elements.page.ts`, `form-elements.page.html`, `form-elements.page.spec.ts`,
  `src/assets/i18n/en.json`, `src/assets/i18n/pt.json`, `REPORT.md`, the source artifact, and
  the analog files `FormElementsUnwrappedForm.ts`, `FieldSetModel.ts`,
  `FormElementsSubmitHandler.ts`, `input-field.component.ts`, `fieldset.component.ts/.html`.
- Excluded per the run authorization: the `AGENTS.md` change (owner's) and
  `PERMISSION-ALLOW-CANDIDATES.md` (orchestrator's). No `src/lib` change; `src/app/ram/seed.ts`
  and every seed/fixture path untouched; artifact not moved; no commit/push/install.

### Contract checks

- Section is model-driven: third section = `ngx-decaf-card-title ariaLevel="2"` +
  `ngx-decaf-renderer [model]="dynamicForm"`, two new models under `src/app/forms/`, no
  hand-written form markup, no imperative engine boot (`form-elements.page.html:13-14`,
  `form-elements.page.ts:51`).
- Proof is on the direct tag: item property declares `@uielement('ngx-decaf-input', ...)`
  (`FormElementsDynamicItem.ts:30`), no `ngx-decaf-crud-field` in the section; the fieldset is
  multiple (`@oneToMany(..., true)` + `@uichild(..., true)`) and `required: true`
  (`FormElementsDynamicForm.ts:31-40`), and the entry form opens on render.
- Defect outcome is honest: the report documents that the defect did not reproduce, traceable to
  `NgxFormService.addControlFromProps` registering the row control before the fieldset is created,
  and the app spec proves the control reaches the row `FormGroup` (`control.parent` is a
  `FormGroup`, typed value stored) and the required validation fires. No unsupported claim.
- Locales: the five new keys exist in both `en.json` and `pt.json` (`en.json:495-499`,
  `pt.json:495-499`); no hard-coded user-facing copy in the page, models or templates. The
  fieldset `title` is a locale key and is translated by the template
  (`fieldset.component.html:28`).
- Docs: TSDoc on both new models and the changed page/spec summaries.
- Accessibility: label association confirmed live (textbox named "Dynamic value"), required
  marker and hint rendered, error state in a `role="alert"` element with
  `aria-invalid`/`aria-describedby` (asserted by the spec, confirmed on the narrow error shot),
  heading semantics h2 section / h3 fieldset.

### Gates (run through `package.json` scripts)

1. `npm run test:app` — **58 files / 366 tests passed**, duration **16.04 s**.
2. `npm run test:fast -- --include='lib/components/form-elements/input-field/input-field.component.spec.ts'`
   — **not run**: the gate is conditional on `src/lib` changing, and no `src/lib` file changed.
3. `rtk proxy npm run lint` — `All files pass linting.` The command prints no duration.
4. Browser check at `http://localhost:8110/features/form-elements` — an existing server answered
   `200` and was reused (nothing started or stopped). Rendered: heading level 2
   "Dynamic (late-joined input)", fieldset heading level 3 "Dynamic items", label "Dynamic value",
   placeholder "Type a value", hint resolved. Typed "Review probe", clicked "Create item" →
   row `1. Review probe` rendered, proving the typed value reached the row control live.

### Evidence inspected

`before-wide-light.png`, `after-wide-light-dynamic-section.png`,
`after-wide-dark-dynamic-section.png`, `after-narrow-light-dynamic-section-error.png`,
`after-narrow-dark-dynamic-section.png`, `after-wide-light-added-item.png`. Wide and 390 px pairs
exist, the dark shots are genuinely dark, and the error and added-item shots match the claims.

## Tokens

- not available

APPROVED

STATUS: DONE
