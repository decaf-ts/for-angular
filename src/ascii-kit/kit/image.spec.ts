// Ported from upstream src/kit/image.test.ts (Vitest). Skipped tests: see src/ascii/parity/SKIPPED.md.

import { expect, test } from 'vitest';

const checkError = (error: unknown, expected?: unknown, message?: string) => {
  if (expected === undefined) return;
  if (expected instanceof RegExp) {
    expect(String(error), message).toMatch(expected);
    return;
  }
  if (typeof expected === 'function') {
    if (expected.prototype instanceof Error || expected === Error) {
      expect(error, message).toBeInstanceOf(expected as new (...args: never[]) => Error);
    } else {
      expect((expected as (e: unknown) => boolean)(error), message).toBe(true);
    }
    return;
  }
  if (typeof expected === 'object' && expected !== null) {
    expect(error, message).toMatchObject(expected as object);
  }
};

const assert = {
  equal: (a: unknown, b: unknown, msg?: string) => expect(a, msg).toBe(b),
  notEqual: (a: unknown, b: unknown, msg?: string) => expect(a, msg).not.toBe(b),
  ok: (v: unknown, msg?: string) => expect(v, msg).toBeTruthy(),
  deepEqual: (a: unknown, b: unknown, msg?: string) => expect(a, msg).toEqual(b),
  notDeepEqual: (a: unknown, b: unknown, msg?: string) => expect(a, msg).not.toEqual(b),
  match: (a: string, r: RegExp, msg?: string) => expect(a, msg).toMatch(r),
  doesNotMatch: (a: string, r: RegExp, msg?: string) => expect(a, msg).not.toMatch(r),
  doesNotThrow: (fn: () => unknown, msg?: string) => {
    try {
      fn();
    } catch (e) {
      throw new Error(`${msg ?? 'expected not to throw'}: ${e}`);
    }
  },
  fail: (msg?: string): never => {
    throw new Error(msg ?? 'failed');
  },
  throws: (fn: () => unknown, expected?: unknown, msg?: string) => {
    let error: unknown;
    let threw = false;
    try {
      fn();
    } catch (e) {
      threw = true;
      error = e;
    }
    if (!threw) throw new Error(msg ?? 'expected function to throw');
    checkError(error, expected, msg);
  },
  rejects: async (
    value: Promise<unknown> | (() => Promise<unknown>),
    expected?: unknown,
    msg?: string
  ) => {
    let error: unknown;
    let rejected = false;
    try {
      await (typeof value === 'function' ? value() : value);
    } catch (e) {
      rejected = true;
      error = e;
    }
    if (!rejected) throw new Error(msg ?? 'expected promise to reject');
    checkError(error, expected, msg);
  },
};

import { svg } from "@decaf-ts/for-angular/ascii";
import type { Piece } from "@decaf-ts/for-angular/ascii-core";
import { mulberry32, piece, rgb, snapshot } from "./core";
import { CH, CW, FILL, GLYPHS, GX, GY } from "./glyphs";
import { drawImage, drawing, fromDrawing, fromImage, fromPixels, imagePalette, readPng, type Drawing, type ImagePiece } from "./image";

// Wall-clock budgets, as on an idle machine when KIT_PERF=1 (npm run test:perf); ten times as long otherwise, so a
// busy CI runner running the files side by side fails only on a slowdown of a different order.
const slack = process.env['KIT_PERF'] ? 1 : 10;

type RGBA = [number, number, number, number];

// An image w by h from a colour for each pixel.
function image(w: number, h: number, at: (x: number, y: number) => RGBA): Uint8Array {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set(at(x, y), (y * w + x) * 4);
  return data;
}
const CLEAR: RGBA = [0, 0, 0, 0];
const inside = (x: number, y: number, x0: number, y0: number, x1: number, y1: number) => x >= x0 && x < x1 && y >= y0 && y < y1;
// A 64 by 64 image clear but for a red square from 16 to 48.
const square = () => image(64, 64, (x, y) => (inside(x, y, 16, 16, 48, 48) ? [220, 30, 30, 255] : CLEAR));

// The checks scripts/check.ts makes of a frame: rows lines of cols characters, colours inside the palette.
function contract(p: Piece, times = [0, 0.5, 1, 2.5]) {
  const { meta } = p;
  for (const paper of [false, true])
    for (const mono of [false, true]) {
      const color = meta.palette && !mono ? new Uint8Array(meta.cols * meta.rows) : undefined;
      const frame = p.default({ ...meta.options });
      for (const t of times) {
        const text = frame(t, { paper, color });
        const lines = text.split("\n");
        assert.equal(lines.length, meta.rows, `t=${t}: rows`);
        for (const l of lines) assert.equal(l.length, meta.cols, `t=${t}: cols`);
        if (color) for (const c of color) assert.ok(c < meta.palette!.length, `colour ${c} past the palette`);
      }
    }
}

// --- the glyphs and the drawing ---------------------------------------------------------------------------

test("the glyph table is what the image module measures by: 2 by 4 blocks of 0 to 1, the inkiest 1", () => {
  assert.equal(GX * GY, 8);
  assert.deepEqual([CW, CH, FILL], [24, 48, "8"]);
  assert.equal(GLYPHS.length, 25);
  assert.ok(GLYPHS.some((g) => g.ch === FILL));
  for (const g of GLYPHS) {
    assert.equal(g.ch.length, 1);
    assert.equal(g.v.length, GX * GY);
    for (const v of g.v) assert.ok(v >= 0 && v <= 1, `${g.ch}: ${v}`);
  }
  assert.equal(Math.max(...GLYPHS.flatMap((g) => g.v)), 1);
  // "_" is ink at the bottom only, "'" at the top only.
  const under = GLYPHS.find((g) => g.ch === "_")!.v, tick = GLYPHS.find((g) => g.ch === "'")!.v;
  assert.ok(under[6] > 0.4 && under[0] === 0);
  assert.ok(tick[0] > 0 && tick[6] === 0);
});

test("a filled square is all FILL inside a margin of 2 columns and 1 row", () => {
  const d = drawing(square(), 64, 64);
  assert.equal(d.style, "logo");
  assert.deepEqual([d.cols, d.rows], [48, 24]);
  assert.equal(d.art[0].trim(), "");
  assert.equal(d.art[d.rows - 1].trim(), "");
  for (let y = 1; y < d.rows - 1; y++) assert.equal(d.art[y], "  " + FILL.repeat(d.cols - 4) + "  ", `row ${y}`);
  assert.equal(d.colors.length, 1);
  assert.deepEqual(d.colors[0], [220, 30, 30]);
  assert.equal(d.knocked, false);
  assert.equal(d.ground, null);
  // one colour: every drawn cell is colour 0
  for (const l of d.ink) assert.match(l, /^[ 0]+$/);
});

