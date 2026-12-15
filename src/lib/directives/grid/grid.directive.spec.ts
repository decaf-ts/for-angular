/**
 * @module lib/directives/grid/grid.directive.spec
 * @description Unit tests for `DcfGridDirective`: the pure `getRows` grouping over plain metric
 * stubs (jsdom has no real layout, so offsetTop is always 0 in DOM-based checks), TestBed smoke
 * tests for the base-class addition, row-class toggling and clean observer teardown, and the host
 * guard that keeps the directive inert on library hosts that already own their row classes.
 */
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FIRST_COLUMN_CLASS, GRID_CLASS, GRID_MARGIN_CLASS, GRID_SKIP_SELECTORS } from './constants';
import { DcfGridDirective } from './grid.directive';
import { getRows } from './helpers';
import type { IGridRowItem } from './interfaces';

/**
 * @description Builds a plain metric stub for `getRows`: no real DOM, just the fields the
 * algorithm reads. A stub is invisible when `height` and `width` are both `0`.
 * @param {number} top - `offsetTop` of the stub.
 * @param {number} left - `offsetLeft` of the stub.
 * @param {number} height - `offsetHeight` of the stub.
 * @param {number} width - `offsetWidth` of the stub; defaults to `10` for visible stubs.
 * @param {object | null} parent - Fake `offsetParent` reference compared by identity.
 * @return {IGridRowItem} Metric stub.
 */
function stub(top: number, left: number, height: number, width = 10, parent: object | null = null): IGridRowItem {
  return { offsetTop: top, offsetLeft: left, offsetHeight: height, offsetWidth: width, offsetParent: parent };
}

@Component({
  template: `<div dcf-grid>
    <div class="cell one"></div>
    <div class="cell two"></div>
  </div>`,
  imports: [DcfGridDirective],
})
class GridHostComponent {}

@Component({
  template: `<div class="dcf-grid"><div class="cell one"></div></div>`,
  imports: [DcfGridDirective],
})
class GridClassHostComponent {}

