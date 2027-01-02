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
    expect(JSON.parse(printed.trim())).toEqual(['angular', 'angular', ['generate', 'icons']]);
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

    // the discovered module runs from the consumer install
    const app = path.join(root, 'src/app');
    fs.mkdirSync(app, { recursive: true });
    fs.writeFileSync(path.join(app, 'home.component.html'), '<ngx-decaf-icon name="home" />');
    fs.writeFileSync(path.join(root, 'keep.txt'), 'ti-calendar\n');
    const out = path.join(root, 'public/assets/icons-sprites.svg');
    const icons = spawnSync(
      process.execPath,
      [
        path.join(modules, '@decaf-ts/cli/lib/cjs/bin/cli.cjs'),
        'angular',
        'icons',
        '--scan',
        'src',
        '--out',
        out,
        '--keep',
        'keep.txt',
      ],
      { cwd: root, encoding: 'utf-8' }
    );
    expect(icons.status, icons.stderr).toBe(0);
    const sprite = fs.readFileSync(out, 'utf-8');
    expect(sprite).toContain('id="tabler-home"');
    expect(sprite).toContain('id="tabler-calendar"');
    expect(sprite).toContain('id="tabler-resize"');
    expect(sprite).not.toContain('id="tabler-zzz"');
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
    const root = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf-8'));
    const pkg = JSON.parse(fs.readFileSync(path.join(distLib, 'package.json'), 'utf-8'));
    for (const peer of ['@decaf-ts/cli', '@inquirer/prompts']) {
      expect(root.peerDependencies[peer], `${peer} range in root package.json`).toEqual(expect.any(String));
      expect(pkg.peerDependencies[peer], peer).toBe(root.peerDependencies[peer]);
      expect(pkg.peerDependenciesMeta[peer], peer).toEqual({ optional: true });
    }
  });
});

