---
author: claude/sonnet-5.5
session: unknown
date: 2026-12-23
resolved_by: "claude/sonnet-5.5"
resolved_session: "unknown"
resolved_at: "2026-12-23"
resolution: "fixed"
resolution_note: "pdf-parse alias stub, engine fixtures snapshot (no /workflows import), filter story setup, fallbackLang, favicon link"
---

# BUG-23-12-2026-01 - Storybook dev server logs Vite and persistence errors

## Found while

Orchestrating the control-size token smell survey, item 1 (filter component). Started the dev server
with `npm run storybook` (port 6006) on 2026-12-23 to give the owner a URL for the `Filter` story
(`for-angular-filter--default`). The owner reported the Storybook showing errors.

## Symptom and evidence

Server log (`npm run storybook`):

```
Vite Internal server error: Failed to resolve import "pdf-parse" from
"node_modules/.cache/storybook/10.6.9/.../sb-vite/deps/..." Does the file exist?
Plugin: vite:import-analysis
  parse = yield import("pdf-parse");   // GraphExecutionError: Read PDF node requires the 'pdf-parse' dependency
```

```
WARN SaasKit Storybook.dcf-angular.getModelAndRepository -
[InternalError][500] No persistence flavour set. Please initialize your adapter
```

```
The `useDefaultLang` and `defaultLanguage` options are deprecated. Please use `fallbackLang` instead.
```

Browser console on `http://localhost:6006/`:

- `SB_PREVIEW_API_0009 (NoStoryMatchError): Couldn't find story matching 'for-angular-filter--default.'`
  (seen only on the first load while the index was still compiling; the story id exists afterwards).
- Three `404 (Not Found)` resource loads.

Reproduce: `npm run storybook`, open `http://localhost:6006/?path=/story/for-angular-filter--default`,
read the server log and the browser console.

## Investigation result (history search)

Not a regression: the `pdf-parse` fix only covers the production build.

- Chain: `src/stories/utils/graph-backend-mock.ts:8` imports `basicWorkflowFixturesById` from
  `@decaf-ts/as-graph/workflows` (whole engine, including the Read PDF node that does `import("pdf-parse")`).
  The mock is reached by `header.stories.ts:11` (so every dev session), `diagrams/graph-renderer.stories.ts:19`,
  `graph.page.stories.ts` and `graph-node-workflows.stories.ts`. `pdf-parse` is not in `package.json`.
- Earlier fix: commit `f34c89812` (2026-12-09) added `build.rolldownOptions.external: ['pdf-parse']` in
  `.storybook/main.ts:69`. That applies to the build only, not to the dev pre-bundle (`vite:import-analysis`).
  The `/workflows` import entered in `e52315bbf` / `113fd4bcc` (2026-12-10).
- Minimal fix: `resolve.alias` `/^pdf-parse$/` to an empty stub in `viteFinal`. Cleaner: drop the `/workflows`
  import from the mock and use `/shared` or local fixtures (also honours the bundle wall).
- "No persistence flavour set": no adapter bootstrap in `.storybook/preview.ts`; stories that trigger it not traced.
- The three 404s are not in the server log (likely favicon); check the browser network tab.

## Where to start

- `pdf-parse`: the graph engine's Read PDF node is being pulled into a Storybook bundle. The
  `@decaf-ts/as-graph` engine must stay out of Angular code (only `@decaf-ts/as-graph/shared` is allowed,
  see `src/diagrams/components/graph/bundle-wall.spec.ts`). Find which story or module imports the engine
  and remove the import, or mark `pdf-parse` as external/optional in `.storybook/main.ts`.
- `No persistence flavour set`: a story renders a model without initializing an adapter
  (`dcf-angular.getModelAndRepository`); check `.storybook/preview.ts` for the adapter bootstrap.
- Identify the three 404 URLs from the browser network tab.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
