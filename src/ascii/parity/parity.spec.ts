import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import animatedFixture from './fixtures/animated.json';
import bannerFixture from './fixtures/banner.json';
import canvasTraceFixture from './fixtures/canvas-trace.json';
import kitFixture from './fixtures/kit.json';
import piecesFixture from './fixtures/pieces-t0.json';
import provenanceFixture from './fixtures/provenance.json';
import svgFixture from './fixtures/svg.json';
import baseline from '../upstream-baseline.json';
import { banner } from '../banner';
import type { BannerOptions } from '../banner';
import * as kit from '@decaf-ts/for-angular/ascii-kit';
import { load, names, canvas } from '../library';
import { mount } from '../mount';
import { bannerSvg, svg } from '../svg';
import type { Meta, Piece } from '../types';
import { cellWidth } from '../width';
import { UPSTREAM } from '../upstream';

const TIMES = [0.5, 1, 2.5];
const CATEGORIES = [
  'scenes',
  'shapes',
  'space',
  'physics',
  'nature',
  'creatures',
  'objects',
  'generative',
  'effects',
  'ui',
  'data',
  'type',
  'logos',
  'companies',
  'distros',
];

const encoder = new TextEncoder();
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
function sha256Hex(input: Uint8Array): string {
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const len = input.length;
  const padded = new Uint8Array((len + 9 + 63) & ~63);
  padded.set(input);
  padded[len] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor((len * 8) / 0x100000000));
  view.setUint32(padded.length - 4, (len * 8) >>> 0);
  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = H[0];
    let b = H[1];
    let c = H[2];
    let d = H[3];
    let e = H[4];
    let f = H[5];
    let g = H[6];
    let h = H[7];
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }
  return Array.from(H, (v) => v.toString(16).padStart(8, '0')).join('');
}
const sha256 = (data: string | Uint8Array) =>
  Promise.resolve(sha256Hex(typeof data === 'string' ? encoder.encode(data) : Uint8Array.from(data)));
const utf8 = (text: string) => encoder.encode(text).length;
const decodeColor = (value: string | null) =>
  value === null ? null : Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
const digest = async (text: string, color: Uint8Array | null) => ({
  textSha256: await sha256(text),
  textBytes: utf8(text),
  colorSha256: color ? await sha256(color) : null,
  colorBytes: color ? color.length : 0,
});

function makePlayer(mod: Piece) {
  const meta = mod.meta;
  const frame = mod.default({ ...(meta.options ?? {}) });
  return (t: number, paper: boolean) => {
    const color = meta.palette ? new Uint8Array(meta.cols * meta.rows) : null;
    const text = frame(t, { paper, ...(color ? { color } : {}) });
    return { text, color };
  };
}

function metaSummary(meta: Meta) {
  return {
    name: meta.name,
    category: meta.category,
    note: meta.note,
    cols: meta.cols,
    rows: meta.rows,
    fps: meta.fps,
    ...(meta.loop !== undefined ? { loop: meta.loop } : {}),
    ...(meta.still !== undefined ? { still: meta.still } : {}),
    ...(meta.cell !== undefined ? { cell: meta.cell } : {}),
    ...(meta.ground !== undefined ? { ground: meta.ground } : {}),
    ...(meta.palette ? { palette: [...meta.palette] } : {}),
  };
}

function contract(meta: Meta, text: string, label: string) {
  const lines = text.split('\n');
  expect(lines.length, `${label}: rows`).toBe(meta.rows);
  lines.forEach((line, row) => expect(line.length, `${label}: row ${row} cols`).toBe(meta.cols));
  return { rows: lines.length, cols: lines[0]?.length ?? 0 };
}

