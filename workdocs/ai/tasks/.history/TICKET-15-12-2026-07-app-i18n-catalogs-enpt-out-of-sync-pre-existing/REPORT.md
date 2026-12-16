# REPORT — TICKET-15-12-2026-07 (planner)

**Base commit:** 4b79a90aa9eacbd0e2724f06d1514cedcaa6f87a
**Route:** ticket (open `workdocs/ai/artifacts/TICKET-15-12-2026-07-app-i18n-catalogs-enpt-out-of-sync-pre-existing.md` is the source, not duplicated or rewritten)
**Playbook:** `small-fix` (`/home/demerson/.claude/skills/skt-teams/references/playbooks/small-fix.md`)

## Reproduction / cause

Cause confirmed by reading both catalogs and all references in `src/`/`tests/`; the flattened key diff
at the base commit is recorded in `evidence/REPRO.md` (one run, no live app surface needed: the defect
is pure JSON key-set drift). Current counts: en `1499`, pt `1496`; 6 en-only keys and 3 pt-only keys.

## Decision

Narrowest layer: the two application catalog data files, `src/assets/i18n/en.json` and
`src/assets/i18n/pt.json` (app catalogs, never `src/lib/i18n/data/*.json`), plus one regression spec
beside them (`src/assets/i18n/catalogs.spec.ts`).

Per-key decisions from code references:

- `menu.features.models` — used by `src/app/AppRoutes.ts:194` (and `src/app/AppRoutes.spec.ts:161,221,251`).
  en has `"Models"` at `src/assets/i18n/en.json:46`; pt lacks it. **Add** to pt under `menu.features`:
  `"models": "Modelos"`.
- `menu.modelbuilder` (`en.json:119`), `menu.models` (`en.json:120`),
  `menu.medicationschedule` (`en.json:121`) — no references in code/tests. Live routes use
  `menu.model_builder` (`src/app/AppRoutes.ts:312`, exists in both) and `menu.features.kanban` /
  `menu.features.medicationSchedule` (exist in both). **Remove** from en.
- `model.medication_schedule.title` (`en.json:419-421`) — no references in code/tests;
  `model` is not a dynamically consumed translation namespace here. **Remove** the
  `medication_schedule` object (and its now-empty wrapper key) from en; pt never had it.
- `component.cron_selector.add_ocurrence` (`en.json:1166`) and
  `component.cron_selector.add_time` (`pt.json:1161`) — no references anywhere outside the catalogs.
  The cron builder uses `component.cron_builder.add_another` (in `src/lib/i18n/data/*.json`, both
  locales). **Remove** both legacy keys.
- `menu.kanban_model` (`pt.json:102`), `menu.medication_schedule` (`pt.json:110`) — no references in
  code/tests; routes use `menu.features.kanban` and `menu.features.medicationSchedule` (both exist in
  both catalogs). **Remove** from pt.

Result: both flattened key sets identical (1494 keys each). Regression guard: new spec
`src/assets/i18n/catalogs.spec.ts` flattens `en.json` and `pt.json` and asserts the sorted key arrays
are equal (fails at base with the 6/3 difference, passes after the edits).

### Flagged decisions

- DECISION FLAGGED FOR REVIEW: pt translation `"Modelos"` for `menu.features.models` vs `"Modelos de exemplo"` — en value is the short `"Models"` and sibling `menu.features` labels are short (`"Plano de medicação"`, `"Seletor de cron"`); `"Modelos"` matches the en label length and meaning.
- DECISION FLAGGED FOR REVIEW: removing the eight dead one-sided legacy keys vs adding translated counterparts — `rg` finds no references to any of them in `src/` or `tests/`; the live routes use the already-translated keys listed above. Removal keeps the catalogs lean and parity is restored without inventing copy for unused keys.

## Files to change

- src/assets/i18n/en.json
- src/assets/i18n/pt.json
- src/assets/i18n/catalogs.spec.ts

## Parallel run / overlap

