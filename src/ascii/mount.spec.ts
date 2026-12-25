// Ported from upstream src/mount.test.ts (Vitest). Restores browser globals in afterEach.
import { afterEach, expect, test } from 'vitest';
import { mount } from './mount';
import type { Env, Piece } from './types';

const palette = Array.from({ length: 10 }, (_, i) => '#' + String(i).repeat(6));

const piece = (cols: number, rows: number, text: (t: number) => string, colors: number[], fps = 0): Piece => ({
  meta: { name: 'test', category: 'ui', note: 'test', cols, rows, fps, palette, ground: '#000000', cell: 1 },
  default: () => (t: number, env?: Env) => {
    env?.color?.set(colors);
    return text(t);
  },
});

let restoreGlobals: (() => void) | undefined;

afterEach(() => {
  restoreGlobals?.();
  restoreGlobals = undefined;
});

function installGlobals(overrides: Record<string, unknown>): () => void {
  const g = globalThis as Record<string, unknown>;
  const names = [
    'HTMLCanvasElement',
    'ResizeObserver',
    'IntersectionObserver',
    'document',
    'devicePixelRatio',
    'getComputedStyle',
    'matchMedia',
    'requestAnimationFrame',
    'cancelAnimationFrame',
  ];
  const saved = names.map((name) => [name, Object.getOwnPropertyDescriptor(g, name)] as const);
  for (const [name, value] of Object.entries(overrides)) {
    Object.defineProperty(g, name, { value, configurable: true, writable: true, enumerable: true });
  }
  return () => {
    for (const [name, descriptor] of saved) {
      if (descriptor) Object.defineProperty(g, name, descriptor);
      else delete g[name];
    }
  };
}

async function onCanvas(p: Piece) {
  const slots = new Map<string, string>();
  const drawn: string[] = [];
  const cleared: string[] = [];
  const frames: ((now: number) => void)[] = [];
  let seen: ((e: { isIntersecting: boolean }[]) => void) | undefined;
  let slot = '';
  class Canvas {
    style: Record<string, string> = {};
    clientWidth = 100 * p.meta.cols;
    width = 0;
    height = 0;
    atlas: boolean;
    constructor(atlas = false) {
      this.atlas = atlas;
    }
    getContext() {
      if (this.atlas) {
        return {
          fillStyle: '',
          rect: (x: number, y: number) => {
            slot = `${x + 1},${y + 1}`;
          },
          fillText(ch: string) {
            slots.set(slot, `${ch} ${(this as unknown as { fillStyle: string }).fillStyle}`);
          },
          save() {},
          restore() {},
          beginPath() {},
          clip() {},
          clearRect() {},
        };
      }
      return {
        fillStyle: '',
        fillRect: (x: number, y: number, w: number) => cleared.push(`${x / 100},${y / 100}+${w / 100}`),
        clearRect() {},
        drawImage: (
          _image: unknown,
          sx: number,
          sy: number,
          _sw: number,
          _sh: number,
          dx: number,
          dy: number,
          dw: number
        ) => drawn.push(`${slots.get(`${sx},${sy}`)} at ${dx / 100},${dy / 100}+${dw / 100}`),
      };
    }
  }
  restoreGlobals = installGlobals({
    HTMLCanvasElement: Canvas,
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    IntersectionObserver: class {
      constructor(cb: typeof seen) {
        seen = cb;
      }
      observe() {}
      disconnect() {}
    },
    document: {
      hidden: false,
      createElement: () => new Canvas(true),
      addEventListener() {},
      removeEventListener() {},
    },
    devicePixelRatio: 1,
    getComputedStyle: () => ({ color: 'rgb(0, 0, 0)' }),
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    requestAnimationFrame: (cb: (now: number) => void) => frames.push(cb),
    cancelAnimationFrame: () => {},
  });
  const stop = mount(new Canvas(false) as unknown as HTMLElement, p);
  return {
    drawn,
    cleared,
    stop,
    tick() {
      seen?.([{ isIntersecting: true }]);
      frames.shift()?.(performance.now() + 100);
    },
  };
}

test("a canvas draws each character in its own cell's colour, on every row", async () => {
  const { drawn } = await onCanvas(piece(3, 3, () => 'abc\ndef\nghi', [0, 1, 2, 3, 4, 5, 6, 7, 8]));
  expect(drawn).toEqual([...'abcdefghi'].map((ch, i) => `${ch} ${palette[i]} at ${i % 3},${Math.floor(i / 3)}+1`));
});

test('a full-width character takes two cells, and the characters after it keep their own colours', async () => {
  const { drawn } = await onCanvas(piece(4, 2, () => '新AB \nabcd', [1, 2, 3, 4, 5, 6, 7, 8]));
  expect(drawn).toEqual([
    `新 ${palette[1]} at 0,0+2`,
    `A ${palette[2]} at 2,0+1`,
    `B ${palette[3]} at 3,0+1`,
    `a ${palette[5]} at 0,1+1`,
    `b ${palette[6]} at 1,1+1`,
    `c ${palette[7]} at 2,1+1`,
    `d ${palette[8]} at 3,1+1`,
  ]);
});

test('a cell a character moves out of is cleared when a wide character before it narrows', async () => {
  const c = await onCanvas(piece(3, 1, (t) => (t ? 'aA ' : '新A '), [1, 1, 1], 30));
  expect(c.drawn).toEqual([`新 ${palette[1]} at 0,0+2`, `A ${palette[1]} at 2,0+1`]);
  c.drawn.length = c.cleared.length = 0;
  c.tick();
  expect(c.drawn).toEqual([`a ${palette[1]} at 0,0+1`, `A ${palette[1]} at 1,0+1`]);
  expect(c.cleared).toEqual(['0,0+1', '1,0+1', '2,0+1']);
  c.stop();
});

test('a <pre> draws the frame as text and stop removes the visibility listener', () => {
  const added: unknown[] = [];
  const removed: unknown[] = [];
  let observerDisconnected = 0;
  let resizeDisconnected = 0;
  const listeners = new Map<string, () => void>();
  restoreGlobals = installGlobals({
    HTMLCanvasElement: class {},
    ResizeObserver: class {
      observe() {}
      disconnect() {
        resizeDisconnected++;
      }
    },
    IntersectionObserver: class {
      observe() {}
      disconnect() {
        observerDisconnected++;
      }
    },
    document: {
      hidden: false,
      addEventListener: (name: string, fn: () => void) => {
        added.push(name);
        listeners.set(name, fn);
      },
      removeEventListener: (name: string, fn: () => void) => {
        removed.push(name);
        if (listeners.get(name) === fn) listeners.delete(name);
      },
    },
    devicePixelRatio: 1,
    getComputedStyle: () => ({ color: 'rgb(31, 35, 40)' }),
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
  });
  const el = { textContent: '' } as unknown as HTMLElement;
  const p = piece(4, 2, () => 'ab  \ncd  ', [0], 30);
  const stop = mount(el, p);
  expect(el.textContent).toBe('ab  \ncd  ');
  expect(added).toEqual(['visibilitychange']);
  expect(listeners.has('visibilitychange')).toBe(true);
  stop();
  expect(removed).toEqual(['visibilitychange']);
  expect(listeners.has('visibilitychange')).toBe(false);
  expect(observerDisconnected).toBe(1);
  expect(resizeDisconnected).toBe(0);
});
