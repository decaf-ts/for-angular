# n8n workflow JSON → decaf `GraphWorkflowDocument`

**Decision (OD8, `implementation-plan`):** n8n JSON compatibility is a **documented
mapping + best-effort import**. Full fidelity is **backlog**. This folder is the single
import adapter; `n8n` is a migration input format here, **not** a decaf node category,
path standard, or runtime concept.

- Mapper: [`GraphN8nImport.ts`](./GraphN8nImport.ts) — `graphDocumentFromN8nWorkflow(value, options)`.
- UI/service entry: `GraphWorkflowTransferService.importJsonOrN8n()` (used by the graph
  headerbar **Import JSON** action).
- Canonical format and validation: `@decaf-ts/as-graph/shared`
  (`GraphWorkflowDocument`, `graphWorkflowDocumentSerializer/Deserializer`,
  `assertGraphWorkflowDocumentValid`).

Decaf's native exchange format is the canonical `GraphWorkflowDocument` JSON (see
**Export** below). The n8n path is **one-way** (n8n → decaf); decaf documents are not
converted back to n8n JSON.

## Input shape

An n8n workflow export, parsed as an object:

```jsonc
{
  "name": "My workflow",
  "nodes": [
    {
      "id": "…",
      "name": "Manual Trigger",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {},
      "disabled": false
    }
  ],
  "connections": {
    "Manual Trigger": { "main": [ [ { "node": "Code", "type": "main", "index": 0 } ] ] }
  },
  "settings": {},
  "pinData": {},
  "meta": {},
  "tags": []
}
```

The mapper reads only `name`, `nodes[]`, `connections{}`, and node
`name`/`type`/`typeVersion`/`position`/`parameters`/`disabled`. Everything else
(`settings`, `pinData`, `meta`, `tags`, credentials, static data) is ignored.

## Node type mapping

Only n8n types with a real decaf kind are mapped (`GRAPH_N8N_KIND_MAP`). Unmapped
nodes are **skipped** and listed in the import report — the mapper never fabricates an
executable placeholder.

| n8n `type` | decaf `kind` | decaf output ports | decaf input ports |
| :-- | :-- | :-- | :-- |
| `n8n-nodes-base.manualTrigger` | `core.trigger.manual` | `payload` | — |
| `n8n-nodes-base.start` | `core.trigger.manual` | `payload` | — |
| `n8n-nodes-base.scheduleTrigger` | `core.trigger.schedule` | `payload` | — |
| `n8n-nodes-base.webhook` | `core.trigger.webhook` | `payload` | — |
| `n8n-nodes-base.formTrigger` | `core.trigger.form` | `payload` | — |
| `n8n-nodes-base.httpRequest` | `core.io.httpRequest` | `result`, `status`, `headers` | `value` |
| `n8n-nodes-base.code` | `core.utility.code` | `result` | `code`, `data` |
| `n8n-nodes-base.function` | `core.utility.code` | `result` | `code`, `data` |
| `n8n-nodes-base.set` | `core.utility.map` | `result` | `value` |
| `n8n-nodes-base.if` | `core.flow.if` | `then`, `else` | `value` |
| `n8n-nodes-base.switch` | `core.flow.switch` | `case`, `default` | `value` |
| `n8n-nodes-base.wait` | `core.flow.delay` | `valueOut` | `value` |
| `n8n-nodes-base.noOp` | `core.flow.log` | `value` | `value` |
| `n8n-nodes-base.splitInBatches` | `core.loop.foreach` | `item`, `completed` | `items` |

For every mapped node the original n8n identity is preserved for migration review:

```jsonc
{
  "id": "manual_trigger",
  "kind": "core.trigger.manual",
  "label": "Manual Trigger",
  "parameters": {},
  "metadata": {
    "n8n": {
      "name": "Manual Trigger",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "parameters": { /* original n8n parameters */ }
    }
  },
  "ui": { "position": { "x": 0, "y": 0 } }
}
```

`node.parameters` is left **empty** on purpose: n8n parameters are not reinterpreted
into decaf parameters (their schemas differ). They are copied verbatim under
`metadata.n8n.parameters` so a user can migrate each node in the editor.

## Connection mapping

`connections[sourceName].main[branchIndex]` is an array of target lists. Each target
becomes one canonical `data` edge:

- **source** node = the mapped node whose n8n `name` is `sourceName`; **source port** =
  the mapped kind's output at `branchIndex`, falling back to its first output.
- **target** node = the mapped node named `target.node`; **target port** = the mapped
  kind's first input port.
- A connection is **dropped** (and counted) when either endpoint was skipped or the
  relevant kind has no port on that side.
- n8n node names that are not unique produce unique decaf ids (`name`, `name_2`, …).

Workflow-level `inputs`/`outputs` are left empty (n8n has no equivalent workflow I/O
port model).

## Import report

`graphDocumentFromN8nWorkflow` returns `{ document, report }` where `report` is:

| field | meaning |
| :-- | :-- |
| `totalNodes` | nodes in the n8n source |
| `mappedNodes` | nodes translated |
| `skippedNodes[]` | `{ name, type, reason }` for each unmapped node |
| `totalConnections` | connection targets read |
| `mappedEdges` | canonical edges created |
| `droppedEdges` | connections dropped (skipped endpoint / no port) |
| `warnings[]` | human-readable summary lines |

The document is **not** trusted blindly: `GraphWorkflowTransferService.importN8n()`
runs `assertGraphWorkflowDocumentValid` before replacing the store.

## Not mapped — full fidelity is backlog (OD8)

- Credential references (`credentials`) and decaf credential wiring.
- n8n expressions (`={{ … }}`) and the expression engine.
- Per-node `typeVersion` migration / version-specific parameter shapes.
- Node execution settings (retries, continue-on-fail, always-output-data, error
  workflow, timeout, notes, sticky notes).
- Node-specific parameter semantics (the mapper copies, never interprets).
- The long tail of app/connector nodes (no decaf kind yet).
- n8n `pinData`, `staticData`, `meta`, `tags`, `settings`.
- Round-trip back to n8n JSON.

## Canonical export (native, lossless)

Export is decaf's own format, produced by `graphWorkflowDocumentSerializer` and consumed
by `graphWorkflowDocumentDeserializer` (shape + structural validation). Export → import
is a **lossless round-trip** of the canonical document and is covered by the transfer
service tests. This is the recommended backup/migration format; n8n import is a
convenience bridge only.
