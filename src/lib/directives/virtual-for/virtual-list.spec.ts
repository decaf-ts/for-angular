/**
 * @module lib/directives/virtual-for/virtual-list.spec
 * @description Unit specs for the virtual list helpers moved from the harness.
 * @summary Proves the window calculation (short, empty, long, overscan, measured heights, estimate
 * functions, end clamp), row height and offset helpers, and the ResizeObserver wrapper (container
 * viewport, row heights, summed multi-element rows, unobserved rows and the no-ResizeObserver
 * fallback).
 */
import { rowHeight, rowOffset, VirtualRowObserver, windowRange } from './virtual-list';

const keys = (count: number): string[] => Array.from({ length: count }, (_value, index) => `row${index}`);

/** Controllable ResizeObserver double. */
class FakeResizeObserver {
  static last: FakeResizeObserver | null = null;
  readonly observed = new Set<Element>();

  constructor(private readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.last = this;
  }

  observe(target: Element): void {
    this.observed.add(target);
  }

  unobserve(target: Element): void {
    this.observed.delete(target);
  }

  disconnect(): void {
    this.observed.clear();
  }

  emit(target: Element, height: number): void {
    this.callback(
      [{ target, borderBoxSize: [{ blockSize: height }] } as unknown as ResizeObserverEntry],
      this as unknown as ResizeObserver
    );
  }
}

describe('virtual list', () => {
  it('keeps every row of a short list', () => {
    const rows = keys(3);
    const window = windowRange(rows, new Map(), 30, 0, 600);
    expect(window).toEqual({ start: 0, end: 3, top: 0, bottom: 0, total: 90 });
  });

  it('returns an empty window for an empty list', () => {
    expect(windowRange([], new Map(), 30, 0, 600)).toEqual({ start: 0, end: 0, top: 0, bottom: 0, total: 0 });
  });

  it('draws only the rows around the viewport of a long list', () => {
    const rows = keys(2000);
    const window = windowRange(rows, new Map(), 30, 30_000, 600, 0);
    expect(window.start).toBe(1000);
    expect(window.end).toBe(1020);
    expect(window.top).toBe(30_000);
    expect(window.bottom).toBe(29_400);
    expect(window.total).toBe(60_000);
  });

  it('keeps overscan rows above and below the viewport', () => {
    const rows = keys(100);
    const window = windowRange(rows, new Map(), 10, 500, 100, 20);
    expect(window.start).toBe(48);
    expect(window.end).toBe(62);
  });

  it('uses a measured height over the estimate and an estimate function per row', () => {
    const rows = keys(10);
    const measured = new Map([['row0', 200]]);
    const estimate = (key: string): number => (key.startsWith('row') ? 10 : 0);
    const window = windowRange(rows, measured, estimate, 0, 100, 0);
    expect(window.total).toBe(290);
    expect(window.end).toBe(1);
    expect(window.bottom).toBe(90);
    expect(rowOffset(rows, measured, estimate, 2)).toBe(210);
  });

  it('clamps to the last rows when scrolled past the end', () => {
    const rows = keys(100);
    const window = windowRange(rows, new Map(), 10, 5000, 100, 0);
    expect(window.start).toBe(90);
    expect(window.end).toBe(100);
    expect(window.bottom).toBe(0);
  });

  it('resolves one row height from the measured map first, else from the number or function estimate', () => {
    const measured = new Map([['row1', 25]]);
    expect(rowHeight('row1', 1, measured, 10)).toBe(25);
    expect(rowHeight('row2', 2, measured, 10)).toBe(10);
    expect(rowHeight('row2', 2, measured, (_key, index) => index * 3)).toBe(6);
  });
});

describe('VirtualRowObserver', () => {
  beforeEach(() => {
    FakeResizeObserver.last = null;
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('reports the container viewport and every observed row height', () => {
    const viewport = vi.fn();
    const height = vi.fn();
    const observer = new VirtualRowObserver({ viewport, height });
    const container = document.createElement('div');
    const row = document.createElement('div');
    observer.sync(container, [[row, 'a']]);
    const fake = FakeResizeObserver.last!;
    expect(Array.from(fake.observed)).toEqual([container, row]);
    fake.emit(container, 240);
    fake.emit(row, 36.4);
    expect(viewport).toHaveBeenCalledWith(240);
    expect(height).toHaveBeenCalledWith('a', 36);
  });

  it('sums the heights of every element that shares a key', () => {
    const height = vi.fn();
    const observer = new VirtualRowObserver({ viewport: vi.fn(), height });
    const first = document.createElement('span');
    const second = document.createElement('span');
    observer.sync(undefined, [
      [first, 'a'],
      [second, 'a'],
    ]);
    const fake = FakeResizeObserver.last!;
    fake.emit(first, 20);
    expect(height).toHaveBeenLastCalledWith('a', 20);
    fake.emit(second, 30);
    expect(height).toHaveBeenLastCalledWith('a', 50);
  });

  it('stops observing rows no longer drawn and ignores zero heights', () => {
    const height = vi.fn();
    const observer = new VirtualRowObserver({ viewport: vi.fn(), height });
    const container = document.createElement('div');
    const first = document.createElement('div');
    const second = document.createElement('div');
    observer.sync(container, [
      [first, 'a'],
      [second, 'b'],
    ]);
    const fake = FakeResizeObserver.last!;
    fake.emit(first, 0);
    expect(height).not.toHaveBeenCalled();
    observer.sync(container, [[second, 'b']]);
    expect(fake.observed.has(first)).toBe(false);
    fake.emit(first, 50);
    expect(height).not.toHaveBeenCalled();
  });

  it('reads [data-virtual-key] rows from the container when no rows are passed', () => {
    const height = vi.fn();
    const observer = new VirtualRowObserver({ viewport: vi.fn(), height });
    const container = document.createElement('div');
    const row = document.createElement('div');
    row.setAttribute('data-virtual-key', 'x');
    container.appendChild(row);
    observer.sync(container);
    const fake = FakeResizeObserver.last!;
    expect(Array.from(fake.observed)).toEqual([container, row]);
    fake.emit(row, 18);
    expect(height).toHaveBeenCalledWith('x', 18);
  });

  it('does nothing where ResizeObserver does not exist', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const sink = { viewport: vi.fn(), height: vi.fn() };
    const observer = new VirtualRowObserver(sink);
    expect(() => observer.sync(document.createElement('div'), [[document.createElement('div'), 'a']])).not.toThrow();
    expect(() => observer.disconnect()).not.toThrow();
    expect(sink.height).not.toHaveBeenCalled();
  });
});
