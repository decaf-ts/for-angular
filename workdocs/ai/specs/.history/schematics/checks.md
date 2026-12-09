# Schematics checks

Profile: light
Plan: `.specs/features/schematics/plan.md`

22 criteria in the plan map to 23 checks in 4 slices · 4 one-way doors · 0 open questions.

Real commands found: `npm test` = `ng test app --watch=false` (Vitest through `@angular/build:unit-test`, includes `src/**/*.spec.ts`); `npm run test:patch-env` = `vitest run bin/patch-env.spec.mjs` is the precedent for a standalone Vitest suite in node over a real script and a temp dir. New scripts this feature adds, each named by a check below: `build:schematics` (compile `schematics/` with `tsc` into `dist/lib/schematics/` and copy `collection.json`, `schema.json` and `files/**`) and `test:schematics` (`npm run build:schematics && vitest run schematics/tests`). Schematic tests live in `schematics/tests/` (excluded from the schematics `tsconfig.json`) and drive the **built** collection through `SchematicTestRunner`, because the Devkit engine loads `.js` factories.

Test selection: schematic suites use Vitest `-t <name>` through `npm run test:schematics --`; the helper spec uses the `@angular/build:unit-test` options `--include <file>` and `--filter <regex>`.

## Checks

### S1 - Generate a component in the repository pattern · 8 files · 17 KB · ~12k

**C1** - `component card-x` in a project with `prefix` `ngx-decaf` writes `card-x/card-x.component.ts` containing `selector: 'ngx-decaf-card-x'`, `class DcfCardXComponent`, `@Dynamic()`, `standalone: true` and `ChangeDetectionStrategy.OnPush` (AC 1)
Proof: `npm run test:schematics -- -t "component card-x emits selector, class name, Dynamic, standalone, OnPush"`

**C2** - The same run writes `card-x/theme.ts` declaring `ICardXTheme` and `cardXTheme` with `as const satisfies ICardXTheme`, and `card-x.component.ts` contains no `interface ` and no top-level `const ` declaration (AC 2)
Proof: `npm run test:schematics -- -t "component card-x emits theme.ts with satisfies and keeps the component logic-only"`

**C3** - The generated component uses `templateUrl` and `styleUrl` pointing at `card-x.component.html` and `card-x.component.scss` (both written), and contains none of `template:`, `@Input`, `@Output`, `EventEmitter` (AC 3)
Proof: `npm run test:schematics -- -t "component card-x uses templateUrl and styleUrl and no legacy decorators"`

**C4** - With `spec` not `false` the run writes `card-x.component.spec.ts` whose only local imports are `./card-x.component` and `./theme`, and which contains a test named `should create`; with `--spec=false` no spec file is written (AC 4)
Proof: `npm run test:schematics -- -t "component card-x emits spec with only component and theme imports"`, `npm run test:schematics -- -t "component card-x with spec false emits no spec"`

**C5** - The run adds exactly `export * from './card-x/card-x.component';` to `src/lib/components/index.ts`, placed so the export list stays alphabetical, on a fixture barrel of `a`, `m`, `z` entries (AC 5)
Proof: `npm run test:schematics -- -t "component card-x inserts the barrel export alphabetically"`

**C6** - `--project=missing` throws `Project "missing" does not exist.` and the resulting tree is identical to the input tree (AC 6)
Proof: `npm run test:schematics -- -t "component fails on unknown project and writes nothing"`

**C7** - When `card-x/` already exists the run throws a `SchematicsException` and every pre-existing file keeps its exact bytes (AC 7)
Proof: `npm run test:schematics -- -t "component fails when the folder exists and overwrites nothing"`

**C8** - No file under `schematics/src/component/files/` and no generated output contains the literal `ngx-`; a project with `prefix` `zzz` yields `selector: 'zzz-card-x'` (AC 8)
Proof: `npm run test:schematics -- -t "component derives the selector prefix from the project and never hardcodes ngx"`

### S2 - Generate the story from the theme · 9 files · 30 KB · ~25k

