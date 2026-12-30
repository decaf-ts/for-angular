import { normalize, strings } from '@angular-devkit/core';
import type { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import {
  apply,
  applyTemplates,
  chain,
  filter,
  mergeWith,
  move,
  noop,
  SchematicsException,
  url,
} from '@angular-devkit/schematics';
import { validateHtmlSelector } from '@schematics/angular/utility/validation';

import { hasStoryHelpers, missingStoryHelpers, writeStory } from '../storybook/index';
import { buildSelector } from '../util/selector';
import { resolveTarget } from '../util/target';
import type { IComponentSchema } from './interfaces';

/**
 * @description Schematic factory of `component`: generates a component folder in the repository pattern.
 * @param {IComponentSchema} options - Options given to `ng generate`.
 * @returns {Rule} The rule the Devkit runs.
 */
export function component(options: IComponentSchema): Rule {
  return async (host: Tree, context: SchematicContext) => {
    const target = await resolveTarget(host, {
      type: 'component',
      name: options.name,
      path: options.path,
      project: options.project,
    });

    options = { ...options, name: target.name, path: target.dir };
    options.selector = options.selector ? options.selector : buildSelector(options, target.prefix);

    validateHtmlSelector(options.selector);

    const targetDir = normalize(`${target.dir}/${target.name}`);

    if (host.getDir(targetDir).subfiles.length > 0 || host.getDir(targetDir).subdirs.length > 0) {
      throw new SchematicsException(`resource exists, ${targetDir}`);
    }

    const templateSource = apply(url('./files'), [
      options.spec !== false ? noop() : filter((p) => !p.endsWith('.spec.ts.template')),
      applyTemplates({
        ...strings,
        'if-flat': (s: string) => (options.flat ? '' : s),
        ...options,
      }),
      move(target.dir),
    ]);

    if (options.story === false) return mergeWith(templateSource);
    if (!hasStoryHelpers(host)) {
      context.logger.info(
        `No story written: missing Storybook helpers: ${missingStoryHelpers(host).join(', ')}.`
      );
      return mergeWith(templateSource);
    }
    return chain([mergeWith(templateSource), writeStory(`${targetDir}/theme.ts`, target)]);
  };
}
