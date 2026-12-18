/**
 * @module module:lib/helpers/utils
 * @description General helper utilities used across the library.
 * @summary Exposes small, reusable utility functions for window/document access, date handling,
 * string manipulation, simple mapping helpers and environment helpers used by UI components
 * and services. This module's functions include `getWindow`, `getWindowDocument`, `formatDate`,
 * `isValidDate`, `itemMapper`, `dataMapper`, `isObject`, `getInObject`, and event helpers like
 * `windowEventEmitter`.
 *
 * Do not document individual exports here — functions are documented inline.
 * @link {@link getWindow}
 */

/* MIGRATION NOTES
 * Explicit dotted title keys are translated as provided; upstream returns an explicit page title
 * verbatim instead of composing and translating it through the component locale.
 */

import { isDevMode } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Primitives } from '@decaf-ts/decorator-validation';
import { InjectablesRegistry } from '@decaf-ts/injectable-decorators';
import { Logger, Logging } from '@decaf-ts/logging';
import { LayoutGridGaps, UIFunctionLike } from '@decaf-ts/ui-decorators';
import { NgxTranslateService } from '../services';
import { ComponentKeys, FORM_LAYOUT_GAP, FormLayoutGaps, InputComponentErrors } from './constants';
import type { IDcfMenuItem } from './interfaces';
import type { FormLayoutGap, KeyValue, MapperEntry, StringOrBoolean } from './types';

/**
 * @description Determines whether an operation owns reactive form state.
 * @summary READ and DELETE are display operations; all other or absent operations remain form operations.
 * @param {string | undefined} operation - CRUD operation to classify.
 * @return {boolean} True when the operation uses form state.
 * @function isFormOperation
 * @memberOf module:lib/shared/helpers
 */
export function isFormOperation(operation: string | undefined): boolean {
  return operation !== OperationKeys.READ && operation !== OperationKeys.DELETE;
}

/**
 * @description Resolves the final title text for a component.
 * @summary Applies the default title key when no title is provided and optionally translates the
 * resulting locale-qualified key through the shared translation service.
 *
 * @param {string} title - The component title or translation key to resolve.
 * @param {string} locale - The locale prefix used when the title is not already qualified.
 * @param {boolean} [translatable=true] - Whether to translate the resolved title key.
 * @param {NgxTranslateService} translateService - The service used to resolve translated phrases.
 * @return {Promise<string>} The translated title, or the original title when translation is disabled
 * or no translated phrase is available.
 *
 * @function getComponentFinalTitle
 * @memberOf module:lib/shared/helpers
 */
export async function getComponentFinalTitle(
  title: string,
  locale: string,
  translatable: boolean = true,
  translateService: NgxTranslateService
): Promise<string> {
  title = title?.length ? title : ComponentKeys.title;
  if (translatable) {
    let composed = title?.length ? title : ComponentKeys.title;
    // An undefined/empty locale would prefix the literal `undefined.`; compose
    // only bare titles for a real locale namespace.
    if (locale && !composed.includes('.')) {
      composed = `${locale}.${title}`;
    }
    return (await translateService.phrase(composed)) ?? title;
  }
  return title;
}

/**
 * @description Removes HTML tags from string content.
 * @summary Returns string content with markup removed and leaves non-string values unchanged for
 * callers that pass through loosely typed input.
 * @param {string} content - Content to sanitize.
 * @return {unknown} Sanitized text or the original non-string value.
 * @function sanitizeHtml
 * @memberOf module:lib/shared/helpers
 */
export function sanitizeHtml(content: string): unknown {
  if (typeof content === Primitives.STRING) {
    return content.replace(/<[^>]*>/g, '');
  }
  return content;
}

// let injectableRegistry: InjectablesRegistry;

/**
 * @description Retrieves the singleton instance of the injectables registry
 * @summary This function implements the singleton pattern for the InjectablesRegistry.
 * It returns the existing registry instance if one exists, or creates a new instance
 * if none exists. The registry is used to store and retrieve injectable dependencies
 * throughout the application.
 *
 * @return {InjectablesRegistry} The singleton injectables registry instance
 *
 * @function getInjectablesRegistry
 * @memberOf module:lib/shared/helpers
 */
// export function getInjectablesRegistry(): InjectablesRegistry {
//   if (!injectableRegistry) injectableRegistry = new InjectableRegistryImp();
//   return injectableRegistry;
// }

/**
 * @description Determines if the application is running in development mode
 * @summary Delegates to Angular's build-time `isDevMode()`. The window `ENV`
 * context/hostname heuristics are gone: rendering behaviour must be identical
 * in development and production.
 *
 * @param {string} [_context] - Retained for API compatibility; not consulted.
 * @return {boolean} True when the Angular build is a development build.
 *
 * @function isDevelopmentMode
 * @memberOf module:lib/shared/helpers
 * @deprecated Use Angular's `isDevMode()`.
 */
export function isDevelopmentMode(_context?: string): boolean {
  return isDevMode();
}

/**
 * @description Dispatches a custom event to the document window
 * @summary This function creates and dispatches a custom event to the browser window.
 * It's useful for cross-component communication or for triggering application-wide events.
 * The function allows specifying the event name, detail data, and additional event properties.
 *
 * @param {string} name - The name of the custom event to dispatch
 * @param {unknown} detail - The data to include in the event's detail property
 * @param {object} [props] - Optional additional properties for the custom event
 * @return {void}
 *
 * @function windowEventEmitter
 * @memberOf module:lib/shared/helpers
 */
