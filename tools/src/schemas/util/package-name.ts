import * as fs from 'fs';
import * as path from 'path';

let cachedName: string | undefined;

/**
 * @description Name of the published package, read at runtime from the root `package.json` that ng-packagr publishes in `dist/lib`.
 * @summary The nearest package.json to the compiled code is the `tools` stub, so the file is addressed by path. The name
 * is the collection name, and so also the key prefix under which a project's `schematics` block configures this
 * collection; it survives a package rename. A static `import` of that file would not compile: it lies outside the
 * `tools` rootDir.
 * @returns {string} The `name` field of the published `package.json`.
 */
export function packageName(): string {
  if (cachedName === undefined) {
    const published: unknown = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, '../../../../package.json'), 'utf-8')
    );
    if (
      typeof published !== 'object' ||
      published === null ||
      !('name' in published) ||
      typeof published.name !== 'string'
    ) {
      throw new Error('The published package.json has no name.');
    }
    cachedName = published.name;
  }
  return cachedName;
}
