import { strings } from '@angular-devkit/core';

import type { ISelectorOptions } from './interfaces';

/**
 * @description Builds the element selector of a generated resource.
 * @param {ISelectorOptions} options - Name of the resource and an optional explicit prefix.
 * @param {string} projectPrefix - Prefix configured on the project, used when no explicit prefix was given.
 * @returns {string} The dasherized selector, prefixed when a prefix applies.
 */
export function buildSelector(options: ISelectorOptions, projectPrefix: string): string {
  const selector = strings.dasherize(options.name);

  if (options.prefix) {
    return `${options.prefix}-${selector}`;
  }
  return options.prefix === undefined && projectPrefix ? `${projectPrefix}-${selector}` : selector;
}