export function windowEventEmitter(name: string, detail: unknown, props?: object): void {
  const data = Object.assign(
    {
      bubbles: true,
      composed: true,
      cancelable: false,
      detail: detail,
    },
    props || {}
  );
  (getWindow() as Window).dispatchEvent(new CustomEvent(name, data));
}
/**
 * @description Retrieves a property from the window's document object
 * @summary This function provides a safe way to access properties on the window's document object.
 * It uses the getWindowDocument function to get a reference to the document, then accesses
 * the specified property. This is useful for browser environment interactions that need
 * to access document properties.
 *
 * @param {string} key - The name of the property to retrieve from the document object
 * @return {any} The value of the specified property, or undefined if the document or property doesn't exist
 *
 * @function getOnWindowDocument
 * @memberOf module:lib/shared/helpers
 */
export function getOnWindowDocument(key: string): Document | undefined {
  const doc = getWindowDocument() as Document;
  return doc instanceof Document ? (doc as KeyValue)?.[key] || undefined : undefined;
}

/**
 * @description Retrieves the document object from the window
 * @summary This function provides a safe way to access the document object from the window.
 * It uses the getOnWindow function to retrieve the 'document' property from the window object.
 * This is useful for browser environment interactions that need access to the document.
 *
 * @return {Document | undefined} The window's document object, or undefined if it doesn't exist
 *
 * @function getWindowDocument
 * @memberOf module:lib/shared/helpers
 */
export function getWindowDocument(): Document | undefined {
  return getOnWindow('document') as Document;
}

/**
 * @description Retrieves a property from the window object
 * @summary This function provides a safe way to access properties on the window object.
 * It uses the getWindow function to get a reference to the window, then accesses
 * the specified property. This is useful for browser environment interactions that need
 * to access window properties or APIs.
 *
 * @param {string} key - The name of the property to retrieve from the window object
 * @return {unknown | undefined} The value of the specified property, or undefined if the window or property doesn't exist
 *
 * @function getOnWindow
 * @memberOf module:lib/shared/helpers
 */
export function getOnWindow(key: string): unknown | undefined {
  return getWindow()?.[key] ?? (globalThis as KeyValue)?.[key];
}

/**
 * @description Sets a property on the window object
 * @summary This function provides a way to set properties on the window object.
 * It uses the getWindow function to get a reference to the window, then sets
 * the specified property to the provided value. This is useful for storing
 * global data or functions that need to be accessible across the application.
 *
 * @param {string} key - The name of the property to set on the window object
 * @param {any} value - The value to assign to the property
 * @return {void}
 *
 * @function setOnWindow
 * @memberOf module:lib/shared/helpers
 */
export function setOnWindow(key: string, value: unknown): void {
  const win = getWindow();
  if (win) {
    win[key] = value;
  } else if (typeof globalThis !== 'undefined') {
    (globalThis as KeyValue)[key] = value;
  }
}

/**
 * @description Retrieves the global window object
 * @summary This function provides a safe way to access the global window object.
 * It uses globalThis to ensure compatibility across different JavaScript environments.
 * This is the core function used by other window-related utility functions to
 * access the window object.
 *
 * @return {Window} The global window object
 *
 * @function getWindow
 * @memberOf module:lib/shared/helpers
 */
export function getWindow(): Window & KeyValue {
  return (globalThis as KeyValue)?.['window'] as Window & KeyValue;
}

/**
 * @description Retrieves the width of the browser window
 * @summary This function provides a convenient way to get the current width of the browser window.
 * It uses the getOnWindow function to access the 'innerWidth' property of the window object.
 * This is useful for responsive design implementations and viewport-based calculations.
 *
 * @return {number | undefined} The current width of the browser window in pixels
 *
 * @function getWindowWidth
 * @memberOf module:lib/shared/helpers
 */
export function getWindowWidth(): number {
  return (getOnWindow('innerWidth') as number) || 0;
}

/**
 * @description Checks if a value is  not undefined
 * @summary This utility function determines whether a given value is not undefined.
 * It's a simple wrapper that makes code more readable when checking for defined values.
 * The function is particularly useful for checking StringOrBoolean properties that might be undefined.
 *
 * @param {StringOrBoolean | undefined} prop - The property to check
 * @return {boolean} True if the property is not undefined, false otherwise
 *
 * @function isNotUndefined
 * @memberOf module:lib/shared/helpers
 */
export function isNotUndefined(prop: StringOrBoolean | undefined): boolean {
  return (prop !== undefined) as boolean;
}

/**
 * @description Generates a locale string from a class name or instance
 * @summary This utility function converts a class name or instance into a locale string
 * that can be used for internationalization purposes. It handles different input types
 * (string, function, or object) and applies formatting rules to generate a consistent
 * locale identifier. For short names (less than 3 parts), it reverses the dot-separated
 * string. For longer names, it uses the last part as a prefix and joins the rest with
 * underscores.
 *
 * @param {string|UIFunctionLike|object} instance - The input to generate the locale from (class name, constructor, or instance)
 * @param {string} [suffix] - Optional string to append to the instance name before processing
 * @return {string} A formatted locale string derived from the input
 *
 * @function getLocaleFromClassName
 * @memberOf module:lib/shared/helpers
 */
