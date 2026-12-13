---
resolved_by: "claude/deepseek"
resolved_session: "844da7a1-9f7a-4adc-b66b-6c88ec0d16e2"
resolved_at: "2026-12-12"
resolution: "fixed"
---

# BUG-12-12-2026-01 — select does not fill its column width

Reported by the owner: on the form-elements page (now a `dcf-grid`), a select inside a column
narrower than the page does not take 100% of the column width. Latent host-width gap, exposed by
the new flex layout.

## Symptom

`ngx-decaf-select` and `ngx-decaf-multi-select` shrink-wrap to their trigger content when placed
in a flex container (a `dcf-grid` cell / toolbar row): measured 183.2 px (select) and 157.8 px
(multi-select) inside a 300 px flex column, instead of 300 px. The form-elements page itself
measured filled at 1280 and 390 (field 527/527), so the defect does not show on the page as
shipped; it shows when the column is the narrower flex item.

## Cause

The custom elements are `display: inline` with no declared width. In a block parent the inner
block children happened to fill it; as a **flex item** the element is blockified with `width:
auto`, so it sized to its content. No host rule existed in
`src/lib/components/form-elements/select/` or `.../multi-select/`.

## Trigger (not a page-layout regression)

`23dd19e2` — "Make the dcf-grid attribute add the grid class and use the directive on two demo
pages" — moved the form-elements page onto the flex-based `dcf-grid` (`display: flex`). That is
the context that exposed the missing host width, not a regression of an earlier CSS-Grid layout:
the previous page had **no** Tailwind grid at all. The three renderers were direct children of the
card (`form-elements.page.scss` is empty), and the page measured filled before and after the
commit (527/527 at 1280, 310/310 at 390). The defect reproduces in a synthetic 300 px flex column.

## Fix

`src/lib/components/form-elements/select/select.component.scss` (new, wired through `styleUrl`)
and `src/lib/components/form-elements/multi-select/multi-select.component.scss` (new, same):

```scss
:host { display: block; }
:host:not([class*='w-']) { width: 100%; }
```

The `w-*` guard keeps explicit widths on the host working (charts/gantt toolbars use
`class="w-44"` / `w-56`).

## Proof

- Specs: `select.component.spec.ts` and `multi-select.component.spec.ts`, case `C-host`
  (fails before the style, passes after).
- Browser measurements: `workdocs/ai/reports/select-width-2026-12-12.md`.
