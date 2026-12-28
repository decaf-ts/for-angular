# Schematics & CLI Tooling

Angular Devkit schematics (`collection.json`) and CLI module (`src/cli/cli-module.ts`) shipped with `@decaf-ts/for-angular`.

### UI skill generator (`ui-skill`)

`build-tools` also copies `bin/build-ui-skill.mjs` to `tools/ui-skill/build-ui-skill.mjs` in the package, so a
consumer (the harness) can generate its own component skill from the same generator. The generator runs with
no configuration exactly as the library's own `npm run build:ui-skill`, and accepts `--config <file>` to
override what is fixed for the library:

```json
{
  "rootDir": "../../../..",
  "skillDir": "workdocs/ai/skills/harness-ui",
  "tsconfig": "src/frontend/tsconfig.json",
  "entries": [
    { "name": "core", "file": "plugins/core/src/ui/public-api.ts", "package": "@decaf-ts/harness-core/ui" }
  ],
  "exclude": ["plugins/*/src/ui/undrawn/**", "plugins/dummy/**"],
  "guides": {
    "form": "readme",
    "selectors": ["ngx-decaf-harness-modal"],
    "start": "<!-- api:start -->",
    "end": "<!-- api:end -->",
    "heading": "## API"
  },
  "blocks": { "dir": "blocks", "file": "block.md" },
  "requiredBlocks": [],
  "indexTitle": "harness-ui index"
}
```

- `rootDir` resolves against the configuration file's folder; `skillDir` against `rootDir`.
- `entries` lists the entry files to read (`name`, `file`, optional `root` and `package`); without it the
  library's `src/lib/public-apis.ts` plus each `src/<entry>/public-api.ts` are used.
- `tsconfig` is the TypeScript configuration that resolves the entry imports.
- `exclude` holds glob patterns of component source files left out of `api.json`.
- `guides.form` is `frontmatter` (the library's `components/*.md` with YAML front matter) or `readme` (each
  selector of `guides.selectors` uses its component README as the guide, with the generated table between the
  markers). `heading` is used when a guide has no markers yet.
- `requiredBlocks` lists the block slugs a skill must ship; `blocks.dir`/`blocks.file` locate them.
- With no configuration file the output is byte for byte the library's current `api.json`, `INDEX.md` and
  API sections.

### Available Schematics

- `component` (alias `c`), `directive` (alias `d`), `service` (alias `s`), `pipe` (alias `p`), `storybook`, `page`.

`component` also writes `<name>.stories.ts` beside the spec, with `Default` and `Dark mode` (`--story=false` writes none; a
workspace without `src/stories/utils` gets none). `storybook <name>` writes the same file for a component that exists, with one
gallery per theme slot that is an input. It never overwrites: to regenerate, delete the story first. Both read the component's
real selector and exported class name from `<name>.component.ts`. The story helpers `story-meta.ts`, `story-frame.ts` and
`dark-mode.ts` must exist under `src/stories/utils`: `component` skips the story and `storybook` fails naming the missing files.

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
