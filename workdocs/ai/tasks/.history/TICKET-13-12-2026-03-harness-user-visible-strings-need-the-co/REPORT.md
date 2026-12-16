# REPORT — TICKET-13-12-2026-03 (planner)

**Base commit:** db75b4e373b691c2ce7f0a00940b248763f15d0f
**Route:** ticket — open `workdocs/ai/artifacts/TICKET-13-12-2026-03-harness-user-visible-strings-need-the-co.md` is the source, not rewritten or duplicated.
**Playbook:** `small-fix` (`/home/demerson/.claude/skills/skt-teams/references/playbooks/small-fix.md`) — the playbook table has no documentation-only row; this is a one-file, evident-cause documentation defect with a cheap command proof and no one-way door.

## Reproduction / cause

Cause confirmed by reading `src/harness-ui/README.md:14-31` and scanning the harness-ui screens and
both library catalogs; the deterministic scan and broken/correct states are in `evidence/REPRO.md`
(output logged in `evidence/repro-before.log`). No live surface run was needed: the defect is stale
documentation text and a stale artifact pointer, not a rendered behaviour.

At base `db75b4e3`:

- `src/harness-ui/README.md:17-22` claims the library ships **895** upstream catalog keys and the
  screens render **141** consumer-owned keys, and points at the ticket artifact for the exact list.
- `src/lib/i18n/data/{en,pt}.json` ship **1066** `harness.*` leaf keys each: the 1065 upstream
  keys plus the library-owned `harness.evals.loading`.
- Non-spec `harness.*` literals under `src/harness-ui/**` absent from both catalogs number **145**
  (19 dynamic prefixes ending in `.`): the ticket's 141 plus `harness.memory.skills.blocker.`,
  `harness.sessionPanel.activities`, `harness.workspaces.activity.state.` and
  `harness.workspaces.preview` added by the 1.6.0 sync.
- The README lists only 1/145 (`harness.board.status.` via its `harness.board.status.*` example);
  the artifact reference becomes a dead path once the ticket is archived on close.

Not already resolved: the README contract section exists but its counts, list coverage and artifact
pointer are wrong at HEAD.

## Decision

Narrowest layer: **`src/harness-ui/README.md` only** — make the "Catalog contract
(consumer-supplied strings)" section self-contained and current:

- State the shipped catalog size accurately: 1066 `harness.*` keys in `src/lib/i18n/data/{en,pt}.json`
  = 1065 upstream keys + one local key, `harness.evals.loading`.
- List all **145** consumer-owned keys explicitly (sorted, one per line in a fenced block), and state
  that the 19 keys ending in `.` are dynamic prefixes whose every suffix the app can produce is the
  consumer's (`harness.board.status.<status>` example).
- Document the derivation rule: non-spec `harness.*` string literals under `src/harness-ui/**` minus
  the leaf keys of `src/lib/i18n/data/en.json` (both locales share the same key set).
- Remove the pointer to `workdocs/ai/artifacts/TICKET-13-12-2026-03…md` so the README does not
  break when the ticket is archived.
- Keep the existing rules unchanged: no invented copy in the library catalogs; temporary uncommitted
  stories only; `relativeTime` falls back to `—` for a non-finite `updatedAt`.

One obvious shape — no proposals subagent. No code, catalog, spec or story change; the ticket
artifact is not edited (the orchestrator archives it).

DECISION FLAGGED FOR REVIEW: resolve the ticket as a self-contained documentation update in
`src/harness-ui/README.md` with the current 145-key list and 1066-key catalog count vs keeping the
ticket open until the external consuming harness app ships the keys — no consumer-app copy exists in
this repository and inventing copy is forbidden by the ticket; the README is the library-side
deliverable named by the ticket contract ("Documented in the harness-ui component README(s)") and
its artifact pointer/counts (895/141) are stale after the 1.6.0 catalog sync. External consumer-app
work remains outside this repository's scope.

## Files to change

- src/harness-ui/README.md

The list guides, it does not restrict: a file changed outside it is recorded in `REPORT.md` as
`DECISION FLAGGED FOR REVIEW` with the path and why. Never touch `src/lib/i18n/data/*`, `dist/`,
`www/`, `node_modules/`, `.angular/`, the source ticket artifact, or another task's files.

## Parallel run / overlap

