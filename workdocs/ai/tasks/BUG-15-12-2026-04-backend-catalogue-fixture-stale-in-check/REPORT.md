**Base commit:** 6dab94c4e9c09377a862b97d164380aa41b5cf9f

## Playbook: small-fix

## Decision

- **Root cause:** the checked-in fixture is NOT stale. Installed `@decaf-ts/as-graph` and `GraphNodeBackendCatalogueKinds.ts` both hold the same 143 kinds. Merge commit `73499f29` normalized the fixture to single quotes (repo Prettier `singleQuote: true`), while `.github/scripts/check-graph-storybook-coverage.mjs` reads only double-quoted entries (`/"([^"]+)"/g`) and writes double-quoted entries. The reader parses zero kinds and reports all 143 backend kinds missing. The artifact's "132-kind stale snapshot" hypothesis is disproved.
- **Narrowest layer:** `.github/scripts/check-graph-storybook-coverage.mjs` owns the fixture format contract. The fix belongs there: make `readFixtureKinds()` accept both quote styles (or parse either) and make `renderFixture()` emit single quotes consistent with the repository's Prettier configuration. No fixture content change is needed. Update the script header's stale "132-kind snapshot" wording while there.
- **Proof:** `node .github/scripts/check-graph-storybook-coverage.mjs` exits 1 at base (broken state, see `evidence/REPRO.md`) and must exit 0 after the fix; the existing `GraphNodeBackendCatalogueCoverage` and `GraphNodeStoryCatalogueCoverage` specs stay green; lint stays green.
- **Proposals:** skipped — one obvious shape (a one-file script fix); no subagent used.
- **Test:** no existing test covers the `.mjs` script itself; `evidence/REPRO.md` is the check. A new spec is not required by `small-fix` when no cheap test path exists; do not add one outside the named file.

## Baseline gates

- `node .github/scripts/check-graph-storybook-coverage.mjs` — **FAIL** (exit 1): `backend catalogue kinds: 143`, `NODE_WORKFLOWS kinds: 143`, `FAIL: backend catalogue fixture is stale ... missing=[...143 kinds...] stale=[]`.
- `node --check .github/scripts/check-graph-storybook-coverage.mjs` — exit 0 (syntax valid).
- `npm run test:fast -- --include='diagrams/components/graph/catalog/GraphNodeBackendCatalogueCoverage.spec.ts' --include='diagrams/components/graph/catalog/GraphNodeStoryCatalogueCoverage.spec.ts'` — 2 files, 58 tests passed (4.08s).
- `rtk proxy npm run lint` — exit 0, all files pass linting.
- Typecheck: no `typecheck` script in `package.json`; the changed file is a Node `.mjs` script not covered by `tsconfig.*`. Not available.

## Throughput

One slice, sequential within the task. The single changed file `.github/scripts/check-graph-storybook-coverage.mjs` is disjoint from the other queue items, so it can run in parallel with them; the implementer stages and commits only its own path.

## Complexity

2 — one-file CI script fix (quote-insensitive fixture reader and Prettier-compatible writer), no one-way door, one command proof, no product code touched.

## Resolution

- **What changed, at which layer:** `.github/scripts/check-graph-storybook-coverage.mjs` only — the layer the Decision names as owner of the fixture format contract. `readFixtureKinds()` now accepts both single- and double-quoted fixture entries (`/'([^']+)'|"([^"]+)"/g`), so the Prettier-normalized single-quote fixture is parsed correctly; `renderFixture()` now emits single-quoted entries, matching the repository Prettier `singleQuote: true` so a formatting pass never rewrites the generated file; the header's stale "132-kind snapshot" wording was replaced with the layer-neutral wording. The fixture file itself was not touched (Decision: no content change needed).
- **How it meets `## Decision`:** reader quote-insensitive, writer Prettier-consistent, no fixture edit, header wording updated — exactly the narrowest-layer fix the Decision prescribes.
- **Proof before (verbatim):** the gate at the pre-fix checkout, matching `evidence/REPRO.md`:
  `FAIL: backend catalogue fixture is stale (run with --write): missing=[core.agent, ..., result, value] stale=[]` — `exit=1` (backend catalogue kinds: 143, NODE_WORKFLOWS kinds: 143).
- **Proof after (verbatim):**
  `[graph-storybook-coverage] backend catalogue kinds: 143` / `NODE_WORKFLOWS kinds: 143` / `no drift: backend catalogue, NODE_WORKFLOWS and the fixture agree` — `exit=0`.
- **Nearest affected gates:** `npm run test:fast -- --include='diagrams/components/graph/catalog/GraphNodeBackendCatalogueCoverage.spec.ts' --include='diagrams/components/graph/catalog/GraphNodeStoryCatalogueCoverage.spec.ts'` — 2 files, 58 tests passed. `rtk proxy npm run lint` — all files pass linting, exit 0.
- **Proof-first note:** no cheap test path exists for a `.mjs` CI script (no existing test covers it, and the Decision forbids a new spec outside the named file); the failing gate run before the fix is the reproduction, consistent with `REPRO.md`.
- **Deviations:** none.
- **Flagged decision:** DECISION FLAGGED FOR REVIEW: the two coverage specs were first run twice while parallel implementers' in-flight edits broke the shared test build (`TS18004` in `src/harness-ui/ai/i18n.spec.ts`, then `TS2304: Cannot find name 'SteppedForm'`); instead of touching their files, the run was retried after their builds stabilized and then passed 58/58. vs. recording the spec run as blocked/not-run — the retry passed, so the gate evidence is real. Parallel-edit interference is transient checkout noise, not a defect of this change.

## Tokens

- planner: not available
- implementer: not available
