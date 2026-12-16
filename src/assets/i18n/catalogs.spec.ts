/**
 * Key-set parity guard for the application i18n catalogs.
 *
 * `en.json` and `pt.json` must expose exactly the same dotted key paths, so
 * every label resolves in both locales. The expected set is the other
 * catalog, read independently, never recomputed from the code under test.
 */
import { describe, expect, it } from 'vitest';
import en from './en.json';
import pt from './pt.json';

/**
 * Flattens a nested catalog object into dotted key paths.
 *
 * @param node - Catalog node (object tree or leaf value).
 * @param prefix - Path accumulated so far; empty at the root.
 * @returns Every leaf key path, e.g. `menu.features.models`.
 */
function flattenKeys(node: unknown, prefix = ''): string[] {
  if (node === null || typeof node !== 'object') {
    return [prefix];
  }
  return Object.entries(node as Record<string, unknown>).flatMap(([key, value]) =>
    flattenKeys(value, prefix ? `${prefix}.${key}` : key),
  );
}

describe('app i18n catalogs', () => {
  it('en.json and pt.json have identical key sets', () => {
    const enKeys = flattenKeys(en).sort();
    const ptKeys = flattenKeys(pt).sort();

    expect(enKeys).toEqual(ptKeys);
  });
});
