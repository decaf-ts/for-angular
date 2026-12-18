/**
 * @module lib/components/list/list-item/theme
 * @description Resolved text positions and popover element types for the list item component.
 * @summary Holds the resolved-position contract and the Ionic popover element structural type
 * consumed by {@link DcfListItemComponent} at `lib/components/list/list-item`.
 */

/**
 * @description The text positions a list item can render.
 * @summary Keys mirror the shared `ListItemPositions` contract resolved from a record through a
 * mapper or straight from the mapped entry.
 * @typedef IListItemResolved
 * @memberOf module:lib/components/list/list-item/theme
 */
export interface IListItemResolved {
  uid: string | number | undefined;
  title: string | undefined;
  description: string | undefined;
  info: string | undefined;
  subinfo: string | undefined;
}

/**
 * @description Structural type for the actions popover element reference.
 * @summary Ionic 9 does not export `HTMLIonPopoverElement` from the package root; the needed
 * surface is the imperative `present()` and `dismiss()` calls, the triggering `event` assignment
 * and the `isOpen` flag cleared when the item is destroyed.
 * @typedef PopoverElement
 * @memberOf module:lib/components/list/list-item/theme
 */
export type PopoverElement = HTMLElement & {
  dismiss(): Promise<boolean>;
  present(): Promise<void>;
  event?: Event;
  isOpen?: boolean;
};


/**
 * @description Class map of the list item component.
 * @summary Exposes the list item root class as a theme slot.
 * @interface IListItemTheme
 * @memberOf module:lib/components/list/list-item/theme
 */
export interface IListItemTheme {
  readonly base: string;
}

/**
 * @description Default theme of the list item component.
 * @const listItemTheme
 * @type {IListItemTheme}
 * @memberOf module:lib/components/list/list-item/theme
 */
export const listItemTheme: IListItemTheme = {
  base: 'dcf-list-item',
};
