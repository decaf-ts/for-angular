---
author: claude/sonnet-5.5
session: 38b06d86-902d-44f8-a704-ff3e7bafca6b
date: 2026-10-09
resolved_by: 'claude/sonnet-5.5'
resolved_session: '38b06d86-902d-44f8-a704-ff3e7bafca6b'
resolved_at: '2026-10-09'
resolution: 'fixed'
resolution_note: 'Indexed-access type replaced by the UiRouteViewModelSource alias; jsdoc exits 0 in a scratch run'
---

# TICKET-09-10-2026-01 - npm run docs fails on an indexed-access JSDoc type

## Context

- Found on 2026-10-09 by the delegate that ran the documentation review gates on the
  `refs1_formServiceRefactor` branch. The delegate was documentation-only and did not change the
  annotation, which is outside its scope.
- Command: `npm run docs`, whose script is
  `npx rimraf ./docs && mkdir docs && npx jsdoc -c ./workdocs/jsdocs.json -t ./node_modules/better-docs`.
- Result: exit code 1 with two "Unable to parse a tag's type expression" errors from the jsdoc
  catharsis type parser.

## What is missing

The API documentation build cannot pass. The two parse errors point at the TypeScript-only
indexed-access type `IDcfPageView['model']`, declared at
[page.directive.ts:73](file:///home/demerson/development/saaskit/angular/src/lib/directives/page/page.directive.ts#L73)
(`private resolvedViewModelSource?: IDcfPageView['model'];`).

- The type is unchanged. It was already present at the commit before today's documentation round,
  so today's changes did not introduce it.
- The exact JSDoc tag lines that carry the type were not captured. The jsdoc output has not yet
  been read to locate them.
- Lesson L-141 in `workdocs/ai/LESSONS.md` documents the cause: catharsis parses JSDoc types, not
  TypeScript, so indexed access `X['y']`, readonly modifiers and `NonNullable<X['y']>` inside tag
  braces fail even when `tsc` is green.

## Suggested fix

1. Locate the failing tags without touching the repo `./docs` folder. Run the docs build in a
   scratch copy, or read the jsdoc output and find the tags that mention `IDcfPageView['model']`.
   Do NOT run `npm run docs` in the working tree without care: it deletes `./docs`.
2. In the tag braces, replace the indexed-access type with a JSDoc-friendly form: a named exported
   alias (for example `type IDcfUiRouteViewModel = IDcfPageView['model']` in the types module
   used by the page directive) or a plain union.
3. Re-run `npm run docs` until it exits 0. Keep the TypeScript declaration itself unchanged.

## Blocked by its absence

- The API documentation build (`npm run docs`) cannot be used as a gate until this is fixed.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it.