describe('decaf angular icons', () => {
  function fixture(files: Record<string, string>, keep?: string): { cwd: string; out: string; keep?: string } {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'decaf-icons-'));
    scratch.push(cwd);
    for (const [file, content] of Object.entries(files)) {
      const full = path.join(cwd, file);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, content);
    }
    const result: { cwd: string; out: string; keep?: string } = {
      cwd,
      out: path.join(cwd, 'public/assets/icons-sprites.svg'),
    };
    if (keep !== undefined) {
      result.keep = path.join(cwd, 'keep.txt');
      fs.writeFileSync(result.keep, keep);
    }
    return result;
  }

  const iconArgs = (f: { cwd: string; out: string; keep?: string }, ...extra: string[]): string[] => [
    'icons',
    '--scan',
    'src',
    '--out',
    f.out,
    ...(f.keep ? ['--keep', f.keep] : []),
    ...extra,
  ];

  const symbolIds = (file: string): string[] =>
    [...fs.readFileSync(file, 'utf-8').matchAll(/<symbol\b[^>]*\bid="([^"]+)"/g)].map((m) => m[1]!);

  it('keeps the scanned, library and keep names and drops the rest', () => {
    const f = fixture(
      {
        'src/app/home.component.html': '<ngx-decaf-icon name="home" />\n<ngx-decaf-icon name="ti-bell" />',
        'src/app/home.component.ts': "const link = 'assets/icons-sprites.svg#tabler-arrow-left';\nconst icon = { icon: 'edit' };",
        'src/app/home.component.scss': '.tabler-icon { color: red; }',
      },
      'calendar\ntabler-circle-check\n'
    );
    const result = run(iconArgs(f), f);
    expect(result.status, result.stderr).toBe(0);
    const ids = symbolIds(f.out);
    for (const expected of [
      'tabler-home',
      'tabler-bell',
      'tabler-arrow-left',
      'tabler-edit',
      'tabler-calendar',
      'tabler-circle-check',
    ]) {
      expect(ids, expected).toContain(expected);
    }
    // used by the library itself (builder-dashboard references tabler-resize)
    expect(ids).toContain('tabler-resize');
    // unused icons from the full sprite are dropped
    expect(ids.length).toBeLessThan(1000);
    expect(ids).not.toContain('tabler-zzz');
    const sprite = fs.readFileSync(f.out, 'utf-8');
    expect(sprite.startsWith('<svg xmlns="http://www.w3.org/2000/svg"><defs><symbol')).toBe(true);
    expect(sprite.endsWith('</symbol></defs></svg>')).toBe(true);
  });

  it('keeps icon names the compiled library writes with escaped quotes', () => {
    const f = fixture({
      'src/app/lib.mjs': 'const t = `<ngx-decaf-icon name=\\"menu-deep\\" />`;\n',
      'src/app/a.component.html': '<ngx-decaf-icon name="home" />',
    });
    const result = run(iconArgs(f), f);
    expect(result.status, result.stderr).toBe(0);
    expect(symbolIds(f.out)).toContain('tabler-menu-deep');
  });

  it('reports a missing icon name written with escaped quotes', () => {
    const f = fixture({ 'src/app/lib.mjs': 'const t = `<ngx-decaf-icon name=\\"does-not-exist\\" />`;\n' });
    const result = run(iconArgs(f), f);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('tabler-does-not-exist');
    expect(fs.existsSync(f.out)).toBe(false);
  });

  it('keeps both literal names of a ternary in [name]', () => {
    const f = fixture({
      'src/app/a.component.html':
        '<ngx-decaf-icon [name]="open ? \'chevron-up\' : \'chevron-down\'" />\n<ngx-decaf-icon [name]="\'ti-\' + (items.length ? \'trash\' : \'eye-off\')" />',
    });
    const result = run(iconArgs(f), f);
    expect(result.status, result.stderr).toBe(0);
    const ids = symbolIds(f.out);
    for (const expected of ['tabler-chevron-up', 'tabler-chevron-down', 'tabler-trash', 'tabler-eye-off']) {
      expect(ids, expected).toContain(expected);
    }
  });

  it('reports a missing single literal name in a [name] binding', () => {
    const f = fixture({ 'src/app/a.component.html': '<ngx-decaf-icon [name]="\'nope-nope\'" />' });
    const result = run(iconArgs(f), f);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('tabler-nope-nope');
  });

  it('reports a missing literal name inside a ternary [name] binding', () => {
    const f = fixture({ 'src/app/a.component.html': '<ngx-decaf-icon [name]="open ? \'chevron-up\' : \'nope-nope\'" />' });
    const result = run(iconArgs(f), f);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('tabler-nope-nope');
    expect(fs.existsSync(f.out)).toBe(false);
  });

  it('treats call arguments and index keys as opaque, not as fixed parts or literals', () => {
    const missingLiteral = fixture({
      'src/app/a.component.html': `<ngx-decaf-icon [name]="resolveIcon('nope')" />`,
    });
    const missingResult = run(iconArgs(missingLiteral), missingLiteral);
    expect(missingResult.status, missingResult.stderr).toBe(0);
    expect(symbolIds(missingLiteral.out)).not.toContain('tabler-nope');

    const index = fixture({ 'src/app/a.component.html': `<ngx-decaf-icon [name]="icons[row['type']]" />` });
    const indexResult = run(iconArgs(index), index);
    expect(indexResult.status, indexResult.stderr).toBe(0);

    const home = fixture({
      'src/app/a.component.html': [
        `<ngx-decaf-icon [name]="resolveIcon('home')" />`,
        `<ngx-decaf-icon [name]="iconFor(open ? 'folder' : 'closed')" />`,
        `<ngx-decaf-icon [name]="iconFor('home' + suffix)" />`,
      ].join('\n'),
    });
    const homeResult = run(iconArgs(home), home);
    expect(homeResult.status, homeResult.stderr).toBe(0);
    const ids = symbolIds(home.out);
    expect(ids).toContain('tabler-home');
    expect(ids).toContain('tabler-folder');
    // `home` inside a call argument must not bring every *-home icon, nor `closed` every *-closed
    expect(ids).not.toContain('tabler-smart-home');
    expect(ids).not.toContain('tabler-brand-google-home');
    expect(ids).not.toContain('tabler-umbrella-closed');
    expect(ids).not.toContain('tabler-circuit-switch-closed');
  });

  it('does not take a comparison operand inside [name] for an icon name', () => {
    const f = fixture({
      'src/app/a.component.html': [
        `<ngx-decaf-icon [name]="mode === 'dark' ? 'moon' : 'sun'" />`,
        `<ngx-decaf-icon [name]="'alarm-' + (kind === 'solid' ? 'fill' : 'off')" />`,
      ].join('\n'),
    });
    const result = run(iconArgs(f), f);
    expect(result.status, result.stderr).toBe(0);
    const ids = symbolIds(f.out);
    expect(ids).toContain('tabler-moon');
    expect(ids).toContain('tabler-sun');
    expect(ids).toContain('tabler-alarm-off');
    for (const wrong of ['tabler-dark', 'tabler-solid', 'tabler-fill', 'tabler-off']) {
      expect(ids, wrong).not.toContain(wrong);
    }
  });

  it('keeps an escaped apostrophe inside a [name] binding from splitting the literal', () => {
    const f = fixture({
      'src/app/a.component.html': `<ngx-decaf-icon [name]="label === 'don\\'t' ? 'home' : 'x'" />`,
    });
    const result = run(iconArgs(f), f);
    expect(result.status, result.stderr).toBe(0);
    const ids = symbolIds(f.out);
    expect(ids).toContain('tabler-home');
    expect(ids).not.toContain('tabler-don');
  });

  it('reads a [name] binding that contains a > comparison', () => {
    const f = fixture({
      'src/app/a.component.html': [
        `<ngx-decaf-icon [name]="'alarm-' + (items.length > 0 ? 'plus' : 'minus')" />`,
        `<ngx-decaf-icon [name]="items.length >= 1 ? 'home' : 'x'" />`,
      ].join('\n'),
    });
    const result = run(iconArgs(f), f);
    expect(result.status, result.stderr).toBe(0);
    const ids = symbolIds(f.out);
    expect(ids).toContain('tabler-alarm-plus');
    expect(ids).toContain('tabler-alarm-minus');
  });

  it('keeps variants of a fixed part inside a ternary and inside parentheses', () => {
    const ternary = fixture({
      'src/app/a.component.html': `<ngx-decaf-icon [name]="open ? 'alarm-' + side : 'home'" />`,
    });
    const ternaryResult = run(iconArgs(ternary), ternary);
    expect(ternaryResult.status, ternaryResult.stderr).toBe(0);
    const ternaryIds = symbolIds(ternary.out);
    expect(ternaryIds).toContain('tabler-alarm-plus');
    expect(ternaryIds).toContain('tabler-alarm-minus');
    expect(ternaryIds).toContain('tabler-home');

    const parenthesized = fixture({
      'src/app/a.component.html': `<ngx-decaf-icon [name]="('alarm-' + side)" />`,
    });
    const parenResult = run(iconArgs(parenthesized), parenthesized);
    expect(parenResult.status, parenResult.stderr).toBe(0);
    expect(symbolIds(parenthesized.out)).toContain('tabler-alarm-plus');
  });

  it('reports a fixed part that matches no sprite icon', () => {
    const f = fixture({ 'src/app/a.component.html': `<ngx-decaf-icon [name]="'chevorn-' + side" />` });
    const result = run(iconArgs(f), f);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('prefix pattern');
    expect(result.stderr).toContain('tabler-chevorn-*');
    expect(result.stderr).toContain('from a [name] binding');
    expect(fs.existsSync(f.out)).toBe(false);
  });

  it('reports a plain name with a trailing hyphen as missing', () => {
    const f = fixture({ 'src/app/a.component.html': '<ngx-decaf-icon name="home-" />' });
    const result = run(iconArgs(f), f);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('tabler-home-');
  });

  it('keeps every variant of a fixed part plus a variable, in both forms', () => {
    const concat = fixture({ 'src/app/a.component.html': '<ngx-decaf-icon [name]="\'chevron-\' + side" />' });
    const concatResult = run(iconArgs(concat), concat);
    expect(concatResult.status, concatResult.stderr).toBe(0);
    const concatIds = symbolIds(concat.out);
    expect(concatIds).toContain('tabler-chevron-up');
    expect(concatIds).toContain('tabler-chevron-down');
    expect(concatIds.length).toBeLessThan(1000);

    const template = fixture({ 'src/app/a.component.html': '<ngx-decaf-icon [name]="`chevron-${side}`" />' });
    const templateResult = run(iconArgs(template), template);
    expect(templateResult.status, templateResult.stderr).toBe(0);
    const templateIds = symbolIds(template.out);
    expect(templateIds).toContain('tabler-chevron-up');
    expect(templateIds).toContain('tabler-chevron-down');

    const suffix = fixture({ 'src/app/a.component.html': '<ngx-decaf-icon [name]="side + \'-off\'" />' });
    const suffixResult = run(iconArgs(suffix), suffix);
    expect(suffixResult.status, suffixResult.stderr).toBe(0);
    const suffixIds = symbolIds(suffix.out);
    expect(suffixIds).toContain('tabler-eye-off');
    expect(suffixIds).toContain('tabler-bell-off');
    expect(suffixIds.length).toBeLessThan(1000);
  });

  it('does not take a bare ti- prefix as a fixed part, and only icon names bring variants', () => {
    const bare = fixture({ 'src/app/a.component.html': '<ngx-decaf-icon [name]="\'ti-\' + side" />' });
    const bareResult = run(iconArgs(bare), bare);
    expect(bareResult.status, bareResult.stderr).toBe(0);
    const bareIds = symbolIds(bare.out);
    // the whole sprite (~5500 symbols) would come in if `ti-` counted as a fixed part
    expect(bareIds.length).toBeLessThan(1000);
    expect(bareIds).not.toContain('tabler-access-point');

    const field = fixture({
      'src/app/a.component.html': '<input [name]="\'device-\' + row.field" />\n<ngx-decaf-icon name="home" />',
    });
    const fieldResult = run(iconArgs(field), field);
    expect(fieldResult.status, fieldResult.stderr).toBe(0);
    const fieldIds = symbolIds(field.out);
    expect(fieldIds).toContain('tabler-home');
    expect(fieldIds).not.toContain('tabler-device-analytics');
  });

  it('fails on a scanned icon name missing from the sprite and writes nothing', () => {
    const f = fixture({ 'src/app/home.component.html': '<ngx-decaf-icon name="does-not-exist" />' });
    const result = run(iconArgs(f), f);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('tabler-does-not-exist');
    expect(fs.existsSync(f.out)).toBe(false);
  });

  it('fails on a prefixed missing icon name and on a missing keep name', () => {
    const prefixed = fixture({ 'src/app/home.component.ts': "const icon = 'ti-nope';" });
    const prefixResult = run(iconArgs(prefixed), prefixed);
    expect(prefixResult.status).toBe(1);
    expect(prefixResult.stderr).toContain('tabler-nope');

    const keep = fixture({ 'src/app/a.html': '<ngx-decaf-icon name="home" />' }, 'also-nope\n');
    const keepResult = run(iconArgs(keep), keep);
    expect(keepResult.status).toBe(1);
    expect(keepResult.stderr).toContain('tabler-also-nope');
    expect(fs.existsSync(keep.out)).toBe(false);
  });

  it('fails when the output file is not named icons-sprites.svg', () => {
    const f = fixture({ 'src/app/a.html': '<ngx-decaf-icon name="home" />' });
    const result = run(['icons', '--scan', 'src', '--out', path.join(f.cwd, 'public/sprite.svg')], f);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('icons-sprites.svg');
  });

  it('fails on a missing scan folder or keep file', () => {
    const f = fixture({});
    const noDir = run(iconArgs(f), f);
    expect(noDir.status).toBe(1);
    expect(noDir.stderr).toContain('scan folder not found');

    const missingKeep = run(['icons', '--scan', '.', '--out', f.out, '--keep', 'nope.txt'], f);
    expect(missingKeep.status).toBe(1);
    expect(missingKeep.stderr).toContain('keep file not found');
  });

  it('skips an interpolated ngx-decaf-icon name and still writes the sprite', () => {
    const f = fixture({
      'src/app/a.component.html': '<ngx-decaf-icon name="{{ icon }}" />\n<ngx-decaf-icon name="home" />',
    });
    const result = run(iconArgs(f), f);
    expect(result.status, result.stderr).toBe(0);
    const ids = symbolIds(f.out);
    expect(ids).toContain('tabler-home');
    expect(ids).not.toContain('tabler-{{ icon }}');
  });

  it('ignores ti- inside a hyphenated identifier while keeping a real ti- class', () => {
    const f = fixture({
      'src/app/a.component.html': '<div class="ui-ti-panel"></div>\n<div class="ti-home"></div>',
    });
    const result = run(iconArgs(f), f);
    expect(result.status, result.stderr).toBe(0);
    const ids = symbolIds(f.out);
    expect(ids).toContain('tabler-home');
    expect(ids).not.toContain('tabler-panel');
  });

  it('strips line and inline comments in the keep file', () => {
    const f = fixture(
      { 'src/app/a.component.html': '<ngx-decaf-icon name="home" />' },
      '# zz-unknown-comment-token\ncalendar # zz-inline-comment-token\n'
    );
    const result = run(iconArgs(f), f);
    expect(result.status, result.stderr).toBe(0);
    const ids = symbolIds(f.out);
    expect(ids).toContain('tabler-calendar');
    expect(ids).toContain('tabler-home');
  });

  it('requires --scan', () => {
    const f = fixture({});
    const result = run(['icons', '--out', f.out], f);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('--scan');
  });
});
