/**
 * @module module:storyboard/components/storyboard-tutorial/storyboard-tutorial.dom.spec
 * @description Unit spec for the fail-safe storyboard tutorial selector helpers.
 * @summary Covers invalid-selector degradation for querySelectorAll/querySelector/closest and the
 * CSS syntax/universal-selector probes used by serialization validation.
 */

import {
  containsUniversalSelector,
  isValidCssSelector,
  safeClosest,
  safeQuerySelector,
  safeQuerySelectorAll,
} from './storyboard-tutorial.dom';

describe('storyboard tutorial DOM helpers', () => {
  const invalidSelectors = ['', '   ', '[', '##', '>', ':not('];

  it('returns empty/null/false for malformed selectors without throwing', () => {
    const target = document.createElement('button');
    target.id = 'dom-helper-target';
    target.className = 'dom-helper-class';
    document.body.appendChild(target);
    try {
      for (const selector of invalidSelectors) {
        expect(safeQuerySelectorAll(document, selector)).toEqual([]);
        expect(safeQuerySelector(document, selector)).toBeNull();
        expect(safeClosest(target, selector)).toBe(false);
      }
    } finally {
      target.remove();
    }
  });

  it('resolves valid selectors and closest matches', () => {
    const parent = document.createElement('div');
    parent.id = 'dom-helper-parent';
    const child = document.createElement('span');
    child.className = 'dom-helper-child';
    parent.appendChild(child);
    document.body.appendChild(parent);
    try {
      expect(safeQuerySelectorAll(document, '.dom-helper-child')).toEqual([child]);
      expect(safeQuerySelector(document, '#dom-helper-parent')).toBe(parent);
      expect(safeClosest(child, '#dom-helper-parent')).toBe(true);
      expect(safeClosest(child, '.dom-helper-missing')).toBe(false);
    } finally {
      parent.remove();
    }
  });

  it('probes CSS selector syntax and universal selectors safely', () => {
    for (const selector of invalidSelectors) {
      expect(isValidCssSelector(selector)).toBe(false);
    }
    expect(isValidCssSelector('#valid')).toBe(true);
    expect(isValidCssSelector('[class*="allowed"]')).toBe(true);
    expect(containsUniversalSelector('*')).toBe(true);
    expect(containsUniversalSelector('div *')).toBe(true);
    expect(containsUniversalSelector(':is(*)')).toBe(true);
    expect(containsUniversalSelector('[class*="allowed"]')).toBe(false);
  });
});
