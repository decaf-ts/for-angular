# PLANNER-RECHECK — TICKET-14-12-2026-11 (switch-driven sibling field visibility)

Re-check date: 2026-12-14. HEAD: `be29ebbf` (branch `DECAF-26_newForAngular`).
Original planning base: `20baab2a`. Scope: no source edits; only this task folder.

## What changed since planning

Between `20baab2a` and HEAD, the TICKET-14-12-2026-05+10 changes merged (closed in `5dc83ead`):
- `src/lib/components/crud-field/crud-field.component.ts` + `crud-field.component.html` +
  `crud-field.component.spec.ts` + `README.md`: field-options registry join (isHidden moved
  from `:288-290` to `:374-375`; README gained the registry bullet and gotcha 5).
- `src/lib/services/NgxFormService/NgxFormService.ts`: date-seed normalization in
  `getFormControl`/`seedDate` (+imports). `getFormData` itself is unchanged; line numbers
  shifted (`getFormData` now `:514-627`, simple-control fallthrough `:596`).
- `src/lib/components/crud-form/**`: secondary action, `disabledRegistry`, button
  customization, delete icon, `fieldOptions` registry (template button additions inside
  `#formBody`, lines 1-11 branch skeleton unchanged).
- `src/lib/shared/interfaces.ts` and the `demos/handlerForms` demo page
  (`src/app/pages/handler-forms/`, `AppRoutes.ts:370-373`).
None touches `visibility`, `NgxRenderingEngine.bindEvents`/`bindRegistries` (engine file
unchanged between base and HEAD), or the disabled-simple-control behavior of `getFormData`.
The ticket still applies; P1 + C1/C2/C3 still fits the new code. No new handler path was added
for field changes, so the plan merges with no conflict.

## Files updated in this folder

- `REPORT.md`
  - `**Base commit:**` `20baab2a` → `be29ebbf`.
  - Trace: `isHidden` `:288-290`/`:361-362` → `:374-375` (TICKET-05+10 merged); `hydrate`
    `:1348-1373` → `:1348-1379`; `bindRegistries` `:1518-1539` → `:1518-1558` (call site `:986`);
    `session` input `:79-88` → `:76-85`; `getFormData` `:505-600` → `:514-627` with hidden skip
    `:520`, disabled group/array arms `:521-542`, simple fallthrough `:596`.
  - Safety of the getFormData skip: removed the wrong citation `form.directive.ts:189,200` as
    `.disable()` calls (they are `.enable()` guards at HEAD; `form.directive.ts` has no
    `.disable()`); the only `.disable()` sites are `fieldset.component.ts:533,649` (FormGroup)
    and `NgxFormService.ts:744,757` (FormArray child group).
  - Ticket-still-applies (F5): updated to the merged TICKET-05+10 commit range and re-verified
    at HEAD (`visibility` still `input()` at `base.directive.ts:74`; `getFormData` still
    includes a disabled simple FormControl at `:596`).
  - Decision: typed value KEPT is now recorded as the owner decision of 2026-12-14 (not
    flagged); added the other owner decisions (`visibility` is `model()` in every case;
    automatic `showWhen`/`hiddenWhen` binding out of scope). Dual-key resolution remains
    `DECISION FLAGGED FOR REVIEW` unchanged. P1 chosen shape unchanged.
  - Throughput: removed the stale concurrent-editor note; HEAD contains TICKET-05+10.
  - Live scenario: clarified the demo route is a lazy route model mounted directly through the
    default page (like `/handlers/property`), no custom page component required.
  - Complexity: file count corrected to **8 production files** (3 shared lib + demo model +
    handler + `AppRoutes.ts` + `en.json` + `pt.json`) plus 1 README doc; score stays **5**.
  - Merge cleanliness: now describes the merged TICKET-05+10 state (different files/sections;
    new handler-forms demo is a different route/files).
  - Added `planner-recheck: not available` under `## Tokens`.
- `IMPLEMENTER-PROMPT.md`
  - Line-number note and base commit `20baab2a` → `be29ebbf`; no live concurrent edits.
  - Slices: `hydrate` `:1348-1379`; `getFormData` `:596` / `:521-542` / hidden `:520`;
    `bindRegistries` `:1518-1558` plus call site `:986`.
  - Slice 4: README note about the merged registry bullet/gotcha 5; demo corrected to a lazy
    route model (no mandatory page component) with `AppRoutes.ts:408-441` (property
    `:418-423`, route-handlers `:424-432`).
  - ANALOG/FACTS slots: `AppRoutes.ts:408-441`, `RouteHandlersDemoHandler.ts:25-52`,
    `base.directive.ts:76-85` (`session` at `:85`), `NgxRenderingEngine.ts:1348-1379`,
    `:1518-1558`, `:985`/`:986`, `NgxFormService.ts:514-627` (`:520`, `:521-542`, `:596`).
  - Decision paragraph: only the dual-key decision remains flagged; typed value KEPT is the
    owner decision.
- `REVIEWER-PROMPT.md`
  - Read order includes `PLANNER-RECHECK.md`; task diff base `20baab2a` → `be29ebbf` and
    `**Base commit:**` updated; notes that `be29ebbf` already includes merged TICKET-05+10.
- `evidence/FINDINGS.md`
  - Header re-verified at HEAD `be29ebbf`; all updated line refs: `isHidden` `:374-375`;
    `bindRegistries` `:1518-1558`; root-handler demo `AppRoutes.ts:408-441`,
    `HandlersDemoModel.ts:32-41`; `findElement` `:603-616`; `session` `:76-85`;
    `getFormData` `:514-627` (`:520`, `:521-542`, `:596`, WeakMap stamp `:905`/`:920`);
    `.disable()` sites corrected (`fieldset.component.ts:533,649`, `NgxFormService.ts:744,757`;
    `form.directive.ts` has none); F5 git-log states updated.
- `evidence/PROPOSALS.md`
  - Header re-verified at HEAD `be29ebbf`; line refs updated: `hydrate` `:1348-1379`,
    `isHidden` `:374-375`, `getFormData` `:596` / `:521-542` / hidden `:520`,
    `bindRegistries` `:1518-1558`, crud-field change emit `:323-326`, route handler
    `AppRoutes.ts:430`, revert-data comment `:1497-1512`; merge/concurrency wording updated.
- `PLANNER-RECHECK.md` (this file).

## Decision status

No decision re-made. `DECISION FLAGGED FOR REVIEW`: dual-key resolution (unchanged: raw
`'changeEvent'` + `ComponentEventNames.Change`). Typed value KEPT resolved by owner decision
2026-12-14. P1 + C1/C2/C3 still fits HEAD (no engine dispatch changes since base).

## Overlap with TICKET-14-12-2026-06

**none.** 11 edits `src/lib/directives/base/base.directive.ts`, `src/lib/engine/**`
(NgxRenderingEngine + contract specs + visibility/NgxRenderingEngine specs),
`src/lib/services/NgxFormService/**`, `src/lib/components/crud-field/README.md`,
`src/app/**` demo files, `src/app/AppRoutes.ts`, `src/assets/i18n/{en,pt}.json`, and its task
folder. 06 edits `src/lib/components/crud-form/**`, `src/lib/directives/form-field/**`,
conditionally `src/stories/crud-field.stories.ts`, and its task folder. No shared file; safe to
run in parallel on one branch with `git commit -- <paths>`.

## Final score

**5** — unchanged. Justification updated: 8 production files + 1 README doc, 2 guarded one-way
doors (engine dispatch branch, getFormData skip), contract-spec obligation after an engine
change, full-suite gate (shared code).

STATUS: DONE
