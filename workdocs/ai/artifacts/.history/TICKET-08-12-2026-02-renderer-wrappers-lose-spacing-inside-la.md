---
author: codex/gpt-6
session: 01a255c2-0823-7811-b7c7-83056b361d2f
date: 2026-12-08
resolved_by: "claude/opus-5.5"
resolved_session: "d4ee6d61-ec4b-4742-9691-eb94796fb4c6"
resolved_at: "2026-12-10"
resolution: "fixed"
---

# Renderer wrappers lose spacing inside layouts

## Found while

While resolving the logo sizing ticket on 2026-12-08.

## Missing behavior

[layout.component.scss](file:///home/demerson/development/saaskit/angular/src/lib/components/layout/layout.component.scss#L79) applies `margin-bottom: 0 !important` to every rendered direct `div` wrapper. The existing logo ticket says consumers need a forced margin utility to space the logo within a layout grid. Since the reset is outside the logo component, any rendered component with this wrapper shape is affected. The current workaround is consumer-level `mb-8!`.

Consumers need a layout-level way for their spacing to survive without a global override. Until then, consumers cannot rely on wrapper element margins in this layout. This remains separate from the logo API task.

## Suggested starting point

Trace the actual renderer wrapper and layout grid CSS. Scope the reset to the form case it serves, or add an explicit spacing contract. Cover last-child and multiple-child rows with tests.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.

## Resolution (2026-12-10)

Spacing now follows the grid contract `src/assets/theme/utils/grid.scss` (UIkit grid), one grid at a time:

- `layout.component.scss`: removed the global `ngx-decaf-renderer > * > div { margin-bottom: 0 !important }` reset (the
  ticket's rule), the descendant `ngx-decaf-col` margin/padding under crud-form/wizard collapse grids, the nested
  `.dcf-first-column` padding, the small-grid `> ngx-decaf-col` / `+ .dcf-grid-small` margins and the dead nested
  padding. Title and match rules now reach direct columns only. Dead overrides removed from `src/global.scss`.
- crud-form, fieldset (edit) and crud-wizard have a public `gap` input (`default | small | medium | large | none`,
  also read from model props; unset = `medium`). It maps to the grid preset (`FORM_LAYOUT_GRID_GAPS`) plus a
  per-value row-gap theme slot (`layoutRowGap`). Fieldset READ stays collapse. Section reuses the same input.
- Empty state: the idle spinner live region no longer reserves 32px and reports `aria-busy` only while refreshing.
- `/dashboard` is a lazy model route over `DashboardLayout` (gap declared in the model); the custom page was deleted.
- Regression spec: `layout.component.spec.ts` "keeps the margin a rendered component declares on its own root
  element (no global reset)" fails when the old reset is restored (checked).

Verification (package scripts, dev server stopped):

```
npm run lint      -> All files pass linting.
npm run build:lib -> EXIT=0
npm run test:fast -> Test Files 428 passed (428); Tests 6584 passed | 1 skipped | 1 todo (6586)
npm run test:app  -> Tests 346 passed (346)  (after updating the lazy-loader count in AppRoutes.spec.ts to 29)
```
