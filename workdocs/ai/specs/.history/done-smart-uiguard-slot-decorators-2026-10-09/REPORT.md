## Complexity

- Score: 8
- Justification: Forecast ~90k build tokens, 22 proof-backed checks, and five one-way doors, including three unresolved ticket choices proposed for review.

## Execution

- Harness: Codex
- Model: gpt-6-luna
- Reasoning effort: high
- Tokens and cost: unavailable. `caveman stats --model gpt-6-luna --days 1 --plain` could not read the local report because `caveman-proxy` is not installed.
- Duration: unavailable from this harness.
- Feature files changed:
  - `src/app/AppRoutes.ts` — migrated demo declarations to app-key props and a per-slot decorator.
  - `src/lib/engine/routes.ts` — read per-slot guard metadata, enforce reserved props, and apply default, named, all-key, and reset inheritance to generated and declared child routes.
  - `src/lib/engine/uidecorators/constants.ts`, `decorators.ts`, `readers.ts`, `types.ts` — added typed metadata keys, slot decorators/readers, and the `@uiguard(props, herda?)` contract.
  - `src/lib/engine/uidecorators/decorators.spec.ts` — added proofs C1–C18.
  - `src/lib/engine/uidecorators/README.md` — documented the new decorator and inheritance API.
  - `src/lib/engine/contract/route-access-doc-contract.spec.ts` — added C20/C21 documentation proofs, including positive migration examples and all 16 `true`-mode exclusions.
  - `workdocs/ai/skills/decaf-angular-route-access/SKILL.md`, `workdocs/ai/skills/decaf-angular-route-access/references/examples.md` — migrated route-access guidance and examples.
  - `workdocs/ai/specs/smart-uiguard-slot-decorators/REPORT.md` — this execution record.
- Preserved unrelated dirty worktree state present before implementation. In particular, did not change `src/app/AppRoutes.spec.ts` because it is outside the explicitly writable scope and the plan's Surface section lists no additional paths.
- Decisions implemented as approved: break and migrate the legacy object form; `false` resets before the route receives parent keys; reserved guard props throw `InternalError`; `true` also excludes `loadChildren` and `outlet`.
- Decision flags: the four approved decisions above were implemented as approved, with no deviation. No alternative was selected.
- Gates and proofs:
  - `npx tsc -p tsconfig.app.json --noEmit` — pass.
  - `npx tsc -p tsconfig.spec.json --noEmit` — pass.
  - `npx tsc -p tsconfig.lib.json --noEmit` — pass.
  - Library build via `ng-packagr` into a temporary output — pass.
  - `npm run storybook:build` into a temporary output with a temporary cache — pass; Storybook emitted React `useSyncExternalStore` warnings.
  - `npx prettier --check` on touched TypeScript files — pass.
  - `git diff --check` — pass.
  - `npx ng lint lib` — pass (exit 0); 13 warnings remain in unchanged `src/lib/engine/uidecorators/DecafComponent.ts`.
  - C1–C18 — pass, 68 selected tests.
  - C20–C21 — pass, 2 selected tests. The doc-contract assertions were tightened after independent review.
  - C19 — deferred in round 1 because its prescribed proof required an out-of-scope edit to `src/app/AppRoutes.spec.ts`; authorized and passed in round 2.
  - Full `npx ng test app --watch=false` — 1,729 passed, 4 failed, 1 todo. One failure is the pre-existing login assertion in `src/app/AppRoutes.spec.ts` caused by its dirty-state `showMenu` removal; three failures are in the pre-existing untracked `src/lib/engine/contract/page-render-hook-contract.spec.ts`.
  - C22 — path proof executed and failed as expected because the ticket remains active. The orchestrator owns the move and final rerun.
  - `npm run docs` — skipped as explicitly forbidden.
- Feedback and attention: implementation follows the approved plan. No deviations beyond strengthening C20/C21 contract assertions after verifier feedback and reactivating the access-demo group for C19. Round 2 completed C19 after authorization. The active ticket move and C22 proof remain with the orchestrator.

### Round 2 — 2026-10-09

