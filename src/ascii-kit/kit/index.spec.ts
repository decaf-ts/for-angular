// Ported from upstream src/kit/index.test.ts (Vitest). Skipped tests: see src/ascii/parity/SKIPPED.md.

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

import * as core from "./core";
import * as math from "./math";
import * as draw from "./draw";
import * as fieldModule from "./field";
import * as shapes3d from "./shapes3d";
import * as particles from "./particles";
import * as fx from "./fx";
import * as compose from "./compose";
import * as image from "./image";
import * as materials from "./materials";
import * as vector from "./vector";
import * as recipePalettes from "./recipes/palettes";
import * as recipeWords from "./recipes/words";
import * as recipeLooks from "./recipes/looks";
import * as recipeMotion from "./recipes/motion";
import * as recipeWidgets from "./recipes/widgets";
import * as donutPiece from "../../ascii/pieces/donut";
import * as kit from "./index";

// Every module's values, so a new export can't be left out of ascii.rest/kit. glyphs.ts is image's data, not API,
// mirror.ts is flip()'s table of mirrored characters, which spinning() shares, and recipes/checks.ts is the recipes' own
// checking.
const recipes = ["recipes/palettes", "recipes/words", "recipes/looks", "recipes/motion", "recipes/widgets"];
const modules = ["core", "math", "draw", "field", "shapes3d", "particles", "fx", "compose", "image", "materials", "vector", ...recipes];

const moduleImports: Record<string, Record<string, unknown>> = {
  core,
  math,
  draw,
  field: fieldModule,
  shapes3d,
  particles,
  fx,
  compose,
  image,
  materials,
  vector,
  "recipes/palettes": recipePalettes,
  "recipes/words": recipeWords,
  "recipes/looks": recipeLooks,
  "recipes/motion": recipeMotion,
  "recipes/widgets": recipeWidgets,
};

test("ascii.rest/kit exports every value of every module, each the module's own", async () => {
  for (const name of modules) {
    const mod = moduleImports[name];
    for (const [key, value] of Object.entries(mod)) {
      assert.ok(key in kit, `${name}.ts exports ${key}, which index.ts leaves out`);
      assert.equal((kit as Record<string, unknown>)[key], value, `index.ts's ${key} is not ${name}.ts's`);
    }
  }
});

test("no two modules export a value under one name", async () => {
  const seen = new Map<string, string>();
  for (const name of modules) {
    const mod = moduleImports[name];
    for (const [key, value] of Object.entries(mod)) {
      const other = seen.get(key);
      // math re-exports core's maths, the same values.
      if (other && (kit as Record<string, unknown>)[key] !== value) assert.fail(`${other}.ts and ${name}.ts both export ${key}`);
      seen.set(key, name);
    }
  }
});

test("ascii.rest/kit/recipes is the recipes and nothing else, each the kit's own", async () => {
  const sub = (await import("./recipes/index")) as Record<string, unknown>;
  const all = new Set<string>();
  for (const name of recipes) for (const key of Object.keys(moduleImports[name])) all.add(key);
  assert.deepEqual(Object.keys(sub).sort(), [...all].sort());
  for (const [key, value] of Object.entries(sub)) assert.equal((kit as Record<string, unknown>)[key], value, `recipes' ${key} is not the kit's`);
});

test("a recipe made through the index plays: a sea in one line", () => {
  const sea = kit.sea({ palette: "ocean" });
  assert.equal(kit.snapshot(sea, 1).text, kit.snapshot(sea, 1 + sea.meta.loop!).text);
  assert.equal(kit.snapshot(sea, 1).text.split("\n").length, sea.meta.rows);
});

test("one colour vocabulary: every option that takes colours takes a palette's name, the looks' and the materials' alike", () => {
  const svgIcon = `<svg viewBox="0 0 10 10"><path d="M1 1h8v8H1z" fill="currentColor"/></svg>`;
  const pieces = [
    kit.picture([kit.shape(kit.cup(), kit.water({ colors: "ocean" }))]),
    kit.sea({ palette: "water" }),
    kit.scene({}, kit.torus({ color: "ocean" })),
    kit.particles({ cols: 20, rows: 6 }, kit.presets.snow({ cols: 20, rows: 6 }, { colors: "ocean" })),
    kit.particles({ cols: 20, rows: 6 }, "snow", { colors: "ice" }),
    kit.field({ colors: "ocean" }, (x) => 0.5 + 0.5 * x),
    kit.glint("hello", { color: "gold" }),
    kit.rainbow("hello", { colors: "candy" }),
    kit.piece({ name: "dot", cols: 1, rows: 1, palette: "ocean" }, (t, s) => s.set(0, 0, "o", 3)),
    kit.scene({ colors: "ocean" }, kit.sphere()),
    kit.layer(new kit.Surface(8, 2), { src: "hi", color: "ocean" }),
    kit.fromSvg(svgIcon, { width: 8, color: "ocean" }),
    kit.spinning(kit.torus({ color: "fire" })),
    kit.gauge({ color: "cola" }),
  ];
  for (const p of pieces) {
    assert.ok(p.meta.palette && p.meta.palette.length >= 2, p.meta.name);
    assert.equal(kit.snapshot(p, 1).text.split("\n").length, p.meta.rows);
  }
  // a name in both tables is the looks' palette for a look, the material's for a material
  assert.ok(kit.flames({ palette: "fire" }).meta.palette!.includes(kit.schemes.fire.dark.at(-1)!));
  assert.deepEqual(kit.colorsOf("fire"), { light: [...kit.schemes.fire.light], dark: [...kit.schemes.fire.dark] });
  assert.deepEqual(kit.colorsOf("fire", "colors", "materials"), { light: [...kit.materialColors.fire.light], dark: [...kit.materialColors.fire.dark] });
  assert.deepEqual(kit.colorOf("ocean"), { light: "#025a8c", dark: "#00b4d8" });
  assert.deepEqual(kit.colorOf("#123456"), { light: "#123456", dark: "#123456" });
  assert.throws(() => kit.colorsOf("oceans"), /did you mean "ocean"\?/);
});

