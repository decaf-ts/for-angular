# Schematics & CLI Tooling

Angular Devkit schematics (`collection.json`) and CLI module (`src/cli/cli-module.ts`) shipped with `@decaf-ts/for-angular`.

### CLI (`decaf angular ...`)

The package exports its CLI module at `@decaf-ts/for-angular/cli` (`./tools/src/cli/cli-module.cjs` in the published
package). The `decaf` binary discovers any installed package that ships a `cli-module.cjs` file, so in a consumer app
that has both packages installed, the module registers under `angular`:

```bash
decaf angular generate <type> <name> [--project <project>] [--path <path>] [--dry-run]
decaf angular icons --scan <dirs...> --out <file> [--keep <file>]
```

`@decaf-ts/cli` is an optional peer dependency: it provides the `decaf` binary and is only needed to run these
commands (`npx @decaf-ts/cli` or a global/dev install).

#### `generate`

Runs the matching `ng generate @decaf-ts/for-angular:<type>` schematic of this package for `component`, `page` or
`storybook`.

#### `icons`

Writes a trimmed copy of the Tabler SVG sprite with only the icons the app uses:

- `--scan <dirs...>` (required): folders scanned recursively for icon references: `tabler-*` and `ti-*` tokens,
  `<ngx-decaf-icon name="...">` attributes (escaped quotes from compiled templates read as plain ones), the icon
  names of a `[name]` binding, and quoted tokens matching a sprite icon name (for example `icon: 'edit'`).
  In a `[name]` binding the command reads ternaries, `&&`/`||`/`??`, parentheses and real `+` concatenation or
  template `${}` (`[name]="open ? 'chevron-up' : 'chevron-down'"`, `[name]="'ti-' + (cond ? 'trash' : 'eye-off')"`).
  Conditions and comparison operands are ignored (`mode === 'dark' ? 'moon' : 'sun'` reads `moon` and `sun`, never
  `dark`), escaped characters inside a string (`'don\'t'`) are kept in that string, and a call's arguments and an
  index key (`resolveIcon('nope')`, `icons[row['type']]`) are opaque: they are never icon names nor fixed parts.
  A fixed part plus a variable (`'chevron-' + side` or `` `chevron-${side}` ``, also inside a ternary or
  parentheses) brings every icon that matches the fixed part; a bare `ti-` or `tabler-` prefix is not a fixed part,
  and a fixed part that matches no Tabler icon is reported as missing as a prefix/suffix pattern from a `[name]`
  binding. A plain `name="..."` attribute (with or without escaped quotes) and a complete literal name in a binding
  (a single literal or a ternary branch, no variable part) report a missing icon; a name built from concatenated
  literals only adds the icons that exist.
- `--out <file>`: output sprite path, default `src/assets/icons-sprites.svg`. The base name must stay
  `icons-sprites.svg`, the default `spritePath` of `ngx-decaf-icon`.
- `--keep <file>`: optional whitespace/comma-separated list of icon names built at run time that a text scan cannot see. `#` starts a comment to the end of the line.

The output always also keeps the icons the library itself references (read from the installed package, so it follows
each release without the app maintaining a list). The full sprite comes from `@tabler/icons-sprite`, a dependency of
this package; the library keeps shipping the full sprite and trimming happens only in the consumer. Any name that does
not exist in the Tabler sprite is reported and the command exits with code 1 without writing the output.

Serve the generated file at `assets/icons-sprites.svg` (for example through the `assets` glob of `angular.json`) so
the default `spritePath` resolves.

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
