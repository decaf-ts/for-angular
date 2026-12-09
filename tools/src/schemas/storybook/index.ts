import { normalize, strings } from '@angular-devkit/core';
import type { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import { SchematicsException } from '@angular-devkit/schematics';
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

    const targetStoryPath = normalize(`src/stories/${dasherizedName}.stories.ts`);
    if (host.exists(targetStoryPath)) {
      throw new SchematicsException(`resource exists, ${targetStoryPath}`);
    }

    const selector = `${project.prefix}-${dasherizedName}`;
    const parsed = parseThemeFile(host, themePath, project.name);

    const argTypesLines = parsed.resolvedSlots
      .map((s) => {
        const optionsList = s.options.map((o) => `'${o}'`).join(', ');
        return `    ${s.name}: {\n      options: [${optionsList}],\n      control: { type: 'select' },\n    },`;
      })
      .join('\n');

    const todoComments = parsed.unresolvedSlots
      .map((s) =>
        s.reason === 'no-input'
          ? `// TODO: ${s.name} - slot do theme sem input de mesmo nome no componente`
          : `// TODO: ${s.name} - uniao ${s.typeName} nao resolvida`
      )
      .join('\n');

    // every resolved slot is a declared input, so the Default render binds them all and gives the
    // projected (ng-content) label a representative value — a pure `{}` default renders an empty
    // shell for projected-content components.
    const defaultBindings = parsed.resolvedSlots
      .map((s) => `[${s.name}]="${s.name}"`)
      .join(' ');
    const defaultInstance = `<${selector} ${defaultBindings}>${strings.classify(project.name)}</${selector}>`;

    const galleryStories = parsed.resolvedSlots
      .filter((s) => s.name !== 'interaction')
      .map((s) => {
        const classified = strings.classify(s.name);
        const items = s.options
          .map((opt) => `        <${selector} ${s.name}="${opt}">${strings.classify(opt)}</${selector}>`)
          .join('\n');
        return `/**
 * Gallery rendering every \`${s.name}\` value side by side.
 */
export const ${classified}: Story = {
  name: '${classified}',
  render: () => ({
    template: \`
      <div class="flex flex-wrap items-center gap-3">
${items}
      </div>
    \`,
  }),
};`;
      })
      .join('\n\n');

    const interactionStories = parsed.hasInteraction
      ? `/**
 * State story for the interaction slot: args-driven so Controls flip it live.
 */
export const Disabled: Story = {
  name: 'Disabled',
  args: {
    disabled: true,
  },
};`
      : '';

    const darkModeStory = `/**
 * Dark mode: the component under the forced dark palette. Enters in dark mode — the story
 * decorator applies \`dcf-palette-dark\` on mount (the same contract the toolbar global uses) —
 * and the frame carries the in-canvas theme toggle button to flip back to light.
 */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [
    (Story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return Story();
    },
  ],
  render: () =>
    darkModeTemplate(
      \`
      <div class="flex flex-wrap items-center gap-3">
        ${defaultInstance}
      </div>
    \`,
      '${strings.classify(project.name)} Theme Colors'
    ),
};`;

    const parts = [
      `import type { Meta, StoryObj } from '@storybook/angular-vite';`,
      `import { ${parsed.componentClassName} } from '${parsed.relativeComponentPath}';`,
      `import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';`,
      `import { darkModeTemplate } from './utils/dark-mode';`,
      `import { getStoryMeta } from './utils/story-meta';`,
      ``,
      `/**`,
      ` * @module stories/${dasherizedName}`,
      ` * @description Storybook stories for ${parsed.componentClassName} in the standard meta pattern.`,
      ` * @summary The meta component is the real component; the Default canvas binds every theme`,
      ` * slot input and one gallery per slot renders all values side by side. The closing`,
      ` * \`Dark mode\` story enters in dark (a story decorator forces \`dcf-palette-dark\` on mount)`,
      ` * and carries the in-canvas theme toggle button.`,
      ` */`,
      `const meta: Meta<${parsed.componentClassName}> = {`,
      `  title: '${parsed.title}',`,
      `  component: ${parsed.componentClassName},`,
      `  ...getStoryMeta([${parsed.componentClassName}, DcfThemeToggleButtonComponent], [], {`,
      `    args: {`,
      `      className: '',`,
      `    },`,
      `    argTypes: {`,
      argTypesLines,
      `    },`,
      `  }),`,
      `};`,
      `export default meta;`,
      `type Story = StoryObj<${parsed.componentClassName}>;`,
      ``,
      `export const Default: Story = {`,
      `  render: (args) => ({`,
      `    props: args,`,
      `    template: \`${defaultInstance}\`,`,
      `  }),`,
      `};`,
      todoComments ? `\n${todoComments}` : '',
      galleryStories ? `\n${galleryStories}` : '',
      interactionStories ? `\n${interactionStories}` : '',
      `\n${darkModeStory}`,
      ``,
    ];

    const content = parts.filter((p) => p !== '').join('\n');
    host.create(targetStoryPath, content);
    return host;
  };
}
