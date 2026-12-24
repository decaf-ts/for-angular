import { execFileSync, spawnSync } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { afterAll, describe, expect, it } from 'vitest';

const distLib = path.resolve('dist/lib');
const cliModule = path.join(distLib, 'tools/src/cli/cli-module.cjs');
const packageName: string = JSON.parse(fs.readFileSync(path.join(distLib, 'package.json'), 'utf-8')).name;

const scratch: string[] = [];
afterAll(() => scratch.forEach((dir) => fs.rmSync(dir, { recursive: true, force: true })));

/** Temp workspace whose `@angular/cli` is a fake `ng.js` that echoes its argv and exits with FAKE_NG_EXIT. */
function workspace(withNg = true): { cwd: string; marker: string } {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'decaf-cli-mod-'));
  scratch.push(cwd);
  if (withNg) {
    const bin = path.join(cwd, 'node_modules/@angular/cli/bin');
    fs.mkdirSync(bin, { recursive: true });
    fs.writeFileSync(path.join(cwd, 'node_modules/@angular/cli/package.json'), '{"name":"@angular/cli"}');
    fs.writeFileSync(
      path.join(bin, 'ng.js'),
      `require('fs').writeFileSync(process.env.NG_MARKER, '1');
console.log(JSON.stringify(process.argv.slice(2)));
process.exit(Number(process.env.FAKE_NG_EXIT || 0));`
    );
  }
  return { cwd, marker: path.join(cwd, 'ng-ran') };
}

function run(args: string[], ws: { cwd: string; marker: string }, exit = 0) {
  const script = `require(${JSON.stringify(cliModule)}).default().parseAsync(['node','decaf',...${JSON.stringify(args)}]);`;
  return spawnSync(process.execPath, ['-e', script], {
    cwd: ws.cwd,
    encoding: 'utf-8',
    env: { ...process.env, NG_MARKER: ws.marker, FAKE_NG_EXIT: String(exit) },
  });
}

const ngArgs = (stdout: string): string[] => JSON.parse(stdout.trim().split('\n').pop()!);

