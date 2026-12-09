#!/usr/bin/env node
/**
 * Copies the full outline sprite from @tabler/icons-sprite into src/assets/icons-sprites.svg.
 * Full set on purpose: this repo is a shared lib, downstream apps decide
 * which icons they use — trimming here would silently break icons the lib
 * itself never references.
 */
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '..');
const source = resolve(repoRoot, 'node_modules/@tabler/icons-sprite/dist/tabler-sprite.svg');
const targetDir = resolve(repoRoot, 'src/assets');
const target = resolve(targetDir, 'icons-sprites.svg');

if (!existsSync(source)) {
  console.error(`Source sprite not found at: ${source}`);
  process.exit(1);
}

if (!existsSync(targetDir)) {
  mkdirSync(targetDir, { recursive: true });
}

copyFileSync(source, target);
console.log('icons-sprites.svg synced (full outline set).');
