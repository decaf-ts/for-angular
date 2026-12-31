# Execution Events in Angular

The canonical run lifecycle is remote and asynchronous: the editor creates a run
over HTTP and folds the run-scoped SSE event stream into node/edge UI state. No
execution engine code runs in the browser.

> The graph subsystem lives at `src/diagrams/components/graph` and is published
> through the `/diagrams` secondary entry point (`@decaf-ts/for-angular/diagrams`),
> not from the root `@decaf-ts/for-angular` entry point. Import graph classes
> from `@decaf-ts/for-angular/diagrams`.

## Clients and stores

- `GraphRunClient` (`runs/GraphRunClient.ts`) — `createRun({ workflow, inputs })`
  returns the `202` descriptor (`runId`, `eventsUrl`, `resultUrl`), plus
  `getStatus`, `getRunResult`/`fetchRunResult` and `cancelRun`.
- `GraphRunEventClient` (`runs/GraphRunEventClient.ts`) — connects to the SSE
  stream after the `202`, replays from sequence zero, reconnects from the last
  received sequence under a bounded retry budget, falls back to status polling,
  and stops after the terminal event. `listen(runId, { onEvent, onTerminal })`
  is the subscription surface.
- `GraphRunStateStore` (`runs/GraphRunStateStore.ts`) — the singleton
  `graphRunState` folds canonical envelopes into canvas execution state and
  backs the run-log console and inspection panel.

```typescript
import { inject } from "@angular/core";
import { GraphRunClient, GraphRunEventClient, graphRunState } from "@decaf-ts/for-angular/diagrams";

export class GraphRunnerComponent {
  private readonly runs = inject(GraphRunClient);
  private readonly events = inject(GraphRunEventClient);

  async run(workflow: GraphWorkflowDocument, inputs: Record<string, unknown>) {
    const created = await this.runs.createRun({ workflow, inputs });
    this.events.listen(created.runId, {
      onEvent: (envelope) => graphRunState.apply(envelope),
      onTerminal: (envelope) => this.runs.fetchRunResult(created.runId),
    });
  }
}
```

## Event-to-state mapping

`GraphExecutionStateMapper` (`execution/GraphExecutionStateMapper.ts`) translates
canonical event envelopes into node and edge UI state maps; this is the same
mapping used by the state store's DECAF-48 inspection parity:

```typescript
import { GraphExecutionStateMapper } from "@decaf-ts/for-angular/diagrams";

const mapper = new GraphExecutionStateMapper();
const nodeStates = {};
const edgeStates = {};

graphRunState.subscribe((envelope) => {
  mapper.apply(envelope, nodeStates, edgeStates);
});

// After a node completes:
// nodeStates["adder"] = { status: "succeeded", outputs: { sum: 5 }, ... }
```

## Node UI state

Each entry in `nodeStates` follows `GraphNodeUiExecutionState`:

| Field | Description |
|-------|-------------|
| `status` | `"idle"`, `"running"`, `"succeeded"`, `"failed"`, `"blocked"` (a suspended run maps to `blocked`, not `idle`), `"cached"`, `"skipped"` |
| `startedAt` | ISO timestamp when the node started |
| `finishedAt` | ISO timestamp when the node finished |
| `outputs` | The node's output values |
| `error` | Error payload if the node failed |
| `fromCache` | `true` when the value came from a pinned cache |
| `pinned` | `true` when the node is currently pinned |
| `loop` | Loop iteration state (current, completed, max) |

## Edge UI state

Each entry in `edgeStates` follows `GraphEdgeUiExecutionState`:

| Field | Description |
|-------|-------------|
| `status` | `"succeeded"` after a value is routed |
| `lastValue` | The most recent value routed along the edge |
| `updatedAt` | ISO timestamp of the last routing |

## Run log severity

The run log widget (`GraphRunLogStore`) filters streamed entries by severity.
Known levels map to the frontend severity thresholds; an unrecognized level maps
to `verbose` so it stays visible instead of disappearing from filtered output.

## Backend configuration

Point the editor at the deployed backend by overriding the `GRAPH_BACKEND_URL`
injection token (`execution/GraphExecutionService.ts`); the development default
is `http://localhost:3000` and warns once in a production build. There is no
browser-side engine configuration token and no client-side executor registry —
execution happens on the NestJS graph backend.

`GraphExecutionService` (`execution/GraphExecutionService.ts`) is the **legacy**
synchronous bridge (`POST /graph/execute` + global events stream). New code uses
the `runs/` clients above; the legacy path is kept only for transition.
