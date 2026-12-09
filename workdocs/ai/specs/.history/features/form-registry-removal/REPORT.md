# Form registry removal - execution report

## Execution

| Field | Result |
| --- | --- |
| Harness | Codex |
| Model | gpt-6-luna |
| Effort | medium |
| Profile | light |
| Duration | About 30 minutes, from first S1 proof at 13:17 UTC through final suite at 13:47 UTC on 2026-10-06 |
| Commits | S1: `ab84c64 test(forms): characterize form tree before registry removal` (committed by orchestrator). S2 remains uncommitted for orchestrator review. |

### Implementation feedback

- `RenderSession.formGroup` now carries the root form parent. `renderRequest` sets it before materialization and returns the same object as `result.formGroup`.
- `NgxFormService.addControlFromProps` now takes a `FormParent`. The static form registry and its create, alias, lookup, teardown, and dead control lookup methods are removed.
- Crud-fields resolve `session.formGroup` before `parentForm`. Crud-forms preserve own group → parent form → session group precedence. Wizard, fieldset, layout, renderer, and form directive no longer expose or forward form registry identifiers.
- Registry assertions were rewritten to assert group identity, caller-form preservation, and session cleanup. S1 characterization tests remain unchanged from `ab84c64`.
- Required component READMEs and renderer/component skill docs now describe session-carried form ownership. Fieldset and cron-selector READMEs and the services barrel comment were also updated because they still documented the removed input/mechanism.
- No plan deviation or new design decision. No decision flags remain.

### Proof results

Every proof command exited 0. Filtered test proofs each reported one test executed and passed.

| Proof | Result |
| --- | --- |
| C1 | PASS, exit 0 |
| C2 | PASS, exit 0 |
| C3 | PASS, exit 0 |
| C4 | PASS, exit 0 |
| C5 | PASS, exit 0 |
| C6 | PASS, exit 0 |
| C7 | PASS, exit 0 |
| C8 | PASS, exit 0 |
| C9 | PASS, exit 0 |
| C10 | PASS, exit 0 |
| C11 | PASS, exit 0 |
| C12 | PASS, exit 0 |
| C13 | PASS, exit 0 |
| C14 | PASS, exit 0; no forbidden identifier under `src/` |
| C15 | PASS, exit 0; only static form structure is the controls `WeakMap` |
| C16 | PASS, exit 0; lib, spec, and app TypeScript checks |
| C17 | PASS, exit 0; lint reported four warnings, none introduced by this change |
| C18 | PASS, exit 0; library build and Storybook build |
| C19 | PASS, exit 0; 1460 passed, the three baseline dashboard tests failed |

### Notes

- C19 also logged seven asynchronous `DashboardLayout.spec.ts` teardown errors (`document is not defined`). They did not produce additional failed tests; the three failures were exactly the baseline `dashboard.page.spec.ts` cases C26, page card pattern, and C27.
- Lint warnings: existing empty arrow in `page.component.ts`, existing empty arrow in `NgxRenderingEngine.ts`, and two existing warnings in `uidecorators/readers.ts` (unused disable and `any`).
- Storybook completed successfully while warning that the installed React package lacks `useSyncExternalStore`; this did not fail the build.
- Token usage is unavailable from the harness log.
- Orchestrator review and S2 commit remain pending. No user decision is needed before that review.

### Code review fix round · 2026-10-06

- Applied F1 parity correction: `DcfCrudFormComponent.initialize()` synchronously adopts the session group before base initialization; decorated children are still published only from the explicit form group or `parentForm`.
- Applied F2 parity correction: wizard initialization assigns only `parentForm`; engine-managed detection still uses `session.formGroup`.
- Ran Prettier on every changed file under `src/`; `git diff --check` is clean.
- Re-ran requested proofs: C1–C14, C16, C17, C19 all exited 0. C1–C13 each executed and passed one selected test. C14 found no removed identifier. C16 type checks passed. C17 lint exited 0 with four warnings: empty arrow in `page.component.ts`, empty arrow in `NgxRenderingEngine.ts`, and two existing warnings in `uidecorators/readers.ts`.
- C19: 1460 passed, 3 failed; only the three baseline dashboard failures. Same seven asynchronous `DashboardLayout.spec.ts` teardown errors appeared without additional failed tests.
- This round changed `crud-form.component.ts`, `crud-wizard.component.ts`, and `REPORT.md`; Prettier also normalized formatting in other already-changed `src` files. No plan deviation or further decision flag.