@Component({
  template: `<ngx-decaf-grid class="dcf-grid"
    ><div class="cell one"></div>
    <div class="cell two"></div
  ></ngx-decaf-grid>`,
  imports: [DcfGridDirective],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
class GridSkipHostComponent {}

/** @description Resolves on the next animation frame, after any frame the directive scheduled first. */
function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

/**
 * @description Makes the fixture's grid cells measurable for the jsdom visibility fallback, since
 * jsdom computes no layout and reports `offsetHeight`/`offsetWidth` as `0`.
 * @param {HTMLElement[]} cells - Grid cells of the fixture.
 * @return {void}
 */
function makeCellsMeasurable(cells: HTMLElement[]): void {
  for (const cell of cells) {
    Object.defineProperty(cell, 'offsetHeight', { value: 10 });
    Object.defineProperty(cell, 'offsetWidth', { value: 10 });
  }
}

describe('getRows', () => {
  it('groups same-top children into one row, sorted by left', () => {
    const b = stub(0, 100, 10);
    const c = stub(0, 200, 10);
    const a = stub(0, 0, 10);
    expect(getRows([b, c, a])).toEqual([[a, b, c]]);
  });

  it('starts a new row at the previous row bottom minus 1px tolerance', () => {
    const a = stub(0, 0, 50);
    const below = stub(60, 0, 50);
    const touching = stub(49, 0, 50);
    const overlapping = stub(48, 100, 50);
    expect(getRows([a, below])).toEqual([[a], [below]]);
    expect(getRows([a, touching])).toEqual([[a], [touching]]);
    expect(getRows([a, overlapping])).toEqual([[a, overlapping]]);
  });

  it('skips invisible children', () => {
    const a = stub(0, 0, 10);
    const hidden = stub(50, 0, 0, 0);
    const b = stub(50, 100, 10);
    expect(getRows([a, hidden, b])).toEqual([[a], [b]]);
  });

  it('returns one empty row for empty or all-invisible input', () => {
    expect(getRows([])).toEqual([[]]);
    expect(getRows([stub(0, 0, 0, 0)])).toEqual([[]]);
  });

  it('normalises offsets when sibling offsetParents differ', () => {
    const wrapper = stub(30, 20, 10);
    const a = stub(35, 0, 10, 10, null);
    const b = stub(5, 80, 10, 10, wrapper);
    // b's absolute offset is [5 + 30, 80 + 20] = [35, 100]: same row as a, sorted after it.
    expect(getRows([a, b])).toEqual([[a, b]]);
  });
});

describe('DcfGridDirective', () => {
  afterEach(() => {
    document.dir = '';
    vi.restoreAllMocks();
  });

  it('adds the dcf-grid class to an attribute-form host', () => {
    const fixture = TestBed.createComponent(GridHostComponent);
    fixture.detectChanges();
    const grid = fixture.nativeElement.querySelector('[dcf-grid]') as HTMLElement;
    expect(grid.classList.contains(GRID_CLASS)).toBe(true);
  });

  it('does not duplicate dcf-grid when the class form already carries it', () => {
    const fixture = TestBed.createComponent(GridClassHostComponent);
    fixture.detectChanges();
    const grid = fixture.nativeElement.querySelector('.dcf-grid') as HTMLElement;
    expect(grid.className.split(/\s+/).filter((name) => name === GRID_CLASS)).toHaveLength(1);
  });

  it('keeps a single-row grid margin-free and tags the first column (jsdom smoke)', async () => {
    const fixture = TestBed.createComponent(GridHostComponent);
    fixture.detectChanges();
    const grid = fixture.nativeElement.querySelector('[dcf-grid]') as HTMLElement;
    const cells = Array.from(grid.children) as HTMLElement[];
    makeCellsMeasurable(cells);
    await nextFrame();
    expect(cells.some((cell) => cell.classList.contains(GRID_MARGIN_CLASS))).toBe(false);
    expect(cells[0].classList.contains(FIRST_COLUMN_CLASS)).toBe(true);
    expect(cells[1].classList.contains(FIRST_COLUMN_CLASS)).toBe(false);
  });

  it('tags the last child as first column when document.dir is rtl', async () => {
    document.dir = 'rtl';
    const fixture = TestBed.createComponent(GridHostComponent);
    fixture.detectChanges();
    const grid = fixture.nativeElement.querySelector('[dcf-grid]') as HTMLElement;
    const cells = Array.from(grid.children) as HTMLElement[];
    makeCellsMeasurable(cells);
    await nextFrame();
    expect(cells[0].classList.contains(FIRST_COLUMN_CLASS)).toBe(false);
    expect(cells[1].classList.contains(FIRST_COLUMN_CLASS)).toBe(true);
  });

  it('disconnects its observers on destroy', async () => {
    const disconnectSpy = vi.spyOn(MutationObserver.prototype, 'disconnect');
    const fixture = TestBed.createComponent(GridHostComponent);
    fixture.detectChanges();
    await nextFrame();
    fixture.destroy();
    expect(disconnectSpy).toHaveBeenCalled();
  });

  it('still applies to a host outside GRID_SKIP_SELECTORS', async () => {
    const observeSpy = vi.spyOn(MutationObserver.prototype, 'observe');
    const fixture = TestBed.createComponent(GridHostComponent);
    fixture.detectChanges();
    const grid = fixture.nativeElement.querySelector('[dcf-grid]') as HTMLElement;
    const cells = Array.from(grid.children) as HTMLElement[];
    makeCellsMeasurable(cells);
    await nextFrame();
    expect(GRID_SKIP_SELECTORS.some((selector) => grid.matches(selector))).toBe(false);
    expect(observeSpy).toHaveBeenCalled();
    expect(cells[0].classList.contains(FIRST_COLUMN_CLASS)).toBe(true);
  });

  it('stays inert on a host listed in GRID_SKIP_SELECTORS: no observer, no classes', async () => {
    const observeSpy = vi.spyOn(MutationObserver.prototype, 'observe');
    const fixture = TestBed.createComponent(GridSkipHostComponent);
    fixture.detectChanges();
    const grid = fixture.nativeElement.querySelector('ngx-decaf-grid') as HTMLElement;
    const cells = Array.from(grid.children) as HTMLElement[];
    makeCellsMeasurable(cells);
    await nextFrame();
    expect(GRID_SKIP_SELECTORS.some((selector) => grid.matches(selector))).toBe(true);
    expect(observeSpy).not.toHaveBeenCalled();
    expect(cells.some((cell) => cell.classList.contains(GRID_MARGIN_CLASS))).toBe(false);
    expect(cells.some((cell) => cell.classList.contains(FIRST_COLUMN_CLASS))).toBe(false);
  });

  it('exposes constants, helpers and types from their own files', () => {
    const item: IGridRowItem = stub(0, 0, 10);
    expect(GRID_CLASS).toBe('dcf-grid');
    expect(GRID_MARGIN_CLASS).toBe('dcf-grid-margin');
    expect(FIRST_COLUMN_CLASS).toBe('dcf-first-column');
    expect(GRID_SKIP_SELECTORS).toContain('ngx-decaf-grid');
    expect(getRows([item])).toEqual([[item]]);
  });
});
