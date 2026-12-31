# Pinning UI in Angular

Data pins freeze a completed node's resolved data so the next run reuses it and
skips the step. The editor control is `GraphNodePinningService`, which drives the
engine pinning routes (`POST`/`DELETE /graph/runs/{runId}/nodes/{nodeId}/pin`,
design spec §12); the pin is always addressed against the run that produced the
data.

> The graph subsystem lives at `src/diagrams/components/graph` and is published
> through the `/diagrams` secondary entry point (`@decaf-ts/for-angular/diagrams`),
> not from the root `@decaf-ts/for-angular` entry point. Import graph classes
> from `@decaf-ts/for-angular/diagrams`; a helper that is not re-exported there
> (such as `GraphNodePinningService`) keeps its in-repo relative path.

## Pin / Unpin

```typescript
import { Component, inject } from "@angular/core";
import { GraphNodePinningService } from "../diagrams/components/graph/components/graph-node-inspection/graph-node-pinning.service";
import { GraphEngineCapabilityService } from "@decaf-ts/for-angular/diagrams";

@Component({
  template: `
    <button
      (click)="togglePin()"
      [disabled]="!canPin() || pinning.isPending(runId)"
      [attr.aria-pressed]="pinning.isPinned(nodeId, fallbackPinned)"
    >
      {{ pinning.isPinned(nodeId, fallbackPinned) ? "Unpin" : "Pin" }}
    </button>
  `,
})
export class NodePinButton {
  readonly pinning = inject(GraphNodePinningService);
  readonly capabilities = inject(GraphEngineCapabilityService);
  runId = "run-123";
  nodeId = "merge";
  fallbackPinned = false;

  canPin() {
    return this.capabilities.gates().pinNodes;
  }

  async togglePin() {
    if (this.pinning.isPinned(this.nodeId, this.fallbackPinned)) {
      await this.pinning.unpin(this.runId, this.nodeId);
    } else {
      await this.pinning.pin(this.runId, this.nodeId, {
        includeDependencies: true,
      });
    }
  }
}
```

`GraphNodePinningService` keeps a per-node override signal so the affordance
reflects the user's own action even after a terminal run's event stream has
closed, plus `isPending(nodeId)` and `lastError` for in-flight/error UI. Failures
are mapped onto the Decaf error hierarchy (a network failure is
`GraphBackendUnavailableError`); no raw `Error` reaches the UI.

## Capability gating

Pinning is hidden/disabled when the selected engine does not advertise it:

- `GraphEngineCapabilityService.gates().pinNodes` (alias set
  `GRAPH_ENGINE_PINNING_FEATURE` / `pinNode` / `pin`) is the UI gate.
- The pin/unpin control and the engine capability manifest must agree; an
  engine that does not support pinning never shows an enabled control.

## Pinned badge and state

The canonical document carries the pin on the node (`node.pinned`), and the run
event stream reports `node.pinned` / `node.unpinned` envelopes. Project both
through the shared state mapper:

```typescript
import { GraphExecutionStateMapper } from "@decaf-ts/for-angular/diagrams";

const mapper = new GraphExecutionStateMapper();
const nodeStates = {};

graphRunEventClient.listen(created.runId, {
  onEvent: (envelope) => {
    mapper.apply(envelope, nodeStates, {});
    // nodeStates[nodeId].pinned -> render the pin badge
  },
  onTerminal: (envelope) => {
    /* run finished */
  },
});
```

`GraphRunStateStore` (`graphRunState` singleton) folds the same envelopes into
the canvas execution state and exposes the run-log/inspection stores used by the
inspector.

## Dependency pinning

`includeDependencies: true` (pin request option) also pins every upstream
dependency; the UI can show which dependencies were pinned from the emitted
`node.pinned` events. Unpinning removes every pinned value recorded for the node
in its workflow and releases the pinned files; unpinning does not require the
originating run to still exist.
