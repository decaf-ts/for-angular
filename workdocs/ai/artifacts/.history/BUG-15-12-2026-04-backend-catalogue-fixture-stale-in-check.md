---
author: claude-code/glm-5.3-flash
session: bc66eb5d-04ec-4148-8d78-ab2cdd18eca5
date: 2026-12-15
resolved_by: "claude-code/deepseek-v4.1-flash-2"
resolved_session: "03e7ee97-7970-4b28-824e-1011a51dd01d"
resolved_at: "2026-12-15"
resolution: "fixed"
resolution_note: "fixed by ad3973c3: script parses both quote styles; gate exits 0; reviewer APPROVED"
---

# BUG-15-12-2026-04 - backend catalogue fixture stale in check

## 1. Found while

Independent review of the stories-by-package move (commits b5e16e1d, 587f9921, fd976e7d, 2b8a7727), running gates at HEAD 2b8a7727 on branch DECAF-26_newForAngular, on 2026-12-15. Command run: `node .github/scripts/check-graph-storybook-coverage.mjs` (pre-existing failure; first documented by the implementer in `workdocs/ai/specs/features/stories-by-package/REPORT.md`, this review reproduced it).

## 2. Symptom and evidence

The script exits 1 with `[graph-storybook-coverage] FAIL: backend catalogue fixture is stale (run with --write)`. It reports `backend catalogue kinds: 143` and `NODE_WORKFLOWS kinds: 143` (so the story-side of the check works — it reads `src/stories/diagrams/graph-node-workflows.stories.ts` fine), then lists `missing=` 143 kinds (core.agent.*, core.comms.*, core.io.*, core.storage.*, core.trigger.*, …) and `stale=[]`.

Root cause: the checked-in backend-catalogue fixture is a 132-kind snapshot that drifted from the installed `@decaf-ts/as-graph` catalogue (now 143 kinds — the agent-family nodes are all missing). The script header itself documents this failure mode ("the checked-in 132-kind snapshot drifted from the backend").

Reproduce: run `node .github/scripts/check-graph-storybook-coverage.mjs` at the repo root.

NOT caused by the stories move: none of the four review-range commits touched the fixture, `node_modules/` or the `@decaf-ts/as-graph` package, and the story path the script reads is correct at HEAD.

## 3. Suggested fix

Regenerate the fixture with `node .github/scripts/check-graph-storybook-coverage.mjs --write`, review the resulting diff, and commit it; make sure whatever pins or snapshots the catalogue stays consistent with the installed `@decaf-ts/as-graph` version (the drift will recur on every catalogue change otherwise).

## 4. Closing instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
