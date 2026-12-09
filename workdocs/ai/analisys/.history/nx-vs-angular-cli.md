# Analysis: Nx vs. plain Angular CLI for lib/app output, schematics, CLI and graph

Date: 2026-09-24. Status: input for a pending user decision. Nothing was changed in the repository.

## Question

Should this repository adopt Nx (as `refs/flowbite-angular` does) to get separate `apps` and `lib` build outputs, generators/schematics, a CLI and room for a `graph` library, or stay on the Angular CLI?

## What the references do

| Reference                | Tooling          | Layout                                                                                                                         | Generators                                                                                                                                         |
| ------------------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `refs/flowbite-angular`  | Nx 22 + pnpm     | `apps/{docs,storybook}`, `libs/{flowbite-angular,tools}` (folder shown as `comps/` in the ref), one `project.json` per project | Nx generators in the `tools` lib (`component`, `documentation`, `storybook`), registered in `generators.json`, need `@nx/devkit` and `@nx/angular` |
| `for-angular` (upstream) | Angular CLI, npm | Two projects in one `angular.json` (`for-angular`, `for-angular-app`), `schematics/` package, `src/graph/` module              | Angular Devkit schematics (`component`, `page`), published with the package; `src/cli-module.ts` is a thin `commander` wrapper over `ng generate`  |
| This repo                | Angular CLI, npm | `lib` (root `.`) + `app`, `ng-package.json` dest `dist/lib`                                                                    | none yet                                                                                                                                           |

Output folders (`dist/apps/*`, `dist/libs/*`) come from `outputs` in each Nx `project.json` and from `dest` in `ng-package.json`; they are a path convention, not an Nx-only capability.

## Comparison

| Criterion                                                                         | Nx                                                                                                             | Angular CLI (current)                                 | Weight here                                          |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------- |
| Separate `dist/lib` and `dist/app`                                                | Yes                                                                                                            | Yes (`ng-package.json` dest, app `outputPath`)        | none                                                 |
| Build cache, `affected`, `run-many`                                               | Yes                                                                                                            | No                                                    | low: 1 lib + 1 app                                   |
| Project dependency graph and boundary rules                                       | Yes                                                                                                            | No                                                    | low: graphify/codegraph already cover the code graph |
| Generator ergonomics                                                              | `@nx/devkit` (`generateFiles`, `Tree`)                                                                         | `@angular-devkit/schematics` (more verbose)           | medium                                               |
| Generators usable by package consumers                                            | No: `nx g` needs an Nx workspace                                                                               | Yes: `ng g <pkg>:<schematic>`                         | high: upstream ships schematics to consumers         |
| Migration cost                                                                    | Restructure repo, one `project.json` per project, reconnect Storybook, Capacitor/Ionic, custom esbuild builder | none                                                  | high                                                 |
| New dependencies (need explicit approval)                                         | `nx`, `@nx/angular`, `@nx/devkit`, `@nx/js`, `@nx/eslint`                                                      | none                                                  | high                                                 |
| Several publishable libs later (lib, graph, cli)                                  | Natural fit                                                                                                    | Possible via secondary entry points or extra projects | depends on decision below                            |
| Alignment with upstream for-angular (this repo becomes the new Decaf for-angular) | Diverges                                                                                                       | Same tooling                                          | high                                                 |

## The graph module

Upstream `src/graph/` (about 167 files: `NgxGraphDirective`, save/history/autosave services, node catalog, parameter renderers) is consumed as `@decaf-ts/for-angular/graph`. It is a workflow-graph editor, unrelated to graphify. It needs an external backend to run and test. How upstream resolves `/graph` (path mapping vs. secondary entry point) was not verified.

| Option                      | Mechanism                                                                                  | Nx needed                               |
| --------------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------- |
| A. Secondary entry point    | `ng-package.json` inside `src/graph/`, same package, `ng build lib` emits `dist/lib/graph` | No                                      |
| B. Separate library project | New project in `angular.json` and its own npm package                                      | No (Nx only makes multi-package easier) |

## Findings

| Severity | Finding                                                                                                                                                                |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| info     | The desired `dist` shape (lib and app outputs) is reachable without Nx.                                                                                                |
| medium   | Schematics for consumers must be Angular Devkit; Nx generators cannot serve them. Nx would only cover internal, dev-time generators.                                   |
| medium   | Upstream `src/cli-module.ts` `generateSchematics` runs `cd schematics` as a separate command, which does not change the cwd of later commands; that flow looks broken. |
| low      | Upstream `.npmignore` only excludes `/schematics/node_modules`; confirm the `schematics/` folder is actually published with the `dist` package.                        |
| low      | Upstream `schematics/package.json` pins Angular Devkit 20.3 while the root is on 21.                                                                                   |

## Recommendation

Stay on the Angular CLI. Port the upstream Devkit schematics, keep the graph as a secondary entry point if it comes in, and keep the CLI in the same package (optional peer dependencies for `commander`, `@decaf-ts/utils`, `@decaf-ts/logging`), or drop it if `ng g` is enough. Revisit Nx only if the repository grows into a multi-package monorepo (several independently versioned libs).

## Open decisions

| #   | Decision                               | Options                                                                                   |
| --- | -------------------------------------- | ----------------------------------------------------------------------------------------- |
| 1   | Nx or Angular CLI                      | Recommended: Angular CLI                                                                  |
| 2   | Folder name for the schematics package | `schematics/` (upstream name) or `tools/` (flowbite name, room for cli and other tooling) |
| 3   | CLI                                    | Same package, or drop it                                                                  |
| 4   | Graph                                  | Secondary entry point, separate package, or out of scope for now                          |

Note: `@decaf-ts/for-angular` is a temporary package name; the component prefix is `ngx-decaf`.