**C9** - `storybook button` over a fixture tree holding `primitives/button/theme.ts` writes `src/stories/button.stories.ts` with `title: 'Primitives/Button'`, an `@module` JSDoc block, and `...getStoryMeta(` supplying `decorators` and `argTypes` (AC 9)
Proof: `npm run test:schematics -- -t "storybook button emits title, module doc and getStoryMeta spread"`

**C10** - A slot keyed by a union yields `argTypes.<slot>.options` equal to exactly the union literals, plus a gallery story rendering each one; proven over the three union forms the resolver supports and over a nested `Record<Union, Record<...>>` slot (AC 10)
Proof: `npm run test:schematics -- -t "storybook resolves every supported union form into options and gallery"`

**C11** - A slot keyed by `ElementColor` imported from a relative `shared/types` file lists all 13 members in declared order: `transparent`, `default`, `primary`, `secondary`, `tertiary`, `success`, `warning`, `info`, `danger`, `light`, `medium`, `dark`, `error` (AC 11)
Proof: `npm run test:schematics -- -t "storybook follows the relative import and lists every ElementColor member in order"`

**C12** - For a union that cannot be resolved the story contains `// TODO: <slot> - uniao <nome> nao resolvida` and no value the fixture never declared; proven for each of the three unresolved kinds (AC 12)
Proof: `npm run test:schematics -- -t "storybook leaves a TODO and invents nothing for unresolved unions"`

**C13** - A theme with an `interaction` slot keyed `enabled | disabled` yields stories named `Disabled` and `Dark`, and the `Dark` template wraps its content in an element carrying class `dcf-palette-dark`; a theme without that slot yields neither (AC 13)
Proof: `npm run test:schematics -- -t "storybook emits Disabled and Dark only when the theme has an interaction slot"`

**C14** - When no `theme.ts` exists under `src/lib/components/**/<name>/` the run throws a `SchematicsException` whose message contains the searched path, and no story is written (AC 14)
Proof: `npm run test:schematics -- -t "storybook fails with the searched path when theme.ts is missing"`

**C15** - When `src/stories/<name>.stories.ts` already exists the run throws a `SchematicsException` and that file keeps its exact bytes (AC 15)
Proof: `npm run test:schematics -- -t "storybook fails when the story exists and overwrites nothing"`

### S3 - Shared story meta helper · 2 files · 4 KB · ~4k

**C16** - `getStoryMeta([A, B])` returns `decorators` that, applied to a story function, produce `applicationConfig.providers` containing the router providers and `moduleMetadata.imports` equal to exactly `[A, B]` (AC 16)
Proof: `npx ng test app --watch=false --include src/stories/utils/story-meta.spec.ts --filter "provides router and exactly the requested imports"`

**C17** - `getStoryMeta([])` returns `argTypes` whose `formGroup`, `formControl` and `parentForm` each equal `{ control: false, table: { disable: true } }` (AC 17)
Proof: `npx ng test app --watch=false --include src/stories/utils/story-meta.spec.ts --filter "disables the circular form controls"`

**C18** - The helper source names none of `provideDecafEnvironment`, `TranslateModule`, `NgxRenderingEngine`, `dcf-palette-dark`, matching what `.storybook/preview.ts` already provides (AC 18)
Proof: `npx ng test app --watch=false --include src/stories/utils/story-meta.spec.ts --filter "does not redeclare what preview.ts provides"`

### S4 - Build and publish the schematics · 4 files · 8 KB · ~6k

**C19** - After `npm run build:lib && npm run build:schematics`, `dist/lib/schematics/collection.json`, at least one compiled `.js` under `dist/lib/schematics/src/`, and `dist/lib/schematics/src/component/files/` exist, and the command exits 0 (AC 19)
Proof: `npm run build:lib && npm run build:schematics && npx vitest run schematics/tests/build.spec.ts -t "emits collection, compiled js and files"`

**C20** - `dist/lib/package.json` has `"schematics": "./schematics/collection.json"` (AC 20)
Proof: `npm run build:lib && npm run build:schematics && npx vitest run schematics/tests/build.spec.ts -t "published package.json points at the collection"`

