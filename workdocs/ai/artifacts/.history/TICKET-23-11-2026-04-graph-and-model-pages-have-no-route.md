---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "claude/sonnet-5.5"
resolved_session: "20b6a733-e219-4bdd-9e2e-2296f9eaf3e5"
resolved_at: "2026-12-04"
resolution: "fixed"
resolution_note: "Graph routes already existed. Registered the three /model routes, fixed the model page (modelId on the renderer, dead submit code, duplicate Back), translated radio/select read-only labels and formatted list-item dates by the active language."
---

# TICKET-23-11-2026-04 — Ported `graph` and `model` pages are not registered in the route table

## What was being done

On 2026-11-23 the upstream demo pages were compared with the local ones to list what is still missing. This gap was found there.

## What is missing

Route entries for pages whose files already exist locally:

- `src/app/pages/graph/` (`graph.page.ts`, `graph-workflow-create.modal.ts`, `graph-breadcrumbs.component.ts`, `list/`, `executions/`). The upstream route table declares `graph`, `graph/create`, `graph/read/:workflowId`, `graph/update/:workflowId`, `workflows`, `workflows/:workflowId` and `workflows/:workflowId/runs` (upstream `src/app/app.routes.ts`, the graph and workflows entries).
- `src/app/pages/model/` (`model.page.ts`, the parameterized model page). Upstream declares `model/:modelName`, `model/:modelName/:operation` and `model/:modelName/:operation/:modelId`.

## What stands in its place

Nothing. `src/app/AppRoutes.ts` is the only route table in the app and registers neither page (its `path: 'model'` entry is the model builder route under `builders`). No route or menu file references `GraphPage`, `WorkflowListPage`, `WorkflowExecutionListPage` or `ModelPage`; outside their own folders and specs, only Storybook stories do (`src/stories/graph.page.stories.ts`, `graph-node-workflows.stories.ts`, `workflow-list.stories.ts`, `workflow-execution-list.stories.ts`, `model.page.stories.ts`). The graph and model paths render the not-found page on the running dev server (checked in the in-app browser).

## What is blocked by its absence

The graph/workflow demo and the parameterized model page cannot be reached from the menu or by URL, while their code is compiled and tested.

## Suggested starting point

Add the routes following `workdocs/ai/skills/decaf-angular-pages` (route entries with menu metadata and i18n keys in the app catalogs, providers for the hosted components, lazy `loadComponent`), or decide to remove the pages together with their stories. Check first whether the pages still match the current engine API. The model page was last changed on 2026-10-20 (`bd3708b7`), before the secondary-entry-points merge (`f60a1fcb`, 2026-11-11); the graph pages arrived after that merge (`f0a5ec22`, 2026-11-13) and were last touched by a spec-only commit on 2026-11-23 (`2cbeb1f7`).

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
