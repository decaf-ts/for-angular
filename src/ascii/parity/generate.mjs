#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';

const HERE = dirname(fileURLToPath(import.meta.url));
const ASCII_DIR = resolve(HERE, '..');
const REPO_ROOT = resolve(HERE, '../../..');
const FIXTURES_DIR = resolve(HERE, 'fixtures');
const DEFAULT_UPSTREAM = '/tmp/ascii';
const CLOCK_FREEZE = Date.UTC(2026, 0, 15, 9, 30, 45, 123);
const CLOCK_FREEZE_ISO = new Date(CLOCK_FREEZE).toISOString();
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
const TIMES = [0.5, 1, 2.5];
const TRACE_TICKS = 1;

export function freezeClock() {
  process.env.TZ = 'UTC';
  const RealDate = Date;
  class FrozenDate extends RealDate {
    constructor(...args) {
      if (args.length === 0) super(CLOCK_FREEZE);
      else super(...args);
    }
    static now() {
      return CLOCK_FREEZE;
    }
  }
  globalThis.Date = FrozenDate;
  return () => {
    globalThis.Date = RealDate;
  };
}

const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const utf8 = (text) => Buffer.byteLength(text, 'utf8');
const b64 = (bytes) => Buffer.from(bytes).toString('base64');

function digest(text, color) {
  return {
    textSha256: sha256(text, 'utf8'),
    textBytes: utf8(text),
    colorSha256: color ? sha256(Buffer.from(color)) : null,
    colorBytes: color ? color.length : 0,
  };
}

function assertFrameContract(meta, text, label) {
  const lines = text.split('\n');
  if (lines.length !== meta.rows) {
    throw new Error(`${label}: wrote ${lines.length} rows, meta.rows is ${meta.rows}`);
  }
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].length !== meta.cols) {
      throw new Error(`${label}: row ${i} is ${lines[i].length} columns, meta.cols is ${meta.cols}`);
    }
  }
  return { rows: lines.length, cols: lines[0]?.length ?? 0 };
}

function makePlayer(mod) {
  const meta = mod.meta;
  const options = { ...(meta.options ?? {}) };
  const frame = mod.default(options);
  return (t, paper) => {
    const color = meta.palette ? new Uint8Array(meta.cols * meta.rows) : null;
    const env = { paper, ...(color ? { color } : {}) };
    const text = frame(t, env);
    return { text, color };
  };
}

export async function buildPortBundle() {
  const dir = mkdtempSync(join(tmpdir(), 'ascii-parity-port-'));
  const entry = join(dir, 'entry.mjs');
  const outfile = join(dir, 'bundle.mjs');
  const spec = (rel) => JSON.stringify(join(ASCII_DIR, rel));
  writeFileSync(
    entry,
    [
      `export { load, names, canvas, isPiece } from ${spec('library.ts')};`,
      `export { banner, drawable, fonts, shadows } from ${spec('banner.ts')};`,
      `export { svg, bannerSvg, loopOf, part, wrap, namespaced, inkOf } from ${spec('svg.ts')};`,
      `export { mount, pieceIn } from ${spec('mount.ts')};`,
      `export { cellWidth } from ${spec('width.ts')};`,
      `export * as kit from ${spec('../ascii-kit/kit/index.ts')};`,
    ].join('\n')
  );
  await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    outfile,
    mainFields: ['module', 'main'],
    resolveExtensions: ['.ts', '.mjs', '.js', '.json'],
    tsconfig: join(REPO_ROOT, 'tsconfig.json'),
    logLevel: 'silent',
  });
  const port = await import(pathToFileURL(outfile).href);
  return {
    port,
    dir,
    cleanup: () => rmSync(dir, { recursive: true, force: true }),
  };
}

