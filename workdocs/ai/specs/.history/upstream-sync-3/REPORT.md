# upstream-sync-3 REPORT

**Base commit:** 26f0d9e093a5b7b198be13b518aeffe7a400ec7e (branch `DECAF-26_mergingMaster`, clean tree)

**Approved** (in plan.md): 2026-12-15 - user: "Read the ai-memory page prompts/upstream-sync-3-planner.md … this message is my authorization." (team mode: plan review waived; verification is the team reviewer's)

## Playbook: feature

## Decision

The shape has one obvious form: three-way merge of the upstream range against `65c74c42` (the previous port's target), byte content for the two new files, per `upstream-files.tsv`. No alternative shape exists worth a proposals round — a rewrite would violate the owner rule (`_rules/upstream-sync-no-loss-no-regression.md`) and a wholesale take would roll back local work (sync-2's HIGH-1). Per the playbooks README, "one obvious shape: skip the step and say so" — no proposals subagent ran.

## Throughput

- blocking first steps: S1 version and S2 catalogs land before any screen slice (every screen references catalog keys; the version is the release contract); S3 foundation before S4-S7 (the screens consume the new api/types/fake surface)
- independent workstreams: S4 (studio) and S5 (workflow) touch disjoint files and could run in parallel; one implementer runs them in sequence, so no parallel dispatch is needed
- shared mutable state: catalogs touched only by S2; testing fake only by S3; no cross-slice shared file after S3
- smallest safe decomposition: one implementer, 9 slices in order — the slices are file-disjoint and each ends in its checks.md proofs

## Complexity

- Score: 7
- Justification: 21 checks, 4 one-way doors, 23 files with ~7.6k upstream delta lines against heavily locally-diverged files (catalogs ~1293 local delta lines, providers page ~733, testing fake ~1050) — high/dense per the runner spec scale (multiple one-way doors, >15 checks), but still one builder with slice handoffs

## Baseline (planner, 2026-12-15, at `26f0d9e093a5b7b198be13b518aeffe7a400ec7e`)

| Gate | Result |
| --- | --- |
| `npm run build:lib` | exit 0, no warning; `src/assets/core.css` restored |
| `npm run test:fast` | exit 1 - 479 files passed, 1 failed (480); 7580 passed, 1 failed, 1 skipped, 1 todo (7583); failure: `renderer.component.spec.ts` REV-06 |
| `npm run test:app` | exit 1 - 56 files passed, 1 failed (57); 343 passed, 12 failed (355); failures: `ngx-providers.spec.ts` boot barrel |
| `rtk proxy npm run lint` | exit 0 - pre-existing warnings only |
| `npm run build:prod` | exit 0; generated files restored |
| `npm run storybook:build` | exit 0 |

Baseline failures are pre-existing at the base commit and filed as [BUG-15-12-2026-02](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/artifacts/BUG-15-12-2026-02-component-class-names-get-numeric-suffix.md) (component class names get a numeric dedup suffix `2`, breaking name-identity contract specs; both suites, same signature). They are the expected-fail budget of this spec; the fix is out of scope.

## Planner notes

- Upstream checkout `/home/demerson/development/_outros/for-angular` is READ ONLY; the tsoxos model-builder commits of the range are excluded (owner ticket `TICKET-15-12-2026-03`).
- The planner authored `BUG-15-12-2026-02` itself (no writing subagent) because the owner's planner prompt forbids delegation; the artifact content follows rules/artifacts.md and the filename came from the handoff path generator.
- `catalog-exceptions.txt` starts from upstream-sync-2's accumulated consumer-contract rows; the implementer appends rows for the new files citing `TICKET-13-12-2026-03`.
- `port-check.py` measures the Tiago-only range (OLD `c7b5fc90`, NEW `6183eb1e`): the tsoxos commits touched no file this spec ports, so OLD/NEW isolate the owner-scoped delta; `deps` asserts that no dependency moved (the range changes only the version).

PLANNER: DONE score=7

## Implementer (2026-12-15)

Authorized through the ai-memory page `prompts/upstream-sync-3-implementer.md`
(page_id `01a277f8-e0ab-7981-b515-d41e7d52ef54`, not truncated). Shared checkout
with the parallel tsoxos model-builder run throughout; every commit carried only
this spec's paths (`en.json`/`pt.json` staged by hunk, foreign model-builder key
edits left unstaged for their own run).

