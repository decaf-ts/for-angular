# DcfCrudWizardComponent (`ngx-decaf-crud-wizard`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Metadata-driven multi-step CRUD wizard. Extends `DcfFormDirective`; splits the
`children` model metadata into pages (or sections), validates each page before
navigation, and emits the standard form submit event on the final page. Shows a spinner
until the form directive finishes initializing. Registered for dynamic rendering via
`@Dynamic()`.

## Consumer API

```html
<ngx-decaf-crud-wizard
  [children]="modelMetadata"   <!-- UIModelMetadata[]; each child's props.page assigns it -->
  [pages]="3"                  <!-- number of pages, or CrudWizardSection[] -->
  [pageTitles]="sections"      <!-- { title, description }[] used when pages is a number -->
  [startPage]="1"              <!-- 1-based initial page -->
  [paginated]="true"           <!-- false renders all sections at once (single submit) -->
  [parentForm]="formArray"     <!-- template-mounted usage: prebuilt FormArray/FormGroup -->
  [operation]="'create'"
  [locale]="'component.crud_wizard'"  <!-- translation prefix for button labels -->
  [notifyOnInvalidSubmit]="false"     <!-- modal children: emit ValidationError event -->
  (submitEvent)="onSubmit($event)"
/>
```

- Titles resolution: `pages` as an array wins; else `pageTitles`; else synthesized
  empty sections for a numeric `pages`.
- Child `props.page` values are clamped to `[1, total]` at init.
- Step and section titles/descriptions are i18n keys: the template pipes every one through `translate`
  (BUG-08-12-2026-02). The step indicator stretches its connector to the available width and fills it
  once the step is passed (`stepConnectorPassed`), so it holds in a modal (~460px) and a full page.
- Button labels are translated under `locale()`: `.previous` / `.next` / `.submit` /
  `.cancel`.

Spacing of the component's own layout grid: the `gap` input (`FormLayoutGap`, the
`FormLayoutGaps` values `default | small | medium | large | none`). Unset, the `gap` model prop
applies (`@uimodel`, `@uilayout` or `@uichild` props); a value outside the vocabulary (e.g.
`CategoryModel`'s `gap: 'xlarge'`) falls back to `medium`, the default. The preset follows the grid
contract (`src/assets/theme/utils/grid.scss`) through `FORM_LAYOUT_GRID_GAPS`: `default` = base
gutter with no modifier class, `small`/`medium`/`large` = `dcf-grid-<gap>`, `none` =
`dcf-grid-collapse` (no spacing). The row gap between wrapped fields of that same grid is the
`layoutRowGap` theme slot of the same value (`gap-y-3`, `gap-y-6`, `gap-y-8`, `default` =
`gap-y-6 min-[1200px]:gap-y-8`, `none` = none). Nested grids (child forms, fieldsets) declare
their own gap: nothing leaks into them.
Applies to both the paginated step layout and the sectioned layouts.

Layout mode of those grids: the inherited `flexMode` input (declared on `DcfFormDirective`).
Unset, the model's `flexMode` prop applies (`@uimodel`, `@uilayout` or `@uichild` props); else
the layouts stay in grid mode (`false`). An explicit value wins in both directions.

### Behavior contracts

- **Paginated mode**: step indicator (active/passed/upcoming tokens) + per-page current
  title; Next validates the active group (`NgxFormService.validateFields`) and only
  advances when valid; Back is disabled on page 1 and never validates.
- **Final page + valid**: extracts form data from the wizard's root `FormArray` and merges all page groups into one flat payload (`Object.assign({}, ...Object.values(...))`, matching upstream `SteppedFormComponent`) before emitting via
  `submitEventEmit` (event name: `action()` or `ComponentEventNames.Submit`).
- **Invalid + modal child + `notifyOnInvalidSubmit`**: emits a `ValidationError` under
  `ComponentEventNames.ValidationError` instead of advancing.
- **Non-paginated mode**: renders every section (title, description, its page's
  children) at once; Back delegates to `handleReset()`.
- Page children are published into the `pageChildren` signal ~25ms after navigation
  (`timer`), decorated with the active page FormGroup for template-mounted usage without a
  session form group.
- Nested engine-rendered wizards resolve their owned FormArray from `childOf` and the
  available parent/root form; they do not treat the root group as a page array.

## Gotchas (do not regress)

1. **`startPage` must be coerced before the math** — it can arrive `undefined` through
   template bindings; without `|| 1` NaN propagates into the page filter and every
   circle/filter silently misses.
2. **Zoneless CD needs `ApplicationRef.tick()` after `markAsTouched`** on invalid Next —
   upstream relied on global Zone CD; without the explicit tick engine-materialized
   crud-fields never re-evaluate their error messages.
3. **`pageChildren` is written once per navigation** — cloning per change detection
   would feed the renderer fresh object references every cycle and loop
   re-materialization forever.
4. `withPageForm` skips props injection when `session()?.formGroup` exists; engine-managed
   trees resolve controls through the shared session group.

## Testing

Spec: `crud-wizard.component.spec.ts` (C1–C8) — step tokens, page-gating validity,
final submit data, invalid modal `ValidationError`, sectioned mode + reset, page
array/synthesis/clamping, `startPage`, and the theme contract. Run:

```bash
npm test -- --include="**/crud-wizard.component.spec.ts"
```

Stories: `src/lib/components/crud-wizard/crud-wizard.stories.ts`.

The active page number in the step indicator carries `aria-current="step"`.

## Hidden fields

`props.visibility.hidden === true` creates nothing (no component, control, column or `render` hook); authored `props.hidden` is read only by the legacy rule kept by AD-024: a field hidden on CREATE renders as read-only text outside CREATE (differs from upstream Variant-B, which renders an editable control).
With `includeHidden: true` the node is created visually hidden, validated and submitted; the `render`
hook stays skipped. Both flags are inherited by the subtree. Shared rule: `resolveDefinitionVisibility`
(`src/lib/shared/helpers.ts`). Spec: `src/lib/engine/visibility.spec.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-crud-wizard [theme]="{ host: 'custom-class' }">…</ngx-decaf-crud-wizard>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