export async function loadUpstream(root) {
  assertUpstream(root);
  const url = (rel) => pathToFileURL(join(root, rel)).href;
  const library = await import(url('src/library.ts'));
  const banner = await import(url('src/banner.ts'));
  const svg = await import(url('src/svg.ts'));
  const kit = await import(url('src/kit/index.ts'));
  const mount = await import(url('src/mount.ts'));
  const width = await import(url('src/width.ts'));
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  const readmeMatch = readme.match(/(\d+)\s+pieces/);
  const readmeStatedPieces = readmeMatch ? Number(readmeMatch[1]) : null;
  const pieceFiles = readdirSync(join(root, 'src/pieces')).filter((f) => f.endsWith('.ts') && f !== 'index.ts').length;
  const loadEntries = Object.keys(library.load).length;
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  return {
    root,
    library,
    banner: banner.banner,
    drawable: banner.drawable,
    fonts: banner.fonts,
    shadows: banner.shadows,
    svg: svg.svg,
    bannerSvg: svg.bannerSvg,
    loopOf: svg.loopOf,
    kit,
    mount: mount.mount,
    pieceIn: mount.pieceIn,
    cellWidth: width.cellWidth,
    baseline: {
      version: pkg.version,
      readmeStatedPieces,
      pieceFiles,
      loadEntries,
    },
  };
}

function assertUpstream(root) {
  const required = [
    'package.json',
    'README.md',
    'src/library.ts',
    'src/mount.ts',
    'src/banner.ts',
    'src/svg.ts',
    'src/kit/index.ts',
    'src/pieces/index.ts',
  ];
  for (const rel of required) {
    if (!existsSync(join(root, rel))) throw new Error(`upstream clone missing ${rel}: ${root}`);
  }
}

function pickRepresentatives(entries) {
  const selected = [];
  for (const category of CATEGORIES) {
    const inCat = Object.keys(entries)
      .filter((name) => entries[name].category === category)
      .sort()
      .sort((a, b) => entries[a].cols * entries[a].rows - entries[b].cols * entries[b].rows || a.localeCompare(b));
    if (!inCat.length) throw new Error(`category ${category} has no pieces`);
    const canvasNames = inCat.filter((name) => entries[name].canvas);
    const textNames = inCat.filter((name) => !entries[name].canvas);
    if (canvasNames.length) selected.push({ name: canvasNames[0], category, surface: 'canvas' });
    if (textNames.length) selected.push({ name: textNames[0], category, surface: 'text' });
  }
  return selected;
}

const BANNER_CASES = [
  { id: 'default-hi', text: 'hi', options: {} },
  {
    id: 'fade-rounded-type',
    text: 'hello',
    options: { shadow: 'rounded', color: ['#f97316', '#f778ba'], effect: 'type' },
  },
  {
    id: 'tall-still',
    text: 'ASCII',
    options: {
      font: 'tall',
      pixel: 1,
      gap: 1,
      shadow: 'none',
      effect: 'still',
      pad: [1, 2],
      color: { light: '#0b3d91', dark: '#7fdbff' },
    },
  },
];

const SVG_CASES = [
  {
    id: 'banner-type-svg',
    kind: 'svg',
    build: ({ banner, svg }) => {
      const piece = banner('hi', { effect: 'type', color: '#f97316' });
      const options = { dark: false, fps: 2 };
      return { piece, options, output: svg(piece, options) };
    },
  },
  {
    id: 'sea-svg',
    kind: 'svg',
    build: ({ kit, svg }) => {
      const piece = kit.sea({ cols: 16, rows: 8, palette: 'ocean', period: 2 });
      return { piece, options: { dark: true, seconds: 2, fps: 2 }, output: svg(piece, { dark: true, seconds: 2, fps: 2 }) };
    },
  },
  {
    id: 'banner-svg-tagline-art',
    kind: 'bannerSvg',
    build: ({ kit, bannerSvg }) => {
      const art = kit.sea({ cols: 16, rows: 8, palette: 'ocean', period: 2 });
      const options = { tagline: 'parity', art, place: 'left', dark: true, fps: 2 };
      return { output: bannerSvg('ascii', options), options: { ...options, art: '<sea>' } };
    },
  },
];

