import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner, UnitTestTree } from '@angular-devkit/schematics/testing';
import * as path from 'path';
import { describe, expect, it } from 'vitest';
import { PACKAGE_NAME } from './helpers';

const collectionPath = path.join(__dirname, '../../dist/lib/tools/collection.json');

function createWorkspaceTree(): UnitTestTree {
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
          schematics: { [`${PACKAGE_NAME}:component`]: { path: 'src/lib/components' } },
          architect: {},
        },
      },
    })
  );
  return tree;
}

function storyBlock(content: string, name: string): string {
  const start = content.indexOf(`export const ${name}: Story`);
  expect(start).toBeGreaterThanOrEqual(0);
  const next = content.indexOf('export const ', start + 1);
  return content.slice(start, next === -1 ? undefined : next);
}

function galleryItems(block: string, selector: string, slot: string): string[] {
  const re = new RegExp(`<${selector} ${slot}="([^"]+)">([^<]*)</${selector}>`, 'g');
  return [...block.matchAll(re)].map((m) => `${m[1]}:${m[2]}`);
}

describe('storybook schematic', () => {
  const runner = new SchematicTestRunner('schematics', collectionPath);

  it('storybook button emits title, module doc and getStoryMeta spread', async () => {
    const tree = createWorkspaceTree();
    tree.create(
      '/src/lib/components/primitives/button/theme.ts',
      `
      export interface IButtonTheme {
        readonly base: string;
      }
      export const buttonTheme = { base: '' } as const satisfies IButtonTheme;
      `
    );

    const result = await runner.runSchematic('storybook', { name: 'button', project: 'lib' }, tree);
    const storyPath = '/src/stories/button.stories.ts';
    expect(result.exists(storyPath)).toBe(true);

    const content = result.readContent(storyPath);
    expect(content).toContain("title: 'Primitives/Button'");
    expect(content).toContain('@module stories/button');
    expect(content).toContain('...getStoryMeta([');
    // canonical: no post-spread argTypes and no second helper call
    expect(content).not.toContain('...getStoryMeta().argTypes');
    // canonical: theme toggle in imports and the closing Dark mode story
    expect(content).toContain('DcfThemeToggleButtonComponent');
    expect(content).toContain('darkModeTemplate');
    expect(content).toContain("export const DarkMode: Story");
    expect(content).toContain("name: 'Dark mode'");
    expect(content).toContain("'Button Theme Colors'");
    // canonical: projected label on the Default render (not a bare `{}` default)
    expect(storyBlock(content, 'Default')).toContain('render: (args)');
  });

  it('storybook resolves every supported union form into options and gallery', async () => {
    const tree = createWorkspaceTree();

    // Form 1: local literal union (and inline union)
    // Form 2: Extract<...>
    // Form 3: (typeof OBJ)[keyof typeof OBJ]
    // Form 4: nested Record<Union, Record<...>>
    tree.create(
      '/src/lib/components/test-comp/theme.ts',
      `
      export type LocalUnion = 'alpha' | 'beta';
      export type ExtractedUnion = Extract<'all' | 'one' | 'two', 'one' | 'two'>;
      export const ConstObj = { first: 'first', second: 'second' } as const;
      export type ConstObjUnion = (typeof ConstObj)[keyof typeof ConstObj];
      export type NestedInner = 'inner1' | 'inner2';

      export interface ITestCompTheme {
        readonly localSlot: Readonly<Record<LocalUnion, string>>;
        readonly inlineSlot: Readonly<Record<'optA' | 'optB', string>>;
        readonly extractSlot: Readonly<Record<ExtractedUnion, string>>;
        readonly constObjSlot: Readonly<Record<ConstObjUnion, string>>;
        readonly nestedSlot: Readonly<Record<LocalUnion, Readonly<Record<NestedInner, string>>>>;
      }
      export const testCompTheme = {} as const satisfies ITestCompTheme;
      `
    );

    const result = await runner.runSchematic('storybook', { name: 'test-comp', project: 'lib' }, tree);
    const storyContent = result.readContent('/src/stories/test-comp.stories.ts');

    // Check options in argTypes
    expect(storyContent).toContain("options: ['alpha', 'beta']");
    expect(storyContent).toContain("options: ['optA', 'optB']");
    expect(storyContent).toContain("options: ['one', 'two']");
    expect(storyContent).toContain("options: ['first', 'second']");

    // Check gallery stories: every value rendered once, in declared order, inside its own story
    const sel = 'ngx-decaf-test-comp';
    const gallery = (story: string, slot: string) => galleryItems(storyBlock(storyContent, story), sel, slot);
    expect(gallery('LocalSlot', 'localSlot')).toEqual(['alpha:Alpha', 'beta:Beta']);
    expect(gallery('InlineSlot', 'inlineSlot')).toEqual(['optA:OptA', 'optB:OptB']);
    expect(gallery('ExtractSlot', 'extractSlot')).toEqual(['one:One', 'two:Two']);
    expect(gallery('ConstObjSlot', 'constObjSlot')).toEqual(['first:First', 'second:Second']);

    // Nested Record: the gallery walks the outer union only; inner keys are never rendered
    expect(gallery('NestedSlot', 'nestedSlot')).toEqual(['alpha:Alpha', 'beta:Beta']);
    expect(storyBlock(storyContent, 'NestedSlot')).not.toContain('inner');
  });

  it('storybook follows the relative import and lists every ElementColor member in order', async () => {
    const tree = createWorkspaceTree();
    tree.create(
      '/src/lib/shared/types.ts',
      `
      export type ElementColor =
        | 'transparent'
        | 'default'
        | 'primary'
        | 'secondary'
        | 'tertiary'
        | 'success'
        | 'warning'
        | 'info'
        | 'danger'
        | 'light'
        | 'medium'
        | 'dark'
        | 'error';
      `
    );

    tree.create(
      '/src/lib/components/primitives/button/theme.ts',
      `
      import type { ElementColor } from '../../../shared/types';
      export interface IButtonTheme {
        readonly color: Readonly<Record<ElementColor, string>>;
      }
      export const buttonTheme = {} as const satisfies IButtonTheme;
      `
    );

    const result = await runner.runSchematic('storybook', { name: 'button', project: 'lib' }, tree);
    const storyContent = result.readContent('/src/stories/button.stories.ts');

    const expectedMembers = [
      'transparent',
      'default',
      'primary',
      'secondary',
      'tertiary',
      'success',
      'warning',
      'info',
      'danger',
      'light',
      'medium',
      'dark',
      'error',
    ];

    const optionsMatch = storyContent.match(/color:\s*\{\s*options:\s*\[([^\]]+)\]/);
    expect(optionsMatch).toBeTruthy();
    const parsedOptions = optionsMatch![1].split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, ''));
    expect(parsedOptions).toEqual(expectedMembers);
  });

  it('storybook leaves a TODO and invents nothing for unresolved unions', async () => {
    const tree = createWorkspaceTree();
    tree.create(
      '/src/lib/components/unresolved/theme.ts',
      `
      import type { ExternalType } from '@external/lib';
      type CircularA = CircularB;
      type CircularB = CircularA;

      export interface IUnresolvedTheme {
        readonly externalSlot: Readonly<Record<ExternalType, string>>;
        readonly genericSlot: Readonly<Record<T, string>>;
        readonly circularSlot: Readonly<Record<CircularA, string>>;
      }
      export const unresolvedTheme = {} as const satisfies IUnresolvedTheme;
      `
    );

    const result = await runner.runSchematic('storybook', { name: 'unresolved', project: 'lib' }, tree);
    const storyContent = result.readContent('/src/stories/unresolved.stories.ts');

    expect(storyContent).toContain('// TODO: externalSlot - uniao ExternalType nao resolvida');
    expect(storyContent).toContain('// TODO: genericSlot - uniao T nao resolvida');
    expect(storyContent).toContain('// TODO: circularSlot - uniao CircularA nao resolvida');

    for (const slot of ['externalSlot', 'genericSlot', 'circularSlot']) {
      expect(storyContent).not.toMatch(new RegExp(`${slot}:\\s*\\{`));
      expect(storyContent).not.toContain(`export const ${slot[0].toUpperCase()}${slot.slice(1)}: Story`);
    }
    expect(storyContent).not.toContain('options:');
  });

  it('storybook emits Disabled and Dark only when the theme has an interaction slot', async () => {
    const treeWithInteraction = createWorkspaceTree();
    treeWithInteraction.create(
      '/src/lib/components/interactive/theme.ts',
      `
      export interface IInteractiveTheme {
        readonly interaction: Readonly<Record<'enabled' | 'disabled', string>>;
      }
      export const interactiveTheme = {} as const satisfies IInteractiveTheme;
      `
    );

    const resultWith = await runner.runSchematic(
      'storybook',
      { name: 'interactive', project: 'lib' },
      treeWithInteraction
    );
    const contentWith = resultWith.readContent('/src/stories/interactive.stories.ts');
    expect(contentWith).toContain('export const Disabled: Story');
    expect(contentWith).toContain('export const DarkMode: Story');
    expect(storyBlock(contentWith, 'DarkMode')).toContain('dcf-palette-dark');
    expect(storyBlock(contentWith, 'DarkMode')).toContain('darkModeTemplate');
    expect(storyBlock(contentWith, 'Default')).not.toContain('dcf-palette-dark');
    // slice ends before the next export, which drags DarkMode's leading JSDoc in — cut it off
    expect(storyBlock(contentWith, 'Disabled').split('/**')[0]).not.toContain('dcf-palette-dark');

    const treeWithoutInteraction = createWorkspaceTree();
    treeWithoutInteraction.create(
      '/src/lib/components/plain/theme.ts',
      `
      export interface IPlainTheme {
        readonly base: string;
      }
      export const plainTheme = {} as const satisfies IPlainTheme;
      `
    );

    const resultWithout = await runner.runSchematic(
      'storybook',
      { name: 'plain', project: 'lib' },
      treeWithoutInteraction
    );
    const contentWithout = resultWithout.readContent('/src/stories/plain.stories.ts');
    // no interaction slot -> no Disabled state story; DarkMode is always emitted (canonical set)
    expect(contentWithout).not.toContain('export const Disabled: Story');
    expect(contentWithout).toContain('export const DarkMode: Story');
  });

  it('storybook turns theme slots without a matching component input into a TODO', async () => {
    const tree = createWorkspaceTree();
    tree.create(
      '/src/lib/components/toggle/theme.ts',
      `
      export interface IToggleTheme {
        readonly size: Readonly<Record<'small' | 'large', string>>;
        readonly weight: Readonly<Record<'bold' | 'regular', string>>;
        readonly interaction: Readonly<Record<'enabled' | 'disabled', string>>;
      }
      export const toggleTheme = {} as const satisfies IToggleTheme;
      `
    );
    tree.create(
      '/src/lib/components/toggle/toggle.component.ts',
      `
      export class DcfToggleComponent {
        size = input<'small' | 'large'>('small');
        strong = input(false);
      }
      `
    );

    const result = await runner.runSchematic('storybook', { name: 'toggle', project: 'lib' }, tree);
    const content = result.readContent('/src/stories/toggle.stories.ts');
    expect(content).toContain("options: ['small', 'large']");
    expect(content).not.toContain("'bold'");
    expect(content).not.toContain('interaction:');
    expect(content).toContain('// TODO: weight - slot do theme sem input de mesmo nome no componente');
    expect(content).toContain('export const Disabled: Story');
    expect(content).not.toContain('storybook/test');
  });

  it('storybook fails with the searched path when theme.ts is missing', async () => {
    const tree = createWorkspaceTree();

    await expect(runner.runSchematic('storybook', { name: 'non-existent', project: 'lib' }, tree)).rejects.toThrow(
      'src/lib/components/**/non-existent/theme.ts'
    );

    expect(tree.exists('/src/stories/non-existent.stories.ts')).toBe(false);
  });

  it('storybook fails with resource exists and overwrites nothing', async () => {
    const tree = createWorkspaceTree();
    tree.create(
      '/src/lib/components/button/theme.ts',
      `
      export interface IButtonTheme {
        readonly base: string;
      }
      export const buttonTheme = {} as const satisfies IButtonTheme;
      `
    );
    tree.create('/src/stories/button.stories.ts', 'ORIGINAL_STORY_CONTENT');

    await expect(runner.runSchematic('storybook', { name: 'button', project: 'lib' }, tree)).rejects.toThrow(
      'resource exists, src/stories/button.stories.ts'
    );

    expect(tree.readContent('/src/stories/button.stories.ts')).toBe('ORIGINAL_STORY_CONTENT');
  });

  const themeWithSlot = (slot: string, first: string, second: string) => `
    export interface IButtonTheme {
      readonly ${slot}: Readonly<Record<'${first}' | '${second}', string>>;
    }
    export const buttonTheme = {} as const satisfies IButtonTheme;
  `;

  it('storybook reads the theme.ts at the given path', async () => {
    const build = () => {
      const tree = createWorkspaceTree();
      tree.create('/src/lib/components/some/feature/button/theme.ts', themeWithSlot('size', 'small', 'large'));
      tree.create('/src/lib/components/other/button/theme.ts', themeWithSlot('weight', 'bold', 'regular'));
      return tree;
    };

    const viaName = await runner.runSchematic('storybook', { name: 'some/feature/button', project: 'lib' }, build());
    const viaPath = await runner.runSchematic(
      'storybook',
      { name: 'button', path: 'src/lib/components/some/feature', project: 'lib' },
      build()
    );
    for (const result of [viaName, viaPath]) {
      const content = result.readContent('/src/stories/button.stories.ts');
      expect(content).toContain("options: ['small', 'large']");
      expect(content).not.toContain('bold');
    }
  });

  it('storybook finds a unique theme.ts by name', async () => {
    const tree = createWorkspaceTree();
    tree.create('/src/lib/components/some/feature/button/theme.ts', themeWithSlot('size', 'small', 'large'));

    const result = await runner.runSchematic('storybook', { name: 'button', project: 'lib' }, tree);
    expect(result.readContent('/src/stories/button.stories.ts')).toContain("options: ['small', 'large']");
  });

  it('storybook fails listing the candidates when the name is ambiguous', async () => {
    const tree = createWorkspaceTree();
    tree.create('/src/lib/components/a/button/theme.ts', themeWithSlot('size', 'small', 'large'));
    tree.create('/src/lib/components/b/button/theme.ts', themeWithSlot('weight', 'bold', 'regular'));

    const failure = runner.runSchematic('storybook', { name: 'button', project: 'lib' }, tree);
    await expect(failure).rejects.toThrow('src/lib/components/a/button/theme.ts');
    await expect(failure).rejects.toThrow('src/lib/components/b/button/theme.ts');
    expect(tree.exists('/src/stories/button.stories.ts')).toBe(false);
  });
});
