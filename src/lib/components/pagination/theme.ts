/**
 * @module lib/components/pagination/theme
 * @description Theme of the pagination component.
 * @summary Holds the template class slots consumed by {@link DcfPaginationComponent}: the
 * full-width wrapper, the translated resume line, the pager row, the previous/next nav states
 * and the page-number text span.
 */

/**
 * @description Class map describing the visual contract of the pagination component.
 * @summary Every slot is a plain class string or a state record; the `nav` record keys on the
 * chevron direction, applied only while the component renders in nav-only (disabled) mode.
 * @property {string} width - Full-width wrapper of the whole pagination block.
 * @property {string} resume - Translated "showing X of Y" resume line.
 * @property {string} pagination - Pager row carrying the page entries and chevrons; the
 * `dcf-bookmark-pagination` variant is appended through the template's
 * `[class.dcf-bookmark-pagination]` binding.
 * @property {Readonly<Record<'next' | 'prev', string>>} nav - Previous/next chevron classes,
 * applied through the template's `isDisabled()` ternary (an empty string otherwise).
 * @property {string} pageItem - Text span inside a page-number entry.
 * @interface IPaginationTheme
 * @memberOf module:lib/components/pagination/theme
 */
export interface IPaginationTheme {
  readonly width: string;
  readonly resume: string;
  readonly pagination: string;
  readonly nav: Readonly<Record<'next' | 'prev', string>>;
  readonly pageItem: string;
}

/**
 * @description Theme of the pagination component.
 * @summary Written with `as const satisfies IPaginationTheme`: the `nav` map keys on a closed
 * union, so the compiler forces every member to be covered while the literal class strings
 * survive.
 * @const paginationTheme
 * @type {IPaginationTheme}
 * @memberOf module:lib/components/pagination/theme
 */
export const paginationTheme = {
  width: 'dcf-width-1-1',
  resume: 'dcf-pagination-resume',
  pagination: 'dcf-pagination dcf-flex-center',
  nav: {
    prev: 'dcf-nav dcf-nav-prev',
    next: 'dcf-nav dcf-nav-next',
  },
  pageItem: 'page-item',
} as const satisfies IPaginationTheme;