const KIT_CASES = [
  {
    id: 'sea',
    build: (kit) => {
      const piece = kit.sea({ cols: 24, rows: 8, palette: 'ocean' });
      return { piece, snapshots: [1] };
    },
  },
  {
    id: 'spinning-torus',
    build: (kit) => {
      const piece = kit.spinning(kit.torus(), { speed: 'normal' });
      return { piece, snapshots: [1] };
    },
  },
  {
    id: 'field-blocks',
    build: (kit) => {
      const piece = kit.field(
        {
          name: 'sea-field',
          cols: 24,
          rows: 8,
          ramp: 'blocks',
          colors: ['#0b3d91', '#7fdbff'],
          period: 2,
        },
        (x, y, t) => 0.5 + 0.5 * Math.sin(x * 6 + y * 2 + Math.PI * t)
      );
      return { piece, snapshots: [1.5] };
    },
  },
  {
    id: 'particles-snow',
    build: (kit) => {
      const piece = kit.particles({ cols: 24, rows: 8 }, 'snow');
      return { piece, snapshots: [1] };
    },
  },
  {
    id: 'gauge',
    build: (kit) => {
      const piece = kit.gauge({ label: 'cpu' });
      return { piece, snapshots: [1] };
    },
  },
];

function metaSummary(meta) {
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

function stableEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function assertEqual(actual, expected, label) {
  if (!stableEqual(actual, expected)) {
    throw new Error(`${label}: parity mismatch\n  actual:   ${JSON.stringify(actual).slice(0, 400)}\n  expected: ${JSON.stringify(expected).slice(0, 400)}`);
  }
}

function collectSyntheticPieces() {
  const palette = Array.from({ length: 10 }, (_, i) => '#' + String(i).repeat(6));
  const make = (cols, rows, text, colors, fps = 0) => ({
    meta: { name: 'test', category: 'ui', note: 'test', cols, rows, fps, palette, ground: '#000000', cell: 1 },
    default: () => (t, env) => {
      env?.color?.set(colors);
      return text(t);
    },
  });
  return {
    'synthetic-color-grid': make(3, 3, () => 'abc\ndef\nghi', [0, 1, 2, 3, 4, 5, 6, 7, 8]),
    'synthetic-wide': make(4, 2, () => '新AB \nabcd', [1, 2, 3, 4, 5, 6, 7, 8]),
    'synthetic-clear-tick': make(3, 1, (t) => (t ? 'aA ' : '新A '), [1, 1, 1], 30),
  };
}

async function traceMount(mountFn, piece) {
  const g = globalThis;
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
  const saved = new Map(names.map((name) => [name, Object.getOwnPropertyDescriptor(g, name)]));
  const define = (name, value) =>
    Object.defineProperty(g, name, { value, configurable: true, writable: true, enumerable: true });
  const slots = new Map();
  const drawn = [];
  const cleared = [];
  const frames = [];
  let seen;
  let slot = '';
  class Canvas {
    style = {};
    clientWidth = 100 * piece.meta.cols;
    width = 0;
    height = 0;
    atlas;
    constructor(atlas = false) {
      this.atlas = atlas;
    }
    getContext() {
      if (this.atlas) {
        return {
          fillStyle: '',
          rect: (x, y) => {
            slot = `${x + 1},${y + 1}`;
          },
          fillText(ch) {
            slots.set(slot, `${ch} ${this.fillStyle}`);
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
        fillRect: (x, y, w) => cleared.push(`${x / 100},${y / 100}+${w / 100}`),
        clearRect() {},
        drawImage: (_image, sx, sy, _sw, _sh, dx, dy, dw) =>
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
      constructor(cb) {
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
  define('requestAnimationFrame', (cb) => frames.push(cb));
  define('cancelAnimationFrame', () => {});
  let stop;
  try {
    const el = new Canvas(false);
    stop = mountFn(el, piece);
    const initial = { drawn: [...drawn], cleared: [...cleared] };
    const ticks = [];
    const tickCount = piece.meta.fps ? TRACE_TICKS : 0;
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

async function collectSurface(label, api) {
  const { load, names, canvas, banner, svg, bannerSvg, kit, mount } = api;
  const pieceModules = new Map();
  for (const name of [...names].sort()) pieceModules.set(name, await load[name]());

  const piecesT0 = { clockFreeze: CLOCK_FREEZE_ISO, hash: 'sha256', pieces: {} };
  const metaByPiece = {};
  for (const [name, mod] of pieceModules) {
    const meta = mod.meta;
    metaByPiece[name] = meta;
    const dark = makePlayer(mod)(0, false);
    const paper = makePlayer(mod)(0, true);
    const measured = assertFrameContract(meta, dark.text, `${label}:${name}:dark`);
    assertFrameContract(meta, paper.text, `${label}:${name}:paper`);
    piecesT0.pieces[name] = {
      cols: meta.cols,
      rows: meta.rows,
      fps: meta.fps,
      category: meta.category,
      palette: meta.palette ? meta.palette.length : 0,
      canvas: Boolean(meta.palette),
      measured,
      dark: digest(dark.text, dark.color),
      paper: digest(paper.text, paper.color),
    };
  }

  const reps = pickRepresentatives(piecesT0.pieces);
  const animated = { times: TIMES, selection: {}, pieces: {} };
  for (const rep of reps) {
    const key = `${rep.category}:${rep.surface}`;
    animated.selection[key] = rep.name;
    const mod = pieceModules.get(rep.name);
    const meta = mod.meta;
    const player = makePlayer(mod);
    const frames = [];
    player(0, false);
    for (const t of TIMES) {
      const frame = player(t, false);
      assertFrameContract(meta, frame.text, `${label}:${rep.name}:t${t}`);
      frames.push({
        t,
        text: frame.text,
        ...digest(frame.text, frame.color),
        color: frame.color ? b64(frame.color) : null,
      });
    }
    animated.pieces[rep.name] = {
      category: meta.category,
      surface: rep.surface,
      cols: meta.cols,
      rows: meta.rows,
      frames,
    };
  }

  const bannerOut = { cases: [] };
  for (const testCase of BANNER_CASES) {
    const piece = banner(testCase.text, testCase.options);
    const meta = piece.meta;
    const player = makePlayer(piece);
    const frames = [0, ...TIMES].map((t) => {
      const frame = player(t, false);
      assertFrameContract(meta, frame.text, `${label}:banner:${testCase.id}:t${t}`);
      return { t, text: frame.text, ...digest(frame.text, frame.color), color: frame.color ? b64(frame.color) : null };
    });
    bannerOut.cases.push({
      id: testCase.id,
      text: testCase.text,
      options: testCase.options,
      meta: metaSummary(meta),
      frames,
    });
  }

  const svgOut = { cases: [] };
  for (const testCase of SVG_CASES) {
    const built = testCase.build({ banner, svg, bannerSvg, kit });
    svgOut.cases.push({
      id: testCase.id,
      kind: testCase.kind,
      options: testCase.kind === 'bannerSvg' ? built.options : built.options,
      bytes: utf8(built.output),
      sha256: sha256(built.output, 'utf8'),
      output: built.output,
    });
  }

  const kitOut = { cases: [] };
  for (const testCase of KIT_CASES) {
    const { piece, snapshots } = testCase.build(kit);
    const meta = piece.meta;
    const frames = snapshots.map((t) => {
      const snapshot = kit.snapshot(piece, t);
      assertFrameContract(meta, snapshot.text, `${label}:kit:${testCase.id}:t${t}`);
      return {
        t,
        text: snapshot.text,
        ...digest(snapshot.text, snapshot.color),
        color: snapshot.color ? b64(snapshot.color) : null,
      };
    });
    kitOut.cases.push({ id: testCase.id, meta: metaSummary(meta), frames });
  }

  const traceOut = { cases: {} };
  for (const [name, piece] of Object.entries(collectSyntheticPieces())) {
    traceOut.cases[name] = await traceMount(mount, piece);
  }
  for (const name of ['autumn', 'scala']) {
    traceOut.cases[name] = await traceMount(mount, pieceModules.get(name));
  }

  return {
    piecesT0,
    animated,
    banner: bannerOut,
    svg: svgOut,
    kit: kitOut,
    canvasTrace: traceOut,
    counts: {
      pieceFiles: names.length,
      loadEntries: Object.keys(load).length,
      canvasPieces: canvas.size,
      metaByPiece,
    },
  };
}

export function compareSurfaces(upstreamSurface, portSurface) {
  assertEqual(portSurface.counts.pieceFiles, upstreamSurface.counts.pieceFiles, 'piece file count');
  assertEqual(portSurface.counts.loadEntries, upstreamSurface.counts.loadEntries, 'load entry count');
  assertEqual(portSurface.counts.canvasPieces, upstreamSurface.counts.canvasPieces, 'canvas piece count');
  for (const name of Object.keys(upstreamSurface.piecesT0.pieces).sort()) {
    assertEqual(
      portSurface.piecesT0.pieces[name],
      upstreamSurface.piecesT0.pieces[name],
      `pieces-t0 ${name}`
    );
  }
  assertEqual(portSurface.animated, upstreamSurface.animated, 'animated frames');
  assertEqual(portSurface.banner, upstreamSurface.banner, 'banner outputs');
  assertEqual(portSurface.svg, upstreamSurface.svg, 'svg outputs');
  assertEqual(portSurface.kit, upstreamSurface.kit, 'kit outputs');
  assertEqual(portSurface.canvasTrace, upstreamSurface.canvasTrace, 'canvas trace');
}

export async function collectPort() {
  const unfreeze = freezeClock();
  const built = await buildPortBundle();
  try {
    const api = {
      load: built.port.load,
      names: built.port.names,
      canvas: built.port.canvas,
      banner: built.port.banner,
      svg: built.port.svg,
      bannerSvg: built.port.bannerSvg,
      kit: built.port.kit,
      mount: built.port.mount,
    };
    const surface = await collectSurface('port', api);
    return {
      piecesT0: surface.piecesT0,
      animated: surface.animated,
      banner: surface.banner,
      svg: surface.svg,
      kit: surface.kit,
      canvasTrace: surface.canvasTrace,
      counts: surface.counts,
    };
  } finally {
    built.cleanup();
    unfreeze();
  }
}

export async function collectUpstreamFor(root) {
  const unfreeze = freezeClock();
  try {
    const upstream = await loadUpstream(root);
    const api = {
      load: upstream.library.load,
      names: upstream.library.names,
      canvas: upstream.library.canvas,
      banner: upstream.banner,
      svg: upstream.svg,
      bannerSvg: upstream.bannerSvg,
      kit: upstream.kit,
      mount: upstream.mount,
    };
    const surface = await collectSurface('upstream', api);
    return { surface, baseline: upstream.baseline, upstream };
  } finally {
    unfreeze();
  }
}

export function readFixtures() {
  const read = (name) => JSON.parse(readFileSync(join(FIXTURES_DIR, name), 'utf8'));
  return {
    provenance: read('provenance.json'),
    piecesT0: read('pieces-t0.json'),
    animated: read('animated.json'),
    banner: read('banner.json'),
    svg: read('svg.json'),
    kit: read('kit.json'),
    canvasTrace: read('canvas-trace.json'),
  };
}

export function compareToFixtures(fixtures, actual) {
  assertEqual(actual.piecesT0, fixtures.piecesT0, 'checked-in pieces-t0.json');
  assertEqual(actual.animated, fixtures.animated, 'checked-in animated.json');
  assertEqual(actual.banner, fixtures.banner, 'checked-in banner.json');
  assertEqual(actual.svg, fixtures.svg, 'checked-in svg.json');
  assertEqual(actual.kit, fixtures.kit, 'checked-in kit.json');
  assertEqual(actual.canvasTrace, fixtures.canvasTrace, 'checked-in canvas-trace.json');
}

export async function generate(root = DEFAULT_UPSTREAM) {
  const expectedCommit = JSON.parse(readFileSync(join(ASCII_DIR, 'upstream-baseline.json'), 'utf8'));
  let head = null;
  try {
    head = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {}
  if (head && head !== expectedCommit.commit) {
    throw new Error(`upstream HEAD ${head} != pinned commit ${expectedCommit.commit}`);
  }
  const upstream = await loadUpstream(root);
  if (upstream.baseline.version !== expectedCommit.version) {
    throw new Error(`upstream version ${upstream.baseline.version} != baseline ${expectedCommit.version}`);
  }
  const upstreamResult = await collectUpstreamFor(root);
  const portSurface = await collectPort();
  compareSurfaces(upstreamResult.surface, portSurface);

  const provenance = {
    repository: expectedCommit.repository,
    commit: expectedCommit.commit,
    version: expectedCommit.version,
    commitDate: expectedCommit.commitDate,
    license: expectedCommit.license,
    copyright: expectedCommit.copyright,
    generator: 'src/ascii/parity/generate.mjs',
    generationCommand: 'node src/ascii/parity/generate.mjs /tmp/ascii',
    verifyCommand: 'node src/ascii/parity/verify.mjs',
    generatedOn: expectedCommit.pinnedAt,
    node: process.version,
    clockFreeze: CLOCK_FREEZE_ISO,
    timezone: 'UTC',
    counts: {
      readmeStatedPieces: upstreamResult.baseline.readmeStatedPieces,
      pieceFiles: upstreamResult.baseline.pieceFiles,
      loadEntries: upstreamResult.baseline.loadEntries,
      canvasPieces: upstreamResult.surface.counts.canvasPieces,
    },
    fixtures: ['pieces-t0.json', 'animated.json', 'banner.json', 'svg.json', 'kit.json', 'canvas-trace.json'],
    hash: 'sha256',
    colorEncoding: 'base64 of raw palette-index bytes; null for text-only pieces',
  };

  writeFileSync(join(FIXTURES_DIR, 'provenance.json'), JSON.stringify(provenance, null, 2) + '\n');
  writeFileSync(join(FIXTURES_DIR, 'pieces-t0.json'), JSON.stringify(portSurface.piecesT0));
  writeFileSync(join(FIXTURES_DIR, 'animated.json'), JSON.stringify(portSurface.animated));
  writeFileSync(join(FIXTURES_DIR, 'banner.json'), JSON.stringify(portSurface.banner));
  writeFileSync(join(FIXTURES_DIR, 'svg.json'), JSON.stringify(portSurface.svg));
  writeFileSync(join(FIXTURES_DIR, 'kit.json'), JSON.stringify(portSurface.kit));
  writeFileSync(join(FIXTURES_DIR, 'canvas-trace.json'), JSON.stringify(portSurface.canvasTrace));

  return {
    provenance,
    bytes: Object.fromEntries(
      ['pieces-t0.json', 'animated.json', 'banner.json', 'svg.json', 'kit.json', 'canvas-trace.json'].map((f) => [
        f,
        readFileSync(join(FIXTURES_DIR, f)).length,
      ])
    ),
  };
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const args = process.argv.slice(2);
  if (args.includes('--verify')) {
    const { verify } = await import('./verify.mjs');
    const result = await verify();
    console.log(`parity verify: OK (${result.pieces} pieces, ${result.frames} animated frames, ${result.traces} canvas traces)`);
  } else {
    const root = resolve(args[0] ?? DEFAULT_UPSTREAM);
    const result = await generate(root);
    console.log(
      `parity generated from ${root} @ ${result.provenance.commit.slice(0, 12)}: ${result.provenance.counts.loadEntries} load entries, ${result.provenance.counts.canvasPieces} canvas, ${JSON.stringify(result.bytes)}`
    );
  }
}
