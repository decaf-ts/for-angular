# Wave 11 completion report - demo pages top 10 #5-#7

## Delivered

3 demo pages + 3 page specs under `src/app/pages/harness/`, their routes/menu entries in `src/app/AppRoutes.ts`, both app catalogs (`src/assets/i18n/en.json`, `pt.json`), and deterministic demo API data for projects, credentials, integrations and agentic runs:

| Route | Page | Hosted components | Menu key |
| --- | --- | --- | --- |
| `/harness/projects` | `ProjectsPage` (`app-projects-page`) | `HarnessProjectsPage` (`ngx-decaf-harness-projects-page`), `HarnessProjectSettings` (`ngx-decaf-harness-project-settings`), `HarnessScopedCredentialsComponent` (`ngx-decaf-harness-scoped-credentials`), `HarnessScopedIntegrationsComponent` (`ngx-decaf-harness-scoped-integrations`) | `menu.harness.projects` |
| `/harness/providers` | `ProvidersPage` (`app-providers-page`) | `HarnessProvidersPage` (`ngx-decaf-harness-providers-page`), `HarnessProviderManagerComponent` (`ngx-decaf-harness-provider-manager`) | `menu.harness.providers` |
| `/harness/agentic-run` | `AgenticRunPage` (`app-agentic-run-page`) | `HarnessAgenticRunPage` (`ngx-decaf-harness-agentic-run`) | `menu.harness.agenticRun` |

- `src/app/pages/harness/harness-demo-api.ts`: added deterministic scoped credentials/integrations, project mutations (`createProject`, `updateProject`, `assignProjectWorkspace`, `clearProjectWorkspace`), agentic run data (`agenticRun`, `startAgenticRun`, `cancelAgenticRun`, `sessionEvents`) and a data-URL SSE stream URL (`agenticRunStreamUrl`) so the hosted pages run without a backend. The stream emits `agentic/run-start`, `agentic/delegate` and `agentic/warning` frames, keeping the run active for cancel.
- `menu.harness.projects`, `menu.harness.providers`, `menu.harness.agenticRun` added to both app catalogs (EN + PT); `harnessDemo.providerSaved` and `harnessDemo.providerRemoved` added for the demo host success messages.
- `src/app/AppRoutes.spec.ts`: harness route expected list extended with the three Wave 11 lazy pages.

## Coverage per page

- **ProjectsPage:** page shell/title and all four hosted components; project cards (3), summary, project selection/inspector; project settings summary and edit panel; project-scoped credential/integration panels with project, workspace and organization effective sources; workspace-scoped standalone credential/integration panels with workspace override and organization inheritance. Live browser check also selected `People Operations` and confirmed effective-source attributes.
- **ProvidersPage:** page shell/title and both hosted components; provider catalog with connected/unavailable/catalog health states; budget warning chip and per-provider spend meters (84% OpenAI meter); manager records with default/credential-configured/credential-missing badges; edit flow; removal confirmation with pinned session and confirmed delete; create validation errors and successful create with a `secretRef:` credential reference.
- **AgenticRunPage:** page shell/title and hosted component; hierarchy context (`Operations Pod`) and root orchestrator selection; session delegation tree wired to durable session events; streamed `agentic/delegate` and `agentic/warning` frames; usage tokens and budget-exceeded state; child conversation selection; cancel action changing status to `cancelled`.
- **Navigation:** all three routes render their page selector directly and when reached from the harness sidebar menu links.

## Documented symbols

- Module headers and JSDoc added on `projects.page.ts`, `providers.page.ts`, `agentic-run.page.ts` and their three page specs.
- `harness-demo-api.ts` module summary updated; JSDoc added to `demoAgenticRun`, `demoAgenticStreamUrl`, `demoCredentials`, `demoIntegrations` and `createHarnessDemoApi`.
- `ProvidersPage` handlers (`handleCreate`, `handleUpdate`, `handleRemoveRequest`, `handleRemoveConfirm`, `handleRemoveCancel`, `handleTest`, `handleDefaultSet`) documented.
- No library component, directive or public API was changed, so no library JSDoc needed updating.

## Deviations / flagged decisions

- **Demo API extension:** `harness-demo-api.ts` was extended with Wave 11 fixtures and stateful mutations, keeping the shared deterministic helper asynchronous-free and test-only-import-free.
- **Providers page composition:** `HarnessProvidersPage` is hosted with `providerManagement=false` and `HarnessProviderManagerComponent` is hosted separately so both page-table selectors are present and the manager flows are driven by the page state; `HarnessProvidersPage` still receives the records/default/test inputs for health badges.
- **Agentic stream fixture:** `agenticRunStreamUrl` returns a `data:text/event-stream` URL with a trailing blank line after the last frame; the component's SSE parser only yields complete blank-line-terminated frames. The run stays running (no `agentic/run-end`) so the cancel action remains demonstrable.
- **App catalog:** added `harnessDemo.providerSaved` / `harnessDemo.providerRemoved` (EN + PT) for host-published manager success messages; no consumer-owned `harness.*` copy was copied into the app catalogs.
- **Baseline test failures:** full app test run still shows the pre-existing 13 failures in `src/app/models/CategoryModel.spec.ts` and `src/app/models/ngx-providers.spec.ts`, untouched by this wave (existing artifacts `BUG-15-12-2026-05` and baseline report).

## Gates

- `npm run test:app -- --include='app/pages/harness/projects/projects.page.spec.ts' --include='app/pages/harness/providers/providers.page.spec.ts' --include='app/pages/harness/agentic-run/agentic-run.page.spec.ts' --filter='Page contract'` → 8 files passed, 56 tests passed.
- `npm run test:app -- --include='app/AppRoutes.spec.ts' --filter='harness demo pages'` → 1 file passed, 2 tests passed.
- `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit` → 0 errors.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → 0 errors.
- `rtk proxy npm run lint` → 0 errors, 2 pre-existing warnings in `src/gen-ui/components/genui-node/genui-node.component.ts` (`TICKET-15-12-2026-06`).

## Browser verification

Test server: `npm start` on port 8110. Routes verified live with Playwright (screenshots saved under `workdocs/ai/reports/wave-11-shots/`, ignored by git; no console errors other than the pre-existing `isolatedModules` compiler warning):

- `/harness/projects`: page title `Projects`; 3 project cards (`Operations Hub`, `People Operations`, `Shared Platform`), summary and settings select `Operations Hub (OPS)`; selecting `People Operations` updates inspector; project credential source `OPENAI_API_KEY` = `project`, workspace integration source `github` = `workspace`; workspace credential/integration sections show workspace override and organization inheritance. Shots: `projects.png`, `projects-settings-panels.png`, `projects-workspace-panels.png`.
- `/harness/providers`: page title `Providers`; catalog health `openai=connected`, `anthropic=unavailable`, `groq=catalog`, `ops-gateway=connected`; budget state `warning`; 3 spend meters; manager shows 3 records with default/configured/missing credential badges. Shots: `providers.png`, `providers-manager.png`.
- `/harness/agentic-run`: page title `Agentic Run`; hierarchy `Operations Pod`, orchestrator `ops-orchestrator`; 2 delegation nodes; warning `Demo budget guardrail at 80%.`; usage `1240 in · 480 out`; budget-exceeded flag; child conversation meta `Triage specialist · ops-triage · depth 1`; stop sets status `cancelled`. Shots: `agentic-run.png`, `agentic-run-cancelled.png`.
- Harness sidebar links resolve `/harness/projects`, `/harness/providers` and `/harness/agentic-run`, and clicking each renders the matching page selector.

## Tokens

- implementer: not available