### Deviation: IMPLEMENTER-PROMPT.md absent

The dispatch page points at `IMPLEMENTER-PROMPT.md`, which the planner session
never wrote (it died mid-run before creating it; every other artifact of this
folder exists). The work was executed from `plan.md` + `checks.md` + the working
rules carried by the dispatch page itself (no delegation, caveman output, no
screenshots/dev server/Storybook, heavy gates one at a time, one commit per
slice, own paths only). Slice order, proofs and gates follow checks.md 1:1.

### Slices

| Slice | Commit | Proofs |
| --- | --- | --- |
| S1 version | `81abdf5c` | `PC deps` OK |
| S2 catalogs | `e9dc92ca` | `PC i18n` OK, `PC catalog` OK — 45 upstream-added keys per language; upstream value changes to EXISTING keys not adopted (`PC i18n` forbids: base keys must stay identical) |
| S3 foundation | `f2d128b5` | `PC same` (ai/types.ts, harness-api.service.ts) OK, `PC exports` OK, api spec 10/10 |
| S4 studio | `0cfc7d44` | graph+page specs 86/86, `PC titles studio` OK, `PC no-test-lost` OK |
| S5 workflow | `f86d291d` | canvas spec 87/87, `PC titles workflow` OK |
| S6 workspaces | `a42b54ac` | workspaces specs 92/92 |
| S7 providers/projects | `64fafed1` | providers+projects specs 165/165 |
| S8 docs | `273ceb65` | `PC howtouse` OK |
| S9 gates | `ac41807f` + final runs | see Gates below |

### Merge method

Every "both"-class file was compared against upstream `65c74c42` after
normalizing both sides to the local style (single quote, printWidth 120,
`DecafTranslatePipe`→`DcfTranslatePipe`, `jest.`→`vi.`). Result per file:
studio page/spec, workflow palette/canvas/spec, provider manager/providers
page, session page, files tab — **zero local logic delta** (differences were
formatting only), so upstream `6183eb1e` content was adopted with the local
style applied. The projects page carried one real local delta (the a11y card
button hit-area), preserved by hand-applying the upstream testid additions onto
it. The workspaces page carried one real local delta (the Dcf code-editor
rename) whose target upstream removed — the range replaced the editor with the
file preview — so NEW content was adopted unchanged.

### Upstream defect: harness-file-preview.component.ts

Upstream `6183eb1e` ships three consumers of
`src/harness-ui/workspaces/harness-file-preview.component.ts` (the public-api
export, the files tab and the workspaces page) but never committed the file
itself — `git log --diff-filter=A` is empty across all branches, the tree at
`6183eb1e` is clean, and HEAD equals `6183eb1e`. Their tree does not build on
its own. This port reconstructs the component from the consumers' contract
(selector `ngx-decaf-harness-file-preview`, inputs `path`/`kind`/`text`/
`imageUrl`, `filePreviewKind(path)`, `HarnessFilePreviewKind`); the extension
classification lists are our choice, not upstream content, and the provenance
is documented in the file header. `PC exports` passes against the upstream
name set because the export now resolves.

### Declared divergences from upstream content

1. `harness-file-preview.component.ts` — reconstructed, not upstream content
   (see above). New-file byte-parity holds only for the studio graph module and
   its spec (`PC same` verified).
2. `harness-workflow-canvas.component.ts` — the stage node list uses
   `role="presentation"` instead of upstream's `role="list"`: upstream's own
   `li[role=button]` children strip the required listitem children and failed
   both ported upstream accessibility titles here with axe
   `aria-required-children` (axe-core 4.14.1, identical helper and version as
   upstream). One HTML comment in the template records the reason.
3. `harness-workspaces-page.component.spec.ts` — the local title
   "navigates into a directory and opens a file into the editor surface" kept
   its title and intent; its assertion now reads the real preview text surface
   (`.harness-file-preview__text`) because upstream removed the editor. The
   editor stub swap was dropped from the TestBed setup for the same reason.