export function getLocaleFromClassName(instance: string | UIFunctionLike | KeyValue, suffix?: string): string {
  if (typeof instance !== Primitives.STRING)
    instance = (instance as UIFunctionLike).name || (instance as object)?.constructor?.name;

  if (typeof instance === 'string' && instance.includes('.')) {
    return instance;
  }

  let name: string | string[] = instance as string;

  if (suffix) name = `${instance}${suffix.charAt(0).toUpperCase() + suffix.slice(1)}`;

  name = name
    .replace(/_|-/g, '')
    .replace(/(?:^\w|[A-Z]|\b\w)/g, (word: string, index: number) => {
      if (index > 1) word = '.' + word;
      return word.toLowerCase();
    })
    .split('.');

  if (name.length < 3) return name.reverse().join('.');

  const preffix = name[name.length - 1];
  name.pop();
  name = name.join('_');
  return `${preffix}.${name}`;
}

/**
 * @description Retrieves the current locale language
 * @summary This utility function gets the current locale language based on the user's browser settings.
 * It provides a consistent way to access the user's language preference throughout the application.
 * The function returns the browser's navigator.language value, defaulting to 'en' if not available.
 *
 * @return {string} The current locale language (e.g., 'en', 'fr')
 *
 * @function getLocaleLanguage
 * @memberOf module:lib/shared/helpers
 */
export function getLocaleLanguage(): string {
  const win = getWindow();
  return (win as Window).navigator.language || 'en';
  // return win?.[WINDOW_KEYS.LANGUAGE_SELECTED] || (win.navigator.language || '').split('-')[0] || "en";
}

/**
 * @description Generates a random string or number of specified length
 * @summary This utility function creates a random string of a specified length.
 * It can generate either alphanumeric strings (including uppercase and lowercase letters)
 * or numeric-only strings. Useful for random identifiers and confirmation codes
 * throughout the application; not a password generator.
 * Owner decision 2026-10-04: the confirm-code gate does not require a CSPRNG —
 * Math.random is the deliberate source (reverted from the crypto.getRandomValues
 * version shipped by the remediation spec).
 *
 * @param {number} [length=8] - The length of the random value to generate
 * @param {boolean} [onlyNumbers=false] - Whether to generate only numeric characters
 * @return {string} A randomly generated string of the specified length and character set
 *
 * @function generateRandomValue
 * @memberOf module:lib/shared/helpers
 */
export function generateRandomValue(length: number = 8, onlyNumbers: boolean = false): string {
  const chars = onlyNumbers ? '0123456789' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));

  return result;
}

/**
 * @description Converts a string representation of a boolean or a boolean value to a boolean type.
 * @summary This utility function handles conversion of string-based boolean values ('true', 'false')
 * to actual boolean types. It performs case-insensitive string comparison and returns the
 * corresponding boolean value. This is particularly useful when parsing configuration values,
 * URL parameters, or form inputs that may come as strings but need to be used as booleans.
 *
 * @param {'true' | 'false' | boolean} prop - The value to convert. Can be the string 'true', 'false', or a boolean
 * @return {boolean} The boolean representation of the input value. Returns true if the input is the string 'true' or boolean true, false otherwise
 *
 * @function stringToBoolean
 * @memberOf module:lib/helpers/utils
 */
export function stringToBoolean(prop: 'true' | 'false' | boolean): boolean {
  if (typeof prop === Primitives.STRING) {
    prop = String(prop).toLowerCase() === 'true' ? true : false;
  }
  return prop as boolean;
}

/**
 * @description Checks if a value is a valid Date object.
 * @summary This validation function determines whether a given value represents a valid date.
 * It handles multiple input types including Date objects, timestamp numbers, and date strings.
 * For string inputs, it supports ISO 8601 format (YYYY-MM-DD) with or without time components.
 * The function performs comprehensive validation including regex pattern matching and Date
 * object creation to ensure the date is not only parseable but also represents a real date.
 *
 * @param {string | Date | number} date - The value to check. Can be a Date object, a timestamp number, or a date string
 * @return {boolean} Returns true if the value is a valid Date object (not NaN), otherwise false
 *
 * @function isValidDate
 * @memberOf module:lib/helpers/utils
 */
export function isValidDate(date: string | Date | number): boolean {
  try {
    return (
      (date instanceof Date && !isNaN(date as unknown as number)) ||
      (() => {
        const testRegex = new RegExp(/^\d{4}-\d{2}-\d{2}$/).test(date as string);
        if (typeof date !== Primitives.STRING || (!(date as string)?.includes('T') && !testRegex)) return false;

        date = (date as string).split('T')[0];
        if (!new RegExp(/^\d{4}-\d{2}-\d{2}$/).test(date)) return false;

        return !!new Date(date);
      })()
    );
  } catch (error: unknown) {
    getLogger(isValidDate).error(error as Error | string);
    return false;
  }
}

/**
 * @description Formats a date into a localized string representation.
 * @summary This function converts a date value into a formatted string according to a specified
 * or system locale. It accepts multiple input formats (Date objects, timestamps, or date strings)
 * and returns a consistently formatted date string in DD/MM/YYYY format. If the input date is
 * invalid, the function returns the original input as a string. The function automatically
 * uses the system locale if none is provided and handles string format conversions by replacing
 * forward slashes with hyphens for proper Date parsing.
 *
 * @param {string | Date | number} date - The date to format. Can be a Date object, a timestamp number, or a date string
 * @param {string} [locale] - The locale to use for formatting. If not provided, the system's locale will be used
 * @return {Date | string} A formatted date string in the format DD/MM/YYYY according to the specified locale,
 *                          or the original input as a string if the date is invalid
 *
 * @function formatDate
 * @memberOf module:lib/helpers/utils
 */