Four other tasks run in this checkout. `BUG-15-12-2026-06` edits
`src/lib/i18n/data/en.json` and `src/lib/i18n/data/pt.json`; this task edits
`src/assets/i18n/en.json`, `src/assets/i18n/pt.json` and the new `src/assets/i18n/catalogs.spec.ts`.
**No file overlap** — disjoint files, safe in parallel. No other task edits the app catalogs or
`src/assets/i18n/catalogs.spec.ts`.

## Throughput

Sequential, one implementer, one slice (single commit including the spec). Safe to run in parallel
with the other four tasks because its files are disjoint; commit only its own paths
(`git add <paths>` / `git commit -- <paths>`), never `git add -A`.

## Baseline gates (at 4b79a90aa9eacbd0e2724f06d1514cedcaa6f87a)

- Lint: `rtk proxy npm run lint` — exit 0; 2 pre-existing unrelated warnings in
  `src/gen-ui/components/genui-node/genui-node.component.ts:110-111` (owned outside this task;
  no new lint warnings allowed). Log: `evidence/baseline-lint.log`.
- Typecheck: `npx tsc -p tsconfig.spec.json --noEmit` — exit 0; `npx tsc -p tsconfig.app.json --noEmit`
  — exit 0. Logs: `evidence/baseline-tsc-spec.log`, `evidence/baseline-tsc-app.log`.
- Scoped tests (catalog consumers): `npm run test:fast -- --include='lib/i18n/Loader.spec.ts' --include='lib/pipes/safe-html/inner-html.audit.spec.ts' --include='lib/directives/form-field/form-field.directive.spec.ts'`
  — 3 files, 80/80 passed, 6.69 s. Log: `evidence/baseline-test.log`.
- No existing spec covers `src/assets/i18n` key parity; the new `catalogs.spec.ts` is the red/green proof.
- Full suite not run (local data change; flow gate rule).

## Tokens

- planner: not available (this harness exposes no per-run token counters)

## Complexity

- Score: 2
- Justification: 2 JSON catalogs plus 1 new spec, 0 one-way doors, known cause from a deterministic key-set diff, tiny regression risk; isolated from parallel tasks.

## Resolution

Status: resolved, pending review (commit below).

- Changed `src/assets/i18n/en.json`: removed `menu.modelbuilder`, `menu.models`, `menu.medicationschedule`, `model.medication_schedule`, `component.cron_selector.add_ocurrence`.
- Changed `src/assets/i18n/pt.json`: added `menu.features.models` = `Modelos`; removed `menu.kanban_model`, `menu.medication_schedule`, `component.cron_selector.add_time`.
- Created `src/assets/i18n/catalogs.spec.ts`: flattens en/pt, asserts sorted key sets equal.
- Red (before catalog edits, spec compiled after BUG-15-12-2026-05 landed in d1103c78): `AssertionError: expected [ 'Category.create', …(1498) ] to deeply equal [ 'Category.create', …(1495) ]`, diff shows `add_time`/`add_ocurrence` and `menu.features.models`/`menu.kanban_model` drift.
- Green: JSON parse check en 1494 / pt 1494, equal true. Scoped run `npm run test:fast -- --include='assets/i18n/catalogs.spec.ts' --include='lib/i18n/Loader.spec.ts' --include='lib/pipes/safe-html/inner-html.audit.spec.ts' --include='lib/directives/form-field/form-field.directive.spec.ts'`: 4 files, 81/81 passed, exit 0.
- Gates: `npx tsc -p tsconfig.spec.json --noEmit` exit 0; `npx tsc -p tsconfig.app.json --noEmit` exit 0; `rtk proxy npm run lint` exit 0.
- Deviations: none. No `src/lib/i18n/data/*` touched.
- Flagged decisions: the two planner flags stand (pt `Modelos` wording; removal of dead keys vs translating them).
- Browser: not opened (no en-visible change; owner may spot-check pt `menu.features.models`).
- Documented symbols: `flattenKeys` (new, doc comment in catalogs.spec.ts).

## Tokens

- implementer: not available (this harness exposes no per-run token counters)
