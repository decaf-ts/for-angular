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
  [handlers]="{ pageChange: onPageChange }"  <!-- optional page gate; see below -->
  (pageEvent)="onPage($event)"         <!-- completed page / shown page -->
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
  `.cancel`; `.saving` announces the page gate wait to screen readers.

### Page event (`pageEvent` output)

`pageEvent` is `output<ICrudWizardPageEvent>()` with payload `{ page, total, data, completed,
direction }`:

- `completed: true, direction: 'next'` — emitted when a valid page is completed by Next, before
  any move; `data` holds only that completed page's fields (read through
  `NgxFormService.getFormData`).
- `completed: false` — emitted when the page is shown after a move: `direction: 'next'` after a
  Next advance, `direction: 'back'` after Back; `data` holds only the newly shown page's fields.

`page` is one-based, `total` is the configured page count. The final `submitEvent` keeps its
name, moment and merged flat payload.

### Page gate (`pageChange` handler)

The optional way for a consumer to answer whether a completed page may change is the engine
`handlers` registry under the key `CRUD_WIZARD_PAGE_CHANGE_HANDLER` (`'pageChange'`):

- Template: `[handlers]="{ pageChange: (event) => boolean | void | Promise<boolean | void> }"`.
- Model-driven: `@uihandlers({ [CRUD_WIZARD_PAGE_CHANGE_HANDLER]: HandlerClass })` (engine resolves
  the class member named `pageChange`, else `handle`, unbound) or route `handlers`. The callback
  receives the completed `ICrudWizardPageEvent` and is called bound to the wizard.

Contract:

- Runs on each valid page completed by Next, including the last page before `submitEvent`.
- `false` or a rejection keeps the page and the typed data; `true`, `undefined`, or a promise
  resolving to either moves on (and emits `submitEvent` on the last page).
- Synchronous return keeps the move synchronous — no callback means the same synchronous
  behavior as before.
- While a promise is pending the wizard is busy: Next shows `ngx-decaf-spinner` (with the
  translated `.saving` label, announced through its `role="status"`) and is disabled, Back is
  disabled, further `handleNext`/`handleBack` calls are ignored, and the form carries
  `aria-busy="true"`. A rejection returns to the normal state and logs through the library logger
  (`this.log`); showing a message belongs to the consumer. A component destroyed while waiting
  ignores the settled answer.

### Actions between Back and Next (`wizardActions`)

In the paginated mode, any element marked with the `wizardActions` attribute is projected
directly into the button row between Back and Next (no wrapper element), on every page. The slot
exists only in the paginated mode: in the sectioned mode nothing is projected. With nothing
projected the row stays exactly as it was (Back and Next only). There is no input or theme slot
for it.

```html
<ngx-decaf-crud-wizard [pages]="3" [paginated]="true">
  <button wizardActions type="button" (click)="saveDraft()">Save draft</button>
  <button wizardActions type="button" (click)="preview()">Preview</button>
</ngx-decaf-crud-wizard>
```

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
5. **The page gate key is `pageChange`, not `pageEvent`** — putting the callback under the output
   key would also make the engine's node-event dispatch consume the `pageEvent` emission (the
   callback would run twice, with a different signature). Do not reuse the output name as the
   handler key.
6. **The busy guard lives in `handleNext`/`handleBack`, not only in the template** — a second
   click or programmatic call never runs the gate twice, and Back is off while a gate promise is
   pending.

## Testing

Spec: `crud-wizard.component.spec.ts` (C1–C8 plus "page events and page gate") — step tokens,
page-gating validity, final submit data, invalid modal `ValidationError`, sectioned mode +
reset, page array/synthesis/clamping, `startPage`, the theme contract, `pageEvent` per-page
data, gate false/promise/rejection/success, double click, destroy while waiting, final page,
synchronous no-callback path, the model-driven gate through the renderer and the projected `wizardActions` (between Back and Next on every page, absent in sectioned mode, row unchanged with nothing projected). Run:

```bash
npm run test:fast -- --include="**/crud-wizard.component.spec.ts"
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