describe('decaf angular generate', () => {
  it('generate forwards type, name, project and path to ng generate', () => {
    const ws = workspace();
    const result = run(
      ['generate', 'component', 'some/feature', '--project', 'lib', '--path', 'src/lib/components'],
      ws
    );
    expect(result.status).toBe(0);
    expect(ngArgs(result.stdout)).toEqual([
      'generate',
      `${packageName}:component`,
      'some/feature',
      '--project',
      'lib',
      '--path',
      'src/lib/components',
    ]);
  });

  it('generate omits the options that were not given', () => {
    const result = run(['generate', 'component', 'x'], workspace());
    expect(ngArgs(result.stdout)).toEqual(['generate', `${packageName}:component`, 'x']);
  });

  it('generate forwards dry-run to ng generate', () => {
    const withDryRun = run(
      ['generate', 'component', 'x', '--project', 'lib', '--path', 'src/lib', '--dry-run'],
      workspace()
    );
    expect(ngArgs(withDryRun.stdout)).toEqual([
      'generate',
      `${packageName}:component`,
      'x',
      '--project',
      'lib',
      '--path',
      'src/lib',
      '--dry-run',
    ]);

    const withoutDryRun = run(['generate', 'component', 'x'], workspace());
    expect(ngArgs(withoutDryRun.stdout)).toEqual(['generate', `${packageName}:component`, 'x']);
  });

  it('generate exits with the exit code of ng', () => {
    expect(run(['generate', 'component', 'x'], workspace(), 0).status).toBe(0);
    expect(run(['generate', 'component', 'x'], workspace(), 7).status).toBe(7);
  });

  it('generate exits with 1 when ng is killed by a signal', () => {
    const ws = workspace();
    fs.writeFileSync(path.join(ws.cwd, 'node_modules/@angular/cli/bin/ng.js'), "process.kill(process.pid, 'SIGTERM');");
    expect(run(['generate', 'component', 'x'], ws).status).toBe(1);
  });

  it('generate builds the collection name from the package name for every type', () => {
    expect(packageName).not.toBe('tools');
    for (const type of ['component', 'page', 'storybook']) {
      const result = run(['generate', type, 'x'], workspace());
      expect(ngArgs(result.stdout)[1], type).toBe(`${packageName}:${type}`);
    }
  });

  it('generate rejects an unknown type without running ng', () => {
    const ws = workspace();
    const result = run(['generate', 'directive', 'x'], ws);
    expect(result.status).toBe(1);
    for (const type of ['component', 'page', 'storybook']) {
      expect(result.stderr, type).toContain(type);
    }
    expect(fs.existsSync(ws.marker)).toBe(false);
  });

  it('generate fails naming @angular/cli when it cannot be resolved', () => {
    const ws = workspace(false);
    const result = run(['generate', 'component', 'x'], ws);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('@angular/cli');
    expect(fs.existsSync(ws.marker)).toBe(false);
  });

  it('the wrapper does not reimplement path, project or overwrite rules', () => {
    const source = fs.readFileSync(path.resolve('tools/src/cli/cli-module.ts'), 'utf-8');
    for (const forbidden of ['resolveTarget', 'parseName', 'buildDefaultPath', '@inquirer/prompts', 'already exists']) {
      expect(source, forbidden).not.toContain(forbidden);
    }
    expect(source).not.toMatch(/from ['"]\.\.\/util/);
  });
});

describe('built cli module', () => {
  it('built cli-module exports a function named angular with a generate subcommand', () => {
    expect(fs.existsSync(cliModule)).toBe(true);
    const script = `const m=require(${JSON.stringify(cliModule)}).default;const c=m();console.log(JSON.stringify([m.name,c.name(),c.commands.map(x=>x.name())]))`;
    const printed = execFileSync(process.execPath, ['-e', script], { encoding: 'utf-8' });
    expect(JSON.parse(printed.trim())).toEqual(['angular', 'angular', ['generate']]);
  });

  it('decaf discovers the angular module in a consumer install', () => {
    // Consumer layout: node_modules holds a real copy of @decaf-ts/cli next to a real copy of the published package;
    // everything else is linked to this repo's node_modules so the copied cli can resolve its own requires.
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'decaf-discovery-'));
    scratch.push(root);
    const repoModules = path.resolve('node_modules');
    const modules = path.join(root, 'node_modules');
    fs.mkdirSync(path.join(modules, '@decaf-ts'), { recursive: true });
    fs.mkdirSync(path.dirname(path.join(modules, packageName)), { recursive: true });
    for (const entry of fs.readdirSync(repoModules).filter((e) => e !== '@decaf-ts' && !e.startsWith('.'))) {
      fs.symlinkSync(path.join(repoModules, entry), path.join(modules, entry));
    }
    for (const entry of fs.readdirSync(path.join(repoModules, '@decaf-ts')).filter((e) => e !== 'cli')) {
      fs.symlinkSync(path.join(repoModules, '@decaf-ts', entry), path.join(modules, '@decaf-ts', entry));
    }
    fs.cpSync(path.join(repoModules, '@decaf-ts/cli'), path.join(modules, '@decaf-ts/cli'), { recursive: true });
    fs.cpSync(distLib, path.join(modules, packageName), { recursive: true });
    fs.writeFileSync(path.join(root, 'package.json'), '{}');

    const help = spawnSync(process.execPath, [path.join(modules, '@decaf-ts/cli/lib/cjs/bin/cli.cjs'), '--help'], {
      cwd: root,
      encoding: 'utf-8',
    });
    // eslint-disable-next-line no-control-regex
    const plain = help.stdout.replace(/\x1b\[[0-9;]*m/g, '');
    expect(plain).toMatch(/^\s+angular \[options\]/m);
  }, 120_000);

  it('cli-module takes Command from @decaf-ts/cli and not from commander', () => {
    const built = fs.readFileSync(cliModule, 'utf-8');
    expect(built).toContain('require("@decaf-ts/cli")');
    expect(built).not.toContain('require("commander")');
  });

  it('published package exports the cli entry', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(distLib, 'package.json'), 'utf-8'));
    expect(pkg.exports['./cli'].default).toBe('./tools/src/cli/cli-module.cjs');
    expect(fs.existsSync(path.join(distLib, pkg.exports['./cli'].default))).toBe(true);
  });

  it('published package declares the optional peers', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(distLib, 'package.json'), 'utf-8'));
    expect(pkg.peerDependencies['@decaf-ts/cli']).toBe('^0.14.1');
    expect(pkg.peerDependencies['@inquirer/prompts']).toBe('^7.10.1');
    expect(pkg.peerDependenciesMeta['@decaf-ts/cli']).toEqual({ optional: true });
    expect(pkg.peerDependenciesMeta['@inquirer/prompts']).toEqual({ optional: true });
  });
});
