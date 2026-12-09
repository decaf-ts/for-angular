---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "claude/sonnet-5.5"
resolved_session: "20b6a733-e219-4bdd-9e2e-2296f9eaf3e5"
resolved_at: "2026-12-02"
resolution: "wontfix"
resolution_note: "Same pre/post hook design as upstream for-angular; build:lib is the supported path."
---

# TICKET-23-11-2026-06 — The lib build only works through its npm prebuild hook (`npx ng build lib` exits 1)

## What was being done

On 2026-11-23, while restoring the quality gates (`npx ng lint lib`, `npm run docs`, `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`) on branch `feat/forAngularMergePrepare`, the library build was checked as a direct Angular CLI target, the way every other gate is run.

## What is missing

The library build is not self-contained: it depends on an npm lifecycle hook that runs only through `npm run`.

- `package.json`: `"prebuild:lib": "npm run icons:sprite && npm run build:lib-css && node ./bin/lib-package-root.js copy"`, `"build:lib": "ng build lib --configuration development && npm run build:tools"`, `"postbuild:lib": "node ./bin/lib-package-root.js clean"`.
- `bin/lib-package-root.js` copies `package.json`, `README.md`, `LICENSE.md` and `NOTICE` from the repository root into `src/` (the ng-packagr package root) before the build and deletes them after it. The copies are gitignored and are absent in a clean tree (`src/package.json` does not exist between builds).
- `npx ng build lib --configuration development` never runs `prebuild:lib`, so ng-packagr finds `src/ng-package.json` without a `package.json` next to it and exits 1 with "Cannot discover package sources at .../src/ng-package.json as 'package.json' was not found".
- Emulating the hook by hand (`node ./bin/lib-package-root.js copy`, then the CLI target, then `clean`) builds the package but skips `npm run build:tools`, so `dist/lib/tools` is not produced and a stale copy is left behind or lost depending on the state of `dist/`.
- `npm run watch` (`ng build lib --configuration development --watch`) has the same dependency on a previous `build:lib` run.

Blocked by the absence: any script, CI step or agent gate that calls the Angular CLI target directly reports a false build failure, and a partial manual emulation yields an incomplete `dist/lib`.

## Suggested fix or starting point

Pick one and record it in `README.md`:

1. Document `npm run build:lib` as the only supported way to build the library (smallest change, the current behavior); or
2. Move the copy step into the builder configuration so the `lib` target is self-contained: ng-packagr resolves `package.json` from the `deleteDestPath`/`dest` package root, so either point the build at a prepared root or replace the root-level files through an `angular.json` asset/`prebuild` step; or
3. Make `bin/lib-package-root.js` idempotent from the `build:lib` script itself (drop the reliance on the `pre`/`post` hook names), and let `npm run watch` run it first too.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
