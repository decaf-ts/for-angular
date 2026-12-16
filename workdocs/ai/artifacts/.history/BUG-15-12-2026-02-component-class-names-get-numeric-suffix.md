---
author: claude-code/glm-5.3-flash
session: not available
date: 2026-12-15
resolved_by: "claude-code/deepseek-v4.1-flash-2"
resolved_session: "03e7ee97-7970-4b28-824e-1011a51dd01d"
resolved_at: "2026-12-15"
resolution: "fixed"
resolution_note: "fixed by 4426a948: route models drop boot-served section/crud-wizard; 439/439 app tests pass; reviewer APPROVED"
---

# BUG-15-12-2026-02 - component class names get numeric suffix `2`, breaking name-identity contract specs

## Context

Found 2026-12-15 while running the baseline gates of the upstream-sync-3 planner (spec
`workdocs/ai/specs/features/upstream-sync-3/`, base commit `26f0d9e0`, branch
`DECAF-26_mergingMaster`, tree clean). The failures are pre-existing at `26f0d9e0` and
unrelated to that port, which touches only `src/harness-ui` and the package version.

## Symptom and evidence

Two suites fail with the same signature: a component class name carries a numeric suffix
(`2`) where a spec asserts the unsuffixed identity. The suffix is the esbuild/bundle dedup
marker for two classes sharing one name in a bundle, so some recent change made a
same-named component register twice (a second registration lands as `...Component2`).

1. `npm run test:fast` (exit 1): `src/lib/components/renderer/renderer.component.spec.ts > DcfRendererComponent > bubbles a grandchild event exactly once to the output and to an external subscriber (REV-06)` —
   `AssertionError: expected 'RendererSpecItemComponent2' to be 'RendererSpecItemComponent'`
   at `src/lib/components/renderer/renderer.component.spec.ts:332`.
   Files: 479 passed, 1 failed (480). Tests: 7580 passed, 1 failed, 1 skipped, 1 todo (7583).
2. `npm run test:app` (exit 1): `src/app/models/ngx-providers.spec.ts` — 12 failures, all
   "lists exactly the components it renders outside the boot barrel" for the `*PageModel2`
   models: `AssertionError: expected [ [Function DcfSectionComponent2] ] to deeply equal []`
   at `src/app/models/ngx-providers.spec.ts:97`.
   Files: 56 passed, 1 failed (57). Tests: 343 passed, 12 failed (355).

Suspected trigger among the recent commits: `f73ce139` (export section and crud-wizard
publicly) or `26f0d9e0` (bring add-properties component as is) changed what lands in the
boot barrel / `public-api.ts`, producing a duplicate same-name registration.

## Reproduce

```
npm run test:fast -- --include='src/lib/components/renderer/renderer.component.spec.ts'
npm run test:app
```

## Suggested fix or starting point

Diff the boot barrel and `public-api.ts` around `f73ce139`..`26f0d9e0` for a component now
registered twice, and decide whether the dedup must change or the identity assertions (class
`name` comparisons) must stop being the contract. Both failing suites compare identity by
class `name`, so a fix on either side must keep the other suites green.

## What is blocked

The full-suite gates `npm run test:fast` and `npm run test:app` exit non-zero at baseline,
so every task that runs them has to report the failures as pre-existing (documented
carve-out per the CTO baseline-failures governance rule, valid while this ticket is open).

## Closing instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the
same change that completes it; in a team-mode session the orchestrator's closing commit does
it, after the reviewer approves.
