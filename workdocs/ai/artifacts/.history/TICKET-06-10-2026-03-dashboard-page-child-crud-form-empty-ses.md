---
author: zcode/GLM-5.3-Flash
session: sess_08f0a149-9bff-40fd-96c0-23b10cf724ad
date: 2026-10-06
resolved_by: "claude/opus-5.5"
resolved_session: "e9513be8-b22c-46c9-b21d-0a96e9b4a273"
resolved_at: "2026-10-06"
resolution: "fixed"
---

# TICKET-06-10-2026-03 — DashboardPage child crud-forms render with empty session group; three specs fail

Type: TICKET (work deliberately deferred — not a bug fix request for now)

## Context

Found 2026-10-06 while running `npm run test:all` on branch `refs2_tailwindIntegration` to green-gate a commit. The suite is 1452/1455; the only failures are the three DashboardPage specs in `src/app/pages/dashboard/dashboard.page.spec.ts` (C26 grid widths, page-card pattern, C27 title gate).

Reproduce with:

```bash
npx ng test app --no-watch --include='**/dashboard.page.spec.ts'
```

Fails deterministically, also in isolation; confirmed pre-existing by stashing all working changes and re-running.

## Symptom and evidence

During the first change-detection pass the layout's child crud-forms throw:

```
Error: Cannot find control with name: 'id'
```

(then `'username'`, `'secret'`, `'name'`, `'description'`) from Angular's `FormControlName.setUpControl` — the render aborts and every DOM assertion in the three specs fails.

The page (`src/app/pages/dashboard/dashboard.page.ts`) binds `NgxRenderingEngine.instance().getDecorators(this.model, {})` children DIRECTLY onto `<ngx-decaf-layout [children]="...">` with NO session and NO formId (probed: layout formId undefined, session absent).

The layout's child definitions for `employee` (`@uichild UserModel`) and `category` (`@uichild CategoryModel`, operation CREATE) carry tag `ngx-decaf-crud-form` with the model as a class reference and NO children — the fields are only resolved inside the crud-form from the model input (async, post-first-CD).

`DcfCrudFormComponent.publishDecoratedChildren` (`src/lib/components/crud-form/crud-form.component.ts`, ~line 210) injects the engine-assigned session group into every field as `parentForm` on the sole `instanceof FormGroup` check; at that point the group has ZERO controls (the model leg has not registered them yet), so each field's `FormControlName` binds against a control-less group and Angular throws.

## Suggested starting points

Either layer, pick one after reading the renderer contract:

- `DcfCrudFormComponent.publishDecoratedChildren`: treat a zero-control engine-assigned group as not-yet-provisioned (match its own comment "The empty fallback must NEVER be injected — fields would bind to a control-less group and throw on materialization"), and re-publish decorated children once the model leg registers controls (a registry/effect hook, not ngOnChanges, which never fires again).
- Or the layout/renderer session contract: make `ngx-decaf-layout` create (or require) a session/formId so child crud-forms share one group whose controls are pre-registered through `NgxFormService.addControlFromProps`, the way the engine's own model leg does in `NgxRenderingEngine.prepareChildren`.

Note the working reference leg: model-source renderRequest pre-registers controls before materialization (`DemoModel.spec`'s `renderDemoForm` renders child forms without this throw). The dashboard-builder view mode (`src/lib/components/builders/dashboard`) renders through `@uimodel`/`@uilayout` decorated models and is NOT affected.

## Update 2026-10-06 (after the form registry removal)

`formId` and the form registry no longer exist: the render session carries the root form group (`session.formGroup`) and `DcfCrudFormComponent.initialize()` assigns it when `formGroup` is unset. The wording above ("NO session and NO formId", "registry hook") is historical. The three specs still fail identically (full suite 1468 passed / 3 failed). Which group each child crud-form binds to now is unverified; see `HANDOFF-06-10-2026-01-resolve-ticket-06-10-2026-03-dashboard-c.md`. Same error family as `BUG-01-10-2026-03-login-dashboard-cannot-find-control-console-errors.md` — close both together.

## Closing instruction

"The agent that resolves this MUST move this file to workdocs/ai/artifacts/.history/ in the same change that completes it."
