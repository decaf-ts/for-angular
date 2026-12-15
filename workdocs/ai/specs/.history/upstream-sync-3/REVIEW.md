# upstream-sync-3 REVIEW

Reviewer: the delegate reviewer itself (no further delegation). Branch `DECAF-26_mergingMaster`, spec base `26f0d9e0`, upstream READ-ONLY at `/home/demerson/development/_outros/for-angular`, range `c7b5fc90` (1.7.0) → `86296bb7` (SAA-4568) → `6183eb1e` (DECAF-895). The parallel tsoxos model-builder run (commits `6cb2ed30`, `e58a3a26`, `927fe6a1`, `1652ed10`, `8cb5c567`, `70f15628` + its uncommitted WIP) is ignored except where it touches this spec's proofs.

Note: `REVIEWER-PROMPT.md` does not exist (the planner died before writing it); the orchestrator replaced that step with REPORT/plan/checks + full diff + skills + proof re-runs, which is what was followed. The two-way audit follows the owner rule `_rules/upstream-sync-no-loss-no-regression.md` (nothing upstream is dropped; nothing local is rolled back).

## Method

1. Every static `PC` proof re-run from the repo root (deps, i18n, catalog, exports, howtouse, renames, no-test-lost, same, hygiene).
2. Mechanical two-way audit, per file, with a whitespace/quote/rename-normalizing comparator (`jest.`→`vi.`, `DecafTranslatePipe`→`DcfTranslatePipe`, trailing-comma and paren-wrapping tolerated): direction A compares upstream delta tokens (`c7b5fc90`→`6183eb1e`) against local HEAD; direction B compares local-work tokens (local BASE minus upstream OLD) against local HEAD. New studio files additionally byte-compared (`PC same`).
3. Full diff read of this spec's 9 commits (`81abdf5c`…`ac41807f`) on the spec paths, plus targeted reads of the new logic (file preview, canvas auto-load/scroll, provider credential validation).
4. All six baseline gates re-run, one at a time, after `build:lib`.

## Implementer claims verified

