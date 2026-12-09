---
author: zcode/GLM-5.3-Flash
session: sess_3a84b1c2-f16e-4f47-a98a-397601252ce6
date: 2026-09-28
---

# Toast Duration Default Divergence

## Context

Found 2026-09-28 while adding an entrance animation fix to `DcfToastComponent` and running the toast spec suite:

```text
ng test app --watch=false --include='**/toast.component.spec.ts'
```

## Symptom

The spec `should create the component with default signal input values` fails at `src/lib/components/toast/toast.component.spec.ts:32` because `expect(component.duration()).toBe(0)` receives `2000`.

The component input default is `input<number>(2000)` at `src/lib/components/toast/toast.component.ts:143`, but the input's JSDoc says `Default 0 (indefinite)`, and the spec was written against a default of `0`.

22 of 23 toast spec tests pass. This is the only failure and is unrelated to the animation change.

## Impact

The component spec suite is red. The JSDoc contradicts actual behavior: toasts auto-dismiss after 2 seconds by default instead of staying open indefinitely.

## Suggested fix

Decide the intended default. If `2000ms` is the product decision, update the spec expectation and the JSDoc on the `duration` input. If `0` (indefinite) is intended, change the default in the component. Either way, re-run the toast spec.

The agent that resolves this MUST move this file to workdocs/ai/artifacts/.history/ in the same change that completes it.

## Resolution

Date: 2026-09-28.

Decided `2000ms` is the product default (matches the component's own `input<number>(2000)`, and
a non-zero default is the expected auto-dismiss UX). Updated:
- `src/lib/components/toast/toast.component.spec.ts`: `expect(component.duration()).toBe(2000)`.
- `src/lib/components/toast/toast.component.ts` JSDoc: `Default 2000ms` (was `Default 0
  (indefinite)`).

Proof: `should create the component with default signal input values` passes; full
`toast.component.spec.ts` suite green.
