#!/usr/bin/env node
/**
 * @module bin/check-ui-evals
 * @description Checks the recorded routing eval run of the `decaf-angular-ui` skill (criterion 24).
 * @summary Reads `skills/decaf-angular-ui/evals/last-run.json` and fails when fewer than 40 answers
 * were recorded or fewer than 36 match the prompt's expected value.
 * @memberOf module:bin
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_SKILL_DIR, REPO_ROOT } from './build-ui-skill.mjs';
import { validateEvalRun } from '../skills/decaf-angular-ui/scripts/check.mjs';

const __filename = fileURLToPath(import.meta.url);

/**
 * Runs the eval-run validation and prints the result.
 * @param {{rootDir?: string, skillDir?: string}} [options] Options.
 * @returns {number} Exit code.
 */
export function main({ rootDir = REPO_ROOT, skillDir = DEFAULT_SKILL_DIR } = {}) {
  const result = validateEvalRun({ rootDir, skillDir });
  for (const entry of result.errors) console.error(`${entry.file}: ${entry.message}`);
  if (result.errors.length === 0) {
    console.log(`ui eval run: ${result.score}/${result.total} matches`);
    return 0;
  }
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  process.exitCode = main();
}
