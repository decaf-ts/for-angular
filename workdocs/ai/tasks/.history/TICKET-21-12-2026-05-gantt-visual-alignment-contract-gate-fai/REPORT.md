# REPORT — TICKET-21-12-2026-05 Gantt visual alignment contract gate fails on the renamed Event outputs

**Base commit:** `12f5f5e297f3dce155174fabac22b98bdd5a61ff` (branch `DECAF-26_control-size-tokens`).

## Playbook: bug-fix

Source artifact: `workdocs/ai/artifacts/TICKET-21-12-2026-05-gantt-visual-alignment-contract-gate-fai.md`
(open ticket is the source, not duplicated or rewritten). Playbook `bug-fix`: the gate is broken and
the change also archives the already-delivered spec folder, so it exceeds the small-fix 4-file
limit; no one-way door, no product behavior change, deterministic command proof.

## Hypotheses

- **H1 — stale `OUTPUTS` list in the gate (kept, confirmed).** `OUTPUTS` at
  `workdocs/ai/specs/features/gantt-visual-alignment/check-gantt-visual-alignment-contract.mjs:27-36`
  still lists the eight pre-rename names, while step 9 (`:277`) asserts them against
  `src/gantt/components/gantt/gantt.component.ts`. Commit `8a9559b8` renamed the eight outputs to
  the `Event` suffix on 2026-12-18 (`gantt.component.ts:390,395,400,405,410,415,420,425`). The
  `--contract` output names exactly those eight old outputs as removed.
- **H2 — component outputs missing altogether (dropped).** The component source still declares
  all eight `output<...>` members at the lines above; only their names changed.
- **H3 — gate regex or second check broken (dropped).** State mode exits 0; `--contract` reports
  only the eight output-name failures, no other contract failure. The regex
  `readonly ${output}\s*=\s*output<` matches the new `*Event` declarations once the list is updated.

Reproduction evidence: `evidence/REPRO.md`, logs `evidence/before-contract-run1.log`,
`evidence/before-contract-run2.log`, `evidence/before-state.log`. Two identical deterministic
runs at base; cross-checked against `gantt.component.ts` and `git show 8a9559b8`.

## Decision

**Chosen: P2 — fix at the gate boundary and archive the delivered spec folder in the same change.**

- Update the gate's `OUTPUTS` array to the eight renamed outputs
  (`taskSelectedEvent`, `taskEditRequestedEvent`, `taskDateChangedEvent`,
  `taskDateChangeRejectedEvent`, `taskProgressChangedEvent`,
  `taskProgressChangeRejectedEvent`, `modelIssuesChangeEvent`, `retryRequestedEvent`).
- Move `workdocs/ai/specs/features/gantt-visual-alignment/` to
  `workdocs/ai/specs/.history/gantt-visual-alignment/` per the spec archive rule (the spec's
  implementation, review and follow-up were delivered on 2026-12-16, and BUG-21-12-2026-07
  updated its gate today while it was still active).
- Make the gate's `SPEC` path resolve `workdocs/ai/specs/features/gantt-visual-alignment` first and
  `workdocs/ai/specs/.history/gantt-visual-alignment` second, following the POLICY "Archived gates"
  precedent, so both state and `--contract` modes stay green before and after the move.
- Update the gate's `@module` JSDoc path and summary for the new location/resolution; leave the
  archived spec's historical prose/files unchanged.

Rejected:

- **P1 (update `OUTPUTS` only, defer archival)** — smallest diff, but leaves the delivered spec
  active-looking against the archive rule and the ticket's explicit "then close/archive" step.
- **P3 (derive outputs from source / script-relative path / snapshot convention)** — removes the
  recurrence class but adds regex/snapshot fragility and a convention change to an archived gate,
  oversized for the one-line symptom.

DECISION FLAGGED FOR REVIEW: P2 (update `OUTPUTS` and archive the spec folder in the same change,
resolving `SPEC` from `features/` then `.history/`) vs P1 (update `OUTPUTS` only and defer the
archive) — the ticket asks for the gate fix and the archive; the gate was still active and
maintained today by BUG-21-12-2026-07, so updating its contract assertion before archiving keeps
the archived snapshot aligned with the current contract, but it touches archived content while
archiving (owner should confirm this reading of the archive policy).

The gate was maintained after the spec's 2026-12-16 delivery (contrast updates in `e981ba75f`,
`35fcf59c1`, `d271aacdb`), so it is not a frozen historical snapshot being rewritten; it is the
still-active gate being corrected and then archived.

## Files to change

