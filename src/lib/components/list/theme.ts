/**
 * @module lib/components/list/theme
 * @description List rendering metadata type for the list component.
 * @summary Holds the metadata contract derived from a decorated model and consumed by the list
 * renderer helpers at `lib/components/list`.
 */

import { MapperLike } from '../../shared/types';

/**
 * @description List rendering metadata derived from a decorated model.
 * @typedef {Object} IListMetadata
 * @property {string} tag - Registered selector of the list item renderer.
 * @property {MapperLike} mapper - Mapping from list positions to record fields or parser entries.
 * @memberOf module:lib/components/list/theme
 */
export interface IListMetadata {
  /** @description Registered tag for the component used to render each list item. */
  tag: string;
  /** @description Mapping rules used to populate list item renderer inputs. */
  mapper: MapperLike;
}

/**
 * @description Base class applied to the list root element, always rendered.
 * @summary Caller classes provided through the inherited `className` input are appended to this
 * slot, mirroring the card and container component contract. The root wraps the whole list
 * template (refresher, actions, rows/pager and skeleton/empty states), so `className` stays
 * present while the list is empty or loading. The rows wrapper inside it carries the static
 * `dcf-list-rows` hook instead.
 * @const ListComponentClass
 * @memberOf module:lib/components/list/theme
 */
export const ListComponentClass = 'dcf-list-component';


/**
 * @description Class map of the list component.
 * @summary Exposes the list root class as a theme slot so consumers can override it through the `theme` input.
 * @interface IListTheme
 * @memberOf module:lib/components/list/theme
 */
export interface IListTheme {
  readonly base: string;
}

/**
 * @description Default theme of the list component.
 * @const listTheme
 * @type {IListTheme}
 * @memberOf module:lib/components/list/theme
 */
export const listTheme: IListTheme = {
  base: ListComponentClass,
};
