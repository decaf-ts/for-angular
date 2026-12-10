/**
 * @module code-editor/components/code-editor/theme
 * @description Theme contract for the code editor component.
 * @summary Holds the editor mode and Tailwind class slots rendered by
 * {@link DcfCodeEditorComponent}.
 */

/**
 * @description Editing surface offered by the code editor.
 * @summary `code` enables JavaScript diagnostics and line gutters; `formula` is
 * a compact expression editor without those code-oriented controls.
 * @typedef {'formula' | 'code'} CodeEditorMode
 * @memberOf module:code-editor/components/code-editor/theme
 */
export type CodeEditorMode = 'formula' | 'code';

/**
 * @description Class map describing the visual contract of the code editor.
 * @summary Each slot is applied through the template. CodeMirror's generated
 * internal elements are styled separately in the component stylesheet.
 * @property {string} host - Classes for the CodeMirror mount element in code and formula modes.
 * @property {string} hostSized - Default height classes applied to the mount element in code mode only; they read `--code-editor-height` and `--code-editor-min-height`, falling back to 160px.
 * @property {string} hostFormula - Additional classes applied to the mount element in formula mode.
 * @property {string} fallback - Classes for the native textarea shown if CodeMirror cannot load.
 * @property {string} fallbackFormula - Additional classes that make the fallback textarea content-sized in formula mode.
 * @interface ICodeEditorTheme
 * @memberOf module:code-editor/components/code-editor/theme
 */
export interface ICodeEditorTheme {
  readonly host: string;
  readonly hostSized: string;
  readonly hostFormula: string;
  readonly fallback: string;
  readonly fallbackFormula: string;
}

/**
 * @description Theme of the code editor component.
 * @summary `as const satisfies` preserves literal class strings while checking
 * that every rendered slot is present.
 * @const codeEditorTheme
 * @type {ICodeEditorTheme}
 * @memberOf module:code-editor/components/code-editor/theme
 */
export const codeEditorTheme = {
  host: 'dcf-code-editor-host block w-full resize-y overflow-hidden rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900',
  hostSized: 'h-[var(--code-editor-height,160px)] min-h-[var(--code-editor-min-height,160px)]',
  hostFormula: 'dcf-code-editor-host--formula h-auto min-h-7 max-h-30 resize-none',
  fallback:
    'dcf-code-editor-fallback block w-full rounded-lg border border-gray-200 bg-white px-3 py-2 font-mono text-sm text-gray-900 placeholder:text-gray-500 focus-visible:outline-2 focus-visible:outline-primary dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-400',
  fallbackFormula: 'field-sizing-content',
} as const satisfies ICodeEditorTheme;
