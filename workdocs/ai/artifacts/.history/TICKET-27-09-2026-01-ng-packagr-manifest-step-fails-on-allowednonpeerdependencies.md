---
generated_at: 2026-09-27T00:00:00Z
goal: "ng-packagr build fails at 'Writing package manifest' step — @angular-devkit/architect missing from allowedNonPeerDependencies"
---

# TICKET-27-09-2026-01 — ng-packagr manifest step fails on missing allowedNonPeerDependencies entry

## What was being done

On 2026-09-27, while implementing the builder-dashboard drag-in + settings change set, `ng build lib` was run as a verification gate (library sources compiled clean, FESM/DTS emitted with zero warnings).

## What is missing

`ng build lib` fails at the trailing **"Writing package manifest"** step: `@angular-devkit/architect` is declared in `package.json` `dependencies`, but is not listed in `ng-package.json` `allowedNonPeerDependencies`, so ng-packagr's manifest generation rejects the build's exit. The compiled artifacts themselves are produced correctly — only the packaging manifest step errors.

## What currently stands in its place

Library build outputs are generated; CI/consumers relying on a clean `ng build lib` exit code see a failure despite a healthy compile. Same area as the earlier `@angular-devkit/architect`-missing install fix (see memory of the 2026-09-27 storybook repair).

## What is blocked by its absence

A green `ng build lib` gate; any pipeline or agent workflow that uses the build exit code to decide whether the library compiles.

## Suggested starting point

Add `@angular-devkit/architect` to `allowedNonPeerDependencies` in `ng-package.json` (or move it out of the library's dependency set if it is only needed by the app builder), then confirm `ng build lib` exits 0 end to end.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