test("an edge takes the glyph whose shape matches it", () => {
  // a disc: solid inside, and round its edge the characters whose ink lies where the disc's does
  const disc = image(96, 96, (x, y) => (Math.hypot(x - 47.5, y - 47.5) < 44 ? [0, 0, 0, 255] : CLEAR));
  const d = drawing(disc, 96, 96, { width: 24 });
  const chars = new Set(d.art.join(""));
  assert.ok(chars.has(FILL));
  assert.ok([...chars].every((ch) => ch === " " || GLYPHS.some((g) => g.ch === ch)), [...chars].join(""));
  assert.ok(chars.size >= 6, `round its edge: ${[...chars].join("")}`);
  // the top row's ink is low in its cells, the bottom row's high: "_" or "." above, "'" or '"' below, never the other way
  const lines = d.art.filter((l) => l.trim());
  const top = d.art.indexOf(lines[0]), bottom = d.art.lastIndexOf(lines[lines.length - 1]);
  assert.match(d.art[top].trim(), /^[_.,pqdbo]+/);
  assert.doesNotMatch(d.art[top], /['"^]/);
  assert.doesNotMatch(d.art[bottom], /[_.,]/);
});

test("a transparent image is blank, and so is its piece", () => {
  const d = drawing(new Uint8Array(40 * 20 * 4), 40, 20);
  assert.deepEqual([d.cols, d.rows], [48, 13]);
  for (const l of [...d.art, ...d.mono, ...d.ink]) assert.equal(l, " ".repeat(d.cols));
  assert.deepEqual(d.colors, [[0, 0, 0]]);
  // nothing to glint across: a still, whatever was asked
  const p = fromPixels(new Uint8Array(40 * 20 * 4), 40, 20, { glint: true });
  assert.equal(p.meta.fps, 0);
  assert.equal(p.meta.loop, undefined);
  assert.equal(snapshot(p, 3).text.trim(), "");
  contract(p);
});

test("a plain background is taken out from the edges inwards, and the same colour inside stays", () => {
  // a blue disc on white, with a white dot in it
  const disc = image(60, 60, (x, y) => {
    const r = Math.hypot(x - 30, y - 30);
    return r < 4 ? [255, 255, 255, 255] : r < 22 ? [30, 80, 200, 255] : [255, 255, 255, 255];
  });
  const before = disc.slice();
  const d = drawing(disc, 60, 60, { width: 30 });
  assert.deepEqual(disc, before, "the caller's pixels are left as they were");
  assert.equal(d.ground, "#ffffff");
  assert.equal(d.style, "logo");
  // trimmed to the disc: its corners are clear
  assert.equal(d.art[1][2], " ");
  // the white dot is one of its colours, and in one ink it is left out
  assert.equal(d.colors.length, 2);
  assert.ok(d.colors.some(([r, g, b]) => r > 215 && g > 215 && b > 215));
  assert.equal(d.knocked, true);
  const mid = Math.floor(d.rows / 2), c = Math.floor(d.cols / 2);
  assert.equal(d.art[mid][c], FILL);
  assert.equal(d.mono[mid][c], " ");
  assert.equal(d.ink[mid][c], String(d.colors.findIndex(([r]) => r > 215)));

  // kept, the whole image is drawn: solid edge to edge, and it is not taken for a photo
  const kept = drawing(disc, 60, 60, { width: 30, background: "keep" });
  assert.equal(kept.ground, null);
  assert.equal(kept.style, "logo");
  for (let y = 1; y < kept.rows - 1; y++) assert.equal(kept.art[y].trim(), FILL.repeat(kept.cols - 4));
});

test("an image all one colour is all background, and blank, unless the background is kept", () => {
  const solid = image(8, 8, () => [10, 200, 90, 255]);
  const d = drawing(solid, 8, 8);
  assert.equal(d.ground, "#0ac85a");
  assert.equal(d.art.join("").trim(), "");
  const one = drawing(image(1, 1, () => [10, 200, 90, 255]), 1, 1, { background: "keep", width: 10, style: "logo" });
  assert.deepEqual([one.cols, one.rows], [10, 5]);
  for (let y = 1; y < 4; y++) assert.equal(one.art[y], "  888888  ");
  // a pixel with hard edges is pixel art by default: made six times as big to fill the 6 columns inside the margin
  const pixel = drawing(image(1, 1, () => [10, 200, 90, 255]), 1, 1, { background: "keep", width: 10 });
  assert.equal(pixel.style, "pixels");
  assert.deepEqual(pixel.art.map((l) => l.trim()).filter(Boolean), ["██████", "██████", "██████"]);
});

test("an image with no plain ground is a photo, shaded by brightness; the ramp turns round on paper", () => {
  // dark to light across, its border not one colour
  const ramp = image(80, 40, (x) => [x * 3, x * 3, x * 3, 255]);
  const d = drawing(ramp, 80, 40, { width: 24 });
  assert.equal(d.style, "shade");
  assert.equal(d.ground, null);
  const row = d.art[Math.floor(d.rows / 2)].trim();
  assert.equal(row[0], ".");
  assert.equal(row.at(-1), "@");
  const order = ".:-=+*#%@";
  for (let i = 1; i < row.length; i++) assert.ok(order.indexOf(row[i]) >= order.indexOf(row[i - 1]), row);

  const p = fromPixels(ramp, 80, 40, { width: 24, color: false });
  const y = Math.floor(d.rows / 2);
  const dark = snapshot(p, 0).text.split("\n")[y], light = snapshot(p, 0, { paper: true }).text.split("\n")[y];
  assert.equal(dark.trim(), row);
  assert.equal(light.trim()[0], "@");
  assert.equal(light.trim().at(-1), ".");
  // in colour too, by default; invert: false keeps it as drawn, and true turns it on a dark page as well
  const coloured = fromPixels(ramp, 80, 40, { width: 24 });
  assert.equal(snapshot(coloured, 0, { paper: true }).text.split("\n")[y], light);
  assert.equal(snapshot(fromPixels(ramp, 80, 40, { width: 24, invert: false }), 0, { paper: true }).text.split("\n")[y], dark);
  assert.equal(snapshot(fromPixels(ramp, 80, 40, { width: 24, invert: true }), 0).text.split("\n")[y], light);

  // a ramp that starts with a space: the darkest cells are spaces, but they have ink, so on paper they turn dense
  const spaced = drawing(ramp, 80, 40, { width: 24, ramp: "standard" });
  assert.equal(spaced.art[y][2], " ");
  assert.notEqual(spaced.ink[y][2], " ");
  const std = fromPixels(ramp, 80, 40, { width: 24, ramp: "standard", color: false });
  assert.equal(snapshot(std, 0).text.split("\n")[y].slice(2, 3), " ");
  assert.equal(snapshot(std, 0, { paper: true }).text.split("\n")[y].slice(2, 3), "@");
  // and the margin stays blank on paper
  assert.equal(snapshot(std, 0, { paper: true }).text.split("\n")[0].trim(), "");

  // a ramp of your own, and the logo style asked for on a photo
  assert.match(drawing(ramp, 80, 40, { width: 24, ramp: "blocks" }).art.join(""), /█/);
  assert.equal(drawing(ramp, 80, 40, { width: 24, style: "logo" }).art[y].trim(), FILL.repeat(20));
  // and the shade style asked for on a logo: the red square, one brightness, is one shade
  assert.match(drawing(square(), 64, 64, { style: "shade" }).art[5].trim(), /^(.)\1+$/);
  // a shading records its ramp, so it can be turned round from the drawing alone
  assert.equal(d.ramp, order);
  assert.equal(spaced.ramp, " .:-=+*#%@");
});

test("a photo keeps being shaded with its background kept; a logo on a plain ground is drawn as one", () => {
  // noise: no plain ground, so a photo either way
  const noise = mulberry32(7);
  const photo = image(80, 40, () => [noise() * 255, noise() * 255, noise() * 255, 255]);
  assert.equal(drawing(photo, 80, 40, { width: 20 }).style, "shade");
  assert.equal(drawing(photo, 80, 40, { width: 20, background: "keep" }).style, "shade");
  // a disc on white: a logo, its ground taken out or kept
  const disc = image(60, 60, (x, y) => (Math.hypot(x - 30, y - 30) < 22 ? [30, 80, 200, 255] : [255, 255, 255, 255]));
  assert.equal(drawing(disc, 60, 60, { width: 30 }).style, "logo");
  assert.equal(drawing(disc, 60, 60, { width: 30, background: "keep" }).style, "logo");
});

test("an image whose tones change all through it is a photo, on a plain ground or a clear one; flat colours and fades are a logo", () => {
  // a disc of greys changing every 4 pixels, as a photo's do, and one of flat colours and of a smooth fade
  const noise = mulberry32(3);
  const cells = Array.from({ length: 64 * 64 }, () => 100 + Math.floor(noise() * 60));
  const disc = (x: number, y: number) => Math.hypot(x - 127.5, y - 127.5) < 100;
  const grey = (x: number, y: number): RGBA => {
    const v = cells[(y >> 2) * 64 + (x >> 2)];
    return [v, v, v, 255];
  };
  const onWhite = image(256, 256, (x, y) => (disc(x, y) ? grey(x, y) : [255, 255, 255, 255]));
  const cutOut = image(256, 256, (x, y) => (disc(x, y) ? grey(x, y) : CLEAR));
  const flat = image(256, 256, (x, y) => (disc(x, y) ? (x < 128 ? [48, 105, 152, 255] : [255, 212, 59, 255]) : CLEAR));
  const fade = image(256, 256, (x, y) => (disc(x, y) ? [48 + x / 6, 105 + x / 5, 152 + x / 4, 255] : [255, 255, 255, 255]));
  const style = (px: Uint8Array, o = {}) => drawing(px, 256, 256, { width: 32, ...o }).style;
  assert.equal(style(onWhite), "shade");
  assert.equal(drawing(onWhite, 256, 256, { width: 32 }).ground, "#ffffff");
  assert.equal(style(cutOut), "shade");
  assert.equal(style(onWhite, { background: "keep" }), "shade");
  assert.equal(style(flat), "logo");
  assert.equal(style(fade), "logo");
  // asked for, the style is what was asked
  assert.equal(style(onWhite, { style: "logo" }), "logo");
  assert.equal(style(flat, { style: "shade" }), "shade");
  // too little solid ink to tell is a logo: 10 by 10 pixels whose greys change at every one, and 12 by 12 is enough
  const patch = (n: number) => image(20, 20, (x, y) => {
    const v = 100 + ((x * 7 + y * 13) % 40);
    return inside(x, y, 5, 5, 5 + n, 5 + n) ? [v, v, v, 255] : CLEAR;
  });
  assert.equal(drawing(patch(10), 20, 20).style, "logo");
  assert.equal(drawing(patch(12), 20, 20).style, "shade");
});

test("an image of one brightness is shaded by how bright it is, not all in one end of the ramp", () => {
  const flat = (v: number) => image(40, 40, () => [v, v, v, 255]);
  const row = (v: number) => drawing(flat(v), 40, 40, { style: "shade", background: "keep", width: 12 }).art[2].trim();
  assert.match(row(255), /^@+$/);
  assert.match(row(0), /^\.+$/);
  assert.match(row(128), /^[=+]+$/);
});

test("a shading's colours read on a light page; a logo's are its own", () => {
  const lum = (h: string) => {
    const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    const [r, g, b] = rgb(h);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const onWhite = (h: string) => 1.05 / (lum(h) + 0.05);
  // light greys, shaded: drawn on paper no lighter than a grey of 2.4 against it
  const ramp = image(80, 40, (x) => [160 + x, 160 + x, 160 + x, 255]);
  const d = drawing(ramp, 80, 40, { width: 24 });
  const n = d.colors.length;
  assert.ok(d.colors.some((c) => onWhite(hexOf(c)) < 2), `a light grey among ${JSON.stringify(d.colors)}`);
  const pal = fromPixels(ramp, 80, 40, { width: 24 }).meta.palette!;
  for (const c of pal.slice(0, n)) assert.ok(onWhite(c) >= 2.39, `${c} on paper: ${onWhite(c).toFixed(2)}`);
  // a logo's yellow stays its own yellow on paper, as /make/ draws it
  const yellow = fromPixels(image(20, 20, (x, y) => (inside(x, y, 4, 4, 16, 16) ? [255, 212, 59, 255] : CLEAR)), 20, 20, { width: 16 }).meta.palette!;
  assert.equal(yellow[0], "#ffd43b");
});
const hexOf = (c: readonly number[]) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");

test("colours are quantised to the image's own, and every cell's colour is in the palette", () => {
  // three bars, red, green and blue, with clear gaps between them so no pixel blends two
  const bars: RGBA[] = [[230, 40, 40, 255], [40, 200, 60, 255], [40, 60, 230, 255]];
  const img = image(100, 34, (x, y) => (y >= 2 && y < 32 && x >= 2 && (x - 2) % 34 < 28 ? bars[Math.floor((x - 2) / 34)] : CLEAR));
  const d = drawing(img, 100, 34, { width: 40 });
  assert.equal(d.style, "logo");
  assert.equal(d.colors.length, 3, JSON.stringify(d.colors));
  for (const bar of bars) assert.ok(d.colors.some((c) => c.every((v, i) => Math.abs(v - bar[i]) < 4)), `${bar} in ${JSON.stringify(d.colors)}`);
  // each bar's cells take its colour
  const y = Math.floor(d.rows / 2);
  // trimmed to the bars, 96 pixels from x = 2, across the columns inside the margin
  const at = (k: number) => d.colors[parseInt(d.ink[y][Math.floor(2 + ((d.cols - 4) * (34 * k + 14)) / 96)], 36)];
  bars.forEach((bar, k) => assert.ok(at(k).every((v, i) => Math.abs(v - bar[i]) < 4), `bar ${k}: ${at(k)}`));

  const p = fromPixels(img, 100, 34, { width: 40 });
  const n = 3;
  assert.equal(p.meta.palette!.length, 6 * n);
  contract(p);
  // drawn colours only, no glint: 0 to n - 1 on paper, 3n to 4n - 1 on a dark page
  const onPaper = snapshot(p, 0, { paper: true }).color!, onDark = snapshot(p, 0).color!;
  for (const c of onPaper) assert.ok(c < n);
  for (const c of onDark) assert.ok(c >= 3 * n && c < 4 * n);
  assert.equal(new Set(onPaper).size, 3);

  // more colours than 8 come down to 8 at most
  const many = image(90, 30, (x) => [(x * 37) % 256, (x * 91) % 256, (x * 53) % 256, 255]);
  const m = drawing(many, 90, 30, { width: 40, style: "logo", background: "keep" });
  assert.ok(m.colors.length >= 2 && m.colors.length <= 8, `${m.colors.length} colours`);
  for (const l of m.ink) for (const ch of l) assert.ok(ch === " " || parseInt(ch, 36) < m.colors.length);
});

test("on a dark page a black is drawn light and a dark colour is lifted; beside white, or shaded, a black stays a grey", () => {
  const black = image(20, 20, (x, y) => (inside(x, y, 4, 4, 16, 16) ? [0, 0, 0, 255] : CLEAR));
  const p = fromPixels(black, 20, 20, { width: 16 });
  const pal = p.meta.palette!;
  assert.equal(pal[0], "#000000");
  assert.equal(pal[3], "#e8ebef");
  const navy = fromPixels(image(20, 20, (x, y) => (inside(x, y, 4, 4, 16, 16) ? [20, 30, 110, 255] : CLEAR)), 20, 20, { width: 16 }).meta.palette!;
  assert.equal(navy[0], "#141e6e");
  assert.notEqual(navy[3], "#141e6e");

  // a black shape with a white one in it: drawn light, the black would swallow the white on a dark page
  const eye = image(40, 40, (x, y) => (inside(x, y, 14, 14, 26, 26) ? [255, 255, 255, 255] : inside(x, y, 4, 4, 36, 36) ? [0, 0, 0, 255] : CLEAR));
  const both = fromPixels(eye, 40, 40, { width: 24 });
  const d = drawing(eye, 40, 40, { width: 24 });
  const n = d.colors.length, k = d.colors.findIndex(([r]) => r < 64);
  assert.equal(n, 2);
  const lifted = both.meta.palette![3 * n + k];
  assert.notEqual(lifted, "#e8ebef");
  assert.match(lifted, /^#([0-9a-f]{2})\1\1$/, `a grey: ${lifted}`);
  assert.ok(parseInt(lifted.slice(1, 3), 16) < 128, `and a dark one: ${lifted}`);
  // shaded, a black is the darkest shade, so it stays dark too
  const ramp = image(80, 40, (x) => [x * 3, x * 3, x * 3, 255]);
  const shaded = drawing(ramp, 80, 40, { width: 24 });
  const j = shaded.colors.findIndex((c) => Math.max(...c) < 64);
  assert.ok(j >= 0, JSON.stringify(shaded.colors));
  const sp = fromPixels(ramp, 80, 40, { width: 24 }).meta.palette!;
  assert.ok(parseInt(sp[3 * shaded.colors.length + j].slice(1, 3), 16) < 128, sp[3 * shaded.colors.length + j]);
});

test("width and height are respected: never wider or taller than asked, the image's shape kept", () => {
  for (const [w, h] of [[64, 64], [200, 50], [30, 300], [1, 1], [500, 1], [640, 400]]) {
    const img = image(w, h, () => [200, 100, 50, 255]);
    for (const width of [8, 9, 17, 48, 49, 64, 80, 320]) {
      const d = drawing(img, w, h, { width, background: "keep" });
      assert.ok(d.cols <= width, `${w}x${h} at ${width}: ${d.cols} cols`);
      assert.ok(d.rows <= 120, `${w}x${h} at ${width}: ${d.rows} rows`);
      assert.equal(d.art.length, d.rows);
      for (const l of d.art) assert.equal(l.length, d.cols);
    }
    const d = drawing(img, w, h, { width: 80, height: 20, background: "keep" });
    assert.ok(d.rows <= 20 && d.cols <= 80);
  }
  // a square fills the width; a cell is twice as tall as wide, so it has half as many rows
  const sq = drawing(square(), 64, 64, { width: 30 });
  assert.deepEqual([sq.cols, sq.rows], [30, 15]);
  // 8 by 5 fills 64 columns (/make/ makes it 65, a column past what was asked)
  assert.deepEqual([drawing(image(640, 400, () => [200, 100, 50, 255]), 640, 400, { width: 64, background: "keep" }).cols], [64]);
  // a tall image is limited by the rows, as /make/ keeps a logo to 32 with height: 32
  const tall = drawing(image(10, 100, () => [200, 100, 50, 255]), 10, 100, { width: 80, height: 32, background: "keep" });
  assert.equal(tall.rows, 32);
  assert.ok(tall.cols < 20);
});

// --- the piece --------------------------------------------------------------------------------------------

test("the glint crosses on its period, changes frames only in its band, and loops", () => {
  const p = fromPixels(square(), 64, 64, { width: 40, glint: { every: 4 } });
  assert.equal(p.meta.fps, 30);
  assert.equal(p.meta.loop, 4);
  assert.match(p.meta.note, /glinting/);
  contract(p, [0, 0.3, 0.9, 1.4, 2.2, 3.9, 4.6]);
  const d = drawing(square(), 64, 64, { width: 40 });
  let lo = Infinity, hi = -Infinity;
  d.art.forEach((l, y) => [...l].forEach((ch, x) => ch !== " " && ((lo = Math.min(lo, x + 0.9 * y)), (hi = Math.max(hi, x + 0.9 * y)))));
  const still = snapshot(p, 0);
  for (const t of [0.2, 0.49]) assert.deepEqual(snapshot(p, t), still, `no glint before 0.5 s: t=${t}`);
  let changed = 0;
  for (const t of [0.8, 1.3, 1.9, 2.4]) {
    const at = lo - 5 + ((hi - lo + 10) * (t - 0.5)) / 2;
    const f = snapshot(p, t);
    const lines = f.text.split("\n"), base = still.text.split("\n");
    for (let y = 0; y < d.rows; y++)
      for (let x = 0; x < d.cols; x++) {
        const i = y * d.cols + x;
        if (lines[y][x] === base[y][x] && f.color![i] === still.color![i]) continue;
        changed++;
        assert.ok(Math.abs(x + 0.9 * y - at) < 5, `t=${t}: cell ${x},${y} changed outside the band at ${at.toFixed(2)}`);
        assert.ok(lines[y][x] === "/" || lines[y][x] === base[y][x]);
        // lit, in the lighter runs of the same colour: n and 2n on from it, for the image's n colours
        const n = d.colors.length;
        assert.ok(f.color![i] === still.color![i] + n || f.color![i] === still.color![i] + 2 * n, `t=${t}: colour ${f.color![i]} from ${still.color![i]}`);
      }
    // and it repeats every 4 seconds
    assert.deepEqual(snapshot(p, t + 4), f);
    assert.deepEqual(snapshot(p, t + 8, { paper: true }), snapshot(p, t, { paper: true }));
  }
  assert.ok(changed > 20, `${changed} cells changed`);
  // past the far edge the frame is the still again
  assert.deepEqual(snapshot(p, 3), still);
  // in one ink the glint is the slashes alone
  assert.match(snapshot(p, 1.3, { mono: true }).text, /\//);
  // true is every 5 seconds
  assert.equal(fromPixels(square(), 64, 64, { glint: true }).meta.loop, 5);
});

test("one ink: no palette, the drawing with its white left out, the same on every player", () => {
  const disc = image(60, 60, (x, y) => {
    const r = Math.hypot(x - 30, y - 30);
    return r < 4 ? [255, 255, 255, 255] : r < 22 ? [30, 80, 200, 255] : CLEAR;
  });
  const d = drawing(disc, 60, 60, { width: 30 });
  const mono = fromPixels(disc, 60, 60, { width: 30, color: false });
  assert.equal(mono.meta.palette, undefined);
  assert.equal(snapshot(mono, 0).text, d.mono.join("\n"));
  contract(mono);
  // a coloured piece played as text in one ink draws the same
  const coloured = fromPixels(disc, 60, 60, { width: 30 });
  assert.equal(snapshot(coloured, 0, { mono: true }).text, d.mono.join("\n"));
  assert.equal(snapshot(coloured, 0).text, d.art.join("\n"));
});

test("determinism: the same t gives the same frame, in any order, on any player", () => {
  const p = fromPixels(square(), 64, 64, { glint: true });
  const a = p.default(), b = p.default();
  const color = new Uint8Array(p.meta.cols * p.meta.rows), again = new Uint8Array(color.length);
  const at1 = a(1.2, { color }), first = color.slice();
  b(4.4, { color: again });
  b(0.1, { color: again });
  assert.equal(b(1.2, { color: again }), at1);
  assert.deepEqual(again, first);
  // the same pixels make the same piece
  assert.deepEqual(drawing(square(), 64, 64, { glint: true }), drawing(square(), 64, 64));
  assert.equal(snapshot(fromPixels(square(), 64, 64, { glint: true }), 1.2).text, at1);
  // a non-finite time is the first frame
  assert.equal(a(NaN), a(0));
});

test("Uint8ClampedArray pixels, as ImageData holds them, and longer buffers are read the same", () => {
  const data = square();
  const clamped = new Uint8ClampedArray(data);
  const longer = new Uint8Array(data.length + 100);
  longer.set(data);
  assert.deepEqual(drawing(clamped, 64, 64), drawing(data, 64, 64));
  assert.deepEqual(drawing(longer, 64, 64), drawing(data, 64, 64));
});

test("a frame is quick: under 4 ms at 64 by 24, under 10 ms at 200 by 100", () => {
  for (const width of [64, 200]) {
    const img = image(256, width === 64 ? 192 : 256, (x, y) => [x, y, (x * y) & 255, inside(x, y, 8, 8, 248, 248) ? 255 : 0]);
    const p = fromPixels(img, 256, width === 64 ? 192 : 256, { width, glint: true });
    const frame = p.default();
    const color = new Uint8Array(p.meta.cols * p.meta.rows);
    const t0 = performance.now();
    for (let i = 0; i < 100; i++) frame(i / 30, { color });
    const ms = (performance.now() - t0) / 100;
    assert.ok(ms < (width === 64 ? 4 : 10) * slack, `${p.meta.cols}x${p.meta.rows}: ${ms.toFixed(2)} ms a frame`);
  }
});

test("it is a normal piece: svg() writes it, still or glinting", () => {
  const still = svg(fromPixels(square(), 64, 64, { width: 20, name: "red square" }));
  assert.match(still, /^<svg/);
  assert.match(still, /red square/);
  const glinting = svg(fromPixels(square(), 64, 64, { width: 20, glint: true }), { dark: true });
  assert.match(glinting, /^<svg/);
  assert.ok(glinting.length > still.length);
});

test("name, note and category go into the meta", () => {
  const p = fromPixels(square(), 64, 64, { name: "  red  ", category: "shapes" });
  assert.equal(p.meta.name, "red");
  assert.equal(p.meta.category, "shapes");
  assert.equal(p.meta.note, "red, drawn in ascii");
  assert.equal(fromPixels(square(), 64, 64).meta.name, "image");
  assert.equal(fromPixels(square(), 64, 64).meta.category, "logos");
  assert.equal(fromPixels(square(), 64, 64, { note: "a red square" }).meta.note, "a red square");
  assert.equal(fromPixels(square(), 64, 64, { name: "x".repeat(100) }).meta.note.length, 72);
});

test("fromDrawing makes the same piece as fromPixels, and takes a drawing of your own", () => {
  const d = drawing(square(), 64, 64, { width: 20 });
  const a = fromPixels(square(), 64, 64, { width: 20, glint: true }), b = fromDrawing(d, { glint: true });
  assert.deepEqual(b.meta, a.meta);
  for (const t of [0, 1, 1.5]) assert.deepEqual(snapshot(b, t), snapshot(a, t));
  // by hand: two colours, a hole in one ink
  const mine: Drawing = { style: "logo", cols: 3, rows: 1, colors: [[255, 0, 0], [255, 255, 255]], art: ["8o8"], ink: ["010"], mono: ["8 8"], knocked: true, ground: null };
  const p = fromDrawing(mine);
  assert.deepEqual(snapshot(p, 0, { paper: true }), { text: "8o8", color: Uint8Array.from([0, 1, 0]) });
  assert.equal(snapshot(p, 0, { mono: true }).text, "8 8");
  contract(p);
});

// --- an image in a piece of your own ----------------------------------------------------------------------

// A blue disc with a white dot in it: two colours, and a hole in one ink.
const dotted = () =>
  image(60, 60, (x, y) => {
    const r = Math.hypot(x - 30, y - 30);
    return r < 4 ? [255, 255, 255, 255] : r < 22 ? [30, 80, 200, 255] : CLEAR;
  });

test("the piece carries its drawing", () => {
  const p: ImagePiece = fromPixels(dotted(), 60, 60, { width: 30 });
  assert.deepEqual(p.drawing, drawing(dotted(), 60, 60, { width: 30 }));
  assert.equal(fromDrawing(p.drawing).drawing, p.drawing);
});

test("drawImage draws an image into a piece of your own, as fromPixels draws it, wherever it is put", () => {
  const logo = fromPixels(dotted(), 60, 60, { width: 20, glint: true });
  const d = logo.drawing;
  const at = [7, 3];
  const host = piece({ name: "host", cols: 40, rows: 16, loop: 5, palette: imagePalette(logo, ["#808080"]) }, (t, s) => {
    s.fill(".", 0);
    drawImage(s, logo, at[0], at[1], { t, glint: true });
  });
  for (const paper of [false, true])
    for (const t of [0, 1, 1.4, 2.2]) {
      const mine = snapshot(logo, t, { paper }), there = snapshot(host, t, { paper });
      const own = mine.text.split("\n"), lines = there.text.split("\n");
      for (let y = 0; y < d.rows; y++)
        for (let x = 0; x < d.cols; x++) {
          const i = (y + at[1]) * 40 + x + at[0];
          if (own[y][x] === " ") {
            // blank cells leave what was under them
            assert.equal(lines[y + at[1]][x + at[0]], ".");
            assert.equal(host.meta.palette![there.color![i]], "#808080");
            continue;
          }
          assert.equal(lines[y + at[1]][x + at[0]], own[y][x], `t=${t} ${x},${y}`);
          // the same colour, as #rrggbb, glint and all
          assert.equal(host.meta.palette![there.color![i]], logo.meta.palette![mine.color![y * d.cols + x]], `t=${t} ${x},${y}${paper ? " on paper" : ""}`);
        }
      // and nothing else changed
      assert.equal(lines[0], ".".repeat(40));
    }
  // in one ink, the one-ink drawing: the white dot left out
  const mono = snapshot(host, 0, { mono: true }).text.split("\n");
  d.mono.forEach((l, y) => [...l].forEach((ch, x) => ch !== " " && assert.equal(mono[y + at[1]][x + at[0]], ch)));
  assert.notDeepEqual(d.mono, d.art);
});

test("drawImage clips at the edges, takes a drawing, and draws in one ink or the nearest colours", () => {
  const logo = fromPixels(dotted(), 60, 60, { width: 20 });
  const d = logo.drawing;
  // part off every edge: the part inside is drawn, nothing throws
  for (const [x, y] of [[-5, -2], [12, 6], [-30, 0], [0, -20], [40, 16]]) {
    const p = piece({ name: "edge", cols: 16, rows: 8 }, (_, s) => drawImage(s, d, x, y));
    const lines = snapshot(p).text.split("\n");
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 16; c++) {
        const want = d.mono[r - y]?.[c - x] ?? " ";
        assert.equal(lines[r][c], want, `at ${x},${y}: ${c},${r}`);
      }
  }
  // a piece with no palette: the one-ink drawing, by fractions floored
  const plain = piece({ name: "plain", cols: d.cols + 4, rows: d.rows + 2 }, (_, s) => drawImage(s, logo, 2.7, 1.2));
  const lines = snapshot(plain).text.split("\n");
  assert.equal(lines.slice(1, 1 + d.rows).map((l) => l.slice(2, 2 + d.cols)).join("\n"), d.mono.join("\n"));
  assert.equal(lines[0].trim() + lines.at(-1)!.trim(), "");
  // a palette of your own: each cell the nearest of its colours
  const own = piece({ name: "own", cols: d.cols, rows: d.rows, palette: ["#000000", "#2050c0", "#ffffff"] }, (_, s) => drawImage(s, logo));
  const { text, color } = snapshot(own, 0, { paper: true });
  const blue = d.colors.findIndex(([r]) => r < 100);
  for (let i = 0; i < text.length; i++) {
    const y = Math.floor(i / (d.cols + 1)), x = i % (d.cols + 1);
    if (x === d.cols || text[i] === " ") continue;
    assert.equal(color![y * d.cols + x], d.ink[y][x] === String(blue) ? 1 : 2, `${x},${y}`);
  }
  // a shading, turned round on paper as fromPixels turns it
  const ramp = image(80, 40, (x) => [x * 3, x * 3, x * 3, 255]);
  const shaded = fromPixels(ramp, 80, 40, { width: 24, color: false });
  const host = piece({ name: "shaded", cols: shaded.meta.cols, rows: shaded.meta.rows }, (_, s) => drawImage(s, shaded));
  for (const paper of [false, true]) assert.equal(snapshot(host, 0, { paper }).text, snapshot(shaded, 0, { paper }).text);
  const kept = piece({ name: "kept", cols: shaded.meta.cols, rows: shaded.meta.rows }, (_, s) => drawImage(s, shaded, 0, 0, { invert: false }));
  assert.equal(snapshot(kept, 0, { paper: true }).text, snapshot(shaded, 0).text);
});

test("drawImage says what is wrong with what it is given", () => {
  const logo = fromPixels(square(), 64, 64, { width: 12 });
  const run = (draw: (s: never) => void) => snapshot(piece({ name: "x", cols: 20, rows: 10 }, (_, s) => draw(s as never)));
  assert.throws(() => drawImage(null as never, logo), /drawImage\(\) takes the surface to draw on first/);
  assert.throws(() => run((s) => drawImage(s, logo, NaN, 0)), /takes the column and row of the image's top left as numbers, not NaN and 0/);
  assert.throws(() => run((s) => drawImage(s, {} as never)), /a drawing takes whole numbers of columns/);
  assert.throws(() => run((s) => drawImage(s, null as never)), /drawImage\(\) takes a drawing, as drawing\(\) returns it, or a piece fromImage\(\) made, not null/);
  assert.throws(() => run((s) => drawImage(s, piece({ name: "other", cols: 4, rows: 2 }, () => {}) as never)), /not another piece: lay that one over with compose's layer\(\) or over\(\)/);
  assert.throws(() => run((s) => drawImage(s, logo, 0, 0, { period: 2 } as never)), /drawImage\(\) has no option "period": it takes t, glint and invert/);
  assert.throws(() => run((s) => drawImage(s, logo, 0, 0, { t: "1" } as never)), /t takes the frame's time in seconds, not "1"/);
  assert.throws(() => run((s) => drawImage(s, logo, 0, 0, { glint: { every: 1 } })), /glint\.every takes a number of seconds of 2\.5 or more/);
  assert.throws(() => run((s) => drawImage(s, logo, 0, 0, { invert: "yes" as never })), /invert takes true, false or "auto", not "yes"/);
  // a time that isn't finite is the first frame
  assert.doesNotThrow(() => run((s) => drawImage(s, logo, 0, 0, { t: Infinity, glint: true })));
});

test("imagePalette: your colours first, then the image's and their glint, for each theme", () => {
  const logo = fromPixels(dotted(), 60, 60, { width: 20 });
  const own = logo.meta.palette!, n3 = own.length / 2;
  assert.deepEqual(imagePalette(logo), { light: own.slice(0, n3), dark: own.slice(n3) });
  assert.deepEqual(imagePalette(logo.drawing), imagePalette(logo));
  const one = imagePalette(logo, ["#123456"]);
  assert.deepEqual([one.light[0], one.dark[0]], ["#123456", "#123456"]);
  assert.deepEqual(one.light.slice(1), own.slice(0, n3));
  const two = imagePalette(logo, { light: ["#000000"], dark: ["#ffffff"] });
  assert.deepEqual([two.light[0], two.dark[0]], ["#000000", "#ffffff"]);
  // a piece made with it takes text in your first colour
  const p = piece({ name: "card", cols: 4, rows: 1, palette: two }, (_, s) => s.write(0, 0, "hi"));
  assert.equal(p.meta.palette![snapshot(p, 0, { paper: true }).color![0]], "#000000");
  assert.equal(p.meta.palette![snapshot(p, 0).color![0]], "#ffffff");
  assert.throws(() => imagePalette(logo, ["red"]), /imagePalette\(\) takes colours of your own as a list of #rrggbb, or \{ light, dark \} lists of the same length, not an array of 1/);
  assert.throws(() => imagePalette(logo, { light: ["#000000"], dark: [] }), /lists of the same length/);
  // this image's 2 colours take 12 of the 64, which leaves 26
  assert.throws(() => imagePalette(logo, Array.from({ length: 27 }, () => "#000000")), /this image's 2 colours and their glint take 12 of the 64 a piece can have, which leaves room for 26 of your own, not 27/);
  assert.equal(imagePalette(logo, Array.from({ length: 26 }, () => "#000000")).light.length, 32);
});

test("every option is checked when the piece is made, with what to change", () => {
  const sq = square();
  const bad: [object, RegExp][] = [
    [{ width: 7 }, /width takes a whole number of columns from 8 to 320, not 7/],
    [{ width: 321 }, /width takes .* not 321/],
    [{ width: 40.5 }, /width takes .* not 40\.5/],
    [{ height: 2 }, /height takes a whole number of rows from 3 to 120, not 2/],
    [{ style: "photo" }, /style takes "logo", "shade" or "pixels", not "photo"/],
    [{ background: "drop" }, /background takes "remove" or "keep", not "drop"/],
    [{ color: "yes" }, /color takes true .* or false .*, not "yes"/],
    [{ glint: "yes" }, /glint takes true, false or \{ every: seconds \}, not "yes"/],
    [{ glint: { every: 1 } }, /glint\.every takes a number of seconds of 2\.5 or more \(a glint takes 2 to cross\), not 1/],
    [{ glint: { every: Infinity } }, /glint\.every takes/],
    [{ invert: "on" }, /invert takes true, false or "auto", not "on"/],
    [{ name: "  " }, /name takes a line of text/],
    [{ name: "my\nlogo" }, /name takes a line of text, such as "my logo", not "my\\nlogo"/],
    [{ note: "x".repeat(73) }, /note takes one line of 1 to 72 characters/],
    [{ note: "a\tb" }, /note takes one line of 1 to 72 characters, not "a\\tb"/],
    [{ ramp: "x" }, /a ramp takes a name/],
    [{ category: "pictures" }, /category takes one of/],
    // an option it doesn't take is named, and the one meant where it is near
    [{ colour: false }, /an image has no option "colour" \(did you mean color\?\): it takes width, height, style, .* and category/],
    [{ fps: 12 }, /no option "fps" \(did you mean glint\?\)/],
    [{ size: 40 }, /an image has no option "size": it takes width/],
    [{ glint: { period: 2 } }, /glint has no option "period": it takes every/],
  ];
  for (const [o, re] of bad) {
    assert.throws(() => fromPixels(sq, 64, 64, o as never), re, JSON.stringify(o));
    assert.throws(() => drawing(sq, 64, 64, o as never), /ascii\.rest: /, JSON.stringify(o));
  }
  assert.throws(() => fromPixels(sq, 64, 64, "big" as never), /an image takes an options object/);
  assert.throws(() => fromPixels(sq, 64, 64, [{ width: 40 }] as never), /an image takes an options object, such as \{ width: 48 \}, not an array of 1/);
  // every message starts the kit's way
  assert.throws(() => fromPixels(sq, 64, 64, { width: 7 }), /^Error: ascii\.rest: /);
});

test("pixels it can't take: the wrong type, too few bytes, no size", () => {
  assert.throws(() => drawing([1, 2, 3, 4] as never, 1, 1), /pixels take a Uint8Array or Uint8ClampedArray of RGBA/);
  assert.throws(() => drawing(new Uint8Array(15), 2, 2), /an image of 2 by 2 pixels takes 16 bytes of RGBA, 4 a pixel, not 15/);
  assert.throws(() => drawing(new Uint8Array(0), 0, 0), /takes a width and height in whole pixels of 1 or more, not 0 by 0/);
  assert.throws(() => fromPixels(new Uint8Array(16), 2.5, 2), /whole pixels of 1 or more, not 2\.5 by 2/);
  assert.throws(() => fromPixels(new Uint8Array(16), NaN, 2), /not NaN by 2/);
});

test("a drawing of your own is checked", () => {
  const ok: Drawing = { style: "logo", cols: 2, rows: 1, colors: [[0, 0, 0]], art: ["88"], ink: ["00"], mono: ["88"], knocked: false, ground: null };
  assert.doesNotThrow(() => fromDrawing(ok));
  const bad: [Partial<Drawing>, RegExp][] = [
    [{ cols: 0 }, /whole numbers of columns/],
    [{ style: "x" as never }, /style takes "logo", "shade" or "pixels"/],
    [{ colors: [] }, /colors take 1 to 10 colours/],
    [{ colors: [[0, 0, 256]] }, /colors take 1 to 10 colours/],
    [{ art: ["888"] }, /art takes rows of 2 characters: row 0 is 3/],
    [{ mono: [] }, /mono takes 1 rows, one a line, not 0/],
    [{ ink: ["01"] }, /ink takes, for each drawn cell, a digit for one of its 1 colours: row 0, column 1 is "1"/],
    [{ ink: ["0 "] }, /ink takes, for each drawn cell, a digit for one of its 1 colours: row 0, column 1 is " "/],
    [{ art: ["8 "], ink: ["0x"] }, /row 0, column 1 is "x"/],
    [{ art: ["8\n"] }, /printable characters/],
  ];
  for (const [change, re] of bad) assert.throws(() => fromDrawing({ ...ok, ...change }), re, JSON.stringify(change));
  assert.throws(() => fromDrawing(null as never), /fromDrawing\(\) takes a drawing/);
});

// --- reading a PNG ------------------------------------------------------------------------------------------

test.skip('readPng reads every kind of PNG: each colour type and depth, a palette, tRNS, every filter, interlaced or not', () => {
  // Skipped: Node-only: builds PNG fixtures with node:zlib / reads files with node:fs, or relies on document being undefined; unavailable in the browser-style unit-test runner (see SKIPPED.md).
});

test.skip("readPng says what is wrong with bytes it can't read", () => {
  // Skipped: Node-only: builds PNG fixtures with node:zlib / reads files with node:fs, or relies on document being undefined; unavailable in the browser-style unit-test runner (see SKIPPED.md).
});

test("pixel art typed as text is drawn crisp, a pixel to a half cell, scaled by whole numbers", () => {
  const invader = [
    "..g.....g..",
    "...g...g...",
    "..ggggggg..",
    ".gg.ggg.gg.",
    "ggggggggggg",
    "g.ggggggg.g",
    "g.g.....g.g",
    "...gg.gg...",
  ];
  const p = fromPixels(invader, { g: "#3fb950" }, { width: 40 });
  assert.equal(p.drawing.style, "pixels");
  // 11 pixels at three times their size, and the margin of 2 each side: 37 wide; 8 rows of pixels times 3 in half cells
  assert.deepEqual([p.meta.cols, p.meta.rows], [11 * 3 + 4, (8 * 3) / 2 + 2]);
  const text = snapshot(p, 0, { mono: true }).text;
  assert.match(text, /^[ ▀▄█\n]+$/, "half blocks only, nothing smoothed");
  // the invader's top row: pixels 2 and 8, three columns each, 15 apart, in full blocks then a half for the third row of 3
  const rows = text.split("\n").filter((l) => l.trim());
  assert.equal(rows[0].trim(), "███" + " ".repeat(15) + "███");
  // its one colour, in colour
  const { color } = snapshot(p, 0);
  assert.ok([...color!].some((c) => p.meta.palette![c] === "#3fb950"));
  // a palette's name, a template literal, and an error for a character with no colour
  const heart = fromPixels(`
    .rr.rr.
    rrrrrrr
    .rrrrr.
    ..rrr..
    ...r...
  `, { r: "fire" });
  assert.equal(heart.drawing.art.filter((l) => l.trim()).length > 0, true);
  assert.throws(() => fromPixels(["ab"], { a: "#ff0000" }), /fromPixels' colors has no colour for "b", in row 0: give it one, such as \{ "b": "#3fb950" \}, or type "\." for a clear pixel/);
  assert.throws(() => fromPixels(["a"], { a: 5 } as never), /fromPixels' colors\["a"\] takes #rrggbb or a palette's name, not 5/);
  // RGBA pixels with hard edges and a few colours, smaller than the piece: pixel art too
  const rgba = new Uint8ClampedArray(11 * 8 * 4);
  invader.forEach((l, y) => [...l].forEach((ch, x) => ch === "g" && rgba.set([63, 185, 80, 255], (y * 11 + x) * 4)));
  assert.equal(fromPixels(rgba, 11, 8, { width: 40 }).drawing.style, "pixels");
  assert.equal(snapshot(fromPixels(rgba, 11, 8, { width: 40 }), 0, { mono: true }).text, text);
});

test.skip('readPng turns away a header claiming a huge image before it inflates or makes anything, and fast', () => {
  // Skipped: Node-only: builds PNG fixtures with node:zlib / reads files with node:fs, or relies on document being undefined; unavailable in the browser-style unit-test runner (see SKIPPED.md).
});

test.skip('fromImage knows SVG markup after a prologue, and a megabyte of "<!--" is not markup and takes no time to tell', () => {
  // Skipped: Node-only: builds PNG fixtures with node:zlib / reads files with node:fs, or relies on document being undefined; unavailable in the browser-style unit-test runner (see SKIPPED.md).
});

test.skip('readPng turns away a decompression bomb: image data inflating past what its size takes fails as soon as it does', () => {
  // Skipped: Node-only: builds PNG fixtures with node:zlib / reads files with node:fs, or relies on document being undefined; unavailable in the browser-style unit-test runner (see SKIPPED.md).
});

test.skip('fromImage in Node reads a PNG by its path, a file: URL, a Blob or a data: URL, as fromPixels draws it', () => {
  // Skipped: Node-only: builds PNG fixtures with node:zlib / reads files with node:fs, or relies on document being undefined; unavailable in the browser-style unit-test runner (see SKIPPED.md).
});

test.skip("in Node, a PNG past 4096 pixels across is drawn down first, as a browser's canvas draws it, and comes out as the whole one does", () => {
  // Skipped: Node-only: builds PNG fixtures with node:zlib / reads files with node:fs, or relies on document being undefined; unavailable in the browser-style unit-test runner (see SKIPPED.md).
});

test.skip('the example assets: the python logo in its two colours, the moon in greys', () => {
  // Skipped: Node-only: builds PNG fixtures with node:zlib / reads files with node:fs, or relies on document being undefined; unavailable in the browser-style unit-test runner (see SKIPPED.md).
});

test.skip('the examples: each exports a piece as its default, which keeps the frame contract', () => {
  // Skipped: Node-only: builds PNG fixtures with node:zlib / reads files with node:fs, or relies on document being undefined; unavailable in the browser-style unit-test runner (see SKIPPED.md).
});

// --- in a browser ---------------------------------------------------------------------------------------------

test.skip("fromImage reads a Blob, a URL, an <img>, a bitmap and a canvas through createImageBitmap and a canvas", () => {
  // Skipped: jsdom does not implement the browser's Image/URL.createObjectURL image decode path used by fromImage's SVG branch (see SKIPPED.md).
});
