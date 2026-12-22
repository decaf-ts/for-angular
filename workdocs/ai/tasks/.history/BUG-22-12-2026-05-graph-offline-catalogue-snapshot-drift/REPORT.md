# REPORT — BUG-22-12-2026-05 offline graph catalogue snapshot drift

**Base commit:** be3ad796e8f9704a5ae8a1aea8e1c632fb9eeff1

**Route:** bug (`workdocs/ai/artifacts/BUG-22-12-2026-05-graph-offline-catalogue-snapshot-drift.md`, open source artifact used, not duplicated). Classification order: no existing spec; no data migration and no public-contract break; it is a defect fix whose fix has more than one valid shape (generator/check boundary, one-off refresh, or structural source-of-truth export) and shared consumers across the graph palette, Storybook and Playwright; it is a `BUG-*.md` task with the `bug-fix` playbook. The source artifact stays in `workdocs/ai/artifacts/`; the planner's evidence lives in this task folder.

## Playbook: bug-fix

`~/.claude/skills/skt-teams/references/playbooks/bug-fix.md` (something is broken, reproduced below, cause confirmed, multiple valid fix shapes so the fix proposals were written by the planner's one proposals subagent and judged here).

Evidence: `evidence/REPRO.md`, `evidence/before-repro.log`, `evidence/repro-snapshot-drift.ts`, `evidence/PROPOSALS.md`.

## Hypotheses

- **H1 — the hand-maintained offline snapshot is stale relative to the installed `@decaf-ts/as-graph@0.13.0` published manifests.** **Confirmed.** `evidence/repro-snapshot-drift.ts` at base compares all 20 snapshot entries against the installed package's `GRAPH_BUILT_IN_NODE_MANIFESTS` plus `MASTRA_NODE_MANIFESTS`: 60 failures — all 20 `display.name` and `display.description` values are literals instead of `graph.node.*` keys, and all 20 manifest objects differ in ports, parameters, sizes, icons or metadata. `core.loop.foreach` in the snapshot has 2 inputs / 2 outputs / 2 parameters vs 3 / 6 / 6 published; `core.loop.foreach.name` is the class-style literal `GraphForeachLoopNode` while the published package carries `graph.node.loop.foreach.name` (`assets/i18n/en.json`: `Foreach loop`).
- **H2 — `GraphNodeCatalogService.localize()` fails to translate locale keys.** Dropped. `localize()` resolves any string matching `^graph\.[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)+$` (excluding `id`/`kind`/`handle`) against the loaded `graph` translations; the installed package's `en.json` maps the published keys (`graph.node.loop.foreach.name` → `Foreach loop`). The offline snapshot has no such keys to resolve, which is the symptom in H1, not a service defect.
- **H3 — the snapshot source is only built-ins.** Dropped/confirmed as a generation constraint. Installed `GRAPH_BUILT_IN_NODE_MANIFESTS_BY_KIND` contains 100 kinds and has no `core.agent`; `MASTRA_NODE_MANIFESTS_BY_KIND['core.agent']` supplies it. The 20 curated offline kinds are 19 built-ins plus Mastra's `core.agent`; a future regenerator must merge both published sources and keep the curated 20-kind set.

## Decision

**P2 — at the boundary (existing generated-manifest CI gate)** — chosen from `evidence/PROPOSALS.md`.

- **Generator/check boundary:** extend `.github/scripts/check-graph-storybook-coverage.mjs` (which already loads the installed `@decaf-ts/as-graph` CJS manifests and freshness-checks `GraphNodeBackendCatalogueKinds.ts`) to also read `GRAPH_BUILT_IN_NODE_MANIFESTS` + `MASTRA_NODE_MANIFESTS`, select the explicit curated 20-kind list (`core.agent` from Mastra, the other 19 from built-ins), and render/verify `GraphNodeManifestSnapshot.ts`. `--write` regenerates both generated files; default mode checks drift and fails clearly on a missing/duplicate curated kind or a stale snapshot. `.github/workflows/graph-storybook-coverage.yml` already runs this script on every pull request, so the existing gate catches future drift without a new workflow; one reader of the installed package keeps both generated files consistent.
- **Source:** installed `@decaf-ts/as-graph@0.13.0` published manifests (same data the backend registers through `builtInGraphNodeRegistrations` and the Mastra registry), not the live `GET /graph/node-types` endpoint. Deterministic, offline/CI-reproducible, and avoids touching the Docker `ew-backend` on `:3000`; the live endpoint remains the authoritative runtime source in `GraphNodeCatalogCompositeSource`.
- **Snapshot content:** regenerate `GraphNodeManifestSnapshot.ts` with `node .github/scripts/check-graph-storybook-coverage.mjs --write`; kind-sorted, metadata-only `GraphNodeManifest` JSON, no hand edits. Keep the curated 20-kind set and existing exports (`GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT`, `GRAPH_BUILT_IN_NODE_MANIFEST_KINDS`). Output must be Prettier-compatible repository TS (singleQuote, trailingComma es5, printWidth 120) so checks remain stable.
- **Header comment:** update the module docblock to state the snapshot is generated from the installed `@decaf-ts/as-graph` published manifests (`GRAPH_BUILT_IN_NODE_MANIFESTS` + `MASTRA_NODE_MANIFESTS`), lists the curated 20 kinds, and mirrors the published effective category icons. Record the upstream icon-precedence divergence there accurately (the snapshot now matches published/live effective icons; `@decaf-ts/as-graph`'s category-icon precedence over explicit per-node icons remains out of scope and is not changed here).
- **Unit guard:** add `src/diagrams/components/graph/catalog/GraphNodeManifestSnapshot.spec.ts` beside the snapshot (bundle-wall-safe: no `node:`/backend-root imports; only local TS + `@decaf-ts/as-graph/shared` types). Assert the exact curated 20 kinds are sorted and unique, every kind is present in `GRAPH_NODE_BACKEND_CATALOGUE_KINDS`, every `display.name`/`display.description` matches the `graph.node.*` locale-key shape (`.name`/`.description`), any `graph.*` port/parameter/option label or placeholder matches that locale-key shape, and the manifests are JSON-serializable metadata only. `GRAPH_NODE_BACKEND_CATALOGUE_KINDS` is the published manifest-kind contract already checked against `@decaf-ts/as-graph` by the script; exact full-manifest equality is guarded by the script gate.
- **Rejected P1:** a one-off hand refresh repeats the drift on the next `@decaf-ts/as-graph` upgrade and has no CI freshness proof. **Rejected P3:** exporting the manifests from `@decaf-ts/as-graph/shared` or a dedicated new generator changes the upstream/package boundary, needs another reader/workflow surface and cannot land in this for-angular task; the in-repo structural variant still leaves a generated copy with more moving parts than extending the existing CI gate.
- **Documentation:** the umbrella technical docs (`../workdocs/.../08-graph-design.md`) and the `for-angular-graph` skill already state the served catalogue is authoritative, the snapshot is an offline fallback, and node strings are locale keys; no statement there becomes stale. Those files live outside this repository/working folder and are not edited by this task.

DECISION FLAGGED FOR REVIEW: snapshot mirrors the published effective category icons (`core.utility.code` and `core.flow.log` → `ti-tool`, `core.loop.until` → `ti-player-stop`, `core.loop.while` → `ti-arrows-loop`) vs preserving the old canonical per-node icons (`ti-code`, `ti-terminal`, `ti-repeat`) — the snapshot must match the live published package so offline parity holds, and category-over-node icon precedence is an `@decaf-ts/as-graph` concern the owner maintains; as-graph is not changed in this task.

## Files to change

- `.github/scripts/check-graph-storybook-coverage.mjs`
- `src/diagrams/components/graph/catalog/GraphNodeManifestSnapshot.ts`
- `src/diagrams/components/graph/catalog/GraphNodeManifestSnapshot.spec.ts`

## Order / batching

Sequential, one implementer, no parallel batches. Two commits: (1) the failing `GraphNodeManifestSnapshot.spec.ts` alone, committed before the fix so the reviewer can see it fail for the intentional reason at base; (2) the script + regenerated snapshot fix. Run scoped gates after the fix.

## Baseline gates (planner, at base `be3ad796`)

- Reproduced: `node_modules/.bin/tsx workdocs/ai/tasks/bug-2212-05/evidence/repro-snapshot-drift.ts` → exit 1, `snapshot kinds=20`, `published kinds=143`, `failures=60` (`evidence/before-repro.log`).
- Catalogue/affected unit specs: `npm run test:fast -- --include='diagrams/components/graph/catalog/**/*.spec.ts' --include='diagrams/components/graph/components/graph-node-template/graph-node-document-round-trip.spec.ts'` → 6 files, 89 tests passed (4.52s test run; build 22.59s).
- Drift script baseline: `node .github/scripts/check-graph-storybook-coverage.mjs` → exit 0, `backend catalogue kinds: 143`, `NODE_WORKFLOWS kinds: 143`, `no drift: backend catalogue, NODE_WORKFLOWS and the fixture agree`.
- `rtk proxy npm run lint` → exit 0, `All files pass linting.` (~13s).
- Typecheck: `rtk proxy npx tsc --noEmit -p tsconfig.lib.json` → exit 0; `rtk proxy npx tsc --noEmit -p tsconfig.spec.json` → exit 0; `rtk proxy npx tsc --noEmit -p tests/playwright/tsconfig.json` → exit 0.
- Full suite, app build, library build and Storybook build not run at baseline: scoped gates only; change is the offline catalogue data, its spec and the CI drift script.
- Dev server `http://localhost:8110/` responds HTTP 200 and is owner-run: never start, restart or stop it. Never touch the Docker `ew-backend` on `:3000`.

## Complexity

- Score: 5
- Justification: 3 files expected (CI drift script, generated snapshot, new unit spec), 0 one-way doors (no public API/type/route/config key change, no dependency or migration), shared offline-catalogue fixture consumed by palette/stories/Playwright with a large generated manifest diff (~2.4k lines), 3 scoped gates plus the drift script, regression risk in offline label/port/icon expectations.

## Regression test

required: new `src/diagrams/components/graph/catalog/GraphNodeManifestSnapshot.spec.ts` guards the snapshot's curated kinds, membership in `GRAPH_NODE_BACKEND_CATALOGUE_KINDS`, and `graph.node.*` display/port/parameter key shape; it fails at base on the literal/class-style display names (`failures=60` repro) and must be committed alone first, then pass with the regenerated snapshot. Exact full-manifest freshness is also guarded by the extended `check-graph-storybook-coverage.mjs` gate.

## Implementer report

### Resolution

Implemented P2 at the generator/check boundary as decided in `## Decision`.

- `.github/scripts/check-graph-storybook-coverage.mjs`: kept the existing backend-kinds vs `NODE_WORKFLOWS` vs `GraphNodeBackendCatalogueKinds.ts` behavior intact. Added a shared loader (`readPublishedManifests`) for the installed `@decaf-ts/as-graph` CJS manifests (`GRAPH_BUILT_IN_NODE_MANIFESTS` + `MASTRA_NODE_MANIFESTS`), an explicit curated 20-kind list (`core.agent` from Mastra, the other 19 from built-ins) selected by `selectCuratedManifests` with clear failures on missing/duplicate/wrong-source curated kinds, and `renderSnapshot`/`formatWithPrettier` to render the curated manifests as Prettier-clean (`.prettierrc`) TS matching repository style. `--write` regenerates both the fixture and the snapshot; default mode fails on a missing or stale snapshot. Header and helper doc comments updated.
- `src/diagrams/components/graph/catalog/GraphNodeManifestSnapshot.ts`: regenerated with `node .github/scripts/check-graph-storybook-coverage.mjs --write` (not hand edited). Display names/descriptions are now the published `graph.node.*` locale keys (e.g. `core.loop.foreach` → `graph.node.loop.foreach.name`) and all manifests equal the installed published manifests. Module header rewritten to state the generated source/curated rule and to record the icon precedence accurately; the outdated canonical-per-node-icon claim was removed. Exports `GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT` and `GRAPH_BUILT_IN_NODE_MANIFEST_KINDS` kept; `GraphNodeBackendCatalogueKinds.ts` regenerated byte-identical (no diff).
- `src/diagrams/components/graph/catalog/GraphNodeManifestSnapshot.spec.ts`: new bundle-wall-safe unit guard (no `node:`/backend-root imports; local TS + `@decaf-ts/as-graph/shared` types) asserting the exact curated 20 kinds sorted/unique, membership in `GRAPH_NODE_BACKEND_CATALOGUE_KINDS`, `graph.node.*` display keys ending `.name`/`.description`, `graph.*` strings in the `^graph\.[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)+$` shape (plain strings like output handle labels untouched), and JSON-serializable metadata only.

Flagged decision applied (planner's recommended side): the snapshot mirrors the published effective category-resolved icons (`ti-tool` for `core.utility.code`/`core.flow.log`, `ti-player-stop` for `core.loop.until`, `ti-arrows-loop` for `core.loop.while`) vs preserving the old canonical per-node icons (`ti-code`, `ti-terminal`, `ti-repeat`) — offline parity requires matching the installed published package; category-over-node icon precedence in `@decaf-ts/as-graph` remains an upstream issue not changed here. Recorded in the snapshot header.

Commits:

- `a42c0487` `DECAF-26 test(graph): guard offline manifest snapshot contract` (spec alone, failing at base)
- `b45c7705` `DECAF-26 fix(graph): generate offline manifest snapshot from published manifests` (script + regenerated snapshot)

### Proof before/after (verbatim)

Before fix (base, `evidence/before-repro.log`):

```text
$ node_modules/.bin/tsx workdocs/ai/tasks/bug-2212-05/evidence/repro-snapshot-drift.ts
snapshot kinds=20
published kinds=143
failures=60
FAIL core.agent display.name = "Agent"
FAIL core.agent display.description = "AI agent that orchestrates a model, memory, and workspace to complete a task."
FAIL core.agent manifest differs from the installed @decaf-ts/as-graph manifest
...
FAIL core.utility.map display.description = "Transforms the current input into a new output object using the configured mapper."
FAIL core.utility.map manifest differs from the installed @decaf-ts/as-graph manifest
exit=1
```

Proof-first spec at base (expected failing on stale display names):

```text
$ npm run test:fast -- --include='diagrams/components/graph/catalog/GraphNodeManifestSnapshot.spec.ts'
Tests  1 failed | 4 passed (5)
+   "core.loop.foreach.display.name = \"GraphForeachLoopNode\"",
+   "core.loop.until.display.name = \"GraphUntilLoopNode\"",
+   "core.loop.while.display.name = \"GraphWhileLoopNode\"",
...
```

After fix (`evidence/after-repro.log`):

```text
$ node_modules/.bin/tsx workdocs/ai/tasks/bug-2212-05/evidence/repro-snapshot-drift.ts
snapshot kinds=20
published kinds=143
failures=0
exit=0
```

Drift gate after fix:

```text
$ node --check .github/scripts/check-graph-storybook-coverage.mjs && node .github/scripts/check-graph-storybook-coverage.mjs
[graph-storybook-coverage] backend catalogue kinds: 143
[graph-storybook-coverage] NODE_WORKFLOWS kinds: 143
[graph-storybook-coverage] node manifest snapshot kinds: 20
[graph-storybook-coverage] no drift: backend catalogue, NODE_WORKFLOWS, the fixture and the node manifest snapshot agree
exit=0
```

Before regeneration, default mode correctly reported `FAIL: node manifest snapshot is stale (run with --write): src/diagrams/components/graph/catalog/GraphNodeManifestSnapshot.ts` (exit 1).

### Verification gates

- `npm run test:fast -- --include='diagrams/components/graph/catalog/**/*.spec.ts' --include='diagrams/components/graph/components/graph-node-template/graph-node-document-round-trip.spec.ts'` → 7 files, 94 tests passed (includes the new 5-test spec).
- `node --check .github/scripts/check-graph-storybook-coverage.mjs && node .github/scripts/check-graph-storybook-coverage.mjs` → exit 0, no drift.
- `node_modules/.bin/tsx workdocs/ai/tasks/bug-2212-05/evidence/repro-snapshot-drift.ts` → exit 0, `failures=0`; output saved to `evidence/after-repro.log`.
- `rtk proxy npx tsc --noEmit -p tsconfig.lib.json` → exit 0.
- `rtk proxy npx tsc --noEmit -p tsconfig.spec.json` → exit 0.
- `rtk proxy npx tsc --noEmit -p tests/playwright/tsconfig.json` → exit 0.
- `rtk proxy npm run lint` → exit 0, `All files pass linting.`
- `npx prettier --check .github/scripts/check-graph-storybook-coverage.mjs src/diagrams/components/graph/catalog/GraphNodeManifestSnapshot.spec.ts` and the generated snapshot → clean.
- `git status --short` after commits → clean (only ignored task evidence/report files on disk).

### Deviations, difficulties, flagged decisions

- No deviations from the plan. No separate flagged decisions beyond the planner's icon-precedence decision, applied as recommended.
- Difficulty: a transient `index.lock` from an external git process (GitHub Desktop) interrupted the first commit attempt; retried successfully. No repository state was discarded.
- Documented symbols updated: script header docblock and helpers `readPublishedManifests`, `readBackendCatalogueKinds`, `selectCuratedManifests`, `formatWithPrettier`, `renderSnapshot` (`.github/scripts/check-graph-storybook-coverage.mjs`); generated module header and export docblocks in `GraphNodeManifestSnapshot.ts`; spec module header and helpers `walkStrings`, `nonSerializablePathsOf` in `GraphNodeManifestSnapshot.spec.ts`.

## Tokens

- planner: not available
- implementer: not available
