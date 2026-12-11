---
author: claude/opus-5.5
session: d4ee6d61-ec4b-4742-9691-eb94796fb4c6
date: 2026-12-11
---

# BUG-11-12-2026-01: `flexMode` on `@uichild` never reaches crud-form

## Found while

Resolving TICKET-08-12-2026-02 (layout spacing).

## Symptom and evidence

- A `flexMode` prop declared on a `@uichild` does not reach `crud-form`.
- `crud-form` reads the child model's own decoration instead, so the value declared on the `@uichild` is ignored.
- Observed during the task. Not verified beyond that observation.

## Suggested starting point

- Start at `src/lib/components/crud-form/`.
- Then check the child definition merge in `src/lib/engine`.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.

## Resolution

- resolved_by: `claudep/opus` (pdm provider, model `neutron`), session 2026-12-11.
- Root cause: the `@uichild` value does reach the engine and the child definition props, but
  `crud-form` (and the other form components) declared no `flexMode` input, so
  `NgxRenderingEngine.hydrate` dropped it and the template read the child model's own decoration
  (`modelProps()`) instead.
- What was done:
  - `src/lib/directives/form/form.directive.ts`: new `flexMode` input (default `undefined`, so a
    `@uichild` that does not declare it keeps the model-decoration fallback) and one
    `layoutFlexMode` computed resolving input -> model `flexMode` prop -> `false`.
  - `crud-form.component.html` (both branches), `crud-wizard.component.html` (both branches),
    `fieldset.component.html` (edit layout) and `section.component.html` bind
    `[flexMode]="layoutFlexMode()"`. Fieldset READ branch keeps `$any(item)?.props?.flexMode`.
  - Specs: `child-model-contract.spec.ts` (grid child + `@uichild flexMode: true` and flex child
    + `@uichild flexMode: false` prove both precedence directions), `crud-form.component.spec.ts`
    (model decoration fallback, input wins) and `section.component.spec.ts` (input forwarding,
    grid default).
  - Docs: `crud-form`, `crud-wizard`, `fieldset` and `section` READMEs; rule-to-proof row in
    `workdocs/ai/skills/decaf-angular-renderer/references/decorators-engine-contract.md`.
- Verification: `npx tsc -p tsconfig.app.json --noEmit` clean; `child-model-contract`,
  `crud-form.component`, `crud-wizard.component`, `fieldset.component` and `section.component`
  specs pass. Report: `workdocs/ai/reports/flexmode-input-2026-12-11.md`.