4. `tests/package/bundle-isolation.spec.ts` — `./harness-ui` allowed
   cross-entry list drops `@decaf-ts/for-angular/code-editor`: the packed FESM
   no longer imports it after the upstream editor removal (`ac41807f`).
5. Style adaptations on every merged file: local prettier format (single
   quote, ts printWidth 120), `DcfTranslatePipe`, `vi.fn`. These are the same
   declared renames the previous ports used.

### Vacuous title proofs

`PC titles` walks spec files changed in the OLD..NEW range. The range changed
exactly three spec files: studio graph spec, studio page spec, workflow canvas
spec. For `src/harness-ui/api/`, `src/harness-ui/testing/`,
`src/harness-ui/workspaces/` and `src/harness-ui/providers/` upstream changed
no spec file in this range, so those `PC titles` invocations fail vacuously
(`no upstream spec under [...]`, seen=0). Evidence:
`git -C <upstream> diff --name-only c7b5fc90 6183eb1e | grep '\.spec\.ts$'`
returns only the three files above. The substance of C4/C9/C10 (ported
behaviour covered by tests) is proven by the scoped suite runs recorded above;
C13's `no-test-lost` passes globally.

### catalog-exceptions.txt

No rows appended: `PC catalog` passes over the whole ported tree — every
literal `harness.*` reference added by the range resolves in en/pt with the S2
keys. (The planner note anticipated unresolvable keys; there are none.)

### Gates (final run, at `70f15628`+)

| Gate | Result |
| --- | --- |
| `npm run build:lib` | exit 0, zero warnings in captured log; `src/assets/core.css` restored |
| `npm run test:fast` | exit 1 — **481 files: 480 passed, 1 failed; 7619 tests: 7616 passed, 1 failed, 1 skipped, 1 todo**. The only failure is `renderer.component.spec.ts` REV-06 (`BUG-15-12-2026-02` baseline). Files 481 > 480 and tests 7619 > 7583 baseline |
| `npm run test:app` | exit 1 — 56 passed / 1 failed file; 343 passed / 12 failed = exactly the `ngx-providers` boot-barrel baseline budget of `BUG-15-12-2026-02`, no new failure |
| `rtk proxy npm run lint` | exit 0 — 7 warnings, all in `src/lib/components/add-properties/add-properties.component.ts`, a file unchanged since BASE (pre-existing; not this spec's lines) |
| `npm run build:prod` | exit 0; `src/environments/environment.ts` and `src/assets/core.css` restored |
| `npm run storybook:build` | exit 0 — completed successfully |
| `PC deps / i18n / catalog / exports / howtouse / renames / no-test-lost / titles studio workflow` | all OK |
| `PC hygiene` | partially failed for reasons outside this spec: AGENTS.md and root README unchanged ✓, no screenshot tracked ✓, no local-only prompt tracked ✓, zero `saaskit` references in this spec's added lines ✓ — but the parallel tsoxos run's commits `6cb2ed30`/`e58a3a26` landed regenerated `graphify-out/graph.json` + `GRAPH_REPORT.md` whose added lines contain `saaskit` paths. Shared-checkout discipline forbids touching their commit content; the two flagged files are theirs, not this spec's |

### Tooling note

The prettier CLI in this install ignores its options and config (verified
against the API: `prettier.format` honors `singleQuote`, the CLI prints the
input unchanged with any config or `--single-quote`). Formatting during this
spec ran through the prettier API with the repo `.prettierrc` (including
per-extension overrides) instead. `npm run format` may be silently formatting
with defaults — worth an owner check outside this spec.

### Coverage of AC 16 (two-way audit, for the reviewer)

- Nothing lost: every file of the Tiago range (`upstream-files.tsv`, 24 rows)
  is ported above; the 25th changed upstream path (`README.md`) is excluded by
  plan.md (generated). The reconstructed file-preview component backs the
  export the range added.
- Nothing rolled back: `PC no-test-lost` green over the whole tree; local
  deltas found and preserved (projects a11y card); existing catalog keys
  byte-identical to BASE (`PC i18n`); `AGENTS.md`/`README.md` untouched.

STATUS: DONE
