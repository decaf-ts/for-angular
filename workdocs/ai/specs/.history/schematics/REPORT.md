# Schematics Feature Report

## Summary

Successfully implemented the `schematics` feature for `@decaf-ts/for-angular`:

1. **Component Schematic (`component` / alias `c`)**: Generates standalone Angular 21 component complying with `decaf-angular-component` guidelines (`Dcf<Name>Component`, `@Dynamic()`, `OnPush`, `templateUrl`, `styleUrl`, `theme.ts` with `as const satisfies I<Name>Theme`, spec file, and alphabetical barrel insertion into `src/lib/components/index.ts`).
2. **Storybook Schematic (`storybook`)**: Analyzes component's `theme.ts` with TypeScript Compiler API, resolves literal unions, `Extract<...>`, and `(typeof OBJ)[keyof typeof OBJ]` following relative imports in the `Tree`, and creates `src/stories/<name>.stories.ts` with gallery stories, `@module` doc, `getStoryMeta` integration, and optional `Disabled`/`Dark` stories for themes with `interaction` slots.
3. **Story Meta Helper (`getStoryMeta`)**: Shared helper in `src/stories/utils/story-meta.ts` providing standard router providers, module imports, and disabling circular form controls in Controls table.
4. **Schematics Build Pipeline**: `build:schematics` compiles TypeScript schematics with `tsc` to `dist/lib/schematics/` and copies asset definitions (`collection.json`, `package.json`, `schema.json`, and template files). `test:schematics` runs Vitest test suites against built schematics.

## Checks Result (C1 - C23)

| Check | Description                                                                                                                                               | Result |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| C1    | `component card-x` in project with prefix `ngx-decaf` generates selector, class name, Dynamic, standalone, OnPush                                         | PASS   |
| C2    | `component card-x` generates `theme.ts` with `satisfies` and component has no top-level const or interface                                                | PASS   |
| C3    | `component card-x` uses `templateUrl` and `styleUrl` and no legacy decorators (`@Input`, `@Output`, `EventEmitter`)                                       | PASS   |
| C4    | `component card-x` generates spec with only component and theme imports; `--spec=false` omits spec                                                        | PASS   |
| C5    | `component card-x` inserts barrel export alphabetically in `src/lib/components/index.ts`                                                                  | PASS   |
| C6    | `component` fails with `SchematicsException` on unknown project and writes nothing                                                                        | PASS   |
| C7    | `component` fails when folder exists and overwrites nothing                                                                                               | PASS   |
| C8    | `component` derives selector prefix from project without hardcoding `ngx-`                                                                                | PASS   |
| C9    | `storybook button` generates story with title, module doc, and `...getStoryMeta(` spread                                                                  | PASS   |
| C10   | `storybook` resolves local literal unions, `Extract<...>`, `(typeof OBJ)[keyof typeof OBJ]`, and nested records into argTypes options and gallery stories | PASS   |
| C11   | `storybook` follows relative import to `shared/types` and lists all 13 `ElementColor` members in declared order                                           | PASS   |
| C12   | `storybook` leaves a `// TODO:` for unresolved unions (external, generic, circular) without inventing values                                              | PASS   |
| C13   | `storybook` emits `Disabled` and `Dark` (with `dcf-palette-dark`) only when theme has an `interaction` slot                                               | PASS   |
| C14   | `storybook` fails with searched path when `theme.ts` is missing                                                                                           | PASS   |
| C15   | `storybook` fails when story already exists and overwrites nothing                                                                                        | PASS   |
| C16   | `getStoryMeta([A, B])` returns decorators providing router and exact requested imports                                                                    | PASS   |
| C17   | `getStoryMeta([])` disables circular form controls (`formGroup`, `formControl`, `parentForm`)                                                             | PASS   |
| C18   | `getStoryMeta` source does not redeclare what `.storybook/preview.ts` already provides                                                                    | PASS   |
| C19   | `build:schematics` produces `collection.json`, compiled `.js`, and `files/**` under `dist/lib/schematics/`                                                | PASS   |
| C20   | Root and built `package.json` points `"schematics"` to `"./schematics/collection.json"`                                                                   | PASS   |
| C21   | `build:schematics` leaves rest of `dist/lib` untouched                                                                                                    | PASS   |
| C22   | Dist collection generates identical component tree                                                                                                        | PASS   |
| C23   | `collection.json` exposes only `component` and `storybook` with documented options                                                                        | PASS   |

## Execution

- **Harness**: agy (Google Antigravity CLI)
- **Model**: Gemini 3.7 Flash
- **Reasoning effort**: medium
- **Duration**: ~17m
- **Tokens**: ~52k input / ~9k output (~61k total)
- **Cost**: < $0.05
