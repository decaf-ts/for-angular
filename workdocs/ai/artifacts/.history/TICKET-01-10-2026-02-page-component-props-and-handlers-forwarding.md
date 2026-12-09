---
author: claude/claude-opus-5-5
session: 970523c8-8f3b-40a4-b1aa-b52162bb82dc
date: 2026-10-01
resolved_by: "claude/sonnet-5.5"
resolved_session: "38b06d86-902d-44f8-a704-ff3e7bafca6b"
resolved_at: "2026-10-08"
resolution: "fixed"
resolution_note: "Route handlers now act like @uihandlers: the page forwards handlers() to ngx-decaf-renderer, the renderer passes them in the render request, and the engine merges them into the root definition props.handlers after toFieldDefinition, before bindRegistries. The route wins per key; decorator-only keys stay. Works for model and tag sources, no global metadata mutation. Verified by route-handlers-contract.spec.ts (5 cases) and live on /handlers/route (Route handler fired: submit, render hooks of the decorator kept) vs /handlers/classes (unchanged)."
---

# TICKET — Forward component props and handlers through the default page

## Context

At the time of report, the routes migration left the default `DcfPageComponent` able to render any
component by tag, but it forwarded only `component`, `model`/`modelName` and `globals` to the
`ngx-decaf-renderer` (`src/lib/components/page/page.component.html`). Route `page` props became
page inputs and route `handlers` stayed on the page directive — they did not reach the rendered
component.

## What is missing

1. ~~**Component props**~~ — RESOLVED (2026-10-01, model-builder verified on screen): a route model
   with `@uimodel(tag, props)` renders through the default page as a lone model (tag + inputs come
   from the decorator); direct-component routes forward inputs through the page's `props` input
   (route `page.props` data key) into the renderer's `[props]`. Reference:
   `src/app/models/ModelBuilderPageModel.ts`, `AppRoutes.modelBuilder`, `DcfPageComponent`.
2. ~~**Handlers**~~ — RESOLVED (2026-10-08): the default page now forwards route handlers to the
   renderer; the engine merges them over root `@uihandlers` by key before resolving registries.

## Suggested fixes (withdrawn)

- The selected implementation is documented below. No page-side event fallback or metadata mutation.

## Resolution 2026-10-08

Cause: route transformation already emitted `data.handlers`, but the default page did not forward
that input and `toFieldDefinition` applies model `@uihandlers` after global props. Owner rule: route
handlers use the same class/function resolution as `@uihandlers`; route values replace matching
keys and model-only keys stay. The page forwards handlers through `ngx-decaf-renderer`; the engine
merges them into the root definition after `toFieldDefinition`, then `bindRegistries` resolves them.

Files: page template, renderer request, engine request/interface types, route demo, English/Portuguese
menu labels, page README, renderer/pages skills, and project Decisions. Contract coverage is in
`src/lib/engine/contract/route-handlers-contract.spec.ts` (cases a–e).

## References

- Lesson L-128 (`workdocs/ai/LESSONS.md`); report in
  `workdocs/ai/specs/.history/features/done-guard-decorator-2026-09-30/` (round-1 flags);
  `src/lib/directives/page.directive.ts` (`handleEvent`), `src/lib/components/renderer/renderer.component.ts` (`props` input).