export function formatDate(date: string | Date | number, locale?: string | undefined): Date | string {
  if (!locale) locale = getLocaleLanguage();

  if (typeof date === Primitives.STRING || typeof date === 'number') {
    date = new Date(typeof date === Primitives.STRING ? `${date}`.replace(/\//g, '-') : date);
  }

  if (!isValidDate(date)) {
    // Do NOT stringify an invalid Date instance here. Model date fields decorated with
    // decaf's `@date()` are Proxies that override `toString`/`toISOString` to route
    // through the library's own formatter, which throws on an Invalid Date
    // (`DAYS_OF_WEEK_NAMES[NaN]` is `undefined`, then `.substr` on it). The `${date}`
    // template literal would trigger exactly that proxied `toString`, crashing the whole
    // list render for a single bad date. Only stringify non-Date inputs; an invalid Date
    // becomes an empty cell.
    return date instanceof Date ? '' : `${date}`;
  }
  return date.toLocaleString(locale, {
    year: 'numeric',
    day: '2-digit',
    month: '2-digit',
  });
}

/**
 * @description Resolves the source property named by a mapper entry.
 * @summary String entries map directly; object entries use their property override or mapper key.
 * @param {MapperEntry} entry - Mapper entry to resolve.
 * @param {string} key - Output key associated with the entry.
 * @return {string} Source property name or path.
 * @function mapperProperty
 * @memberOf module:lib/helpers/utils
 */
export function mapperProperty(entry: MapperEntry, key: string): string;
export function mapperProperty(entry: null | undefined, key: string): null | undefined;
export function mapperProperty(entry: unknown, key: string): unknown;
export function mapperProperty(entry: unknown, key: string): unknown {
  if (entry === null || typeof entry !== 'object') return entry;
  return (entry as { property?: string }).property ?? key;
}

/**
 * @description Maps an item using direct property paths or unified mapper entries.
 * @summary Keeps legacy string behavior while resolving object entries through their property
 * override or mapper key.
 * @param {KeyValue} item - Source record.
 * @param {KeyValue} mapper - Mapping rules keyed by output property.
 * @param {KeyValue} [props] - Additional properties merged into each mapped result.
 * @return {KeyValue} The mapped item.
 * @function itemMapper
 * @memberOf module:lib/helpers/utils
 */
export function itemMapper(item: KeyValue, mapper: KeyValue, props?: KeyValue): KeyValue {
  return Object.entries(mapper).reduce((accum: KeyValue, [key, entry]) => {
    const prop = mapperProperty(entry, key) as string | null | undefined;
    const arrayValue = (prop || '').split('.');
    let value = item?.[prop as string] || '';
    if (!prop) {
      accum[key] = prop;
    } else {
      if (arrayValue.length === 1) {
        accum[key] = value;
        // accum[key] = item?.[value as string] || (value !== key ? value : "");
      } else {
        for (const propValue of arrayValue)
          value = !value ? item[propValue] : (typeof value === 'string' ? JSON.parse(value) : value)[propValue];

        if (isValidDate(new Date(value))) value = `${formatDate(value)}`;

        accum[key] = value === null || value === undefined ? prop : value;
      }
    }
    return Object.assign({}, props || {}, accum);
  }, {});
}

/**
 * @description Maps an array of data objects using a provided mapper object.
 * @summary This function transforms an array of objects by applying mapping rules to each item
 * using the itemMapper function. It processes each element in the data array and creates
 * new mapped objects based on the mapper configuration. The function includes validation
 * to ensure meaningful data: if a mapped item contains only null/undefined values, it
 * preserves the original item instead. This prevents data loss during transformation.
 * Returns an empty array if the input data is null, undefined, or empty.
 *
 * @template T - The type of the resulting mapped items
 * @param {T[]} data - The array of data objects to be mapped
 * @param {KeyValue} mapper - An object that defines the mapping rules
 * @param {KeyValue} [props] - Additional properties to be included in the mapped items
 * @return {T[]} The array of mapped items. If an item in the original array does not have any non-null values after mapping,
 *                the original item is returned instead
 *
 * @function dataMapper
 * @memberOf module:lib/helpers/utils
 */
export function dataMapper<T>(data: T[], mapper: KeyValue, props?: KeyValue): T[] {
  if (!data || !data.length) return [];
  return data.reduce((accum: T[], curr) => {
    const item = itemMapper(curr as KeyValue, mapper, props) as T;
    const hasValues = [...new Set(Object.values(item as T[]))].filter((value) => value).length > 0;
    accum.push(hasValues ? item : curr);
    return accum;
  }, []);
}

/**
 * @description Removes focus from the currently active DOM element
 * @summary This utility function blurs the currently focused element in the document,
 * effectively removing focus traps that might prevent proper navigation or keyboard
 * interaction. It safely accesses the document's activeElement and calls blur() if
 * an element is currently focused. This is useful for accessibility and user experience
 * improvements, particularly when closing modals or dialogs.
 *
 * @return {void}
 *
 * @function removeFocusTrap
 * @memberOf module:lib/shared/helpers
 */
export function removeFocusTrap(): void {
  const doc = getWindowDocument();
  if (doc?.activeElement) (doc.activeElement as HTMLElement)?.blur();
}

/**
 * @description Cleans and normalizes whitespace in a string value
 * @summary This utility function trims leading and trailing whitespace from a string
 * and replaces multiple consecutive whitespace characters with a single space.
 * Optionally converts the result to lowercase for consistent text processing.
 * This is useful for normalizing user input, search terms, or data sanitization.
 *
 * @param {string} value - The string value to clean and normalize
 * @param {boolean} [lowercase=false] - Whether to convert the result to lowercase
 * @return {string} The cleaned and normalized string
 *
 * @function cleanSpaces
 * @memberOf module:lib/shared/helpers
 */
export function cleanSpaces(value: string = '', lowercase: boolean = false): string {
  value = `${value}`.trim().replace(/\s+/g, ' ');
  return lowercase ? value.toLowerCase() : value;
}

/**
 * @description Determines if the user's system is currently in dark mode
 * @summary This function checks the user's color scheme preference using the CSS media query
 * '(prefers-color-scheme: dark)'. It returns a boolean indicating whether the system is
 * currently set to dark mode. This is useful for implementing theme-aware functionality
 * and adjusting UI elements based on the user's preferred color scheme.
 *
 * @return {Promise<boolean>} True if the system is in dark mode, false otherwise
 *
 * @function isDarkMode
 * @memberOf module:lib/shared/helpers
 */
export async function isDarkMode(): Promise<boolean> {
  const { matches } = getWindow().matchMedia('(prefers-color-scheme: dark)');
  return matches;
}

/**
 * @description Filters out strings containing or not containing a specific substring from an array or space-separated string.
 * @summary This function removes or retains strings based on whether they include the specified substring.
 * If the input is a single string, it is split into an array using spaces as delimiters before filtering.
 *
 * @param {string | string[]} original - The input string or array of strings to filter.
 * @param {string} value - The substring to filter by.
 * @param {boolean} [contain=true] - Determines the filtering behavior. If true, retains strings containing the substring; otherwise, removes them.
 * @return {string} A string that contains or excludes the specified substring based on the `contain` parameter.
 *
 * @function filterString
 * @memberOf module:lib/helpers/utils
 */
export function filterString(original: string | string[], value: string, contain: boolean = true): string {
  if (typeof original === Primitives.STRING) original = (original as string).split(' ');
  return ((original as string[]).filter((str) => (contain ? str.includes(value) : !str.includes(value))) || []).join(
    ' '
  );
}

/**
 * @description Finds the icon of a menu item that matches a given label
 * @summary Searches the provided menu list for the first item whose `label` matches the given
 * `label` (case-insensitive) and returns its associated `icon`. Returns an empty string when no
 * matching item is found.
 *
 * @param {string} label - The label of the menu item to search for. The search is case-insensitive
 * @param {IDcfMenuItem[]} menu - An array of menu items to search within
 * @return {string} The icon associated with the menu item if found, otherwise an empty string
 *
 * @function getMenuIcon
 * @memberOf module:lib/helpers/utils
 */
export function getMenuIcon(label: string, menu: IDcfMenuItem[]): string {
  const item = menu.find((m) => m.label?.toLowerCase() === label.toLowerCase());
  return item?.icon || '';
}

/**
 * @description Parses a date-only or date-time string into a Date object
 * @summary Converts the given value into a `Date` instance. If `value` is already a `Date`, it is
 * returned unchanged. If it is a date-only string (no time component, e.g. `2024-01-01`), a
 * midnight (`T00:00:00`) time is appended before parsing so the result reflects local midnight
 * rather than UTC midnight.
 *
 * @param {string | Date} value - The date-only or date-time string to parse, or a `Date` instance
 * @return {Date} The resulting `Date` object
 *
 * @function dateFromString
 * @memberOf module:lib/helpers/utils
 */
export function dateFromString(value: string | Date): Date {
  if (value instanceof Date) {
    return value;
  }
  const dateArray = value.includes('T') ? value.split('T') : value.split(' ');
  return new Date(dateArray.length === 1 ? `${value}T00:00:00` : value);
}

/**
 * @description Checks whether a string is valid Base64-encoded content
 * @summary Validates that the given string is either a raw Base64-encoded value or a Base64
 * `data:` URL (e.g. `data:image/png;base64,...`). Empty or whitespace-only strings are considered
 * invalid.
 *
 * @param {string} value - The string to validate
 * @return {boolean} True if the string is valid Base64 content or a Base64 data URL, false otherwise
 *
 * @function isValidBase64
 * @memberOf module:lib/helpers/utils
 */
export function isValidBase64(value: string): boolean {
  if (!value?.trim()?.length) {
    return false;
  }
  const pure = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
  const dataUrl = /^data:([a-zA-Z0-9.+-]+\/[a-zA-Z0-9.+-]+);base64,[A-Za-z0-9+/]+={0,2}$/;
  return pure.test(value) || dataUrl.test(value);
}

/**
 * @description Joins a file `accept` list into the native input attribute value.
 * @summary Shared by every file-selection component (`ngx-decaf-file-upload`,
 * `ngx-decaf-file-input`) so the `accept` input can be authored as a `string | string[]`
 * while the native `<input type="file">` attribute always receives a comma-separated string.
 *
 * @param {string | string[] | undefined} accept - The configured accept list.
 * @return {string} The comma-separated accept attribute value, or an empty string when unset.
 *
 * @function resolveAcceptAttribute
 * @memberOf module:lib/helpers/utils
 */
export function resolveAcceptAttribute(accept: string | string[] | undefined): string {
  if (!accept) return '';
  return Array.isArray(accept) ? accept.join(',') : accept;
}

/**
 * @description Validates a selected file against accepted types and a maximum size.
 * @summary Shared by every file-selection component so `accept` and `maxFileSize` are
 * enforced consistently: `accept` entries may be `*`, `mime/*` wildcards, exact mime types
 * or extensions; `maxFileSize` is compared in bytes.
 *
 * @param {File} file - The file to validate.
 * @param {string | string[] | undefined} accept - The accepted types, or `undefined`/`*` to allow any.
 * @param {number | undefined} maxFileSize - The maximum allowed size in bytes, or `undefined`/`0` to skip the check.
 * @return {true | string} `true` when the file passes both checks, otherwise the matching
 * {@link InputComponentErrors} key.
 *
 * @function validateFileConstraints
 * @memberOf module:lib/helpers/utils
 */
export function validateFileConstraints(
  file: File,
  accept: string | string[] | undefined,
  maxFileSize: number | undefined
): true | string {
  if (accept && accept !== '*') {
    const acceptedExtensions = (Array.isArray(accept) ? accept : accept.split(',')).map((ext) =>
      ext.trim().toLowerCase()
    );
    const accepted = acceptedExtensions.some((ext) => {
      if (ext === '*') return true;
      if (ext.endsWith('/*')) return file.type.toLowerCase().startsWith(ext.slice(0, -1));
      if (ext.includes('/')) return file.type.toLowerCase() === ext;
      return file.name.toLowerCase().endsWith(`.${ext.replace(/^\./, '')}`);
    });
    if (!accepted) return InputComponentErrors.notAllowed;
  }
  if (maxFileSize && file.size > maxFileSize) return InputComponentErrors.maxSize;
  return true;
}

/**
 * @description Removes HTML tags from a string
 * @summary Strips any HTML markup from the given content by replacing all `<...>` tags with an
 * empty string. Non-string input is returned unchanged.
 *
 * @param {string} content - The content to strip HTML tags from
 * @return {unknown} The content with HTML tags removed, or the original value if it is not a string
 *
 * @function stripHTML
 * @memberOf module:lib/helpers/utils
 */
export function stripHTML(content: string): unknown {
  if (typeof content === Primitives.STRING) {
    return content.replace(/<[^>]*>/g, '');
  }
  return content;
}

/**
 * @description Resolves a count from a value that may be a number or an array.
 * @summary Several component/props fields (e.g. `pages`) accept either a numeric count
 * or an array whose length represents the count. This helper normalizes both shapes.
 *
 * @param {number | unknown[] | undefined} value - A count or an array representing the count
 * @return {number} The numeric count (0 when undefined/empty)
 *
 * @function asLength
 * @memberOf module:lib/helpers/utils
 */
export function asLength(value: number | unknown[] | undefined): number {
  if (typeof value === 'number') return value;
  return value?.length || 0;
}

/**
 * @description Safely resolves a nested value from an object using a dot path.
 * @summary Walks the object following the dot-separated path and returns the value found,
 * or undefined when any segment is missing. Centralizes the path-resolution logic used
 * by components that read nested props/data (e.g. fieldset `childOf` resolution).
 *
 * @param {Record<string, unknown>} obj - The source object
 * @param {string} path - Dot-separated path (e.g. "parent.child.prop")
 * @return {unknown} The resolved value or undefined
 *
 * @function getByPath
 * @memberOf module:lib/helpers/utils
 */
export function getByPath(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in (acc as Record<string, unknown>))
      return (acc as Record<string, unknown>)[key];
    return undefined;
  }, obj);
}