| Claim | Result |
| --- | --- |
| (a) `harness-file-preview.component.ts` reconstructed from consumers, not copied | CONFIRMED. `git log --all --diff-filter=A` upstream is empty — the file never existed upstream; consumers bind selector/inputs/`filePreviewKind`/`HarnessFilePreviewKind` exactly as the reconstruction declares; provenance header present and honest; interpolation is escaped (`{{ }}`, no `innerHTML`); catalog keys resolve; object URLs created guarded and revoked. |
| (b-2) canvas stage list `role="presentation"` vs upstream `role="list"` | CONFIRMED as declared: local line 241 with the explanatory HTML comment at 238 (upstream's own `li[role=button]` children break `aria-required-children`). |
| (b-3) workspaces spec editor→preview assertion | CONFIRMED: code-editor import/stub removed, the local title kept, assertion now reads `.harness-file-preview__text`, reason commented in the spec. |
| (b-4) bundle-isolation `./harness-ui` list drops `code-editor` | CONFIRMED: single line removed from the allowed cross-entry list; the bundle wall still holds (`tests/package/bundle-isolation.spec.ts` passed inside the full `test:fast` run). |

## Table A — nothing lost (upstream range → local HEAD)

24 files: 22 paths in `c7b5fc90..6183eb1e` + `package.json` + `package-lock.json` from `c7b5fc90` itself. 22 of 22 non-version files verified present; 2 version files verified by `PC deps`.

| File (24) | Upstream delta present locally? | Residual after normalization |
| --- | --- | --- |
| package.json, package-lock.json | YES — `PC deps` OK (1.7.0 root + `packages[""]`, every dependency section identical to BASE) | none |
| ai/types.ts | YES — canonical-compare identical modulo declared style | none |
| api/harness-api.service.ts | YES — canonical-compare identical modulo declared style | none |
| api/types.ts | YES — all 441 delta tokens present | JSDoc wording of `WorkspaceView`/`WorkspaceCreateValue` differs from upstream text (type surface identical) — local doc wording, non-blocking |
| projects page | YES — all 8 range `data-testid` additions present (form, name, key, description, branch, visibility, save, cancel) | none beyond preserved local a11y card (see Table B) |
| provider-manager | YES — all 511 delta tokens present | 6 trailing commas (prettier) |
| providers page | YES — all 185 delta tokens present | trailing commas only |
| public-api.ts | YES — `PC exports` OK; every upstream name present | export statements reordered (local grouping) |
| studio agent-hierarchy-graph.ts + .spec.ts (new) | YES — byte-identical, `PC same` OK | none |
| hierarchy page | YES — all 2238 delta tokens present | 1 comma + 1 semicolon |
| hierarchy page spec | YES — all 963 delta tokens present | 5 trailing commas |
| testing fake | YES — all delta tokens present | `jest.`→`vi.` (declared rename), JSDoc rewording, import reorder |
| block-palette | YES — all delta tokens present | 1 trailing comma |
| canvas | YES — all 2035 delta tokens present | declared `role="presentation"` divergence (b-2), paren wrapping |
| canvas spec | YES — all 979 delta tokens present | 1 escaped-quote style diff |
| files-tab | YES — all 610 delta tokens present | 1 trailing comma |
| session page | YES — all delta tokens present | trailing comma + interpolation parens |
| workspaces page | YES — all 1633 delta tokens present | editor removal is upstream content (adopted) |
| workspaces page spec | YES — no upstream delta in this file | none |
| en.json / pt.json | YES — `PC i18n`: every upstream-added key with the upstream value; spec commit `e9dc92ca` is pure additions (its 14 minus lines are comma/brace neighbors, zero key changes) | none from this spec (see Finding 1) |
| workdocs/5-HowToUse.md | YES — `PC howtouse` OK, all 191 delta tokens present | none |

Upstream `README.md` (25th changed path): excluded per plan (generated by `npm run docs`; its HowToUse rows are the ported source). Owner-accepted reason on record in plan.md.

**Table A result: 24/24 files ported, 0 unexplained losses.**

## Table B — nothing rolled back (local work at BASE → HEAD)

| File (20 with local work) | Local-work tokens at BASE | Lost at HEAD | Disposition |
| --- | --- | --- | --- |
| ai/types.ts, api/harness-api.service.ts, public-api.ts, provider-manager, canvas spec, agent-hierarchy files (new — no BASE state) | 0 | 0 | — |
| api/types.ts | 1452 | 0 | preserved |
| testing fake | 1591 | 0 | preserved |
| projects page | 2 | 1 | the lost token is the BASE template literal superseded by the merged template that KEEPS the local a11y card (native hit-area `<button>`, `aria-labelledby`, `aria-current`, eslint-disable comment verified in the markup at lines 197-207) — content preserved, token replaced |
| providers page | 3 | 2 | BASE template/style tokens reformatted (prettier); content identical modulo style (canon compare) |
| bundle-isolation spec | 137 | 0 | preserved |
| hierarchy page | 2 | 2 | template/style tokens reformatted; canonical delta = 2 chars |
| palette | 2 | 2 | reformatted; canonical delta = 1 comma |
| canvas | 2 | 2 | reformatted + declared role divergence |
| files-tab | 2 | 2 | reformatted; canonical delta = 1 comma |
| session page | 1 | 1 | reformatted; canonical delta = 5 punctuation chars |
| workspaces page | 3 | 3 | `DcfCodeEditorComponent` ×2 (upstream removed the editor — declared), template reformatted |
| workspaces page spec | 2 | 2 | `DcfCodeEditorComponent` ×2 — declared divergence (b-3) |
| en.json / pt.json | pure-addition commit verified hunk by hunk | 0 | preserved |
| 5-HowToUse.md | 301 | 0 | preserved |

Global: `PC no-test-lost` OK (no base title lost, `title-exceptions.txt` has zero rows, no added skip/only/todo/fails); `PC renames` OK; AGENTS.md and root README untouched; no screenshot or prompt file tracked by this spec's commits.

**Table B result: 0 unexplained rollbacks.**

## Gates (re-run, one at a time, 2026-12-15)

| Gate | Result |
| --- | --- |
| `npm run build:lib` | exit 0, zero warnings; `src/assets/core.css` restored (C17) |
| `npm run test:fast` | exit 1 with exactly the baseline: 481 files (480 passed, 1 failed), 7622 tests (7619 passed, 1 failed, 1 skipped, 1 todo); the failure is `renderer.component.spec.ts` REV-06 (`RendererSpecItemComponent2`, BUG-15-12-2026-02); files 481 > 480, tests 7622 > 7583 (C14) |
| `npm run test:app` | exit 1 with exactly the baseline: 12 failed / 343 passed, all ngx-providers boot-barrel `Model2` suffix failures of BUG-15-12-2026-02 (C15) |
| `rtk proxy npm run lint` | exit 0; warnings only in `src/lib/components/add-properties/add-properties.component.ts` (the parallel run's file, unchanged since BASE) (C16) |
| `npm run build:prod` | exit 0; `environment.ts` and `core.css` restored (C18) |
| `npm run storybook:build` | exit 0 (C19) |

Gates ran on the shared working tree with the parallel tsoxos run's uncommitted model-builder edits present; the 3-test delta over REPORT's count (7622 vs 7619) is consistent with that run's WIP, not this spec's files. No screenshot, Storybook dev server or dev-server verification, per the owner decision in plan.md.

## Findings

1. **Cross-run regression (belongs to the tsoxos run, surfaced here for the owner):** `PC i18n` fails at HEAD — tsoxos commit `927fe6a1` removed the BASE key `component.model_builder.errors.missing_list_prop` from both `en.json` and `pt.json`. This spec's catalog commit `e9dc92ca` is pure additions and never touched an existing key, so this spec's C2 proof holds per-commit; the HEAD-level failure is the other run's to fix (its ticket: `TICKET-15-12-2026-03`). REPORT's gate row "PC i18n OK" was true for the spec's own slices, but the final-state blanket row overstates: at `70f15628` the key is already gone.
2. `PC hygiene` flags are all outside this spec: the two `graphify-out` files carry the tsoxos run's committed regenerations (REPORT already flagged them); the third hit is this spec's own `REPORT.md` quoting the checker's word — self-referential false positive.
3. Non-blocking note: `api/types.ts` rewords the JSDoc of two range-added interfaces (`WorkspaceView`, `WorkspaceCreateValue`); the type surface is identical.
4. Carried from REPORT, worth the owner's attention outside this spec: the installed prettier CLI ignores its config (formatting during this port went through the prettier API).

## Verdict

The three-commit upstream range is fully ported (nothing lost), local work is fully preserved (nothing rolled back), all four one-way doors hold, every re-run proof and gate matches the expected state with only the documented baseline budget, and the reconstruction/divergence claims check out against the upstream tree.

VERDICT: APPROVED
