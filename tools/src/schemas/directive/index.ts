import { normalize, strings } from '@angular-devkit/core';
import type { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import {
  apply,
  applyTemplates,
  filter,
  mergeWith,
  move,
  noop,
  SchematicsException,
  url,
} from '@angular-devkit/schematics';

import { buildSelector } from '../util/selector';
import { resolveTarget } from '../util/target';
import type { IDirectiveSchema } from './interfaces';

export function directive(options: IDirectiveSchema): Rule {
  return async (host: Tree, _context: SchematicContext) => {
    const target = await resolveTarget(host, {
      type: 'directive',
      name: options.name,
      path: options.path,
      project: options.project,
    });

    const fileName = strings.dasherize(target.name);
    const className = strings.classify(target.name);
    const selector = buildSelector(options, target.prefix);
    const destination = normalize(options.flat ? target.dir : `${target.dir}/${target.name}`);
    const generatedFiles = [`${fileName}.directive.ts`];
    if (options.spec !== false) generatedFiles.push(`${fileName}.directive.spec.ts`);

    for (const file of generatedFiles) {
      if (host.exists(normalize(`${destination}/${file}`))) {
        throw new SchematicsException(`resource exists, ${destination}/${file}`);
      }
    }

    const templateSource = apply(url('./files'), [
      options.spec !== false ? noop() : filter((file) => !file.endsWith('.spec.ts.template')),
      applyTemplates({
        ...strings,
        ...options,
        name: target.name,
        selector,
        className,
      }),
      move(destination),
    ]);

    return mergeWith(templateSource);
  };
}
