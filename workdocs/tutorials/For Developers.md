## **_Initial Setup_**

#### if you use GitHub

create a new project using this one as a template.

clone it `git clone <project>` and navigate to the root folder `cd <project>`

add a `.token` file containing your access token to the git repository (allows for git opts to work seamlessly).

run `npm run set-git-auth` to update your repo's git config to include the token

#### If your project has private dependencies or publishes to private npm registries, create an `.npmrc` containing:

```text
@<scope1>:registry=https://<ADDRESS>.com/api/v4/packages/npm/
@<scope2>:registry=https://<ADDRESS>.<DOMAIN>.com/api/v4/packages/npm/
//<ADDRESS>.<DOMAIN>.com/:_authToken=${TOKEN}
//<ADDRESS>.<DOMAIN>.com/api/v4/groups/<GROUP_ID>/packages/npm/:_authToken=${TOKEN}
//<ADDRESS>.<DOMAIN>.com/api/v4/projects/<PROJECT_ID>/packages/npm/:_authToken=${TOKEN}
```

Changing:

- <ADDRESS> to `gitlab` or `github` (or other);
- <DOMAIN> to your domain if any (if you are using plain gitlab or GitHub, remove "<DOMAIN>" and the extra dot);
- <GROUP_ID> to your project's group id (if any). otherwise remove this line
- <PROJECT_ID> to your project's id

### Installation

Requirements: Node.js 22 or newer and npm 10 or newer.

Run `npm install` (or `npm run do-install` when installing private `@decaf-ts/*` dependencies with an `NPM_TOKEN`
or `.npmtoken`) to install the dependencies. `postinstall` runs `npm run patch-env`, which renders
`envs/env.template` into `src/environments/environment.ts` using the selected `ENV_CONTEXT`
(`.env.local` by default; `patch-env:local|dev|prod` select the context). `do-install` also regenerates the
icon sprites and the Tailwind library CSS (`build:icons`, `build:lib-css`).

### Scripts

Day-to-day commands (run them through `npm`):

| Command                   | What it does                                                 |
| ------------------------- | ------------------------------------------------------------ |
| `npm install`             | Install dependencies                                         |
| `npm start`               | Serve the test app on http://localhost:8110 with live reload |
| `npm run build`           | Build the library, the app and the tools (development)       |
| `npm run build:lib`       | Build the library and the tools to `dist/lib`                |
| `npm run build:app`       | Build the app to `www`                                       |
| `npm run watch`           | Rebuild the library on change (development)                  |
| `npm test`                | Run all unit tests once (Vitest through `ng test`)           |
| `npm run coverage`        | Same suite with v8 coverage in `workdocs/reports/coverage`   |
| `npm run test:tools`      | Build and test the schematics and CLI in `tools/`            |
| `npm run lint`            | Lint the library (`ng lint for-angular`)                     |
| `npm run lint-fix`        | Lint all projects and apply auto-fixes                       |
| `npm run format`          | Format the repository with Prettier                          |
| `npm run format:check`    | Check formatting without writing                             |
| `npm run storybook`       | Start Storybook on http://localhost:6006 with live reload    |
| `npm run storybook:build` | Build static Storybook to `dist/storybook/lib`               |
| `npx ng lint app`         | Lint the app project                                         |

Useful extra flags:

```bash
npx ng serve for-angular-app --port 8200            # custom port
npx ng build for-angular --configuration development
```

Other scripts kept from the template:

- `do-install` - installs dependencies with `NPM_TOKEN` (falling back to `.npmtoken`), then builds the icon sprites and
  Tailwind library CSS;
