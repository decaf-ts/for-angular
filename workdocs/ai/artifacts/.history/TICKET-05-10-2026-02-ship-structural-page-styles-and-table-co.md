---
author: zcode/glm-5.3-flash
session: sess_8c39224c-a299-48d9-8b99-a8009a1d2dbf
date: 2026-10-05
resolved_by: "zcode/glm-5.3-flash"
resolved_session: "sess_8c39224c-a299-48d9-8b99-a8009a1d2dbf"
resolved_at: "2026-10-05"
resolution: "fixed"
resolution_note: "structural styles shipped, table derives cols from @uitablecol, sr-only label translated"
---

# TICKET-05-10-2026-02 — Lib must ship structural page styles, derive table columns from @uitablecol, and translate the field sr-only label

> NOTE (process deviation): the `handoff-author` subagent could not be used (harness subagent
> API unreachable in this session). Written inline by the finding session so the finding
> survives; content follows the handoff template.

## Summary / Context

A consumer application was re-migrated onto the current library build (refs2_tailwindIntegration,
dist via symlink). Three library gaps forced consumer-side workarounds that belong in the library
— every consumer hits them:

1. **Structural router-outlet styles are not shipped.** The `.ion-page` / `.ion-page-hidden` /
   `ion-modal > .ion-page` / `.split-pane-visible > .ion-page.split-pane-main` /
   `.ion-page-invisible` / `.can-go-back > ion-header ion-back-button` rules (and the
   `html`/`body` sizing) live in `src/app.scss` — an app-level entry that is NOT part of the
   published package. The `ion-router-outlet` coordinates page transitions through these classes;
   without them every routed page renders `display:inline` stacked under the previous one and
   navigation appears dead (URL changes, screen does not).
2. **`DcfTableComponent` cannot derive its columns from `@uitablecol` decorations.** The table's
   `resolveColumns()` reads `mapper()` entries containing a top-level `sequence`, but nothing
   builds that mapper from the model's `@uitablecol` metadata (stored under the `UILISTPROP`
   decoration key with shape `{ name, props: { sequence, valueParserFn } }`). A table fed via
   `[_query]` + `[model]` (the layout-wrapper pattern) renders only its Actions column. The
   `mapResults()` row builder already calls `valueParserFn(this, column, raw, record)`, so the
   derived entries `{ sequence, valueParserFn }` are exactly what it consumes.
3. **The crud-field `sr-only` label prints the raw i18n key.** The `data-testid="field-label"`
   span renders `{{ label() }}` untranslated — the label input carries the i18n key
   (e.g. `product.productCode.label`), so screen readers read the raw key. The visible input
   label is translated elsewhere, only the sr-only span is not.

## Evidence (verified 2026-10-05)

- Consumer checkout with the package symlinked: navigation dead (pages `display:inline`,
  `ionPage` class present but no rules); fixed by copying the app.scss block into the consumer's
  global stylesheet — the copy must be removed after this ticket lands.
- `/leaflets` and `/batches` tables rendered only `actions` (`cols() === ['actions']`,
  `mapper() === undefined`) while `@uitablecol` entries existed on `BatchForm`/`Leaflet`
  (sequences 1–8 with value parsers); fixed consumer-side by hand-building the mapper from
  `uiDecorationOf(cls, key)[UIKeys.UILISTPROP]`.
- `/products/create` field labels read `product.productCode.label` in the accessibility tree
  (sr-only span, untranslated).

What is blocked: the library's zero-setup packaging promise (consumers must not re-implement
structural Ionic styles, table column derivation, or label translation).

## Suggested fix — implementation prompt (execute in this repository, branch refs2_tailwindIntegration)

```markdown
# TASK: Ship the three consumer-facing gaps (page styles, table col derivation, sr-only label)

1. SHIP STRUCTURAL PAGE STYLES: move the structural block from `src/app.scss` (the `html`/`body`
   sizing rules and the `.ion-page` family — NOT the tailwind/comments) into
   `src/assets/main.scss` (or a `src/assets/structure.css` imported first by `main.scss`), so
   `dist/lib/assets/main.scss` carries them. Keep `src/app.scss` importing/including the same
   source so the app and storybook are unaffected (single source, e.g. a partial
   `src/assets/structure.scss` used by both).
2. TABLE COLUMN DERIVATION: in `src/lib/components/table/table.component.ts`, when
   `this.mapper()` is empty at `ngOnInit` time, derive it from the bound model's class
   decorations: for each decorated property read the `UILISTPROP` decoration
   (`uiDecorationOf(cls, key)[UIKeys.UILISTPROP]`, readers from
   `lib/engine/uidecorators/readers`) and set the mapper to
   `{ [key]: { sequence: raw.props.sequence, valueParserFn: raw.props.valueParserFn } }` so
   `resolveColumns()` and `mapResults()` work unchanged. Model class resolution: prefer
   `this.model()?.constructor` and the registered `modelName()`, same fallback order the
   `DcfModelDirective.resolveWrapperContext` uses.
3. SR-ONLY LABEL TRANSLATION: in `src/lib/components/crud-field/crud-field.component.html`, the
   `sr-only` field-label span must render `{{ label() | translate }}` (the label input carries
   the i18n key). Confirm TranslatePipe is imported by the component.

## Constraints

- Do NOT change component public APIs (inputs/outputs), templates beyond the three points above,
  or the tailwind utilities pipeline.
- `dist/lib/assets/main.scss` must carry the structural rules after `npm run build:lib`.
- Verify with a consumer checkout (../saaskit/ew-frontend, symlinked): after rebuilding the lib,
  the consumer's temporary copied `.ion-page` block and page-level `[mapper]` bindings become
  redundant (may remain; they must not conflict), and the products/leaflets/batches tables still
  render all decorated columns. The crud-field sr-only span shows the translated label.

## Report back

- diffstat; grep outputs proving the shipped main.scss has the structural rules and the compiled
  lib-utilities.css is unaffected; the live consumer verification notes (table cols per page).
```

## Acceptance

- `npm run build:lib` green; structural rules present in `dist/lib/assets/main.scss`.
- Table columns derive from `@uitablecol` without any consumer-side mapper.
- Sr-only label translated.
- The consumer's copied `.ion-page` block can be deleted without breaking navigation.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it.
