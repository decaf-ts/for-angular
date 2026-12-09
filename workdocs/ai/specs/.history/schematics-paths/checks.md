# Schematics Paths checks

Profile: light
Plan: `.specs/features/schematics-paths/plan.md`

26 criteria in the plan map to 28 checks in 6 slices · 5 one-way doors · 0 open questions.

Real commands found: `npm run test:schematics` = `npm run build:schematics && vitest run tools/tests` (Vitest in node over the **built** collection in `dist/lib/schematics/`, driven by `SchematicTestRunner`; the Devkit engine loads `.js` factories). Test selection: extra arguments go after `--` and reach Vitest, so `-t "<name>"` selects one test by name. `ng g` through the real CLI is already exercised by `tools/tests/build.spec.ts` (temp workspace, `ng generate <collection>:component`). New test files this feature adds, each named by a check below: `tools/tests/paths.spec.ts`, `tools/tests/resources.spec.ts`, `tools/tests/page.spec.ts`; `tools/tests/storybook.spec.ts` gains tests. Fixture workspaces: `lib` = `root "."`, `sourceRoot "src/lib"`, `prefix "ngx-decaf"`, `@decaf-ts/for-angular:component.path = src/lib/components`; `app` = `root ""`, `sourceRoot "src"`, `prefix "app"`, as in the repo's `angular.json`.

## Checks

### S1 - Component path and depth · 4 files · 14 KB · ~6k

**C1** - `component test` in a workspace whose `lib` project sets `@decaf-ts/for-angular:component.path = src/lib/components` writes `src/lib/components/test/test.component.ts` (AC 1)
Proof: `npm run test:schematics -- -t "component test lands in the default resource dir"`

**C2** - `component some/feature` with the same project writes `src/lib/components/some/feature/feature.component.ts` (AC 2)
Proof: `npm run test:schematics -- -t "component some/feature builds the folder tree under the default dir"`

**C3** - The `some/feature` run writes exactly `feature.component.ts`, `feature.component.html`, `feature.component.scss`, `feature.component.spec.ts` and `theme.ts` under `src/lib/components/some/feature/`, each name keeping the `component` type (AC 3)
Proof: `npm run test:schematics -- -t "component some/feature keeps the resource type in every file name"`

**C4** - With default dir `src/lib/components`, the arguments `components/test`, `lib/components/test` and `components/some/feature` write to `src/lib/components/test/`, `src/lib/components/test/` and `src/lib/components/some/feature/` (leading segments stripped), and `forms/components/x` writes to `src/lib/components/forms/components/x/` (a segment in the middle is never stripped) (AC 4)
Proof: `npm run test:schematics -- -t "component strips leading segments that repeat the default dir, by segment"`

**C5** - `component src/lib/components/test` writes `src/lib/components/test/test.component.ts`; `component src/lib/test` writes `src/lib/test/test.component.ts`; `component x --path src/lib/components/components` writes `src/lib/components/components/x/x.component.ts` (path used literally, nothing stripped) (AC 5)
Proof: `npm run test:schematics -- -t "component uses a path that starts at a sourceRoot literally"`

**C6** - With no `path` configured for the type, `component test` writes `src/lib/test/test.component.ts` (the project `sourceRoot`) (AC 6)
Proof: `npm run test:schematics -- -t "component falls back to the project sourceRoot when no path is configured"`

**C7** - `component ../outside/x` and `component x --path ../outside` throw a `SchematicsException` and the resulting tree lists exactly the input files (AC 7)
Proof: `npm run test:schematics -- -t "component fails when the path escapes the project and writes nothing"`

### S2 - Project resolution · 3 files · 12 KB · ~5k

**C8** - `--project app` writes with the `app` prefix (`selector: 'app-x'`) even when the path lies under `src/lib` (AC 8)
Proof: `npm run test:schematics -- -t "component uses the explicit project over the path"`

**C9** - In a `lib` + `app` workspace with no `--project`, `component src/lib/components/x` yields `selector: 'ngx-decaf-x'` (project `lib`, sourceRoot `src/lib` longer than `src`) and `component src/x` yields `selector: 'app-x'` (project `app`) (AC 9)
Proof: `npm run test:schematics -- -t "component picks the project with the longest sourceRoot prefix"`

**C10** - In a workspace with the single project `lib`, no `--project`, `component x --path docs` writes `docs/x/x.component.ts` with `selector: 'ngx-decaf-x'` (AC 10)
Proof: `npm run test:schematics -- -t "component uses the only project when no sourceRoot contains the path"`

**C11** - In a `lib` + `app` workspace with no `--project` and `component x --path docs`, the run throws a `SchematicsException` whose message contains `lib`, `app` and `--project`, and the tree lists exactly the input files (AC 11)
Proof: `npm run test:schematics -- -t "component fails listing the projects when none can be resolved"`

**C12** - `--project missing` throws `Project "missing" does not exist.` (AC 12)
Proof: `npm run test:schematics -- -t "component fails on unknown project"`