describe('ascii parity against upstream bas3line/ascii fixtures', () => {
  const provenance = provenanceFixture;
  const piecesT0 = piecesFixture;
  const animated = animatedFixture;
  const traceFixture = canvasTraceFixture;

  beforeAll(() => {
    process.env['TZ'] = 'UTC';
    vi.useFakeTimers({ now: new Date(provenance.clockFreeze).getTime(), toFake: ['Date'] });
  });

  afterAll(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('records provenance at the pinned upstream commit and verifies the 245/246 piece count', () => {
    expect(provenance.repository).toBe('https://github.com/bas3line/ascii');
    expect(provenance.commit).toBe(UPSTREAM.commit);
    expect(provenance.commit).toBe(baseline.commit);
    expect(provenance.version).toBe('0.4.0');
    expect(provenance.version).toBe(UPSTREAM.version);
    expect(provenance.license).toBe('MIT');
    expect(provenance.counts).toEqual({
      readmeStatedPieces: 245,
      pieceFiles: 246,
      loadEntries: 246,
      canvasPieces: 113,
    });
    expect(names).toHaveLength(246);
    expect(Object.keys(piecesT0.pieces)).toHaveLength(246);
    expect(canvas.size).toBe(113);
    expect(provenance.generationCommand).toBe('node src/ascii/parity/generate.mjs /tmp/ascii');
  });

  it(
    'matches every piece frame, colour array and rows/cols claim at t=0 on dark and paper pages',
    async () => {
      expect(piecesT0.hash).toBe('sha256');
      expect(piecesT0.clockFreeze).toBe(provenance.clockFreeze);
      for (const name of [...names].sort()) {
        const mod = (await load[name]()) as Piece;
        const meta = mod.meta;
        const expected = piecesT0.pieces[name];
        expect(expected, `${name} fixture`).toBeDefined();
        expect(
          {
            cols: meta.cols,
            rows: meta.rows,
            fps: meta.fps,
            category: meta.category,
            palette: meta.palette ? meta.palette.length : 0,
            canvas: Boolean(meta.palette),
          },
          `${name} meta claims`
        ).toEqual({
          cols: expected.cols,
          rows: expected.rows,
          fps: expected.fps,
          category: expected.category,
          palette: expected.palette,
          canvas: expected.canvas,
        });
        for (const paper of [false, true] as const) {
          const frame = makePlayer(mod)(0, paper);
          const measured = contract(meta, frame.text, `${name}:${paper ? 'paper' : 'dark'}`);
          expect(measured, `${name} measured rows/cols`).toEqual(expected.measured);
          expect(await digest(frame.text, frame.color), `${name} ${paper ? 'paper' : 'dark'}`).toEqual(
            paper ? expected.paper : expected.dark
          );
        }
      }
    },
    120000
  );
  it('matches representative animated frames at t=0.5, 1, 2.5 for every category and surface', async () => {
    expect(animated.times).toEqual(TIMES);
    const selected = Object.entries(animated.selection as Record<string, string>);
    const surfaces = new Set<string>();
    const categories = new Set<string>();
    for (const key of selected.map(([k]) => k)) {
      const [category, surface] = key.split(':');
      categories.add(category);
      surfaces.add(surface);
    }
    expect([...categories].sort()).toEqual([...CATEGORIES].sort());
    expect([...surfaces].sort()).toEqual(['canvas', 'text']);
    for (const [name, expected] of Object.entries(animated.pieces as Record<string, any>)) {
      const mod = (await load[name as keyof typeof load]()) as Piece;
      const meta = mod.meta;
      expect([meta.cols, meta.rows, meta.category], `${name} meta`).toEqual([
        expected.cols,
        expected.rows,
        expected.category,
      ]);
      const player = makePlayer(mod);
      player(0, false);
      for (const [index, t] of TIMES.entries()) {
        const frame = player(t, false);
        const want = expected.frames[index];
        expect(want.t, `${name} t`).toBe(t);
        contract(meta, frame.text, `${name} t=${t}`);
        expect(frame.text, `${name} t=${t} text`).toBe(want.text);
        const color = frame.color ? Uint8Array.from(frame.color) : null;
        expect(Array.from(decodeColor(want.color) ?? []), `${name} t=${t} colour bytes`).toEqual(
          Array.from(color ?? [])
        );
        expect(await digest(frame.text, color), `${name} t=${t} digest`).toMatchObject({
          textSha256: want.textSha256,
          textBytes: want.textBytes,
          colorSha256: want.colorSha256,
          colorBytes: want.colorBytes,
        });
      }
    }
    expect(Object.values(animated.selection).length).toBe(15);
  });

  it('matches banner representative frames and metadata', async () => {
    for (const testCase of bannerFixture.cases) {
      const piece = banner(testCase.text, testCase.options as BannerOptions);
      expect(metaSummary(piece.meta), `${testCase.id} meta`).toEqual(testCase.meta);
      const player = makePlayer(piece);
      for (const [index, t] of [0, ...TIMES].entries()) {
        const frame = player(t, false);
        const want = testCase.frames[index];
        contract(piece.meta, frame.text, `${testCase.id} t=${t}`);
        expect(want.t, `${testCase.id} t`).toBe(t);
        expect(frame.text, `${testCase.id} t=${t} text`).toBe(want.text);
        expect(Array.from(decodeColor(want.color) ?? []), `${testCase.id} t=${t} colour`).toEqual(
          Array.from(frame.color ?? [])
        );
        expect(await digest(frame.text, frame.color), `${testCase.id} t=${t} digest`).toEqual({
          textSha256: want.textSha256,
          textBytes: want.textBytes,
          colorSha256: want.colorSha256,
          colorBytes: want.colorBytes,
        });
      }
    }
  });

  it('matches SVG and bannerSVG representative outputs byte-for-byte', async () => {
    const buildOutput = (id: string) => {
      if (id === 'banner-type-svg') {
        const piece = banner('hi', { effect: 'type', color: '#f97316' });
        return svg(piece, { dark: false, fps: 2 });
      }
      if (id === 'sea-svg') {
        const piece = kit.sea({ cols: 16, rows: 8, palette: 'ocean', period: 2 });
        return svg(piece, { dark: true, seconds: 2, fps: 2 });
      }
      if (id === 'banner-svg-tagline-art') {
        const art = kit.sea({ cols: 16, rows: 8, palette: 'ocean', period: 2 });
        return bannerSvg('ascii', {
          tagline: 'parity',
          art,
          place: 'left',
          dark: true,
          fps: 2,
        });
      }
      throw new Error(`unknown svg fixture case ${id}`);
    };
    for (const testCase of svgFixture.cases) {
      const output = buildOutput(testCase.id);
      expect(utf8(output), `${testCase.id} bytes`).toBe(testCase.bytes);
      expect(await sha256(output), `${testCase.id} sha256`).toBe(testCase.sha256);
      expect(output, `${testCase.id} output`).toBe(testCase.output);
    }
  });

  it('matches kit representative outputs', async () => {
    const buildPiece = (id: string): Piece => {
      if (id === 'sea') return kit.sea({ cols: 24, rows: 8, palette: 'ocean' }) as Piece;
      if (id === 'spinning-torus') return kit.spinning(kit.torus(), { speed: 'normal' }) as Piece;
      if (id === 'field-blocks') {
        return kit.field(
          {
            name: 'sea-field',
            cols: 24,
            rows: 8,
            ramp: 'blocks',
            colors: ['#0b3d91', '#7fdbff'],
            period: 2,
          },
          (x: number, y: number, t: number) =>
            0.5 + 0.5 * Math.sin(x * 6 + y * 2 + Math.PI * t)
        ) as Piece;
      }
      if (id === 'particles-snow') return kit.particles({ cols: 24, rows: 8 }, 'snow') as Piece;
      if (id === 'gauge') return kit.gauge({ label: 'cpu' }) as Piece;
      throw new Error(`unknown kit fixture case ${id}`);
    };
    for (const testCase of kitFixture.cases) {
      const piece = buildPiece(testCase.id);
      expect(metaSummary(piece.meta), `${testCase.id} meta`).toEqual(testCase.meta);
      for (const want of testCase.frames) {
        const snapshot = kit.snapshot(piece, want.t);
        contract(piece.meta, snapshot.text, `${testCase.id} t=${want.t}`);
        expect(snapshot.text, `${testCase.id} t=${want.t} text`).toBe(want.text);
        expect(Array.from(decodeColor(want.color) ?? []), `${testCase.id} colour`).toEqual(
          Array.from(snapshot.color ?? [])
        );
        expect(await digest(snapshot.text, snapshot.color), `${testCase.id} t=${want.t} digest`).toEqual({
          textSha256: want.textSha256,
          textBytes: want.textBytes,
          colorSha256: want.colorSha256,
          colorBytes: want.colorBytes,
        });
      }
    }
  });

  it('matches the 2D-context canvas rasterisation trace for synthetic and real pieces', async () => {
    const synthetic = () => {
      const palette = Array.from({ length: 10 }, (_, i) => '#' + String(i).repeat(6));
      const make = (cols: number, rows: number, text: (t: number) => string, colors: number[], fps = 0): Piece => ({
        meta: { name: 'test', category: 'ui', note: 'test', cols, rows, fps, palette, ground: '#000000', cell: 1 },
        default: () => (t: number, env?: { color?: Uint8Array }) => {
          env?.color?.set(colors);
          return text(t);
        },
      });
      return {
        'synthetic-color-grid': make(3, 3, () => 'abc\ndef\nghi', [0, 1, 2, 3, 4, 5, 6, 7, 8]),
        'synthetic-wide': make(4, 2, () => '新AB \nabcd', [1, 2, 3, 4, 5, 6, 7, 8]),
        'synthetic-clear-tick': make(3, 1, (t) => (t ? 'aA ' : '新A '), [1, 1, 1], 30),
      };
    };
    const pieces: Record<string, Piece> = { ...synthetic() };
    for (const name of ['autumn', 'scala']) pieces[name] = (await load[name as keyof typeof load]()) as Piece;
    for (const [name, expected] of Object.entries(traceFixture.cases as Record<string, any>)) {
      const trace = await traceMount(mount, pieces[name]);
      expect(trace, `${name} trace`).toEqual(expected);
    }
    expect(Object.keys(traceFixture.cases).sort()).toEqual([
      'autumn',
      'scala',
      'synthetic-clear-tick',
      'synthetic-color-grid',
      'synthetic-wide',
    ]);
  });

  it('agrees with upstream on the width table edges', () => {
    expect(cellWidth(0x1100)).toBe(2);
    expect(cellWidth(0x115f)).toBe(2);
    expect(cellWidth(0x10ff)).toBe(1);
    expect(cellWidth(0xff60)).toBe(2);
    expect(cellWidth(0xff61)).toBe(1);
  });
});

async function traceMount(mountFn: typeof mount, piece: Piece) {
  const g = globalThis as Record<string, unknown>;
  const namesToStub = [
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
  const saved = new Map<string, PropertyDescriptor | undefined>(
    namesToStub.map((name) => [name, Object.getOwnPropertyDescriptor(g, name)])
  );
  const define = (name: string, value: unknown) =>
    Object.defineProperty(g, name, { value, configurable: true, writable: true, enumerable: true });
  const slots = new Map<string, string>();
  const drawn: string[] = [];
  const cleared: string[] = [];
  const frames: ((now: number) => void)[] = [];
  let seen: ((entries: { isIntersecting: boolean }[]) => void) | undefined;
  let slot = '';
  class Canvas {
    style: Record<string, string> = {};
    clientWidth = 100 * piece.meta.cols;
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
        drawImage: (_image: unknown, sx: number, sy: number, _sw: number, _sh: number, dx: number, dy: number, dw: number) =>
          drawn.push(`${slots.get(`${sx},${sy}`)} at ${dx / 100},${dy / 100}+${dw / 100}`),
      };
    }
  }
  define('HTMLCanvasElement', Canvas);
  define(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    }
  );
  define(
    'IntersectionObserver',
    class {
      constructor(cb: typeof seen) {
        seen = cb;
      }
      observe() {}
      disconnect() {}
    }
  );
  define('document', {
    hidden: false,
    createElement: () => new Canvas(true),
    addEventListener() {},
    removeEventListener() {},
  });
  define('devicePixelRatio', 1);
  define('getComputedStyle', () => ({ color: 'rgb(0, 0, 0)' }));
  define('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  define('requestAnimationFrame', (cb: (now: number) => void) => frames.push(cb));
  define('cancelAnimationFrame', () => {});
  let stop: (() => void) | undefined;
  try {
    const el = new Canvas(false);
    stop = mountFn(el as unknown as HTMLElement, piece);
    const initial = { drawn: [...drawn], cleared: [...cleared] };
    const ticks: { drawn: string[]; cleared: string[] }[] = [];
    const tickCount = piece.meta.fps ? 1 : 0;
    for (let i = 0; i < tickCount; i++) {
      drawn.length = 0;
      cleared.length = 0;
      seen?.([{ isIntersecting: true }]);
      const next = frames.shift();
      if (!next) throw new Error('mount queued no animation frame for trace tick');
      next(performance.now() + 100);
      ticks.push({ drawn: [...drawn], cleared: [...cleared] });
    }
    return { initial, ticks };
  } finally {
    if (stop) stop();
    for (const [name, descriptor] of saved) {
      if (descriptor) Object.defineProperty(g, name, descriptor);
      else delete g[name];
    }
  }
}
