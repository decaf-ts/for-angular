# Wave 12 completion report - demo pages top 10 #8-#10

## Delivered

3 demo pages + 3 page specs under `src/app/pages/harness/`, their routes/menu entries in `src/app/AppRoutes.ts`, both app catalogs (`src/assets/i18n/en.json`, `pt.json`), and deterministic page data:

| Route | Page | Hosted components | Menu key |
| --- | --- | --- | --- |
| `/harness/prompt-eval` | `PromptEvalPage` (`app-prompt-eval-page`) | `HarnessPromptEvalPage` (`ngx-decaf-harness-prompt-eval-page`) | `menu.harness.promptEval` |
| `/harness/integrations` | `IntegrationsPage` (`app-integrations-page`) | `HarnessIntegrationsPage` (`ngx-decaf-harness-integrations-page`) | `menu.harness.integrations` |
| `/harness/dsw-workspace` | `DswWorkspacePage` (`app-dsw-workspace-page`) | `DcfDswSidebarComponent` (`ngx-decaf-dsw-sidebar`), `DcfDswSessionHeaderComponent` (`ngx-decaf-dsw-session-header`), `DcfDswComposerShellComponent` (`ngx-decaf-dsw-composer-shell`), `DcfDswSettingsDrawerComponent` (`ngx-decaf-dsw-settings-drawer`) | `menu.harness.dswWorkspace` |

- `PromptEvalPage`: page-local deterministic fixtures (title, base prompt, A/B variants, model ids, dataset/graders, comparison results with a regression, fixed case detail) and local state for every intent: variant edits update the variant list, model chip selection syncs through `selectedModelsChange`, add-variant adds the C concise variant + result, run comparison enters/exits `running`, promote/save update a page status line. No API needed (the hosted component is purely presentational).
- `IntegrationsPage`: provides `createHarnessDemoApi()` via `HarnessUiApi` so the hosted page renders provider groups, provider detail, project/workspace scope switches and scoped credential/integration bindings CRUD against the in-memory fake; no network request leaves the page.
- `DswWorkspacePage`: composes the sidebar, session header, composer shell and settings drawer with local signals: sidebar collapse, plugin selection and new-session outputs; session header status cycle through the menu; composer draft, running/stop, permissions toggle, notice and projected slots; settings drawer open with a page-local renderer-backed `DswWorkspaceSettingsModel` (`@uimodel('ngx-decaf-crud-form')`, workspace and auto-save fields) and an empty-models state; drawer closes on close button, Escape and scrim.
- `menu.harness.promptEval`, `menu.harness.integrations` and `menu.harness.dswWorkspace` added to both app catalogs (EN + PT). The DSW page's own labels/actions and the prompt-eval status copy were added under `harnessDemo.promptEval` and `harnessDemo.dsw` (EN + PT).
- `src/app/AppRoutes.spec.ts`: harness route expected list extended with the three Wave 12 lazy pages.

## Coverage per page

- **PromptEvalPage:** page shell/title/hosted component; A/B variant cards and editable prompt textarea (edit updates page state); model chips with `aria-pressed` selection; dataset and grader labels; comparison table rows and best-row marking, leading/baseline/cost-delta tiles; fixed case detail (case id, diff, baseline/variant outputs); regression panel with regression entry; run comparison (`running` disables the run button then returns); add-variant creates the C variant and its result; promote and save-as-suite update the status line.
- **IntegrationsPage:** page shell/title/hosted component; three provider groups and provider selection (`jira` → `github`); project-scope credential rows and effective sources (`OPENAI_API_KEY` project, `GITHUB_TOKEN` workspace, `JIRA_TOKEN` organization) and integration bindings (`github` project, `jira` organization); credential create/remove and inherited-key override/remove; integration create/remove and inherited-provider override/remove; workspace-scope switch rendering workspace sections with effective sources.
- **DswWorkspacePage:** page shell/title and all four hosted component instances; sidebar projection slots (brand/sessions/footer), collapse/expand, three plugin states active/inactive/error with plugin selection feedback, new-session feedback; session header title/subtitle, initial `Idle` status, status menu opening with idle/running/done/error options and status changes; composer initial draft, editing updates page draft, notice, permissions toggle (`aria-pressed`), projected tools slot, running state through send (`aria-busy`, stop button) and stop; settings drawer open with a renderer materializing `ngx-decaf-crud-form`, close button, Escape close, and the empty state.
- **Navigation:** all three routes render their page selector from the harness sidebar menu links.

## Documented symbols

