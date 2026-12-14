# Planner REPORT - TICKET-14-12-2026-05 (+ TICKET-14-12-2026-10, combined task)

**Base commit:** 38617a80 (session base per the dispatch; HEAD has since moved to `c54dca8f` with the TICKET-14-12-2026-04 tab commits only — `git diff 38617a80..HEAD -- src/lib/components/crud-field src/lib/components/crud-form src/lib/shared/interfaces.ts` is empty, so the base statement "no crud-field / crud-form change since 38617a80" holds. The tab commits are another task's work, never part of this task's diff.)

## Playbook

`feature.md` (new or changed behaviour; the proposed API changes are additive — writable options channel, new `ICrudFormButtons` entries — not a public-contract break).

## Outcome: owner approved the combined task

Owner answers (2026-12-14): (1) TICKET-05 + TICKET-14-12-2026-10 resolved in ONE task, ticket route; TICKET-06 stays out (its password-attribute point becomes a new PIN component later — nothing of 06 is in scope here). (2) The handler-controlled `disabled` applies to BOTH the main submit and the new second action. Prompts were written after these answers; the earlier grouping stop is superseded.

## Decision (proposals judged; combined 05+10 scope)

Three proposals from the delegated subagent in `evidence/PROPOSALS.md`, judged against the rubric (right boundary, blast radius, testability, smallest diff):

- **CHOSEN: P2 — at the boundary.** `crud-form` owns one writable field-options registry (`model()` map keyed by field name; value = options array OR `() => Promise<options>` resolver, covering the ticket's async-retrigger wording); `crud-field` joins by its own `name()` with the static `options` input as initial/fallback; the registry reference travels only through channels that already exist (definition props published by `publishDecoratedChildren` / session globals) — **no new DI token**. Second action = a `secondary` entry on `ICrudFormButtons`, dispatched through `submitEventEmit` like `handleDelete` (`crud-form.component.ts:444-452`), with its own `event` key, never `action()`. Disabled = ONE writable runtime registry on `crud-form` keyed by action ids, resolved as `runtime registry value OR config-derived value (boolean or context function) OR false` feeding BOTH submit and secondary — owner decision (c) holds by construction; `crud-form` resets the runtime registry on submit completion and on operation change; a disabled submit is a hard gate that never reaches `submit()`, keeping the `submitInvalidEvent` path untouched. Rejected alternatives: P1 (smallest diff but its own text admits the ticket's first sentence — a form-level handler feeding a mid-tree select — stays unsolved); P3 (engine-level session store + `ICrudFormAction` consolidation — largest blast radius, contract-suite obligation, over-engineering risk stated in its own cons; revisit only if a fourth handler-driven per-field need lands).
- Load-bearing contract called out for specs: join-by-name (collision of two fields with the same name, absent-name fallback, resolver invocation and re-trigger). The `disabled` function form is only as reactive as the registry write — a closure over a mutable external does not re-evaluate; documented contract, easy to misuse.
- TICKET-10's owner defaults are BINDING as written in that artifact: submit `primary`/`solid` (expand keeps `action() ? 'block' : 'default'`, label/icon as today); clear color `default` + fill `clear` — if the button input rejects `'default'`, omit `color` on clear instead (owner rule); delete `danger`/`solid`, label `common.delete`, default icon `trash` (confirm the exact Tabler sprite name against `src/lib/components/icon/icon.component.spec.ts` naming before implementing), icon at `start` unless `iconSlot` is `end`. When a prop is absent, today's rendering stays.
- `DECISION FLAGGED FOR REVIEW`: the second action renders in the CREATE/UPDATE button bar only (chosen) vs also in the READ/DELETE branch beside `delete` — a form-level second action is submit-like; the read/delete branch today exposes only clear/delete. Shown to the owner at close; flow continues.

## Throughput

- Blocking first steps: the `src/lib/shared/interfaces.ts` shape (delete + secondary entries, `expand`/`color`/`fill`, disabled forms, the field-options registry value type) lands before any component work — every slice derives from it.
- Independent workstreams: none in parallel — every slice shares `interfaces.ts` and one implementer runs the slices sequentially.
- Shared mutable state: `interfaces.ts` is the only shared file; it changes once in slice 1, later slices only consume.
- Smallest safe decomposition: one implementer, five sequential slices; extra implementers would serialize on `interfaces.ts` for no time gain.

