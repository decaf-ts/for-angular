---
author: claude/neutron[1m]
session: 5bdae952-c9a7-4c99-822c-fb942aa211b2
date: 2026-12-19
---

# BUG-19-12-2026-01: crud-form read mode wraps the fieldset in an interactive list item and offsets the title

## What was being done when it was found

2026-12-18 (local), reviewing the Products read page of the EW frontend
(`/home/demerson/development/pdm/pharmaledger/_ptp/ew-frontend-development`, branch
`newDecafAngular`, HEAD `f2434ad`) against the production 1.7.2 screen. The owner reported that
the Product fieldset reacts to hover (gray background and pointer cursor) and that its title is
misaligned with the fields.

## Symptom and evidence

### 1. Read/delete mode wraps every layout child in a clickable `ngx-decaf-list-item`

In create/update mode `ngx-decaf-crud-form` renders a `<form>`; for `read` and `delete` it takes
the `@else` render branch and passes `[wrapItems]="true"` to the layout:

- `src/lib/components/crud-form/crud-form.component.html:17` - `@if (operation() !== 'read' && operation() !== 'delete')` selects the form branch; the `@else` branch starts at line 127.
- `src/lib/components/crud-form/crud-form.component.html:136-154` - `<ngx-decaf-layout ... [wrapItems]="true" ...>` (line 146).
- `src/lib/components/layout/layout.component.html:58-59` - with `wrapItems()` each column child is wrapped in `<ngx-decaf-list-item [content]="itemContent" />`.

The wrapper is interactive because:

- `src/lib/components/list/list-item/list-item.component.ts:144` - `operations = input<CrudOperations[]>([OperationKeys.READ])`.
- `src/lib/components/list/list-item/list-item.component.ts:442-444` - `clickable()` is true when `operations` includes `READ`.
- `src/lib/components/list/list-item/list-item.component.ts:175` and `:182` - `button = true` and `lines = 'full'` defaults.
- `src/lib/components/list/list-item/list-item.component.html:11-17` - `[button]="clickable() ? button() : false"`, `[class.dcf-lines-full]` and the `(click)` handler calling `handleAction($event, operationsRead, ...)`.
- `src/assets/theme/overrides/ionic.scss:342-368` (lines 355-356) - `ion-item.dcf-list-item` sets `--background-hover: var(--dcf-color-gray-1); --background-hover-opacity: 1;` (and `--background-focused`/`--background-activated` at opacity 1). Ionic 9's `ion-item` shadow style (`node_modules/@ionic/core/dist/collection/components/item/item.md.css:171-178`) paints `--background-hover` on `.item-native::after`, so hovering over the Product fieldset paints gray-100 over the whole wrapper and the pointer cursor shows.
- `src/assets/theme/overrides/ionic.scss:370-374` - `.dcf-lines-full` adds the wrapper border; it doubles the bordered layout column frame (`src/lib/components/layout/layout.component.scss:9-23`).
- Clicking the wrapper emits `READ` via `handleAction` (`src/lib/components/list/list-item/list-item.component.ts:504-528`).

Production 1.7.2 has no such wrapper: `git show v1.7.2:src/lib/components/crud-form/crud-form.component.html`
and `git show v1.7.2:src/lib/components/layout/layout.component.html` contain no `wrapItems` and no
`ngx-decaf-list-item`.

Reproduction (EW frontend, Products route, read operation):

1. Open Products, open a product in read mode (`/products/read/<productCode>`).
2. Hover the Product fieldset box: the whole box gets a gray-100 overlay and the pointer cursor.
   The consumer's read-page screenshot is
   `workdocs/ai/reports/products-chrome-removed-2026-12-18/03-product-read.png`.
3. Click inside the fieldset: `ngx-decaf-list-item` emits a `READ` action for the wrapper.

### 2. Fieldset title offset by the `m-2` class

`src/lib/components/fieldset/fieldset.component.html:25-29` (create/update header) and
`src/lib/components/fieldset/fieldset.component.html:269-273` (read/delete header) pass
`className="text-base! font-semibold! m-2"` to `ngx-decaf-card-title`. `m-2` is Tailwind's
`margin: 0.5rem` (8px) on all sides, so the title starts 8px right of the fields below it (the
field labels sit at the fieldset content edge). `ngx-decaf-card-title` appends `className` to
its inner heading element (`src/lib/components/card/card.component.ts:117-135`). Production
1.7.2 (`git show v1.7.2:src/lib/components/fieldset/fieldset.component.html`) renders a plain
`.dcf-title` span with no margin.

## Impact

Every consumer of `ngx-decaf-crud-form` in read/delete mode gets a hover-highlighted, clickable
Ionic item around each layout child (spurious `READ` click emissions, misleading hover/cursor,
and an extra border on bordered layouts). Every fieldset header is offset by 8px relative to
its fields.

## What is blocked

Read/delete pages of consuming apps (EW Products, Batches, Leaflets and others) cannot look and
behave like the production reference until this is fixed in the library. The EW app carries a
CSS-only workaround in its `src/global.scss` (scoped to `ngx-decaf-crud-form` read/delete
layouts) until then.

## Suggested starting point

- `src/lib/components/crud-form/crud-form.component.html:146`: pass `[wrapItems]` only when the
  form branch needs it (`operation() !== 'read' && operation() !== 'delete'`, the same test as
  line 17), or have `src/lib/components/layout/layout.component.html:58-59` pass
  `[button]="false" [operations]="[]" [lines]="'none'"` to the wrapper list item so it carries
  no click, hover chrome or border. Confirm whether `wrapItems` is meant to keep the read-mode
  row gap; if not, dropping it in the read/delete branch is the narrowest fix.
- `src/lib/components/fieldset/fieldset.component.html:27` and `:271`: change `m-2` to `mb-2`
  (or remove the margin) so the title aligns with the field content edge as in 1.7.2.
- Extend the specs for `crud-form`, `layout`, `list-item` and `fieldset` to assert the
  read/delete wrapper state (not a button / not clickable) and the title class.

**The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in
the same change that completes it; in a team-mode session the orchestrator's closing
commit does it, after the reviewer approves.**
