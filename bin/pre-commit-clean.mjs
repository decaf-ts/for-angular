#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { Logging } from '@decaf-ts/logging';

const logger = Logging.for('pre-commit-clean');
const rootDir = process.cwd();
const directoriesToRemove = ['.playwright-cli', '.playwright-mcp', 'playwright-report'];
const directoriesToClean = [
  'workdocs/reports/playwright',
  'workdocs/reports/screenshots',
  'workdocs/reports/evidences/tests',
];

for (const directory of directoriesToRemove) {
  const target = path.join(rootDir, directory);
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
    logger.info(`Removed temporary directory: ${directory}`);
  }
}

for (const directory of directoriesToClean) {
  const target = path.join(rootDir, directory);
  if (!fs.existsSync(target)) continue;

  let cleanedCount = 0;
  for (const entry of fs.readdirSync(target)) {
    if (entry === '.gitkeep') continue;
    fs.rmSync(path.join(target, entry), { recursive: true, force: true });
    cleanedCount += 1;
  }
  if (cleanedCount > 0) logger.info(`Cleaned ${cleanedCount} item(s) from: ${directory}`);
}

logger.info('Pre-commit cleanup completed successfully.');
