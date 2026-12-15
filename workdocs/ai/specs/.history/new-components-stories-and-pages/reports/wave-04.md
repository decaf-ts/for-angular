# Wave 4 completion report - harness pure page stories I

## Delivered

7 story files and 7 companion specs under `src/stories/harness-ui/`, flat in the package folder per the Interface contract:

| Component | Story | Companion spec |
| --- | --- | --- |
| `HarnessPromptEvalPage` | `harness-prompt-eval-page.stories.ts` | `harness-prompt-eval-page.stories.spec.ts` |
| `HarnessEvalsPage` | `harness-evals-page.stories.ts` | `harness-evals-page.stories.spec.ts` |
| `HarnessEvalRunPage` | `harness-eval-run-page.stories.ts` | `harness-eval-run-page.stories.spec.ts` |
| `HarnessEvalResultsPage` | `harness-eval-results-page.stories.ts` | `harness-eval-results-page.stories.spec.ts` |
| `HarnessProvidersPage` | `harness-providers-page.stories.ts` | `harness-providers-page.stories.spec.ts` |
| `HarnessProviderManagerComponent` | `harness-provider-manager.stories.ts` | `harness-provider-manager.stories.spec.ts` |
| `HarnessRunnersPage` | `harness-runners-page.stories.ts` | `harness-runners-page.stories.spec.ts` |

Every story imports its component from `@decaf-ts/for-angular/harness-ui`, uses `getStoryMeta` and `darkModeTemplate`, takes its inputs from the `ops` and `hr` presets in `src/stories/utils/harness-story-data.ts` (Wave 3), wires every output with `fn()`, covers the inputs/unions/states named in the Wave 4 table, and closes with a `Dark mode` story that enters in dark and carries the in-canvas toggle. No fake API was copied and no story imports vitest.

## Coverage per component

- **Prompt Eval Page:** default `ops` playground (variants, model chips, dataset/graders labels, comparison results, fixed/regressed case detail), `HR scenario` preset, `running` (disabled Run comparison), `error` alert, without case detail, empty results, `runComparison`/`addVariant`/`promote`/`saveAsSuite`/`variantChange` outputs, dark mode.
- **Evals Page:** default `ops` suites/runs, `HR scenario`, `Tabs` gallery for every `activeTab` value (`overview`, `cases`, `runs`, `datasets`, `graders`, `settings`), `Runs tab`, search interaction (filtered suite + empty result via `play`), no selection, empty, loading, error, `selectSuite`/`newRun`/`duplicateSuite`/`openRun`/`searchChange` outputs, dark mode.
- **Eval Run Page:** default run with passing case trace, `HR scenario` with failing case selected, failing case trace (`ops-case-2`), running run progress (`ops-run-15`), empty results, loading, error, `selectCase`/`stop`/`rerunFailed`/`openResults` outputs, dark mode.
- **Eval Results Page:** default `ops` results (tiles, comparison, trend, distribution, failing case), `HR scenario`, failed run (`ops-run-13`), no failures, without comparison, loading, error, `exportReport`/`promote`/`openCase` outputs, dark mode.
- **Providers Page:** default `ops` catalog/health (`connected`, `catalog`, `unavailable`)/spend meters/budget (`warning`) and embedded manager, `HR scenario` (`ok` budget), without budget, hard-stop budget, unset budget, management disabled, empty catalog, busy test, removal confirm with pinned sessions, submit error, submit success, every output wired, dark mode.
- **Provider Manager:** default records with test results, default/enabled/credential badges, `HR scenario`, add form pre-filled from the preset, credential-optional add form, validation errors on submit (`play`), edit form (`play`), busy test, removal confirm with and without pinned sessions, submit error, success message, empty records, every output wired, dark mode.
- **Runners Page:** default snapshot (healthy and degraded runners, credentials, registration, assignment, readiness strip), `HR scenario`, catalog-only cards without snapshot, pending mutation, loading, error, empty, `refresh`/`registerRunner`/`assignRunner` outputs, dark mode.

## i18n

All translation keys rendered by the seven components exist in `src/lib/i18n/data/{en,pt}.json`, including the dynamic prefixes `harness.evals.tab.*`, `harness.evals.tabHint.*` and `harness.ai.providers.health.*`. No locale catalog was edited and no key gap was found.

## Data shape

- All story inputs come from `ops` / `hr` in `src/stories/utils/harness-story-data.ts`; story-specific overrides (error messages, budgets, removal results, pending mutation, initial drafts) are deterministic inline objects typed by the exported harness-ui interfaces.
- None of the seven components injects `HarnessUiApi` or `ActivatedRoute`, so no story provider is required beyond the global Storybook wiring.

## Deviations / flagged decisions

- `harness-evals-page.stories.ts` uses `play` interactions for the search states (`Search`, `SearchEmpty`) because the search query is an internal signal, not an input.
- `harness-provider-manager.stories.ts` uses `play` interactions for `ValidationErrors` and `EditForm` (internal form-open/submit state).
- No component code, public API or locale catalog was changed; only story files, companion specs and this report were added.

## Documented symbols

- Each story file carries an `@module`/`@description`/`@summary` header listing the states it covers.

## Gates

- `npm run test:fast -- --include='stories/harness-ui/harness-prompt-eval-page.stories.spec.ts' --include='stories/harness-ui/harness-evals-page.stories.spec.ts' --include='stories/harness-ui/harness-eval-run-page.stories.spec.ts' --include='stories/harness-ui/harness-eval-results-page.stories.spec.ts' --include='stories/harness-ui/harness-providers-page.stories.spec.ts' --include='stories/harness-ui/harness-provider-manager.stories.spec.ts' --include='stories/harness-ui/harness-runners-page.stories.spec.ts' --filter='Storybook contract'` → 7 files, 21 tests passed.
- `npm run storybook:build` → exit 0; `dist/storybook/for-angular/index.json` has entries for all seven `Components/Harness/*` titles with every exported story.
- `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit` → exit 0.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → exit 0.
- `rtk proxy npm run lint` → 0 errors; 2 pre-existing warnings in `src/gen-ui/components/genui-node/genui-node.component.ts` (owned by `TICKET-15-12-2026-06`, unrelated to this wave).

## Tokens

- implementer: not available
