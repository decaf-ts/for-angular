---
generated_at: 2026-10-06T00:00:00Z
author: claude/sonnet-5.5
session: session_01Vi3DBgKJXttqCkCSjzNwXc
goal: "Resolve TICKET-06-10-2026-03 (dashboard page child crud-form Cannot find control errors); close both that ticket and BUG-01-10-2026-03 (same root cause). This is the only blocker keeping the full suite red (1468 passed, 3 failed — all in dashboard.page.spec.ts)."
resolved_by: "claude/opus-5.5"
resolved_session: "e9513be8-b22c-46c9-b21d-0a96e9b4a273"
resolved_at: "2026-10-06"
resolution: "fixed"
---

# Handoff — Dashboard CRUD Form Control Resolution

## Goal of next session

Resolve `TICKET-06-10-2026-03-dashboard-page-child-crud-form-empty-ses.md` by verifying which FormParent each child crud-form/field ends up bound to after the form-registry removal, and whether the control-not-found error disappears when the crud-form defers publishing children until the engine registers them, or if the layout must hand a session/formGroup. Close both the ticket and `BUG-01-10-2026-03-login-dashboard-cannot-find-control-console-errors.md` with the same root fix, then verify in the browser (all CRUD flows: list, create, update, delete; login variants; wizard and multiple-fieldset screens).

## State of play

**Done:**
- Form-registry removal: `formId`/`formRegistry` deleted; `session.formGroup` carries root FormParent (commits 26e9248–ab84c64)
- `NgxFormService.addControlFromProps(form: FormParent, props, parentProps)` refactored; public surface trimmed (f411b32)
- `NgxRenderingEngine.toItemDefinition` owns `@uilistmodel/@uilistprop` reading; WeakMap cache added (ba3a242)
- Lazy route model resolved via router `resolve.modelName`; page `modelLoader` removed (9b0509c)
- Form-only models default to CREATE when no operation given; LOGIN type leak fixed (25dd4c9)
- TICKET-04-10-2026-01/02/03 closed as obsolete (specs already pass)
- Full suite: 1468 passed / 3 failed (only dashboard.page.spec.ts C26–C27 control-not-found errors)

**In progress:**
- Dashboard page child crud-forms (employee, category) fail with "Cannot find control with name: 'id'" → 'username', 'secret', 'name', 'description'
- Root cause: ticket text stale (refers to `formId` which no longer exists); actual mechanism is `DcfCrudFormComponent` initialization and whether layout must supply a session/formGroup
- Working reference: `src/app/models/DemoModel.spec.ts` `renderDemoForm` renders child forms without this error

**Blocking:**
- User browser verification: /login, /Categories CRUD, wizard, multiple-fieldset screens (report URLs when ready; user verifies himself to save time)

## Open decisions

- Should `DcfCrudFormComponent` defer publishing children until the engine registers controls (Option A: engine-driven setup), or should the layout pass a session/formGroup to each child (Option B: layout-driven setup)? Compare with upstream for-angular before deciding (lesson L-075/L-082).
- Optional (owner decision pending): Move `NgxFormService.getFormData` type-coercion reading (`Metadata.type`) under the engine as `NgxRenderingEngine.propertyTypeOf(model, key)` to follow the decoration-reading rule.

## Skills to use

- `spec-lean` — workflow: plan.md (EARS), checks.md (proof commands), build and run the fix, independent Verifier
- `runner` — execute Codex gpt-6-luna via `codex exec resume <sessionId> --disable hooks -m gpt-6-luna -c model_reasoning_effort=medium -c approval_policy=never -c sandbox_mode=workspace-write`
- `learn` — record confirmed fixes and gotchas to `workdocs/ai/LESSONS.md`
- `decaf-angular-component` — if child crud-form changes needed; [workdocs/ai/skills/decaf-angular-component/SKILL.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-component/SKILL.md)
- `decaf-angular-renderer` — engine-side changes to child rendering; [workdocs/ai/skills/decaf-angular-renderer/SKILL.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/skills/decaf-angular-renderer/SKILL.md)

## Artifacts

- **Ticket:** [TICKET-06-10-2026-03-dashboard-page-child-crud-form-empty-ses.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-06-10-2026-03-dashboard-page-child-crud-form-empty-ses.md)
- **Bug:** [BUG-01-10-2026-03-login-dashboard-cannot-find-control-console-errors.md](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/BUG-01-10-2026-03-login-dashboard-cannot-find-control-console-errors.md)
- **Failing spec:** [src/app/pages/dashboard/dashboard.page.spec.ts](file:///home/demerson/development/saaskit/angular/src/app/pages/dashboard/dashboard.page.spec.ts) (C26, C27)
- **Working reference:** [src/app/models/DemoModel.spec.ts](file:///home/demerson/development/saaskit/angular/src/app/models/DemoModel.spec.ts) `renderDemoForm`
- **Dashboard page:** [src/app/pages/dashboard/dashboard.page.ts](file:///home/demerson/development/saaskit/angular/src/app/pages/dashboard/dashboard.page.ts)
- **Crud-form component:** [src/lib/components/crud-form/crud-form.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-form/crud-form.component.ts)
- **Upstream (read-only):** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`
- **Branch:** refs1_formServiceRefactor (all committed, tree clean)

---

**How to reproduce:** `npx ng test app --no-watch --include='**/dashboard.page.spec.ts'` → 3 failures in C26–C27.

**Process notes:** Spec-lean (plan + checks + Codex gpt-6-luna + Verifier), one fix at a time with regression checks between. Do not dispatch before user says "manda fazer". Decoration reading belongs to ENGINE; pages/directives/components ask the engine (lessons L-171/L-172). User verifies UI in browser; report URLs, no inline validation (lesson L-143).

## Debugging notes (verified this session)

**Unverified:** Which FormParent each child crud-form/field binds to post-registry removal, and whether deferring `publishDecoratedChildren` (option A) or layout-supplying session/formGroup (option B) removes the error. Probe before choosing; compare with upstream `/home/demerson/development/pdm/decaf/decaf-ts/for-angular` before engine workarounds (lessons L-075/L-082).

**Console logging:** Test runner swallows console.log; in a temporary spec collect values in an array and `throw new Error('OUT ' + JSON.stringify(out))`, grep the output, then delete the spec.

**Spec commands:** Only `npx ng test app --no-watch --include='<spec file glob>' --filter='<test name>'` (no vitest direct, no `-t`, never bare folder glob). Baseline: 1468 passed / 3 failed.

**Playwright headless:** Run from repo root with `node --input-type=module < script.mjs`; dev server on 4200 may be stale (restart with `npx ng serve app`; clear `.angular/cache` if edits ignored — lessons L-046/L-083).

**Codex sandbox:** Cannot write `.git`; tell it NOT to commit, you commit after review. Commit message starts with `TICKET-06-10-2026-03 - ...` and closes both artifacts with `python3 .../handoff/scripts/close_artifact.py <file> --resolution fixed --author <harness>/<model> --session <id>`.