- Module headers and JSDoc on `prompt-eval.page.ts`, `integrations.page.ts`, `dsw-workspace.page.ts` and their three page specs; handlers on `PromptEvalPage` and `DswWorkspacePage` documented.
- No library component, directive or public API was changed, so no library JSDoc needed updating.

## Deviations / flagged decisions

- **`DECISION FLAGGED FOR REVIEW` — app catalog placeholders use single-brace syntax** (`harnessDemo.promptEval.promoted = "Variant {variant} marked for promotion."`, `harnessDemo.dsw.pluginOpened = "Plugin {label} selected."`) because the app's custom `I18nParser` (library `sf()` parser) resolves `{param}`, not `{{param}}`. The new page specs provide `I18nParser` as `TranslateParser` like `charts.page.spec.ts`, so the interpolation is asserted as the running app renders it.
- **Composer slot defect found (not fixed, out of scope):** the Wave 12 table asks for composer slots. `DswWorkspacePage` projects accessory, dock, tools and footer slot elements; in the running app only the tools slot renders (inside `.dcf-dsw-composer-shell__tools-slot`), because `DcfDswComposerShellComponent` uses case-sensitive camelCase attribute selectors in `contentChild('[dswComposerAccessory]')`/`[dswComposerDock]`/`[dswComposerFooter]` while Angular lowercases template attribute names. The component spec works around this by overriding `hasDock`/`hasAccessory`/`hasFooter`. Filed as `workdocs/ai/artifacts/BUG-15-12-2026-07-dsw-composer-shell-projected-slots-never.md`; no library file was changed. The page keeps the correct projection markup and the spec asserts the rendering tools slot plus the sidebar slots.
- **Demo API reuse:** `integrations.page.ts` provides `createHarnessDemoApi()` (no `src/stories` import, no vitest/test-only import); `prompt-eval` and `dsw-workspace` use deterministic page-local data.
- **Baseline test failures:** full app test run still shows the pre-existing failures in `src/app/models/CategoryModel.spec.ts` and `src/app/models/ngx-providers.spec.ts` (untouched by this wave; existing artifacts `BUG-15-12-2026-05` and the baseline report).

## Gates

- `npm run test:app -- --include='app/pages/harness/prompt-eval/prompt-eval.page.spec.ts' --include='app/pages/harness/integrations/integrations.page.spec.ts' --include='app/pages/harness/dsw-workspace/dsw-workspace.page.spec.ts' --filter='Page contract'` → 11 files passed, 71 tests passed (3 new files included).
- `npm run test:app -- --include='app/AppRoutes.spec.ts' --filter='harness demo pages'` → 1 file passed, 2 tests passed.
- `./node_modules/.bin/tsc -p tsconfig.app.json --noEmit` → 0 errors.
- `./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit` → 0 errors.
- `rtk proxy npm run lint` → 0 errors, 2 pre-existing warnings in `src/gen-ui/components/genui-node/genui-node.component.ts` (`TICKET-15-12-2026-06`).

## Browser verification

Test server: `npm start` on port 8110 (started because 8110 was not responding; reused no other server). Routes verified live with Playwright (screenshots under `workdocs/ai/reports/wave-12-shots/`, ignored by git; no console errors; warnings are the pre-existing `SessionRamAdapter` localStorage warning and the reactive-form disabled warning):

- `/harness/prompt-eval`: title `Prompt Eval`, page + hosted selector rendered, variant cards, 3 comparison rows, fixed case detail; add variant created variant C, model chip `claude-haiku-4.5` toggled to `aria-pressed=true`, promote updated status, run comparison re-ran and returned to enabled. Shots: `prompt-eval.png`.
- `/harness/integrations`: title `Integrations`, hosted selector rendered, 3 provider groups, initial provider `jira` switched to `github`; effective credential sources `openai=project`, `github=workspace`, `jira=organization`; add-credential form opened; workspace scope toggle rendered workspace sections. Shots: `integrations.png`.
- `/harness/dsw-workspace`: title `DSW Workspace`, all four DSW components rendered; sidebar collapsed/expanded, 3 plugin states; status menu opened and status became `Running`; permissions toggled to `aria-pressed=true`; settings drawer opened with renderer materializing `ngx-decaf-crud-form`, closed on Escape; empty-settings trigger rendered `No settings available`. Composer slots: tools slot rendered; dock/accessory/footer missing (see BUG-15-12-2026-07). Shots: `dsw-workspace.png`, `dsw-settings-drawer.png`.
- Harness sidebar menu links list `/harness/prompt-eval`, `/harness/integrations` and `/harness/dsw-workspace`; each route renders its matching page selector.

## Tokens

- implementer: not available
