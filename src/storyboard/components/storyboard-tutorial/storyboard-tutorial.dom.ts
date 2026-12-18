/**
 * @module module:storyboard/components/storyboard-tutorial/storyboard-tutorial.dom
 * @description Fail-safe DOM selector helpers for the storyboard tutorial.
 * @summary Centralizes selector lookups so malformed runtime selectors never throw
 * `DOMException` out of rendering, event handling or focus strategies, and exposes
 * the syntax probe used by serialization validation. Every lookup catches selector
 * errors and degrades to an empty list, `null` or `false`; no code is evaluated.
 */

/**
 * @description Returns every element matching a selector, degrading to an empty
 * list when the selector is empty or syntactically invalid.
 * @param root the document or element to query.
 * @param selector the CSS selector to match.
 * @returns matching elements, or an empty array when the selector cannot be used.
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.dom
 */
export function safeQuerySelectorAll(root: ParentNode, selector: string): Element[] {
  if (typeof selector !== 'string' || !selector.trim()) return [];
  try {
    return Array.from(root.querySelectorAll(selector));
  } catch {
    return [];
  }
}

/**
 * @description Returns the first element matching a selector, degrading to `null`
 * when the selector is empty or syntactically invalid.
 * @param root the document or element to query.
 * @param selector the CSS selector to match.
 * @returns the first matching element, or `null`.
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.dom
 */
export function safeQuerySelector(root: ParentNode, selector: string): Element | null {
  if (typeof selector !== 'string' || !selector.trim()) return null;
  try {
    return root.querySelector(selector);
  } catch {
    return null;
  }
}

/**
 * @description Checks whether an element or one of its ancestors matches a
 * selector, degrading to `false` when the selector is empty or syntactically invalid.
 * @param element the element to test.
 * @param selector the CSS selector to match.
 * @returns `true` when the element or an ancestor matches; otherwise `false`.
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.dom
 */
export function safeClosest(element: Element | null | undefined, selector: string): boolean {
  if (!element || typeof element.closest !== 'function') return false;
  if (typeof selector !== 'string' || !selector.trim()) return false;
  try {
    return !!element.closest(selector);
  } catch {
    return false;
  }
}

/**
 * @description Checks whether a selector contains a universal selector token
 * (for example `*`, `div *` or `:is(*)`) without rejecting attribute substring
 * operators such as `[class*="value"]`.
 * @param selector the CSS selector to inspect.
 * @returns `true` when the selector contains a universal selector.
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.dom
 */
export function containsUniversalSelector(selector: string): boolean {
  return typeof selector === 'string' && /(^|[\s>+~,(])\*/.test(selector);
}

/**
 * @description Probes whether a selector is syntactically valid CSS without
 * evaluating code. Uses the DOM parser when available and a conservative balanced
 * syntax fallback in non-DOM environments.
 * @param selector the CSS selector to validate.
 * @returns `true` when the selector is non-empty and syntactically valid.
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.dom
 */
export function isValidCssSelector(selector: string): boolean {
  if (typeof selector !== 'string' || !selector.trim()) return false;
  if (!hasBalancedSelectorSyntax(selector)) return false;
  const document = (globalThis as { document?: Document }).document;
  if (document && typeof document.createDocumentFragment === 'function') {
    try {
      document.createDocumentFragment().querySelector(selector);
      return true;
    } catch {
      return false;
    }
  }
  return true;
}

function hasBalancedSelectorSyntax(selector: string): boolean {
  const stack: string[] = [];
  let quote: string | null = null;
  let escaped = false;
  for (const character of selector) {
    if (escaped) {
      escaped = false;
      continue;
    }
    if (character === '\\') {
      escaped = true;
      continue;
    }
    if (quote) {
      if (character === quote) quote = null;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      continue;
    }
    if (character === '[' || character === '(') {
      stack.push(character);
      continue;
    }
    if (character === ']' || character === ')') {
      const open = stack.pop();
      if ((character === ']' && open !== '[') || (character === ')' && open !== '(')) return false;
    }
  }
  if (quote || stack.length) return false;
  const trimmed = selector.trim();
  return !!trimmed && !/[>+~,]$/.test(trimmed) && !/^[>+~,]/.test(trimmed);
}
