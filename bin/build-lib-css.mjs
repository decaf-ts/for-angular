/**
 * Regenerates the shipped library CSS assets (`npm run build:lib-css`).
 *
 * Runs Tailwind over the library entry into `src/assets/core.css`, then rebuilds
 * the committed consumer assets through `bin/build-consumer-tailwind.mjs`.
 * Set `SKIP_LIB_CSS=1` (or pass `--skip-lib-css`) to skip both steps and leave
 * the committed assets untouched; `prebuild:lib` still runs the icons and the
 * package-root copy around it.
 *
 * Run from the repository root: `npm run build:lib-css`.
 */
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { LIBRARY_ENTRY } from './tailwind-consumer-entry.mjs';

const TAILWIND_BIN = join('node_modules', '.bin', process.platform === 'win32' ? 'tailwindcss.cmd' : 'tailwindcss');

const envValue = (process.env.SKIP_LIB_CSS ?? '').trim().toLowerCase();
const skipReason = process.argv.includes('--skip-lib-css')
  ? '--skip-lib-css'
  : envValue && envValue !== '0' && envValue !== 'false'
    ? 'SKIP_LIB_CSS=1'
    : undefined;

if (skipReason) {
  console.log(`skip: ${skipReason} — shipped CSS not regenerated`);
  process.exit(0);
}

execFileSync(TAILWIND_BIN, ['-i', LIBRARY_ENTRY, '-o', 'src/assets/core.css', '--minify'], { stdio: 'inherit' });
execFileSync(process.execPath, ['bin/build-consumer-tailwind.mjs'], { stdio: 'inherit' });
