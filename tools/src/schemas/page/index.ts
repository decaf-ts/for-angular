import { normalize, strings } from '@angular-devkit/core';
import type { Rule, SchematicContext, Tree } from '@angular-devkit/schematics';
import { apply, applyTemplates, chain, mergeWith, move, SchematicsException, url } from '@angular-devkit/schematics';
import * as posix from 'path/posix';
import { resolveTarget } from '../util/target';
import { DEPENDENCY_SECTIONS, IONIC_PACKAGE } from './constants';
import type { IPackageManifest, IPageSchema } from './interfaces';

function addRouteToAppRoutes(options: IPageSchema, pageDir: string, sourceRoot: string): Rule {
  return (tree: Tree, context: SchematicContext) => {
    // Skip route addition if requested
    if (options.skipRoute) {
      return tree;
    }

    const name = strings.dasherize(options.name);
    const className = strings.classify(options.name) + 'Page';
    const routePath = options.routePath || name;
    if (!/^[a-zA-Z0-9][a-zA-Z0-9\-_/]*$/.test(routePath)) {
      throw new SchematicsException('Invalid routePath: use letters, digits, hyphens, underscores and slashes.');
    }

    // Path to app.routes.ts
    const routesPath = posix.join(sourceRoot, 'app/app.routes.ts');

    if (!tree.exists(routesPath)) {
      context.logger.warn(`Could not find ${routesPath}. Route not added.`);
      return tree;
    }

    const routesContent = tree.read(routesPath)?.toString() ?? '';

    // Create the new route entry
    const relative = posix.relative(posix.dirname(routesPath), `${pageDir}/${name}/${name}.page`);
    const relativePath = relative.startsWith('.') ? relative : `./${relative}`;
    const newRoute = `  {\n    path: '${routePath}',\n    loadComponent: () => import('${relativePath}').then( m => m.${className})\n  }`;

    // Find the position to insert the new route (before the last closing bracket)
    const routesArrayMatch = routesContent.match(/export const routes: Routes = \[([\s\S]*)\];/);

    if (!routesArrayMatch) {
      context.logger.warn('Could not parse routes array. Route not added.');
      return tree;
    }

    const routesArrayContent = routesArrayMatch[1] ?? '';
    const lastRouteMatch = routesArrayContent.trim().match(/.*\}(?!.*\})/s);

    let updatedContent: string;

    if (lastRouteMatch) {
      // Add comma after the last route and insert new route
      const insertPosition = routesContent.lastIndexOf('}', routesContent.lastIndexOf('];'));
      updatedContent =
        routesContent.slice(0, insertPosition + 1) + ',\n' + newRoute + routesContent.slice(insertPosition + 1);
    } else {
      // Empty routes array, just add the route
      const insertPosition = routesContent.indexOf('[') + 1;
      updatedContent =
        routesContent.slice(0, insertPosition) + '\n' + newRoute + '\n' + routesContent.slice(insertPosition);
    }

    tree.overwrite(routesPath, updatedContent);
    context.logger.info(`Route added to ${routesPath}: ${routePath} -> ${className}`);

    return tree;
  };
}

function assertIonic(host: Tree): void {
  const manifest: IPackageManifest = JSON.parse(host.read('package.json')?.toString() ?? '{}');
  if (!DEPENDENCY_SECTIONS.some((section) => manifest[section]?.[IONIC_PACKAGE])) {
    throw new SchematicsException(`page requires an Ionic project: ${IONIC_PACKAGE} is not listed in package.json.`);
  }
}

/**
 * @description Schematic factory of `page`: generates an Ionic page folder and adds its route.
 * @param {IPageSchema} options - Options given to `ng generate`.
 * @returns {Rule} The rule the Devkit runs.
 */
export function page(options: IPageSchema): Rule {
  return async (host: Tree) => {
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(options.name)) {
      throw new SchematicsException('Invalid page name: use letters, digits, hyphens and underscores.');
    }
    assertIonic(host);
    const target = await resolveTarget(host, {
      type: 'page',
      name: options.name,
      path: options.path,
      project: options.project,
    });
    options = { ...options, name: target.name };

    const folder = normalize(`${target.dir}/${target.name}`);
    if (host.getDir(folder).subfiles.length > 0 || host.getDir(folder).subdirs.length > 0) {
      throw new SchematicsException(`resource exists, ${folder}`);
    }

    const templateSource = apply(url('./files'), [
      applyTemplates({
        ...strings,
        ...options,
        type: 'Page',
        name: target.name,
      }),
      move(folder),
    ]);

    return chain([mergeWith(templateSource), addRouteToAppRoutes(options, target.dir, target.sourceRoot)]);
  };
}
