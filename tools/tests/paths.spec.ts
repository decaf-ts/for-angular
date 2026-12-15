import * as fs from 'fs';
import * as path from 'path';
import { describe, expect, it } from 'vitest';
import { APP, IONIC_PACKAGE, LIB, PACKAGE_NAME, ROUTES, createWorkspace, runner, snapshot } from './helpers';

const LIB_ONLY = { lib: LIB };
const LIB_AND_APP = { lib: LIB, app: APP };

async function generated(projects: Record<string, unknown>, options: Record<string, unknown>) {
  const tree = createWorkspace(projects);
  const result = await runner.runSchematic('component', options, tree);
  return result.files.filter((f) => f !== '/angular.json').sort();
}

describe('component path and depth', () => {
  it('component test lands in the default resource dir', async () => {
    const files = await generated(LIB_ONLY, { name: 'test', project: 'lib' });
    expect(files).toContain('/src/lib/components/test/test.component.ts');
  });

  it('component some/feature builds the folder tree under the default dir', async () => {
    const files = await generated(LIB_ONLY, { name: 'some/feature', project: 'lib' });
    expect(files).toContain('/src/lib/components/some/feature/feature.component.ts');
  });

  it('component some/feature keeps the resource type in every file name', async () => {
    const files = await generated(LIB_ONLY, { name: 'some/feature', project: 'lib' });
    expect(files).toEqual([
      '/src/lib/components/some/feature/feature.component.html',
      '/src/lib/components/some/feature/feature.component.scss',
      '/src/lib/components/some/feature/feature.component.spec.ts',
      '/src/lib/components/some/feature/feature.component.ts',
      '/src/lib/components/some/feature/theme.ts',
    ]);
  });

  it('component strips leading segments that repeat the default dir, by segment', async () => {
    const cases: Array<[string, string]> = [
      ['components/test', 'src/lib/components/test/test.component.ts'],
      ['lib/components/test', 'src/lib/components/test/test.component.ts'],
      ['components/some/feature', 'src/lib/components/some/feature/feature.component.ts'],
      ['forms/components/x', 'src/lib/components/forms/components/x/x.component.ts'],
      ['componentsx/test', 'src/lib/components/componentsx/test/test.component.ts'],
    ];
    for (const [name, expected] of cases) {
      const files = await generated(LIB_ONLY, { name, project: 'lib' });
      expect(files, name).toContain(`/${expected}`);
      expect(
        files.filter((f) => f.endsWith('.component.ts')),
        name
      ).toHaveLength(1);
    }
  });

  it('component uses a path that starts at a sourceRoot literally', async () => {
    const cases: Array<[Record<string, unknown>, string]> = [
      [{ name: 'src/lib/components/test' }, 'src/lib/components/test/test.component.ts'],
      [{ name: 'src/lib/test' }, 'src/lib/test/test.component.ts'],
      [{ name: 'x', path: 'src/lib/components/components' }, 'src/lib/components/components/x/x.component.ts'],
    ];
    for (const [options, expected] of cases) {
      const files = await generated(LIB_ONLY, { ...options, project: 'lib' });
      expect(files, JSON.stringify(options)).toContain(`/${expected}`);
      expect(
        files.filter((f) => f.endsWith('.component.ts')),
        JSON.stringify(options)
      ).toHaveLength(1);
    }
  });

  it('component falls back to the project sourceRoot when no path is configured', async () => {
    const bare = { lib: { ...LIB, schematics: {} } };
    const files = await generated(bare, { name: 'test', project: 'lib' });
    expect(files).toContain('/src/lib/test/test.component.ts');
  });

  it('component fails when the path escapes the project and writes nothing', async () => {
    const files = { '/package.json': IONIC_PACKAGE, '/src/app/app.routes.ts': ROUTES };
    for (const schematic of ['component', 'directive', 'page', 'pipe', 'service', 'storybook']) {
      const traversalName = { name: '../outside/x', project: 'lib' };
      const nameTree = createWorkspace(LIB_AND_APP, files);
      const beforeName = snapshot(nameTree);
      const traversalNameRun = runner.runSchematic(schematic, traversalName, nameTree);
      if (schematic === 'page') {
        await expect(traversalNameRun).rejects.toThrow('Schematic input does not validate');
      } else {
        await expect(traversalNameRun).rejects.toSatisfy(
          (error: Error) => error.constructor.name === 'SchematicsException'
        );
      }
      expect(snapshot(nameTree)).toEqual(beforeName);

      const traversalPath = { name: 'x', path: '../outside', project: 'lib' };
      const pathTree = createWorkspace(LIB_AND_APP, files);
      const beforePath = snapshot(pathTree);
      await expect(
        runner.runSchematic(schematic, traversalPath, pathTree),
        `${schematic} ${JSON.stringify(traversalPath)}`
      ).rejects.toSatisfy((error: Error) => error.constructor.name === 'SchematicsException');
      expect(snapshot(pathTree)).toEqual(beforePath);
    }
  });
});

