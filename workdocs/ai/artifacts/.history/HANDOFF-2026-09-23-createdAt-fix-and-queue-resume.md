# Handoff — createdAt UPDATE fix, model-directive plan, queue resume

**Updated:** 2026-09-23
**Branch:** `refs#1_newEngine`
**Prior handoff:** `.agents/.handoffs/HANDOFF-2026-09-22-queue-and-design-type.md` (superseded — its
commit-by-topic and BUG-08/tsconfig items are done; do not re-read for those, only for standing
rules not repeated below)

## Goal of next session

Dispatch `PROMPT-ticket-04-crudfield.txt`, continue the `DcfModelDirective` port past the approved
plan (write `checks.md`, Build, Verify), then Round B and Round C per the queue below.

## Current state

| Gate | Result (last run) |
|---|---|
| `npx tsc -p tsconfig.spec.json --noEmit` | PASS |
| `npx tsc -p tsconfig.lib.json --noEmit` | PASS |
| `npx tsc -p tsconfig.app.json --noEmit` | PASS |
| `npx ng lint lib` | PASS |
| `npx ng test app --no-watch` | PASS — 79 files, 772 tests passed / 1 skipped (count fluctuated 772–775 across runs this session, no FAIL ever shown; not confirmed as a real issue, worth a second look if it recurs) |
| `npm run docs` | Not run, known-failing (BUG-22-09-2026-01) |

## Completed this session

1. Committed prior session's uncommitted work by topic — 7 commits, ending at `1538047` (see
   `git log` on this branch). Deleted consumed scratch files (`PROMPT-design-type-parity.txt`,
   `REPORT-design-type-parity.md`, `cleanup-syslog.txt`, `PROMPT-resolve-artifacts.md`).
2. Wrote and got user approval on `.specs/features/model-directive/plan.md` (via `spec-lean`): port
   upstream `NgxModelPageDirective` only (not `NgxPageDirective` — deferred) as `DcfModelDirective`,
   extending `DcfRepositoryDirective` (sibling reuse of `transactionBegin`/`transactionEnd`/
   `getModelConstrutor`/`repository`, matching `DcfListDirective`'s existing pattern). **`checks.md`
   not yet written — pick up spec-lean from there.**
3. Root-caused and fixed the UPDATE `createdAt` bug (see below). Two wrong fix attempts were tried,
   disproved via delegated browser verification (`codex exec`, `runner`-skill pattern), and reverted
   together in commit `0ba0f7c` with rationale.
4. Recorded the investigation durably in `workdocs/ai/project/instructions.md` (`## Gotchas` +
   `## Decisions`, 3 new rows: `escapeHtml`/readonly-field gotcha, audit-timestamp `hideOn`
   convention, third reference source registered).
5. Sent user the path to `PROMPT-ticket-04-crudfield.txt` — **not dispatched yet**.

## The createdAt bug — root cause and fix

UPDATE on `CategoryModel` (and `DemoModel` via nested `category`) failed:
`Failed to parse date... Invalid Date` + `ValidationError: createdAt - Timestamp is Mandatory`.

- **Root cause:** `NgxFormService.getFormData` (`src/lib/services/NgxFormService.ts`) has a
  `switch (props['type'])` whose `default` branch ran `escapeHtml(value)` on any field not typed
  `DATE`/`DATETIME_LOCAL`. `CategoryModel.createdAt` was a readonly `textarea` on UPDATE, so it fell
  into `default`; `escapeHtml`'s template-literal coercion called `Date.prototype.toString()`,
  producing a string the `@timestamp` setter's `dd/MM/yyyy HH:mm:ss:S` parser rejected. A
  `// TODO: dont send readonly fields?` comment already marked the spot.
- **Fix 1** (`fc6f0e9`, kept): `getFormData` now skips readonly controls entirely — general
  defense, not field-specific. Regression tests added in `NgxFormService.spec.ts`.
- **Fix 2** (`1538047`, kept): found the correct convention by reading a third, newly-registered
  reference codebase — `/home/demerson/development/pdm/pharmaledger/_ptp/workspace/toolkit`
  (`src/shared/models/fabric/HLFBaseModel.ts`). Pattern: `@hideOn(OperationKeys.CREATE,
  OperationKeys.UPDATE)` + explicit `readonly: true`, display-only via `uilistprop` on both ops, not
  just CREATE. Applied to `CategoryModel.createdAt`, spec updated.
- **Verified:** browser check after fix 1 alone showed Category UPDATE persisting for the first
  time across 4 rounds. Fix 2 landed after that round and was **not yet re-verified in browser** —
  user said to stop spending tokens on further DemoModel-focused verification.
- **Not audited:** whether other models/fields have the same latent bug (any `@timestamp`/`@date`
  hidden only on CREATE). `DemoModel`/`UserModel` confirmed to declare no own `createdAt`/`updatedAt`
  this session — not assumed, checked.

## Pending / next steps, in priority order

1. Dispatch `PROMPT-ticket-04-crudfield.txt` (repo root) per its own instructions.
2. `DcfModelDirective` port: `.specs/features/model-directive/plan.md` approved → write `checks.md`
   → Build → independent Verifier. Follow `spec-lean`'s own phase order, don't skip.
3. Round B: `PROMPT-lote-final.txt` — TICKET-22-09-2026-08 (ion-text→span), TICKET-22-09-2026-01
   (innerHTML, scope decision already recorded), TICKET-18-09-2026-01 reconcile, verify/archive
   `specs/features/migration-phase-3`.
4. Round C (last): `PROMPT-bug-01-docs.txt` — BUG-22-09-2026-01, `npm run docs` JSDoc errors.
5. Not yet in a round: BUG-22-09-2026-09, BUG-22-09-2026-10 (`list.directive` customSource).
6. Consider a sweep of other models for the same `hideOn`-only-on-CREATE timestamp bug (see above).

## Lesson candidates (ask user first, then `/dmc-learn` — do not record here)

1. A plausible root-cause theory not verified against actual source (assuming `Model` has `toJSON`
   without checking) survived multiple fix→verify cycles before being caught — grep/read the
   mechanism before writing "root cause" into a commit message.
2. When two upstream references (`for-angular`, `utils/src/frontend`) don't settle a decaf-ts
   model/decorator question, check the pharmaledger toolkit
   (`/home/demerson/development/pdm/pharmaledger/_ptp/workspace/toolkit`) for a confirmed pattern.

## Standing rules (unchanged from prior handoff)

- Validation chain: `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch`. Report `npm run docs` as "not run, known-failing" until BUG-01 is fixed.
- Read-only references: `for-angular`, `utils/src/frontend`, and now the pharmaledger toolkit — never modify.
- Stage by path; never `git add . / -A`; no push without asking; no AI co-author line.
- User owns concurrent uncommitted WIP: `src/lib/components/dropdown/`,
  `src/lib/components/primitives/image/*`, `src/app/pages/model/model.page.html`,
  `src/assets/theme/overrides/ionic.scss`, `src/lib/components/filter/filter.component.html`,
  `src/lib/components/list/list.component.*`, `src/lib/components/searchbar/*`,
  `src/lib/components/form-elements/radio/radio.component.scss` — do not touch or report as bugs.
- Code review of ported diffs: `code-reviewer` agent against upstream.
- UI work: delegated subagent invoking `frontend-design` + `angular` skills together.
