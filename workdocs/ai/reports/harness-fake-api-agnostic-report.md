# Harness fake API — framework-agnostic split report

Date: 2026-12-15
Branch: `DECAF-26_newForAngular`

## What was split

- **Agnostic core — `src/harness-ui/testing/harness-fixtures.ts`** (new): pure data
  builders previously in `harness-ui-testing.ts` (`taskView`, `boardColumn`,
  `boardView`, `taskRouteView`, `graphView`, `projectView`, `workspaceView`,
  `sessionSummary`, `workspaceActivity`, `workspaceIndexStatus`,
  `directoryResult`, `credentialBindingView`, `integrationBindingView`,
  `effectiveCredentialBinding`, `effectiveIntegrationBinding`, `fileText`,
  `agentProfileView`, `agentProfileVersion`, `agentTestBenchResult`,
  `agenticRunView`, `agenticSessionEvent`, `agentHierarchyNodeView`,
  `agentHierarchyView`, `resolvedHierarchyNode`, `resolvedAgentHierarchy`,
  `blockMix`, `workflowBlock`, `workflowView`, `workflowVersion`,
  `workflowRunView`, `workflowRunEvent`, `workflowValidation`), `HarnessApiMethod`,
  and `createHarnessApi(spy)` (default spy = identity, plain functions returning
  the same synchronous `of(...)` values as before; `spy` wraps each default
  implementation). Imports only `rxjs` and `api/types` types — no `vitest`, no
  `@angular/core/testing`.
- **Test adapter — `src/harness-ui/testing/harness-ui-testing.ts`** (modified):
  keeps its public surface (`export * from './harness-fixtures'`,
  `HarnessApiMethod`, all builders, `createFakeHarnessApi`, `FakeHarnessApi`,
  `createTranslateStub`, `harnessTestProviders`, `mountHarness`, `harnessRoot`,
  `settleFixture`, `normalizeText`, `componentStyles`, `buttonByText`,
  `expectNoAxeViolations`, the three stub components). `createFakeHarnessApi`
  delegates to `createHarnessApi<Mock>((implementation) => vi.fn(implementation))`
  and keeps the `overrides` replacement behavior. No spec changed a line.
- **Guard spec — `src/harness-ui/testing/harness-fixtures.spec.ts`** (new): reads
  the core file text and asserts no `vitest` / `@angular/core/testing` import;
  checks identity defaults are plain functions and that `spy` wraps every method.
- `src/harness-ui/public-api.ts` unchanged (testing helpers are not exported).

## Files touched

- `src/harness-ui/testing/harness-fixtures.ts` (new)
- `src/harness-ui/testing/harness-fixtures.spec.ts` (new)
- `src/harness-ui/testing/harness-ui-testing.ts` (modified)
- `workdocs/ai/reports/harness-fake-api-agnostic-report.md` (new)

## Gate results

| Gate | Before | After |
| ---- | ------ | ----- |
| `npm run test:fast -- --include='harness-ui/**/*.spec.ts' --include='lib/components/rich-content-channel.contract.spec.ts'` | 63 files, 824 tests passed, 0 failures | 64 files, 828 tests passed, 0 failures (+ new guard spec, 4 tests) |
| `tsc -p tsconfig.app.json --noEmit` | clean | clean |
| `tsc -p tsconfig.spec.json --noEmit` | clean | clean |
| `rtk proxy npm run lint` | clean (0 errors) | 0 errors; 2 pre-existing warnings in `src/gen-ui/components/genui-node/genui-node.component.ts` (other task's area, untouched) |

Note: `npx tsc --version` resolved to the global TypeScript 5.8.3 on PATH and
rejected the repo's `--ignoreDeprecations` value (TS5103); the typecheck was run
with the repo's local `./node_modules/.bin/tsc` (TypeScript 6.0.3).

## DECISION FLAGGED FOR REVIEW

- `createHarnessApi` return type is `Record<HarnessApiMethod, S>` where `S` is the
  spy type; the default `HarnessApiStub` is `(...args: unknown[]) => unknown`
  (untyped returns) because the default identity spy cannot preserve per-method
  signatures without a mapped type over `HarnessUiApi`. Stories that want the
  typed `HarnessUiApi` shape can inject/cast; a typed mapped default is a small
  follow-up if needed.

Token counts: not available.
