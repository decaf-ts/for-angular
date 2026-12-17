/**
 * Freshness check for the committed generated CSS assets.
 *
 * `src/assets/core.css`, `src/assets/tailwind.consumer.css` and
 * `src/assets/tailwind.theme.css` are build outputs committed to the package;
 * `npm run build:lib-css` refreshes them. A commit that changes a `theme.ts`
 * (or any scanned source) without running that build ships a stale sheet, so
 * this check rebuilds every asset into a temp dir and fails when the committed
 * bytes differ from the fresh ones.
 *
 * Run from the repository root: `npm run check:lib-css`.
 * Exits 0 when every asset matches its sources, 1 otherwise.
 */
import { execFile } from 'node:child_process';
import { copyFile, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { LIBRARY_ENTRY, readConsumerEntry } from './tailwind-consumer-entry.mjs';

const run = promisify(execFile);

const THEME_SOURCE = 'src/tailwind.theme.css';
const TAILWIND_BIN = join('node_modules', '.bin', process.platform === 'win32' ? 'tailwindcss.cmd' : 'tailwindcss');

const tempDir = await mkdtemp(join(tmpdir(), 'dcf-lib-css-'));
const failures = [];

/**
 * Rebuilds one asset into `tempDir` and compares it byte for byte with the
 * committed copy.
 *
 * @param {string} label unique name used for the temp file.
 * @param {string} committedPath committed asset path.
 * @param {(path: string) => Promise<void>} produce writes the fresh bytes to `path`.
 * @returns {Promise<void>} resolves after recording the result; never throws on a mismatch.
 */
async function checkAsset(label, committedPath, produce) {
  const freshPath = join(tempDir, label);
  await produce(freshPath);

  const [committed, fresh] = await Promise.all([readFile(committedPath), readFile(freshPath)]);
  if (committed.equals(fresh)) {
    console.log(`ok   ${committedPath}`);
    return;
  }

  failures.push(committedPath);
  console.error(`FAIL ${committedPath} (committed ${committed.length} bytes, fresh ${fresh.length} bytes)`);
}

try {
  await checkAsset('core.css', 'src/assets/core.css', async (out) => {
    await run(TAILWIND_BIN, ['-i', LIBRARY_ENTRY, '-o', out, '--minify']);
  });

  await checkAsset('tailwind.consumer.css', 'src/assets/tailwind.consumer.css', async (out) => {
    await writeFile(out, await readConsumerEntry());
  });

  await checkAsset('tailwind.theme.css', 'src/assets/tailwind.theme.css', async (out) => {
    await copyFile(THEME_SOURCE, out);
  });
} finally {
  await rm(tempDir, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error('');
  console.error(`Stale generated CSS: ${failures.join(', ')}`);
  console.error('Regenerate with: npm run build:lib-css');
  process.exitCode = 1;
} else {
  console.log('All committed generated CSS matches its sources.');
}
