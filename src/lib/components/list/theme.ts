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