**C21** - Running `build:schematics` after `build:lib` changes no file under `dist/lib` outside `dist/lib/schematics/` (compared by a content hash of the tree before and after) (AC 21)
Proof: `npm run build:lib && npx vitest run schematics/tests/build.spec.ts -t "build leaves the rest of dist lib untouched"`

**C22** - Running the `component` schematic through the collection in `dist/lib/schematics/collection.json` in a scratch workspace yields the same file list as C1 through C5 (AC 22)
Proof: `npm run build:lib && npm run build:schematics && npx vitest run schematics/tests/build.spec.ts -t "dist collection generates the same tree"`

### Doors

**C23** - The built `collection.json` declares exactly the schematics `component` (alias `c`) and `storybook`, does not declare `page`, and the `component` schema exposes the options `name`, `project`, `path`, `prefix`, `spec` (door 1, out of scope `page`)
Proof: `npm run test:schematics -- -t "collection exposes component and storybook only, with the documented options"`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| one-way doors (4) | door 1 C23 · door 2 C19, C20 · door 3 C16, C17 · door 4 C1, C2, C3 | - |
| generated component files (5) | `.component.ts` C1 · `.component.html` C3 · `.component.scss` C3 · `.component.spec.ts` C4 · `theme.ts` C2 | - |
| failure exits (4) | unknown project C6 · component folder exists C7 · theme missing C14 · story exists C15 | - |
| supported union forms (3) | local literal union C10 · `Extract<...>` C10 · `(typeof OBJ)[keyof typeof OBJ]` C10, table-driven over 3 | - |
| unresolved union kinds (3) | non-relative import C12 · generic type C12 · circular reference C12, table-driven over 3 | - |
| `ElementColor` members (13) | table-driven over all 13 in C11, literals fixed in the test | - |
| build outputs (3) | `collection.json` C19 · compiled `.js` C19 · `files/**` C19 | - |
| helper `argTypes` keys (3) | `formGroup` C17 · `formControl` C17 · `parentForm` C17 | - |
| startup configuration assemblies (0) | n/a - no application startup: the schematics run inside `ng g`, the helper runs inside Storybook whose assembly is `.storybook/preview.ts` (not changed) | - |

- Claims naming an exit code or a thrown message: C6, C7, C14, C15 - each proof runs the schematic and asserts the exception and the untouched tree
- No other check claims more than the single case its proof exercises

## Swept

- validation: C6, C7, C14, C15
- failure modes: C6, C7, C12, C14, C15
- idempotency: C7, C15 (re-running the same command fails and overwrites nothing)
- authorization: n/a - local developer tool, no principals
- concurrency: n/a - one in-memory `Tree` transformation per invocation
- data lifecycle: n/a - generated files become user-owned source; nothing expires
- dependency failure: C12 (an import the resolver cannot follow degrades to a TODO), C6
- state transitions: n/a - no persisted state
- observability: n/a - the Devkit already logs the created files; no logging requirement in the plan

## Handoff

Arithmetic from `wc -c` of the files each slice touches, divided by four, plus the new code:

- S1 = ~12k (component `index.ts` 6.7 KB, `schema.json` 2.7 KB, 5 templates ~3.5 KB, barrel 2.4 KB, plus tests), all in `schematics/`
- S2 = ~25k (new `storybook` schematic, TS parser for `theme.ts`, template, reads `button/theme.ts` 9.9 KB and `card.stories.ts` 4.5 KB as references, plus tests), same folder
- S3 = ~4k (one helper, one spec) in `src/stories/utils/`
- S4 = ~6k (`package.json` 5 KB, `collection.json`, `tsconfig.json`, two scripts)
- Total ~47k, under the 150k budget - one builder, no ask

Notes for the builder, not new obligations:

- `schematics/src/schematics/index_spec.ts` came from the upstream copy, is jasmine, and calls a schematic named `main` that does not exist; remove it or replace it with the Vitest suites above.
- `schematics/tsconfig.json` must exclude `tests/`.
- Node `>=` the Angular 21 minimum applies; the `typescript` used by the schematic is the workspace one (5.9.3).
- The `dist/lib/schematics` output must be produced after `ng build lib`, because ng-packagr cleans `dest`.
