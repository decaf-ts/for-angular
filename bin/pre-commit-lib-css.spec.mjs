import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { isRelevant } from './pre-commit-lib-css.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HOOK = path.join(__dirname, 'pre-commit-lib-css.mjs');
const GENERATED = [
  'src/assets/core.css',
  'src/assets/tailwind.consumer.css',
  'src/assets/tailwind.theme.css',
];
const tempDirs = [];

afterEach(() => {
  while (tempDirs.length) {
    const dir = tempDirs.pop();
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {
      // best-effort cleanup of a temp fixture
    }
  }
});

function writeFile(root, relative, content) {
  const file = path.join(root, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
}

function git(root, args) {
  const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(`git ${args.join(' ')} failed: ${result.stderr}`);
  }
}

/** Temp git repo with a stub build script that records it ran and rewrites the generated assets. */
function makeRepo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'precommit-lib-css-'));
  tempDirs.push(root);
  git(root, ['init', '-q']);
  git(root, ['config', 'user.email', 'test@example.com']);
  git(root, ['config', 'user.name', 'Test']);
  writeFile(
    root,
    'bin/build-lib-css.mjs',
    `import fs from 'node:fs';\nfs.writeFileSync('build-ran', '1');\nfor (const file of ${JSON.stringify(GENERATED)}) {\n  fs.mkdirSync('src/assets', { recursive: true });\n  fs.writeFileSync(file, '/* built */');\n}\n`
  );
  for (const file of GENERATED) {
    writeFile(root, file, '/* initial */');
  }
  writeFile(root, 'src/lib/components/foo/theme.ts', 'export const classes = "p-2";\n');
  writeFile(root, 'workdocs/note.md', '# note\n');
  git(root, ['add', '-A']);
  git(root, ['commit', '-q', '-m', 'init']);
  return root;
}

function runHook(root) {
  const result = spawnSync(process.execPath, [HOOK], { cwd: root, encoding: 'utf8' });
  return { ...result, built: fs.existsSync(path.join(root, 'build-ran')) };
}

describe('pre-commit-lib-css relevance filter', () => {
  it('keeps scanned sources, themes and build scripts', () => {
    expect(isRelevant('src/lib/components/foo/foo.component.ts')).toBe(true);
    expect(isRelevant('src/lib/components/foo/theme.ts')).toBe(true);
    expect(isRelevant('bin/build-lib-css.mjs')).toBe(true);
  });

  it('excludes stories under src, tests, documents and tooling paths', () => {
    expect(isRelevant('src/lib/components/foo/foo.stories.ts')).toBe(false);
    expect(isRelevant('tests/playwright/graph/canvas-run.spec.ts')).toBe(false);
    expect(isRelevant('tests/foo.stories.ts')).toBe(false);
    expect(isRelevant('workdocs/note.md')).toBe(false);
  });

  it('the script skips a tests/ story because Tailwind does not scan tests/', () => {
    const root = makeRepo();
    writeFile(root, 'tests/foo.stories.ts', 'export const t = "bg-[#123123]";\n');
    git(root, ['add', 'tests/foo.stories.ts']);
    const result = runHook(root);
    expect(result.status).toBe(0);
    expect(result.built).toBe(false);
    expect(result.stdout).toContain('skip: no staged file can change the library CSS');
  });

  it('the script skips a src/ story and a workdocs document', () => {
    const srcStory = makeRepo();
    writeFile(
      srcStory,
      'src/lib/components/foo/foo.stories.ts',
      'export const t = "bg-[#123123]";\n'
    );
    git(srcStory, ['add', 'src/lib/components/foo/foo.stories.ts']);
    expect(runHook(srcStory)).toMatchObject({ status: 0, built: false });

    const doc = makeRepo();
    writeFile(doc, 'workdocs/note.md', '# changed\n');
    git(doc, ['add', 'workdocs/note.md']);
    const result = runHook(doc);
    expect(result.status).toBe(0);
    expect(result.built).toBe(false);
    expect(result.stdout).toContain('skip: no staged file can change the library CSS');
  });

  it('the script runs the build when a scanned source is deleted', () => {
    const root = makeRepo();
    git(root, ['rm', '-q', 'src/lib/components/foo/theme.ts']);
    const result = runHook(root);
    expect(result.status).toBe(0);
    expect(result.built).toBe(true);
  });
});
