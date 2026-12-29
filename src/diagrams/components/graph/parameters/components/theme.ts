/**
 * @module diagrams/components/graph/parameters/components/theme
 * @description Theme class map and types of the schema-driven graph parameter renderers.
 */

/**
 * @description Visual tone of a notice parameter banner.
 * @summary Keys the tinted banner palette of {@link graphParameterTheme.noticeTone}.
 * @typeDef GraphParameterNoticeTone
 * @memberOf module:diagrams/components/graph/parameters/components/theme
 */
export type GraphParameterNoticeTone = 'info' | 'success' | 'warning' | 'error';

/**
 * @description Class map shared by the schema-driven parameter renderers.
 * @summary Every slot is a Tailwind utility string. Light and dark palettes are expressed through
 * `dark:` utilities driven by `html.dcf-palette-dark`; the renderers carry no stylesheet. Fields
 * are roomy kit controls stacked below a small field caption (n8n form look); notice banners use
 * tinted status surfaces.
 * @property {string} fieldRoot - Parameter field column: caption, control, description and error.
 * @property {string} fieldControl - Host of the dynamically mounted renderer.
 * @property {string} fieldDescription - Muted description line below the control.
 * @property {string} notice - Base class of a rendered notice banner.
 * @property {Readonly<Record<GraphParameterNoticeTone, string>>} noticeTone - Tinted palette per
 * notice tone.
 * @property {string} collection - Collection renderer stack.
 * @property {string} collectionItem - One collection row: nested fields plus its remove action.
 * @property {string} collectionFields - Nested field column of a collection row.
 * @property {string} object - Object renderer stack of nested property fields.
 * @property {string} resourceLocator - Resource locator row: mode select plus value input.
 * @property {string} resourceLocatorMode - Width host of the locator mode select.
 * @property {string} resourceLocatorValue - Flexible value input host of the resource locator.
 * @interface IGraphParameterTheme
 * @memberOf module:diagrams/components/graph/parameters/components/theme
 */
export interface IGraphParameterTheme {
  readonly fieldRoot: string;
  readonly fieldControl: string;
  readonly fieldDescription: string;
  readonly notice: string;
  readonly noticeTone: Readonly<Record<GraphParameterNoticeTone, string>>;
  readonly collection: string;
  readonly collectionItem: string;
  readonly collectionFields: string;
  readonly object: string;
  readonly resourceLocator: string;
  readonly resourceLocatorMode: string;
  readonly resourceLocatorValue: string;
}

/**
 * @description Tailwind class strings used by the schema-driven parameter renderers.
 * @const graphParameterTheme
 * @type {IGraphParameterTheme}
 * @memberOf module:diagrams/components/graph/parameters/components/theme
 */
export const graphParameterTheme = {
  fieldRoot: 'flex flex-col gap-1.5',
  fieldControl: 'min-w-0',
  fieldDescription: 'm-0 text-xs leading-5 text-gray-500 dark:text-gray-400',
  notice: 'rounded-lg border px-3 py-2 text-xs leading-5',
  noticeTone: {
    info: 'border-secondary-light-200 bg-secondary-light-50 text-secondary-light-700 dark:border-secondary-light-500/40 dark:bg-secondary-light-500/15 dark:text-secondary-light-400',
    success: 'border-success-200 bg-success-50 text-success-700 dark:border-success-500/40 dark:bg-success-500/15 dark:text-success-400',
    warning: 'border-warning-300 bg-warning-50 text-warning-800 dark:border-warning-500/40 dark:bg-warning-500/15 dark:text-warning-300',
    error: 'border-error-300 bg-error-50 text-error-700 dark:border-error-500/40 dark:bg-error-500/15 dark:text-error-400',
  },
  collection: 'flex flex-col gap-2',
  collectionItem: 'flex items-start gap-2 rounded-lg border border-gray-200 p-2 dark:border-gray-700',
  collectionFields: 'flex min-w-0 flex-1 flex-col gap-2',
  object: 'flex flex-col gap-2',
  resourceLocator: 'flex flex-wrap items-start gap-2',
  resourceLocatorMode: 'w-32 shrink-0',
  resourceLocatorValue: 'min-w-40 flex-1',
} as const satisfies IGraphParameterTheme;
