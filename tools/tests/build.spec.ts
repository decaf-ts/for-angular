import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner, UnitTestTree } from '@angular-devkit/schematics/testing';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { describe, expect, it } from 'vitest';
import { PACKAGE_NAME } from './helpers';
import { execSync } from 'child_process';

const distToolsDir = path.resolve('dist/lib/tools');
const distDir = path.resolve('dist/lib');

function hashDirectoryNonTools(dir: string): Record<string, string> {
  const hashes: Record<string, string> = {};
  if (!fs.existsSync(dir)) {
    return hashes;
  }

  function walk(current: string) {
    const entries = fs.readdirSync(current, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      const rel = path.relative(dir, full);
      if (rel === 'tools' || rel.startsWith('tools' + path.sep)) {
        continue;
      }
      // packaging metadata rewritten by build-tools-assets so `tools/package.json` ships
      if (rel === '.npmignore') {
        continue;
      }
      if (entry.isDirectory()) {
        walk(full);
      } else {
        const fileContent = fs.readFileSync(full);
        hashes[rel] = crypto.createHash('sha256').update(fileContent).digest('hex');
      }
    }
  }

  walk(dir);
  return hashes;
}

describe('schematics build and publish', () => {
  it('emits collection, compiled js and files', () => {
    const collectionJson = path.join(distToolsDir, 'collection.json');
    expect(fs.existsSync(collectionJson)).toBe(true);

    const componentFilesDir = path.join(distToolsDir, 'src/schemas/component/files');
    expect(fs.existsSync(componentFilesDir)).toBe(true);

    let hasCompiledJs = false;
    function checkJs(current: string) {
      const entries = fs.readdirSync(current, { withFileTypes: true });
      for (const entry of entries) {
        const full = path.join(current, entry.name);
        if (entry.isDirectory()) {
          checkJs(full);
        } else if (entry.name.endsWith('.js')) {
          hasCompiledJs = true;
        }
      }
    }
    checkJs(path.join(distToolsDir, 'src'));
    expect(hasCompiledJs).toBe(true);
  });

  it('npm pack ships tools/package.json so the CLI stays commonjs', () => {
    const out = execSync('npm pack --dry-run --json --ignore-scripts', { cwd: distDir, encoding: 'utf-8' });
    const files: string[] = JSON.parse(out)[0].files.map((f: { path: string }) => f.path);
    expect(files).toContain('package.json');
    expect(files).toContain('tools/package.json');
    expect(files).toContain('tools/src/cli/icons.js');
    expect(files).toContain('tools/src/cli/cli-module.cjs');
  });

  it('published package.json points at the collection', () => {
    const distPkgPath = path.join(distDir, 'package.json');
    expect(fs.existsSync(distPkgPath)).toBe(true);
    const pkg = JSON.parse(fs.readFileSync(distPkgPath, 'utf-8'));
    expect(pkg.schematics).toBe('./tools/collection.json');
  });

  it('build leaves the rest of dist lib untouched', () => {
    const beforeHashes = hashDirectoryNonTools(distDir);
    execSync('npm run build:tools', { stdio: 'pipe' });
    const afterHashes = hashDirectoryNonTools(distDir);
    expect(afterHashes).toEqual(beforeHashes);
  });

  it('dist collection generates the same tree', async () => {
    const distCollectionPath = path.join(distToolsDir, 'collection.json');
    const runner = new SchematicTestRunner('schematics', distCollectionPath);

    const tree = new UnitTestTree(new HostTree());
    tree.create(
      '/angular.json',
      JSON.stringify({
        version: 1,
        projects: {
          lib: {
            root: 'src/lib',
            sourceRoot: 'src/lib',
            projectType: 'library',
            prefix: 'ngx-decaf',
            schematics: {
              [`${PACKAGE_NAME}:component`]: {
                path: 'src/lib/components',
              },
            },
          },
        },
      })
    );
    tree.create(
      '/src/lib/components/index.ts',
      `export * from './a/a.component';\nexport * from './m/m.component';\nexport * from './z/z.component';\n`
    );

    const result = await runner.runSchematic('component', { name: 'card-x', project: 'lib' }, tree);

    expect(result.exists('/src/lib/components/card-x/card-x.component.ts')).toBe(true);
    expect(result.exists('/src/lib/components/card-x/card-x.component.html')).toBe(true);
    expect(result.exists('/src/lib/components/card-x/card-x.component.scss')).toBe(true);
    expect(result.exists('/src/lib/components/card-x/card-x.component.spec.ts')).toBe(true);
    expect(result.exists('/src/lib/components/card-x/theme.ts')).toBe(true);

    // AC 21: no schematic touches a barrel
    expect(result.readContent('/src/lib/components/index.ts')).toBe(
      `export * from './a/a.component';\nexport * from './m/m.component';\nexport * from './z/z.component';\n`
    );
  });

  it('ng generate through the CLI writes the expected file contents', () => {
    const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'decaf-cli-'));
    try {
      fs.writeFileSync(
        path.join(ws, 'angular.json'),
        JSON.stringify({
          version: 1,
          projects: {
            lib: {
              root: 'src/lib',
              sourceRoot: 'src/lib',
              projectType: 'library',
              prefix: 'ngx-decaf',
              schematics: { [`${PACKAGE_NAME}:component`]: { path: 'src/lib/components' } },
            },
          },
        })
      );
      fs.mkdirSync(path.join(ws, 'src/lib/components'), { recursive: true });
      fs.writeFileSync(path.join(ws, 'src/lib/components/index.ts'), '');

      const ng = path.resolve('node_modules/.bin/ng');
      const collection = path.join(distToolsDir, 'collection.json');
      execSync(`${ng} generate ${collection}:component card-x --project lib`, {
        cwd: ws,
        stdio: 'pipe',
        env: { ...process.env, NG_CLI_ANALYTICS: 'false' },
      });

      const dir = path.join(ws, 'src/lib/components/card-x');
      const component = fs.readFileSync(path.join(dir, 'card-x.component.ts'), 'utf-8');
      // the CLI's own emitter owns the quote style — assert the contract, not the formatting
      expect(component).toMatch(/selector: ['"]ngx-decaf-card-x['"]/);
      expect(component).toContain('export class DcfCardXComponent');
      expect(fs.readFileSync(path.join(dir, 'theme.ts'), 'utf-8')).toContain('export interface ICardXTheme');
      // AC 21: no schematic touches a barrel
      expect(fs.readFileSync(path.join(ws, 'src/lib/components/index.ts'), 'utf-8')).toBe('');
    } finally {
      fs.rmSync(ws, { recursive: true, force: true });
    }
  }, 120_000);
});
