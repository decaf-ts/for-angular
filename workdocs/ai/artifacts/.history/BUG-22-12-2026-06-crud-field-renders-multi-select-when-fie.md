---
author: claude-code/deepseek-v4.1-flash-2
session: b7f7454e-919d-46d4-bc70-ee26bbf59d58
date: 2026-12-22
---

# BUG-22-12-2026-06: crud-field renders a multi-select when the field is an array item

## Found while

Planner investigation of the owner report on 2026-12-22 (base `55d0d4a7`, branch
`DECAF-26_newForAngular`). The consumer app `ew-frontend-development` reports that
`ProductMarket.marketId` declares `type: SELECT` and `multiple: false`
(`src/app/forms/EpiForm.ts:49-66`), inside `EpiForm.markets`, an array-valued `@uichild`
fieldset with `commonProps.multiple: true` (`src/app/forms/EpiForm.ts:31-38,95-106`), but the
rendered field receives `multiple: true` and draws `ngx-decaf-multi-select`.

## Symptom and evidence

- **Engine output is correct.** `NgxRenderingEngine.getDecorators` gives the `markets` fieldset
  `multiple: true` and its `marketId` child `multiple: false` (probe run during planning, same
  shape as `src/lib/engine/contract/multiple-fieldset-nesting-contract.spec.ts`). The `true`
  value is NOT injected by `@uichild`/`Rendering.js` into the grandchild definition.
- **Fieldset overwrites the child's declared `multiple`.**
  `DcfFieldsetComponent.activatePage()` builds every rendered child definition with
  `multiple: this.multiple()` (`src/lib/components/fieldset/fieldset.component.ts:1110-1126`,
  line 1124), spread AFTER the child's own props (`...child['props']`), so a declared
  `multiple: false` or `true` on any child field (crud-field select/file) is replaced by the
  fieldset's array-item flag.
- **crud-field uses `multiple()` as "field accepts many values".**
  `src/lib/components/crud-field/crud-field.component.html:98` renders `ngx-decaf-multi-select`
  when `multiple()`, and line 140 renders `ngx-decaf-file-upload` when `multiple()`.
  `multiple` on `DcfFormFieldDirective` (`src/lib/directives/form-field/form-field.directive.ts:372`)
  is simultaneously the array-item marker used to resolve `activeFormGroup` from a `FormArray`
  (`:129`, `:514`, `:560`).
- **Reproduced in a failing integration spec** under `src/lib/components/crud-field/` with a
  local `@model()` fixture (no app models): an array fieldset (`multiple: true, required: true`)
  containing a select declared `multiple: false`, a select declared `multiple: true`, a file
  field without `multiple` and a file field declared `multiple: true` renders
  `market=ngx-decaf-multi-select`, `tags=ngx-decaf-multi-select`,
  `doc=ngx-decaf-file-upload`, `docs=ngx-decaf-file-upload`; expected
  `market=ngx-decaf-select`, `doc=ngx-decaf-file-input`. Broken log:
  `workdocs/ai/tasks/BUG-22-12-2026-06-crud-field-renders-multi-select-when-fie/evidence/before-repro.log`.
- **Converse case:** a single-mode fieldset (`multiple: false`) overwrites a child select
  declared `multiple: true` with `false`, rendering a single select instead of a multi-select.
- Compared with the read-only `master` checkout (`/home/demerson/development/_outros/for-angular`):
  master's `DcfFieldsetComponent.getActivePage` also propagates `multiple: this.multiple` to
  children (`fieldset.component.ts:786-795`), and master's select branch uses `<ion-select>`
  without a `multiple` binding (`crud-field.component.html:242-267`); the collision became
  user-visible when the local crud-field template started branching on `multiple()` for the
  multi-select and file-upload children.

## Suggested fix / starting point

Separate "array item marker" from "field accepts multiple values":
stop overwriting the child's declared `multiple` in `DcfFieldsetComponent.activatePage()` and
carry the array-item marker under its own input (for example `arrayItem`) consumed by
`DcfFormFieldDirective`'s active-group resolution, while `multiple` on the child keeps its
declared meaning (multi-select / multi-upload). Cover both select and file branches with a
regression spec under `src/lib/components/crud-field/` (single declared must render single,
explicit multiple must still render multi) and update the fieldset spec expectation on child
props plus the component READMEs. Final decision and rejected alternative live in the task
folder `REPORT.md` (`workdocs/ai/tasks/BUG-22-12-2026-06-crud-field-renders-multi-select-when-fie/`).

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
