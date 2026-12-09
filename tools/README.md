# Schematics & CLI Tooling

Angular Devkit schematics (`collection.json`) and CLI module (`src/cli/cli-module.ts`) shipped with `@decaf-ts/for-angular`.

### Available Schematics

- `component` (alias `c`), `directive` (alias `d`), `service` (alias `s`), `pipe` (alias `p`), `storybook`, `page`.

### Page Schematic (`page`)

- `name` (`tools/src/schemas/page/schema.json`) matches `^[a-zA-Z0-9][a-zA-Z0-9_-]*$` and rejects `/`.
- For nested pages, pass the directory via `--path` instead of slashes in `name` (for example, `--name feature --path src/app/some`).

### Testing

Run the schematics test suite (builds `tools/` and runs Vitest on `tools/tests`):

```bash
npm run test:tools
```

To test locally with the Angular Devkit CLI:

```bash
schematics --help
```

### Publishing

To publish, simply do:

```bash
npm run build
npm publish
```

That's it!
