/**
 * @module lib/engine/uidecorators/utils
 * @description Local copy of the value parser used by the generic type validation.
 * @summary Carries `parseValueByType` from `@decaf-ts/ui-decorators` with fixes for the `month`,
 * `week` and `time` HTML input types: `month` parses like `date` (a valid `YYYY-MM` becomes a
 * `Date`), while `week` and `time` parse as strings, so their values pass the generic type
 * validator. Temporary: see the comment above `parseValueByType`.
 */
import { parseDate, ReservedModels } from '@decaf-ts/decorator-validation';
import { InternalError } from '@decaf-ts/db-decorators';
import { type FieldProperties, HTML5InputTypes } from '@decaf-ts/ui-decorators';

/**
 * @summary Parses a raw control value into the type the validators expect.
 * @description Converts `value` according to `type`: numbers through {@link parseToNumber}, `date`
 * and `month` into a `Date` (using `fieldProps.format` when set), `week` and `time` as strings,
 * arrays joined with commas, objects JSON-stringified, booleans kept and strings HTML-escaped. Any
 * other type falls back to the same default branch. Blank `date`/`month` values yield no result and throw.
 *
 * TEMPORARY LOCAL COPY (BUG-14-12-2026-05, BUG-14-12-2026-06): this is `parseValueByType` from
 * `@decaf-ts/ui-decorators` with the `HTML5InputTypes.MONTH` case added beside `DATE` and the
 * `WEEK`/`TIME` cases treated as strings. Move it back to `@decaf-ts/ui-decorators` as soon as this
 * branch is merged into main, then delete this file and its export in `./index.ts`.
 *
 * @param {string} type - The field type the value is parsed as.
 * @param {string | number} value - The raw value read from the control.
 * @param {FieldProperties} fieldProps - Field metadata; `format` selects the date parser.
 * @return {string | number | Date} The parsed value.
 * @throws {InternalError} When the parser produces no result for the given type and value.
 * @example
 * ```typescript
 * parseValueByType('month', '2026-12', { name: 'period', path: 'period' } as FieldProperties); // Date
 * ```
 */
export function parseValueByType(
  type: string,
  value: string | number,
  fieldProps: FieldProperties
): string | number | Date {
  let result: string | number | Date | undefined = undefined;
  switch (type) {
    case Array.name: {
      const parsed = Array.isArray(value)
        ? value.map((v) => parseValueByType(ReservedModels.STRING.name.toLowerCase(), v, fieldProps))
        : [value];
      result = parsed.join(',');
      break;
    }
    case HTML5InputTypes.NUMBER:
      result = parseToNumber(value);
      break;
    case HTML5InputTypes.DATE:
    case HTML5InputTypes.MONTH: {
      const format: string | undefined = fieldProps.format;
      if (value && `${value}`.trim().length) {
        result =
          typeof value === ReservedModels.NUMBER.name.toLowerCase()
            ? new Date(value)
            : value
              ? format
                ? parseDate(format, value)
                : new Date(value)
              : undefined;
      }
      break;
    }
    case HTML5InputTypes.WEEK:
    case HTML5InputTypes.TIME:
      result = typeof value === ReservedModels.STRING.name.toLowerCase() ? escapeHtml(value as string) : value;
      break;
    default:
      result =
        typeof value === ReservedModels.OBJECT.name.toLowerCase()
          ? Array.isArray(value)
            ? value.join(',')
            : JSON.stringify(value)
          : typeof value === ReservedModels.BOOLEAN.name.toLowerCase()
            ? value
            : typeof value === ReservedModels.STRING.name.toLowerCase()
              ? escapeHtml(value as string)
              : result;
  }
  if (typeof result === 'undefined') {
    throw new InternalError(`Failed to parse value of type ${type} from ${typeof value} - ${value}`);
  }
  return result;
}

/**
 * @summary Converts a value to a number when it is numeric.
 * @description Returns numbers unchanged; other values go through `Number()`. NaN results yield `undefined`.
 * @param {string | number} value - The value to convert.
 * @return {number | undefined} The numeric value, or undefined when it is not a number.
 */
function parseToNumber(value: string | number): number | undefined {
  if (typeof value === 'number' && !isNaN(value)) return value;

  const parsed = Number(value);
  if (!isNaN(parsed)) return parsed;

  return undefined;
}

/**
 * @summary Encodes `&`, `<` and `>` as HTML entities.
 * @description Empty values are returned as they are. Used by the default parser branch for string values.
 * @param {string} value - The string to escape.
 * @return {string} The escaped string.
 */
function escapeHtml(value: string): string {
  if (!value) return value;

  const tagsToReplace: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
  };
  return `${value}`.replace(/[&<>]/g, (tag) => {
    return tagsToReplace[tag] || tag;
  });
}
