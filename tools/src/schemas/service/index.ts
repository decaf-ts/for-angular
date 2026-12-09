import { normalize, strings } from '@angular-devkit/core';
import type { Rule, Tree } from '@angular-devkit/schematics';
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

import { resolveTarget } from '../util/target';
import type { IServiceSchema } from './interfaces';

export function service(options: IServiceSchema): Rule {
  return async (host: Tree) => {
    const target = await resolveTarget(host, {
      type: 'service',
      name: options.name,
      path: options.path,
      project: options.project,
    });

    const name = strings.dasherize(target.name);
    const className = strings.classify(target.name);
    const destination = normalize(options.flat ? target.dir : `${target.dir}/${target.name}`);
    const generatedFiles = [`${name}.service.ts`];
    if (options.spec !== false) generatedFiles.push(`${name}.service.spec.ts`);

    for (const file of generatedFiles) {
      if (host.exists(normalize(`${destination}/${file}`))) {
        throw new SchematicsException(`resource exists, ${destination}/${file}`);
      }
    }

    const templateSource = apply(url('./files'), [
      options.spec !== false ? noop() : filter((file) => !file.endsWith('.spec.ts.template')),
      applyTemplates({ ...strings, ...options, name: target.name, className }),
      move(destination),
    ]);

    return mergeWith(templateSource);
  };
}