### S3 - Never overwrite · 3 files · 21 KB · ~8k

**C13** - When `src/lib/components/test/` already holds any file, `component test` throws a `SchematicsException` whose message is exactly `resource exists, src/lib/components/test` and every pre-existing file keeps its exact bytes (AC 13)
Proof: `npm run test:schematics -- -t "component fails with resource exists when the folder has files"`

**C14** - When `src/stories/button.stories.ts` exists, `storybook button` throws `resource exists, src/stories/button.stories.ts` and that file keeps its exact bytes (AC 14)
Proof: `npm run test:schematics -- -t "storybook fails with resource exists and overwrites nothing"`

**C15** - When `src/app/my-card/` already holds any file, `page my-card` in an Ionic workspace throws `resource exists, src/app/my-card` and `src/app/app.routes.ts` keeps its exact bytes (AC 15)
Proof: `npm run test:schematics -- -t "page fails with resource exists and leaves routes untouched"`

**C16** - After each failing run of C7, C11, C13, C14, C15 and C18, the tree lists exactly the input files (no file created) (AC 16)
Proof: `npm run test:schematics -- -t "every failing run leaves the tree with no new file"`

### S4 - Page, Ionic only · 4 files · 21 KB · ~9k

**C17** - `page my-card` in a workspace listing `@ionic/angular` writes `src/app/my-card/my-card.page.ts`, `my-card.page.html` and `my-card.page.scss` (default dir from `@decaf-ts/for-angular:page.path = src/app`) (AC 17)
Proof: `npm run test:schematics -- -t "page my-card lands in the default dir with the page type in the names"`

**C18** - With `@ionic/angular` in `dependencies`, in `devDependencies` or in `peerDependencies` of `package.json` the run succeeds; with it in none of them the run throws a message containing `page requires an Ionic project` and writes no file (AC 18)
Proof: `npm run test:schematics -- -t "page requires @ionic/angular in package.json"`

**C19** - `page some/feature` adds to `src/app/app.routes.ts` a route whose import is exactly `import('./some/feature/feature.page')` and whose class is `FeaturePage` (AC 19)
Proof: `npm run test:schematics -- -t "page adds the route with an import relative to the routes file"`

**C20** - `page my-card --skipRoute` leaves `src/app/app.routes.ts` with exactly its input bytes (AC 20)
Proof: `npm run test:schematics -- -t "page skipRoute leaves the routes file untouched"`

**C21** - After `component test`, `page my-card` and `storybook button` on fixtures that hold `src/lib/components/index.ts`, `src/lib/index.ts` and `src/stories/index.ts` barrels, all three barrels keep their exact bytes (AC 21)
Proof: `npm run test:schematics -- -t "no schematic touches a barrel"`

### S5 - Storybook by path · 2 files · 17 KB · ~6k

**C22** - `storybook some/feature/button` (and `storybook button --path src/lib/components/some/feature`) over a tree with `src/lib/components/some/feature/button/theme.ts` writes `src/stories/button.stories.ts` built from that `theme.ts` (AC 22)
Proof: `npm run test:schematics -- -t "storybook reads the theme.ts at the given path"`

**C23** - With exactly one `theme.ts` under a `button/` folder, `storybook button` uses it (AC 23)
Proof: `npm run test:schematics -- -t "storybook finds a unique theme.ts by name"`

**C24** - With `src/lib/components/a/button/theme.ts` and `src/lib/components/b/button/theme.ts`, `storybook button` throws a message containing both paths and no story is written (AC 24)
Proof: `npm run test:schematics -- -t "storybook fails listing the candidates when the name is ambiguous"`

**C25** - With no matching `theme.ts`, `storybook missing` throws a message containing the searched path `src/lib/components/**/missing/theme.ts` (AC 25)
Proof: `npm run test:schematics -- -t "storybook fails with the searched path when theme.ts is missing"`

### S6 - Own configuration and registration · 3 files · 9 KB · ~4k

**C26** - With `path` set to `src/lib/a` under `@decaf-ts/for-angular:component`, to `src/lib/b` under `@schematics/angular:component` and to `src/lib/c` under `@ionic/angular-toolkit:component`, `component x` writes to `src/lib/a/x/`; with only the last two keys present it writes to `src/lib/x/` (sourceRoot) (AC 26)
Proof: `npm run test:schematics -- -t "component reads only its own collection key"`

**C27** - `collection.json` in `dist/lib/schematics/` registers `component`, `storybook` and `page`, the `page` factory resolves to a compiled `.js` file, and `dist/lib/schematics/src/page/schema.json` and `dist/lib/schematics/src/page/files/` exist (Landing door 3)
Proof: `npm run test:schematics -- -t "published collection registers page with its schema and files"`

**C28** - `tools/src/component/index.ts`, `tools/src/page/index.ts` and `tools/src/storybook/index.ts` each import `resolveTarget` from `../util/target` and none of them imports `parseName` or `buildDefaultPath` (Landing door 1)
Proof: `npm run test:schematics -- -t "the three schematics share resolveTarget"`

