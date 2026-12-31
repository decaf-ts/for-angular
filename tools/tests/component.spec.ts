import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner, UnitTestTree } from '@angular-devkit/schematics/testing';
import * as fs from 'fs';
import * as path from 'path';
import { describe, expect, it } from 'vitest';
import { PACKAGE_NAME } from './helpers';

const collectionPath = path.join(__dirname, '../../dist/lib/tools/collection.json');

function createWorkspaceTree(prefix = 'ngx-decaf', withHelpers = true): UnitTestTree {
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
          prefix,
          schematics: {
            [`${PACKAGE_NAME}:component`]: {
              path: 'src/lib/components',
            },
          },
        },
      },
    })
  );
  if (withHelpers) {
    for (const file of ['story-meta.ts', 'story-frame.ts', 'dark-mode.ts']) {
      tree.create(`/src/stories/utils/${file}`, '');
    }
  }
  return tree;
}

describe('component schematic', () => {
  const runner = new SchematicTestRunner('schematics', collectionPath);

  it('component card-x emits selector, class name, Dynamic, standalone, OnPush', async () => {
    const tree = createWorkspaceTree('ngx-decaf');
    const result = await runner.runSchematic('component', { name: 'card-x', project: 'lib' }, tree);

    const compFile = '/src/lib/components/card-x/card-x.component.ts';
    expect(result.exists(compFile)).toBe(true);

    const content = result.readContent(compFile);
    expect(content).toContain("selector: 'ngx-decaf-card-x'");
    expect(content).toContain('class DcfCardXComponent');
    expect(content).toContain('@Dynamic()');
    expect(content).toContain('standalone: true');
    expect(content).toContain('ChangeDetectionStrategy.OnPush');
  });

  it('component card-x emits theme.ts with satisfies and keeps the component logic-only', async () => {
    const tree = createWorkspaceTree('ngx-decaf');
    const result = await runner.runSchematic('component', { name: 'card-x', project: 'lib' }, tree);

    const themeFile = '/src/lib/components/card-x/theme.ts';
    expect(result.exists(themeFile)).toBe(true);

    const themeContent = result.readContent(themeFile);
    expect(themeContent).toContain('interface ICardXTheme');
    expect(themeContent).toContain('cardXTheme');
    expect(themeContent).toContain('as const satisfies ICardXTheme');

    const compContent = result.readContent('/src/lib/components/card-x/card-x.component.ts');
    expect(compContent).not.toMatch(/^\s*interface\s+/m);
    expect(compContent).not.toMatch(/^\s*const\s+/m);
  });

  it('component card-x uses every symbol it imports from theme and documents the theme', async () => {
    const tree = createWorkspaceTree('ngx-decaf');
    const result = await runner.runSchematic('component', { name: 'card-x', project: 'lib' }, tree);

    const compContent = result.readContent('/src/lib/components/card-x/card-x.component.ts');
    expect(compContent).toContain('readonly theme: ICardXTheme = cardXTheme;');

    const specContent = result.readContent('/src/lib/components/card-x/card-x.component.spec.ts');
    expect(specContent).toContain('toBe(cardXTheme)');

    const themeContent = result.readContent('/src/lib/components/card-x/theme.ts');
    expect(themeContent).toContain('@interface ICardXTheme');
    expect(themeContent).toContain('@const cardXTheme');
  });

  it('component card-x uses templateUrl and styleUrl and no legacy decorators', async () => {
    const tree = createWorkspaceTree('ngx-decaf');
    const result = await runner.runSchematic('component', { name: 'card-x', project: 'lib' }, tree);

    const compFile = '/src/lib/components/card-x/card-x.component.ts';
    const htmlFile = '/src/lib/components/card-x/card-x.component.html';
    const scssFile = '/src/lib/components/card-x/card-x.component.scss';

    expect(result.exists(htmlFile)).toBe(true);
    expect(result.exists(scssFile)).toBe(true);

    const content = result.readContent(compFile);
    expect(content).toContain("templateUrl: './card-x.component.html'");
    expect(content).toContain("styleUrl: './card-x.component.scss'");
    expect(content).not.toContain('template:');
    expect(content).not.toContain('@Input');
    expect(content).not.toContain('@Output');
    expect(content).not.toContain('EventEmitter');
  });

  it('component card-x emits spec with only component and theme imports', async () => {
    const tree = createWorkspaceTree('ngx-decaf');
    const result = await runner.runSchematic('component', { name: 'card-x', project: 'lib' }, tree);

    const specFile = '/src/lib/components/card-x/card-x.component.spec.ts';
    expect(result.exists(specFile)).toBe(true);

    const content = result.readContent(specFile);
    expect(content).toContain('should create');

    // Local imports (relative paths) should only be component and theme
    const relativeImports = Array.from(content.matchAll(/from\s+['"](\.[^'"]+)['"]/g)).map((m) => m[1]);
    expect(relativeImports.sort()).toEqual(['./card-x.component', './theme'].sort());
  });

  it('component card-x with spec false emits no spec', async () => {
    const tree = createWorkspaceTree('ngx-decaf');
    const result = await runner.runSchematic('component', { name: 'card-x', project: 'lib', spec: false }, tree);

    const specFile = '/src/lib/components/card-x/card-x.component.spec.ts';
    expect(result.exists(specFile)).toBe(false);
  });

  const storyFile = '/src/lib/components/card-x/card-x.stories.ts';

  it('component card-x emits the base story beside the spec', async () => {
    const tree = createWorkspaceTree('ngx-decaf');
    const result = await runner.runSchematic('component', { name: 'card-x', project: 'lib' }, tree);

    const content = result.readContent(storyFile);
    expect(content).toContain("title: 'For Angular/Card X'");
    expect(content).toContain("import { DcfCardXComponent } from './card-x.component';");
    expect(content).toContain("parameters: { dcfFrame: 'default' }");
    expect(content).toContain('export const Default: Story = {};');
    expect(content).toContain(
      'export const DarkMode: Story = darkStory(`<ngx-decaf-card-x>CardX</ngx-decaf-card-x>`);'
    );
    expect(result.files.filter((file) => file.endsWith('.stories.ts'))).toEqual([storyFile]);
  });

  it('component --prefix reaches the generated story', async () => {
    const tree = createWorkspaceTree('ngx-decaf');
    const result = await runner.runSchematic('component', { name: 'card-x', prefix: 'foo', project: 'lib' }, tree);

    expect(result.readContent('/src/lib/components/card-x/card-x.component.ts')).toContain(
      "selector: 'foo-card-x'"
    );
    const content = result.readContent(storyFile);
    expect(content).toContain('<foo-card-x>CardX</foo-card-x>');
    expect(content).not.toContain('ngx-decaf-card-x');
  });

  it('component writes no story with story false or without the story helpers', async () => {
    const withHelpers = createWorkspaceTree('ngx-decaf');
    const off = await runner.runSchematic('component', { name: 'card-x', project: 'lib', story: false }, withHelpers);
    const consumer = await runner.runSchematic(
      'component',
      { name: 'card-x', project: 'lib' },
      createWorkspaceTree('ngx-decaf', false)
    );
    for (const result of [off, consumer]) {
      expect(result.exists(storyFile)).toBe(false);
      expect(result.exists('/src/lib/components/card-x/card-x.component.ts')).toBe(true);
    }
  });

  it('component fails on unknown project and writes nothing', async () => {
    const tree = createWorkspaceTree('ngx-decaf');
    const initialFiles = [...tree.files];

    await expect(runner.runSchematic('component', { name: 'card-x', project: 'missing' }, tree)).rejects.toThrow(
      'Project "missing" does not exist.'
    );

    expect(tree.files).toEqual(initialFiles);
  });

  it('component fails with resource exists when the folder has files', async () => {
    const tree = createWorkspaceTree('ngx-decaf');
    tree.create('/src/lib/components/card-x/card-x.component.ts', 'ORIGINAL_CONTENT');
    const initialFiles = [...tree.files];

    await expect(runner.runSchematic('component', { name: 'card-x', project: 'lib' }, tree)).rejects.toThrow(
      'resource exists, src/lib/components/card-x'
    );

    expect(tree.readContent('/src/lib/components/card-x/card-x.component.ts')).toBe('ORIGINAL_CONTENT');
    expect(tree.files).toEqual(initialFiles);
  });

  it('component derives the selector prefix from the project and never hardcodes ngx', async () => {
    // Verify no template file in tools/src/schemas/component/files contains literal 'ngx-'
    const filesDir = path.join(__dirname, '../src/schemas/component/files');
    function checkDir(dir: string) {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          checkDir(full);
        } else if (entry.name.endsWith('.template')) {
          const content = fs.readFileSync(full, 'utf-8');
          expect(content).not.toContain('ngx-');
        }
      }
    }
    checkDir(filesDir);

    const tree = createWorkspaceTree('zzz');
    const result = await runner.runSchematic('component', { name: 'card-x', project: 'lib' }, tree);

    const compContent = result.readContent('/src/lib/components/card-x/card-x.component.ts');
    expect(compContent).toContain("selector: 'zzz-card-x'");
  });

  it('collection exposes all schematics, with the documented component options', () => {
    const rawCollection = JSON.parse(fs.readFileSync(collectionPath, 'utf-8'));
    const schematics = Object.keys(rawCollection.schematics);
    expect(schematics.sort()).toEqual(['component', 'directive', 'page', 'pipe', 'service', 'storybook'].sort());

    const componentDef = rawCollection.schematics.component;
    expect(componentDef.aliases).toContain('c');

    const schemaPath = path.resolve(path.dirname(collectionPath), componentDef.schema);
    const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
    const props = Object.keys(schema.properties);
    expect(props).toContain('name');
    expect(props).toContain('project');
    expect(props).toContain('path');
    expect(props).toContain('prefix');
    expect(props).toContain('spec');
    expect(props).toContain('story');
  });
});