## Complexity

- Score: 5
- Justification: 7 production files (6 confirmed + `crud-form/theme.ts` conditional), 0 one-way doors (additive API), two shared components with consumers outside the task (full-suite final gate), one load-bearing contract (join-by-name) needing explicit specs; fits a single builder budget.

## Baseline gates (measured 2026-12-14 at HEAD `c54dca8f`)

- Scoped specs, ONE call: `npm run test:fast -- --include='src/lib/components/crud-field/**/*.spec.ts' --include='src/lib/components/crud-form/**/*.spec.ts' --include='src/lib/components/crud-wizard/**/*.spec.ts' --include='src/lib/directives/form-field/**/*.spec.ts' --include='src/lib/engine/contract/crud-form-read-hook-contract.spec.ts' --include='src/lib/engine/contract/read-delete-no-form-group-contract.spec.ts'` → **6 files, 179/179 passed**, vitest 3.73s, wall ~25s. A log line `InternalError: No Component registered under input` appears inside a PASSING engine-contract test — present at base, not a baseline failure.
- `npm run lint` → clean (exit 0), **6m02s**.
- No dedicated typecheck script exists in `package.json`; type errors surface through the spec compile and the final full gate. (Repo rule: checks run through package.json scripts only.)
- Full-suite baseline deliberately not measured (resource rule: another session may be running the full suite; the full suite is this task's FINAL gate, not a baseline).

## Live scenario (reviewer reruns at head; evidence `review-head-*`)

Demo app dev server, port 8110 (reuse — `curl -s -o /dev/null -w '%{http_code}' http://localhost:8110/`; NEVER start a server). Demo screens: `/login-form` renders `ngx-decaf-crud-form` with `LoginForm` (`src/app/AppRoutes.ts:59-66`); a crud demo route with `FieldSetModel` and form props exists (`src/app/AppRoutes.ts:353-359`). If no existing page exercises a needed state, the implementer may add ONE minimal demo page under `src/app/pages/**` (route + menu entry) per the `decaf-angular-pages` skill — the demo app is the library's workbench. Walk:

1. No `buttons` config → submit renders `primary`/`solid` with the `action()`-based expand and today's label; clear renders fill `clear` + color `default` (the accepted look change).
2. A read/delete state → delete button renders `danger`/`solid`, label `common.delete`, trash icon; configured `buttons.delete.text`/`icon`/`iconSlot` override it.
3. `expand`/`color`/`fill` set on submit/clear/delete → each overrides its default.
4. A configured `secondary` action renders beside submit in the create/update bar; clicking it dispatches its own event key to the bound handler.
5. The handler disables submit and secondary through the runtime registry → both render disabled; a disabled submit click does nothing (no `submit()`), then the registry resets after submit completion / operation change.
6. The handler writes the field-options registry entry for a select field → the select's options change after the write; the resolver form re-triggers the load; a field with no registry entry keeps its static options.
7. Viewport below 576px → the three-button bar stacks in `column-reverse` order, no label wraps.

Pass: every state shows the expected value/visual; BEFORE and AFTER screenshot pairs cover the states (never committed).

## Tokens

- planner: not available

---
*(Implementer appends the completion report below this line, keeping every planner section unchanged — the score and the decision are never removed or changed.)*

## Implementer completion

Resumed after the previous run stopped on an API 429 at about 23:33. Slices 1–4 and the demo/story slice were already committed by it; this run reviewed them against the prompt (sound, kept), reviewed and finished the uncommitted demo-page change, and completed the remaining slice-5 work: the visual verification walk with AFTER evidence. Nothing committed by the previous run was redone or reverted.

Actual branch base: 20baab2a.

### Reference Map (every line a file opened this run)

- Target: `src/lib/components/crud-form/crud-form.component.ts` (button computeds 249–398, disabled registry 330–398, `handleSecondary` 629–632, publish 444–528), `crud-form.component.html` (four button sites 53–198), `crud-form.component.scss` (`.dcf-buttons-grid` 1–40), `src/lib/components/crud-field/crud-field.component.ts` (registry join 106–149, loader 280–298), `crud-field.component.html`, `src/lib/shared/interfaces.ts` (`ICrudFormButtons` 757–877, `ICrudFormSecondaryContext` 882–895, `CrudFormFieldOptions` 897–905), `src/app/pages/handler-forms/handler-forms.page.ts` + `.html`, `src/stories/crud-form.stories.ts`, `src/lib/components/crud-form/theme.ts`, `src/lib/components/crud-form/README.md`, `src/lib/components/crud-field/README.md`.
- Analog: the submit/clear icon pattern of commit `05ef0db1` (`crud-form.component.html:56-96` paired `@if` icon blocks, `crud-form.component.ts:190-273` per-button computeds) and the `handleDelete` dispatch (`crud-form.component.ts:611-619`) — copied for delete and secondary entries.
- Kit primitives used: `ngx-decaf-button` (`color`/`fill`/`expand`/`disabled` inputs), `ngx-decaf-icon`, `ngx-decaf-card`/`container`/`layout`; no new primitive, no new stylesheet.
- Styles/tokens inherited: `.dcf-buttons-grid` (flex, mobile `column-reverse`), `crudFormTheme.buttonsGrid`, button component's own color/fill maps. No hard-coded colors.
- Repository rules applied: `decaf-angular-component` (README/theme/analog), `decaf-angular-testing` (spec + gate rules), `decaf-angular-styling`, `decaf-angular-storybook`, global `angular`/`typescript`, project instructions Decisions (submit contract, theme contract), owner screenshot rule.
- Gaps: none blocking.

### Files (this task, all commits)

`src/lib/shared/interfaces.ts`; `src/lib/components/crud-form/` (component ts/html/spec, README); `src/lib/components/crud-field/` (component ts/html/spec, README); `src/stories/crud-form.stories.ts`; `src/app/AppRoutes.ts`, `src/app/pages/handler-forms/` (page ts/html/scss), `src/assets/i18n/en.json`, `pt.json`. The task folder `workdocs/ai/tasks/TICKET-14-12-2026-05-*/` stays uncommitted for the orchestrator (previous run's convention; the artifacts were never moved).

### Commits

Prior run (kept): `3d52761d` shared types; `39f04216` delete entry + per-button presentation; `46171a4e` secondary action + disabled registry; `5fdac709` crud-field registry join; `737f95b4` registry publication (definition props + session globals); `5ea61767` demo page + stories. Other sessions on this branch (`8adffd2b`, `4fe787f8` — TICKET-08) are NOT this task's.

This run: `0c188671` fix(app): the delete-only demo buttons config missed the required `ICrudFormButtons.submit` entry (the uncommitted `Pick<ICrudFormButtons,'delete'>` left by the 429 stop was NOT assignable to the `buttons` input — it does not compile), and the secondary form's submit label was a full catalog key composed under the crud-form locale, rendering the raw key on screen; the form now binds `locale: 'demo.handlerForms'` with the relative label `save`.

### Proofs (screenshots under `workdocs/ai/reports/TICKET-14-12-2026-05-shots/`, never committed)

BEFORE: the demo page is new in `5ea61767`, so it has no BEFORE of itself. The prior run left base-rendering BEFORE shots: `before-fieldset-create-wide.png`, `before-fieldset-create-390.png`, `before-fieldset-create-dark.png`, `before-login-form-wide.png`, plus `after-handler-forms-top-wide.png` (its only demo-page shot, taken before this run's fixes). This run's AFTER evidence (each proves one claim):

1. `wide-light-secondary-action-beside-submit.png` — configured `buttons.secondary` renders beside submit in the CREATE/UPDATE bar (Back / Save As Draft with start icon / Save primary-solid).
2. `wide-light-delete-defaults-danger-trash.png` — READ/DELETE branch defaults: Delete `danger`/`solid`, `common.delete` label, `trash` icon; clear inherits `default`/`clear`.
3. `wide-light-submit-clear-overrides.png` — per-button overrides: submit `warning`/`outline`, clear fill `light`.
4. `wide-light-delete-overrides.png` — delete overrides: color `warning`, icon `ti-trash-off` at `end`.
5. `wide-light-registry-disables-both-buttons.png` + eval — runtime `disabledRegistry` gates BOTH buttons (`disabled` on both inner buttons, overrides-form submit untouched); clicking the disabled submit leaves the badge at `—` (hard gate, `submit()` never runs); Release re-enables (eval `submitDisabled:false`).
6. `wide-light-registry-options-array-loaded.png` — array write: dropdown shows `Loaded East`/`Loaded West`.
7. `wide-light-resolver-first-write.png` + `wide-light-resolver-retrigger-second-write.png` — resolver write renders `Resolved 3`, a NEW function reference re-triggers it (`Resolved 4`).
8. `mobile-390-secondary-form-three-buttons-stacked.png` (+ `mobile-390-overrides-form-stacked.png`) — below 576px the three-button bar stacks `column-reverse` (submit 800 → secondary 852 → back 904), labels do not wrap (eval `wrapped:false`).
9. `dark-secondary-form-both-registries.png` (+ `dark-page-top-handler-forms.png`) — dark palette (`dcf-palette-dark` on `documentElement`, shot verified dark).
10. `keyboard-tab-focus-secondary-button.png` + eval — Tab reaches Name → Region → Back → Save As Draft → Save with `:focus-visible=true` (ring visible on Save); Enter on submit dispatches (`SubmitEvent` badge in `keyboard-enter-invalid-submit-badge.png`).

Live-scenario state 1 (submit/clear owner defaults with no buttons config) is not on the demo page (every demo form configures something); it is covered by the stories' `Default`/`Delete` stories and the spec's defaults cases. Stated, not silently skipped.

### Gates (final head `0c188671`, all green)

- `npm run test:app` (this run's only production change was `src/app`) — **57 files, 355/355 passed**, 16.89s vitest.
- Final full `npm run test:fast` (no includes) — **477 files, 7517 passed | 1 skipped | 1 todo, exit 0**, 108.03s vitest.
- `npm run lint` — first run was intercepted by the rtk wrapper and executed a DIFFERENT lint (raw eslint JSON over `.mjs`/`.storybook` files, false fatal parsing error; repo lesson/observation 83). Re-run through `rtk proxy` so the real script ran: `ng lint for-angular` — **All files pass linting, exit 0**.

### Flagged decisions

1. (Standing, planner's own) Secondary action renders in the CREATE/UPDATE bar only.
2. `ICrudFormButtons.submit` is required, so a delete-only config cannot be typed (`Pick<ICrudFormButtons,'delete'>` is not assignable to the `buttons` input). The demo passes `submit: {}`. DECISION FLAGGED FOR REVIEW: make `submit` optional (the submit button always renders with defaults regardless; the DELETE branch never renders it) vs keep it required and accept the placeholder entry — the interface reads cleaner optional, but that widens the planner-frozen slice-1 shape and was not taken.
3. Pre-existing (proved by the base BEFORE shot, not introduced or fixed here): the mobile `.dcf-buttons-grid` rules intend full-width buttons (host `width:100%`, inner `button { min-width:100% !important }` — computed `min-width` is `100%`), yet inner buttons render auto-width centered (65–155px) at 390px, on two- and three-button bars alike. Suggests a follow-up ticket; outside this task's edit scope.
4. The demo secondary form binds `[locale]="'demo.handlerForms'"` so `buttons.submit.label` composes a resolvable key (documented strip-prefix contract applies only to labels already carrying the crud-form locale).

### Quality checklist

- Anti-slop decoration: none added (verified — no gradients/eyebrows/meta strings).
- States and feedback: verified (disabled state renders semantics on both buttons; invalid-submit path is spec-proven; demo badge gives dispatch feedback).
- Accessibility: verified (accessible names via role locators — `Save as draft`=1, `Delete`=2, `Back`=4; focus-visible walk over all three buttons; icon is decorative with a text label). Contrast: not checked (only owner-accepted default changes; the button component's palette is untouched).
- Localization: demo strings in BOTH `en.json` and `pt.json` (verified present); no raw enum on screen.

### Tokens

- implementer: not available

STATUS: DONE
