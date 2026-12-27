// Ported from upstream src/kit/recipes/palettes.test.ts (Vitest). Skipped tests: see src/ascii/parity/SKIPPED.md.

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

import { INK, Palette, isHex, snapshot } from "../core";
import { field } from "../field";
import { picture, shape, sky, water } from "../materials";
import { particles, presets } from "../particles";
import { banner } from "@decaf-ts/for-angular/ascii-core";
import { palette, schemeOf, schemes, type SchemeName } from "./palettes";

const names = Object.keys(schemes) as SchemeName[];

test("the palettes the looks promise are all there, each a list for a light page and one for a dark page", () => {
  for (const want of ["ocean", "sunset", "neon", "fire", "aurora", "forest", "candy", "mono", "ink", "paper", "github"]) assert.ok(names.includes(want as SchemeName), want);
  for (const n of names) {
    const { light, dark } = schemes[n];
    assert.ok(light.length >= 1 && light.length === dark.length, `${n}: as many colours for each page`);
    for (const c of [...light, ...dark]) assert.ok(isHex(c), `${n}: ${c}`);
    // Each is a palette the kit's core takes as it is.
    new Palette(palette(n));
  }
  assert.deepEqual(palette("ink"), { light: [INK.light], dark: [INK.dark] });
});

// Relative luminance, 0 (black) to 1 (white), as WCAG measures it.
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

test("faint to strong: on a dark page the strongest colour is the brightest, on a light page the deepest", () => {
  for (const n of names) {
    if (n === "ink") continue;
    const { light, dark } = schemes[n];
    assert.ok(luminance(dark.at(-1)!) > luminance(dark[0]), `${n} dark`);
    assert.ok(luminance(light.at(-1)!) < luminance(light[0]), `${n} light`);
    // The strongest ink reads on its page: dark enough on white, bright enough on GitHub's dark ground.
    assert.ok(luminance(light.at(-1)!) < 0.2, `${n}: the light page's strongest colour is too pale`);
    assert.ok(luminance(dark.at(-1)!) > 0.2, `${n}: the dark page's strongest colour is too dim`);
  }
});

test("palette() gives a copy, so changing it changes nothing else", () => {
  const a = palette("ocean");
  (a.light as string[])[0] = "#000000";
  assert.notEqual(palette("ocean").light[0], "#000000");
  assert.notEqual(schemes.ocean.light[0], "#000000");
});

test("palette() and schemeOf() throw, naming the palettes, for anything else", () => {
  assert.throws(() => palette("oceans"), /palette\(\) takes a palette's name, one of ocean, sunset, .* not "oceans"/);
  assert.throws(() => palette(3 as unknown as string), /not 3/);
  assert.throws(() => schemeOf("x", "blue"), /x takes a palette's name/);
  assert.throws(() => schemeOf("x", []), /x takes colours as #rrggbb, one or more, not \[\]/);
  assert.throws(() => schemeOf("x", ["#fff"]), /x takes colours as #rrggbb, one or more/);
  assert.throws(() => schemeOf("x", Array(33).fill("#ffffff")), /x takes 1 to 32 colours for each page, not 33/);
  assert.throws(() => schemeOf("x", { light: ["#ffffff"], dark: [] }), /\{ light, dark \}/);
  assert.throws(() => schemeOf("x", 7), /x takes a palette's name/);
});

test("schemeOf() takes a name, one colour, a list, or { light, dark }", () => {
  assert.deepEqual(schemeOf("x", "#ff0000"), { light: ["#ff0000"], dark: ["#ff0000"] });
  assert.deepEqual(schemeOf("x", ["#ff0000", "#00ff00"]), { light: ["#ff0000", "#00ff00"], dark: ["#ff0000", "#00ff00"] });
  assert.deepEqual(schemeOf("x", { light: ["#111111"], dark: ["#eeeeee"] }), { light: ["#111111"], dark: ["#eeeeee"] });
  assert.deepEqual(schemeOf("x", "neon"), palette("neon"));
});

test("one name colours anything in the kit that takes colours: a field, a material, particles and a banner", () => {
  const f = field({ cols: 20, rows: 6, colors: palette("ocean") }, (x) => 0.5 + 0.5 * x);
  assert.ok(f.meta.palette!.includes(schemes.ocean.dark.at(-1)!));
  const glass = picture([shape(sky(), water({ colors: palette("sunset") }))], { cols: 20, rows: 6 });
  assert.ok(snapshot(glass, 1).text.trim().length > 0);
  const snow = particles({ cols: 20, rows: 6 }, presets.snow({ cols: 20, rows: 6 }).map((s) => ({ ...s, colors: palette("ice") })));
  assert.ok(snow.meta.palette!.length > 0);
  const sign = banner("hi", { color: palette("candy") });
  assert.ok(sign.meta.palette!.includes(schemes.candy.dark[0]));
});