## Coverage

| Set (size)                               | Member -> proof                                                                                                             | Unproven |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | -------- |
| dedupe argument forms (4)                | `components/test` C4 · `lib/components/test` C4 · `components/some/feature` C4 · `forms/components/x` C4                    | -        |
| literal path forms (3)                   | `src/lib/components/test` C5 · `src/lib/test` C5 · `--path src/lib/components/components` C5                                | -        |
| project resolution outcomes (5)          | explicit `--project` C8 · longest sourceRoot C9 · only project C10 · unresolved C11 · unknown project C12                   | -        |
| Ionic dependency sections (4)            | `dependencies` C18 · `devDependencies` C18 · `peerDependencies` C18 · none C18                                              | -        |
| failing runs that must write nothing (6) | escaping path C16 · unresolved project C16 · component exists C16 · story exists C16 · page exists C16 · non-Ionic page C16 | -        |
| barrels that stay untouched (3)          | `src/lib/components/index.ts` C21 · `src/lib/index.ts` C21 · `src/stories/index.ts` C21                                     | -        |
| configuration keys for `path` (3)        | `@decaf-ts/for-angular:component` C26 · `@schematics/angular:component` C26 · `@ionic/angular-toolkit:component` C26        | -        |
| `ng g <colecao>:component` statuses (4)  | 200 C1 · 409 C13 · 422 C11 · 400 C7                                                                                         | -        |
| `ng g <colecao>:page` statuses (5)       | 200 C17 · 409 C15 · 412 C18 · 422 C11 · 400 C7                                                                              | -        |
| `ng g <colecao>:storybook` statuses (5)  | 200 C22 · 409 C14 · 404 C25 · 409 ambiguous C24 · 422 C11                                                                   | -        |
| one-way doors (5)                        | 1 C28 · 2 C11 C13 C18 · 3 C27 · 4 C9 · 5 C26                                                                                | -        |

- Claims naming a status code, route or response shape: C7, C11, C13, C14, C15, C18, C24, C25 - each has a proof that crosses the boundary (the schematic run, not a helper)
- No other check claims more than the single case its proof exercises

## Swept

- validation: C7 (path outside the project), C18 (Ionic precondition), C12 (unknown project)
- failure modes: C11, C13, C14, C15, C24, C25, C16 (nothing written when a run fails)
- idempotency: C13, C14, C15 (a second run over the same target fails and changes nothing)
- authorization: n/a - a local code generator with no callers to authorise
- concurrency: n/a - one run edits one in-memory Tree committed at the end; no shared state between runs
- data lifecycle: n/a - the package stores no data
- dependency failure: C27 (published collection resolves page), C18 (package.json read from the Tree)
- state transitions: n/a - no persisted state machine
- observability: n/a - the outcome is the CLI's CREATE/UPDATE lines and the error text asserted in C11, C13, C18

## Handoff

Size with the arithmetic, before any code:

- Files touched: `tools/src/{component,page,storybook}/index.ts` + `parser.ts` (24 KB), `tools/src/util/index.ts` (1 KB), 3 `schema.json` (4 KB), `collection.json` (0.5 KB), 3 existing spec files (27 KB) = ~56 KB -> ~14k tokens read; new `util/target.ts` and 3 spec files ~25 KB written -> ~6k. Total ~20k, under the 150k budget - one builder

- **Boundary:** C1-C28 closed in the commit that carries this line; `npm run test:schematics` = 48/48
- **Settled mid-build:** (1) the CLI fills `project` with `lib` here because `findProjectByPath` ranks by raw `root` string length (`"."` beats `""`), so the `projectName` default was removed from the three schemas; (2) at the workspace root with two projects and no `--project` the run fails listing the projects, per the user ("da a lista com as opcoes de projetos"); (3) AC 21 removed the barrel insert, so the old barrel assertions in `component.spec.ts` (deleted test) and `build.spec.ts` (two assertions, now assert the barrel is unchanged) were replaced, and the old "component and storybook only" collection assertion now lists `page`; (4) commit messages follow the repo style `refs #1 - <summary>` instead of Conventional Commits; (5) `decaf-angular-testing` could not be invoked through `Skill` (unknown skill), its `SKILL.md` was read instead; its `ng test app` rules govern `src/lib` specs, while `tools/tests` follow the `test:schematics` Vitest precedent
- **Abandoned:** nothing
- **Amended after close (user, 2026-09-25):** AC 11 / C11 now hold only outside a TTY. In a terminal the run shows a selectable list (`select` from `@inquirer/prompts`, already shipped by `@angular/cli`) and continues with the pick; covered by the `project prompt` tests in `tools/tests/paths.spec.ts` (injected `ask`), plus a manual TTY run of `ng g component zed --dry-run`. The earlier "Out of scope: interactive list" row no longer applies.