Can run in parallel with the two sibling doc-only tasks: disjoint files.

- This task: `src/harness-ui/README.md`.
- Sibling `TICKET-16-12-2026-01`: add-properties README (`src/lib/components/add-properties/README.md`
  and possibly neighbor component READMEs).
- Sibling `TICKET-16-12-2026-02`: `workdocs/ai/skills/decaf-angular-consumer/references/library-gaps.md`.

No shared mutable state. One implementer, one sequential slice, one commit; implementers share the
checkout and commit only their own paths (`git add <paths>` then `git commit -- <paths>`), never
`git add -A`.

## Baseline gates (measured at db75b4e373b691c2ce7f0a00940b248763f15d0f)

- Scoped tests (harness-ui catalog guards):
  `npm run test:fast -- --include='harness-ui/ai/i18n.spec.ts' --include='harness-ui/workflow/i18n.spec.ts'`
  — 2 files, 14/14 tests passed, exit 0, 44.95 s. Log: `evidence/baseline-test.log`.
- Typecheck: `npx tsc -p tsconfig.lib.json --noEmit` — exit 0 (7.05 s);
  `npx tsc -p tsconfig.spec.json --noEmit` — exit 0 (14.00 s);
  `npx tsc -p tsconfig.app.json --noEmit` — exit 0 (5.55 s). Logs:
  `evidence/baseline-tsc-lib.log`, `evidence/baseline-tsc-spec.log`, `evidence/baseline-tsc-app.log`.
- Lint: `rtk proxy npm run lint` — exit 0, `All files pass linting.` (15.18 s). Log:
  `evidence/baseline-lint.log`.
- Proof: `evidence/REPRO.md` scan command (`evidence/repro-before.log`) — base prints `missing keys:
  145`, `missing from README: 144`, `artifact pointer in README: true`; after the edit it must
  print `missing keys: 145`, `missing from README: 0`, `artifact pointer in README: false`.
- Full suite, builds, Storybook and docs not run: documentation-only local change (flow gate rule).

## Complexity

- Score: 2
- Justification: one Markdown file, documentation-only, zero code/behaviour/API/catalog change, no
  one-way door; proof is one deterministic Node scan plus unchanged scoped gates.

## Tokens

- planner: not available (this harness exposes no per-run token counters)

## Resolution

Implemented per the planner's `## Decision`, at the named layer only:
`src/harness-ui/README.md`, "Catalog contract (consumer-supplied strings)" section. The rest
of the file is untouched.

**What changed** (`src/harness-ui/README.md:14-187`, commit `10bfa58`):

- Shipped-catalog claim corrected: the library ships **1066** `harness.*` leaf keys in
  `src/lib/i18n/data/{en,pt}.json` = 1065 upstream keys + the library-owned
  `harness.evals.loading` (stale 895/141 removed).
- All **145** consumer-owned keys listed explicitly, sorted alphabetically, one full key per
  line in a fenced `text` block. The list was generated programmatically with the derivation
  scan and spliced into the fenced block, so no key was hand-typed.
- The **19** keys ending in `.` are stated as dynamic prefixes — the consumer supplies every
  suffix the app can produce (e.g. `harness.board.status.` + the board status value); no
  suffix list invented or copied.
- Derivation rule documented: every non-spec `harness.*` string literal under
  `src/harness-ui/**` minus the leaf keys of `src/lib/i18n/data/en.json` (en and pt share the
  same key set).
- Pointer to `workdocs/ai/artifacts/TICKET-13-12-2026-03-…md` removed; the README stands alone.
- Existing rules kept verbatim: missing keys render as the raw key; never add invented copy to
  the library catalogs; never commit a story/page existing only to supply the strings;
  `relativeTime` falls back to `—` for a non-finite `updatedAt`, a render never shows `NaN`.
- No change to `src/lib/i18n/data/*`, `src/assets/i18n/*`, code, catalogs, specs or stories.

