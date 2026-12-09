import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner, UnitTestTree } from '@angular-devkit/schematics/testing';
import * as fs from 'fs';
import * as path from 'path';

/** Name of the published package: the key prefix of the project `schematics` block. */
export const PACKAGE_NAME: string = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../../dist/lib/package.json'), 'utf-8')
).name;

export const collectionPath = path.join(__dirname, '../../dist/lib/tools/collection.json');

export const runner = new SchematicTestRunner('schematics', collectionPath);

export const LIB = {
  root: '.',
  sourceRoot: 'src/lib',
  projectType: 'library',
  prefix: 'ngx-decaf',
  schematics: { [`${PACKAGE_NAME}:component`]: { path: 'src/lib/components' } },
};

export const APP = {
  root: '',
  sourceRoot: 'src',
  projectType: 'application',
  prefix: 'app',
  schematics: { [`${PACKAGE_NAME}:page`]: { path: 'src/app' } },
};

export type Files = Record<string, string>;

export function createWorkspace(projects: Record<string, unknown>, files: Files = {}): UnitTestTree {
  const tree = new UnitTestTree(new HostTree());
  tree.create('/angular.json', JSON.stringify({ version: 1, projects }));
  for (const [file, content] of Object.entries(files)) {
    tree.create(file, content);
  }
  return tree;
}

/** Snapshot of every file path and its bytes, to prove a run changed nothing. */
export function snapshot(tree: UnitTestTree): Record<string, string> {
  const out: Record<string, string> = {};
  for (const file of tree.files) {
    out[file] = tree.readContent(file);
  }
  return out;
}

export const IONIC_PACKAGE = JSON.stringify({ dependencies: { '@ionic/angular': '^9.0.0' } });
export const ROUTES = `import { Routes } from '@angular/router';\n\nexport const routes: Routes = [\n  {\n    path: 'home',\n    loadComponent: () => import('./home/home.page').then( m => m.HomePage)\n  }\n];\n`;
