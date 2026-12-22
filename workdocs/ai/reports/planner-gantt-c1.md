# Planner report — C1 of archived TICKET-11-12-2026-04 (Gantt task detail panel)

**Route:** ticket (new `workdocs/ai/artifacts/TICKET-21-12-2026-06-gantt-task-detail-panel-to-model-driven.md`, written via handoff generator; source: archived TICKET-11-12-2026-04 C1 + survey D2 owner decision). **Playbook:** refactoring. **Decision:** P2 typed host boundary (handler/model own field change→commit→field-error contract; chart keeps controlled validation/commit), P1 footprint — internal `GanttTaskDetailModel` + `GanttTaskDetailHandler` in `src/gantt`, direct `ngx-decaf-date-picker`/`ngx-decaf-input` fields rendered through `ngx-decaf-renderer` `[model][definition][operation]`, rejection written to the field control (`errorPrefix: ''`, translated `detail_rejected`), crud-form buttons hidden with `buttons.clear: false` + `theme.buttonsGrid: 'hidden'`, no-op submit handler, `read` operation for read-only/disabled/locked tasks, milestone drops `end`, subtraction of the hand-written fields/alerts/signals/`fieldError` slot. **Files (guides, 10):** `src/gantt/components/gantt/gantt-task-detail.model.ts`, `gantt-task-detail.handler.ts`, `gantt-task-detail.spec.ts`, `gantt.component.html`, `gantt.component.ts`, `gantt.component.spec.ts`, `theme.ts`, `src/gantt/components/gantt/README.md`, `src/gantt/README.md`, `src/stories/gantt/gantt.stories.ts` (5 production files). **Score:** 6/10. **Commit shas:** none (planner commits nothing). **Pin:** existing detail-fields suite green at base `c4c629be` (gantt entry specs 4 files / 91 tests; story spec 1 file / 2 tests; tsc spec/lib and `rtk proxy npm run lint` exit 0; dev server 200). **Flow folder:** `workdocs/ai/tasks/TICKET-21-12-2026-06-gantt-task-detail-panel-to-model-driven/` (`REPORT.md`, `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, `evidence/`).

**Open owner questions (flagged decisions in `REPORT.md`):**
1. Submit/clear bar hidden with existing `theme: { buttonsGrid: 'hidden' }` + `buttons: { clear: false }` vs adding a supported `buttons.submit: false` / `showSubmitButton` input to crud-form (shared API change; chosen theme override).
2. Chart reached via typed host on the model instance (`session.model.detailHost`) vs static render-hook capture wording in the archived ticket (chosen per-instance, safe for two gantts on one page).
3. New model/handler kept internal (no `src/gantt/public-api.ts` export, no `build:lib`) vs exporting them.
4. Rejection errors per field (changed field only) vs old shared `detailDateError` clearing any date error on either date change (owner rule "error belongs to the field" → per field).
5. Editable detail form uses operation `create` vs `update` (no visible behavioural effect; submit hidden/no-op).

Planner tokens: not available.

STATUS: DONE
