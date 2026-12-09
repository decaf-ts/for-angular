---
generated_at: 2026-09-27T00:00:00Z
goal: "ng test app fails to build — unit-test builder resolves buildTarget to custom-esbuild, templates (.html) unhandled"
---

# TICKET-27-09-2026-02 — vitest unit-test runner cannot build any spec (html loader missing)

## What was being done

On 2026-09-27, while implementing the lang-toggle component, `ng test app --watch=false --include="**/lang-toggle*"` was run as the verification gate. Control runs (`**/theme-toggle*`, `**/badge.component.spec.ts`) fail identically, so the breakage is independent of the new code.

## What is missing

`ng test app` fails for every spec: the `@angular/build:unit-test` builder warns that the resolved `buildTarget` uses `@angular-builders/custom-esbuild:application` ("not supported... unexpected behavior or build failures may occur"), then "Application bundle generation failed" with `No loader is configured for ".html" files` (e.g. `src/lib/components/utils/theme-toggle/theme-toggle-button.component.html`). The custom-esbuild pipeline bypasses the Angular template loader the unit-test builder expects. The `test` target in `angular.json` declares no explicit `buildTarget`; it defaults to `app:build`, which is the custom-esbuild builder.

## What currently stands in its place

No unit tests can run in this workspace state (not even specs unrelated to recent changes). Library template type-checking still works via `ng build lib` (compile itself succeeds; only the known manifest step fails, see TICKET-27-09-2026-01), and live verification via `ng serve app` works.

## What is blocked by its absence

The whole unit-test gate (`ng test app`), including the lang-toggle spec authored with this change and the ~1200-suite regression run.

## Suggested starting point

Either pin an explicit supported `buildTarget` for the `test` target (e.g. a plain `@angular/build:application` variant of the app build without the custom esbuild plugins), or configure the unit-test builder so the vitest pipeline handles component `templateUrl` assets the same way the supported `@angular/build:application` path does. Suspect a behavior change introduced by the `@angular/build` 21.2.24 resolution, since this command ran green earlier on 2026-09-27.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