**No new test (playbook step 1)**: documentation-only change; the deterministic Node scan in
`evidence/REPRO.md` is the cheap independent proof and the flow's named check. A spec asserting
README prose would be a test of a Markdown file, not of behaviour — skipped per playbook ("no
cheap path → no new test, and say why"); the REPRO scan is the check.

**Proof output, before** (base `db75b4e3`; scan re-run this session, matches
`evidence/repro-before.log`):

```text
harness.* keys in en catalog: 1066
harness.* keys in pt catalog: 1066
missing keys: 145
dynamic prefixes: 19
missing from README: 144
artifact pointer in README: true
```

**Proof output, after** (`evidence/after-readme-scan.log`):

```text
harness.* keys in en catalog: 1066
harness.* keys in pt catalog: 1066
missing keys: 145
dynamic prefixes: 19
missing from README: 0
artifact pointer in README: false
```

**Gates** (run once at the end, foreground, one at a time; parallel-run wait executed before
the test command — clear immediately):

| Gate | Result | Duration |
| --- | --- | --- |
| Proof scan (after edit) → `evidence/after-readme-scan.log` | pass (`missing keys: 145`, `missing from README: 0`, `artifact pointer in README: false`) | <1 s |
| `npm run test:fast -- --include='harness-ui/ai/i18n.spec.ts' --include='harness-ui/workflow/i18n.spec.ts'` | pass — 2 files, 14/14 tests, exit 0 | 26.7 s |
| `npx tsc -p tsconfig.lib.json --noEmit` | pass, exit 0 | 4.8 s |
| `npx tsc -p tsconfig.spec.json --noEmit` | pass, exit 0 | 10.9 s |
| `npx tsc -p tsconfig.app.json --noEmit` | pass, exit 0 | 4.6 s |
| `rtk proxy npm run lint` | pass — `All files pass linting.` | 11.8 s |

Full suite, builds, Storybook, docs and dev server not run (gate rule; no screen change).

**Changed files**

- `src/harness-ui/README.md` — only implementation file, as planned.

**Deviations and incidents**

- Commit incident, corrected: the first commit attempt
  (`git add src/harness-ui/README.md && git commit -- src/harness-ui/README.md`) produced a
  commit that ALSO included the pre-staged `graphify-out/GRAPH_REPORT.md` and
  `graphify-out/graph.json` — the `-- <paths>` pathspec was not honored (consistent with the
  rtk hook rewriting `git commit`), violating the "commit only your own paths" rule. Corrected
  immediately in the same turn: `git reset --soft HEAD~1`, unstaged both `graphify-out` files,
  recommitted with only `src/harness-ui/README.md` (`10bfa58`, 1 file changed, 161 insertions,
  6 deletions), then restored the `graphify-out` files to their prior staged state. The
  intermediate commit existed locally only; nothing was pushed. If the orchestrator's
  closing tooling uses `git commit -- <paths>` through the same hook, verify the commit file
  list after each commit.
- During authoring, the key list was briefly hand-typed and mistranscribed twice; it was
  regenerated programmatically from the derivation scan and spliced into the fenced block, and
  the whole file was re-read afterwards. The committed list is machine-generated and verified
  by the after-scan (`missing from README: 0`).

**Flagged decisions**

- DECISION FLAGGED FOR REVIEW (commit mechanics, resolved): see the commit incident above —
  decided to rewrite my own just-created, unpushed commit rather than leave foreign staged
  files inside it; the alternative (leave `graphify-out` in the commit and flag it) would have
  mixed another flow's staged work into this task's commit.

**Frontend report**

- Reference Map: target `src/harness-ui/README.md:14-31` (the contract section, opened this
  run); analog — none (documentation-only task, no rendered screen); kit primitives used —
  none; styles/tokens inherited — none (no visual change); repository rules applied —
  `decaf-angular-testing` SKILL.md (validation chain, gate commands, "never build before
  testing"), `decaf-angular-consumer` SKILL.md (consumer i18n/catalog wording: library
  catalog stays library-owned, consumer keys stay with the consumer app); gaps — none.
- Deviations from the analog: none (no analog; section structure mirrors the planner Decision).
- Quality checklist: decoration — n/a (prose only); states/feedback — n/a; accessibility —
  n/a (Markdown file, no rendered UI).
- Visual verification: `not opened` — no browser was opened; the change is a Markdown file.
  The owner checks by reading
  [src/harness-ui/README.md](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/harness-ui/README.md)
  (the "Catalog contract (consumer-supplied strings)" section) — no URL to open.
- Kit findings worth a ticket: none.
- Flagged decisions: see above.

**Documented symbols**: none (no code changed; documentation-comment rule not triggered).

## Tokens

- implementer: not available (this harness exposes no per-run token counters)
