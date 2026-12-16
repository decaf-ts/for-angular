---
author: claude/neutron[1m]
session: 090c0d98-0344-42c4-88f9-a82ee0ac73a8
date: 2026-12-16
---

# `resolveState()` re-enters `initialize()` and initialises the page twice

## What was being done

Analysing duplicated initialisation on a consumer application whose page classes call `resolveState()` from inside their own `initialize()`, while using this library as a `file:` dependency.

## Symptom

A routed page initialises twice per load. The renderer is materialised twice, field render hooks declared on model fields are executed twice, and init side effects (network requests, timers, subscriptions, model resolution) are issued twice.

## Evidence and location

- `src/lib/directives/page/page.directive.ts:309` — `DcfPageDirective.resolveState(operation?, modelId?)`.
- Line 323 — the unknown-operation branch ends with `return await this.initialize();`.
- Lines 329-330 — the known-operation branch runs `await this.initialize();` then `await this.refresh();`.
- Neither branch compares the state it just wrote (`activeOperation`, `modelId`, `model`) against the instance's current state before calling `initialize()`.
- `resolveState` is the documented public entry point for route state transitions, and its own docstring invites subclasses to override it and call `super.resolveState`. There is no documented contract forbidding a call from inside `initialize()`, and no re-entrancy guard on the directive.
- Measured on a routed page: one extra renderer materialisation and two immediate identical outbound requests originating from a field render hook, per page load.

## Why it is a library defect, not a consumer mistake

- The unguarded, unconditional `initialize()` lives in the library directive.
- `initialize()` has no idempotence contract, so every subclass that extends the chain inherits the same fragility.
- The duplicated effects are produced by the library's own state-transition path, regardless of which consumer calls it.

## Proposed adjustment

Make `resolveState()` idempotent with respect to the state it resolves. Compute the target state from its arguments, compare it with the instance's current `activeOperation` and `modelId`, and skip `initialize()` when nothing changes:

```ts
async resolveState(operation?: string, modelId?: string): Promise<void> {
  const cleanOp = (operation ?? '').replace(/\/$/, '').toLowerCase();
  const knownOp = this.allowedOperations.includes(cleanOp as CrudOperations) ? cleanOp : '';
  const nextModelId = knownOp ? (modelId ? String(modelId).replace(/\/$/, '') : '') : '';
  const unchanged = this.activeOperation() === knownOp && this.modelId() === nextModelId;
  // write the resolved state, then:
  if (!unchanged) await this.initialize();
  if (knownOp) await this.refresh();
}
```

## Open questions the change must settle

- Whether `refresh()` should still run when the resolved state is unchanged, or only when `initialize()` ran.
- Whether `initialize()` has side effects other than materialisation that callers depend on, and whether any of them must still run on a repeat call.
- Whether the duplicate materialisation originates in `initialize()` itself or in the `activeOperation`/`modelId`/`model` assignments that precede it.
- Whether `initialize()` is reachable from paths other than the page lifecycle hook and `resolveState`.

**The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.**
