# Dashboard Child Form Session checks

Profile: light
Plan: `workdocs/ai/specs/dashboard-child-form-session/plan.md`

## Intent

7 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

## Checks

### S1 - fresh-session node provisions its form group · 1 file · ~6 KB · ~3k

**C1** - `renderNode` on an owner-less definition with children sets `session.formGroup` and registers the child controls (plan AC 1)
Proof: `npx ng test app --no-watch --include='**/NgxRenderingEngine.spec.ts' --filter='renderNode provisions form group'`

**C2** - A definition without children provisions no group (plan AC 2)
Proof: `npx ng test app --no-watch --include='**/NgxRenderingEngine.spec.ts' --filter='renderNode childless no group'`

**C3** - A supplied owner session keeps its own group untouched (plan AC 3)
Proof: `npx ng test app --no-watch --include='**/NgxRenderingEngine.spec.ts' --filter='renderNode keeps owner session group'`

### S2 - dashboard renders clean · 2 files · ~8 KB · ~3k

**C4** - The three existing DashboardPage specs pass with no `Cannot find control` error (plan AC 4)
Proof: `npx ng test app --no-watch --include='**/dashboard.page.spec.ts' --filter='C26|page card pattern|C27'`

**C5** - Each dashboard child crud-form owns a separate group holding its registered controls (plan AC 5)
Proof: `npx ng test app --no-watch --include='**/dashboard.page.spec.ts' --filter='child forms own registered controls'`

### S3 - no regression · 0 new files · ~0 KB · ~2k

**C6** - Model-source rendering is unchanged: engine, renderer, crud-form, DemoModel, login and wizard specs stay green (plan AC 6)
Proof: `npx ng test app --no-watch --include='**/DemoModel.spec.ts' --filter='CREATE form tree|binds each crud-field|disjoint form groups'`

**C7** - Full suite has zero failures against the 1468/3 baseline (plan AC 7)
Proof: `npm test`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| session ownership (2) | fresh session C1 · supplied owner C3 | - |
| definition shape (2) | with children C1 · without C2 | - |
| render paths (2) | definition path C1-C5 · model path C6 | - |
| dashboard child forms (2) | employee C5 · category C5 | - |

- Claims naming rendered state: C4, C5 - each crosses the component boundary

## Swept

- failure modes: C1 (owner-less definition no longer throws on missing controls)
- idempotency: C3 (an owner session keeps its group)
- authorization: n/a - no access boundary touched
- concurrency: n/a - synchronous engine path, no shared mutable state
- data lifecycle: n/a - session group destroyed with the session as before
- dependency failure: n/a - no external dependency
- state transitions: n/a - no state machine involved
- validation: C2 (childless definition provisions nothing)
- observability: C4 (no console `Cannot find control` error)

## Handoff

Under the budget - one builder, no ask: S1 ~3k + S2 ~3k + S3 ~2k = ~8k, all in `src/lib/engine/NgxRenderingEngine.ts` and its spec plus `src/app/pages/dashboard/dashboard.page.spec.ts`.

Implementer: codex, gpt-6-luna, effort medium (user choice 2026-10-06).

- **Boundary:** C1-C7 closed at `<sha>`
- **Settled mid-build:** <every clarification the user gave that did not become a Landing row or an edited check>
- **Abandoned:** <tried, discarded, and why>
