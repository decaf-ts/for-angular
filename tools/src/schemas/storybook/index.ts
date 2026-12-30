import { normalize, strings } from '@angular-devkit/core';
import type { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import {
  apply,
  applyTemplates,
  mergeWith,
  move,
  SchematicsException,
  url,
} from '@angular-devkit/schematics';
import * as posix from 'path/posix';

import { parseThemeFile } from './parser';
import type { IResolvedTarget } from '../util/interfaces';
import { resolveTarget } from '../util/target';
import type { IStorybookSchema } from './interfaces';

function findThemePaths(host: Tree, dasherizedName: string): string[] {
  const possibleSuffix = `/${dasherizedName}/theme.ts`;
  const found: string[] = [];
  host.visit((filePath) => {
    if (filePath.endsWith(possibleSuffix) && filePath.includes('/components/')) {
      found.push(filePath.slice(1));
    }
  });
  return found.sort();
}

function notFound(name: string, searched: string): SchematicsException {
  return new SchematicsException(`Could not find theme.ts for component "${name}". Searched path: "${searched}"`);
}

/**
 * @description Schematic factory of `storybook`: generates a story from the `theme.ts` of a component.
 * @param {IStorybookSchema} options - Options given to `ng generate`.
 * @returns {Rule} The rule the Devkit runs.
 */
export function storybook(options: IStorybookSchema): Rule {
  return async (host: Tree, _context: SchematicContext) => {
    const dasherizedName = strings.dasherize(options.name.split('/').pop() ?? '');
    const hasPath = Boolean(options.path) || options.name.includes('/');

    let themePath: string;
    let project: IResolvedTarget;
    if (hasPath) {
      project = await resolveTarget(host, {
        type: 'component',
        name: options.name,
        path: options.path,
        project: options.project,
      });
      themePath = `${project.dir}/${project.name}/theme.ts`;
    } else {
      const candidates = findThemePaths(host, dasherizedName);
      if (candidates.length > 1) {
        throw new SchematicsException(
          `More than one theme.ts matches "${options.name}". Pass the path of the one you want:\n${candidates.join('\n')}`
        );
      }
      themePath = candidates[0] ?? `src/lib/components/**/${dasherizedName}/theme.ts`;
      if (candidates.length === 0) {
        throw notFound(options.name, themePath);
      }
      project = await resolveTarget(host, {
        type: 'component',
        name: options.name,
        path: posix.dirname(posix.dirname(themePath)),
        project: options.project,
      });
    }

    if (!host.exists(themePath)) {
      throw notFound(options.name, themePath);
    }

    return writeStory(themePath, project);
  };
}

/** Folder of the shared story helpers; `src/` is a path alias of the workspace. */
const HELPERS = 'src/stories/utils';
const HELPER_FILES = ['story-meta.ts', 'story-frame.ts', 'dark-mode.ts'];

/**
 * @description Helper files a generated story imports that are missing from the workspace.
 * @param {Tree} host - Workspace tree.
 * @return {string[]} Paths of the missing files, empty when every helper is present.
 */
export function missingStoryHelpers(host: Tree): string[] {
  return HELPER_FILES.map((file) => `${HELPERS}/${file}`).filter((file) => !host.exists(file));
}

/**
 * @description Whether the workspace has the helpers a generated story imports.
 * @param {Tree} host - Workspace tree.
 * @return {boolean} False in an application that only consumes the library.
 */
export function hasStoryHelpers(host: Tree): boolean {
  return missingStoryHelpers(host).length === 0;
}

/**
 * @description Rule writing the story of a component beside its spec.
 * @summary The story has the common frame and is always the same set: the docs page (built by `autodocs`), `Default`,
 * one gallery per theme slot that is an input, `Disabled` when the theme has it, and `Dark mode`.
 * @param {string} themePath - Path of the `theme.ts` of the component.
 * @param {IResolvedTarget} target - Name and selector prefix of the component.
 * @return {Rule} The rule that renders and merges the story template.
 */
export function writeStory(themePath: string, target: IResolvedTarget): Rule {
  return (host: Tree, _context: SchematicContext) => {
    const missing = missingStoryHelpers(host);
    if (missing.length > 0) {
      throw new SchematicsException(
        `Missing Storybook helper files: ${missing.join(', ')}. Add them under "${HELPERS}" before generating a story.`
      );
    }

    const dir = posix.dirname(themePath);
    const storyPath = normalize(`${dir}/${target.name}.stories.ts`);
    if (host.exists(storyPath)) {
      throw new SchematicsException(`resource exists, ${storyPath}`);
    }

    const label = strings.classify(target.name);
    const parsed = parseThemeFile(host, themePath, target.name);
    const selector = parsed.componentSelector ?? `${target.prefix}-${target.name}`;
    const { componentClassName, resolvedSlots } = parsed;
    const slots = resolvedSlots.filter((slot) => slot.name !== 'interaction');

    // Only what has a value in `args` is bound: an undefined binding would erase the default of the input.
    const initials = resolvedSlots.filter((slot) => slot.initial !== undefined);
    const bindings = initials.map((slot) => ` [${slot.name}]="${slot.name}"`).join('');
    const args = initials.map((slot) => `      ${slot.name}: '${slot.initial}',\n`).join('');
    const item = (attributes: string, text: string): string => `<${selector}${attributes}>${text}</${selector}>`;
    // A template with no ng-content has nothing to project: `{}` lets the Controls drive every input.
    const html = host.read(`${dir}/${target.name}.component.html`)?.toString('utf-8');
    const projects = html === undefined || html.includes('<ng-content');

    const argTypes = resolvedSlots
      .map(
        (slot) =>
          `      ${slot.name}: { control: 'select', options: [${slot.options.map((option) => `'${option}'`).join(', ')}] },\n`
      )
      .join('');
    const todos = parsed.unresolvedSlots.map((slot) =>
      slot.reason === 'no-input'
        ? `// TODO: ${slot.name} - theme slot with no component input of the same name`
        : `// TODO: ${slot.name} - union ${slot.typeName} not resolved`
    );

    const galleries = slots.map((slot) => {
      const items = slot.options.map((option) => `      ${item(` ${slot.name}="${option}"`, strings.classify(option))}`);
      return `export const ${strings.classify(slot.name)}: Story = {
  render: () => ({
    template: \`<div class="flex flex-wrap items-center gap-3">
${items.join('\n')}
    </div>\`,
  }),
};`;
    });

    const sections = slots.map((slot) => {
      const items = slot.options.map((option) => `      ${item(` ${slot.name}="${option}"`, strings.classify(option))}`);
      return `    ${strings.classify(slot.name)}: \`\n${items.join('\n')}\n    \`,\n`;
    });
    const dark = sections.length > 0 ? `storySections({\n${sections.join('')}  })` : `\`${item('', label)}\``;

    // A projected label has to be in the template, or the state shows an empty component.
    const disabled = projects
      ? `export const Disabled: Story = {
  render: () => ({ template: \`${item(' [disabled]="true"', label)}\` }),
};`
      : 'export const Disabled: Story = { args: { disabled: true } };';

    const defaultStory = projects
      ? `export const Default: Story = {
  render: (args) => ({
    props: args,
    template: \`${item(bindings, label)}\`,
  }),
};`
      : 'export const Default: Story = {};';

    const blocks = [
      ...(todos.length > 0 ? [todos.join('\n')] : []),
      ...galleries,
      ...(parsed.hasInteraction ? [disabled] : []),
    ];

    return mergeWith(
      apply(url('../storybook/files'), [
        applyTemplates({
          ...strings,
          modulePath: dir.replace(/^src\//, ''),
          name: target.name,
          helpers: HELPERS,
          hasSections: sections.length > 0,
          componentClassName,
          title: parsed.title,
          argTypes,
          args,
          defaultStory,
          blocks,
          dark,
        }),
        move(dir),
      ])
    );
  };
}