test("every kit piece chains: recipes, scenes, particles, layouts, effects, images and library pieces through pieceOf()", async () => {
  const donut = donutPiece;
  const love = kit.pulsing(kit.heart());
  // the line that crashed: stars().behind(...) gave a piece with no methods
  const space = kit.stars().behind(love).named("love in space");
  assert.equal(space.meta.name, "love in space");
  const made = [
    kit.spinning(kit.torus()),
    kit.gauge({ label: "cpu" }),
    kit.scene({}, kit.cube()),
    kit.particles({ cols: 20, rows: 6 }, "snow"),
    kit.picture([kit.shape(kit.cup())]),
    kit.row(["a", "b"]),
    kit.glint("hi"),
    kit.field(() => 0.5),
    kit.fromPixels(new Uint8ClampedArray(4 * 16 * 16).fill(255), 16, 16, { width: 8 }),
    kit.pieceOf(donut),
    kit.asPiece("text"),
    kit.typewriter("hello"),
    kit.over("hi", kit.sea()),
  ];
  for (const p of made) {
    for (const m of ["named", "note", "over", "behind", "speed", "delay", "repeat", "freeze", "pad", "border", "crop", "flip", "scale", "glint", "shake", "glitch", "wave", "fade", "dissolve", "rainbow", "hueCycle", "outline", "shadow", "scan", "typeIn"])
      assert.equal(typeof (p as unknown as Record<string, unknown>)[m], "function", `${p.meta.name}.${m}`);
    const q = (p as kit.KitPiece).named("renamed").border({ title: true }).glint({ every: "rarely" });
    assert.equal(kit.snapshot(q, 1).text.split("\n").length, q.meta.rows);
  }
  // spinning(...).over(sea()) and gauge().named() read as they say
  assert.equal(kit.gauge().named("cpu").meta.name, "cpu");
  assert.equal(kit.spinning(kit.torus()).over(kit.sea()).meta.cols, 64);
  assert.equal(kit.snapshot(kit.pieceOf(donut).speed(2), 1).text, kit.snapshot(donut, 2).text, "twice as fast");
  // a piece is still a plain { meta, default } to everything that plays it
  const plain = kit.chained(donut);
  assert.equal(plain.default, donut.default);
  assert.equal(kit.snapshot(plain, 1).text, kit.snapshot(donut, 1).text);
});

test.skip('npx ascii.rest play and svg take a file of your own: its default export', () => {
  // Skipped: Node-only: CLI/terminal and temporary .ts module loading are excluded from the browser-targeted port (see SKIPPED.md).
});

test.skip('<ascii-art src> plays a kit file, its default export a piece, and a module that exports meta itself', () => {
  // Skipped: Node-only: CLI/terminal and temporary .ts module loading are excluded from the browser-targeted port (see SKIPPED.md).
});

test.skip("npx ascii.rest play --watch plays every save, an editor's that writes a new file over the old one too", () => {
  // Skipped: Node-only: CLI/terminal and temporary .ts module loading are excluded from the browser-targeted port (see SKIPPED.md).
});

test("a piece made through the index plays: the three-line field", () => {
  const sea = kit.field({ name: "sea", cols: 48, rows: 10, ramp: "blocks", colors: ["#0b3d91", "#7fdbff"], period: 2 }, (x, y, t, at) =>
    0.5 + 0.5 * Math.sin(x * 6 + y * 2 + kit.TAU * at.phase),
  );
  assert.equal(sea.meta.loop, 2);
  const { text } = kit.snapshot(sea, 1);
  assert.equal(text.split("\n").length, 10);
  assert.ok(text.split("\n").every((l) => l.length === 48));
  assert.equal(kit.snapshot(sea, 1).text, kit.snapshot(sea, 3).text);
});