/**
 * @description Checks whether a value represents a valid finite number
 * @summary Determines whether the given string or number can be treated as a valid, finite
 * numeric value. Rejects empty strings, since `Number('')` coerces to `0` and would otherwise be
 * treated as a valid number.
 *
 * @param {string | number} value - The value to check
 * @return {boolean} True if the value is a non-empty, finite number, false otherwise
 *
 * @function isNumber
 * @memberOf module:lib/helpers/utils
 */
export function isNumber(value: string | number): boolean {
  return String(value) !== '' && Number.isFinite(Number(value));
}

/**
 * @description Copies a string to the system clipboard
 * @summary Writes the given text to the clipboard using the modern async Clipboard API
 * (`navigator.clipboard.writeText`) when running in a secure context. When the Clipboard API is
 * unavailable, unsupported, or fails, falls back to a hidden `<textarea>` element combined with
 * `document.execCommand('copy')`, including an iOS-specific selection workaround using
 * `Range`/`Selection` for older Safari versions.
 *
 * @param {string} data - The text to copy to the clipboard
 * @return {Promise<void>} A promise that resolves once the copy attempt has completed
 *
 * @mermaid
 * sequenceDiagram
 *   participant Caller
 *   participant copyToClipboard
 *   participant ClipboardAPI as navigator.clipboard
 *   participant DOM
 *   Caller->>copyToClipboard: copyToClipboard(data)
 *   alt secure context and Clipboard API available
 *     copyToClipboard->>ClipboardAPI: writeText(data)
 *     alt write succeeds
 *       ClipboardAPI-->>copyToClipboard: resolved
 *     else write fails
 *       copyToClipboard->>DOM: create textarea, select, execCommand('copy')
 *       DOM-->>copyToClipboard: copy attempted
 *     end
 *   end
 *   copyToClipboard->>DOM: create fallback textarea
 *   alt iOS user agent
 *     copyToClipboard->>DOM: select via Range/Selection
 *   else other browsers
 *     copyToClipboard->>DOM: textarea.select()
 *   end
 *   copyToClipboard->>DOM: execCommand('copy')
 *   copyToClipboard-->>Caller: resolve()
 *
 * @function copyToClipboard
 * @memberOf module:lib/helpers/utils
 */
