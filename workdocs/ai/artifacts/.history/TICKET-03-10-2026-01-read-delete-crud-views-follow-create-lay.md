---
author: zcode/GLM-5.3-Flash
session: zcode-angular-2026-10-03-categories-popstate
date: 2026-10-03
resolved_by: "claude/sonnet-5.5"
resolved_session: "38b06d86-902d-44f8-a704-ff3e7bafca6b"
resolved_at: "2026-10-09"
resolution: "fixed"
resolution_note: "READ/DELETE already render the dcf-form-grid shell and wrap every field in ngx-decaf-list-item (wrapItems) before this work; the layout now also honors @uiorder(UIKeys.LAST) without a row by placing the child on the last row. Owner still checks DELETE and UPDATE in the browser."
---

## 1. Context

Found while fixing BUG-03-10-2026-01 (popstate empty list) in the ngx-form-service refactor branch, on 2026-10-03, while inspecting the read view of the Categories demo route (/Categories/read/2).

## 2. What is missing

The CRUD form's READ and DELETE views do not follow the same layout structure as CREATE/UPDATE. Today ([crud-form.component.html](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-form/crud-form.component.html)):

- CREATE/UPDATE render a `<form data-testid="crud-form" class="dcf-form-grid <operation>">` wrapping `ngx-decaf-layout` (children), helper text and the action buttons — a consistent grid layout.
- READ/DELETE fall into a bare `@else` branch: a `<section data-testid="crud-form">` with `ngx-decaf-layout [className]="''"` plus a buttons row. No grid class, no form shell, fields render as flat label/value pairs.

The request: in READ/DELETE the internal items must follow the CREATE-mode layout structure, and each internal item must use the library's `ngx-decaf-list-item` component ([list-item.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/list/list-item/list-item.component.ts), selector `ngx-decaf-list-item`, content projected via its `<ng-content />` at [list-item.component.html:197](file:///home/demerson/development/saaskit/angular/src/lib/components/list/list-item/list-item.component.html#L197)) with the field content projected inside it.

What is blocked: visual consistency of READ/DELETE views with the rest of the CRUD surface (grid alignment, card-like items per field, spacing parity).

## 3. Suggested fix / starting point

- [crud-form.component.html](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-form/crud-form.component.html) — unify the `@else` branch with the create/update branch's shell (same `dcf-form-grid` class grid, same helper-text and buttons structure; keep the delete-only button and the read-only buttons row differences).
- Wrap each rendered field item of the READ/DELETE layout in `ngx-decaf-list-item`, projecting the field content through its `<ng-content />` (check [list-item.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/list/list-item/list-item.component.ts) inputs/theme to decide which slots map: uid/title/info/description from the field label/value).
- Decide whether the projection happens in the crud-form/layout template or via the rendering engine's field definitions (a READ-mode field renderer) — prefer the engine-level definition if the fields are engine-materialized, so modal and page usages inherit it.
- Watch the `theme.ts` contract rule (project convention: theme files own class maps; specs must cover the theme contract).

## 4. Closing instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
