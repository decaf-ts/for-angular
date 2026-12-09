# Dashboard Child Form Session

## Problem

On `/dashboard`, the layout renders `@uichild` crud-forms (`employee`, `category`) and every field throws `Cannot find control with name: 'id'` (then `username`, `secret`, `name`, `description`). The render aborts, so three `DashboardPage` specs fail and the browser console shows the same errors on every load (TICKET-06-10-2026-03, BUG-01-10-2026-03).

Verified cause (probe on HEAD): the child definitions DO carry their field children (employee 4, category 3). The layout renders each child through `ngx-decaf-renderer [definition]` with no owner session and no parent form, which reaches `NgxRenderingEngine.renderNode` with a brand-new session whose `formGroup` is never provisioned. `prepareChildren` then skips `addControlFromProps` (`readonly || !session.formGroup`), so no control is registered. The crud-form falls back to an empty `FormGroup`, and each crud-field binds `formControlName` against it and throws. The model-source path (`renderRequest`) provisions `session.formGroup` before materializing, which is why `DemoModel.spec` and the login page work.

When this ships, a definition rendered without an owner session gets a provisioned form group, its field controls are registered, and the dashboard renders without console errors.

## Flow

1. layout -> `ngx-decaf-renderer [definition]` (exists) -> `engine.renderNode(def, ...)` (exists), no owner
2. NEW: in `renderNode`, when it creates a fresh session (no `ctx.session`) and the definition has children, set `session.formGroup = new FormGroup({})` before `materializeDefinition`
3. `materializeDefinition` -> `prepareChildren` registers controls via `NgxFormService.addControlFromProps` (exists, unchanged)
4. crud-form `initialize()` (exists) picks `session().formGroup`; crud-fields bind to a group that already holds their controls

`single module - NgxRenderingEngine.renderNode`

## Impact

| Front | What changes |
| --- | --- |
| domain | existing term: `session.formGroup` - until now set only by `renderRequest`; now also by `renderNode` for a fresh session. Who reads it: crud-form, crud-field, wizard, `prepareChildren` |
| stored data | nothing to migrate |

## Relations

None - no stored-data shape change

## Surface

None - no route or HTTP boundary

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| none - no new property, helper or ctx field; only the existing `session.formGroup` is filled | one `new FormGroup({})` line in `renderNode` | defer `publishDecoratedChildren` in crud-form: treats the symptom - without registered controls the deferred group stays empty forever. Layout creating a session: pushes engine ownership into a component (decoration-first rule: the engine owns it) |

- Nothing else in this change is hard to reverse

## Criteria

### S1: fresh-session node provisions its form group (P1)

**Acceptance Criteria**

1. WHEN `renderNode` creates a new session for a definition with children THEN the engine SHALL set `session.formGroup` to a `FormGroup` before registering children.
2. WHEN a definition has no children THEN `renderNode` SHALL NOT provision a group.
3. WHEN `ctx.session` is supplied THEN `renderNode` SHALL NOT replace that session's group.

**Independent test:** engine spec rendering an owner-less crud-form definition and asserting the group, its registered controls and the untouched owner-session case.

### S2: dashboard renders clean (P1)

**Acceptance Criteria**

4. WHEN `DashboardPage` renders THEN no `Cannot find control` error SHALL be raised and the three existing DashboardPage specs SHALL pass.
5. WHEN `DashboardPage` renders THEN the employee crud-form SHALL contain its registered controls (`id`, `username`, `secret`, `name`, `description`) and each crud-form SHALL own a separate group.

**Independent test:** run `dashboard.page.spec.ts` and assert control registration per child form.

### S3: no regression (P1)

**Acceptance Criteria**

6. The model-source path (`renderRequest`) SHALL behave unchanged: same group identity, same registered controls (DemoModel, login, crud-form specs stay green).
7. The full suite SHALL show no new failure against the 1468 passed / 3 failed baseline, and all 3 failures SHALL be gone.

**Independent test:** full `npm run test:all` plus the named regression specs.

## Out of scope

| Excluded | Why |
| --- | --- |
| crud-form deferral or empty-group guard | symptom layer; cause is the missing provisioning |
| layout/renderer session ownership redesign | larger contract change, not needed to fix |
| browser verification | the user verifies in the browser (lesson L-143); URLs listed in the report |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| each owner-less child form owns its own group | yes | two `@uichild` crud-forms are two forms | n |
| provision only when the definition has children | yes | nothing to register otherwise | n |
| implementer | recorded in checks.md Handoff | spec-fast question | n |

**Open questions:** none.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| dashboard screen | error state (console errors) | AC 4 |
| dashboard screen | empty/destructive | n/a - no such surface change |

## Sources

- `workdocs/ai/artifacts/TICKET-06-10-2026-03-dashboard-page-child-crud-form-empty-ses.md` and `BUG-01-10-2026-03-login-dashboard-cannot-find-control-console-errors.md` - close both with this fix.
- `src/lib/engine/NgxRenderingEngine.ts` `renderRequest` (provisioning reference) and `prepareChildren` (skip guard).