export async function copyToClipboard(data: string): Promise<void> {
  // Modern clipboard API approach
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(data);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = data;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  }

  // Fallback — old safari versions
  return new Promise((resolve) => {
    const textarea = document.createElement('textarea');
    textarea.value = data;

    // iOS exige que o elemento seja visível e focável
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.width = '2em';
    textarea.style.height = '2em';
    textarea.style.opacity = '0';
    textarea.style.border = 'none';
    textarea.style.outline = 'none';
    textarea.style.boxShadow = 'none';
    textarea.style.background = 'transparent';
    textarea.setAttribute('readonly', '');
    textarea.setAttribute('contenteditable', 'true');

    document.body.appendChild(textarea);

    if (navigator.userAgent.match(/ipad|iphone/i)) {
      const range = document.createRange();
      range.selectNodeContents(textarea);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      textarea.setSelectionRange(0, data.length);
    } else {
      textarea.select();
    }

    try {
      const success = document.execCommand('copy');
      resolve();
    } catch {
      resolve();
    } finally {
      document.body.removeChild(textarea);
    }
  });
}

/**
 * @const {Logger}
 * @private
 * @description Base logger instance for the for-angular module.ẑ
 * @memberOf module:lib/for-angular-common.module
 */
/**
 * @description Shared logger for helper-level diagnostics.
 * @summary Provides the library namespace used when browser utility operations report diagnostic information.
 */
