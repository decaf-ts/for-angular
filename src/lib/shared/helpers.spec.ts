/**
 * @module lib/shared/helpers.spec
 * @description Contract tests for the shared helper utilities.
 * @summary Covers operation form-state classification and {@link generateRandomValue}.
 * Owner decision 2026-10-04: the value stays a Math.random draw (no CSPRNG requirement for the
 * confirm-code gate), so the former crypto-source assertion was removed with the revert.
 */
import { OperationKeys } from '@decaf-ts/db-decorators';
import { NgxTranslateService } from '../services/translate/translate.service';
import * as helpers from './helpers';

const { generateRandomValue, isFormOperation, itemMapper, mapperProperty, mergeTheme } = helpers;

describe('isFormOperation', () => {
  it.each([
    [undefined, true],
    [OperationKeys.CREATE, true],
    [OperationKeys.READ, false],
    [OperationKeys.UPDATE, true],
    [OperationKeys.DELETE, false],
    ['custom', true],
  ])('returns %s => %s', (operation, expected) => {
    expect(isFormOperation(operation)).toBe(expected);
  });
});

describe('getComponentFinalTitle', () => {
  it('translates a full translation key without adding the component locale', async () => {
    const phrase = vi.fn(async (key: string) => (key === 'menu.features.codeEditor' ? 'Code Editor' : key));
    const translateService = { phrase } as unknown as NgxTranslateService;

    await expect(
      helpers.getComponentFinalTitle('menu.features.codeEditor', 'component.dcf_page', true, translateService)
    ).resolves.toBe('Code Editor');
    expect(phrase).toHaveBeenCalledWith('menu.features.codeEditor');
  });

  it('qualifies a bare title with the locale', async () => {
    const phrase = vi.fn(async (key: string) => (key === 'component.dcf_page.title' ? 'Page title' : key));
    const translateService = { phrase } as unknown as NgxTranslateService;

    await expect(helpers.getComponentFinalTitle('title', 'component.dcf_page', true, translateService)).resolves.toBe(
      'Page title'
    );
    expect(phrase).toHaveBeenCalledWith('component.dcf_page.title');
  });
});

describe('generateRandomValue', () => {
  it('produces alphanumeric values of the requested length', () => {
    const value = generateRandomValue(12);
    expect(value).toHaveLength(12);
    expect(value).toMatch(/^[A-Za-z0-9]{12}$/);
  });

  it('produces numeric-only values when onlyNumbers is set', () => {
    const value = generateRandomValue(10, true);
    expect(value).toHaveLength(10);
    expect(value).toMatch(/^[0-9]{10}$/);
  });

  it('defaults to length 8 when called without arguments', () => {
    expect(generateRandomValue()).toHaveLength(8);
  });

  it('does not repeat the same value for successive calls', () => {
    const first = generateRandomValue(16);
    const second = generateRandomValue(16);
    expect(first).not.toBe(second);
  });
});

describe('row mapper helpers', () => {
  it('LRM-C6: resolves string and object mapper entries', () => {
    const valueParserFn = (): string => 'formatted';
    expect(mapperProperty('title', 'x')).toBe('title');
    expect(mapperProperty({ property: 'createdAt' }, 'info')).toBe('createdAt');
    expect(mapperProperty({ valueParserFn }, 'info')).toBe('info');
  });

  it('LRM-C6: returns non-object entries unchanged', () => {
    expect(mapperProperty(null, 'a')).toBeNull();
    expect(mapperProperty(undefined, 'b')).toBeUndefined();
    expect(mapperProperty('', 'c')).toBe('');
  });

  it('LRM-C7: maps object entries like their equivalent string entries', () => {
    const valueParserFn = (): string => 'formatted';
    const record = { createdAt: '2026-10-14' };
    const stringEntry = itemMapper(record, { info: 'createdAt' });
    const objectEntry = itemMapper(record, { info: { property: 'createdAt', valueParserFn } });

    expect(objectEntry['info']).toBe(stringEntry['info']);
  });

  it('LRM-C7: itemMapper keeps null, undefined and empty entries as before', () => {
    const output = itemMapper({ x: 'X' }, { a: null, b: undefined, c: '', d: 'x' });

    expect(output).toEqual({ a: null, b: undefined, c: '', d: 'X' });
  });
});

describe('escapeHtml', () => {
  it('coerces objects and escapes markup', () => {
    expect(helpers.escapeHtml({})).toBe('[object Object]');
    expect(helpers.escapeHtml('<b>&')).toBe('&lt;b&gt;&amp;');
  });
});

describe('isValidDate', () => {
  it('rejects an Invalid Date', () => {
    expect(helpers.isValidDate(new Date('not-a-date'))).toBe(false);
  });

  it('accepts a valid Date and an ISO date string', () => {
    expect(helpers.isValidDate(new Date('2026-01-15'))).toBe(true);
    expect(helpers.isValidDate('2026-01-15')).toBe(true);
  });

  it('rejects non-date values', () => {
    expect(helpers.isValidDate('not-a-date')).toBe(false);
    expect(helpers.isValidDate('')).toBe(false);
  });
});

describe('resolveFormLayoutGap', () => {
  it('keeps every form gap value', () => {
    for (const gap of ['default', 'small', 'medium', 'large', 'none']) {
      expect(helpers.resolveFormLayoutGap(gap)).toBe(gap);
    }
  });

  it('reads the grid vocabulary with its grid meaning: collapse is none, empty is default', () => {
    expect(helpers.resolveFormLayoutGap('collapse')).toBe('none');
    expect(helpers.resolveFormLayoutGap('')).toBe('default');
  });

  it('falls back to medium when unset or outside the vocabulary', () => {
    expect(helpers.resolveFormLayoutGap(undefined)).toBe('medium');
    expect(helpers.resolveFormLayoutGap('xlarge')).toBe('medium');
    expect(helpers.resolveFormLayoutGap(3)).toBe('medium');
  });
});


describe('mergeTheme', () => {
  const base = { a: 'x', m: { p: '1', q: '2' } };

  it('returns a copy equal to base when override is undefined without mutating base', () => {
    const result = mergeTheme(base, undefined);
    expect(result).toEqual(base);
    expect(result).not.toBe(base);
    expect(base).toEqual({ a: 'x', m: { p: '1', q: '2' } });
  });

  it('merges nested maps one level deep and replaces scalar keys', () => {
    expect(mergeTheme(base, { m: { p: '9' } })).toEqual({ a: 'x', m: { p: '9', q: '2' } });
    expect(mergeTheme(base, { a: 'y' })).toEqual({ a: 'y', m: { p: '1', q: '2' } });
    expect(base).toEqual({ a: 'x', m: { p: '1', q: '2' } });
  });
});
