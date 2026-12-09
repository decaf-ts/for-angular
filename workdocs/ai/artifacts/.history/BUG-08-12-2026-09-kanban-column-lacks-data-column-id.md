---
author: zcode (resolved)
date: 2026-12-08
---

# BUG-08-12-2026-09 - kanban column lacks data-column-id

## Symptom
`ngx-decaf-kanban-column` exposed its id only through the heading id, so upstream Playwright selectors (`[data-column-id]`) could not find a column.

## Root cause
Port omission: the upstream column section carries `data-column-id` and `data-column-title`; `kanban-column.component.html` did not.

## Fix
Added `[attr.data-column-id]="column().id"` and `[attr.data-column-title]="column().title"` on the group element (`ngx-decaf-card[role=group]`); README updated.

## Proof
`kanban-column.component.spec.ts` attribute test fails without the change, passes with it (7/7).