- Files changed this round:
  - `src/app/AppRoutes.spec.ts` — added `C19: migrated access declarations preserve demo route values`, asserting `reports.requires`, demo app keys, one `canActivate` callback, and inherited child keys.
  - `src/app/AppRoutes.ts` — re-enabled the existing access-demo group using per-slot `@uicanactivate` and the second-argument inheritance form so the route table emits the `reports` child required by C19.
  - `workdocs/ai/specs/smart-uiguard-slot-decorators/REPORT.md` — appended this round's evidence.
- Decision flag: `DECISION FLAGGED FOR REVIEW: reactivate the existing access-demo group vs keep it commented out — C19 requires the migrated AppRoutes table to emit reports.requires, so the group must participate in that table for the proof to exercise the real declaration.`
- C1–C18 — pass, 18 selected tests. C19 — pass, 1 selected test. C20–C21 — pass, 2 selected tests.
- Full app suite — 1,730 passed, 4 failed, 1 todo. The four failures and baseline comparison:
  - `src/app/AppRoutes.spec.ts` — `AppRoutes — login variants > the actual lazy loader resolves modelName without data.modelLoader or a component pin`: pre-existing. It failed when the feature source was reverted; the baseline retains the pre-existing removal of `showMenu: false` from the login route.
  - `src/lib/engine/contract/page-render-hook-contract.spec.ts` — `cached page render-hook contract > reruns every live node hook once after leave and enter`: pre-existing. It failed again with the feature source reverted.
  - `src/lib/engine/contract/page-render-hook-contract.spec.ts` — `cached page render-hook contract > keeps hooks and output subscriptions at one invocation per re-entry cycle`: pre-existing. It failed again with the feature source reverted.
  - `src/lib/engine/contract/page-render-hook-contract.spec.ts` — `cached page render-hook contract > skips destroyed and untracked component references`: pre-existing. It failed again with the feature source reverted.
- Baseline method: saved `git diff --binary HEAD` to `/tmp/uiguard-r2-baseline/worktree-diff.patch`; archived current versions of affected source files outside the repo; temporarily restored tracked feature source to `HEAD`, retaining the baseline login `showMenu` removal; ran the failing `AppRoutes.spec.ts` test and the complete untracked page-render contract spec; then restored the archive. Baseline run reproduced all four failures. No failure is caused by this feature.
- Gates: app, spec, and lib TypeScript checks pass; `ng-packagr` library build to temporary output passes; Storybook build to temporary output/cache passes with existing React `useSyncExternalStore` warnings; touched-TypeScript Prettier check passes; `git diff --check` passes; `ng lint lib` exits 0 with 13 warnings in unchanged `DecafComponent.ts`.
- No changes to the ticket. No commit. Temporary build output was automatically cleaned.

### Round 3 — 2026-10-09

- Files changed this round:
  - `src/app/AppRoutes.ts` — commented the `access` group back out using the new `@uiguard` second argument and `@uicanactivate` syntax; removed the now-unused `appAccessGuard` import; exported the real `AccessRoutes` class for the route proof. The `demos` decorators remain migrated.
  - `src/app/AppRoutes.spec.ts` — C19 now builds routes from the exported `AccessRoutes` class through `toAngularRoutes`, checks `reports.requires`, and retains the `demos` assertions.
  - `workdocs/ai/specs/smart-uiguard-slot-decorators/REPORT.md` — appended these results.
- Owner decision applied: keep the demo app unchanged. This resolves Round 2's flagged choice; `access` remains commented out.
- C19 — pass, 1 selected test.
- Full `src/app/AppRoutes.spec.ts` — 9 passed, 1 failed. Same pre-existing lazy-loader assertion: `AppRoutes — login variants > the actual lazy loader resolves modelName without data.modelLoader or a component pin`.
- `npx tsc -p tsconfig.app.json --noEmit` — pass.
- `npx tsc -p tsconfig.spec.json --noEmit` — pass.
- `npx prettier --check src/app/AppRoutes.ts src/app/AppRoutes.spec.ts` — pass.
- Removed Round 2 baseline patch, archive, and captured logs from `/tmp` after recording results.
- No ticket change. No commit.