describe('project resolution', () => {
  async function selectorOf(options: Record<string, unknown>, projects = LIB_AND_APP) {
    const tree = createWorkspace(projects);
    const result = await runner.runSchematic('component', options, tree);
    const file = result.files.find((f) => f.endsWith('.component.ts'))!;
    return /selector: '([^']+)'/.exec(result.readContent(file))![1];
  }

  it('component uses the explicit project over the path', async () => {
    expect(await selectorOf({ name: 'src/lib/components/x', project: 'app' })).toBe('app-x');
  });

  it('component picks the project with the longest sourceRoot prefix', async () => {
    expect(await selectorOf({ name: 'src/lib/components/x' })).toBe('ngx-decaf-x');
    expect(await selectorOf({ name: 'src/x' })).toBe('app-x');
  });

  it('component uses the only project when no sourceRoot contains the path', async () => {
    const tree = createWorkspace(LIB_ONLY);
    const result = await runner.runSchematic('component', { name: 'x', path: 'docs' }, tree);
    expect(result.exists('/docs/x/x.component.ts')).toBe(true);
    expect(result.readContent('/docs/x/x.component.ts')).toContain("selector: 'ngx-decaf-x'");
  });

  it('component fails listing the projects when none can be resolved', async () => {
    const files = { '/package.json': IONIC_PACKAGE, '/src/app/app.routes.ts': ROUTES };
    for (const schematic of ['component', 'page', 'storybook']) {
      const tree = createWorkspace(LIB_AND_APP, files);
      const before = snapshot(tree);
      const failure = runner.runSchematic(schematic, { name: 'x', path: 'docs' }, tree);
      await expect(failure, schematic).rejects.toThrow(/lib/);
      await expect(failure, schematic).rejects.toThrow(/app/);
      await expect(failure, schematic).rejects.toThrow(/--project/);
      expect(snapshot(tree)).toEqual(before);
    }
  });

  it('component fails on unknown project', async () => {
    const tree = createWorkspace(LIB_ONLY);
    await expect(runner.runSchematic('component', { name: 'x', project: 'missing' }, tree)).rejects.toThrow(
      'Project "missing" does not exist.'
    );
  });
});

describe('own configuration', () => {
  it('component reads only its own collection key', async () => {
    const withAll = {
      lib: {
        ...LIB,
        schematics: {
          [`${PACKAGE_NAME}:component`]: { path: 'src/lib/a' },
          '@schematics/angular:component': { path: 'src/lib/b' },
          '@ionic/angular-toolkit:component': { path: 'src/lib/c' },
        },
      },
    };
    expect(await generated(withAll, { name: 'x', project: 'lib' })).toContain('/src/lib/a/x/x.component.ts');

    const foreignOnly = {
      lib: {
        ...LIB,
        schematics: {
          '@schematics/angular:component': { path: 'src/lib/b' },
          '@ionic/angular-toolkit:component': { path: 'src/lib/c' },
        },
      },
    };
    expect(await generated(foreignOnly, { name: 'x', project: 'lib' })).toContain('/src/lib/x/x.component.ts');
  });
});

describe('published collection and shared resolver', () => {
  it('published collection registers page with its schema and files', () => {
    const dist = path.resolve('dist/lib/tools');
    const collection = JSON.parse(fs.readFileSync(path.join(dist, 'collection.json'), 'utf-8'));
    expect(Object.keys(collection.schematics).sort()).toEqual([
      'component',
      'directive',
      'page',
      'pipe',
      'service',
      'storybook',
    ]);
    const [factoryFile] = collection.schematics.page.factory.split('#');
    expect(fs.existsSync(path.join(dist, `${factoryFile}.js`))).toBe(true);
    expect(fs.existsSync(path.join(dist, 'src/schemas/page/schema.json'))).toBe(true);
    expect(fs.existsSync(path.join(dist, 'src/schemas/page/files'))).toBe(true);
  });

  it('the schematics that resolve a project share resolveTarget', () => {
    for (const schematic of ['component', 'directive', 'page', 'pipe', 'service', 'storybook']) {
      const source = fs.readFileSync(path.resolve(`tools/src/schemas/${schematic}/index.ts`), 'utf-8');
      expect(source, schematic).toMatch(/import \{[^}]*\bresolveTarget\b[^}]*\} from '\.\.\/util\/target'/);
      expect(source, schematic).not.toMatch(/\bparseName\b/);
      expect(source, schematic).not.toMatch(/\bbuildDefaultPath\b/);
    }
  });
});

describe('project prompt', () => {
  it('asks which project to use when none can be resolved and continues with the answer', async () => {
    const { resolveTarget } = await import('../../dist/lib/tools/src/schemas/util/target');
    const asked: string[][] = [];
    const ask = async (names: string[]) => {
      asked.push(names);
      return 'app';
    };
    const tree = createWorkspace(LIB_AND_APP);

    const target = await resolveTarget(tree, { type: 'component', name: 'test', ask });

    expect(asked).toEqual([['lib', 'app']]);
    expect(target).toMatchObject({ project: 'app', prefix: 'app', dir: 'src', name: 'test' });
  });

  it('never asks when the path already tells the project', async () => {
    const { resolveTarget } = await import('../../dist/lib/tools/src/schemas/util/target');
    const ask = async () => {
      throw new Error('must not ask');
    };
    const target = await resolveTarget(createWorkspace(LIB_AND_APP), {
      type: 'component',
      name: 'x',
      path: 'src/lib/components',
      ask,
    });
    expect(target.project).toBe('lib');
  });
});

describe('collection name', () => {
  it('the collection name is read from the published package.json', async () => {
    const { packageName } = await import('../../dist/lib/tools/src/schemas/util/package-name');
    const published = JSON.parse(fs.readFileSync(path.resolve('dist/lib/package.json'), 'utf-8')).name;
    expect(packageName()).toBe(published);
    expect(packageName()).not.toBe('tools');

    const walk = (dir: string): string[] =>
      fs
        .readdirSync(dir, { withFileTypes: true })
        .flatMap((e) =>
          e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.ts') ? [path.join(dir, e.name)] : []
        );
    for (const file of walk(path.resolve('tools/src'))) {
      expect(fs.readFileSync(file, 'utf-8'), file).not.toContain('@decaf-ts/for-angular');
    }
  });
});
