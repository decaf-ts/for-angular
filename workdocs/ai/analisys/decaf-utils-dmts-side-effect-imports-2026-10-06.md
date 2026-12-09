# Decaf `.d.mts` side-effect imports lose their extension

Status: open - to be fixed in `@decaf-ts/utils`, then consumed here.
Date: 2026-10-06.

## Symptom

`Model.uiModelOf`, `Model.uiListModelOf`, `Model.uiPropertiesOf`, `Model.uiDecorationOf` (and the
other `Model.ui*` statics) exist at runtime but do not type-check in this repository:

```
error TS2339: Property 'uiModelOf' does not exist on type 'typeof Model'.
```

Probe (temporary file, removed): `Model.uiModelOf(ctor)` with `ctor: Constructor<Model>` fails under
`tsconfig.lib.json`; loading `node_modules/@decaf-ts/ui-decorators/lib/types/model/model.d.mts`
explicitly makes it compile. That is why `src/lib/engine/uidecorators/readers.ts` re-implements
`uiModelOf`, `uiListModelOf`, `uiPropertiesOf` and `uiDecorationOf` as local wrappers, and why
specs such as `src/app/models/CategoryModel.spec.ts` cast `Model as unknown`.

## Root cause

`@decaf-ts/utils` `build-scripts` emits dual declaration files. `rewriteRelativeDeclarationSpecifiers`
(`decaf-ts/utils/src/cli/commands/build-scripts.command.ts`, around line 924) appends `.d.mts` /
`.d.cts` to relative specifiers in three shapes only:

- `import ... from "./x"` / `export ... from "./x"`
- `import("./x")`
- `require("./x")`

A bare side-effect import, `import "./x";`, is not rewritten. The legacy `.d.ts` files are then
deleted (`removeLegacyDeclarationFiles`), so the extensionless specifier no longer resolves under
`moduleResolution: bundler` and the module augmentation it carries (`declare module
"@decaf-ts/decorator-validation" { namespace Model { ... } }`) never loads.

Side-effect imports are exactly how the decaf packages pull in their augmentations, so every
package is affected. Occurrences in the installed `node_modules/@decaf-ts` (2026-10-06):

| Package | File | Import |
| --- | --- | --- |
| db-decorators | `lib/types/index.d.mts` | `import "./validation";` |
| db-decorators | `lib/types/validation/decorators.d.mts` | `import "./validation";` |
| decorator-validation | `lib/types/index.d.mts` | `import "./validation";` |
| decorator-validation | `lib/types/overrides/overrides.d.mts` | `import "./Metadata";` |
| ui-decorators | `lib/types/model/index.d.mts` | `import "./model";` |
| ui-decorators | `lib/types/model/overrides.d.mts` | `import "./model";` |
| ui-decorators | `lib/types/ui/overrides.d.mts` | `import "./validator";` |
| ui-decorators | `lib/types/graph/overrides/index.d.mts` | `import "./Rendering";` |
| ui-decorators | `lib/types/graph/overrides/overrides.d.mts` | `import "./Rendering";` |

## Proposed fix (in `@decaf-ts/utils`)

Add a fourth rewrite in `rewriteRelativeDeclarationSpecifiers`, after the existing three:

```ts
updated = updated.replace(
  /(\bimport\s*["'])([^"']+)(["'])/gm,
  (_full, prefix: string, specifier: string, suffix: string) =>
    `${prefix}${withDeclarationSpecifier(specifier)}${suffix}`
);
```

Add a build-scripts test whose fixture declares `import "./model";` and asserts the emitted
`.d.mts` contains `import "./model.d.mts";` (and `.d.cts` for the CJS twin).

## Rollout

1. Fix and release `@decaf-ts/utils`.
2. Rebuild and release `db-decorators`, `decorator-validation` and `ui-decorators` with it.
3. Bump them here and confirm `Model.uiModelOf(ctor)` type-checks with no cast.

## Follow-up in this repository (after the release)

- Delete `uiModelOf`, `uiListModelOf`, `uiPropertiesOf`, `uiDecorationOf` from
  `src/lib/engine/uidecorators/readers.ts`; callers (`NgxRenderingEngine.ts`, 4 sites;
  `src/lib/components/table/table.component.ts`, 2 sites) use the `Model.ui*` statics.
  `Model.uiPropertiesOf` / `Model.uiDecorationOf` return `undefined` where the wrappers returned
  `[]` / `{}`: default with `?? []` or pass the `key` argument.
- Collapse the route readers: `uiRoutePropertiesOf`, `uiRouteDecorationOf` and `uiPageOf` only feed
  `uiPagesOf` / `uiGuardOf`; read the route property map once in a private helper.
- Drop the `Model as unknown` casts in specs.
- Reword the reading Decision in `workdocs/ai/project/instructions.md`: model metadata through
  ui-decorators' `Model.ui*` statics, route metadata through `readers.ts`.
- Re-check other augmentations that may now become visible (`Metadata` overrides from
  decorator-validation, db-decorators validation) for type errors they surface.

This follow-up is deliberately out of the `engine-cleanup` spec
(`workdocs/ai/specs/engine-cleanup/plan.md`).