- `update-scripts`: will pull the GitHub actions, templates, and style configs from the [for-angular](https://github.com/decaf-ts/for-angular) repository, overwriting the existing.
- `on-first-run`: runs `npx update-scripts --boot` for the initial template setup;
- `set-git-auth` - change git config to include the token (no longer requires manual auth);
- `postinstall` - runs `npm run patch-env` to render `envs/env.template` into `src/environments/environment.ts`;
- `patch-env` / `patch-env:local` / `patch-env:dev` / `patch-env:prod` - render the environment file for a context;
- `flash-forward` - updates all dependencies with npm-check-updates and reinstalls. Take care, this may not be desirable in some cases;
- `reset` - removes the working tree, re-checks out and pulls the repository, then runs `do-install`. Destructive;
- `build:lib-css` / `check:lib-css` - regenerate or verify the committed Tailwind library assets;
- `prepare-pr`: same as prepare-release;
- `prepare-release` - defines the commands to run prior to a new tag (linting, production build, tests and documentation generation);
- `release` - triggers a new tag being pushed to master (via `./bin/tag-release.sh`);
- `clean-publish` - cleans the package.json for publishing;
- `drawings` - compiles all DrawIO `*.drawio` files in the `workdocs/drawings` folder to png and moves them to
  the `workdocs/resources` folder;
- `uml` - compiles all PlantUML `*.puml` files in the `workdocs/uml` folder to png and moves them to
  the `workdocs/resources` folder;
- `docs` - compiles all the coverage, drawings, uml, jsdocs, and md docs into a readable web page under `./docs`. Will be made available at [GitHub Pages](https://decaf-ts.github.io/for-angular);
- `publish-docs` - publishes the content of `./workdocs/confluence` to confluence according to the config at `./workdocs/confluence/.markdown-confluence.json`.
  Uses [markdown-confluence](https://markdown-confluence.com/introduction.html). Check their documentation for configuration details;

#### Git hooks

Git hooks are managed by [lefthook](https://lefthook.dev) through `lefthook.yml`. `npm install` installs them (the
`prepare` script runs `lefthook install`). Each run prints a per-job summary (passed, failed or skipped, with timing).

| Hook            | Job              | What it does                                                                                           |
| --------------- | ---------------- | ------------------------------------------------------------------------------------------------------ |
| `pre-commit`    | `clean-temp`     | Runs `bin/pre-commit-clean.mjs`: removes Playwright temp folders and empties `workdocs/reports/*`. Blocks the commit on failure |
| `pre-commit`    | `graphify`       | `graphify update .` and stages `graphify-out/graph.json` and `GRAPH_REPORT.md`. Skipped without `graphify` or `graphify-out/`; a failure only prints a warning |
| `pre-commit`    | `codegraph`      | `codegraph sync -q .`. Skipped without `codegraph` or `.codegraph`; a failure only prints a warning    |
| `post-checkout` | `codegraph-sync` | `codegraph sync -q .` on branch checkouts only                                                         |
| `post-merge`    | `codegraph-sync` | `codegraph sync -q .`                                                                                  |

`pre-push` has no jobs. Run a hook by hand with `npx lefthook run pre-commit` (or `post-merge`, `post-checkout`).

## Stack

| Tool         | Version                                   | Role                                                                   |
| ------------ | ----------------------------------------- | ---------------------------------------------------------------------- |
| Angular      | 21.2                                      | Framework (standalone components, zone.js change detection)            |
| Ionic        | 9                                         | UI components (`@ionic/angular`)                                       |
| Tailwind CSS | 4                                         | Utility CSS through PostCSS                                            |
| Vite         | 7 (bundled in `@angular/build`)           | Dev server used by `ng serve`                                          |
| esbuild      | via `@angular-builders/custom-esbuild` 21 | App bundler (`ng build` / `ng serve`), extended by `esbuild.config.mjs` |
| Storybook    | 10 (`@storybook/angular-vite`)            | Component workshop and docs                                            |
| ng-packagr   | 21                                        | Library packaging                                                      |
| Vitest       | 4                                         | Unit tests                                                             |
| ESLint       | 9 + angular-eslint 21                     | Linting                                                                |

## Project layout

Both projects live in a single `angular.json` and share `src/`, following the same structure as `@decaf-ts/for-angular`.

```text
.
├── angular.json          # projects: "for-angular" (library) and "for-angular-app" (app)
├── esbuild.config.mjs    # custom esbuild plugins for the app build
├── vitest.config.ts      # Vitest runner config (coverage, reporters)
├── bin/                  # build, release and dev scripts (patch-env, build-tools-assets, ...)
├── tools/                # schematics and CLI shipped with the package (built by `build:tools`)
├── tests/                # package, fixture and Playwright tests
├── .storybook/           # Storybook config (main.ts, preview.ts, tsconfig)
├── .postcssrc.json       # Tailwind PostCSS plugin
├── tsconfig.json         # shared compiler options + "@decaf-ts/for-angular" path alias
├── tsconfig.lib.json     # library build (development)
├── tsconfig.lib.prod.json# library build (production, partial compilation)
├── tsconfig.app.json     # test app build
├── tsconfig.spec.json    # unit tests
└── src
    ├── ng-package.json   # ng-packagr config for the library
    ├── lib/              # the library root entry point
    │   └── public-apis.ts# public API entry point
    ├── <entry>/          # secondary entry points: barcode, calendar, camera, charts, code-editor,
    │                     # cron, diagrams, gantt, kanban, math, scanner, scrum, storyboard
    ├── app/              # the test application (Ionic sidemenu)
    ├── stories/          # story helpers, story models and the stories that show no single component
    ├── assets/           # app assets
    ├── environments/     # app environments (prod replacement in angular.json)
    ├── assets/theme/variables.scss
    ├── global.scss       # app global styles (imports assets/main.scss)
    ├── tailwind.css      # Tailwind entry (imports tailwind.theme.css)
    ├── index.html
    └── main.ts
```

| Project | Type        | Root      | Output     | Selector prefix |
| ------- | ----------- | --------- | ---------- | --------------- |
| `for-angular` | library     | `src/lib` | `dist/lib` | `ngx-decaf` |
| `for-angular-app` | application | `src` | `www` | `app` |

## Developing the library

Root library code goes in `src/lib/`; every public symbol must be exported from `src/lib/public-apis.ts`. Each secondary entry point under `src/<entry>/` exports from its own `public-api.ts`.

Generate code with the Angular CLI targeting the `lib` project. Files are created in `src/lib/components`, `src/lib/services` and `src/lib/directives`, with SCSS styles:

```bash
npx ng g component my-button --project for-angular
npx ng g service my-data --project for-angular
npx ng g directive my-focus --project for-angular
```

Component selectors must use the `app` or `ngx-decaf` prefix (kebab-case, e.g. `ngx-decaf-my-button`); directive/attribute selectors use `ngx-decaf` kebab-case (e.g. `[ngx-decaf-my-focus]`). ESLint enforces it.

`ng g component` resolves to the Ionic toolkit generator (`cli.schematicCollections`). It adds an empty `ngOnInit`, which triggers the `no-empty-lifecycle-method` lint warning: implement it or remove it.

Example:

```ts
// src/lib/components/my-button/my-button.component.ts
import { Component, input } from '@angular/core';
import { IonButton } from '@ionic/angular';

@Component({
  selector: 'ngx-decaf-my-button',
  imports: [IonButton],
  template: `<ion-button class="uppercase">{{ label() }}</ion-button>`,
  styleUrl: './my-button.component.scss',
})
export class MyButtonComponent {
  readonly label = input.required<string>();
}
```

```ts
// src/lib/public-apis.ts
export * from './components/my-button/my-button.component';
```

Core peer dependencies of the published package: `@angular/animations`, `@angular/common`, `@angular/compiler`, `@angular/core`, `@angular/forms`, `@angular/platform-browser`, `@angular/platform-browser-dynamic`, `@angular/router`, `@ionic/angular`, `@ngx-translate/core`, `@ngx-translate/http-loader`, `ionicons`, `rxjs`, plus the decaf-ts runtime libraries below. Feature entry points add optional peers (`@angular/cdk` for `/kanban` and `/scrum`, `echarts`, `mathlive`, `cronstrue`, `@decaf-ts/as-graph`, `ng-diagram`, `@ai-sdk/angular`, CodeMirror, etc.) — see the entry-point table in the README.

### decaf-ts libraries

The same `@decaf-ts` libraries used by `@decaf-ts/for-angular` are installed as dev dependencies (and declared as peers for the runtime ones):

| Package                                                                                                                                                                                                                                                                  | Kind                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------- |
| `@decaf-ts/core`, `@decaf-ts/db-decorators`, `@decaf-ts/decoration`, `@decaf-ts/decorator-validation`, `@decaf-ts/for-http`, `@decaf-ts/injectable-decorators`, `@decaf-ts/logging`, `@decaf-ts/transactional-decorators`, `@decaf-ts/ui-decorators` | runtime (peer + dev) |
| `@decaf-ts/styles`                                                                                                                                                                                                                                                       | runtime dependency (installed with the package) |
| `@decaf-ts/as-graph` | optional runtime peer (graph UI and `/agent`, `/diagrams`) |
| `@decaf-ts/cli`, `@decaf-ts/utils`                                                                                                                                                                                                                                       | tooling (dev only; `@decaf-ts/cli` is an optional peer for the CLI entry) |

```ts
import { Model, model, required } from '@decaf-ts/decorator-validation';

@model()
export class User extends Model {
  @required()
  name!: string;
}
```

## Using the library in the test app

The app imports the library straight from source through the `@decaf-ts/for-angular` path alias, so there is no need to build the library first and changes reload live:

```ts
import { MyButtonComponent } from '@decaf-ts/for-angular';

@Component({
  selector: 'app-folder',
  imports: [MyButtonComponent],
  template: `<ngx-decaf-my-button label="Save" />`,
})
export class FolderPage {}
```

App pages and components are generated with the Ionic toolkit or the Angular CLI (both default to standalone + SCSS):

```bash
npx ng g @ionic/angular-toolkit:page settings --project for-angular-app
npx ng g component widgets/card --project for-angular-app
```

Routes live in `src/app/AppRoutes.ts` and are wired through application providers in `src/app/app.config.ts` (bootstrapped from `src/main.ts`).

## Styling

SCSS is the style language everywhere: component files, inline styles (`inlineStyleLanguage: scss`) and global styles.

Global styles, in load order (`angular.json` → `for-angular-app` → `build.options.styles`):

1. `src/assets/main.scss` – decaf component styles and `--dcf-*` tokens
2. `src/tailwind.css` – Tailwind utilities (imports `src/tailwind.theme.css`)
3. `src/app.scss` – app/global overrides and graph theme tokens
4. `src/assets/theme/variables.scss` + `src/assets/theme/overrides/*.scss` – theme variables/overrides

### Tailwind

Tailwind CSS 4 is wired through `.postcssrc.json` (`@tailwindcss/postcss`); there is no `tailwind.config.js`. Utilities are generated from the class names found in the sources, and the dev server recompiles them on every change (live reload picks up new classes).

Tailwind's preflight (CSS reset) is intentionally not imported: Ionic ships its own normalize, and preflight breaks Ionic slot spacing (for example icon/label gaps in `ion-item`).

Use utilities in templates:

```html
<p class="text-sm text-gray-500 md:text-base">Hello</p>
```

Use `@apply` inside a component SCSS file by adding `@reference` at the top:

```scss
@reference "tailwindcss";

.title {
  @apply text-emerald-600 underline;
}
```

Customise the shared theme in `src/tailwind.theme.css` with an `@theme` block:

```scss
@theme {
  --color-brand: #3880ff;
}
```

### Consumer Tailwind entry

Consumers can compile library and app utilities together from the shipped package entry. Add `@tailwindcss/postcss` to the consumer's dev dependencies and configure its `.postcssrc.json`:

```json
{
  "plugins": {
    "@tailwindcss/postcss": {}
  }
}
```

Create `src/tailwind.css`:

```css
@import "@decaf-ts/for-angular/assets/tailwind.consumer.css";
@source "./**/*.{html,ts}";
```

Register `src/tailwind.css` in the consumer `angular.json` `build.options.styles` array. Also register `node_modules/@decaf-ts/for-angular/assets/main.no-core.scss` there to retain the library's Sass utilities and theme variables without `core.css`, which the Tailwind entry replaces. Keep any existing Ionic override stylesheet after these entries. The package entry scans compiled library templates under `fesm2022`; the consumer's `@source` line scans its own templates. The generated package theme and dark variant come from the library Tailwind entry during `npm run build:lib-css`.

Consumers that do not run Tailwind should keep using `@decaf-ts/for-angular/assets/main.scss`, which includes precompiled `core.css`.

## App build (custom esbuild)

The `app` project uses `@angular-builders/custom-esbuild:application` and `:dev-server`, the same builders as `@decaf-ts/for-angular`. They behave like the stock `@angular/build` builders (Vite dev server, esbuild bundling) and load the plugins listed in `esbuild.config.mjs`.

`esbuild.config.mjs` enables esbuild `keepNames`, so class and function names survive minification. The `@decaf-ts` decorators rely on `constructor.name` at runtime.

Add more esbuild plugins by appending them to the exported array:

```js
export default [
  {
    name: 'keepNames',
    setup(build) {
      build.initialOptions.keepNames = true;
    },
  },
  // { name: 'my-plugin', setup(build) { ... } },
];
```

## Storybook

Storybook 10 runs through the `for-angular:storybook` and `for-angular:build-storybook` targets (`@storybook/angular-vite`).

| File                       | Purpose                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------- |
| `.storybook/main.ts`       | Story globs (`src/**/*.stories.*`), addons, static dirs, Vite config (aliases, zone.js async/await downlevel) |
| `.storybook/preview.ts`    | Global decorators: Ionic providers, zone.js change detection, `<ion-app>` wrapper, autodocs |
| `.storybook/tsconfig.json` | TypeScript config for stories                                                               |

Notes:

- Global styles (Tailwind, Ionic theme, Ionic core) and Ionic assets/icons are configured on the targets in `angular.json`.
- `experimentalZoneless` is `false` because the app uses zone.js (Storybook enables zoneless by default on Angular 21).

A story lives beside its component (`<component folder>/<name>.stories.ts`). `src/stories/` keeps the shared
helpers (`utils/`), the story models (`models/`), the seed and setup files, and the stories that show no single
component: `configure`, `form-elements-gallery`, `dashboard.page` and `model-builder.page`.

```ts
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { MyButtonComponent } from './my-button.component';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const meta: Meta<MyButtonComponent> = {
  title: 'Components/My Button',
  component: MyButtonComponent,
  ...getStoryMeta([], [], { parameters: { dcfFrame: 'default' }, args: { label: 'Save' } }),
};
export default meta;

type Story = StoryObj<MyButtonComponent>;

export const Default: Story = {};
export const Long: Story = { args: { label: 'Save and continue' } };
```

Stories are excluded from the app build (`tsconfig.app.json`).

## Linting

`eslint.config.mjs` (flat config):

- `@eslint/js` recommended, `typescript-eslint` recommended + stylistic, `angular-eslint` TypeScript and template (recommended + accessibility) rules
- `eslint-plugin-unused-imports`
- Selector prefixes: components `app` or `ngx-decaf`; directives `ngx-decaf` (kebab-case)
- Ignored: `src/app/**`, `src/stories/**/*.ts`, `**/*.spec.*`, `tests/**`
- Type-aware linting through `parserOptions.projectService`, because `tsconfig.json` is solution-style (project references)

`.prettierrc`: 2 spaces, single quotes, semicolons, `trailingComma: es5`, LF. Print width is 120 for TypeScript, 100 for JS/JSON/styles and 80 for HTML (one attribute per line). Prettier skips files ignored by `.gitignore`.

This repo comes with eslint + prettier preconfigured to the default standards.

Please configure your IDE to recognize these files and perform automatic validation and fixes on save:
 - Webstorm:
   - eslint recommended setup [here](../assets/ws-eslint-setup.png)
   - prettier recommended setup [here](../assets/ws-prettier-setup.png)
 - VSCode(ium):
   - eslint recommended setup preconfigured under `.vscode/settings.json`
   - prettier recommended setup preconfigured under `.vscode/settings.json`

## Testing

Unit tests use Vitest through the Angular `unit-test` builder with a jsdom environment. `src/test-setup.ts` polyfills `window.matchMedia` (which Ionic needs) and cleans up leftover Ionic overlays between specs.

- `npm test` - runs all unit tests once (Vitest through `ng test`);
- `npm run test:all -- --include='<glob relative to src>'` - runs one spec (`npm test` does not forward extra arguments);
- `npm run coverage` - same suite with coverage in `workdocs/reports/coverage`;
- Spec files sit next to the code as `*.spec.ts`.

## Documentation

The repository proposes a [way to generate documentation](./Documentation.md) that while still not ideal, produces very consistent results.

There are 3 steps in generating the documentation (automated in CI):

- `npm run drawings` - generates png files from each drawing in the `workdocs/drawings` folder and moves them to the `workdocs/resources` folder (requires Docker);
- `npm run uml` - generates png files from each PlantUML diagram in the `workdocs/uml` folder and moves them to the `workdocs/resources` folder (requires Docker);
- `npm run docs` - runs `node ./bin/build-scripts.cjs --docs`, which compiles the included workdocs into `README.md`, generates JSDoc with the better-docs template, and copies docs/assets into `./docs`.

The produced `docs` folder contains the resulting documentation;

## Continuous Integration/Deployment

While the implementation for gitlab and GitHub are not perfectly matched, they are perfectly usable.

The template comes with ci/cd for :

- gitlab (with caching for performance):
  - stages:
    - dependencies: Installs dependencies (on `package-lock.json` changes, caches node modules);
    - build: builds the code (on `src/*` changes, caches `lib` and `dist`);
    - test: tests the code (on `src/*`, `test/*` changes, caches `workdocs/{resources, badges, coverage}`);
    - deploy:
      - deploys to package registry on a tag (public|private);
      - deploys docker image to docker registry (private);
      - Deploys the documentation to the repository pages;
- github:
  - jest-test: standard `install -> build -> test` loop;
  - jest-coverage: extracts coverage from the tests;
  - codeql-analysis: Code quality analysis;
  - snyk-scan: Vulnerability scanning
  - pages: builds the documentation and deploys to GitHub pages
  - release-on-tag: issues a release when the tag does not contain `-no-ci` string
  - publish-on-release: publishes to package registry (following the release) when the tag does not contain the `-no-ci` string
  - Requires Variables:
    - CONSECUTIVE_ACTION_TRIGGER: secret to enable actions to trigger other actions;
    - NPM_TOKEN: npm registry token
  - CI Pages Setup:
    - Enable Pages via a GitHub action: ![pages-via-action](../assets/gh-pages-by-action.png)
    - Secure Workflows via GitHub action: ![secure-workflows](../assets/gh-allow-workflows.png)
    - Allow GitHub pages via GitHub action for tags: ![environment-rules](../assets/gh-environment-rules.png)

### Releases

This repository automates releases in the following manner:

- run `npm run release -- <major|minor|patch|version> <message>`:
  - if arguments are missing, you will be prompted for them;
- it will run `npm run prepare-release` npm script;
- it will commit all changes;
- it will push the new tag;

If publishing to a private repo's npm registry, make sure you add to your `package.json`:

```json
{
  "publishConfig": {
    "<SCOPE>:registry": " https://<REGISTRY>/api/v4/projects/<PROJECT_ID>/packages/npm/"
  }
}
```

Where:

- `<SCOPE>` - Is the scope of your package;
- `<REGISTRY>` - your registry host;
- `<PROJECT_ID>` - you project ID number (easy to grab via UI in gitlab or by
  running `$("meta[name=octolytics-dimension-repository_id]").getAttribute('content')` in the repository page in github);

### Publishing

Build and publish the library from its output folder:

```bash
npm run build:lib
cd dist/lib
npm publish
```

The production build uses partial compilation (`tsconfig.lib.prod.json`), as required for libraries published to npm.

Unless the `-no-ci` flag is passed in the commit message to the `npm run release` command, publishing will be handled
automatically by github/gitlab (triggered by the tag).

When the `-no-ci` flag is passed, publish manually from the built output folder (`cd dist/lib && npm publish`). This
assumes:

- you have previously run `npm run release`;
- publishing is configured in `.npmrc` and `package.json`;
- any token for special access is available to npm (`NPM_TOKEN` or `.npmtoken` for `do-install`).

### Repository Structure

The full tree and the projects table are in [Project layout](#project-layout). Folders that matter for documentation and
tooling:

- `bin/` - build, release and dev scripts (`tag-release.sh`, `lib-package-root.js`, `patch-env`, ...);
- `tools/` - schematics and CLI shipped with the package (built by `build:tools`);
- `tests/` - package, fixture and Playwright tests;
- `workdocs/` - documentation sources: `Readme.md` and the `5-*.md` sections (merged into `README.md` by `markdown-include`),
  `tutorials/`, `drawings/`, `uml/`, `reports/` (coverage and test output) and `ai/` (agent working docs);
- `dist/`, `www/`, `docs/` - generated output, never edited by hand.

## IDE Integrations

### Visual Studio Code (VSCode)

For an optimal development experience in **VSCode**, we recommend installing the following extensions:

- [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) – Linting made easy and integrated.
- [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode) – Code formatting with style.
- [Vitest](https://marketplace.visualstudio.com/items?itemName=vitest.explorer) – Smooth integration for running and debugging tests.

We've included a pre-configured `settings.json` that ensures:

- **Linting and formatting** are automatically applied on file save.
- **Vitest** works seamlessly with your test suite out of the box.

#### Tasks & Launchers

Common tasks like `build`, `test`, and others are pre-configured as **VSCode Tasks** and **Launch Configurations**.

To access and run them:

- Open the Command Palette (`Cmd/Ctrl + Shift + P`) and select `Tasks: Run Task`.
- Or go to the **Run and Debug** panel, choose a configuration from the dropdown, and press ▶️.

---

### WebStorm

For **WebStorm** users, everything comes integrated right out of the box 🎉  
Common commands for builds, tests, and documentation generation are available in the **Run/Debug configurations** dropdown for quick access and execution via:

 - Vitest integration:
   - `tests/Unit Tests` - Runs all unit tests (analog to `npm test`)
   - `All Tests` - Runs all tests (analog to `test:all`)

 - Node integration:
   - `repo/docs` - Builds documentation (analog to `docs`)
   - `repo/coverage` - runs `test:all`, collects coverage (csv, HTML), generates test reports (junit, HTML) (analog to `coverage`)
   - `repo/uml` - builds uml into png files (analog to `uml`)
   - `repo/lint-fix` - tries to fix linting issues (analog to `lint-fix`)
   - `repo/drawings` - compiles draw.io files to png (one per page) (analog to `drawings`)
   - `repo/flash-forward` - updates all dependencies to latest versions (analog to `flash-forward`)
   - `repo/update-scripts` - runs cli to update repo's configs (CI, Doc boilerplate, Linting, Style, etc) via it's template repository (analog to `update-scripts`)
   - `build:prod` - `build`s code in production mode (minify, uglify, doc extraction, and no source-map for bundled production)
   - `build` - `build`s code in development mode

## Considerations

- Requires Node.js 22 or newer and npm 11;
- Requires docker to build documentation (drawings and PlantUML)

## Coding Principles

- group similar functionality in folders (analog to namespaces but without any namespace declaration)
- one class per file;
- one interface per file (unless interface is just used as a type);
- group types as other interfaces in a types.ts file per folder;
- group constants or enums in a constants.ts file per folder;
- group decorators in a decorators.ts file per folder;
- group pure/utilitarian functions in a utils.ts file per folder, or create a dedicated file per related functionality. Try to limit the export of these outside the package.
- always import from the specific file, never from a folder or index file (exceptions for dependencies on other packages)
- All classes, interfaces, constants and types should always be exported
