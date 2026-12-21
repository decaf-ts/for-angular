---
author: claude-code
session: 574a2bef-bc03-4d58-aa50-294ec04cc7ae
date: 2026-12-21
---

# BUG-21-12-2026-04 - AppRoutes spec fails against the working-tree route unification

## What was being done when it was found

2026-12-21, planner run for the barcode model page parity task (`BUG-21-12-2026-03`) on branch
`DECAF-26_control-size-tokens`. Running the baseline app spec suite
(`npm run test:app`) surfaced one pre-existing failure in `src/app/AppRoutes.spec.ts`, caused by
the owner's **uncommitted** changes in `src/app/AppRoutes.ts` (route unification: `scrum` and
`math` now point at `ScrumPageModel` / `MathPageModel` under the features group and the
`scrum-model` / `math-model` routes were removed).

Baseline log:
`workdocs/ai/tasks/BUG-21-12-2026-03-barcode-model-page-parity-with-feature-p/evidence/baseline-app-spec.txt`.

## Symptom and evidence

`src/app/AppRoutes.spec.ts:174` expects the `models` group children paths:

```js
'kanban', 'scrum-model', 'math-model', 'barcode-model', ...
```

The uncommitted `src/app/AppRoutes.ts` (git diff at base `5b1783b2`) moves `scrum` and `math` to
the `features` group and deletes `scrum-model` and `math-model` from the `models` group, so the
suite fails:

```
FAIL src/app/AppRoutes.spec.ts > AppRoutes — login variants > wires the cron-selector page and medication-schedule route under models
AssertionError: expected [ 'kanban', 'barcode-model', …(9) ] to deeply equal [ 'kanban', 'scrum-model', …(11) ]
- Expected: 'scrum-model', 'math-model' present
+ Received: both absent
Test Files 1 failed | 74 passed (75)
Tests 1 failed | 441 passed (442)
```

This is outside the barcode task's scope (`src/app/AppRoutes.ts` is explicitly forbidden to edit
there) and is not caused by that change.

## Suggested fix / starting point

When the route unification is committed, update the expected `models.children` paths in
`src/app/AppRoutes.spec.ts:174-188` (remove `'scrum-model'` and `'math-model'`) and, if any of the
feature-group assertions cover `scrum`/`math`, update them to the model routes; re-run
`npm run test:app` until green. Do not change `AppRoutes.ts` behavior to please the old spec.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it; in a team-mode session the orchestrator's closing commit does it, after
the reviewer approves.