const log = Logging.for('dcf-angular');

/**
 * @description Retrieves a logger instance for the given context.
 * @summary Creates or retrieves a namespaced logger instance using the Decaf logging system.
 * The logger is automatically namespaced under "for-angular" and can be further scoped
 * to a specific instance, function, or string identifier.
 * @param {string | UIFunctionLike | unknown} instance - The instance, function, or string to scope the logger to
 * @return {Logger} Logger instance for the specified context
 * @memberOf module:lib/for-angular-common.module
 * @example
 * // Get logger for a class
 * const logger = getLogger(MyComponent);
 * logger.info('Component initialized');
 *
 * // Get logger with string identifier
 * const serviceLogger = getLogger('UserService');
 * serviceLogger.error('Operation failed', error);
 */
export function getLogger(instance: string | UIFunctionLike | unknown): Logger {
  return log.for(instance as string | UIFunctionLike);
}

/**
 * @description Escapes HTML-significant characters in a plain string.
 * @summary Replaces `&`, `<`, `>`, `"` and `'` with their HTML entities so untrusted text
 * (user search terms, file content) can be embedded in markup or `{0}`-style interpolations
 * destined for `[innerHTML]` bindings without executing. Shared by the list search subtitle,
 * the empty-state subtitle interpolation and the file-upload preview modal.
 *
 * @param {unknown} value - The value to convert to text and escape.
 * @return {string} The escaped text.
 * @function escapeHtml
 * @memberOf module:lib/shared/helpers
 */
export function escapeHtml(value: unknown): string {
  return `${value}`.replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] as string
  );
}

/**
 * @description Checks whether a value can be accessed as a string-keyed object.
 * @summary Arrays also satisfy this runtime object check; no prototype or own-property validation is performed.
 * @param value - Value to inspect.
 * @returns Whether `value` is a non-null object.
 * @function isObject
 * @memberOf module:lib/shared/helpers
 */
export const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/**
 * @description Reads a property from an unknown object-like value.
 * @summary Returns `undefined` when the source is not an object or the property is nullish;
 * otherwise returns the property unchanged without validating or cloning it.
 * @param source - Object-like value to read.
 * @param key - Property name to read.
 * @returns Property value, or `undefined` when unavailable.
 * @function getInObject
 * @memberOf module:lib/shared/helpers
 */
export const getInObject = (source: unknown, key: string): unknown | undefined => {
  if (!isObject(source)) return undefined;
  const value = source[key];
  return value ?? undefined;
};

/**
 * @description Reads the resolved hidden flag from definition properties.
 * @summary Evaluates `props.visibility.hidden === true` without inspecting authored `props.hidden`.
 * @param {Record<string, unknown> | undefined} props - Definition properties object.
 * @return {boolean} `true` when `props.visibility.hidden` is `true`, otherwise `false`.
 * @function isDefinitionVisibilityHidden
 * @memberOf module:lib/shared/helpers
 */
export function isDefinitionVisibilityHidden(props: Record<string, unknown> | undefined): boolean {
  return (props?.['visibility'] as Record<string, unknown> | undefined)?.['hidden'] === true;
}

/**
 * @description Result of evaluating resolved visibility and `includeHidden` inheritance for a definition node.
 * @interface IDefinitionVisibility
 * @memberOf module:lib/shared/helpers
 */
