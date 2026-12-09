---
author: claude/sonnet-5.5
session: 01SKGD1LZRtrNsNpmGKEXV6o
date: 2026-10-07
resolved_by: "claude/sonnet-5.5"
resolved_session: "01SKGD1LZRtrNsNpmGKEXV6o"
resolved_at: "2026-10-07"
resolution: "obsolete"
resolution_note: "superseded by TICKET-07-10-2026-01: diagnosis was reframed as a missing feature in the page, not a defect in the decorator"
---

# BUG — @uipage cannot override the rendered mode

## Context

On 2026-10-07, while making the demo route `/layout-replica-grid` ([src/app/AppRoutes.ts](file:///home/demerson/development/saaskit/angular/src/app/AppRoutes.ts) `layoutReplicaGrid`, model `ProductGridLayout`) a CRUD route. It now expands to CRUD (list + `/create`) after `@uilistmodel` was added to `ProductGridLayout` ([src/app/layouts/ProductGridLayout.ts](file:///home/demerson/development/saaskit/angular/src/app/layouts/ProductGridLayout.ts)) and the pinned `operation: CREATE` removed. The layout work of that day (flexMode row = `ngx-decaf-grid` + `dcf-flex-mode` marker, no `ngx-decaf-flex`) was committed by the owner; this bug is what remains unfinished.

## Symptom

The list view (no operation) renders `ngx-decaf-list` for the SAME model as the CRUD form (`ProductGridLayout`, not persisted), so it is always empty. The flex sibling `/layout-replica` lists `AIModel` through a hand-written page ([src/app/pages/layout-replica/layout-replica.page.html](file:///home/demerson/development/saaskit/angular/src/app/pages/layout-replica/layout-replica.page.html)). The route has no working way to say "list this other model".

Reproduce: open http://localhost:4200/layout-replica-grid and read the model of the `ngx-decaf-list` component (ng.getComponent): it is a ProductGridLayout instance.

## Root Cause

The `@uipage` config ALREADY has `views: { list: { tag, props }, crud: { tag, props } }` ([IDcfUiRouteViews](file:///home/demerson/development/saaskit/angular/src/lib/engine/interfaces.ts) in src/lib/engine/interfaces.ts ~line 144). The route transformation ([src/lib/engine/helpers.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/helpers.ts) lines ~401-417) turns it into route data keys:

- `views.list.tag` → `data['component']` (HAS a consumer: the `component` input of DcfPageComponent, [src/lib/components/page/page.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/page/page.component.ts) line ~95)
- `views.list.props` → `data['listProps']` (NO consumer)
- `views.crud.props` → `data['formProps']` (NO consumer)
- `views.crud.tag` → `data['renderers']` (NO consumer: DcfPageComponent has no `renderers` input and page.component.html does not pass `[renderers]` to the renderer; only [src/stories/renderer.stories.ts](file:///home/demerson/development/saaskit/angular/src/stories/renderer.stories.ts) binds `[renderers]` on the renderer directly)

Nothing in application code declares `views` ([src/app/AppRoutes.ts](file:///home/demerson/development/saaskit/angular/src/app/AppRoutes.ts) does not); only specs ([src/lib/engine/uidecorators/decorators.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/engine/uidecorators/decorators.spec.ts): lines 204, 277, 306-307, 325, 336, 379, 1038-1047) and old spec docs under workdocs/ai/specs/features/uiroutes/ reference it, and they only assert the generated data.

`listProps` in [src/lib/directives/page/page.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/page/page.directive.ts) (line ~59) is a fixed `computed` ({ model: this.modelName(), operations, type, createButton, route }) that ignores the route's `listProps`; `globals` (line ~101) picks it when there is no operation. Lesson L-076 explains why route data must not bind the render context directly, so the consumer has to be explicit in the page.

Evidence of the failed attempt: `@uipage({ ..., page: { props: { model: AIModel.name } } })` did not change the list model, because [page.component.html](file:///home/demerson/development/saaskit/angular/src/lib/components/page/page.component.html) binds `[tag] [model] [props]` together and with `[model]` present the renderer takes the model branch whose decorators win over `props`.

## Suggested Resolution

Make the page consume what the route already produces — merge route `listProps` (and `formProps`, `renderers`) into the page's list globals / form globals / renderer inputs — then declare `views: { list: { props: { model: <AIModel> } } }` on the grid route. 

Before coding: read the upstream for-angular page/list wiring and [src/lib/engine/uidecorators specs](file:///home/demerson/development/saaskit/angular/src/lib/engine/uidecorators/decorators.spec.ts); confirm with the owner which of the three dead keys to wire (they all belong to the same gap). Do not add properties, keys or methods.

## Secondary Observation

On `/layout-replica-grid` the inner AIModel layout inside the fieldset gets `cols=1, flexMode=false` because the fieldset forwards `modelProps()['flexMode']` from the ROOT model ([src/lib/components/fieldset/fieldset.component.html](file:///home/demerson/development/saaskit/angular/src/lib/components/fieldset/fieldset.component.html) line ~57), while AIModel declares `@uilayout('ngx-decaf-crud-form', true, 1)` ([src/alfred/AI/AIModel.ts](file:///home/demerson/development/saaskit/angular/src/alfred/AI/AIModel.ts) line 20); all inner fields come out `1-1`. Open question for the owner: does the fieldset use the child model's own @uilayout, or do inner layouts inherit from the root and should the grid model use a grid-oriented child?

## Closing Instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
