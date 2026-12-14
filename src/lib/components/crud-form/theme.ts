/**
 * @module lib/components/crud-form/theme
 * @description Theme of the crud form component.
 * @summary Holds the template class slots consumed by {@link DcfCrudFormComponent}: the button
 * bar grid of each rendering branch, keyed by its horizontal alignment.
 */

import type { FormLayoutGap } from '../../shared/types';

/**
 * @description Class map describing the visual contract of the crud form component.
 * @summary The `buttonsGrid` string carries the shared grid classes of the button bar, always
 * right-aligned across every rendering branch (create, update, read and delete).
 * @property {string} buttonsGrid - Button bar of the form, right-aligned in every branch.
 * @property {string} helperText - Helper text rendered under the form content.
 * @property {string} layoutGrid - Marker hooks of each row grid of the form's own layout.
 * @property {Readonly<Record<FormLayoutGap, string>>} layoutRowGap - Row gap between wrapped fields
 * of the component's own layout grid, one entry per `gap` value: it follows the grid.scss gutter
 * (`default` also takes its 1200px step, `none` has no row gap). Never reaches a nested grid.
 * @interface ICrudFormTheme
 * @memberOf module:lib/components/crud-form/theme
 */
export interface ICrudFormTheme {
  /** @description Button bar classes, right-aligned in every form branch. */
  readonly buttonsGrid: string;
  /** @description Text classes used for the helper message beneath the form content. */
  readonly helperText: string;
  /** @description Marker hooks of each row grid of the form's own layout. */
  readonly layoutGrid: string;
  /** @description Row gap between wrapped fields of the own layout grid, per `gap` value. */
  readonly layoutRowGap: Readonly<Record<FormLayoutGap, string>>;
}

/**
 * @description Theme of the crud form component.
 * @summary Written with `as const satisfies`: the literal class strings survive while the
 * compiler holds the object to the interface shape.
 * @const crudFormTheme
 * @type {ICrudFormTheme}
 * @memberOf module:lib/components/crud-form/theme
 */
export const crudFormTheme = {
  buttonsGrid: 'dcf-buttons-grid dcf-grid dcf-grid-small dcf-flex dcf-flex-right',
  helperText: 'text-xs text-gray-500 dark:text-gray-400',
  layoutGrid: 'dcf-crud-form-grid dcf-grid-nested',
  layoutRowGap: {
    default: 'gap-y-6 min-[1200px]:gap-y-8',
    small: 'gap-y-3',
    medium: 'gap-y-6',
    large: 'gap-y-8',
    none: '',
  },
} as const satisfies ICrudFormTheme;

/**
 * @description Base class applied to the crud form root element, always rendered.
 * @summary Caller classes provided through the inherited `className` input are appended to this
 * slot, mirroring the list component contract. The root wraps every rendering branch (the card,
 * the fullscreen container and the read/delete section), so `className` stays present in every
 * operation and layout. Child fields never receive the caller class.
 * @const CrudFormComponentClass
 * @memberOf module:lib/components/crud-form/theme
 */
export const CrudFormComponentClass = 'dcf-crud-form-component';
