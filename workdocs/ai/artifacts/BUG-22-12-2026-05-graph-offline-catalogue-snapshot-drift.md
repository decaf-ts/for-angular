---
author: claude-code/deepseek-v4.1-flash-2
session: d80acdb3-fc52-4748-9247-37c684c509a0
date: 2026-12-22
---

# BUG-22-12-2026-05: Graph offline catalogue snapshot drifts from the live as-graph manifests

## Found while

Planner investigation of `TICKET-22-12-2026-01` (restoring the skipped graph Playwright specs),
2026-12-22, base `553d9fd6`. Lifting the 99 graph skips and running the suite showed two
different manifest states depending on whether the live `GET /graph/node-types` catalogue
answered or the offline fallback was used (`evidence/lift-run.log` under the parallel throttle
vs `evidence/isolated-backend-label-run.log` sequential).

## Symptom and evidence

- **Display names.** With the live catalogue the palette renders localized names from
  `graph.node.loop.foreach.name` = "Foreach loop", `graph.node.loop.until.name` =
  "Until loop", `graph.node.loop.while.name` = "While loop" via
  `GraphNodeCatalogService.localize()` (`src/diagrams/components/graph/catalog/GraphNodeCatalogService.ts:121-150`).
  The offline snapshot stores class-style literals instead:
  `src/diagrams/components/graph/catalog/GraphNodeManifestSnapshot.ts` has
  `core.loop.foreach` -> `name: 'GraphForeachLoopNode'` (line 606),
  `core.loop.until` -> `name: 'GraphUntilLoopNode'` and `core.loop.while` ->
  `name: 'GraphWhileLoopNode'`. When the live fetch fails (e.g. the 429 of
  `BUG-22-12-2026-04`, or a backend-down boot), `GraphNodeCatalogCompositeSource` serves the
  snapshot and the palette shows `GraphForeachLoopNode` + category `Loop`; the lifted
  `palette-search.spec.ts:29`, `node-until.spec.ts`, `node-while.spec.ts`,
  `node-foreach.spec.ts` and `port-visibility.spec.ts:49` tests then fail looking for the
  localized names.
- **Icons.** The snapshot header itself records the divergence
  (`GraphNodeManifestSnapshot.ts:9-16`): the live catalogue resolves each node's effective
  icon from the category registry (`core.utility.code` and `core.flow.log` publish
  `ti-tool`), while the snapshot keeps the canonical per-node icons (`ti-code`,
  `ti-terminal`). Observed in the runs: live `SplitTextCodeNode`/`ResultLogNode` sprite href
  `assets/icons-sprites.svg#tabler-tool`, snapshot fallback `#tabler-code` / `#tabler-terminal`
  (`node-face.spec.ts:75`). The same note says the shared precedence bug is reported separately;
  no open artifact for it was found in `workdocs/ai/artifacts/`.
- Impact: user-visible unlocalized class names when the backend catalogue is unavailable (the
  graph rule forbids hardcoded user-facing strings and requires `graph.node.<category>.<node>`
  locale keys) and test results that depend on whether the live catalogue or the fallback won.

## Suggested fix / starting point

1. Regenerate `GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT` from the current `@decaf-ts/as-graph`
   built-in manifests (or from the live `/graph/node-types` response), so display names are the
   `graph.node.*` locale keys that `GraphNodeCatalogService.localize()` resolves and ports,
   sizes, colours and icons match the published package; keep the snapshot engine-neutral
   (manifest data only).
2. Track the live icon precedence (`effectiveIcon` category icon overriding the node's own
   `@node` icon in `@decaf-ts/as-graph` `GraphManifestCompiler.iconOf`) separately once the
   snapshot is aligned.
3. Add or extend a unit spec that compares the snapshot's kinds/display key shape with the
   published manifest contract, so the fallback cannot silently drift again.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
