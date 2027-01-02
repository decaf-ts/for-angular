#!/usr/bin/env node

/**
 * Git hook script for the shipped library CSS assets (`src/assets/core.css`,
 * `src/assets/tailwind.consumer.css`, `src/assets/tailwind.theme.css`).
 *
 * Pre-commit (default): regenerates the assets with `bin/build-lib-css.mjs` and
 * stages them, only when the commit has staged files that can change the
 * output: any Tailwind-scanned source (everything outside the `@source not`
 * paths and the git-ignored trees of `src/lib/tailwind.lib.css`), the Tailwind
 * entries and theme (`src/lib/tailwind.lib.css`, `src/tailwind*.css`), or the
 * scripts that produce the assets. A documents-only commit skips the job.
 * Deletions and renames count: the staged diff is read with `--no-renames`, so
 * a rename lists both its old and its new path.
 *
 * `SKIP_LIB_CSS=1` generates nothing and stages nothing. A generation failure
 * aborts the commit with the build script's own message.
 *
 * Post-commit (`--post-commit`): `git commit --only -- <paths>` runs hooks
 * against a temporary index and never copies paths the hook added back into the
 * real index, so the generated files would look modified afterwards. This mode
 * stages a generated file into the real index when the working tree matches
 * HEAD but the index does not.
 *
 * Known limit: Tailwind reads the working tree, not the index, so unstaged
 * edits of other files can enter the result. The next commit corrects it and
 * the CI check (`npm run check:lib-css`) compares at the end.
 */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Generated assets committed to the package and staged after a build. */
const GENERATED = [
  'src/assets/core.css',
  'src/assets/tailwind.consumer.css',
  'src/assets/tailwind.theme.css',
];

/** Scripts that produce the assets; a change to them changes the output. */
const BUILD_SCRIPTS = new Set([
  'bin/build-lib-css.mjs',
  'bin/build-consumer-tailwind.mjs',
  'bin/tailwind-consumer-entry.mjs',
]);

/** Directories Tailwind's automatic scan never reads (the `@source not` rules plus git-ignored trees; `tests/` is excluded in both Tailwind entries). */
const SCAN_EXCLUDED_PREFIXES = [
  'workdocs/',
  'bin/',
  'tests/',
  'src/stories/',
  'node_modules/',
  'dist/',
  'www/',
  '.angular/',
  'graphify-out/',
  '.git/',
];

/** Stories under `src/` only: `@source not "../**\/*.stories.ts"` resolves relative to `src/lib/tailwind.lib.css`. */
const SCAN_EXCLUDED_SUFFIXES = ['.stories.ts'];

/**
 * Tells whether a changed path can alter the generated assets.
 *
 * @param {string} file repository-relative path.
 * @returns {boolean} true when the file is a build script or a scanned source.
 */
export function isRelevant(file) {
  if (BUILD_SCRIPTS.has(file)) return true;
  if (SCAN_EXCLUDED_PREFIXES.some((prefix) => file.startsWith(prefix))) return false;
  if (file.startsWith('src/') && SCAN_EXCLUDED_SUFFIXES.some((suffix) => file.endsWith(suffix)))
    return false;
  return true;
}

/**
 * Runs a git command and reports whether it exited successfully.
 *
 * @param {string[]} args git arguments.
 * @returns {boolean} true on exit code 0.
 */
function gitSucceeds(args) {
  try {
    execFileSync('git', args, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

/** Runs the hook (`bin/pre-commit-lib-css.mjs` as a script). */
function runHook() {
  if (process.argv.includes('--post-commit')) {
    for (const file of GENERATED) {
      const worktreeMatchesHead = gitSucceeds(['diff', '--quiet', 'HEAD', '--', file]);
      const indexMatchesHead = gitSucceeds(['diff', '--cached', '--quiet', 'HEAD', '--', file]);
      if (worktreeMatchesHead && !indexMatchesHead) {
        execFileSync('git', ['add', '--', file], { stdio: 'inherit' });
      }
    }
    process.exit(0);
  }

  const envValue = (process.env.SKIP_LIB_CSS ?? '').trim().toLowerCase();
  if (envValue && envValue !== '0' && envValue !== 'false') {
    console.log('skip: SKIP_LIB_CSS — library CSS not regenerated or staged');
    process.exit(0);
  }

  let staged = [];
  try {
    staged = execFileSync('git', ['diff', '--cached', '--name-only', '--no-renames', '-z'], {
      encoding: 'utf8',
    })
      .split('\0')
      .filter(Boolean);
  } catch {
    // No staged diff available (unborn HEAD or unusual index): fall through to a build.
    staged = GENERATED;
  }

  if (!staged.some(isRelevant)) {
    console.log('skip: no staged file can change the library CSS');
    process.exit(0);
  }

  try {
    execFileSync(process.execPath, ['bin/build-lib-css.mjs'], { stdio: 'inherit' });
    execFileSync('git', ['add', '--', ...GENERATED], { stdio: 'inherit' });
  } catch (error) {
    process.exitCode = typeof error?.status === 'number' && error.status !== 0 ? error.status : 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runHook();
}
