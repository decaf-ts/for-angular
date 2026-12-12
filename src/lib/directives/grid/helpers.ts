/**
 * @module lib/directives/grid/helpers
 * @description Pure helpers ported from UIkit's grid `Margin` behaviour.
 * @summary Exposes {@link getRows}, the offset-based row grouping, plus the module-local
 * visibility, offset and computed-style helpers it reads. Nothing here touches Angular; the
 * helpers stay unit-testable with plain metric stubs.
 */
import type { IGridOffset, IGridRowItem } from './interfaces';

/**
 * @description UIKit's `getRows` (grid.js:4290), ported verbatim as a pure function so it stays
 * unit-testable without real layout: groups visible children into rows by comparing offsets, with
 * a 1px tolerance, sorting each row left-to-right by insertion position. When sibling
 * `offsetParent`s differ, offsets are normalised through the offsetParent chain
 * ({@link offsetPosition}) before comparison.
 * @param {T[]} elements - Direct grid children as metric objects; real `HTMLElement`s satisfy
 * {@link IGridRowItem} structurally.
 * @return {T[][]} One array of children per visual row, first row at index `0`; children that
 * fail {@link isVisible} are omitted. Always returns at least one (possibly empty) row.
 * @function getRows
 * @memberOf module:lib/directives/grid/helpers
 */
export function getRows<T extends IGridRowItem>(elements: T[]): T[][] {
  const sorted: T[][] = [[]];
  // UIKit: sibling offsetParents differ → resolve offsets through the offsetParent chain.
  const withOffset = elements.some((el, i) => i && elements[i - 1].offsetParent !== el.offsetParent);
  for (const el of elements) {
    if (!isVisible(el)) {
      continue;
    }
    const offset = getOffset(el, withOffset);
    for (let i = sorted.length - 1; i >= 0; i--) {
      const current = sorted[i];
      if (!current[0]) {
        current.push(el);
        break;
      }
      const offsetCurrent = getOffset(current[0], withOffset);
      if (offset.top >= offsetCurrent.bottom - 1 && offset.top !== offsetCurrent.top) {
        sorted.splice(i + 1, 0, [el]);
        break;
      }
      if (offset.bottom - 1 > offsetCurrent.top || offset.top === offsetCurrent.top) {
        let j = current.length - 1;
        for (; j >= 0; j--) {
          const offsetCurrent2 = getOffset(current[j], withOffset);
          if (offset.left >= offsetCurrent2.left) {
            break;
          }
        }
        current.splice(j + 1, 0, el);
        break;
      }
      if (i === 0) {
        sorted.unshift([el]);
        break;
      }
    }
  }
  return sorted;
}

/**
 * @description UIKit visibility check: `Element.checkVisibility` when the platform provides it,
 * else the offset/rects fallback. Test stubs that are not real elements fall through to the
 * fallback through their `offsetWidth`/`offsetHeight` fields.
 * @param {IGridRowItem} element - Candidate grid child.
 * @return {boolean} `true` when the element contributes to a visual row.
 */
function isVisible(element: IGridRowItem): boolean {
  const node = element as IGridRowItem & Partial<Pick<Element, 'checkVisibility' | 'getClientRects'>>;
  if (typeof node.checkVisibility === 'function') {
    return node.checkVisibility();
  }
  const rects = node.getClientRects?.().length ?? 0;
  return !!(element.offsetWidth || element.offsetHeight || rects);
}

/**
 * @description UIKit `getOffset`: reads the child's offsets, resolving them through the
 * offsetParent chain when sibling offset parents differ (`offset === true`).
 * @param {IGridRowItem} element - Grid child.
 * @param {boolean} offset - Whether to normalise through the offsetParent chain.
 * @return {IGridOffset} Top/left/bottom box of the child in comparable coordinates.
 */
function getOffset(element: IGridRowItem, offset = false): IGridOffset {
  let { offsetTop, offsetLeft } = element;
  if (offset) {
    [offsetTop, offsetLeft] = offsetPosition(element);
  }
  return { top: offsetTop, left: offsetLeft, bottom: offsetTop + element.offsetHeight };
}

/**
 * @description UIKit `offsetPosition`: absolute offset of the element relative to the tip of its
 * `offsetParent` chain, summing each ancestor's offsets and border widths. Border widths and the
 * `position: fixed` short-circuit need real elements; test stubs yield `0`/skip instead.
 * @param {IGridRowItem} element - Grid child.
 * @return {[number, number]} Absolute `[top, left]` offsets.
 */
function offsetPosition(element: IGridRowItem): [number, number] {
  let [top, left] = [element.offsetTop, element.offsetLeft];
  let parent = element.offsetParent as (IGridRowItem & object) | null;
  while (parent) {
    top += parent.offsetTop + cssBorder(parent, 'borderTopWidth');
    left += parent.offsetLeft + cssBorder(parent, 'borderLeftWidth');
    if (computedStyle(parent)?.position === 'fixed') {
      top += window.scrollY;
      left += window.scrollX;
      return [top, left];
    }
    parent = parent.offsetParent as (IGridRowItem & object) | null;
  }
  return [top, left];
}

/**
 * @description Computed style of a real `Element`, or `undefined` for plain test stubs and
 * non-browser environments without `getComputedStyle`.
 * @param {IGridRowItem} element - Grid child or offsetParent chain member.
 * @return {CSSStyleDeclaration | undefined} Computed style when readable.
 */
function computedStyle(element: IGridRowItem): CSSStyleDeclaration | undefined {
  return element instanceof Element && typeof getComputedStyle === 'function'
    ? getComputedStyle(element)
    : undefined;
}

/**
 * @description Reads one border width from the computed style; anything that is not a real
 * `Element` (test stubs) yields `0` so the offsetParent-chain walk degrades to plain offsets.
 * @param {IGridRowItem} element - OffsetParent chain member.
 * @param {'borderTopWidth' | 'borderLeftWidth'} property - Border width to read.
 * @return {number} Parsed border width in px, `0` when unreadable.
 */
function cssBorder(element: IGridRowItem, property: 'borderTopWidth' | 'borderLeftWidth'): number {
  const style = computedStyle(element);
  return style ? toFloat(style[property]) : 0;
}

/**
 * @description UIKit `toFloat`: parses a CSS length string; unparsable input becomes `0`.
 * @param {string} value - CSS length string (e.g. `'12px'`).
 * @return {number} Parsed value, `0` when missing or unparsable.
 */
function toFloat(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}