- workdocs/ai/specs/.history/gantt-visual-alignment/check-gantt-visual-alignment-contract.mjs
- workdocs/ai/specs/.history/gantt-visual-alignment/plan.md
- workdocs/ai/specs/.history/gantt-visual-alignment/checks.md
- workdocs/ai/specs/.history/gantt-visual-alignment/REPORT.md
- workdocs/ai/specs/.history/gantt-visual-alignment/evidence/index.md
- workdocs/ai/specs/.history/gantt-visual-alignment/evidence/review.md

The folder move carries the two git-ignored prompt files (`IMPLEMENTER-PROMPT.md`,
`REVIEWER-PROMPT.md`) on disk; they are not committed.

## Throughput

Sequential, one implementer; no parallel slices or batches. The gate edit, folder move and commit
belong to one change so the archived snapshot and its path resolution land together.

## Baseline gates (at `12f5f5e2`, before the task)

- `node workdocs/ai/specs/features/gantt-visual-alignment/check-gantt-visual-alignment-contract.mjs`
  — exit 0, `check-gantt-visual-alignment-contract: spec artifacts present, state green`
  (`evidence/before-state.log`).
- `node workdocs/ai/specs/features/gantt-visual-alignment/check-gantt-visual-alignment-contract.mjs --contract`
  — exit 1, the eight `output <name> removed` failures above; no other contract failure
  (`evidence/before-contract-run1.log`, `evidence/before-contract-run2.log`).
- No `src/**`, package, config or test file changes; `npm run test:fast`, typecheck and lint do
  not read `workdocs/` and are not applicable to this task. The gate command is the proof.

## Complexity

2/10 — one `workdocs` gate script edited (eight-name list plus a path resolver and its JSDoc) and
one delivered spec folder moved; no product code, public API, schema, dependency or test change;
deterministic command proof.

## Regression test

not needed: the failure is a mechanical `node` gate command; the updated gate itself is the proof,
and no product code or behavior changes. No local test path targets the `workdocs` script.

## Implementation (implementer)

### What changed and why

- `workdocs/ai/specs/.history/gantt-visual-alignment/check-gantt-visual-alignment-contract.mjs`
  (moved from `workdocs/ai/specs/features/gantt-visual-alignment/`):
  - `OUTPUTS` updated to the eight renamed outputs: `taskSelectedEvent`,
    `taskEditRequestedEvent`, `taskDateChangedEvent`, `taskDateChangeRejectedEvent`,
    `taskProgressChangedEvent`, `taskProgressChangeRejectedEvent`, `modelIssuesChangeEvent`,
    `retryRequestedEvent`.
  - Added `SPEC_ROOTS` (`workdocs/ai/specs/features`, `workdocs/ai/specs/.history`) and the
    `resolveSpec(spec)` helper; `SPEC` now resolves `features/gantt-visual-alignment` first and
    `.history/gantt-visual-alignment` second (`POLICY.md`, "Archived gates").
  - `@module` path changed to the archived location; `@summary` updated to mention the `Event`
    output names and the two-root resolution; JSDoc added for `resolveSpec`.
- Folder moved to `workdocs/ai/specs/.history/gantt-visual-alignment/` via `git mv`; the five
  historical files (`plan.md`, `checks.md`, `REPORT.md`, `evidence/index.md`,
  `evidence/review.md`) are unchanged. The git-ignored `IMPLEMENTER-PROMPT.md` and
  `REVIEWER-PROMPT.md` came along on disk and are not committed.
- No file outside the listed paths was changed. No flagged decisions.

### Commits

- `d133998` — `DECAF-26 fix(gantt): update and archive the visual alignment contract gate`
  (TICKET-21-12-2026-05, `Status: in review`; no AI attribution line). Not pushed.

### Proof

Before (from `evidence/before-contract-run1.log`, base `12f5f5e2`):

```text
check-gantt-visual-alignment-contract: contract failed
  - contract: output taskSelected removed
  - contract: output taskEditRequested removed
  - contract: output taskDateChanged removed
  - contract: output taskDateChangeRejected removed
  - contract: output taskProgressChanged removed
  - contract: output taskProgressChangeRejected removed
  - contract: output modelIssuesChange removed
  - contract: output retryRequested removed
```

After (from `evidence/after-state.log`, `evidence/after-contract.log`, archived gate path, exit 0):

```text
check-gantt-visual-alignment-contract: spec artifacts present, state green
check-gantt-visual-alignment-contract: metrics, markers, slots, hour scale, locales, palette and contrast green, contract green
```

No `src/**`, package, config or test file changed; `npm run test:fast`, typecheck and lint do not
read `workdocs/` and are not applicable. No lint run. Dev server untouched. Regression test:
`not needed` per the planner; the gate command is the proof.

### Tokens

- implementer: not available
