import * as fs from 'fs';
import * as path from 'path';
import { describe, expect, it } from 'vitest';
import { APP, IONIC_PACKAGE, ROUTES, createWorkspace, runner, snapshot } from './helpers';

const ionicApp = (extra: Record<string, string> = {}) =>
  createWorkspace({ app: APP }, { '/package.json': IONIC_PACKAGE, '/src/app/app.routes.ts': ROUTES, ...extra });

describe('page schematic', () => {
  it('page my-card lands in the default dir with the page type in the names', async () => {
    const result = await runner.runSchematic('page', { name: 'my-card', project: 'app' }, ionicApp());
    for (const ext of ['ts', 'html', 'scss']) {
      expect(result.exists(`/src/app/my-card/my-card.page.${ext}`), ext).toBe(true);
    }
  });

  it('page template imports only modules that exist', async () => {
    const result = await runner.runSchematic('page', { name: 'my-card', project: 'app' }, ionicApp());
    const source = result.readContent('/src/app/my-card/my-card.page.ts');
    expect(source).not.toContain('HeaderComponent');
    expect(source).not.toContain('src/app/components/header');

    for (const [, specifier] of source.matchAll(/from ['"]([^'"]+)['"]/g)) {
      if (specifier.startsWith('src/')) {
        expect(fs.existsSync(path.resolve(`${specifier}.ts`))).toBe(true);
      } else {
        expect(specifier.startsWith('.') || specifier.startsWith('@angular/') || specifier.startsWith('@ionic/')).toBe(
          true
        );
      }
    }
  });

  it('page requires @ionic/angular in package.json', async () => {
    for (const section of ['dependencies', 'devDependencies', 'peerDependencies']) {
      const tree = createWorkspace(
        { app: APP },
        {
          '/package.json': JSON.stringify({ [section]: { '@ionic/angular': '^9.0.0' } }),
          '/src/app/app.routes.ts': ROUTES,
        }
      );
      const result = await runner.runSchematic('page', { name: 'my-card', project: 'app' }, tree);
      expect(result.exists('/src/app/my-card/my-card.page.ts'), section).toBe(true);
    }

    const tree = createWorkspace(
      { app: APP },
      {
        '/package.json': JSON.stringify({ dependencies: { '@angular/core': '^21.0.0' } }),
        '/src/app/app.routes.ts': ROUTES,
      }
    );
    const before = snapshot(tree);
    await expect(runner.runSchematic('page', { name: 'my-card', project: 'app' }, tree)).rejects.toThrow(
      'page requires an Ionic project'
    );
    expect(snapshot(tree)).toEqual(before);
  });

  it('page adds the route with an import relative to the routes file', async () => {
    const result = await runner.runSchematic(
      'page',
      { name: 'feature', path: 'src/app/some', project: 'app' },
      ionicApp()
    );
    const routes = result.readContent('/src/app/app.routes.ts');
    expect(result.exists('/src/app/some/feature/feature.page.ts')).toBe(true);
    expect(routes).toContain("import('./some/feature/feature.page')");
    expect(routes).toContain('m.FeaturePage');
  });

  it('page skipRoute leaves the routes file untouched', async () => {
    const result = await runner.runSchematic('page', { name: 'my-card', project: 'app', skipRoute: true }, ionicApp());
    expect(result.exists('/src/app/my-card/my-card.page.ts')).toBe(true);
    expect(result.readContent('/src/app/app.routes.ts')).toBe(ROUTES);
  });

  it('page fails with resource exists and leaves routes untouched', async () => {
    const tree = ionicApp({ '/src/app/my-card/my-card.page.ts': 'ORIGINAL' });
    await expect(runner.runSchematic('page', { name: 'my-card', project: 'app' }, tree)).rejects.toThrow(
      'resource exists, src/app/my-card'
    );
    expect(tree.readContent('/src/app/app.routes.ts')).toBe(ROUTES);
    expect(tree.readContent('/src/app/my-card/my-card.page.ts')).toBe('ORIGINAL');
  });
});
