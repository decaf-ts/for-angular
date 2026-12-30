import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner, UnitTestTree } from '@angular-devkit/schematics/testing';
import * as path from 'path';
import { describe, expect, it } from 'vitest';
import { PACKAGE_NAME } from './helpers';

const collectionPath = path.join(__dirname, '../../dist/lib/tools/collection.json');

function createWorkspaceTree(withHelpers = true): UnitTestTree {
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
  if (withHelpers) {
    for (const file of ['story-meta.ts', 'story-frame.ts', 'dark-mode.ts']) {
      tree.create(`/src/stories/utils/${file}`, '');
    }
  }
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
    const storyPath = '/src/lib/components/primitives/button/button.stories.ts';
    expect(result.exists(storyPath)).toBe(true);

    const content = result.readContent(storyPath);
    expect(content).toContain("title: 'For Angular/Primitives/Button'");
    expect(content).toContain('@module lib/components/primitives/button/button.stories');
    expect(content).toContain("from './button.component'");
    expect(content).toContain("parameters: { dcfFrame: 'default' }");
    expect(content).toContain('...getStoryMeta([');
    // canonical: no post-spread argTypes and no second helper call
    expect(content).not.toContain('...getStoryMeta().argTypes');
    // the helpers own the frame, the theme button and the dark decorator
    expect(content).toContain('export const DarkMode: Story = darkStory(');
    expect(content).not.toContain('DcfThemeToggleButtonComponent');
    expect(content).not.toContain('localStorage');
    // a comment on the meta would take the place of the component description in the docs page
    expect(content).not.toMatch(/\*\/\s*const meta/);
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
    const storyContent = result.readContent('/src/lib/components/test-comp/test-comp.stories.ts');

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
    const storyContent = result.readContent('/src/lib/components/primitives/button/button.stories.ts');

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

    const optionsMatch = storyContent.match(/color:\s*\{\s*control: 'select', options:\s*\[([^\]]+)\]/);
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
    const storyContent = result.readContent('/src/lib/components/unresolved/unresolved.stories.ts');

    expect(storyContent).toContain('// TODO: externalSlot - union ExternalType not resolved');
    expect(storyContent).toContain('// TODO: genericSlot - union T not resolved');
    expect(storyContent).toContain('// TODO: circularSlot - union CircularA not resolved');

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
    const contentWith = resultWith.readContent('/src/lib/components/interactive/interactive.stories.ts');
    expect(contentWith).toContain('export const Disabled: Story');
    expect(contentWith).toContain('export const DarkMode: Story');
    expect(storyBlock(contentWith, 'DarkMode')).toContain('darkStory(');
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
    const contentWithout = resultWithout.readContent('/src/lib/components/plain/plain.stories.ts');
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
    const content = result.readContent('/src/lib/components/toggle/toggle.stories.ts');
    expect(content).toContain("options: ['small', 'large']");
    expect(content).not.toContain("'bold'");
    // the default of the input is the arg, so the binding never passes undefined
    expect(content).toContain("size: 'small',");
    expect(storyBlock(content, 'Default')).toContain('[size]="size"');
    expect(content).not.toContain('interaction:');
    expect(content).toContain('// TODO: weight - theme slot with no component input of the same name');
    expect(content).toContain('export const Disabled: Story');
    expect(content).not.toContain('storybook/test');
  });

  it('storybook fails with the searched path when theme.ts is missing', async () => {
    const tree = createWorkspaceTree();

    await expect(runner.runSchematic('storybook', { name: 'non-existent', project: 'lib' }, tree)).rejects.toThrow(
      'src/lib/components/**/non-existent/theme.ts'
    );

    expect(tree.exists('/src/lib/components/non-existent/non-existent.stories.ts')).toBe(false);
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
    tree.create('/src/lib/components/button/button.stories.ts', 'ORIGINAL_STORY_CONTENT');

    await expect(runner.runSchematic('storybook', { name: 'button', project: 'lib' }, tree)).rejects.toThrow(
      'resource exists, src/lib/components/button/button.stories.ts'
    );

    expect(tree.readContent('/src/lib/components/button/button.stories.ts')).toBe('ORIGINAL_STORY_CONTENT');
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
      const content = result.readContent('/src/lib/components/some/feature/button/button.stories.ts');
      expect(content).toContain("options: ['small', 'large']");
      expect(content).not.toContain('bold');
    }
  });

  it('storybook finds a unique theme.ts by name', async () => {
    const tree = createWorkspaceTree();
    tree.create('/src/lib/components/some/feature/button/theme.ts', themeWithSlot('size', 'small', 'large'));

    const result = await runner.runSchematic('storybook', { name: 'button', project: 'lib' }, tree);
    expect(result.readContent('/src/lib/components/some/feature/button/button.stories.ts')).toContain(
      "options: ['small', 'large']"
    );
  });

  it('storybook fails listing the candidates when the name is ambiguous', async () => {
    const tree = createWorkspaceTree();
    tree.create('/src/lib/components/a/button/theme.ts', themeWithSlot('size', 'small', 'large'));
    tree.create('/src/lib/components/b/button/theme.ts', themeWithSlot('weight', 'bold', 'regular'));

    const failure = runner.runSchematic('storybook', { name: 'button', project: 'lib' }, tree);
    await expect(failure).rejects.toThrow('src/lib/components/a/button/theme.ts');
    await expect(failure).rejects.toThrow('src/lib/components/b/button/theme.ts');
    expect(tree.files.some((file) => file.endsWith('.stories.ts'))).toBe(false);
  });

  it('storybook titles a component of an entry with the entry name', async () => {
    const tree = createWorkspaceTree();
    tree.create('/src/code-editor/components/line-bar/theme.ts', themeWithSlot('size', 'small', 'large'));

    const result = await runner.runSchematic(
      'storybook',
      { name: 'line-bar', path: 'src/code-editor/components', project: 'lib' },
      tree
    );
    expect(result.readContent('/src/code-editor/components/line-bar/line-bar.stories.ts')).toContain(
      "title: 'Libraries/Code Editor/Line Bar'"
    );
  });

  it('storybook reads a selector different from the component name from the component file', async () => {
    const tree = createWorkspaceTree();
    tree.create('/src/lib/components/form-elements/input-field/theme.ts', themeWithSlot('size', 'small', 'large'));
    tree.create(
      '/src/lib/components/form-elements/input-field/input-field.component.ts',
      `
      import { Component } from '@angular/core';
      @Component({ selector: 'ngx-decaf-input' })
      export class DcfInputFieldComponent {}
      `
    );

    const result = await runner.runSchematic('storybook', { name: 'input-field', project: 'lib' }, tree);
    const content = result.readContent('/src/lib/components/form-elements/input-field/input-field.stories.ts');
    expect(content).toContain("import { DcfInputFieldComponent } from './input-field.component';");
    expect(content).toContain("component: DcfInputFieldComponent,");
    expect(content).toContain('<ngx-decaf-input size="small">Small</ngx-decaf-input>');
    expect(content).not.toContain('ngx-decaf-input-field');
  });

  it('storybook picks the matching class and selector when the file holds more than one component', async () => {
    const tree = createWorkspaceTree();
    tree.create('/src/lib/components/card/theme.ts', 'export interface ICardTheme { readonly base: string; }');
    tree.create(
      '/src/lib/components/card/card.component.ts',
      `
      import { Component } from '@angular/core';
      @Component({ selector: 'ngx-decaf-card-meta' })
      export class DcfCardMetaComponent {}
      @Component({ selector: 'ngx-decaf-card' })
      export class FancyCardComponent {}
      `
    );

    const result = await runner.runSchematic('storybook', { name: 'card', project: 'lib' }, tree);
    const content = result.readContent('/src/lib/components/card/card.stories.ts');
    expect(content).toContain("import { FancyCardComponent } from './card.component';");
    expect(content).toContain('component: FancyCardComponent,');
    expect(content).toContain('<ngx-decaf-card>Card</ngx-decaf-card>');
    expect(content).not.toContain('ngx-decaf-card-meta');
  });

  it('storybook picks the first component when no class matches the component name', async () => {
    const tree = createWorkspaceTree();
    tree.create('/src/lib/components/widget/theme.ts', 'export interface IWidgetTheme { readonly base: string; }');
    tree.create(
      '/src/lib/components/widget/widget.component.ts',
      `
      import { Component } from '@angular/core';
      @Component({ selector: 'first-selector' })
      export class FirstWidget {}
      @Component({ selector: 'second-selector' })
      export class SecondWidget {}
      `
    );

    const result = await runner.runSchematic('storybook', { name: 'widget', project: 'lib' }, tree);
    const content = result.readContent('/src/lib/components/widget/widget.stories.ts');
    expect(content).toContain("import { FirstWidget } from './widget.component';");
    expect(content).toContain('<first-selector>Widget</first-selector>');
    expect(content).not.toContain('second-selector');
  });

  it('storybook fails naming the missing helpers and writes nothing when helpers are absent', async () => {
    const tree = createWorkspaceTree(false);
    tree.create('/src/lib/components/button/theme.ts', 'export interface IButtonTheme { readonly base: string; }');

    const failure = await runner
      .runSchematic('storybook', { name: 'button', project: 'lib' }, tree)
      .then(() => undefined)
      .catch((error: Error) => error);
    expect(failure).toBeInstanceOf(Error);
    for (const file of ['story-meta.ts', 'story-frame.ts', 'dark-mode.ts']) {
      expect(failure?.message).toContain(`src/stories/utils/${file}`);
    }
    expect(tree.files.some((file) => file.endsWith('.stories.ts'))).toBe(false);
  });
});