export interface IDefinitionVisibility {
  /** @description Whether the definition is denied by a render/show gate. */
  renderDenied: boolean;
  /** @description Whether the definition (or an ancestor) is hidden by `props.visibility.hidden === true`. */
  isBooleanHidden: boolean;
  /** @description Whether `includeHidden` is active on the node or inherited from its context. */
  includeHidden: boolean;
  /** @description Whether the node should be omitted from rendering, forms and layout. */
  shouldSkip: boolean;
  /** @description Whether the node should be rendered visually hidden (`visibility.hidden === true` with `includeHidden === true`). */
  shouldRenderHidden: boolean;
}

/**
 * @description Resolves visibility and `includeHidden` opt-in for a definition node.
 * @summary Shared by the rendering engine and child-rendering components (`layout`, `crud-form`,
 * `fieldset`, `crud-wizard`, `table`) so nodes rendered without `materializeDefinition` follow
 * the exact same visibility table. Reads only `props.visibility.hidden === true`, never authored
 * `props.hidden` (`@decaf-ts/ui-decorators` 1.5.0 strips it from engine output).
 * @param {Record<string, unknown> | undefined} definition - Definition node (or object carrying `props` and `renderSatisfied`).
 * @param {Object} [context] - Inherited visibility context from an ancestor or session.
 * @param {boolean} [context.inheritedHidden=false] - Whether an ancestor is hidden.
 * @param {boolean} [context.inheritedIncludeHidden=false] - Whether an ancestor or session globals sets `includeHidden: true`.
 * @param {string} [context.operation] - Active CRUD operation context (unused by consumer visibility; kept for signature compatibility).
 * @return {IDefinitionVisibility} Resolved visibility flags.
 * @function resolveDefinitionVisibility
 * @memberOf module:lib/shared/helpers
 */
export function resolveDefinitionVisibility(
  definition: Record<string, unknown> | undefined,
  context: {
    inheritedHidden?: boolean;
    inheritedIncludeHidden?: boolean;
    operation?: string;
  } = {}
): IDefinitionVisibility {
  const props = (definition?.['props'] as Record<string, unknown> | undefined) ?? {};
  const renderDenied = definition?.['renderSatisfied'] === false;
  const includeHidden = Boolean(context.inheritedIncludeHidden) || props['includeHidden'] === true;
  const isBooleanHidden = Boolean(context.inheritedHidden) || isDefinitionVisibilityHidden(props);
  return {
    renderDenied,
    isBooleanHidden,
    includeHidden,
    shouldSkip: renderDenied || (isBooleanHidden && !includeHidden),
    shouldRenderHidden: !renderDenied && isBooleanHidden && includeHidden,
  };
}

/**
 * @description Resolves the gap of a form component's own layout grid.
 * @summary Returns the value when it is one of `FormLayoutGaps`. The grid vocabulary of
 * `LayoutGridGaps` is accepted too, with its grid meaning: `collapse` resolves to `none` and the
 * empty `LayoutGridGaps.none` (no modifier class) to `default`. Anything else (unset, or e.g. a
 * breakpoint name declared as `gap` on a model) resolves to {@link FORM_LAYOUT_GAP} (`medium`).
 * @param {unknown} value - The `gap` input, or the `gap` model prop when the input is unset.
 * @return {FormLayoutGap} A valid form gap.
 * @function resolveFormLayoutGap
 * @memberOf module:lib/shared/helpers
 */
export function resolveFormLayoutGap(value: unknown): FormLayoutGap {
  if (value === LayoutGridGaps.collapse) return FormLayoutGaps.none;
  if (value === LayoutGridGaps.none) return FormLayoutGaps.default;
  return (Object.values(FormLayoutGaps) as unknown[]).includes(value) ? (value as FormLayoutGap) : FORM_LAYOUT_GAP;
}

/**
 * @description Merges a partial theme override over a base theme, one level deep.
 * @summary Returns a new object; every top-level key absent from `override` (or set to
 * `undefined`) keeps the base value. When both the base and override values for a key are plain
 * objects, they are merged one level (a nested map keeps its sibling keys); any other value
 * replaces the base value. Neither argument is mutated.
 * @template T - Theme object type.
 * @param {T} base - Base theme object (never mutated).
 * @param {Partial<T>} [override] - Optional partial theme override.
 * @return {T} A new theme object with the override applied.
 * @function mergeTheme
 * @memberOf module:lib/shared/helpers
 */
export type ThemeOverride<T extends object> = {
  [K in keyof T]?: T[K] extends object ? Partial<T[K]> : T[K];
};

/**
 * @description One-level partial override shape accepted by {@link mergeTheme}.
 * @summary Scalar keys keep the base type; object keys accept a partial of the nested map.
 * @typeDef ThemeOverride
 * @memberOf module:lib/shared/helpers
 */
export function mergeTheme<T extends object>(base: T, override?: ThemeOverride<T>): T {
  const merged: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  if (!override) return merged as T;
  for (const [key, value] of Object.entries(override)) {
    if (value === undefined) continue;
    const baseValue = merged[key];
    merged[key] =
      isObject(value) &&
      !Array.isArray(value) &&
      isObject(baseValue) &&
      !Array.isArray(baseValue)
        ? { ...baseValue, ...value }
        : value;
  }
  return merged as T;
}
