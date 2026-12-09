import { strings } from '@angular-devkit/core';
import type { Tree } from '@angular-devkit/schematics';
import { SchematicsException } from '@angular-devkit/schematics';
import { getWorkspace } from '@schematics/angular/utility/workspace';
import * as posix from 'path/posix';
import { select } from '@inquirer/prompts';

import type { IResolvedTarget, ITargetRequest } from './interfaces';
import { packageName } from './package-name';

const segmentsOf = (value: string): string[] =>
  value.split(/[\\/]+/).filter((segment) => segment !== '' && segment !== '.');

function clean(value: string): string {
  const normalized = posix.normalize(segmentsOf(value).join('/'));
  if (normalized === '..' || normalized.startsWith('../') || posix.isAbsolute(normalized)) {
    throw new SchematicsException(`Path "${value}" escapes the workspace.`);
  }
  return normalized === '.' ? '' : normalized;
}

const isInside = (base: string, candidate: string): boolean =>
  base === '' || candidate === base || candidate.startsWith(`${base}/`);

/** Largest `k` such that the last `k` segments of `defaults` equal the first `k` of `given`. */
function repeatedLeading(defaults: string[], given: string[]): number {
  for (let k = Math.min(defaults.length, given.length); k > 0; k--) {
    if (defaults.slice(-k).join('/') === given.slice(0, k).join('/')) {
      return k;
    }
  }
  return 0;
}

export async function resolveTarget(host: Tree, request: ITargetRequest): Promise<IResolvedTarget> {
  const workspace = await getWorkspace(host);
  const projects = [...workspace.projects.entries()].map(([name, def]) => ({
    name,
    def,
    sourceRoot: clean(def.sourceRoot ?? def.root ?? ''),
  }));

  const nameSegments = segmentsOf(request.name);
  const name = strings.dasherize(nameSegments.pop() ?? '');
  const argumentDirs = clean(nameSegments.join('/'));
  const explicitPath = request.path ? clean(request.path) : '';

  // A path is complete when it was typed as --path or when the argument starts inside a project's sourceRoot.
  const nonEmptyRoots = projects.filter((p) => p.sourceRoot !== '');
  const argumentIsComplete = argumentDirs !== '' && nonEmptyRoots.some((p) => isInside(p.sourceRoot, argumentDirs));
  const completePath =
    explicitPath !== '' ? posix.join(explicitPath, argumentDirs) : argumentIsComplete ? argumentDirs : '';

  const chosen = request.project
    ? projects.find((p) => p.name === request.project)
    : await selectByPath(projects, completePath, request.ask ?? askInTerminal);
  if (!chosen) {
    throw new SchematicsException(`Project "${request.project}" does not exist.`);
  }

  const configured = (chosen.def.extensions?.['schematics'] ?? {}) as Record<string, { path?: string }>;
  // ponytail: reads only the project block, add the workspace-level `schematics` block when needed
  const defaultDir = clean(configured[`${packageName()}:${request.type}`]?.path ?? chosen.sourceRoot);

  const dir =
    completePath !== ''
      ? completePath
      : posix.join(
          defaultDir,
          ...segmentsOf(argumentDirs).slice(repeatedLeading(segmentsOf(defaultDir), segmentsOf(argumentDirs)))
        );

  return {
    project: chosen.name,
    prefix: (chosen.def.prefix as string | undefined) ?? 'app',
    sourceRoot: chosen.sourceRoot,
    dir: clean(dir),
    name,
  };
}

async function selectByPath<T extends { name: string; sourceRoot: string }>(
  projects: T[],
  completePath: string,
  ask: (names: string[]) => Promise<string>
): Promise<T> {
  const containing = projects
    .filter((p) => p.sourceRoot !== '' && completePath !== '' && isInside(p.sourceRoot, completePath))
    .sort((a, b) => b.sourceRoot.length - a.sourceRoot.length);
  const [longest] = containing;
  if (longest) {
    return longest;
  }
  const [only] = projects;
  if (only && projects.length === 1) {
    return only;
  }
  const names = projects.map((p) => p.name);
  const answer = await ask(names);
  const picked = projects.find((p) => p.name === answer);
  if (!picked) {
    throw new SchematicsException(
      `Could not tell which project to use. Pass --project with one of: ${names.join(', ')}.`
    );
  }
  return picked;
}

/** Selectable list on the terminal. Outside a TTY it answers nothing, so the caller fails with the project list. */
async function askInTerminal(names: string[]): Promise<string> {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    return '';
  }
  return select({ message: 'Which project?', choices: names.map((name) => ({ name, value: name })) });
}
